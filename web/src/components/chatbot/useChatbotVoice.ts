import { useState, useRef, useEffect } from 'react';
import { sanitizeTextForSpeech } from '../../utils/dateFormatter.js';

export type VoiceState = 'IDLE' | 'LISTENING' | 'PROCESSING' | 'SPEAKING' | 'PAUSED' | 'STOPPED' | 'PERMISSION_DENIED' | 'ERROR';

export interface UseChatbotVoiceProps {
  onSend: (text: string) => void;
  language: string;
}

export function useChatbotVoice({ onSend, language }: UseChatbotVoiceProps) {
  const [voiceState, setVoiceState] = useState<VoiceState>('IDLE');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [voiceErrorMsg, setVoiceErrorMsg] = useState<string | null>(null);
  const [isVoiceMuted, setIsVoiceMuted] = useState<boolean>(() => {
    return localStorage.getItem('sh_voice_muted') === 'true';
  });
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [isSpeakingPaused, setIsSpeakingPaused] = useState(false);
  const speechRecognitionRef = useRef<any>(null);
  const [speechLang, setSpeechLang] = useState<'hi-IN' | 'en-IN'>(() => {
    return language === 'hi' ? 'hi-IN' : 'en-IN';
  });
  const silenceTimerRef = useRef<any>(null);
  const transcriptRef = useRef<string>('');
  const isSubmittingVoiceRef = useRef<boolean>(false);

  useEffect(() => {
    setSpeechLang(language === 'hi' ? 'hi-IN' : 'en-IN');
  }, [language]);

  // Preload and cache speech synthesis voices
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      const handleVoicesChanged = () => {
        window.speechSynthesis.getVoices();
      };
      window.speechSynthesis.addEventListener('voiceschanged', handleVoicesChanged);
      return () => {
        window.speechSynthesis.removeEventListener('voiceschanged', handleVoicesChanged);
      };
    }
  }, []);

  const toggleSpeechLang = () => {
    setSpeechLang((prev) => (prev === 'hi-IN' ? 'en-IN' : 'hi-IN'));
  };

  const toggleVoiceMode = () => {
    setIsVoiceMuted((prev) => {
      const next = !prev;
      localStorage.setItem('sh_voice_muted', String(next));
      if (next && typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        setSpeakingMessageId(null);
        setVoiceState('IDLE');
      }
      return next;
    });
  };

  // Text-To-Speech (TTS)
  const speakMessage = (msgId: string, rawText: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || isVoiceMuted) return;

    window.speechSynthesis.cancel();

    const isHindi =
      /[\u0900-\u097F]/.test(rawText) ||
      /\b(aap|kripya|namaste|dhanyawad|shukriya|hai|hain|kare|karo|bheja|gayi|gaya|mera|meri|mujhe|chahiye|theek|badhiya)\b/i.test(rawText);

    const cleanText = sanitizeTextForSpeech(rawText, isHindi);
    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = isHindi ? 0.95 : 1.0;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    if (isHindi) {
      const hiVoice = voices.find(
        (v) =>
          v.lang.toLowerCase().startsWith('hi') ||
          v.lang.toLowerCase() === 'hi-in' ||
          v.name.toLowerCase().includes('hindi') ||
          v.name.includes('हिन्दी') ||
          v.name.toLowerCase().includes('kalpana') ||
          v.name.toLowerCase().includes('hemant')
      );
      if (hiVoice) {
        utterance.voice = hiVoice;
        utterance.lang = 'hi-IN';
      } else {
        const inVoice = voices.find((v) => v.lang === 'en-IN' || v.name.toLowerCase().includes('india'));
        if (inVoice) {
          utterance.voice = inVoice;
        }
        utterance.lang = 'hi-IN';
      }
    } else {
      const enVoice = voices.find(
        (v) =>
          v.lang.startsWith('en') &&
          (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('India') || v.lang === 'en-IN')
      );
      if (enVoice) {
        utterance.voice = enVoice;
        utterance.lang = enVoice.lang;
      } else {
        utterance.lang = 'en-US';
      }
    }

    utterance.onstart = () => {
      setSpeakingMessageId(msgId);
      setIsSpeakingPaused(false);
      setVoiceState('SPEAKING');
    };

    utterance.onpause = () => {
      setIsSpeakingPaused(true);
      setVoiceState('PAUSED');
    };

    utterance.onresume = () => {
      setIsSpeakingPaused(false);
      setVoiceState('SPEAKING');
    };

    utterance.onend = () => {
      setSpeakingMessageId(null);
      setIsSpeakingPaused(false);
      setVoiceState('IDLE');
    };

    utterance.onerror = () => {
      setSpeakingMessageId(null);
      setIsSpeakingPaused(false);
      setVoiceState('IDLE');
    };

    window.speechSynthesis.speak(utterance);
  };

  const pauseSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      setIsSpeakingPaused(true);
      setVoiceState('PAUSED');
    }
  };

  const resumeSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setIsSpeakingPaused(false);
      setVoiceState('SPEAKING');
    }
  };

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setSpeakingMessageId(null);
      setIsSpeakingPaused(false);
      setVoiceState('STOPPED');
      setTimeout(() => setVoiceState('IDLE'), 200);
    }
  };

  const commitAndSendVoiceInput = () => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    const textToSend = transcriptRef.current.trim();
    if (speechRecognitionRef.current) {
      try {
        speechRecognitionRef.current.stop();
      } catch (e) {
        // ignore
      }
    }
    setVoiceState('IDLE');
    setInterimTranscript('');
    transcriptRef.current = '';

    if (textToSend && !isSubmittingVoiceRef.current) {
      isSubmittingVoiceRef.current = true;
      onSend(textToSend);
      setTimeout(() => {
        isSubmittingVoiceRef.current = false;
      }, 700);
    }
  };

  const startListening = () => {
    if (typeof window === 'undefined') return;
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceState('ERROR');
      setVoiceErrorMsg('Speech recognition is not supported in this browser. Please use text input.');
      return;
    }

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setSpeakingMessageId(null);
    }

    try {
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = null;
      }
      transcriptRef.current = '';
      setInterimTranscript('');
      setVoiceErrorMsg(null);

      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = speechLang;

      recognition.onstart = () => {
        setVoiceState('LISTENING');
        setInterimTranscript('');
        transcriptRef.current = '';
        setVoiceErrorMsg(null);
      };

      recognition.onresult = (event: any) => {
        let fullTranscript = '';
        for (let i = 0; i < event.results.length; i++) {
          fullTranscript += event.results[i][0].transcript;
        }
        const clean = fullTranscript.trim();
        transcriptRef.current = clean;
        setInterimTranscript(clean);

        if (silenceTimerRef.current) {
          clearTimeout(silenceTimerRef.current);
          silenceTimerRef.current = null;
        }

        if (clean.length > 0) {
          silenceTimerRef.current = setTimeout(() => {
            commitAndSendVoiceInput();
          }, 1300);
        }
      };

      recognition.onerror = (event: any) => {
        if (silenceTimerRef.current) {
          clearTimeout(silenceTimerRef.current);
          silenceTimerRef.current = null;
        }
        if (event.error === 'not-allowed') {
          setVoiceState('PERMISSION_DENIED');
          setVoiceErrorMsg('Microphone access was denied. Please allow microphone permissions or use text input.');
        } else if (event.error === 'no-speech') {
          if (transcriptRef.current.trim()) {
            commitAndSendVoiceInput();
          } else {
            setVoiceState('IDLE');
          }
        } else {
          setVoiceState('ERROR');
          setVoiceErrorMsg(`Microphone error: ${event.error}. You can continue chatting via text.`);
        }
      };

      recognition.onend = () => {
        if (silenceTimerRef.current) {
          clearTimeout(silenceTimerRef.current);
          silenceTimerRef.current = null;
        }
        if (transcriptRef.current.trim() && !isSubmittingVoiceRef.current) {
          commitAndSendVoiceInput();
        } else {
          setVoiceState('IDLE');
        }
      };

      speechRecognitionRef.current = recognition;
      recognition.start();
    } catch (err: any) {
      setVoiceState('ERROR');
      setVoiceErrorMsg('Could not initialize microphone. Please use text input.');
    }
  };

  const stopListening = (shouldSubmit = true) => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (speechRecognitionRef.current) {
      try {
        speechRecognitionRef.current.stop();
      } catch (e) {
        // ignore
      }
    }
    const textToSend = transcriptRef.current.trim() || interimTranscript.trim();
    setVoiceState('IDLE');
    setInterimTranscript('');
    transcriptRef.current = '';

    if (shouldSubmit && textToSend && !isSubmittingVoiceRef.current) {
      isSubmittingVoiceRef.current = true;
      onSend(textToSend);
      setTimeout(() => {
        isSubmittingVoiceRef.current = false;
      }, 700);
    }
  };

  const cancelListening = () => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (speechRecognitionRef.current) {
      try {
        speechRecognitionRef.current.abort();
      } catch (e) {
        // ignore
      }
    }
    transcriptRef.current = '';
    setVoiceState('IDLE');
    setInterimTranscript('');
    setVoiceErrorMsg(null);
  };

  return {
    voiceState,
    setVoiceState,
    interimTranscript,
    voiceErrorMsg,
    setVoiceErrorMsg,
    isVoiceMuted,
    setIsVoiceMuted,
    speakingMessageId,
    isSpeakingPaused,
    speechLang,
    toggleSpeechLang,
    toggleVoiceMode,
    speakMessage,
    pauseSpeaking,
    resumeSpeaking,
    stopSpeaking,
    startListening,
    stopListening,
    cancelListening,
  };
}

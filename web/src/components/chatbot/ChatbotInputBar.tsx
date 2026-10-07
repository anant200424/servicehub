import React, { useRef, useState, useEffect } from 'react';
import { Paperclip, Mic, MicOff, Send, Square, ChevronLeft, ChevronRight } from 'lucide-react';
import { HINDI_SUGGESTIONS, ENGLISH_SUGGESTIONS } from './chatbotTypes';
import { VoiceState } from './useChatbotVoice';

export interface ChatbotInputBarProps {
  isHindi: boolean;
  onSend: (text: string) => void;
  voiceState: VoiceState;
  interimTranscript: string;
  stopListening: (send?: boolean) => void;
  startListening: () => void;
  cancelListening?: () => void;
  speechLang?: 'hi-IN' | 'en-IN';
  toggleSpeechLang?: () => void;
  voiceError: string | null;
  setVoiceError?: (err: string | null) => void;
  setVoiceState?: (state: VoiceState) => void;
  onOpenUploadModal: () => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
  inputValue: string;
  setInputValue: (val: string) => void;
  novaLangMode: string;
  setNovaLangMode: (lang: any) => void;
  setDetectedLang: (lang: any) => void;
  t: (key: string, fallback: string) => string;
}

export const ChatbotInputBar: React.FC<ChatbotInputBarProps> = ({
  isHindi,
  onSend,
  voiceState,
  interimTranscript,
  stopListening,
  startListening,
  cancelListening = () => stopListening(false),
  speechLang = isHindi ? 'hi-IN' : 'en-IN',
  toggleSpeechLang,
  voiceError,
  setVoiceError,
  setVoiceState,
  onOpenUploadModal,
  inputRef,
  inputValue,
  setInputValue,
  novaLangMode,
  setNovaLangMode,
  setDetectedLang,
  t,
}) => {
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    const el = suggestionsRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 6);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 8);
  };

  useEffect(() => {
    // Initial check after render
    const t = setTimeout(checkScroll, 100);
    const el = suggestionsRef.current;
    if (el) {
      el.addEventListener('scroll', checkScroll, { passive: true });
      window.addEventListener('resize', checkScroll);
      return () => {
        clearTimeout(t);
        el.removeEventListener('scroll', checkScroll);
        window.removeEventListener('resize', checkScroll);
      };
    }
    return () => clearTimeout(t);
  }, [isHindi]);

  const handleScrollLeft = () => {
    suggestionsRef.current?.scrollBy({ left: -140, behavior: 'smooth' });
  };

  const handleScrollRight = () => {
    suggestionsRef.current?.scrollBy({ left: 140, behavior: 'smooth' });
  };

  return (
    <>
      {/* Quick Suggestions Chips with interactive smooth scroll & fade indicators */}
      <div
        style={{
          position: 'relative',
          padding: '6px 8px',
          backgroundColor: 'var(--sh-bg-surface, #FFFFFF)',
          borderTop: '1px solid var(--sh-border, #E2E8F0)',
          width: '100%',
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        {/* Scroll Left Button */}
        {canScrollLeft && (
          <button
            type="button"
            onClick={handleScrollLeft}
            aria-label="Scroll options left"
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: 28,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'linear-gradient(to right, var(--sh-bg-surface, #FFFFFF) 70%, transparent)',
              border: 'none',
              cursor: 'pointer',
              zIndex: 5,
              color: 'var(--sh-text-secondary, #475569)',
              paddingLeft: 2,
            }}
          >
            <ChevronLeft size={16} />
          </button>
        )}

        {/* Scrollable Chips Container */}
        <div
          ref={suggestionsRef}
          className="sh-no-scrollbar"
          onWheel={(e) => {
            if (e.deltaY !== 0 && suggestionsRef.current) {
              suggestionsRef.current.scrollLeft += e.deltaY;
              checkScroll();
            }
          }}
          style={{
            maxWidth: 840,
            width: '100%',
            margin: '0 auto',
            display: 'flex',
            gap: 6,
            overflowX: 'auto',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            padding: '2px 4px',
            scrollBehavior: 'smooth',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {(isHindi ? HINDI_SUGGESTIONS : ENGLISH_SUGGESTIONS).map((chip, i) => (
            <button
              key={i}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSend(chip);
              }}
              style={{
                whiteSpace: 'nowrap',
                fontSize: '0.72rem',
                fontWeight: 600,
                color: 'var(--sh-text-secondary, #475569)',
                backgroundColor: 'var(--sh-bg-canvas, #F1F5F9)',
                border: '1px solid var(--sh-border, #E2E8F0)',
                borderRadius: '9999px',
                padding: '4px 10px',
                cursor: 'pointer',
                transition: 'all 150ms ease',
                flexShrink: 0,
                boxShadow: '0 1px 2px rgba(0,0,0,0.02)',
                height: 26,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--sh-primary, #E91E63)';
                e.currentTarget.style.color = 'var(--sh-primary, #E91E63)';
                e.currentTarget.style.backgroundColor = '#FFF5F8';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--sh-border, #E2E8F0)';
                e.currentTarget.style.color = 'var(--sh-text-secondary, #475569)';
                e.currentTarget.style.backgroundColor = 'var(--sh-bg-canvas, #F1F5F9)';
              }}
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Scroll Right Button */}
        {canScrollRight && (
          <button
            type="button"
            onClick={handleScrollRight}
            aria-label="Scroll options right"
            style={{
              position: 'absolute',
              right: 0,
              top: 0,
              bottom: 0,
              width: 28,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'linear-gradient(to left, var(--sh-bg-surface, #FFFFFF) 70%, transparent)',
              border: 'none',
              cursor: 'pointer',
              zIndex: 5,
              color: 'var(--sh-text-secondary, #475569)',
              paddingRight: 2,
            }}
          >
            <ChevronRight size={16} />
          </button>
        )}
      </div>

          {/* Active Voice Input Live Bar with Automatic Silence Detection & Auto-Send */}
          {voiceState === 'LISTENING' && (
            <div
              style={{
                padding: '10px 14px',
                backgroundColor: '#FFF5F8',
                borderTop: '1px solid #FCE4EC',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
                <span
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    backgroundColor: '#E91E63',
                    animation: 'pulse 1s infinite',
                    flexShrink: 0,
                  }}
                />
                <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: '0.8125rem', color: '#E91E63', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {interimTranscript ? `"${interimTranscript}"` : (isHindi ? 'सुन रहा हूँ... बोलिए (बोलना बंद होने पर स्वतः सेंड होगा)' : 'Listening... Speak now (auto-sends on pause)')}
                  </div>
                  <div style={{ fontSize: '0.6875rem', color: '#880E4F', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontWeight: 600 }}>⚡ {isHindi ? 'ऑटो-सेंड सक्रिय (~1.3s मौन)' : 'Auto-send active (~1.3s silence)'}</span> • <span>माइक: {isHindi ? '🇮🇳 हिन्दी' : '🌐 English'}</span>
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <button
                  type="button"
                  onClick={toggleSpeechLang}
                  style={{
                    padding: '4px 8px',
                    borderRadius: 6,
                    border: '1px solid #FCE4EC',
                    backgroundColor: '#FFFFFF',
                    color: '#C2185B',
                    fontSize: '0.6875rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                  title="भाषा बदलें (Hindi / English)"
                >
                  {speechLang === 'hi-IN' ? '🇮🇳 HI' : '🌐 EN'}
                </button>
                <button
                  type="button"
                  onClick={() => stopListening(true)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 6,
                    border: 'none',
                    backgroundColor: '#16A34A',
                    color: '#FFFFFF',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Send
                </button>
                <button
                  type="button"
                  onClick={cancelListening}
                  style={{
                    padding: '4px 8px',
                    borderRadius: 6,
                    border: '1px solid #F8BBD0',
                    backgroundColor: '#FFFFFF',
                    color: '#E91E63',
                    fontSize: '0.75rem',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Voice Error / Permission Denied Notification */}
          {(voiceState === 'PERMISSION_DENIED' || voiceState === 'ERROR') && voiceError && (
            <div
              style={{
                padding: '8px 14px',
                backgroundColor: '#FEF2F2',
                borderTop: '1px solid #FCA5A5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '0.75rem',
                color: '#B91C1C',
              }}
            >
              <span>{voiceError}</span>
              <button
                type="button"
                onClick={() => {
                  setVoiceState?.('IDLE');
                  setVoiceError?.(null);
                }}
                style={{ border: 'none', background: 'none', color: '#B91C1C', cursor: 'pointer', fontWeight: 700 }}
              >
                ✕
              </button>
            </div>
          )}

          {/* Search / Input Bar Footer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSend(inputValue);
            }}
            style={{
              padding: '10px 14px',
              backgroundColor: 'var(--sh-bg-surface, #FFFFFF)',
              borderTop: '1px solid var(--sh-border, #E2E8F0)',
              width: '100%',
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                maxWidth: 840,
                width: '100%',
                margin: '0 auto',
                display: 'flex',
                gap: 8,
                alignItems: 'center',
              }}
            >
              {/* Paperclip Document Upload shortcut */}
              <button
                type="button"
                onClick={() => onOpenUploadModal()}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#64748B',
                  cursor: 'pointer',
                  padding: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '50%',
                  transition: 'color 160ms ease',
                  flexShrink: 0,
                }}
                title="Upload PDF/Document to Knowledge Base"
                aria-label="Upload PDF or Document"
              >
                <Paperclip size={18} />
              </button>

              <input
                ref={inputRef}
                type="text"
                placeholder={isHindi ? 'कोई सवाल पूछें या सर्विस खोजें...' : 'Ask Nova or search services...'}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value.slice(0, 250))}
                maxLength={250}
                style={{
                  flex: 1,
                  minWidth: 0,
                  border: '1px solid var(--sh-border, #E2E8F0)',
                  borderRadius: '9999px',
                  padding: '8px 16px',
                  fontSize: '0.84rem',
                  outline: 'none',
                  backgroundColor: 'var(--sh-bg-canvas, #F8FAFC)',
                  color: 'var(--sh-text-primary, #0F172A)',
                  transition: 'border-color 160ms ease, box-shadow 160ms ease',
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = 'var(--sh-primary, #E91E63)';
                  e.target.style.boxShadow = '0 0 0 3px rgba(233, 30, 99, 0.12)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'var(--sh-border, #E2E8F0)';
                  e.target.style.boxShadow = 'none';
                }}
              />

              {/* Microphone Voice Input Button */}
              <button
                type="button"
                onClick={() => {
                  if (voiceState === 'LISTENING') {
                    stopListening(true);
                  } else {
                    startListening();
                  }
                }}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  backgroundColor: voiceState === 'LISTENING' ? '#E91E63' : 'var(--sh-bg-canvas, #F1F5F9)',
                  color: voiceState === 'LISTENING' ? '#FFFFFF' : '#64748B',
                  border: voiceState === 'LISTENING' ? '2px solid #F8BBD0' : '1px solid var(--sh-border, #E2E8F0)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'all 180ms ease',
                  flexShrink: 0,
                  boxShadow: voiceState === 'LISTENING' ? '0 0 12px rgba(233, 30, 99, 0.5)' : 'none',
                }}
                title={voiceState === 'LISTENING' ? 'Stop Listening & Send' : 'Speak Message (Microphone)'}
                aria-label="Microphone Voice Input"
              >
                {voiceState === 'LISTENING' ? <MicOff size={15} /> : <Mic size={15} />}
              </button>

              {/* Send Message Button - Active when input is present */}
              <button
                type="submit"
                disabled={!inputValue.trim()}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  backgroundColor: inputValue.trim() ? 'var(--sh-primary, #E91E63)' : 'var(--sh-border, #CBD5E1)',
                  color: '#FFFFFF',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: inputValue.trim() ? 'pointer' : 'default',
                  transition: 'all 180ms ease',
                  flexShrink: 0,
                  boxShadow: inputValue.trim() ? '0 2px 8px rgba(233, 30, 99, 0.35)' : 'none',
                }}
                title={t('chat.send', 'Send')}
                aria-label={t('chat.send', 'Send')}
              >
                <Send size={15} />
              </button>
            </div>
          </form>

    </>
  );
};

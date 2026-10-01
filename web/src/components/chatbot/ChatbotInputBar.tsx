import React from 'react';
import { Paperclip, Mic, MicOff, Send, Square } from 'lucide-react';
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
  return (
    <>
          {/* Quick Suggestions Chips */}
          <div
            style={{
              padding: '8px 12px',
              backgroundColor: 'var(--sh-bg-surface, #FFFFFF)',
              borderTop: '1px solid var(--sh-border, #E2E8F0)',
              display: 'flex',
              gap: 6,
              overflowX: 'auto',
              scrollbarWidth: 'none',
            }}
          >
            {(isHindi ? HINDI_SUGGESTIONS : ENGLISH_SUGGESTIONS).map((chip, i) => (
              <button
                key={i}
                onClick={(e) => {
                  e.stopPropagation();
                  onSend(chip);
                }}
                style={{
                  whiteSpace: 'nowrap',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  color: 'var(--sh-primary, #E11D48)',
                  backgroundColor: 'var(--sh-primary-light, #FFF1F2)',
                  border: '1px solid var(--sh-primary-border, #FECDD3)',
                  borderRadius: '9999px',
                  padding: '5px 12px',
                  cursor: 'pointer',
                  transition: 'all 160ms ease',
                  flexShrink: 0,
                }}
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Active Voice Input Live Bar with Automatic Silence Detection & Auto-Send */}
          {voiceState === 'LISTENING' && (
            <div
              style={{
                padding: '10px 14px',
                backgroundColor: '#FFF1F2',
                borderTop: '1px solid #FECDD3',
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
                    backgroundColor: '#E11D48',
                    animation: 'pulse 1s infinite',
                    flexShrink: 0,
                  }}
                />
                <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: '0.8125rem', color: '#E11D48', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {interimTranscript ? `"${interimTranscript}"` : (isHindi ? 'सुन रहा हूँ... बोलिए (बोलना बंद होने पर स्वतः सेंड होगा)' : 'Listening... Speak now (auto-sends on pause)')}
                  </div>
                  <div style={{ fontSize: '0.6875rem', color: '#9F1239', display: 'flex', alignItems: 'center', gap: 6 }}>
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
                    border: '1px solid #FECDD3',
                    backgroundColor: '#FFFFFF',
                    color: '#BE123C',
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
                    backgroundColor: '#10B981',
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
                    border: '1px solid #FDA4AF',
                    backgroundColor: '#FFFFFF',
                    color: '#E11D48',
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
              padding: '10px 12px',
              backgroundColor: 'var(--sh-bg-surface, #FFFFFF)',
              borderTop: '1px solid var(--sh-border, #E2E8F0)',
              display: 'flex',
              gap: 6,
              alignItems: 'center',
              width: '100%',
              boxSizing: 'border-box',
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
              placeholder={isHindi ? 'संदेश लिखें या सेवा खोजें... (जैसे "Deep cleaning book kar do")' : 'Ask anything or search services... (e.g. "Book deep cleaning")'}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value.slice(0, 250))}
              maxLength={250}
              style={{
                flex: 1,
                minWidth: 0,
                border: '1px solid var(--sh-border, #E2E8F0)',
                borderRadius: '9999px',
                padding: '8px 14px',
                fontSize: '0.84rem',
                outline: 'none',
                backgroundColor: 'var(--sh-bg-canvas, #F8FAFC)',
                color: 'var(--sh-text-primary, #0F172A)',
                transition: 'border-color 160ms ease, box-shadow 160ms ease',
              }}
              onFocus={(e) => {
                e.target.style.borderColor = 'var(--sh-primary, #E11D48)';
                e.target.style.boxShadow = '0 0 0 3px var(--sh-primary-light, #FFF1F2)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'var(--sh-border, #E2E8F0)';
                e.target.style.boxShadow = 'none';
              }}
            />

            {/* Language Mode Toggle Badge */}
            <button
              type="button"
              onClick={() => {
                const next = isHindi ? 'en' : 'hi';
                setNovaLangMode(next);
                setDetectedLang(next);
                localStorage.setItem('sh_nova_lang_mode', next);
              }}
              style={{
                background: isHindi ? 'rgba(225, 29, 72, 0.08)' : 'rgba(100, 116, 139, 0.08)',
                border: '1px solid',
                borderColor: isHindi ? '#FECDD3' : '#CBD5E1',
                color: isHindi ? '#E11D48' : '#475569',
                borderRadius: '8px',
                padding: '5px 7px',
                fontSize: '0.72rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 160ms ease',
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                gap: 3,
                whiteSpace: 'nowrap',
              }}
              title={isHindi ? 'भाषा बदलें (वर्तमान: हिन्दी)' : 'Change language (Current: English)'}
              aria-label={isHindi ? 'भाषा बदलें (वर्तमान: हिन्दी)' : 'Change language (Current: English)'}
            >
              {isHindi ? '🇮🇳 HI' : '🌐 EN'}
            </button>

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
                backgroundColor: voiceState === 'LISTENING' ? '#E11D48' : 'var(--sh-bg-canvas, #F1F5F9)',
                color: voiceState === 'LISTENING' ? '#FFFFFF' : '#64748B',
                border: voiceState === 'LISTENING' ? '2px solid #FDA4AF' : '1px solid var(--sh-border, #E2E8F0)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 180ms ease',
                flexShrink: 0,
                boxShadow: voiceState === 'LISTENING' ? '0 0 12px rgba(225, 29, 72, 0.5)' : 'none',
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
                backgroundColor: inputValue.trim() ? 'var(--sh-primary, #E11D48)' : 'var(--sh-border, #CBD5E1)',
                color: '#FFFFFF',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: inputValue.trim() ? 'pointer' : 'default',
                transition: 'all 180ms ease',
                flexShrink: 0,
                boxShadow: inputValue.trim() ? '0 2px 8px rgba(225, 29, 72, 0.35)' : 'none',
              }}
              title={t('chat.send', 'Send')}
              aria-label={t('chat.send', 'Send')}
            >
              <Send size={15} />
            </button>
          </form>

    </>
  );
};

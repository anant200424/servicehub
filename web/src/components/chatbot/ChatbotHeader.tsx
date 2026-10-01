import React from 'react';
import {
  Globe,
  Volume2,
  VolumeX,
  Columns,
  MoreVertical,
  Upload,
  History,
  RotateCcw,
  Check,
  Minus,
  Maximize2,
  Minimize2,
  X,
} from 'lucide-react';
import { ServiceHubAgentLogo } from '../common/ServiceHubAgentLogo.js';

export interface ChatbotHeaderProps {
  isHindi: boolean;
  language: string;
  setLanguage: (lang: string) => void;
  novaLangMode: string;
  setNovaLangMode: (mode: 'auto' | 'hi' | 'en') => void;
  setDetectedLang: (lang: 'hi' | 'en') => void;
  isVoiceMuted: boolean;
  setIsVoiceMuted: React.Dispatch<React.SetStateAction<boolean>>;
  isDocked?: boolean;
  onToggleDocked?: () => void;
  onSetDocked?: (docked: boolean) => void;
  setInChatSheet?: (sheet: 'NONE' | 'SERVICES_CATALOG' | 'ADDRESSES') => void;
  isMoreMenuOpen: boolean;
  setIsMoreMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
  moreMenuRef: React.RefObject<HTMLDivElement | null>;
  moreBtnRef: React.RefObject<HTMLButtonElement | null>;
  isAdmin: boolean;
  onOpenUploadModal: () => void;
  onOpenHistory: () => void;
  onResetChat: () => void;
  windowSize: 'normal' | 'tall' | 'wide';
  setWindowSize: (sz: 'normal' | 'tall' | 'wide') => void;
  isMinimized: boolean;
  setIsMinimized: React.Dispatch<React.SetStateAction<boolean>>;
  isMaximized: boolean;
  setIsMaximized: React.Dispatch<React.SetStateAction<boolean>>;
  onClose: () => void;
}

export const ChatbotHeader: React.FC<ChatbotHeaderProps> = ({
  isHindi,
  language,
  setLanguage,
  novaLangMode,
  setNovaLangMode,
  setDetectedLang,
  isVoiceMuted,
  setIsVoiceMuted,
  isDocked,
  onToggleDocked,
  onSetDocked,
  setInChatSheet,
  isMoreMenuOpen,
  setIsMoreMenuOpen,
  moreMenuRef,
  moreBtnRef,
  isAdmin,
  onOpenUploadModal,
  onOpenHistory,
  onResetChat,
  windowSize,
  setWindowSize,
  isMinimized,
  setIsMinimized,
  isMaximized,
  setIsMaximized,
  onClose,
}) => {
  const isVoiceMode = !isVoiceMuted;
  const toggleVoiceMode = () => setIsVoiceMuted((prev) => !prev);

  return (
          <div
            onDoubleClick={() => setIsMaximized((prev) => !prev)}
            style={{
              padding: '10px 14px',
              background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
              cursor: 'default',
              userSelect: 'none',
              boxSizing: 'border-box',
              minHeight: 56,
              gap: 8,
              position: 'relative',
              zIndex: 10,
            }}
          >
            {/* Left: Brand Identity & Online Status */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, flexShrink: 1, minWidth: 0, overflow: 'hidden' }}>
              <ServiceHubAgentLogo size={34} showStatusBadge status="online" />
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', minWidth: 0 }}>
                <div style={{ margin: 0, fontSize: '0.92rem', fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.01em', display: 'flex', alignItems: 'center', gap: 5, lineHeight: 1.2 }}>
                  <span style={{ whiteSpace: 'nowrap' }}>Nova</span>
                  <span
                    style={{
                      fontSize: '0.6rem',
                      fontWeight: 700,
                      backgroundColor: 'rgba(225, 29, 72, 0.35)',
                      color: '#FDA4AF',
                      border: '1px solid rgba(225, 29, 72, 0.5)',
                      padding: '1px 5px',
                      borderRadius: 4,
                      letterSpacing: '0.5px',
                    }}
                  >
                    AI
                  </span>
                  <span
                    style={{
                      fontSize: '0.55rem',
                      fontWeight: 700,
                      backgroundColor: 'rgba(59, 130, 246, 0.25)',
                      color: '#93C5FD',
                      border: '1px solid rgba(59, 130, 246, 0.4)',
                      padding: '1px 5px',
                      borderRadius: 4,
                      letterSpacing: '0.4px',
                      textTransform: 'uppercase',
                    }}
                  >
                    Enterprise
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.67rem', color: '#10B981', marginTop: 2, whiteSpace: 'nowrap' }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#10B981', boxShadow: '0 0 6px #10B981', flexShrink: 0 }} />
                  <span style={{ color: '#94A3B8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {isHindi ? 'ऑनलाइन सहायक' : 'Verified Assistant • Online'}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Tools & Dedicated Enterprise Window Control Cluster */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0, marginLeft: 'auto', position: 'relative' }}>
              {/* Sleek Compact Assistant Language Selector */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  const nextMode = novaLangMode === 'auto' ? 'hi' : novaLangMode === 'hi' ? 'en' : 'auto';
                  setNovaLangMode(nextMode);
                  if (nextMode !== 'auto') {
                    setDetectedLang(nextMode);
                  }
                  localStorage.setItem('sh_nova_lang_mode', nextMode);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 3,
                  backgroundColor: novaLangMode === 'auto' ? 'rgba(79, 70, 229, 0.25)' : novaLangMode === 'hi' ? 'rgba(225, 29, 72, 0.25)' : 'rgba(37, 99, 235, 0.25)',
                  border: `1px solid ${novaLangMode === 'auto' ? '#6366F1' : novaLangMode === 'hi' ? '#E11D48' : '#3B82F6'}`,
                  borderRadius: 12,
                  padding: '2px 7px',
                  color: '#FFFFFF',
                  fontSize: '0.65rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 140ms ease',
                  flexShrink: 0,
                  height: 26,
                }}
                title={`Language: ${novaLangMode === 'auto' ? 'Auto-Detect' : novaLangMode === 'hi' ? 'Hindi Mode' : 'English Mode'} (Click to cycle)`}
                aria-label="Toggle Language Mode"
              >
                <Globe size={11} color="#38BDF8" />
                <span>{novaLangMode === 'auto' ? 'Auto' : novaLangMode === 'hi' ? 'हिन्दी' : 'EN'}</span>
              </button>

              {/* Voice Mode Toggle (Audio Output) */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleVoiceMode();
                }}
                style={{
                  background: isVoiceMode ? 'rgba(225, 29, 72, 0.35)' : 'rgba(255,255,255,0.08)',
                  border: isVoiceMode ? '1px solid #E11D48' : '1px solid rgba(255,255,255,0.1)',
                  color: isVoiceMode ? '#FDA4AF' : '#94A3B8',
                  cursor: 'pointer',
                  width: 26,
                  height: 26,
                  padding: 0,
                  borderRadius: 6,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 150ms ease',
                  flexShrink: 0,
                }}
                title={isVoiceMode ? 'Voice Mode Active (Audio Output)' : 'Enable Voice Mode (Audio Output)'}
                aria-label="Voice Mode Toggle"
              >
                {isVoiceMode ? <Volume2 size={13} /> : <VolumeX size={13} />}
              </button>

              {/* Co-Pilot Dock / Float Toggle Button */}
              {onToggleDocked && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleDocked();
                  }}
                  style={{
                    background: isDocked ? 'rgba(59, 130, 246, 0.35)' : 'rgba(255, 255, 255, 0.08)',
                    border: isDocked ? '1px solid #3B82F6' : '1px solid rgba(255, 255, 255, 0.1)',
                    color: isDocked ? '#93C5FD' : '#94A3B8',
                    cursor: 'pointer',
                    width: 26,
                    height: 26,
                    padding: 0,
                    borderRadius: 6,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 150ms ease',
                    flexShrink: 0,
                  }}
                  title={isDocked ? 'Switch to Floating Window' : 'Dock Co-Pilot to Side (Split-Screen)'}
                  aria-label="Toggle Docked Co-Pilot Mode"
                  id="sh-chatbot-dock-toggle-btn"
                >
                  <Columns size={13} />
                </button>
              )}

              {/* More Actions Popover (Upload, History, Reset, Resize) */}
              <div style={{ position: 'relative', flexShrink: 0 }}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsMoreMenuOpen((prev) => !prev);
                  }}
                  style={{
                    background: isMoreMenuOpen ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: isMoreMenuOpen ? '#FFFFFF' : '#94A3B8',
                    cursor: 'pointer',
                    width: 26,
                    height: 26,
                    padding: 0,
                    borderRadius: 6,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 150ms ease',
                    flexShrink: 0,
                  }}
                  title="More options (Upload, History, Reset)"
                  aria-label="More options"
                  aria-expanded={isMoreMenuOpen}
                >
                  <MoreVertical size={13} />
                </button>

                {isMoreMenuOpen && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 8px)',
                      right: 0,
                      backgroundColor: '#1E293B',
                      border: '1px solid rgba(255, 255, 255, 0.16)',
                      borderRadius: 10,
                      padding: 6,
                      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.5)',
                      zIndex: 60,
                      minWidth: 175,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 2,
                    }}
                  >
                    <div style={{ padding: '6px 8px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', marginBottom: 4 }}>
                      <div style={{ fontSize: '0.65rem', color: '#94A3B8', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Globe size={11} color="#38BDF8" />
                        <span>Language Mode</span>
                      </div>
                      <div style={{ display: 'flex', gap: 4 }}>
                        {(['auto', 'hi', 'en'] as const).map((mode) => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => {
                              setNovaLangMode(mode);
                              if (mode !== 'auto') {
                                setDetectedLang(mode);
                              }
                              localStorage.setItem('sh_nova_lang_mode', mode);
                              setIsMoreMenuOpen(false);
                            }}
                            style={{
                              flex: 1,
                              padding: '3px 0',
                              borderRadius: 4,
                              border: novaLangMode === mode ? '1px solid #38BDF8' : '1px solid rgba(255,255,255,0.1)',
                              backgroundColor: novaLangMode === mode ? 'rgba(56, 189, 248, 0.2)' : 'transparent',
                              color: novaLangMode === mode ? '#FFFFFF' : '#94A3B8',
                              fontSize: '0.65rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                            }}
                          >
                            {mode === 'auto' ? 'Auto' : mode === 'hi' ? 'हिन्दी' : 'EN'}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Quick Window Size Toggle in Menu */}
                    <button
                      onClick={() => {
                        setIsMoreMenuOpen(false);
                        setIsMaximized((prev) => !prev);
                      }}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#E2E8F0',
                        padding: '7px 10px',
                        borderRadius: 6,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        fontSize: '0.78rem',
                        cursor: 'pointer',
                        textAlign: 'left',
                        width: '100%',
                      }}
                      onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(255,255,255,0.08)')}
                      onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.backgroundColor = 'transparent')}
                    >
                      {isMaximized ? <Minimize2 size={14} style={{ color: '#38BDF8' }} /> : <Maximize2 size={14} style={{ color: '#38BDF8' }} />}
                      <span>{isMaximized ? (isHindi ? 'सामान्य आकार (छोटा करें)' : 'Restore Size') : (isHindi ? 'बड़ा आकार करें (Maximize)' : 'Maximize Window')}</span>
                    </button>

                    <button
                      onClick={() => {
                        setIsMoreMenuOpen(false);
                        onOpenUploadModal();
                      }}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#E2E8F0',
                        padding: '7px 10px',
                        borderRadius: 6,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        fontSize: '0.78rem',
                        cursor: 'pointer',
                        textAlign: 'left',
                        width: '100%',
                      }}
                      onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(255,255,255,0.08)')}
                      onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.backgroundColor = 'transparent')}
                    >
                      <Upload size={14} style={{ color: '#38BDF8' }} />
                      <span>{isHindi ? 'दस्तावेज़ अपलोड' : 'Upload Document'}</span>
                    </button>

                    <button
                      onClick={() => {
                        setIsMoreMenuOpen(false);
                        onOpenHistory();
                      }}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#E2E8F0',
                        padding: '7px 10px',
                        borderRadius: 6,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        fontSize: '0.78rem',
                        cursor: 'pointer',
                        textAlign: 'left',
                        width: '100%',
                      }}
                      onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(255,255,255,0.08)')}
                      onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.backgroundColor = 'transparent')}
                    >
                      <History size={14} style={{ color: '#A78BFA' }} />
                      <span>{isHindi ? 'पिछली बातचीत' : 'Chat History'}</span>
                    </button>

                    <button
                      onClick={() => {
                        setIsMoreMenuOpen(false);
                        onResetChat();
                      }}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#E2E8F0',
                        padding: '7px 10px',
                        borderRadius: 6,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        fontSize: '0.78rem',
                        cursor: 'pointer',
                        textAlign: 'left',
                        width: '100%',
                      }}
                      onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(255,255,255,0.08)')}
                      onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.backgroundColor = 'transparent')}
                    >
                      <RotateCcw size={14} style={{ color: '#F87171' }} />
                      <span>{isHindi ? 'नया चैट शुरू करें' : 'Restart Chat'}</span>
                    </button>

                    <div style={{ height: 1, backgroundColor: 'rgba(255,255,255,0.1)', margin: '4px 0' }} />

                    {/* Close in Menu */}
                    <button
                      onClick={() => {
                        setIsMoreMenuOpen(false);
                        if (isDocked && onSetDocked) {
                          onSetDocked(false);
                        }
                        onClose();
                        setInChatSheet?.('NONE');
                      }}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#FDA4AF',
                        padding: '7px 10px',
                        borderRadius: 6,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        fontSize: '0.78rem',
                        cursor: 'pointer',
                        textAlign: 'left',
                        width: '100%',
                      }}
                      onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(239, 68, 68, 0.15)')}
                      onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.backgroundColor = 'transparent')}
                    >
                      <X size={14} style={{ color: '#F87171' }} />
                      <span>{isHindi ? 'चैटबॉट बंद करें' : 'Close Assistant'}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Enterprise Vertical Divider between Utility Tools and Window Controls */}
              <div
                style={{
                  width: 1,
                  height: 18,
                  backgroundColor: 'rgba(255, 255, 255, 0.16)',
                  margin: '0 2px',
                  flexShrink: 0,
                }}
              />

              {/* DEDICATED WINDOW CONTROL CLUSTER: Minimize, Maximize / Bada Karein, Close */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 3,
                  backgroundColor: 'rgba(0, 0, 0, 0.25)',
                  padding: '2px',
                  borderRadius: 7,
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  flexShrink: 0,
                }}
              >
                {/* 1. Minimize Window Button (छोटा/मिनीमाइज करें) */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onClose();
                    setIsMoreMenuOpen(false);
                  }}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#CBD5E1',
                    cursor: 'pointer',
                    width: 24,
                    height: 24,
                    padding: 0,
                    borderRadius: 5,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 140ms ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)';
                    e.currentTarget.style.color = '#FFFFFF';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.color = '#CBD5E1';
                  }}
                  title={isHindi ? 'मिनीमाइज करें (Hide / Esc)' : 'Minimize Chatbot (Hide / Esc)'}
                  aria-label="Minimize Chatbot"
                  id="sh-chatbot-minimize-btn"
                >
                  <Minus size={14} strokeWidth={2.5} />
                </button>

                {/* 2. Maximize / Restore Button (बड़ा करें / सामान्य आकार) */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsMaximized((prev) => !prev);
                  }}
                  style={{
                    background: isMaximized ? 'rgba(59, 130, 246, 0.35)' : 'transparent',
                    border: isMaximized ? '1px solid #3B82F6' : '1px solid transparent',
                    color: isMaximized ? '#93C5FD' : '#CBD5E1',
                    cursor: 'pointer',
                    width: 24,
                    height: 24,
                    padding: 0,
                    borderRadius: 5,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 140ms ease',
                  }}
                  onMouseEnter={(e) => {
                    if (!isMaximized) {
                      e.currentTarget.style.backgroundColor = 'rgba(59, 130, 246, 0.2)';
                      e.currentTarget.style.color = '#93C5FD';
                      e.currentTarget.style.borderColor = 'rgba(59, 130, 246, 0.4)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isMaximized) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.color = '#CBD5E1';
                      e.currentTarget.style.borderColor = 'transparent';
                    }
                  }}
                  title={
                    isMaximized
                      ? (isHindi ? 'सामान्य आकार में लाएं (छोटा करें)' : 'Restore Normal Window (Alt+M)')
                      : (isHindi ? 'चैटबॉट बड़ा करें (Maximize / Fullscreen)' : 'Maximize Chatbot Window (Alt+M)')
                  }
                  aria-label={isMaximized ? 'Restore Normal Window' : 'Maximize Chatbot Window'}
                  id="sh-chatbot-maximize-toggle-btn"
                >
                  {isMaximized ? <Minimize2 size={13} strokeWidth={2.2} /> : <Maximize2 size={13} strokeWidth={2.2} />}
                </button>

                {/* 3. Close Assistant Button (साफ़ दिखने वाला लाल रंग का क्लोज़ बटन) */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isDocked && onSetDocked) {
                      onSetDocked(false);
                    }
                    onClose();
                    setIsMoreMenuOpen(false);
                    setInChatSheet?.('NONE');
                  }}
                  style={{
                    background: 'rgba(239, 68, 68, 0.18)',
                    border: '1px solid rgba(239, 68, 68, 0.35)',
                    color: '#FCA5A5',
                    cursor: 'pointer',
                    width: 24,
                    height: 24,
                    padding: 0,
                    borderRadius: 5,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 140ms ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#EF4444';
                    e.currentTarget.style.color = '#FFFFFF';
                    e.currentTarget.style.borderColor = '#DC2626';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.18)';
                    e.currentTarget.style.color = '#FCA5A5';
                    e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.35)';
                  }}
                  title={isHindi ? 'चैटबॉट बंद करें (Close Chatbot)' : 'Close Chatbot'}
                  aria-label="Close Assistant"
                  id="sh-chatbot-close-btn"
                >
                  <X size={14} strokeWidth={2.5} />
                </button>
              </div>
            </div>
          </div>
  );
};

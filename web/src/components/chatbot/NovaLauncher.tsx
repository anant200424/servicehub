import React from 'react';
import { X } from 'lucide-react';
import { ServiceHubAgentLogo } from '../common/ServiceHubAgentLogo.js';

export interface NovaLauncherProps {
  isOpen: boolean;
  unreadCount?: number;
  language?: string;
  showTeaser?: boolean;
  onOpen: () => void;
  onDismissTeaser?: () => void;
  disabled?: boolean;
  className?: string;
}

export const NovaLauncher: React.FC<NovaLauncherProps> = ({
  isOpen,
  unreadCount = 0,
  language = 'en',
  showTeaser = true,
  onOpen,
  onDismissTeaser,
  disabled = false,
  className = '',
}) => {
  if (isOpen) return null;

  const isHindi = language === 'hi';

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onOpen();
    }
  };

  return (
    <div
      className={`sh-chatbot-launcher-container ${className}`.trim()}
      id="sh-main-chatbot-launcher-container"
      role="region"
      aria-label="ServiceHub Nova Assistant"
    >
      {/* Ambient Floating Teaser Pill */}
      {showTeaser && (
        <div
          className="sh-launcher-teaser-pill"
          onClick={onOpen}
          role="status"
          aria-live="polite"
          title={isHindi ? 'नोवा एआई से पूछें (शॉर्टकट: / या Alt+C)' : 'Ask Nova AI (Shortcut: / or Alt+C)'}
        >
          <span className="sh-teaser-pulse-dot" aria-hidden="true" />
          <span style={{ fontWeight: 700, letterSpacing: '-0.01em' }}>
            {isHindi ? '✨ Nova AI से पूछें' : '✨ Ask Nova AI'}
          </span>
          <span style={{ opacity: 0.7, fontSize: '0.72rem', fontWeight: 500 }}>
            {isHindi ? '• त्वरित सहायता' : '• Instant Help'}
          </span>
          {onDismissTeaser && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDismissTeaser();
              }}
              style={{
                background: 'none',
                border: 'none',
                color: 'inherit',
                opacity: 0.6,
                cursor: 'pointer',
                padding: '0 2px',
                display: 'flex',
                alignItems: 'center',
                transition: 'opacity 150ms ease',
              }}
              title={isHindi ? 'बंद करें' : 'Dismiss hint'}
              aria-label={isHindi ? 'बंद करें' : 'Dismiss hint'}
            >
              <X size={12} />
            </button>
          )}
        </div>
      )}

      {/* Floating Circular Launcher Button */}
      <button
        type="button"
        className="sh-chatbot-launcher"
        onClick={onOpen}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        aria-label={isHindi ? 'सर्विसहब नोवा एआई सहायक खोलें' : 'Open ServiceHub Nova AI Concierge'}
        aria-expanded={isOpen}
        aria-controls="sh-chatbot-window-panel"
        title={isHindi ? 'Nova से बात करें (Press / or Alt+C)' : 'Chat with Nova AI (Press / or Alt+C)'}
        id="sh-main-chatbot-launcher"
      >
        {/* Ambient Breathing Pulse Ring */}
        <div className="sh-launcher-pulse-ring" aria-hidden="true" />

        {/* Enterprise Brand Logo */}
        <ServiceHubAgentLogo size={36} showStatusBadge={false} />

        {/* Unread Message Count Badge */}
        {unreadCount > 0 && (
          <span className="sh-launcher-unread-badge" aria-label={`${unreadCount} unread messages`}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>
    </div>
  );
};

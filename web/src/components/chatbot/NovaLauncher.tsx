import React, { useEffect, useState } from 'react';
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

  // Check if current route is an authentication route so launcher teaser never overlaps auth form
  const [isAuthPage, setIsAuthPage] = useState(false);
  useEffect(() => {
    const checkAuth = () => {
      const hash = window.location.hash.toLowerCase();
      const onAuth =
        hash.includes('login') ||
        hash.includes('register') ||
        hash.includes('signup') ||
        Boolean(document.querySelector('.sh-auth-page-wrapper')) ||
        Boolean(document.querySelector('.sh-auth-card'));
      setIsAuthPage(onAuth);
    };
    checkAuth();
    window.addEventListener('hashchange', checkAuth);
    return () => window.removeEventListener('hashchange', checkAuth);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onOpen();
    }
  };

  return (
    <div
      className={`sh-chatbot-launcher-container ${isAuthPage ? 'sh-auth-launcher-container' : ''} ${className}`.trim()}
      id="sh-main-chatbot-launcher-container"
      role="region"
      aria-label="ServiceHub Support"
    >
      {/* Ambient Floating Teaser Pill - Strictly hidden on auth pages to avoid overlapping forms/buttons */}
      {showTeaser && !isAuthPage && (
        <div
          className="sh-launcher-teaser-pill"
          onClick={onOpen}
          role="status"
          aria-live="polite"
          title={isHindi ? 'सर्विसहब ग्राहक सेवा से बात करें (शॉर्टकट: / या Alt+C)' : 'Chat with ServiceHub Support (Shortcut: / or Alt+C)'}
        >
          <span className="sh-teaser-pulse-dot" aria-hidden="true" />
          <span style={{ fontWeight: 600, letterSpacing: '-0.01em' }}>
            {isHindi ? 'ServiceHub सपोर्ट' : 'ServiceHub Support'}
          </span>
          <span style={{ opacity: 0.7, fontSize: '0.72rem', fontWeight: 500 }}>
            {isHindi ? '• 24/7 सहायता' : '• 24/7 Care'}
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
        aria-label={isHindi ? 'सर्विसहब ग्राहक सेवा खोलें' : 'Open ServiceHub Support'}
        aria-expanded={isOpen}
        aria-controls="sh-chatbot-window-panel"
        title={isHindi ? 'सर्विसहब कस्टमर सपोर्ट से बात करें (Press / or Alt+C)' : 'Chat with ServiceHub Support (Press / or Alt+C)'}
        id="sh-main-chatbot-launcher"
      >
        {/* ServiceHub Brand Agent Logo */}
        <ServiceHubAgentLogo size={32} showStatusBadge={false} />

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

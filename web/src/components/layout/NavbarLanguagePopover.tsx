import React from 'react';
import { Globe, ChevronDown, Check, Sparkles } from 'lucide-react';

interface NavbarLanguagePopoverProps {
  language: string;
  setLanguage: (lang: 'en' | 'hi') => void;
  isLangDropdownOpen: boolean;
  setIsLangDropdownOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  langDropdownRef: React.RefObject<HTMLDivElement | null>;
}

export const NavbarLanguagePopover: React.FC<NavbarLanguagePopoverProps> = ({
  language,
  setLanguage,
  isLangDropdownOpen,
  setIsLangDropdownOpen,
  langDropdownRef,
}) => {
  return (
    <div style={{ position: 'relative' }} ref={langDropdownRef as any}>
      <button
        type="button"
        id="navbar-language-selector"
        onClick={() => setIsLangDropdownOpen((prev) => !prev)}
        aria-label="Language selector"
        aria-expanded={isLangDropdownOpen}
        aria-haspopup="listbox"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          backgroundColor: 'transparent',
          border: 'none',
          cursor: 'pointer',
          padding: '6px 8px',
          borderRadius: 9999,
          color: 'var(--sh-text-primary)',
          fontSize: '0.8125rem',
          fontWeight: 700,
          transition: 'all 0.15s ease',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = 'var(--sh-bg-canvas)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = 'transparent';
        }}
      >
        <Globe size={15} style={{ color: '#E11D48', flexShrink: 0 }} />
        <span>{language === 'hi' ? 'हिन्दी' : 'EN'}</span>
        <ChevronDown
          size={13}
          style={{
            transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
            transform: isLangDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            opacity: 0.65,
          }}
        />
      </button>

      {/* Enterprise Language Selection Popover Dropdown */}
      {isLangDropdownOpen && (
        <div
          className="sh-lang-dropdown-card"
          role="listbox"
          aria-label={language === 'hi' ? 'भाषा चुनें' : 'Select language'}
        >
          {/* Header */}
          <div className="sh-lang-dropdown-header">
            <div className="sh-lang-dropdown-title">
              <Globe size={12} className="sh-lang-header-icon" />
              <span>{language === 'hi' ? 'भाषा चयन' : 'SELECT LANGUAGE'}</span>
            </div>
            <span className="sh-lang-active-chip">
              {language === 'hi' ? 'हिन्दी (HI)' : 'English (EN)'}
            </span>
          </div>

          {/* English Option */}
          <button
            type="button"
            role="option"
            aria-selected={language === 'en'}
            onClick={() => {
              setLanguage('en');
              setIsLangDropdownOpen(false);
            }}
            className={`sh-lang-option ${language === 'en' ? 'active' : ''}`}
          >
            <div className="sh-lang-option-left">
              <div className="sh-lang-flag-box">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="sh-lang-svg-emblem">
                  <circle cx="12" cy="12" r="11" fill="#2563EB" />
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" fill="none" stroke="#FFFFFF" strokeWidth="1.3" />
                  <path d="M2 12h20" stroke="#FFFFFF" strokeWidth="1.3" />
                  <ellipse cx="12" cy="12" rx="10" ry="4.5" fill="none" stroke="#FFFFFF" strokeWidth="1" strokeDasharray="1 1" opacity="0.6" />
                </svg>
              </div>
              <div className="sh-lang-text-group">
                <div className="sh-lang-name">
                  English
                  <span className="sh-lang-badge">EN</span>
                </div>
                <div className="sh-lang-subtext">English (India & Global)</div>
              </div>
            </div>
            {language === 'en' && (
              <div className="sh-lang-check-badge">
                <Check size={12} strokeWidth={3} />
              </div>
            )}
          </button>

          {/* Hindi Option */}
          <button
            type="button"
            role="option"
            aria-selected={language === 'hi'}
            onClick={() => {
              setLanguage('hi');
              setIsLangDropdownOpen(false);
            }}
            className={`sh-lang-option ${language === 'hi' ? 'active' : ''}`}
          >
            <div className="sh-lang-option-left">
              <div className="sh-lang-flag-box">
                <svg width="24" height="24" viewBox="0 0 32 32" className="sh-lang-svg-flag">
                  <defs>
                    <clipPath id="sh-tiranga-clip">
                      <rect width="32" height="32" rx="6" />
                    </clipPath>
                  </defs>
                  <g clipPath="url(#sh-tiranga-clip)">
                    <rect width="32" height="10.67" fill="#FF9933" />
                    <rect y="10.67" width="32" height="10.67" fill="#FFFFFF" />
                    <rect y="21.33" width="32" height="10.67" fill="#138808" />
                    <circle cx="16" cy="16" r="4.2" fill="none" stroke="#000080" strokeWidth="0.8" />
                    <circle cx="16" cy="16" r="0.9" fill="#000080" />
                    {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                      <line
                        key={deg}
                        x1={16 - 4.2 * Math.cos((deg * Math.PI) / 180)}
                        y1={16 - 4.2 * Math.sin((deg * Math.PI) / 180)}
                        x2={16 + 4.2 * Math.cos((deg * Math.PI) / 180)}
                        y2={16 + 4.2 * Math.sin((deg * Math.PI) / 180)}
                        stroke="#000080"
                        strokeWidth="0.45"
                      />
                    ))}
                  </g>
                </svg>
              </div>
              <div className="sh-lang-text-group">
                <div className="sh-lang-name">
                  हिंदी
                  <span className="sh-lang-badge">HI</span>
                </div>
                <div className="sh-lang-subtext">Hindi (हिन्दी)</div>
              </div>
            </div>
            {language === 'hi' && (
              <div className="sh-lang-check-badge">
                <Check size={12} strokeWidth={3} />
              </div>
            )}
          </button>

          {/* Footer Banner */}
          <div className="sh-lang-dropdown-footer">
            <Sparkles size={11} className="sh-lang-footer-sparkle" />
            <span>{language === 'hi' ? 'जल्द उपलब्ध: मराठी, तमिल, तेलुगु' : 'Regional languages coming soon'}</span>
          </div>
        </div>
      )}
    </div>
  );
};

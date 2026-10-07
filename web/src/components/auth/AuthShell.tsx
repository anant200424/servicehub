import React from 'react';
import { ArrowLeft, Globe, Moon, Sun } from 'lucide-react';
import { ServiceHubLogo } from '../common/ServiceHubLogo.js';
import { useThemeLanguage } from '../../context/ThemeLanguageContext.js';

export interface AuthShellProps {
  children: React.ReactNode;
  backButtonId?: string;
  onNavigate: (route: string) => void;
  maxWidth?: number | string;
  showcaseHero?: React.ReactNode;
  isSplitLayout?: boolean;
}

export const AuthShell: React.FC<AuthShellProps> = ({
  children,
  backButtonId = 'auth-back-to-home-btn',
  onNavigate,
  maxWidth = 480,
  showcaseHero,
}) => {
  const { theme, toggleTheme, language, toggleLanguage, t } = useThemeLanguage();

  return (
    <div className="sh-auth-page-wrapper">
      {/* Focused, distraction-free top navigation header */}
      <header className="sh-auth-header">
        <div className="sh-auth-header-inner">
          {/* Primary brand anchor on left */}
          <button
            type="button"
            className="sh-auth-brand-btn"
            onClick={() => onNavigate('landing')}
            aria-label="ServiceHub Home"
            title="ServiceHub Home"
          >
            <ServiceHubLogo size="md" />
          </button>

          {/* Minimal utility cluster on right */}
          <div className="sh-auth-header-actions">
            {/* Back to Home action */}
            <button
              type="button"
              className="sh-auth-nav-link"
              id={backButtonId}
              onClick={() => onNavigate('landing')}
              aria-label={t('common.back_to_home', 'Back to Home')}
            >
              <ArrowLeft size={15} aria-hidden="true" />
              <span>{t('common.back_to_home', 'Back to Home')}</span>
            </button>

            <span className="sh-auth-nav-divider" aria-hidden="true" />

            {/* Language switch */}
            <button
              type="button"
              className="sh-auth-utility-btn"
              onClick={toggleLanguage}
              title={language === 'hi' ? 'Switch to English' : 'हिन्दी में बदलें'}
              aria-label={`Current language: ${language === 'hi' ? 'Hindi' : 'English'}`}
            >
              <Globe size={14} aria-hidden="true" />
              <span>{language === 'hi' ? 'हिन्दी' : 'EN'}</span>
            </button>

            {/* Dark / Light theme toggle */}
            <button
              type="button"
              className="sh-auth-utility-btn sh-auth-theme-btn"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to Light mode' : 'Switch to Dark mode'}
              aria-label={`Toggle theme (currently ${theme})`}
            >
              {theme === 'dark' ? <Sun size={14} aria-hidden="true" /> : <Moon size={14} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className={`sh-auth-main-area ${showcaseHero ? 'is-split-layout' : ''}`} role="main">
        {showcaseHero ? (
          <div className="sh-auth-split-layout-container">
            <aside className="sh-auth-split-showcase-aside" aria-label="Why ServiceHub">
              {showcaseHero}
            </aside>
            <div className="sh-auth-split-form-wrapper" style={{ maxWidth: typeof maxWidth === 'number' ? `${maxWidth}px` : maxWidth }}>
              <div className="sh-auth-card sh-auth-split-card" role="region">
                {children}
              </div>
            </div>
          </div>
        ) : (
          <div
            className="sh-auth-card-container"
            style={{ maxWidth: typeof maxWidth === 'number' ? `${maxWidth}px` : maxWidth }}
          >
            <div className="sh-auth-card" role="region">
              {children}
            </div>
          </div>
        )}
      </main>

      {/* Focused minimal authentication footer */}
      <footer className="sh-auth-footer">
        <div className="sh-auth-footer-inner">
          <div className="sh-auth-footer-links">
            <button
              type="button"
              className="sh-auth-footer-link"
              onClick={() => onNavigate('landing')}
            >
              {t('footer.terms', 'Terms of Service')}
            </button>
            <span className="sh-auth-footer-dot" aria-hidden="true">•</span>
            <button
              type="button"
              className="sh-auth-footer-link"
              onClick={() => onNavigate('landing')}
            >
              {t('footer.privacy', 'Privacy Policy')}
            </button>
            <span className="sh-auth-footer-dot" aria-hidden="true">•</span>
            <button
              type="button"
              className="sh-auth-footer-link"
              onClick={() => {
                window.dispatchEvent(new CustomEvent('open-help-modal'));
              }}
            >
              {t('common.help', 'Help & Support')}
            </button>
          </div>
          <p className="sh-auth-footer-copy">
            © {new Date().getFullYear()} ServiceHub Technologies Inc. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

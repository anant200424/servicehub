import React, { useState } from 'react';
import { Globe } from 'lucide-react';

interface NavbarLanguagePopoverProps {
  language: string;
  setLanguage?: (lang: 'en' | 'hi') => void;
  toggleLanguage?: () => void;
  isLangDropdownOpen?: boolean;
  setIsLangDropdownOpen?: (open: boolean | ((prev: boolean) => boolean)) => void;
  langDropdownRef?: React.Ref<HTMLDivElement>;
}

export const NavbarLanguagePopover: React.FC<NavbarLanguagePopoverProps> = ({
  language,
  setLanguage,
  toggleLanguage,
  langDropdownRef,
}) => {
  const [isSpinning, setIsSpinning] = useState(false);
  const isHindi = language === 'hi';

  const handleToggle = () => {
    setIsSpinning(true);
    setTimeout(() => setIsSpinning(false), 320);

    if (toggleLanguage) {
      toggleLanguage();
    } else if (setLanguage) {
      setLanguage(isHindi ? 'en' : 'hi');
    }
  };

  const currentLabel = isHindi ? 'हिन्दी' : 'EN';
  const actionTitle = isHindi
    ? 'Switch to English (अंग्रेज़ी में बदलें)'
    : 'हिंदी में बदलें (Switch to Hindi)';

  return (
    <div
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
      }}
      ref={langDropdownRef}
    >
      <button
        type="button"
        id="navbar-language-selector"
        onClick={handleToggle}
        aria-label={actionTitle}
        title={actionTitle}
        className="sh-topbar-lang-btn"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          height: 28,
          padding: '0 8px',
          backgroundColor: 'transparent',
          border: 'none',
          borderRadius: 9999,
          cursor: 'pointer',
          color: 'var(--sh-text-primary)',
          fontSize: '0.8125rem',
          fontWeight: 700,
          transition: 'all 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
          userSelect: 'none',
        }}
      >
        <Globe
          size={14}
          style={{
            color: '#E11D48',
            flexShrink: 0,
            transform: isSpinning ? 'rotate(180deg) scale(1.15)' : 'rotate(0deg) scale(1)',
            transition: 'transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        />
        <span
          style={{
            letterSpacing: '0.02em',
            lineHeight: 1,
            fontWeight: 700,
          }}
        >
          {currentLabel}
        </span>
      </button>
    </div>
  );
};


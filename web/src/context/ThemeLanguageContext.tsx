import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations, LanguageMode } from '../locales/translations.js';

export type ThemeMode = 'light' | 'dark';
export type { LanguageMode };

interface ThemeLanguageContextType {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
  language: LanguageMode;
  setLanguage: (lang: LanguageMode) => void;
  toggleLanguage: () => void;
  t: (key: string, fallback?: string) => string;
  languageNotice: string | null;
}

const ThemeLanguageContext = createContext<ThemeLanguageContextType | undefined>(undefined);

export const ThemeLanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Theme state
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('sh_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  // Language state
  const [language, setLanguageState] = useState<LanguageMode>(() => {
    const saved = localStorage.getItem('sh_lang');
    return saved === 'hi' ? 'hi' : 'en';
  });

  // Notice toast state
  const [languageNotice, setLanguageNotice] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('sh_theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('lang', language);
    localStorage.setItem('sh_lang', language);
  }, [language]);

  const toggleTheme = () => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const setTheme = (newTheme: ThemeMode) => {
    setThemeState(newTheme);
  };

  const triggerLanguageNotice = (newLang: LanguageMode) => {
    const msg = newLang === 'hi' ? 'भाषा सफलतापूर्वक बदल दी गई है।' : 'Language changed to English.';
    setLanguageNotice(msg);
    setTimeout(() => {
      setLanguageNotice((current) => (current === msg ? null : current));
    }, 3200);
  };

  const setLanguage = (lang: LanguageMode) => {
    if (lang === language) return;
    setLanguageState(lang);
    triggerLanguageNotice(lang);
  };

  const toggleLanguage = () => {
    const nextLang = language === 'en' ? 'hi' : 'en';
    setLanguageState(nextLang);
    triggerLanguageNotice(nextLang);
  };

  const t = (key: string, fallback?: string): string => {
    const dict = translations[language];
    if (dict && dict[key]) {
      return dict[key];
    }
    const fallbackDict = translations['en'];
    if (fallbackDict && fallbackDict[key]) {
      return fallbackDict[key];
    }
    return fallback || key;
  };

  return (
    <ThemeLanguageContext.Provider
      value={{
        theme,
        toggleTheme,
        setTheme,
        language,
        setLanguage,
        toggleLanguage,
        t,
        languageNotice,
      }}
    >
      {children}
      {/* Toast Notice when Language Changes */}
      {languageNotice && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: 'fixed',
            bottom: 30,
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: '#0F172A',
            color: '#FFFFFF',
            padding: '10px 22px',
            borderRadius: 9999,
            fontSize: '0.875rem',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.28)',
            zIndex: 99999,
            border: '1px solid rgba(225, 29, 72, 0.4)',
            animation: 'sh-slide-up 240ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: '#10B981',
              display: 'inline-block',
            }}
          />
          <span>{languageNotice}</span>
        </div>
      )}
    </ThemeLanguageContext.Provider>
  );
};

export const useThemeLanguage = (): ThemeLanguageContextType => {
  const context = useContext(ThemeLanguageContext);
  if (!context) {
    throw new Error('useThemeLanguage must be used within a ThemeLanguageProvider');
  }
  return context;
};

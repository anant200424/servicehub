import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { ServiceHubLogo } from '../common/ServiceHubLogo.js';
import {
  Menu,
  Sun,
  Moon,
} from 'lucide-react';
import { apiRequest } from '../../services/apiClient.js';
import { HeaderSearch } from '../common/HeaderSearch.js';
import { HelpSupportModal } from '../common/HelpSupportModal.js';
import { UserProfileModal } from '../common/UserProfileModal.js';
import { useThemeLanguage } from '../../context/ThemeLanguageContext.js';
import { NavbarLanguagePopover } from './NavbarLanguagePopover.js';
import { NavbarProfileMenu } from './NavbarProfileMenu.js';
import { NavbarMobileDrawer } from './NavbarMobileDrawer.js';

interface NavbarProps {
  onNavigate: (route: string, params?: any) => void;
  currentRoute: string;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigate, currentRoute }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, toggleTheme, language, setLanguage, toggleLanguage, t } = useThemeLanguage();
  const [unreadCount, setUnreadCount] = useState(1);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isNavProfileModalOpen, setIsNavProfileModalOpen] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [navSearchQuery] = useState('');
  const [navCity, setNavCity] = useState<string>(() => {
    return localStorage.getItem('sh_selected_city') || 'Bangalore';
  });
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const langDropdownRef = useRef<HTMLDivElement>(null);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  const [activeNavSection, setActiveNavSection] = useState<string>(() => {
    if (currentRoute === 'how-it-works') return 'how-it-works';
    if (currentRoute === 'about') return 'about';
    return '';
  });

  useEffect(() => {
    if (currentRoute === 'how-it-works') {
      setActiveNavSection('how-it-works');
    } else if (currentRoute === 'about') {
      setActiveNavSection('about');
    } else if (currentRoute === 'landing') {
      // retain scroll-spy or empty
    } else {
      setActiveNavSection('');
    }
  }, [currentRoute]);

  useEffect(() => {
    const handleSection = (e: any) => {
      if (currentRoute === 'landing' || currentRoute === 'how-it-works' || currentRoute === 'about') {
        setActiveNavSection(e.detail || '');
      }
    };
    window.addEventListener('sh-active-section', handleSection);
    return () => window.removeEventListener('sh-active-section', handleSection);
  }, [currentRoute]);

  const isHowItWorksActive = currentRoute === 'how-it-works' || (currentRoute === 'landing' && activeNavSection === 'how-it-works');
  const isAboutActive = currentRoute === 'about' || (currentRoute === 'landing' && activeNavSection === 'about');
  const isServicesActive = currentRoute === 'services';
  const isHomeActive = (currentRoute === 'landing' && !activeNavSection && !isHowItWorksActive && !isAboutActive);

  const POPULAR_CITIES = [
    'Bangalore',
    'Mumbai',
    'Delhi NCR',
    'Hyderabad',
    'Pune',
    'Chennai',
    'Kolkata',
    'Ahmedabad',
  ];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (langDropdownRef.current && !langDropdownRef.current.contains(event.target as Node)) {
        setIsLangDropdownOpen(false);
      }
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsLangDropdownOpen(false);
        setIsMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (isMobileDrawerOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileDrawerOpen]);

  const handleCitySelect = (city: string) => {
    setNavCity(city);
    localStorage.setItem('sh_selected_city', city);
    window.dispatchEvent(new CustomEvent('city-changed', { detail: { city } }));
    if (currentRoute === 'services') {
      onNavigate('services', { search: navSearchQuery, location: city });
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      apiRequest('/notifications?limit=5').then((res) => {
        if (res.success && res.data?.unreadCount) {
          setUnreadCount(res.data.unreadCount);
        }
      }).catch(() => {});
    }
  }, [isAuthenticated, currentRoute]);

  const handleLogout = async () => {
    await logout();
    onNavigate('landing');
  };

  const topTickerItems = [
    language === 'hi' ? '50+ सत्यापित डोरस्टेप सेवाएं' : '50+ Verified Doorstep Services',
    language === 'hi' ? '₹10,000 इन-होम सुरक्षा गारंटी' : '₹10,000 In-Home Protection Guarantee',
    language === 'hi' ? 'सत्यापित पृष्ठभूमि-जांचे विशेषज्ञ' : 'Verified Background-Checked Specialists',
    language === 'hi' ? '2 घंटे में एक्सप्रेस डोरस्टेप आगमन' : '2-Hour Express Doorstep Arrival',
    language === 'hi' ? '100% एस्क्रो सुरक्षित भुगतान' : '100% Escrow Protected Payments',
    language === 'hi' ? '30 दिन की निःशुल्क री-वर्क वारंटी' : '30-Day Free Re-work Warranty',
    language === 'hi' ? '24/7 समर्पित ग्राहक हेल्पलाइन 1800-SERVICE-HUB' : '24/7 Dedicated Support: 1800-SERVICE-HUB',
  ];

  return (
    <header
      style={{
        backgroundColor: 'var(--sh-bg-surface)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--sh-border)',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        width: '100%',
        zIndex: 500,
        boxShadow: '0 2px 10px rgba(15, 23, 42, 0.05)',
      }}
    >
      {/* Enterprise Top Announcement Ticker Bar (Edge-to-Edge above Navigation Bar - Matching Ref Image 2) */}
      <div className="sh-top-announcement-bar" title="ServiceHub Verified Doorstep Services">
        <div className="sh-top-marquee-track">
          {topTickerItems.concat(topTickerItems).map((text, idx) => (
            <div key={idx} className="sh-top-marquee-item">
              <span className="sh-top-marquee-star">✦</span>
              <span>{text}</span>
            </div>
          ))}
        </div>
      </div>

      <div
        className="sh-container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 68,
        }}
      >
        {/* Left: Brand Logo + Desktop Navigation in unified cluster */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(10px, 1.8vw, 24px)', minWidth: 0 }}>
          <ServiceHubLogo
            size="md"
            animated={false}
            onClick={() => {
              onNavigate('landing');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />

          {/* Desktop Navigation Tabs */}
          <nav className="sh-nav-desktop" style={{ display: 'flex', alignItems: 'center', gap: 'clamp(8px, 1.2vw, 18px)', marginRight: 'clamp(4px, 1vw, 12px)' }}>
            {/* 1. Home Tab */}
            <button
              onClick={() => {
                setActiveNavSection('');
                onNavigate('landing');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              style={{
                background: 'none',
                border: 'none',
                fontWeight: isHomeActive ? 700 : 600,
                fontSize: '0.9375rem',
                color: isHomeActive ? 'var(--sh-text-primary)' : 'var(--sh-text-secondary)',
                cursor: 'pointer',
                padding: '8px 4px',
                position: 'relative',
                display: 'inline-flex',
                flexDirection: 'column',
                alignItems: 'center',
                transition: 'color 0.15s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#E11D48')}
              onMouseLeave={(e) => (e.currentTarget.style.color = isHomeActive ? 'var(--sh-text-primary)' : 'var(--sh-text-secondary)')}
            >
              <span>{t('nav.home', 'Home')}</span>
              {isHomeActive && (
                <span
                  style={{
                    position: 'absolute',
                    bottom: -6,
                    left: 0,
                    right: 0,
                    height: 3,
                    backgroundColor: '#E11D48',
                    borderRadius: 9999,
                  }}
                />
              )}
            </button>

            {/* 2. Services Tab */}
            <button
              onClick={() => {
                setActiveNavSection('');
                onNavigate('services');
              }}
              style={{
                background: 'none',
                border: 'none',
                fontWeight: isServicesActive ? 700 : 600,
                fontSize: '0.9375rem',
                color: isServicesActive ? 'var(--sh-text-primary)' : 'var(--sh-text-secondary)',
                cursor: 'pointer',
                padding: '8px 4px',
                position: 'relative',
                display: 'inline-flex',
                flexDirection: 'column',
                alignItems: 'center',
                transition: 'color 0.15s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#E11D48')}
              onMouseLeave={(e) => (e.currentTarget.style.color = isServicesActive ? 'var(--sh-text-primary)' : 'var(--sh-text-secondary)')}
            >
              <span>{t('nav.services', 'Services')}</span>
              {isServicesActive && (
                <span
                  style={{
                    position: 'absolute',
                    bottom: -6,
                    left: 0,
                    right: 0,
                    height: 3,
                    backgroundColor: '#E11D48',
                    borderRadius: 9999,
                  }}
                />
              )}
            </button>

            {/* 3. How It Works Tab */}
            <button
              onClick={() => {
                setActiveNavSection('how-it-works');
                onNavigate('how-it-works');
                const el = document.getElementById('how-it-works-section');
                if (el) {
                  const top = el.getBoundingClientRect().top + window.scrollY - 80;
                  window.scrollTo({ top, behavior: 'smooth' });
                }
              }}
              style={{
                background: 'none',
                border: 'none',
                fontWeight: isHowItWorksActive ? 700 : 600,
                fontSize: '0.9375rem',
                color: isHowItWorksActive ? 'var(--sh-text-primary)' : 'var(--sh-text-secondary)',
                cursor: 'pointer',
                padding: '8px 4px',
                position: 'relative',
                display: 'inline-flex',
                flexDirection: 'column',
                alignItems: 'center',
                transition: 'color 0.15s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#E11D48')}
              onMouseLeave={(e) => (e.currentTarget.style.color = isHowItWorksActive ? 'var(--sh-text-primary)' : 'var(--sh-text-secondary)')}
            >
              <span>{language === 'hi' ? 'ServiceHub कैसे काम करता है?' : 'How It Works'}</span>
              {isHowItWorksActive && (
                <span
                  style={{
                    position: 'absolute',
                    bottom: -6,
                    left: 0,
                    right: 0,
                    height: 3,
                    backgroundColor: '#E11D48',
                    borderRadius: 9999,
                  }}
                />
              )}
            </button>

            {/* 4. About Tab */}
            <button
              onClick={() => {
                setActiveNavSection('about');
                onNavigate('about');
                const el = document.getElementById('about-why-us-section');
                if (el) {
                  const top = el.getBoundingClientRect().top + window.scrollY - 80;
                  window.scrollTo({ top, behavior: 'smooth' });
                }
              }}
              style={{
                background: 'none',
                border: 'none',
                fontWeight: isAboutActive ? 700 : 600,
                fontSize: '0.9375rem',
                color: isAboutActive ? 'var(--sh-text-primary)' : 'var(--sh-text-secondary)',
                cursor: 'pointer',
                padding: '8px 4px',
                position: 'relative',
                display: 'inline-flex',
                flexDirection: 'column',
                alignItems: 'center',
                transition: 'color 0.15s ease',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#E11D48')}
              onMouseLeave={(e) => (e.currentTarget.style.color = isAboutActive ? 'var(--sh-text-primary)' : 'var(--sh-text-secondary)')}
            >
              <span>{language === 'hi' ? 'ServiceHub क्यों चुनें?' : 'About'}</span>
              {isAboutActive && (
                <span
                  style={{
                    position: 'absolute',
                    bottom: -6,
                    left: 0,
                    right: 0,
                    height: 3,
                    backgroundColor: '#E11D48',
                    borderRadius: 9999,
                  }}
                />
              )}
            </button>
          </nav>
        </div>

        {/* Right Section: Search Capsule, Grouped Language+Darkmode, and Auth Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(8px, 1.2vw, 14px)', flexShrink: 0 }}>
          {/* Global Header Search Entry Point */}
          <HeaderSearch onNavigate={onNavigate} className="sh-btn-desktop-only" />

          {/* Grouped Language & Darkmode with vertical separator line */}
          <div
            style={{
              position: 'relative',
              display: 'inline-flex',
              alignItems: 'center',
              backgroundColor: 'var(--sh-bg-canvas)',
              border: '1px solid var(--sh-border)',
              borderRadius: 9999,
              padding: '3px 6px',
              gap: 2,
            }}
            id="topbar-utility-group"
            className="sh-topbar-utility-group"
          >
            <NavbarLanguagePopover
              language={language}
              setLanguage={setLanguage}
              toggleLanguage={toggleLanguage}
              isLangDropdownOpen={isLangDropdownOpen}
              setIsLangDropdownOpen={setIsLangDropdownOpen}
              langDropdownRef={langDropdownRef}
            />

            {/* Vertical Divider Line between Language & Darkmode */}
            <div
              style={{
                width: 1,
                height: 16,
                backgroundColor: 'var(--sh-border)',
                margin: '0 2px',
              }}
            />

            <button
              type="button"
              onClick={toggleTheme}
              className="sh-topbar-icon-btn"
              style={{ width: 28, height: 28, border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              title={theme === 'dark' ? t('common.theme_light', 'Switch to Light Mode') : t('common.theme_dark', 'Switch to Dark Mode')}
              aria-label="Toggle Theme Mode"
            >
              {theme === 'dark' ? <Sun size={15} color="#FBBF24" /> : <Moon size={15} />}
            </button>
          </div>

          {/* Authenticated Profile or Login & Sign Up */}
          <NavbarProfileMenu
            user={user}
            isAuthenticated={isAuthenticated}
            currentRoute={currentRoute}
            isMenuOpen={isMenuOpen}
            setIsMenuOpen={setIsMenuOpen}
            profileDropdownRef={profileDropdownRef}
            setIsNavProfileModalOpen={setIsNavProfileModalOpen}
            onNavigate={onNavigate}
            handleLogout={handleLogout}
            unreadCount={unreadCount}
            t={t}
          />

          {/* Mobile Menu Toggle Button (Visible only on mobile/tablet <= 992px) */}
          <button
            type="button"
            className="sh-nav-mobile-toggle sh-mobile-menu-btn"
            onClick={() => setIsMobileDrawerOpen(true)}
            aria-label="Open mobile menu"
            style={{
              border: '1px solid var(--sh-border)',
              backgroundColor: 'var(--sh-bg-surface)',
              borderRadius: 10,
              padding: 8,
              cursor: 'pointer',
              color: 'var(--sh-text-primary)',
            }}
          >
            <Menu size={22} />
          </button>
        </div>
      </div>

      {/* Slide-out Mobile Navigation Drawer Rendered in Document Body Portal */}
      <NavbarMobileDrawer
        isMobileDrawerOpen={isMobileDrawerOpen}
        setIsMobileDrawerOpen={setIsMobileDrawerOpen}
        isAuthenticated={isAuthenticated}
        user={user}
        currentRoute={currentRoute}
        onNavigate={onNavigate}
        handleLogout={handleLogout}
        setIsNavProfileModalOpen={setIsNavProfileModalOpen}
        navCity={navCity}
        handleCitySelect={handleCitySelect}
        POPULAR_CITIES={POPULAR_CITIES}
        language={language}
        t={t}
        isHomeActive={isHomeActive}
        isServicesActive={isServicesActive}
        isHowItWorksActive={isHowItWorksActive}
        isAboutActive={isAboutActive}
        setActiveNavSection={setActiveNavSection}
      />

      {/* Help Modal */}
      <HelpSupportModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        onNavigate={onNavigate}
      />

      {/* Universal User Profile & Cover Photo Modal */}
      <UserProfileModal
        isOpen={isNavProfileModalOpen}
        onClose={() => setIsNavProfileModalOpen(false)}
        isDark={theme === 'dark'}
      />
    </header>
  );
};

import React from 'react';
import { createPortal } from 'react-dom';
import { X, MapPin, User as UserIcon } from 'lucide-react';
import { ServiceHubLogo } from '../common/ServiceHubLogo.js';

interface NavbarMobileDrawerProps {
  isMobileDrawerOpen: boolean;
  setIsMobileDrawerOpen: (open: boolean) => void;
  isAuthenticated: boolean;
  user: any;
  currentRoute?: string;
  onNavigate: (route: string) => void;
  handleLogout: () => void;
  setIsNavProfileModalOpen: (open: boolean) => void;
  navCity: string;
  handleCitySelect: (city: string) => void;
  POPULAR_CITIES: string[];
  language: string;
  t: (key: string, fallback: string) => string;
  isHomeActive: boolean;
  isServicesActive: boolean;
  isHowItWorksActive: boolean;
  isAboutActive: boolean;
  setActiveNavSection: (sec: string) => void;
}

export const NavbarMobileDrawer: React.FC<NavbarMobileDrawerProps> = ({
  isMobileDrawerOpen,
  setIsMobileDrawerOpen,
  isAuthenticated,
  user,
  currentRoute,
  onNavigate,
  handleLogout,
  setIsNavProfileModalOpen,
  navCity,
  handleCitySelect,
  POPULAR_CITIES,
  language,
  t,
  isHomeActive,
  isServicesActive,
  isHowItWorksActive,
  isAboutActive,
  setActiveNavSection,
}) => {
  if (!isMobileDrawerOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="sh-mobile-drawer-overlay"
      onClick={() => setIsMobileDrawerOpen(false)}
    >
      <div
        className="sh-mobile-drawer-content"
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, paddingBottom: 14, borderBottom: '1px solid var(--sh-border)' }}>
          <ServiceHubLogo size="sm" />
          <button
            type="button"
            onClick={() => setIsMobileDrawerOpen(false)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: 6,
              color: 'var(--sh-text-secondary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            aria-label="Close menu"
          >
            <X size={22} />
          </button>
        </div>

        {/* Top Quick Auth Banner in Mobile Drawer */}
        {!isAuthenticated ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 10,
              marginBottom: 16,
              padding: 8,
              borderRadius: 14,
              backgroundColor: 'var(--sh-bg-canvas, #F8FAFC)',
              border: '1px solid var(--sh-border)',
            }}
          >
            <button
              type="button"
              onClick={() => {
                setIsMobileDrawerOpen(false);
                onNavigate('login');
              }}
              style={{
                padding: '10px 8px',
                borderRadius: 10,
                backgroundColor: currentRoute === 'login' ? '#E11D48' : 'var(--sh-bg-surface, #FFFFFF)',
                color: currentRoute === 'login' ? '#FFFFFF' : 'var(--sh-text-primary)',
                border: '1px solid var(--sh-border)',
                fontWeight: 700,
                fontSize: '0.8125rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <span>🔑 Login</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsMobileDrawerOpen(false);
                onNavigate('register');
              }}
              style={{
                padding: '10px 8px',
                borderRadius: 10,
                backgroundColor: '#E11D48',
                color: '#FFFFFF',
                border: 'none',
                fontWeight: 700,
                fontSize: '0.8125rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                boxShadow: '0 2px 8px rgba(225, 29, 72, 0.3)',
              }}
            >
              <span>✨ Sign Up</span>
            </button>
          </div>
        ) : (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 14px',
              borderRadius: 14,
              backgroundColor: 'var(--sh-bg-canvas, #F8FAFC)',
              border: '1px solid var(--sh-border)',
              marginBottom: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  backgroundColor: '#E11D48',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: '0.9rem',
                  overflow: 'hidden',
                }}
              >
                {user?.avatarUrl ? (
                  <img src={user.avatarUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  user?.firstName ? user.firstName.charAt(0).toUpperCase() : 'A'
                )}
              </div>
              <div>
                <div style={{ fontSize: '0.875rem', fontWeight: 800, color: 'var(--sh-text-primary)' }}>
                  {user?.firstName || 'Alex'} {user?.lastName || ''}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--sh-text-secondary)' }}>
                  {user?.email}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsMobileDrawerOpen(false);
                setIsNavProfileModalOpen(true);
              }}
              style={{
                padding: '6px 10px',
                borderRadius: 8,
                border: '1px solid #E11D48',
                backgroundColor: 'rgba(225, 29, 72, 0.1)',
                color: '#E11D48',
                fontSize: '0.72rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Edit
            </button>
          </div>
        )}

        {/* Mobile City Selector */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 14px',
            borderRadius: '12px',
            backgroundColor: 'var(--sh-bg-canvas, #F8FAFC)',
            border: '1px solid var(--sh-border, #E2E8F0)',
            marginBottom: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <MapPin size={16} color="var(--sh-primary, #E11D48)" />
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--sh-text-primary)' }}>
              {language === 'hi' ? 'शहर:' : 'City:'}
            </span>
          </div>
          <select
            value={navCity}
            onChange={(e) => handleCitySelect(e.target.value)}
            style={{
              border: 'none',
              background: 'transparent',
              color: 'var(--sh-primary, #E11D48)',
              fontWeight: 700,
              fontSize: '0.84rem',
              outline: 'none',
              cursor: 'pointer',
            }}
          >
            {POPULAR_CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
          <button
            type="button"
            className={`sh-mobile-nav-item ${isHomeActive ? 'active' : ''}`}
            onClick={() => {
              setIsMobileDrawerOpen(false);
              setActiveNavSection('');
              onNavigate('landing');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <span>{t('nav.home', 'Home')}</span>
          </button>

          <button
            type="button"
            className={`sh-mobile-nav-item ${isServicesActive ? 'active' : ''}`}
            onClick={() => {
              setIsMobileDrawerOpen(false);
              setActiveNavSection('');
              onNavigate('services');
            }}
          >
            <span>{t('nav.services', 'Services')}</span>
          </button>

          <button
            type="button"
            className={`sh-mobile-nav-item ${isHowItWorksActive ? 'active' : ''}`}
            onClick={() => {
              setIsMobileDrawerOpen(false);
              setActiveNavSection('how-it-works');
              onNavigate('how-it-works');
              const el = document.getElementById('how-it-works-section');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            <span>{language === 'hi' ? 'ServiceHub कैसे काम करता है?' : 'How It Works'}</span>
          </button>

          <button
            type="button"
            className={`sh-mobile-nav-item ${isAboutActive ? 'active' : ''}`}
            onClick={() => {
              setIsMobileDrawerOpen(false);
              setActiveNavSection('about');
              onNavigate('about');
              const el = document.getElementById('about-why-us-section');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            <span>{language === 'hi' ? 'ServiceHub क्यों चुनें?' : 'About'}</span>
          </button>

          {isAuthenticated && (
            <button
              type="button"
              className="sh-mobile-nav-item"
              onClick={() => {
                setIsMobileDrawerOpen(false);
                onNavigate('customer-bookings');
              }}
            >
              <span>{t('nav.my_bookings', 'My Bookings')}</span>
            </button>
          )}
        </div>

        <div style={{ paddingTop: 16, borderTop: '1px solid var(--sh-border)', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {isAuthenticated ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setIsMobileDrawerOpen(false);
                  setIsNavProfileModalOpen(true);
                }}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: 'var(--sh-radius-full)',
                  border: '1px solid var(--sh-border)',
                  backgroundColor: 'transparent',
                  color: 'var(--sh-text-primary)',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                }}
              >
                <UserIcon size={16} />
                <span>{t('nav.profile', 'Profile')}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMobileDrawerOpen(false);
                  handleLogout();
                }}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: 'var(--sh-radius-full)',
                  backgroundColor: 'var(--sh-danger)',
                  color: '#FFFFFF',
                  border: 'none',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {t('nav.logout', 'Logout')}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  setIsMobileDrawerOpen(false);
                  onNavigate('login');
                }}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: 'var(--sh-radius-full)',
                  border: currentRoute === 'login' ? 'none' : '1px solid var(--sh-border)',
                  backgroundColor: currentRoute === 'login' ? '#E11D48' : 'transparent',
                  color: currentRoute === 'login' ? '#FFFFFF' : 'var(--sh-text-primary)',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: currentRoute === 'login' ? '0 2px 10px rgba(225, 29, 72, 0.35)' : 'none',
                }}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMobileDrawerOpen(false);
                  onNavigate('register');
                }}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: 'var(--sh-radius-full)',
                  border: currentRoute === 'register' || currentRoute === 'signup' ? 'none' : (currentRoute === 'login' ? '1px solid var(--sh-border)' : 'none'),
                  backgroundColor: currentRoute === 'register' || currentRoute === 'signup' ? '#E11D48' : (currentRoute === 'login' ? 'transparent' : '#E11D48'),
                  color: currentRoute === 'register' || currentRoute === 'signup' ? '#FFFFFF' : (currentRoute === 'login' ? 'var(--sh-text-primary)' : '#FFFFFF'),
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: currentRoute !== 'login' ? '0 2px 10px rgba(225, 29, 72, 0.35)' : 'none',
                }}
              >
                Sign Up
              </button>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

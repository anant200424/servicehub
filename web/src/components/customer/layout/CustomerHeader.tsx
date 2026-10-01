import React, { useRef, useEffect } from 'react';
import {
  Menu,
  Search,
  ChevronDown,
  User,
  ShieldCheck,
  Shield,
  Settings,
  LogOut,
  Sun,
  Moon,
  Globe,
} from 'lucide-react';
import { NavTabType } from './CustomerSidebar';

export interface CustomerHeaderProps {
  language: 'en' | 'hi';
  toggleLanguage: () => void;
  theme: string;
  toggleTheme: () => void;
  isDark: boolean;
  activeNav: NavTabType;
  setActiveNav: (tab: NavTabType) => void;
  isSidebarCollapsed: boolean;
  setIsSidebarCollapsed: (v: boolean | ((prev: boolean) => boolean)) => void;
  setIsMobileDrawerOpen: (open: boolean) => void;
  searchFilter: string;
  setSearchFilter: (v: string) => void;
  user: any;
  profileName: string;
  isProfileMenuOpen: boolean;
  setIsProfileMenuOpen: (open: boolean) => void;
  setIsProfileModalOpen: (open: boolean) => void;
  setIsLogoutModalOpen: (open: boolean) => void;
}

export const CustomerHeader: React.FC<CustomerHeaderProps> = ({
  language,
  toggleLanguage,
  theme: _theme,
  toggleTheme,
  isDark,
  activeNav,
  setActiveNav,
  isSidebarCollapsed: _isSidebarCollapsed,
  setIsSidebarCollapsed,
  setIsMobileDrawerOpen,
  searchFilter,
  setSearchFilter,
  user,
  profileName,
  isProfileMenuOpen,
  setIsProfileMenuOpen,
  setIsProfileModalOpen,
  setIsLogoutModalOpen,
}) => {
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const profileTriggerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(e.target as Node) &&
        profileTriggerRef.current &&
        !profileTriggerRef.current.contains(e.target as Node)
      ) {
        setIsProfileMenuOpen(false);
      }
    };
    if (isProfileMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isProfileMenuOpen, setIsProfileMenuOpen]);

  const cardBg = isDark ? '#162032' : '#FFFFFF';
  const borderColor = isDark ? '#1E293B' : '#EEF2F6';
  const textPrimary = isDark ? '#F8FAFC' : '#1E293B';
  const textSecondary = isDark ? '#94A3B8' : '#64748B';

  return (
    <header className="sh-dashboard-header" style={{ borderBottom: `1px solid ${borderColor}`, backgroundColor: isDark ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.95)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* Mobile Hamburger Drawer Trigger */}
        <button
          type="button"
          onClick={() => setIsMobileDrawerOpen(true)}
          className="sh-dashboard-hamburger"
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        {/* Desktop Sidebar Collapse Trigger */}
        <button
          type="button"
          onClick={() => setIsSidebarCollapsed((prev) => !prev)}
          className="sh-dashboard-toggle-btn"
          title="Toggle Sidebar Collapse"
          aria-label="Toggle sidebar collapse"
        >
          <Menu size={18} />
        </button>

        {/* Page Context Breadcrumb & Live Health Indicator */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <h1 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0, color: textPrimary, letterSpacing: '-0.02em', lineHeight: 1.2 }}>
              {activeNav === 'dashboard'
                ? (language === 'hi' ? 'डैशबोर्ड' : 'Executive Overview')
                : activeNav === 'bookings'
                ? (language === 'hi' ? 'मेरी बुकिंग्स' : 'My Bookings')
                : activeNav === 'services'
                ? (language === 'hi' ? 'सेवाएं खोजें' : 'Services')
                : activeNav === 'checkout'
                ? (language === 'hi' ? 'बुकिंग एवं सुरक्षित चेकआउट' : 'Booking & Secure Checkout')
                : activeNav.charAt(0).toUpperCase() + activeNav.slice(1)}
            </h1>
            <span
              style={{
                fontSize: '0.65rem',
                fontWeight: 700,
                padding: '1px 6px',
                borderRadius: 4,
                backgroundColor: isDark ? 'rgba(16, 185, 129, 0.15)' : '#ECFDF5',
                color: '#10B981',
                border: '1px solid rgba(16, 185, 129, 0.25)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <span className="sh-live-pulse-dot" style={{ width: 5, height: 5, backgroundColor: '#10B981' }} />
              Live
            </span>
          </div>
          <p className="sh-customer-header-subtitle" style={{ fontSize: '0.7rem', color: textSecondary, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', lineHeight: 1.1 }}>
            {activeNav === 'dashboard'
              ? (language === 'hi' ? 'सर्विसहब प्रीमियम डोरस्टेप पोर्टल' : 'ServiceHub Premium Doorstep Portal')
              : activeNav === 'checkout'
              ? 'Verified Specialist Doorstep Appointment & Escrow Checkout'
              : `Managing ${activeNav}`}
          </p>
        </div>
      </div>

      {/* Right Header Controls */}
      <div className="sh-customer-header-right" style={{ display: 'flex', alignItems: 'center', gap: 12, position: 'relative' }}>
        {/* Search Input */}
        <div
          className="sh-customer-search-box"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            backgroundColor: isDark ? 'rgba(30, 41, 59, 0.6)' : '#F8FAFC',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #E2E8F0',
            borderRadius: 9999,
            padding: '6px 12px 6px 14px',
            width: 'clamp(140px, 20vw, 260px)',
            boxShadow: isDark ? 'inset 0 1px 2px rgba(0,0,0,0.2)' : 'inset 0 1px 2px rgba(0,0,0,0.03)',
          }}
        >
          <Search size={14} color={textSecondary} style={{ flexShrink: 0 }} />
          <input
            type="text"
            placeholder={language === 'hi' ? 'डैशबोर्ड में खोजें...' : 'Search dashboard...'}
            value={searchFilter}
            maxLength={60}
            onChange={(e) => setSearchFilter(e.target.value.slice(0, 60))}
            style={{
              border: 'none',
              outline: 'none',
              background: 'transparent',
              fontSize: '0.8125rem',
              color: textPrimary,
              width: '100%',
            }}
          />
          <span
            className="sh-customer-search-kbd"
            style={{
              fontSize: '0.625rem',
              fontWeight: 700,
              color: textSecondary,
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0',
              borderRadius: 4,
              padding: '1px 5px',
              userSelect: 'none',
              flexShrink: 0,
            }}
          >
            ⌘K
          </span>
        </div>

        {/* Quick Controls: Grouped Language & Theme Capsule Pill */}
        <div
          style={{
            position: 'relative',
            display: 'inline-flex',
            alignItems: 'center',
            backgroundColor: isDark ? 'rgba(30, 41, 59, 0.6)' : '#F8FAFC',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #CBD5E1',
            borderRadius: 9999,
            padding: '3px 8px',
            gap: 4,
          }}
        >
          <button
            type="button"
            onClick={toggleLanguage}
            title={language === 'hi' ? 'Switch to English' : 'हिंदी में बदलें'}
            style={{
              background: 'none',
              border: 'none',
              color: isDark ? '#F1F5F9' : '#0F172A',
              fontWeight: 700,
              fontSize: '0.75rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              padding: '2px 4px',
            }}
          >
            <span>{language.toUpperCase()}</span>
          </button>

          {/* Vertical Divider */}
          <div
            style={{
              width: 1,
              height: 14,
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.15)' : '#CBD5E1',
              margin: '0 2px',
            }}
          />

          <button
            type="button"
            onClick={toggleTheme}
            title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            style={{
              width: 24,
              height: 24,
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: isDark ? '#FBBF24' : '#64748B',
              padding: 0,
            }}
            aria-label="Toggle Theme"
          >
            {isDark ? <Sun size={15} color="#FBBF24" /> : <Moon size={15} color="#64748B" />}
          </button>
        </div>

        {/* Profile Dropdown Trigger */}
        <div
          ref={profileTriggerRef}
          onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '4px 8px 4px 4px',
            borderRadius: 9999,
            backgroundColor: isDark ? 'rgba(30, 41, 59, 0.6)' : '#F8FAFC',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #E2E8F0',
            cursor: 'pointer',
          }}
        >
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              backgroundColor: '#E11D48',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '0.78rem',
            }}
          >
            {profileName.charAt(0) || 'A'}
          </div>
          <span className="sh-customer-profile-name" style={{ fontSize: '0.78rem', fontWeight: 700, color: textPrimary }}>
            {user?.firstName || profileName.split(' ')[0] || 'Customer'}
          </span>
          <ChevronDown size={14} color={textSecondary} />
        </div>

        {/* Profile Dropdown Menu */}
        {isProfileMenuOpen && (
          <div
            ref={profileMenuRef}
            style={{
              position: 'absolute',
              top: 48,
              right: 0,
              width: 220,
              backgroundColor: cardBg,
              borderRadius: 14,
              border: `1px solid ${borderColor}`,
              boxShadow: '0 10px 25px -5px rgba(0,0,0,0.2)',
              padding: 8,
              zIndex: 100,
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
            }}
          >
            <div style={{ padding: '8px 10px', borderBottom: `1px solid ${borderColor}` }}>
              <div style={{ fontWeight: 800, fontSize: '0.84rem', color: textPrimary }}>
                {user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : profileName || 'Alex'}
              </div>
              <div style={{ fontSize: '0.72rem', color: textSecondary }}>
                {user?.email || 'alex.morgan@example.com'}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsProfileMenuOpen(false);
                setActiveNav('profile');
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 10px',
                borderRadius: 8,
                background: 'transparent',
                border: 'none',
                color: textPrimary,
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <User size={15} />
              <span>My Profile</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsProfileMenuOpen(false);
                setIsProfileModalOpen(true);
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 10px',
                borderRadius: 8,
                background: 'transparent',
                border: 'none',
                color: textPrimary,
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <ShieldCheck size={15} color="#10B981" />
              <span>Enterprise Profile Info</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsProfileMenuOpen(false);
                setActiveNav('security');
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 10px',
                borderRadius: 8,
                background: 'transparent',
                border: 'none',
                color: textPrimary,
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Shield size={15} />
              <span>Security &amp; Password</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsProfileMenuOpen(false);
                setActiveNav('settings');
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 10px',
                borderRadius: 8,
                background: 'transparent',
                border: 'none',
                color: textPrimary,
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Settings size={15} />
              <span>Account Settings</span>
            </button>

            <div style={{ borderTop: `1px solid ${borderColor}`, marginTop: 4, paddingTop: 4 }}>
              <button
                type="button"
                onClick={() => {
                  setIsProfileMenuOpen(false);
                  setIsLogoutModalOpen(true);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 10px',
                  borderRadius: 8,
                  background: 'transparent',
                  border: 'none',
                  color: '#E11D48',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  width: '100%',
                }}
              >
                <LogOut size={15} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

import React, { useRef, useEffect } from 'react';
import {
  Menu,
  Search,
  ChevronDown,
  User,
  Shield,
  Settings,
  LogOut,
  Sun,
  Moon,
  Bell,
  MapPin,
  X,
} from 'lucide-react';
import { NavTabType } from './CustomerSidebar';
import { ServiceHubLogo } from '../../common/ServiceHubLogo';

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
  unreadNotificationsCount?: number;
  locationText?: string;
  onOpenAddressModal?: () => void;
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
  setIsProfileModalOpen: _setIsProfileModalOpen,
  setIsLogoutModalOpen,
  unreadNotificationsCount = 0,
  locationText,
  onOpenAddressModal,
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

  const cardBg = isDark ? '#0F172A' : '#FFFFFF';
  const borderColor = isDark ? '#1E293B' : '#E8EBF0';
  const textPrimary = isDark ? '#F8FAFC' : '#172033';
  const textSecondary = isDark ? '#94A3B8' : '#5F6878';

  return (
    <header
      className="sh-dashboard-header"
      style={{
        height: '46px',
        borderBottom: `1px solid ${borderColor}`,
        backgroundColor: isDark ? 'rgba(15, 23, 42, 0.98)' : 'rgba(255, 255, 255, 0.98)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 12px',
        position: 'sticky',
        top: 0,
        zIndex: 40,
        boxSizing: 'border-box',
      }}
    >
      {/* Left: Mobile Logo or Desktop Sidebar Collapse + Location Context */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {/* Mobile Logo (Visible on mobile only) */}
        <div className="sh-mobile-header-logo" style={{ display: 'none' }}>
          <ServiceHubLogo size="sm" animated={false} />
        </div>

        {/* Desktop Sidebar Collapse / Mobile Drawer Trigger */}
        <button
          type="button"
          onClick={() => {
            if (typeof window !== 'undefined' && window.innerWidth < 1024) {
              setIsMobileDrawerOpen(true);
            } else {
              setIsSidebarCollapsed((prev) => !prev);
            }
          }}
          className="sh-dashboard-toggle-btn"
          title="Toggle Navigation"
          aria-label="Toggle navigation"
          style={{
            background: 'none',
            border: 'none',
            color: textSecondary,
            cursor: 'pointer',
            padding: 4,
            borderRadius: 6,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Menu size={16} />
        </button>

        {/* Doorstep Service Area Badge (Consumer Marketplace Anchor) */}
        <button
          type="button"
          onClick={onOpenAddressModal}
          className="sh-customer-location-badge"
          title={locationText === 'Select location' ? 'Set delivery location' : `Current service area: ${locationText || 'Bengaluru'}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            fontSize: '0.74rem',
            color: textPrimary,
            backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
            border: `1px solid ${borderColor}`,
            padding: '3px 8px',
            borderRadius: 6,
            cursor: onOpenAddressModal ? 'pointer' : 'default',
            transition: 'background-color 0.15s ease, border-color 0.15s ease',
          }}
        >
          <MapPin size={12} color="#E91E63" style={{ flexShrink: 0 }} />
          <span style={{ fontWeight: 600, whiteSpace: 'nowrap', maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {locationText || 'Select location'}
          </span>
          <ChevronDown size={11} color={textSecondary} style={{ flexShrink: 0 }} />
        </button>
      </div>

      {/* Right: Search, Notifications, Language/Theme, Profile */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
        {/* Search Input - shown on secondary tabs so user can search from anywhere, hidden on home dashboard & services catalog to avoid duplicate search inputs */}
        {activeNav !== 'dashboard' && activeNav !== 'services' && (
          <div
            className="sh-customer-search-box"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
              border: `1px solid ${borderColor}`,
              borderRadius: 9999,
              padding: '6px 12px',
              minWidth: 120,
              maxWidth: 240,
              flex: '1 1 auto',
              transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
            }}
          >
            <Search size={14} color={textSecondary} style={{ flexShrink: 0 }} />
            <input
              type="text"
              placeholder={language === 'hi' ? 'सेवा खोजें, जैसे एसी मरम्मत, सफाई...' : 'Search for services, e.g. AC repair, cleaning...'}
              value={searchFilter}
              maxLength={60}
              onChange={(e) => setSearchFilter(e.target.value.slice(0, 60))}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && searchFilter.trim()) {
                  setActiveNav('services');
                }
              }}
              style={{
                border: 'none',
                outline: 'none',
                background: 'transparent',
                fontSize: '0.8125rem',
                color: textPrimary,
                width: '100%',
                minWidth: 0,
              }}
            />
            {searchFilter && (
              <button
                type="button"
                onClick={() => setSearchFilter('')}
                title="Clear search"
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  color: textSecondary,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <X size={13} />
              </button>
            )}
          </div>
        )}

        {/* Notifications Icon Button with Badge */}
        <button
          type="button"
          onClick={() => setActiveNav('notifications')}
          title="Notifications"
          style={{
            position: 'relative',
            width: 28,
            height: 28,
            borderRadius: '50%',
            backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
            border: `1px solid ${borderColor}`,
            color: activeNav === 'notifications' ? '#E91E63' : textSecondary,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <Bell size={13} />
          {unreadNotificationsCount > 0 && (
            <span
              style={{
                position: 'absolute',
                top: 3,
                right: 3,
                width: 6,
                height: 6,
                borderRadius: '50%',
                backgroundColor: '#E91E63',
              }}
            />
          )}
        </button>

        {/* Language & Theme Capsule */}
        <div
          className="sh-customer-lang-theme-capsule"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
            border: `1px solid ${borderColor}`,
            borderRadius: 9999,
            padding: '2px 6px',
            gap: 3,
          }}
        >
          <button
            type="button"
            onClick={toggleLanguage}
            title={language === 'hi' ? 'Switch to English' : 'हिंदी में बदलें'}
            style={{
              background: 'none',
              border: 'none',
              color: textPrimary,
              fontWeight: 700,
              fontSize: '0.66rem',
              cursor: 'pointer',
              padding: '1px 3px',
            }}
          >
            {language.toUpperCase()}
          </button>
          <div
            style={{
              width: 1,
              height: 10,
              backgroundColor: isDark ? '#334155' : '#CBD5E1',
            }}
          />
          <button
            type="button"
            onClick={toggleTheme}
            title={isDark ? 'Light Mode' : 'Dark Mode'}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: isDark ? '#FBBF24' : '#64748B',
              padding: 1,
            }}
            aria-label="Toggle Theme"
          >
            {isDark ? <Sun size={12} color="#FBBF24" /> : <Moon size={12} color="#64748B" />}
          </button>
        </div>

        {/* Profile Dropdown */}
        <div style={{ position: 'relative' }}>
          <div
            ref={profileTriggerRef}
            onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '2px 6px 2px 2px',
              borderRadius: 9999,
              backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
              border: `1px solid ${borderColor}`,
              cursor: 'pointer',
            }}
          >
            <div
              style={{
                width: 24,
                height: 24,
                borderRadius: '50%',
                backgroundColor: '#E91E63',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '0.70rem',
              }}
            >
              {profileName.charAt(0) || 'A'}
            </div>
            <span
              className="sh-customer-profile-name"
              style={{ fontSize: '0.74rem', fontWeight: 700, color: textPrimary }}
            >
              {user?.firstName || profileName.split(' ')[0] || 'Customer'}
            </span>
            <ChevronDown size={11} color={textSecondary} />
          </div>

          {/* Profile Menu Dropdown */}
          {isProfileMenuOpen && (
            <div
              ref={profileMenuRef}
              style={{
                position: 'absolute',
                top: 42,
                right: 0,
                width: 200,
                backgroundColor: cardBg,
                borderRadius: 12,
                border: `1px solid ${borderColor}`,
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
                padding: 6,
                zIndex: 100,
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
              }}
            >
              <div style={{ padding: '8px 10px', borderBottom: `1px solid ${borderColor}` }}>
                <div style={{ fontWeight: 800, fontSize: '0.8125rem', color: textPrimary }}>
                  {user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : profileName || 'Alex'}
                </div>
                <div style={{ fontSize: '0.6875rem', color: textSecondary, overflow: 'hidden', textOverflow: 'ellipsis' }}>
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
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <User size={14} />
                <span>My Profile</span>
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
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <Shield size={14} />
                <span>Security</span>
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
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <Settings size={14} />
                <span>Settings</span>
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
                    color: '#E91E63',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    width: '100%',
                    textAlign: 'left',
                  }}
                >
                  <LogOut size={14} />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default CustomerHeader;

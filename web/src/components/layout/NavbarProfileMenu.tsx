import React from 'react';
import {
  Bell,
  ChevronDown,
  User as UserIcon,
  Calendar,
  LayoutDashboard,
  Wrench,
  Shield,
  LogOut,
} from 'lucide-react';

interface NavbarProfileMenuProps {
  user: any;
  isAuthenticated: boolean;
  currentRoute?: string;
  isMenuOpen: boolean;
  setIsMenuOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
  profileDropdownRef?: React.Ref<HTMLDivElement>;
  setIsNavProfileModalOpen: (open: boolean) => void;
  onNavigate: (route: string) => void;
  handleLogout: () => void;
  unreadCount: number;
  t: (key: string, fallback: string) => string;
}

export const NavbarProfileMenu: React.FC<NavbarProfileMenuProps> = ({
  user,
  isAuthenticated,
  currentRoute,
  isMenuOpen,
  setIsMenuOpen,
  profileDropdownRef,
  setIsNavProfileModalOpen,
  onNavigate,
  handleLogout,
  unreadCount,
  t,
}) => {
  if (isAuthenticated && user) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, position: 'relative' }} ref={profileDropdownRef}>
        {/* Notification Bell with Badge */}
        <button
          onClick={() => onNavigate('customer-notifications')}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            position: 'relative',
            color: 'var(--sh-text-secondary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 6,
          }}
          aria-label="Notifications"
        >
          <Bell size={20} />
          <span
            style={{
              position: 'absolute',
              top: 2,
              right: 2,
              backgroundColor: '#E11D48',
              color: '#FFFFFF',
              fontSize: '0.625rem',
              fontWeight: 700,
              borderRadius: 9999,
              width: 14,
              height: 14,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        </button>

        {/* User Avatar Capsule matching Image 1 */}
        <div
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            cursor: 'pointer',
          }}
        >
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              backgroundColor: '#E11D48',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '0.875rem',
              overflow: 'hidden',
              border: '2px solid var(--sh-border)',
              boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
            }}
          >
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              user.firstName ? user.firstName.charAt(0).toUpperCase() : 'A'
            )}
          </div>
          <span className="sh-profile-name-desktop" style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--sh-text-primary)' }}>
            {user.firstName || 'Anant'}
          </span>
          <ChevronDown className="sh-profile-chevron-desktop" size={14} color="#94A3B8" />
        </div>

        {/* Dropdown Menu when clicked */}
        {isMenuOpen && (
          <div
            style={{
              position: 'absolute',
              top: 'calc(100% + 10px)',
              right: 0,
              backgroundColor: 'var(--sh-bg-surface)',
              borderRadius: 'var(--sh-radius-lg)',
              boxShadow: 'var(--sh-shadow-lg)',
              border: '1px solid var(--sh-border)',
              minWidth: 210,
              zIndex: 350,
              padding: 8,
            }}
          >
            <button
              onClick={() => { setIsMenuOpen(false); setIsNavProfileModalOpen(true); }}
              style={{ width: '100%', textAlign: 'left', padding: '10px 12px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: 8, color: '#E11D48', fontWeight: 700 }}
            >
              <UserIcon size={16} /> {t('nav.profile', 'Profile')}
            </button>
            <button
              onClick={() => { setIsMenuOpen(false); onNavigate('customer-bookings'); }}
              style={{ width: '100%', textAlign: 'left', padding: '10px 12px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: 8 }}
            >
              <Calendar size={16} /> {t('nav.my_bookings', 'My Bookings')}
            </button>
            {user.role === 'CUSTOMER' && (
              <button
                onClick={() => { setIsMenuOpen(false); onNavigate('customer-dashboard'); }}
                style={{ width: '100%', textAlign: 'left', padding: '10px 12px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: 8, color: '#E11D48', fontWeight: 600 }}
              >
                <LayoutDashboard size={16} /> {t('nav.dashboard', 'Dashboard')}
              </button>
            )}
            {user.role === 'PROVIDER' && (
              <button
                onClick={() => { setIsMenuOpen(false); onNavigate('provider-dashboard'); }}
                style={{ width: '100%', textAlign: 'left', padding: '10px 12px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: 8 }}
              >
                <Wrench size={16} /> {t('partner.dashboard', 'Provider Portal')}
              </button>
            )}
            {(user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') && (
              <button
                onClick={() => { setIsMenuOpen(false); onNavigate('admin-dashboard'); }}
                style={{ width: '100%', textAlign: 'left', padding: '10px 12px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: 8 }}
              >
                <Shield size={16} /> {t('admin.dashboard', 'Admin Console')}
              </button>
            )}
            <button
              onClick={() => { setIsMenuOpen(false); handleLogout(); }}
              style={{ width: '100%', textAlign: 'left', padding: '10px 12px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.875rem', color: 'var(--sh-danger)', display: 'flex', alignItems: 'center', gap: 8, borderTop: '1px solid var(--sh-border)' }}
            >
              <LogOut size={16} /> {t('nav.logout', 'Logout')}
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        backgroundColor: 'var(--sh-bg-canvas)',
        border: '1px solid var(--sh-border)',
        borderRadius: 9999,
        padding: '3px 4px',
        flexShrink: 0,
      }}
      id="topbar-auth-group"
    >
      <button
        type="button"
        onClick={() => onNavigate('login')}
        style={{
          backgroundColor: currentRoute === 'login' ? '#E11D48' : 'transparent',
          color: currentRoute === 'login' ? '#FFFFFF' : 'var(--sh-text-primary)',
          border: 'none',
          borderRadius: 9999,
          fontWeight: currentRoute === 'login' ? 700 : 600,
          fontSize: '0.84rem',
          cursor: 'pointer',
          padding: '6px 16px',
          boxShadow: currentRoute === 'login' ? '0 2px 10px rgba(225, 29, 72, 0.35)' : 'none',
          transition: 'all 0.18s ease',
        }}
        onMouseEnter={(e) => {
          if (currentRoute !== 'login') e.currentTarget.style.backgroundColor = 'var(--sh-bg-surface)';
        }}
        onMouseLeave={(e) => {
          if (currentRoute !== 'login') e.currentTarget.style.backgroundColor = 'transparent';
        }}
      >
        {t('nav.login', 'Login')}
      </button>
      <button
        type="button"
        onClick={() => onNavigate('register')}
        style={{
          backgroundColor: currentRoute === 'register' || currentRoute === 'signup' ? '#E11D48' : (currentRoute === 'login' ? 'transparent' : '#E11D48'),
          color: currentRoute === 'register' || currentRoute === 'signup' ? '#FFFFFF' : (currentRoute === 'login' ? 'var(--sh-text-primary)' : '#FFFFFF'),
          border: 'none',
          borderRadius: 9999,
          padding: '6px 16px',
          fontWeight: 700,
          fontSize: '0.84rem',
          cursor: 'pointer',
          transition: 'all 0.18s ease',
          boxShadow: currentRoute !== 'login' ? '0 2px 10px rgba(225, 29, 72, 0.35)' : 'none',
        }}
        onMouseEnter={(e) => {
          if (currentRoute === 'login') {
            e.currentTarget.style.backgroundColor = 'var(--sh-bg-surface)';
          } else {
            e.currentTarget.style.backgroundColor = '#BE123C';
          }
        }}
        onMouseLeave={(e) => {
          if (currentRoute === 'login') {
            e.currentTarget.style.backgroundColor = 'transparent';
          } else {
            e.currentTarget.style.backgroundColor = '#E11D48';
          }
        }}
      >
        {t('nav.register', 'Register')}
      </button>
    </div>
  );
};

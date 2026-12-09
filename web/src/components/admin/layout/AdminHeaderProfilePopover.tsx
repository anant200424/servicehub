import React from 'react';
import { Shield, Camera, User, ShieldCheck, Settings, Sun, Moon, LogOut } from 'lucide-react';

export interface AdminHeaderProfilePopoverProps {
  adminProfileMenuRef: React.RefObject<HTMLDivElement | null>;
  isDark: boolean;
  user: any;
  language: string;
  setIsAdminProfileMenuOpen: (open: boolean) => void;
  setIsAdminProfileModalOpen: (open: boolean) => void;
  setActiveTab: (tab: string) => void;
  toggleLanguage: () => void;
  toggleTheme: () => void;
  theme: string;
  handleLogout: () => void;
}

export const AdminHeaderProfilePopover: React.FC<AdminHeaderProfilePopoverProps> = ({
  adminProfileMenuRef,
  isDark,
  user,
  language,
  setIsAdminProfileMenuOpen,
  setIsAdminProfileModalOpen,
  setActiveTab,
  toggleLanguage,
  toggleTheme,
  theme,
  handleLogout,
}) => {
  return (
    <div
      ref={adminProfileMenuRef}
      className="sh-profile-dropdown-card"
      style={{
        position: 'absolute',
        top: 'calc(100% + 8px)',
        right: 0,
        width: 310,
        zIndex: 200,
      }}
    >
      {/* Header Profile Identity */}
      <div
        style={{
          padding: '16px',
          borderBottom: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div style={{ position: 'relative' }}>
          {user?.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt=""
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                objectFit: 'cover',
                border: '2px solid #E11D48',
              }}
            />
          ) : (
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                backgroundColor: '#E11D48',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: '1.1rem',
              }}
            >
              {user?.firstName ? user.firstName[0].toUpperCase() : 'A'}
            </div>
          )}
          <span
            style={{
              position: 'absolute',
              bottom: 1,
              right: 1,
              width: 11,
              height: 11,
              borderRadius: '50%',
              backgroundColor: '#10B981',
              border: '2px solid #FFFFFF',
            }}
          />
        </div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontWeight: 800, fontSize: '0.9375rem', color: isDark ? '#F8FAFC' : '#0F172A' }}>
              {user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : 'Super Administrator'}
            </span>
            <span
              style={{
                fontSize: '0.625rem',
                fontWeight: 800,
                backgroundColor: isDark ? 'rgba(225,29,72,0.2)' : '#FFF1F2',
                color: '#E11D48',
                padding: '1px 6px',
                borderRadius: 9999,
                border: '1px solid rgba(225,29,72,0.3)',
              }}
            >
              ROOT
            </span>
          </div>
          <div style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {user?.email || 'admin@servicehub.com'}
          </div>
        </div>
      </div>

      {/* Role & Access Tier */}
      <div
        style={{
          padding: '8px 14px',
          backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
          borderBottom: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.72rem', color: isDark ? '#94A3B8' : '#64748B', fontWeight: 600 }}>
          <Shield size={13} color="#E11D48" />
          <span>Access: <strong>Full Platform Control</strong></span>
        </div>
        <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#10B981' }}>● Active</span>
      </div>

      {/* Menu Actions */}
      <div style={{ padding: '6px' }}>
        <button
          type="button"
          onClick={() => {
            setIsAdminProfileMenuOpen(false);
            setIsAdminProfileModalOpen(true);
          }}
          className="sh-profile-menu-item"
          style={{ color: '#E11D48', fontWeight: 700 }}
        >
          <Camera size={15} color="#E11D48" />
          <span>{language === 'hi' ? 'कवर और प्रोफ़ाइल फ़ोटो बदलें' : 'Edit Cover & Avatar Photo'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setIsAdminProfileMenuOpen(false);
            setIsAdminProfileModalOpen(true);
          }}
          className="sh-profile-menu-item"
        >
          <User size={15} color="#64748B" />
          <span>{language === 'hi' ? 'एडमिन प्रोफ़ाइल देखें' : 'View & Edit Dossier'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setIsAdminProfileMenuOpen(false);
            setActiveTab('AUDIT');
          }}
          className="sh-profile-menu-item"
        >
          <ShieldCheck size={15} color="#64748B" />
          <span>{language === 'hi' ? 'सिस्टम ऑडिट एवं लॉग्स' : 'System Audit & Logs'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setIsAdminProfileMenuOpen(false);
            setActiveTab('SETTINGS');
          }}
          className="sh-profile-menu-item"
        >
          <Settings size={15} color="#64748B" />
          <span>{language === 'hi' ? 'प्लेटफ़ॉर्म सेटिंग्स' : 'Platform Settings & Config'}</span>
        </button>
      </div>

      {/* Quick Preferences Bar */}
      <div style={{ padding: '8px 14px 10px 14px', borderTop: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9', borderBottom: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9' }}>
        <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', marginBottom: 6, letterSpacing: '0.04em' }}>
          {language === 'hi' ? 'त्वरित सेटिंग्स' : 'Quick Preferences'}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, flex: 1 }}>
            <button
              type="button"
              onClick={toggleLanguage}
              style={{
                flex: 1,
                padding: '4px 6px',
                borderRadius: 6,
                border: language === 'en' ? '1px solid #E11D48' : (isDark ? '1px solid #334155' : '1px solid #E2E8F0'),
                backgroundColor: language === 'en' ? (isDark ? 'rgba(225,29,72,0.2)' : '#FFF1F2') : (isDark ? '#1E293B' : '#FFFFFF'),
                color: language === 'en' ? '#E11D48' : (isDark ? '#94A3B8' : '#64748B'),
                fontSize: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              EN
            </button>
            <button
              type="button"
              onClick={toggleLanguage}
              style={{
                flex: 1,
                padding: '4px 6px',
                borderRadius: 6,
                border: language === 'hi' ? '1px solid #E11D48' : (isDark ? '1px solid #334155' : '1px solid #E2E8F0'),
                backgroundColor: language === 'hi' ? (isDark ? 'rgba(225,29,72,0.2)' : '#FFF1F2') : (isDark ? '#1E293B' : '#FFFFFF'),
                color: language === 'hi' ? '#E11D48' : (isDark ? '#94A3B8' : '#64748B'),
                fontSize: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              हिन्दी
            </button>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '4px 8px',
              borderRadius: 6,
              border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
              backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
              fontSize: '0.75rem',
              fontWeight: 600,
              color: isDark ? '#F1F5F9' : '#1E293B',
              cursor: 'pointer',
            }}
          >
            {theme === 'dark' ? <Sun size={13} color="#F59E0B" /> : <Moon size={13} color="#64748B" />}
            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
        </div>
      </div>

      {/* Logout Action */}
      <div style={{ padding: '6px' }}>
        <button
          type="button"
          onClick={() => {
            setIsAdminProfileMenuOpen(false);
            handleLogout();
          }}
          className="sh-profile-menu-item"
          style={{ color: '#E11D48' }}
        >
          <LogOut size={15} color="#E11D48" />
          <span style={{ fontWeight: 700 }}>{language === 'hi' ? 'लॉग आउट' : 'Sign Out / Exit Portal'}</span>
        </button>
      </div>
    </div>
  );
};

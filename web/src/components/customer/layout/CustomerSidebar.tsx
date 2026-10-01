import React from 'react';
import {
  LayoutDashboard,
  Calendar,
  Search,
  Heart,
  MessageSquare,
  Bell,
  User,
  Shield,
  Settings,
  LogOut,
  X,
} from 'lucide-react';
import { ServiceHubLogo } from '../../common/ServiceHubLogo';

export type NavTabType =
  | 'dashboard'
  | 'bookings'
  | 'services'
  | 'map'
  | 'checkout'
  | 'favorites'
  | 'messages'
  | 'notifications'
  | 'profile'
  | 'security'
  | 'settings';

export interface CustomerSidebarProps {
  language: 'en' | 'hi';
  isDark: boolean;
  activeNav: NavTabType;
  setActiveNav: (tab: NavTabType) => void;
  isSidebarCollapsed: boolean;
  isMobileDrawerOpen: boolean;
  setIsMobileDrawerOpen: (open: boolean) => void;
  pendingBookingsCount: number;
  favoritesCount: number;
  user: any;
  profileName: string;
  onOpenLogoutModal: () => void;
}

export const CustomerSidebar: React.FC<CustomerSidebarProps> = ({
  language,
  isDark,
  activeNav,
  setActiveNav,
  isSidebarCollapsed,
  isMobileDrawerOpen,
  setIsMobileDrawerOpen,
  pendingBookingsCount,
  favoritesCount,
  user,
  profileName,
  onOpenLogoutModal,
}) => {
  const navItems = [
    { id: 'dashboard', label: language === 'hi' ? 'डैशबोर्ड' : 'Dashboard', icon: LayoutDashboard },
    { id: 'bookings', label: language === 'hi' ? 'मेरी बुकिंग्स' : 'My Bookings', icon: Calendar, badge: pendingBookingsCount },
    { id: 'services', label: language === 'hi' ? 'सेवाएं खोजें' : 'Find Services', icon: Search },
    { id: 'favorites', label: language === 'hi' ? 'पसंदीदा' : 'Favorites', icon: Heart, badge: favoritesCount },
    { id: 'messages', label: language === 'hi' ? 'मैसेज' : 'Messages', icon: MessageSquare, badge: 1 },
    { id: 'notifications', label: language === 'hi' ? 'सूचनाएं' : 'Notifications', icon: Bell, badge: 2 },
  ];

  const settingsItems = [
    { id: 'profile', label: language === 'hi' ? 'प्रोफ़ाइल' : 'My Profile', icon: User },
    { id: 'security', label: language === 'hi' ? 'सुरक्षा एवं पासवर्ड' : 'Security & Login', icon: Shield },
    { id: 'settings', label: language === 'hi' ? 'सेटिंग्स' : 'Settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isMobileDrawerOpen && (
        <div
          className="sh-dashboard-drawer-backdrop is-open"
          onClick={() => setIsMobileDrawerOpen(false)}
        />
      )}

      {/* Mobile Slide-in Drawer */}
      {isMobileDrawerOpen && (
        <aside
          className="sh-dashboard-drawer is-open"
          style={{ backgroundColor: isDark ? '#162032' : '#FFFFFF' }}
        >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, padding: '0 8px' }}>
            <ServiceHubLogo size="md" animated={false} />
            <button
              type="button"
              onClick={() => setIsMobileDrawerOpen(false)}
              style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: 4 }}
            >
              <X size={20} />
            </button>
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveNav(item.id as NavTabType);
                    setIsMobileDrawerOpen(false);
                  }}
                  className={`sh-sidebar-nav-btn ${isActive ? 'active-rose' : ''}`}
                >
                  {isActive && <span className="sh-sidebar-active-indicator" />}
                  <div className="sh-sidebar-btn-left">
                    <span className="sh-nav-icon-box">
                      <Icon size={17} strokeWidth={isActive ? 2.2 : 1.9} />
                    </span>
                    <span className="sh-sidebar-label">{item.label}</span>
                  </div>
                  {item.badge && item.badge > 0 ? (
                    <span className="sh-nav-counter-badge">{item.badge}</span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          <div className="sh-sidebar-section-divider" />
          <div className="sh-sidebar-section-header">
            {language === 'hi' ? 'खाता एवं सेटिंग्स' : 'Account & Controls'}
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {settingsItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveNav(item.id as NavTabType);
                    setIsMobileDrawerOpen(false);
                  }}
                  className={`sh-sidebar-nav-btn ${isActive ? 'active-rose' : ''}`}
                >
                  {isActive && <span className="sh-sidebar-active-indicator" />}
                  <div className="sh-sidebar-btn-left">
                    <span className="sh-nav-icon-box">
                      <Icon size={17} strokeWidth={isActive ? 2.2 : 1.9} />
                    </span>
                    <span className="sh-sidebar-label">{item.label}</span>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Mobile Bottom Logout */}
        <div style={{ paddingTop: 16, borderTop: '1px solid #F1F5F9' }}>
          <button
            type="button"
            onClick={() => {
              setIsMobileDrawerOpen(false);
              onOpenLogoutModal();
            }}
            className="sh-sidebar-nav-btn"
            style={{ color: '#E11D48' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <LogOut size={18} />
              <span>Logout</span>
            </div>
          </button>
        </div>
      </aside>
      )}

      {/* 1. Desktop Fixed Sidebar */}
      <aside className={`sh-dashboard-sidebar-desktop ${isSidebarCollapsed ? 'is-collapsed' : ''}`}>
        <div>
          {/* Logo / Collapsed Mark */}
          <div
            style={{
              padding: isSidebarCollapsed ? '0 0 20px 0' : '0 8px 24px 8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: isSidebarCollapsed ? 'center' : 'space-between',
              cursor: 'pointer',
            }}
            onClick={() => setActiveNav('dashboard')}
            title="ServiceHub Dashboard"
          >
            {isSidebarCollapsed ? (
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  backgroundColor: '#FFF1F2',
                  border: '1px solid #FECDD3',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#E11D48',
                  fontWeight: 800,
                  fontSize: '1.1rem',
                }}
              >
                S
              </div>
            ) : (
              <ServiceHubLogo size="md" animated={false} />
            )}
          </div>

          {/* Primary Nav Menu */}
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNav(item.id as NavTabType)}
                  className={`sh-sidebar-nav-btn ${isActive ? 'active-rose' : ''}`}
                  title={item.label}
                >
                  {isActive && <span className="sh-sidebar-active-indicator" />}
                  <div className="sh-sidebar-btn-left">
                    <span className="sh-nav-icon-box">
                      <Icon size={17} strokeWidth={isActive ? 2.2 : 1.9} />
                    </span>
                    {!isSidebarCollapsed && <span className="sh-sidebar-label">{item.label}</span>}
                  </div>
                  {!isSidebarCollapsed && item.badge && item.badge > 0 ? (
                    <span className="sh-nav-counter-badge">{item.badge}</span>
                  ) : null}
                  {isSidebarCollapsed && item.badge && item.badge > 0 ? (
                    <span className="sh-sidebar-collapsed-dot" />
                  ) : null}
                </button>
              );
            })}
          </nav>

          {/* Settings Section Header */}
          {!isSidebarCollapsed && (
            <>
              <div className="sh-sidebar-section-divider" />
              <div className="sh-sidebar-section-header">
                {language === 'hi' ? 'खाता एवं सेटिंग्स' : 'Account & Controls'}
              </div>
            </>
          )}

          <nav style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: isSidebarCollapsed ? 12 : 0 }}>
            {settingsItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNav(item.id as NavTabType)}
                  className={`sh-sidebar-nav-btn ${isActive ? 'active-rose' : ''}`}
                  title={item.label}
                >
                  {isActive && <span className="sh-sidebar-active-indicator" />}
                  <div className="sh-sidebar-btn-left">
                    <span className="sh-nav-icon-box">
                      <Icon size={17} strokeWidth={isActive ? 2.2 : 1.9} />
                    </span>
                    {!isSidebarCollapsed && <span className="sh-sidebar-label">{item.label}</span>}
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Card at bottom of sidebar */}
        <div style={{ borderTop: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9', paddingTop: 14 }}>
          {!isSidebarCollapsed ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 10px',
                borderRadius: 12,
                backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    backgroundColor: '#E11D48',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: '0.85rem',
                  }}
                >
                  {profileName.charAt(0) || 'A'}
                </div>
                <div style={{ overflow: 'hidden' }}>
                  <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#1E293B', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden', maxWidth: 100 }}>
                    {user?.firstName || profileName.split(' ')[0] || 'Customer'}
                  </div>
                  <div style={{ fontSize: '0.6875rem', color: isDark ? '#94A3B8' : '#64748B' }}>
                    Verified Client
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenLogoutModal}
                style={{
                  background: 'none',
                  border: 'none',
                  color: isDark ? '#94A3B8' : '#64748B',
                  cursor: 'pointer',
                  padding: 4,
                  display: 'flex',
                  alignItems: 'center',
                }}
                title="Logout"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenLogoutModal}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '10px 0',
                background: 'none',
                border: 'none',
                color: '#E11D48',
                cursor: 'pointer',
              }}
              title="Logout"
            >
              <LogOut size={18} />
            </button>
          )}
        </div>
      </aside>
    </>
  );
};

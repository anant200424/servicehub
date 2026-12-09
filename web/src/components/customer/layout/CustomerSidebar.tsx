import React from 'react';
import {
  Home,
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
  pendingBookingsCount?: number;
  favoritesCount?: number;
  user: any;
  profileName: string;
  onOpenLogoutModal: () => void;
  unreadMessagesCount?: number;
  unreadNotificationsCount?: number;
}

export const CustomerSidebar: React.FC<CustomerSidebarProps> = ({
  language,
  isDark,
  activeNav,
  setActiveNav,
  isSidebarCollapsed,
  isMobileDrawerOpen,
  setIsMobileDrawerOpen,
  user,
  profileName,
  onOpenLogoutModal,
  unreadMessagesCount = 0,
  unreadNotificationsCount = 0,
}) => {
  const navItems = [
    { id: 'dashboard' as NavTabType, label: language === 'hi' ? 'होम' : 'Home', icon: Home },
    { id: 'services' as NavTabType, label: language === 'hi' ? 'सेवाएं' : 'Services', icon: Search },
    { id: 'bookings' as NavTabType, label: language === 'hi' ? 'मेरी बुकिंग्स' : 'My Bookings', icon: Calendar },
    { id: 'favorites' as NavTabType, label: language === 'hi' ? 'पसंदीदा' : 'Favorites', icon: Heart },
    { id: 'messages' as NavTabType, label: language === 'hi' ? 'मैसेज' : 'Messages', icon: MessageSquare, badge: unreadMessagesCount },
    { id: 'notifications' as NavTabType, label: language === 'hi' ? 'सूचनाएं' : 'Notifications', icon: Bell, badge: unreadNotificationsCount },
  ];

  const settingsItems = [
    { id: 'profile' as NavTabType, label: language === 'hi' ? 'प्रोफ़ाइल' : 'Profile', icon: User },
    { id: 'security' as NavTabType, label: language === 'hi' ? 'सुरक्षा' : 'Security', icon: Shield },
    { id: 'settings' as NavTabType, label: language === 'hi' ? 'सेटिंग्स' : 'Settings', icon: Settings },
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
          style={{ backgroundColor: isDark ? '#0F172A' : '#FFFFFF' }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, padding: '0 8px' }}>
              <ServiceHubLogo size="md" animated={false} />
              <button
                type="button"
                onClick={() => setIsMobileDrawerOpen(false)}
                style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: 4 }}
                aria-label="Close navigation"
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
                      setActiveNav(item.id);
                      setIsMobileDrawerOpen(false);
                    }}
                    className={`sh-sidebar-nav-btn ${isActive ? 'active-rose' : ''}`}
                    style={{
                      backgroundColor: isActive ? (isDark ? 'rgba(233, 30, 99, 0.15)' : '#FFF5F8') : 'transparent',
                      color: isActive ? '#E91E63' : (isDark ? '#F1F5F9' : '#172033'),
                      fontWeight: isActive ? 700 : 500,
                    }}
                  >
                    <div className="sh-sidebar-btn-left">
                      <span className="sh-nav-icon-box" style={{ color: isActive ? '#E91E63' : (isDark ? '#8A93A3' : '#5F6878') }}>
                        <Icon size={18} strokeWidth={isActive ? 2.2 : 1.8} />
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

            <div className="sh-sidebar-section-divider" style={{ margin: '14px 0', borderTop: isDark ? '1px solid #1E293B' : '1px solid #F1F4F9' }} />
            <div className="sh-sidebar-section-header" style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#8A93A3', textTransform: 'uppercase', letterSpacing: '0.04em', padding: '0 8px 8px 8px' }}>
              {language === 'hi' ? 'खाता' : 'Account'}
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
                      setActiveNav(item.id);
                      setIsMobileDrawerOpen(false);
                    }}
                    className={`sh-sidebar-nav-btn ${isActive ? 'active-rose' : ''}`}
                    style={{
                      backgroundColor: isActive ? (isDark ? 'rgba(233, 30, 99, 0.15)' : '#FFF5F8') : 'transparent',
                      color: isActive ? '#E91E63' : (isDark ? '#F1F5F9' : '#172033'),
                      fontWeight: isActive ? 700 : 500,
                    }}
                  >
                    <div className="sh-sidebar-btn-left">
                      <span className="sh-nav-icon-box" style={{ color: isActive ? '#E91E63' : (isDark ? '#8A93A3' : '#5F6878') }}>
                        <Icon size={18} strokeWidth={isActive ? 2.2 : 1.8} />
                      </span>
                      <span className="sh-sidebar-label">{item.label}</span>
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>

          <div style={{ paddingTop: 16, borderTop: isDark ? '1px solid #1E293B' : '1px solid #F1F4F9' }}>
            <button
              type="button"
              onClick={() => {
                setIsMobileDrawerOpen(false);
                onOpenLogoutModal();
              }}
              className="sh-sidebar-nav-btn"
              style={{ color: '#E91E63' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <LogOut size={18} />
                <span>Logout</span>
              </div>
            </button>
          </div>
        </aside>
      )}

      {/* Desktop Fixed Sidebar */}
      <aside
        className={`sh-dashboard-sidebar-desktop ${isSidebarCollapsed ? 'is-collapsed' : ''}`}
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: '100vh',
          maxHeight: '100vh',
          backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
          borderRight: isDark ? '1px solid #1E293B' : '1px solid #E8EBF0',
          boxSizing: 'border-box',
          overflow: 'hidden',
        }}
      >
        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', overflowX: 'hidden', display: 'flex', flexDirection: 'column' }}>
          {/* Clean Logo Header */}
          <div
            style={{
              flexShrink: 0,
              padding: isSidebarCollapsed ? '0 0 10px 0' : '0 4px 12px 4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
              cursor: 'pointer',
            }}
            onClick={() => setActiveNav('dashboard')}
            title="ServiceHub"
          >
            {isSidebarCollapsed ? (
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 7,
                  backgroundColor: '#E91E63',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                  fontWeight: 800,
                  fontSize: '0.85rem',
                }}
              >
                S
              </div>
            ) : (
              <ServiceHubLogo size="sm" animated={false} />
            )}
          </div>

          {/* Primary Nav Menu */}
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNav(item.id)}
                  className={`sh-sidebar-nav-btn ${isActive ? 'active-rose' : ''}`}
                  title={item.label}
                  style={{
                    backgroundColor: isActive ? (isDark ? 'rgba(233, 30, 99, 0.15)' : '#FFF5F8') : 'transparent',
                    color: isActive ? '#E91E63' : (isDark ? '#F1F5F9' : '#172033'),
                    fontWeight: isActive ? 700 : 500,
                    borderRadius: 7,
                    border: 'none',
                    padding: '5px 8px',
                    minHeight: 30,
                  }}
                >
                  <div className="sh-sidebar-btn-left">
                    <span className="sh-nav-icon-box" style={{ color: isActive ? '#E91E63' : (isDark ? '#8A93A3' : '#5F6878') }}>
                      <Icon size={15} strokeWidth={isActive ? 2.2 : 1.8} />
                    </span>
                    {!isSidebarCollapsed && <span className="sh-sidebar-label" style={{ fontSize: '0.74rem' }}>{item.label}</span>}
                  </div>
                  {!isSidebarCollapsed && item.badge && item.badge > 0 ? (
                    <span
                      style={{
                        padding: '1px 5px',
                        borderRadius: 999,
                        backgroundColor: '#E91E63',
                        color: '#FFFFFF',
                        fontSize: '0.60rem',
                        fontWeight: 700,
                      }}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                  {isSidebarCollapsed && item.badge && item.badge > 0 ? (
                    <span
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        backgroundColor: '#E91E63',
                      }}
                    />
                  ) : null}
                </button>
              );
            })}
          </nav>

          {/* Settings Section Header */}
          {!isSidebarCollapsed && (
            <>
              <div style={{ height: 1, backgroundColor: isDark ? '#1E293B' : '#F1F4F9', margin: '8px 4px' }} />
              <div style={{ fontSize: '0.62rem', fontWeight: 700, color: '#8A93A3', textTransform: 'uppercase', letterSpacing: '0.04em', padding: '0 8px 3px 8px' }}>
                {language === 'hi' ? 'खाता' : 'Account'}
              </div>
            </>
          )}

          <nav style={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: isSidebarCollapsed ? 8 : 0 }}>
            {settingsItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNav(item.id)}
                  className={`sh-sidebar-nav-btn ${isActive ? 'active-rose' : ''}`}
                  title={item.label}
                  style={{
                    backgroundColor: isActive ? (isDark ? 'rgba(233, 30, 99, 0.15)' : '#FFF5F8') : 'transparent',
                    color: isActive ? '#E91E63' : (isDark ? '#F1F5F9' : '#172033'),
                    fontWeight: isActive ? 700 : 500,
                    borderRadius: 7,
                    border: 'none',
                    padding: '5px 8px',
                    minHeight: 30,
                  }}
                >
                  <div className="sh-sidebar-btn-left">
                    <span className="sh-nav-icon-box" style={{ color: isActive ? '#E91E63' : (isDark ? '#8A93A3' : '#5F6878') }}>
                      <Icon size={15} strokeWidth={isActive ? 2.2 : 1.8} />
                    </span>
                    {!isSidebarCollapsed && <span className="sh-sidebar-label" style={{ fontSize: '0.74rem' }}>{item.label}</span>}
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Card at bottom of sidebar (Clean & Compact) */}
        <div style={{ flexShrink: 0, borderTop: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9', paddingTop: 8 }}>
          {!isSidebarCollapsed ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '5px 6px',
                borderRadius: 8,
                backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
                border: isDark ? '1px solid #334155' : '1px solid #E8EBF0',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                <div
                  style={{
                    width: 25,
                    height: 25,
                    borderRadius: '50%',
                    backgroundColor: '#E91E63',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: '0.72rem',
                    flexShrink: 0,
                  }}
                >
                  {profileName.charAt(0) || 'A'}
                </div>
                <div style={{ minWidth: 0, overflow: 'hidden' }}>
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#172033', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                    {user?.firstName || profileName.split(' ')[0] || 'Customer'}
                  </div>
                  <div style={{ fontSize: '0.60rem', color: isDark ? '#94A3B8' : '#5F6878', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                    {user?.email || 'alex@servicehub.com'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenLogoutModal}
                style={{
                  background: 'none',
                  border: 'none',
                  color: isDark ? '#94A3B8' : '#5F6878',
                  cursor: 'pointer',
                  padding: 3,
                  display: 'flex',
                  alignItems: 'center',
                }}
                title="Logout"
              >
                <LogOut size={13} />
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
                padding: '8px 0',
                background: 'none',
                border: 'none',
                color: '#E91E63',
                cursor: 'pointer',
              }}
              title="Logout"
            >
              <LogOut size={16} />
            </button>
          )}
        </div>
      </aside>
    </>
  );
};

export default CustomerSidebar;

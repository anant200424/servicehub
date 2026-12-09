import React from 'react';
import { Home, Search, Calendar, MessageSquare, User } from 'lucide-react';
import { NavTabType } from './CustomerSidebar';

export interface CustomerMobileBottomNavProps {
  activeNav: NavTabType;
  setActiveNav: (tab: NavTabType) => void;
  isDark: boolean;
  unreadMessagesCount?: number;
}

export const CustomerMobileBottomNav: React.FC<CustomerMobileBottomNavProps> = ({
  activeNav,
  setActiveNav,
  isDark,
  unreadMessagesCount = 0,
}) => {
  const tabs = [
    { id: 'dashboard' as NavTabType, label: 'Home', icon: Home },
    { id: 'services' as NavTabType, label: 'Services', icon: Search },
    { id: 'bookings' as NavTabType, label: 'Bookings', icon: Calendar },
    { id: 'messages' as NavTabType, label: 'Messages', icon: MessageSquare, badge: unreadMessagesCount },
    { id: 'profile' as NavTabType, label: 'Profile', icon: User },
  ];

  return (
    <nav
      className="sh-customer-mobile-bottom-nav"
      aria-label="Mobile navigation"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: 'calc(58px + env(safe-area-inset-bottom, 0px))',
        backgroundColor: isDark ? 'rgba(15, 23, 42, 0.98)' : 'rgba(255, 255, 255, 0.98)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderTop: isDark ? '1px solid #1E293B' : '1px solid #E8EBF0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-around',
        zIndex: 100,
        paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 4px)',
        boxShadow: isDark ? '0 -4px 16px rgba(0, 0, 0, 0.4)' : '0 -2px 12px rgba(15, 23, 42, 0.06)',
        boxSizing: 'border-box',
      }}
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeNav === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveNav(tab.id)}
            style={{
              flex: 1,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 3,
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: isActive ? '#E91E63' : (isDark ? '#94A3B8' : '#5F6878'),
              padding: '6px 0',
              position: 'relative',
              transition: 'color 0.15s ease',
            }}
          >
            <div style={{ position: 'relative' }}>
              <Icon size={20} strokeWidth={isActive ? 2.3 : 1.8} />
              {tab.badge && tab.badge > 0 ? (
                <span
                  style={{
                    position: 'absolute',
                    top: -4,
                    right: -8,
                    minWidth: 14,
                    height: 14,
                    borderRadius: 999,
                    backgroundColor: '#E91E63',
                    color: '#FFFFFF',
                    fontSize: '0.625rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '0 3px',
                  }}
                >
                  {tab.badge}
                </span>
              ) : null}
            </div>
            <span
              style={{
                fontSize: '0.6875rem',
                fontWeight: isActive ? 700 : 500,
                lineHeight: 1,
              }}
            >
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};

export default CustomerMobileBottomNav;

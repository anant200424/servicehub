import React from 'react';
import { ServiceHubLogo } from '../../common/ServiceHubLogo.js';
import {
  Briefcase,
  Wallet,
  Calendar,
  Layers,
  Store,
  Star,
  ShieldCheck,
  Award,
  Settings,
  LogOut,
  X,
  ChevronLeft,
  ChevronRight,
  User,
} from 'lucide-react';

export interface ProviderSidebarProps {
  isDark: boolean;
  language: string;
  activeTab: string;
  setActiveTab: (tab: any) => void;
  isSidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
  isMobileDrawerOpen: boolean;
  setIsMobileDrawerOpen: (open: boolean) => void;
  isOnline: boolean;
  user: any;
  logout: () => void;
  setIsProviderProfileModalOpen: (open: boolean) => void;
  bookingsCount: number;
}

export const ProviderSidebar: React.FC<ProviderSidebarProps> = ({
  isDark,
  language,
  activeTab,
  setActiveTab,
  isSidebarCollapsed = false,
  onToggleSidebar,
  isMobileDrawerOpen,
  setIsMobileDrawerOpen,
  isOnline,
  user,
  logout,
  setIsProviderProfileModalOpen,
  bookingsCount,
}) => {
  const cardBg = isDark ? '#0F172A' : '#FFFFFF';
  const subtleBg = isDark ? '#060B13' : '#F8FAFC';
  const hoverBg = isDark ? 'rgba(255, 255, 255, 0.05)' : '#F1F5F9';
  const borderColor = isDark ? '#1E293B' : '#E2E8F0';
  const textPrimary = isDark ? '#F1F5F9' : '#0F172A';
  const textSecondary = isDark ? '#94A3B8' : '#64748B';

  const providerName = user?.name || (user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : 'Vivekanand Kumar');
  const providerInitials = providerName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n: string) => n[0].toUpperCase())
    .join('') || 'VK';

  // Section 1: PRIMARY WORK
  const primaryWorkItems = [
    {
      id: 'JOBS',
      label: language === 'hi' ? 'आवंटित कार्य' : 'Assigned Jobs',
      icon: Briefcase,
      badge: bookingsCount > 0 ? bookingsCount : null,
    },
    {
      id: 'CALENDAR',
      label: language === 'hi' ? 'उपलब्धता एवं समय' : 'Availability & Slots',
      icon: Calendar,
      badge: null,
    },
    {
      id: 'SERVICES',
      label: language === 'hi' ? 'मेरी सेवाएं व दरें' : 'My Services & Rates',
      icon: Layers,
      badge: null,
    },
  ];

  // Section 2: MONEY
  const moneyItems = [
    {
      id: 'EARNINGS',
      label: language === 'hi' ? 'कमाई और पेआउट' : 'Earnings & Payouts',
      icon: Wallet,
      badge: null,
    },
  ];

  // Section 3: BUSINESS
  const businessItems = [
    {
      id: 'SHOWCASE',
      label: language === 'hi' ? 'स्टूडियो शोकेस' : 'Studio Showcase',
      icon: Store,
      badge: null,
    },
    {
      id: 'REVIEWS',
      label: language === 'hi' ? 'ग्राहक समीक्षाएं' : 'Client Feedback',
      icon: Star,
      badge: null,
    },
    {
      id: 'PERFORMANCE',
      label: language === 'hi' ? 'प्रदर्शन स्कोर' : 'Performance',
      icon: Award,
      badge: null,
    },
    {
      id: 'PROFILE',
      label: language === 'hi' ? 'प्रोफ़ाइल व केवाईसी' : 'Profile & KYC',
      icon: ShieldCheck,
      badge: null,
    },
  ];

  // Section 4: PREFERENCES
  const preferenceItems = [
    {
      id: 'SETTINGS',
      label: language === 'hi' ? 'विशेषज्ञ सेटिंग्स' : 'Specialist Settings',
      icon: Settings,
      badge: null,
    },
  ];

  const renderSidebarButton = (item: any, isMobile = false) => {
    const Icon = item.icon;
    const isActive = activeTab === item.id;
    const isCollapsed = !isMobile && isSidebarCollapsed;

    return (
      <button
        type="button"
        id={isMobile ? `provider-nav-mobile-${item.id.toLowerCase()}` : `provider-nav-desktop-${item.id.toLowerCase()}`}
        data-testid={`provider-nav-${item.id.toLowerCase()}`}
        key={item.id}
        onClick={() => {
          setActiveTab(item.id);
          if (isMobile) setIsMobileDrawerOpen(false);
        }}
        className={`sh-sidebar-nav-btn ${isActive ? 'active' : ''}`}
        title={isCollapsed ? item.label : undefined}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: isCollapsed ? 'center' : 'space-between',
          width: '100%',
          padding: isCollapsed ? '10px 0' : '8px 10px',
          borderRadius: 8,
          border: 'none',
          backgroundColor: isActive
            ? (isDark ? 'rgba(225, 29, 72, 0.14)' : '#FFF1F2')
            : 'transparent',
          color: isActive ? '#E11D48' : textSecondary,
          fontWeight: isActive ? 700 : 500,
          fontSize: '0.8125rem',
          cursor: 'pointer',
          transition: 'all 0.15s ease',
          textAlign: 'left',
          position: 'relative',
        }}
        onMouseEnter={(e) => {
          if (!isActive) {
            e.currentTarget.style.backgroundColor = hoverBg;
            e.currentTarget.style.color = textPrimary;
          }
        }}
        onMouseLeave={(e) => {
          if (!isActive) {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = textSecondary;
          }
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <div
            style={{
              width: 26,
              height: 26,
              borderRadius: 6,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: isActive ? '#E11D48' : textSecondary,
              flexShrink: 0,
              transition: 'color 0.15s ease',
            }}
          >
            <Icon size={16} strokeWidth={isActive ? 2.2 : 1.9} />
          </div>

          {!isCollapsed && (
            <span
              style={{
                lineHeight: 1.3,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                color: isActive ? (isDark ? '#FFFFFF' : '#0F172A') : textPrimary,
                fontWeight: isActive ? 700 : 500,
                fontSize: '0.8125rem',
              }}
            >
              {item.label}
            </span>
          )}
        </div>

        {!isCollapsed && item.badge !== null && item.badge !== undefined && (
          <span
            style={{
              backgroundColor: isActive ? '#E11D48' : (isDark ? 'rgba(225, 29, 72, 0.2)' : '#FFE4E6'),
              color: isActive ? '#FFFFFF' : '#E11D48',
              fontSize: '0.6875rem',
              fontWeight: 800,
              borderRadius: 9999,
              padding: '2px 7px',
              minWidth: 16,
              textAlign: 'center',
              flexShrink: 0,
              marginLeft: 6,
            }}
          >
            {item.badge}
          </span>
        )}

        {/* Active Left Indicator Bar */}
        {isActive && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: '15%',
              bottom: '15%',
              width: 3,
              borderRadius: '0 2px 2px 0',
              backgroundColor: '#E11D48',
            }}
          />
        )}
      </button>
    );
  };

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      <div
        className={`sh-dashboard-drawer-backdrop ${isMobileDrawerOpen ? 'is-open' : ''}`}
        onClick={() => setIsMobileDrawerOpen(false)}
      />

      {/* Mobile Slide-in Drawer */}
      <aside
        className={`sh-dashboard-drawer ${isMobileDrawerOpen ? 'is-open' : ''}`}
        style={{ backgroundColor: cardBg, borderColor }}
      >
        <div style={{ padding: '0 8px 16px 8px' }}>
          {/* Logo & Close Button */}
          <div
            style={{
              padding: '0 0 14px 0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: `1px solid ${borderColor}`,
              marginBottom: 14,
            }}
          >
            <div onClick={() => { setActiveTab('JOBS'); setIsMobileDrawerOpen(false); }} style={{ cursor: 'pointer' }}>
              <ServiceHubLogo size="md" animated={false} />
            </div>
            <button
              type="button"
              onClick={() => setIsMobileDrawerOpen(false)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 32,
                height: 32,
                borderRadius: 8,
                border: `1px solid ${borderColor}`,
                backgroundColor: subtleBg,
                color: textSecondary,
                cursor: 'pointer',
              }}
              aria-label="Close navigation"
            >
              <X size={18} />
            </button>
          </div>

          {/* Section 1: PRIMARY WORK */}
          <div
            style={{
              padding: '4px 8px 6px 8px',
              fontSize: '0.6875rem',
              fontWeight: 800,
              color: textSecondary,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
            }}
          >
            {language === 'hi' ? 'प्राथमिक कार्य' : 'Primary Work'}
          </div>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 3, marginBottom: 14 }}>
            {primaryWorkItems.map((item) => renderSidebarButton(item, true))}
          </nav>

          {/* Section 2: MONEY */}
          <div
            style={{
              padding: '6px 8px 6px 8px',
              fontSize: '0.6875rem',
              fontWeight: 800,
              color: textSecondary,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
            }}
          >
            {language === 'hi' ? 'आय व पेआउट' : 'Money'}
          </div>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 3, marginBottom: 14 }}>
            {moneyItems.map((item) => renderSidebarButton(item, true))}
          </nav>

          {/* Section 3: BUSINESS */}
          <div
            style={{
              padding: '6px 8px 6px 8px',
              fontSize: '0.6875rem',
              fontWeight: 800,
              color: textSecondary,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
            }}
          >
            {language === 'hi' ? 'व्यवसाय व साख' : 'Business'}
          </div>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 3, marginBottom: 14 }}>
            {businessItems.map((item) => renderSidebarButton(item, true))}
          </nav>

          {/* Section 4: PREFERENCES */}
          <div
            style={{
              padding: '6px 8px 6px 8px',
              fontSize: '0.6875rem',
              fontWeight: 800,
              color: textSecondary,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
            }}
          >
            {language === 'hi' ? 'प्राथमिकताएं' : 'Preferences'}
          </div>
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {preferenceItems.map((item) => renderSidebarButton(item, true))}
          </nav>
        </div>

        {/* Mobile Bottom Actions: User & Logout */}
        <div style={{ padding: '14px 8px 0 8px', borderTop: `1px solid ${borderColor}` }}>
          <button
            type="button"
            onClick={() => {
              setIsMobileDrawerOpen(false);
              logout();
            }}
            className="sh-sidebar-nav-btn"
            style={{ color: '#E11D48', display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '9px 12px' }}
          >
            <LogOut size={16} />
            <span>{language === 'hi' ? 'लॉग आउट' : 'Logout'}</span>
          </button>
        </div>
      </aside>

      {/* 1. Desktop Fixed Sidebar */}
      <aside
        className={`sh-dashboard-sidebar-desktop ${isSidebarCollapsed ? 'is-collapsed' : ''}`}
        style={{
          backgroundColor: cardBg,
          borderRight: `1px solid ${borderColor}`,
          display: 'flex',
          flexDirection: 'column',
          height: '100vh',
          maxHeight: '100vh',
          boxSizing: 'border-box',
          padding: isSidebarCollapsed ? '14px 6px' : '14px 10px',
          transition: 'width 0.22s cubic-bezier(0.4, 0, 0.2, 1), padding 0.22s cubic-bezier(0.4, 0, 0.2, 1)',
          overflow: 'hidden',
          width: isSidebarCollapsed ? 72 : 224,
          minWidth: isSidebarCollapsed ? 72 : 224,
        }}
      >
        {/* Top Logo & Portal Context */}
        <div
          style={{
            flexShrink: 0,
            padding: isSidebarCollapsed ? '0 0 12px 0' : '0 4px 12px 4px',
            borderBottom: `1px solid ${borderColor}`,
            marginBottom: 10,
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: isSidebarCollapsed ? 'center' : 'space-between' }}>
            <div
              onClick={() => setActiveTab('JOBS')}
              style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}
              title="ServiceHub Partner Dashboard"
            >
              {isSidebarCollapsed ? (
                <ServiceHubLogo size="sm" iconOnly animated={false} />
              ) : (
                <ServiceHubLogo size="md" animated={false} />
              )}
            </div>

            {!isSidebarCollapsed && onToggleSidebar && (
              <button
                type="button"
                id="provider-sidebar-collapse-btn"
                onClick={onToggleSidebar}
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 6,
                  border: `1px solid ${borderColor}`,
                  backgroundColor: subtleBg,
                  color: textSecondary,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
                title="Collapse Sidebar"
                aria-label="Collapse Navigation Sidebar"
              >
                <ChevronLeft size={14} />
              </button>
            )}
          </div>

          {!isSidebarCollapsed && (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                color: '#10B981',
                padding: '2px 0',
                fontSize: '0.6875rem',
                fontWeight: 700,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  backgroundColor: isOnline ? '#10B981' : '#94A3B8',
                }}
              />
              <span>{isOnline ? 'Partner Operations' : 'Partner Offline'}</span>
            </div>
          )}
        </div>

        {/* Middle Navigation (Scrollable) */}
        <div
          className="sh-sidebar-scroll-area"
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            overflowX: 'hidden',
            paddingRight: 2,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Section 1: PRIMARY WORK */}
          {!isSidebarCollapsed && (
            <div
              style={{
                padding: '4px 8px 4px 8px',
                fontSize: '0.6875rem',
                fontWeight: 800,
                color: textSecondary,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}
            >
              {language === 'hi' ? 'प्राथमिक कार्य' : 'Primary Work'}
            </div>
          )}
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 2, marginBottom: 12 }}>
            {primaryWorkItems.map((item) => renderSidebarButton(item, false))}
          </nav>

          {/* Section 2: MONEY */}
          {!isSidebarCollapsed && (
            <div
              style={{
                padding: '4px 8px 4px 8px',
                fontSize: '0.6875rem',
                fontWeight: 800,
                color: textSecondary,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}
            >
              {language === 'hi' ? 'आय व पेआउट' : 'Money'}
            </div>
          )}
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 2, marginBottom: 12 }}>
            {moneyItems.map((item) => renderSidebarButton(item, false))}
          </nav>

          {/* Section 3: BUSINESS */}
          {!isSidebarCollapsed && (
            <div
              style={{
                padding: '4px 8px 4px 8px',
                fontSize: '0.6875rem',
                fontWeight: 800,
                color: textSecondary,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}
            >
              {language === 'hi' ? 'व्यवसाय व साख' : 'Business'}
            </div>
          )}
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 2, marginBottom: 12 }}>
            {businessItems.map((item) => renderSidebarButton(item, false))}
          </nav>

          {/* Section 4: PREFERENCES */}
          {!isSidebarCollapsed && (
            <div
              style={{
                padding: '4px 8px 4px 8px',
                fontSize: '0.6875rem',
                fontWeight: 800,
                color: textSecondary,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}
            >
              {language === 'hi' ? 'प्राथमिकताएं' : 'Preferences'}
            </div>
          )}
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 2, marginBottom: 12 }}>
            {preferenceItems.map((item) => renderSidebarButton(item, false))}
          </nav>
        </div>

        {/* Bottom Specialist User Snippet & Logout (Pinned) */}
        <div style={{ flexShrink: 0, paddingTop: 10, borderTop: `1px solid ${borderColor}` }}>
          {!isSidebarCollapsed ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '4px',
              }}
            >
              <div
                style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, cursor: 'pointer' }}
                onClick={() => setIsProviderProfileModalOpen(true)}
                title="View Specialist Profile"
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    backgroundColor: '#E11D48',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: '0.78rem',
                    flexShrink: 0,
                  }}
                >
                  {providerInitials}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                  <span
                    style={{
                      fontSize: '0.8125rem',
                      fontWeight: 700,
                      color: textPrimary,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {providerName}
                  </span>
                  <span
                    style={{
                      fontSize: '0.6875rem',
                      color: textSecondary,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    Specialist Partner
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={logout}
                style={{
                  background: 'none',
                  border: 'none',
                  color: textSecondary,
                  padding: 6,
                  borderRadius: 6,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.15s ease',
                  flexShrink: 0,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#E11D48';
                  e.currentTarget.style.backgroundColor = isDark ? 'rgba(225,29,72,0.15)' : '#FFF1F2';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = textSecondary;
                  e.currentTarget.style.backgroundColor = 'transparent';
                }}
                title={language === 'hi' ? 'लॉग आउट' : 'Logout'}
                aria-label="Logout"
              >
                <LogOut size={15} />
              </button>
            </div>
          ) : (
            /* Collapsed Bottom Icons */
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <div
                onClick={() => setIsProviderProfileModalOpen(true)}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  backgroundColor: '#E11D48',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: '0.78rem',
                  cursor: 'pointer',
                  position: 'relative',
                }}
                title={`${providerName} (Specialist Partner)`}
              >
                {providerInitials}
                <span
                  style={{
                    position: 'absolute',
                    bottom: -2,
                    right: -2,
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: isOnline ? '#10B981' : '#94A3B8',
                    border: `1.5px solid ${cardBg}`,
                  }}
                />
              </div>

              {onToggleSidebar && (
                <button
                  type="button"
                  onClick={onToggleSidebar}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 6,
                    border: `1px solid ${borderColor}`,
                    backgroundColor: subtleBg,
                    color: textSecondary,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                  title="Expand Sidebar"
                  aria-label="Expand Sidebar"
                >
                  <ChevronRight size={14} />
                </button>
              )}
            </div>
          )}
        </div>
      </aside>
    </>
  );
};

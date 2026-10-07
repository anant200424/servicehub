import React from 'react';
import { ServiceHubLogo } from '../../common/ServiceHubLogo';
import {
  BarChart3,
  Zap,
  TrendingUp,
  Calendar,
  CreditCard,
  Boxes,
  Users2,
  Wrench,
  LifeBuoy,
  SlidersHorizontal,
  ChevronLeft,
  LogOut,
  X,
} from 'lucide-react';

export interface AdminSidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isMobileDrawerOpen: boolean;
  setIsMobileDrawerOpen: (open: boolean) => void;
  isSidebarCollapsed: boolean;
  setIsSidebarCollapsed: (v: boolean | ((prev: boolean) => boolean)) => void;
  collapsedSections: Record<string, boolean>;
  toggleSidebarSection: (sectionKey: string) => void;
  setIsAdminProfileModalOpen: (open: boolean) => void;
  counts: {
    transactions: number;
    bookings: number;
    users: number;
    providers: number;
    catalog: number;
    audit: number;
  };
  user: any;
  onLogout: () => void;
  language: string;
  isDark: boolean;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeTab,
  setActiveTab,
  isMobileDrawerOpen,
  setIsMobileDrawerOpen,
  isSidebarCollapsed,
  setIsSidebarCollapsed,
  collapsedSections: _collapsedSections,
  toggleSidebarSection: _toggleSidebarSection,
  setIsAdminProfileModalOpen,
  counts,
  user,
  onLogout,
  language,
  isDark,
}) => {
  // 1. Platform Operations & Intelligence
  const overviewNavItems = [
    { key: 'METRICS', label: language === 'hi' ? 'अवलोकन' : 'Overview', icon: BarChart3, count: null },
    {
      key: 'OPERATIONS',
      label: language === 'hi' ? 'संचालन' : 'Operations',
      icon: Zap,
      count: null,
      subKeys: ['OPERATIONS', 'ALERTS'],
    },
    { key: 'ANALYTICS', label: language === 'hi' ? 'एनालिटिक्स' : 'Analytics', icon: TrendingUp, count: null },
  ];

  // 2. Business & Commerce Management
  const managementNavItems = [
    { key: 'BOOKINGS', label: language === 'hi' ? 'बुकिंग्स' : 'Bookings', icon: Calendar, count: counts.bookings || null },
    {
      key: 'TRANSACTIONS',
      label: language === 'hi' ? 'भुगतान' : 'Payments',
      icon: CreditCard,
      count: counts.transactions || null,
      subKeys: ['TRANSACTIONS', 'REFUNDS'],
    },
    { key: 'CATALOG', label: language === 'hi' ? 'कैटलॉग' : 'Catalog', icon: Boxes, count: counts.catalog || null },
    { key: 'USERS', label: language === 'hi' ? 'ग्राहक' : 'Customers', icon: Users2, count: counts.users || null },
    {
      key: 'PROVIDERS',
      label: language === 'hi' ? 'विशेषज्ञ' : 'Specialists',
      icon: Wrench,
      count: counts.providers || null,
      subKeys: ['PROVIDERS', 'KYC', 'PERFORMANCE'],
    },
  ];

  // 3. Support, Security & Governance
  const governanceNavItems = [
    { key: 'SUPPORT', label: language === 'hi' ? 'समर्थन' : 'Support', icon: LifeBuoy, count: null },
    {
      key: 'SETTINGS',
      label: language === 'hi' ? 'सेटिंग्स' : 'Settings',
      icon: SlidersHorizontal,
      count: null,
      subKeys: ['SETTINGS', 'AUDIT', 'KNOWLEDGE'],
    },
  ];

  const renderSidebarSectionHeader = (
    _sectionKey: string,
    title: string,
    _accentColor: string,
    isCollapsed: boolean,
  ) => {
    if (isCollapsed) return null;
    return (
      <div
        style={{
          padding: '10px 8px 4px 8px',
          fontSize: '0.6875rem',
          fontWeight: 700,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          color: isDark ? '#64748B' : '#94A3B8',
          userSelect: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span>{title}</span>
      </div>
    );
  };

  const renderEnterpriseNavItem = (item: any, isCollapsed: boolean, onAfterClick?: () => void) => {
    const Icon = item.icon;
    const isItemActive = activeTab === item.key || (item.subKeys && item.subKeys.includes(activeTab));

    // Collapsed Rail View: Centered, clean 44x44 icon button with no duplicate borders or text
    if (isCollapsed) {
      return (
        <button
          key={item.key}
          type="button"
          onClick={() => {
            setActiveTab(item.key);
            if (onAfterClick) onAfterClick();
          }}
          className={`sh-sidebar-rail-btn ${isItemActive ? 'is-active' : ''}`}
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 44,
            height: 44,
            margin: '0 auto 4px auto',
            borderRadius: 8,
            border: isItemActive
              ? isDark ? '1px solid rgba(233, 30, 99, 0.4)' : '1px solid #FCE4EC'
              : '1px solid transparent',
            backgroundColor: isItemActive
              ? isDark ? 'rgba(233, 30, 99, 0.16)' : '#FFF1F5'
              : 'transparent',
            color: isItemActive
              ? '#E91E63'
              : isDark ? '#94A3B8' : '#5F6878',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => {
            if (!isItemActive) {
              e.currentTarget.style.backgroundColor = isDark ? 'rgba(255, 255, 255, 0.08)' : '#F1F5F9';
              e.currentTarget.style.color = isDark ? '#FFFFFF' : '#172033';
            }
          }}
          onMouseLeave={(e) => {
            if (!isItemActive) {
              e.currentTarget.style.backgroundColor = 'transparent';
              e.currentTarget.style.color = isDark ? '#94A3B8' : '#5F6878';
            }
          }}
          title={item.label}
          aria-label={item.label}
        >
          <Icon size={19} strokeWidth={isItemActive ? 2.4 : 1.9} />
          {item.count !== null && item.count > 0 && (
            <span
              style={{
                position: 'absolute',
                top: 4,
                right: 4,
                minWidth: 15,
                height: 15,
                padding: '0 3px',
                borderRadius: 8,
                fontSize: '0.6rem',
                fontWeight: 800,
                lineHeight: '15px',
                textAlign: 'center',
                backgroundColor: '#E91E63',
                color: '#FFFFFF',
                boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
              }}
            >
              {item.count > 99 ? '99+' : item.count}
            </span>
          )}
        </button>
      );
    }

    // Expanded View: Direct icon & crisp, high-contrast enterprise typography
    return (
      <button
        key={item.key}
        type="button"
        onClick={() => {
          setActiveTab(item.key);
          if (onAfterClick) onAfterClick();
        }}
        className={`sh-admin-nav-item ${isItemActive ? 'is-active' : ''}`}
        title={item.label}
      >
        {isItemActive && <span className="sh-admin-nav-active-bar" />}

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <Icon
            size={18}
            strokeWidth={isItemActive ? 2.2 : 1.9}
            className="sh-admin-nav-icon"
          />
          <span className="sh-admin-nav-text">
            {item.label}
          </span>
        </div>

        {item.count !== null && item.count > 0 && (
          <span className="sh-admin-nav-badge">
            {item.count}
          </span>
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
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          overflow: 'hidden',
          padding: '16px 14px',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            flexShrink: 0,
            padding: '0 4px 14px 4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
            marginBottom: 12,
          }}
        >
          <div
            onClick={() => { setActiveTab('METRICS'); setIsMobileDrawerOpen(false); }}
            style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <ServiceHubLogo size="xs" variant="enterprise" animated={false} />
            <span
              style={{
                fontSize: '0.52rem',
                fontWeight: 800,
                letterSpacing: '0.04em',
                padding: '1.5px 5px',
                borderRadius: 4,
                textTransform: 'uppercase',
                backgroundColor: isDark ? 'rgba(225, 29, 72, 0.2)' : '#FFE4E6',
                color: isDark ? '#FDA4AF' : '#E11D48',
                border: isDark ? '1px solid rgba(225, 29, 72, 0.35)' : '1px solid #FECDD3',
                fontFamily: 'ui-monospace, monospace',
                whiteSpace: 'nowrap',
                lineHeight: 1,
              }}
            >
              ENTERPRISE
            </span>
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
              border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #E2E8F0',
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : '#F8FAFC',
              color: isDark ? '#CBD5E1' : '#64748B',
              cursor: 'pointer',
            }}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <div
          className="sh-sidebar-scroll-area"
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            overflowX: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          <div style={{ marginBottom: 10 }}>
            {renderSidebarSectionHeader('overview', language === 'hi' ? 'प्लेटफ़ॉर्म' : 'Platform', '#E11D48', false)}
            <nav style={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: 2 }}>
              {overviewNavItems.map((item) => renderEnterpriseNavItem(item, false, () => setIsMobileDrawerOpen(false)))}
            </nav>
          </div>

          <div style={{ marginBottom: 10 }}>
            {renderSidebarSectionHeader('management', language === 'hi' ? 'वाणिज्य' : 'Commerce', '#2563EB', false)}
            <nav style={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: 2 }}>
              {managementNavItems.map((item) => renderEnterpriseNavItem(item, false, () => setIsMobileDrawerOpen(false)))}
            </nav>
          </div>

          <div style={{ marginBottom: 10 }}>
            {renderSidebarSectionHeader('governance', language === 'hi' ? 'शासन' : 'Governance', '#7C3AED', false)}
            <nav style={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: 2 }}>
              {governanceNavItems.map((item) => renderEnterpriseNavItem(item, false, () => setIsMobileDrawerOpen(false)))}
            </nav>
          </div>
        </div>

        <div
          style={{
            flexShrink: 0,
            marginTop: 'auto',
            paddingTop: 12,
            borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <div
            onClick={() => {
              setIsMobileDrawerOpen(false);
              setIsAdminProfileModalOpen(true);
            }}
            style={{
              flex: 1,
              minWidth: 0,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '6px 8px',
              borderRadius: 8,
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#F8FAFC',
              border: isDark ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid #E2E8F0',
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                backgroundColor: '#FFF1F2',
                border: '1.5px solid #FDA4AF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.8125rem',
                fontWeight: 800,
                color: '#E11D48',
                flexShrink: 0,
              }}
            >
              {user?.firstName?.[0]?.toUpperCase() || 'P'}
            </div>
            <div style={{ minWidth: 0 }}>
              <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: isDark ? '#F1F5F9' : '#0F172A', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.firstName ? `${user.firstName} ${user.lastName || ''}` : 'Platform Admin'}
              </span>
              <span style={{ fontSize: '0.6875rem', color: isDark ? '#94A3B8' : '#64748B', display: 'block' }}>
                Enterprise Platform
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            style={{
              width: 36,
              height: 36,
              borderRadius: 8,
              border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#F8FAFC',
              color: isDark ? '#94A3B8' : '#64748B',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              flexShrink: 0,
            }}
            title={language === 'hi' ? 'लॉगआउट' : 'Logout'}
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* Desktop Persistent Sidebar */}
      <aside
        className={`sh-dashboard-sidebar-desktop ${isSidebarCollapsed ? 'is-collapsed' : ''}`}
        style={{
          width: isSidebarCollapsed ? 56 : 172,
          minWidth: isSidebarCollapsed ? 56 : 172,
          backgroundColor: isDark ? '#0B1120' : '#FFFFFF',
          borderRight: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E9ECF1',
          display: 'flex',
          flexDirection: 'column',
          padding: isSidebarCollapsed ? '10px 4px' : '10px 6px',
          transition: 'width 0.22s cubic-bezier(0.4, 0, 0.2, 1), min-width 0.22s cubic-bezier(0.4, 0, 0.2, 1)',
          position: 'sticky',
          top: 0,
          height: '100vh',
          maxHeight: '100vh',
          zIndex: 40,
          overflow: 'hidden',
          boxSizing: 'border-box',
        }}
      >
        {/* Header Brand */}
        <div
          style={{
            flexShrink: 0,
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: isSidebarCollapsed ? 'center' : 'space-between',
            paddingBottom: 10,
            borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E9ECF1',
            marginBottom: 8,
            minHeight: 34,
            width: '100%',
            boxSizing: 'border-box',
          }}
        >
          <div
            onClick={() => setActiveTab('METRICS')}
            style={{
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              minWidth: 0,
            }}
            title="ServiceHub Enterprise - Dashboard Overview"
          >
            <ServiceHubLogo
              size="xs"
              iconOnly={isSidebarCollapsed}
              variant="enterprise"
              animated={false}
            />
            {!isSidebarCollapsed && (
              <span
                style={{
                  fontSize: '0.52rem',
                  fontWeight: 800,
                  letterSpacing: '0.04em',
                  padding: '1.5px 5px',
                  borderRadius: 4,
                  textTransform: 'uppercase',
                  backgroundColor: isDark ? 'rgba(233, 30, 99, 0.16)' : '#FFF5F8',
                  color: isDark ? '#F48FB1' : '#E91E63',
                  border: isDark ? '1px solid rgba(233, 30, 99, 0.35)' : '1px solid #F8BBD0',
                  fontFamily: 'ui-monospace, monospace',
                  whiteSpace: 'nowrap',
                  lineHeight: 1,
                  flexShrink: 0,
                }}
              >
                ENTERPRISE
              </span>
            )}
          </div>

          {/* Collapse toggle button */}
          {!isSidebarCollapsed && (
            <button
              type="button"
              onClick={() => setIsSidebarCollapsed(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 24,
                height: 24,
                minWidth: 24,
                borderRadius: 6,
                border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid #E9ECF1',
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : '#F8FAFC',
                color: isDark ? '#F1F5F9' : '#5F6878',
                cursor: 'pointer',
                transition: 'all 0.18s ease',
                flexShrink: 0,
                marginLeft: 4,
              }}
              title={language === 'hi' ? 'साइडबार संक्षिप्त करें' : 'Collapse Sidebar'}
              aria-label="Collapse Navigation Sidebar"
            >
              <ChevronLeft size={14} />
            </button>
          )}
        </div>

        {/* Navigation Sections with smooth, bounded flex scroll */}
        <div
          className="sh-sidebar-scroll-area"
          style={{
            flex: 1,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            overflowY: 'auto',
            overflowX: 'hidden',
            paddingRight: isSidebarCollapsed ? 0 : 2,
          }}
        >
          {/* Group 1: Platform Overview */}
          <div style={{ marginBottom: isSidebarCollapsed ? 4 : 6 }}>
            {renderSidebarSectionHeader('overview', language === 'hi' ? 'प्लेटफ़ॉर्म' : 'Platform', '#E11D48', isSidebarCollapsed)}
            <nav style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {overviewNavItems.map((item) => renderEnterpriseNavItem(item, isSidebarCollapsed))}
            </nav>
          </div>

          {isSidebarCollapsed && (
            <div style={{ height: 1, backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : '#F1F5F9', margin: '4px 10px' }} />
          )}

          {/* Group 2: Commerce */}
          <div style={{ marginBottom: isSidebarCollapsed ? 4 : 6 }}>
            {renderSidebarSectionHeader('management', language === 'hi' ? 'वाणिज्य' : 'Commerce', '#2563EB', isSidebarCollapsed)}
            <nav style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {managementNavItems.map((item) => renderEnterpriseNavItem(item, isSidebarCollapsed))}
            </nav>
          </div>

          {isSidebarCollapsed && (
            <div style={{ height: 1, backgroundColor: isDark ? 'rgba(255, 255, 255, 0.06)' : '#F1F5F9', margin: '4px 10px' }} />
          )}

          {/* Group 3: Governance */}
          <div style={{ marginBottom: isSidebarCollapsed ? 4 : 6 }}>
            {renderSidebarSectionHeader('governance', language === 'hi' ? 'शासन' : 'Governance', '#7C3AED', isSidebarCollapsed)}
            <nav style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {governanceNavItems.map((item) => renderEnterpriseNavItem(item, isSidebarCollapsed))}
            </nav>
          </div>
        </div>

        {/* Desktop Bottom User / Logout */}
        <div
          style={{
            flexShrink: 0,
            marginTop: 'auto',
            paddingTop: 10,
            borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E9ECF1',
            display: 'flex',
            alignItems: 'center',
            justifyContent: isSidebarCollapsed ? 'center' : 'space-between',
            gap: 8,
          }}
        >
          {!isSidebarCollapsed ? (
            <>
              <div
                onClick={() => setIsAdminProfileModalOpen(true)}
                style={{
                  flex: 1,
                  minWidth: 0,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '6px 8px',
                  borderRadius: 8,
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#F8FAFC',
                  border: isDark ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid #E9ECF1',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = isDark ? 'rgba(255, 255, 255, 0.06)' : '#F1F5F9';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = isDark ? 'rgba(255, 255, 255, 0.03)' : '#F8FAFC';
                }}
                title={language === 'hi' ? 'व्यवस्थापक प्रोफ़ाइल' : 'Admin Profile'}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    backgroundColor: '#FFF5F8',
                    border: '1.5px solid #F8BBD0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.8125rem',
                    fontWeight: 800,
                    color: '#E91E63',
                    flexShrink: 0,
                  }}
                >
                  {user?.firstName?.[0]?.toUpperCase() || 'P'}
                </div>
                <div style={{ minWidth: 0 }}>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: isDark ? '#F1F5F9' : '#172033', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {user?.firstName ? `${user.firstName} ${user.lastName || ''}` : 'Platform Admin'}
                  </span>
                  <span style={{ fontSize: '0.6875rem', color: isDark ? '#94A3B8' : '#8A93A3', display: 'block' }}>
                    Enterprise Platform
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={onLogout}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 8,
                  border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E9ECF1',
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#F8FAFC',
                  color: isDark ? '#94A3B8' : '#5F6878',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  flexShrink: 0,
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#FFF1F5';
                  e.currentTarget.style.color = '#E91E63';
                  e.currentTarget.style.borderColor = '#F8BBD0';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = isDark ? 'rgba(255, 255, 255, 0.03)' : '#F8FAFC';
                  e.currentTarget.style.color = isDark ? '#94A3B8' : '#5F6878';
                  e.currentTarget.style.borderColor = isDark ? 'rgba(255, 255, 255, 0.08)' : '#E9ECF1';
                }}
                title={language === 'hi' ? 'लॉगआउट' : 'Logout'}
              >
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onLogout}
              style={{
                width: 44,
                height: 44,
                margin: '0 auto',
                borderRadius: 10,
                border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E9ECF1',
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#F8FAFC',
                color: isDark ? '#94A3B8' : '#5F6878',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#FFF1F5';
                e.currentTarget.style.color = '#E91E63';
                e.currentTarget.style.borderColor = '#F8BBD0';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = isDark ? 'rgba(255, 255, 255, 0.03)' : '#F8FAFC';
                e.currentTarget.style.color = isDark ? '#94A3B8' : '#5F6878';
                e.currentTarget.style.borderColor = isDark ? 'rgba(255, 255, 255, 0.08)' : '#E9ECF1';
              }}
              title={language === 'hi' ? 'लॉगआउट' : 'Logout'}
            >
              <LogOut size={18} />
            </button>
          )}
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;

import React from 'react';
import { ServiceHubLogo } from '../../common/ServiceHubLogo';
import {
  LayoutDashboard,
  DollarSign,
  Calendar,
  TrendingUp,
  Users,
  Shield,
  ShieldCheck,
  Layers,
  FileText,
  Brain,
  Settings,
  ChevronRight,
  ChevronDown,
  LogOut,
  X,
  Menu,
} from 'lucide-react';

export interface AdminSidebarProps {
  activeTab: string;
  setActiveTab: (tab: any) => void;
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
  collapsedSections,
  toggleSidebarSection,
  setIsAdminProfileModalOpen,
  counts,
  user,
  onLogout,
  language,
  isDark,
}) => {
  const overviewNavItems = [
    { key: 'METRICS', label: language === 'hi' ? 'डैशबोर्ड' : 'Dashboard', icon: LayoutDashboard, count: null },
    { key: 'TRANSACTIONS', label: language === 'hi' ? 'भुगतान और वित्तीय' : 'Payments & Financials', icon: DollarSign, count: counts.transactions || null },
    { key: 'BOOKINGS', label: language === 'hi' ? 'बुकिंग और आदेश' : 'Bookings & Orders', icon: Calendar, count: counts.bookings || null },
  ];

  const analyticsNavItems = [
    { key: 'ANALYTICS', label: language === 'hi' ? 'एनालिटिक्स और चार्ट्स' : 'Analytics & Charts', icon: TrendingUp, count: null, isSpecial: true },
  ];

  const directoryNavItems = [
    { key: 'USERS', label: language === 'hi' ? 'ग्राहक और उपयोगकर्ता' : 'Clients & Customers', icon: Users, count: counts.users || null },
    { key: 'PROVIDERS', label: language === 'hi' ? 'सेवा विशेषज्ञ' : 'Service Specialists', icon: Shield, count: counts.providers || null },
    { key: 'KYC', label: language === 'hi' ? 'केवाईसी और सत्यापन' : 'KYC Verification', icon: ShieldCheck, count: null, isSpecial: true },
  ];

  const servicesNavItems = [
    { key: 'CATALOG', label: language === 'hi' ? 'कैटलॉग और सेवाएं' : 'Catalog & Services', icon: Layers, count: counts.catalog || null },
    { key: 'AUDIT', label: language === 'hi' ? 'सुरक्षा ऑडिट' : 'Security Audit Trail', icon: FileText, count: counts.audit || null },
    { key: 'KNOWLEDGE', label: language === 'hi' ? 'एआई नॉलेज बेस' : 'AI Knowledge Base', icon: Brain, count: null },
    { key: 'SETTINGS', label: language === 'hi' ? 'प्लेटफ़ॉर्म सेटिंग्स' : 'Platform Settings', icon: Settings, count: null },
  ];

  const renderSidebarSectionHeader = (
    sectionKey: string,
    title: string,
    accentColor: string,
    isCollapsed: boolean,
    onAfterToggle?: () => void
  ) => {
    if (isCollapsed) return null;
    const isSectionClosed = !!collapsedSections[sectionKey];
    return (
      <button
        type="button"
        onClick={() => {
          toggleSidebarSection(sectionKey);
          if (onAfterToggle) onAfterToggle();
        }}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
          padding: '6px 8px',
          margin: '6px 0 4px 0',
          borderRadius: 8,
          border: '1px solid transparent',
          backgroundColor: 'transparent',
          cursor: 'pointer',
          transition: 'all 0.16s ease',
          textAlign: 'left',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = isDark ? 'rgba(255, 255, 255, 0.04)' : '#F1F5F9';
          e.currentTarget.style.borderColor = isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = 'transparent';
          e.currentTarget.style.borderColor = 'transparent';
        }}
        title={isSectionClosed ? `Expand ${title}` : `Collapse ${title}`}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              backgroundColor: accentColor,
              boxShadow: `0 0 6px ${accentColor}`,
              flexShrink: 0,
            }}
          />
          <span
            style={{
              fontSize: '0.675rem',
              fontWeight: 800,
              color: isDark ? '#94A3B8' : '#64748B',
              letterSpacing: '0.07em',
              textTransform: 'uppercase',
            }}
          >
            {title}
          </span>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 18,
            height: 18,
            borderRadius: 4,
            color: isDark ? '#64748B' : '#94A3B8',
          }}
        >
          {isSectionClosed ? <ChevronRight size={13} strokeWidth={2.5} /> : <ChevronDown size={13} strokeWidth={2.5} />}
        </div>
      </button>
    );
  };

  const renderEnterpriseNavItem = (item: any, isCollapsed: boolean, onAfterClick?: () => void) => {
    const Icon = item.icon;
    const isActive = activeTab === item.key;
    return (
      <button
        key={item.key}
        type="button"
        onClick={() => {
          setActiveTab(item.key as any);
          if (onAfterClick) onAfterClick();
        }}
        className={`sh-sidebar-nav-card ${isActive ? 'active-rose' : ''}`}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: isCollapsed ? 'center' : 'space-between',
          width: '100%',
          padding: isCollapsed ? '9px 0' : '8px 10px',
          borderRadius: 10,
          border: isActive
            ? isDark ? '1px solid rgba(225, 29, 72, 0.45)' : '1px solid rgba(225, 29, 72, 0.28)'
            : isDark ? '1px solid rgba(255, 255, 255, 0.05)' : '1px solid #F1F5F9',
          backgroundColor: isActive
            ? isDark ? 'rgba(225, 29, 72, 0.16)' : '#FFF1F4'
            : isDark ? 'rgba(255, 255, 255, 0.02)' : '#FFFFFF',
          boxShadow: isActive
            ? '0 2px 8px rgba(225, 29, 72, 0.12)'
            : '0 1px 2px rgba(0, 0, 0, 0.02)',
          color: isActive
            ? isDark ? '#FDA4AF' : '#BE123C'
            : isDark ? '#CBD5E1' : '#334155',
          cursor: 'pointer',
          position: 'relative',
          transition: 'all 0.18s cubic-bezier(0.4, 0, 0.2, 1)',
          marginBottom: 3,
        }}
        onMouseEnter={(e) => {
          if (!isActive) {
            e.currentTarget.style.backgroundColor = isDark ? 'rgba(255, 255, 255, 0.05)' : '#F8FAFC';
            e.currentTarget.style.borderColor = isDark ? 'rgba(255, 255, 255, 0.12)' : '#E2E8F0';
            e.currentTarget.style.transform = 'translateY(-1px)';
          }
        }}
        onMouseLeave={(e) => {
          if (!isActive) {
            e.currentTarget.style.backgroundColor = isDark ? 'rgba(255, 255, 255, 0.02)' : '#FFFFFF';
            e.currentTarget.style.borderColor = isDark ? 'rgba(255, 255, 255, 0.05)' : '#F1F5F9';
            e.currentTarget.style.transform = 'translateY(0)';
          }
        }}
        title={item.label}
      >
        {isActive && !isCollapsed && (
          <span
            style={{
              position: 'absolute',
              left: 0,
              top: '20%',
              bottom: '20%',
              width: 3.5,
              borderRadius: '0 4px 4px 0',
              backgroundColor: '#E11D48',
            }}
          />
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 7,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: isActive
                ? '#E11D48'
                : isDark ? 'rgba(255, 255, 255, 0.06)' : '#F1F5F9',
              color: isActive ? '#FFFFFF' : isDark ? '#94A3B8' : '#64748B',
              flexShrink: 0,
              transition: 'all 0.18s ease',
            }}
          >
            <Icon size={15} strokeWidth={isActive ? 2.4 : 1.9} />
          </div>
          {!isCollapsed && (
            <span
              style={{
                fontSize: '0.8125rem',
                fontWeight: isActive ? 750 : 550,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                color: isActive ? (isDark ? '#FFF' : '#0F172A') : (isDark ? '#CBD5E1' : '#334155'),
              }}
            >
              {item.label}
            </span>
          )}
        </div>

        {!isCollapsed && (
          <>
            {item.isSpecial ? (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '2px 6px',
                  borderRadius: 5,
                  fontSize: '0.625rem',
                  fontWeight: 800,
                  letterSpacing: '0.06em',
                  backgroundColor: isActive
                    ? isDark ? 'rgba(225, 29, 72, 0.25)' : '#FFF1F2'
                    : isDark ? 'rgba(16, 185, 129, 0.12)' : '#ECFDF5',
                  color: isActive
                    ? isDark ? '#FDA4AF' : '#E11D48'
                    : isDark ? '#34D399' : '#059669',
                  border: isActive
                    ? isDark ? '1px solid rgba(244, 63, 94, 0.3)' : '1px solid #FECDD3'
                    : isDark ? '1px solid rgba(16, 185, 129, 0.25)' : '1px solid #A7F3D0',
                }}
              >
                <span
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: '50%',
                    backgroundColor: isActive ? '#E11D48' : '#10B981',
                  }}
                  className="sh-pulse-dot"
                />
                LIVE
              </span>
            ) : item.count !== null && item.count > 0 ? (
              <span
                style={{
                  fontSize: '0.6875rem',
                  fontWeight: 700,
                  padding: '1px 6px',
                  borderRadius: 12,
                  backgroundColor: isActive
                    ? isDark ? 'rgba(225, 29, 72, 0.3)' : '#FFE4E6'
                    : isDark ? 'rgba(255, 255, 255, 0.08)' : '#F1F5F9',
                  color: isActive
                    ? isDark ? '#FDA4AF' : '#E11D48'
                    : isDark ? '#94A3B8' : '#64748B',
                }}
              >
                {item.count}
              </span>
            ) : null}
          </>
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
      <aside className={`sh-dashboard-drawer ${isMobileDrawerOpen ? 'is-open' : ''}`}>
        <div>
          <div
            style={{
              padding: '0 4px 18px 4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #EEF2F6',
              marginBottom: 16,
            }}
          >
            <div
              onClick={() => { setActiveTab('METRICS'); setIsMobileDrawerOpen(false); }}
              style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}
            >
              <ServiceHubLogo size="md" animated={false} />
              <span
                style={{
                  fontSize: '0.58rem',
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  padding: '2px 6px',
                  borderRadius: 4,
                  textTransform: 'uppercase',
                  backgroundColor: isDark ? 'rgba(225, 29, 72, 0.2)' : '#FFE4E6',
                  color: isDark ? '#FDA4AF' : '#E11D48',
                  border: isDark ? '1px solid rgba(225, 29, 72, 0.35)' : '1px solid #FECDD3',
                  fontFamily: 'ui-monospace, monospace',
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

          <div style={{ marginBottom: 10 }}>
            {renderSidebarSectionHeader('governance', 'Platform Governance', '#E11D48', false)}
            {!collapsedSections['governance'] && (
              <nav style={{ display: 'flex', flexDirection: 'column', gap: 3, marginTop: 2 }}>
                {overviewNavItems.map((item) => renderEnterpriseNavItem(item, false, () => setIsMobileDrawerOpen(false)))}
              </nav>
            )}
          </div>

          <div style={{ marginBottom: 10 }}>
            {renderSidebarSectionHeader('analytics', language === 'hi' ? 'एनालिटिक्स और इंटेलिजेंस' : 'Executive Analytics', '#10B981', false)}
            {!collapsedSections['analytics'] && (
              <nav style={{ display: 'flex', flexDirection: 'column', gap: 3, marginTop: 2 }}>
                {analyticsNavItems.map((item) => renderEnterpriseNavItem(item, false, () => setIsMobileDrawerOpen(false)))}
              </nav>
            )}
          </div>

          <div style={{ marginBottom: 10 }}>
            {renderSidebarSectionHeader('directory', 'Directory & Partners', '#2563EB', false)}
            {!collapsedSections['directory'] && (
              <nav style={{ display: 'flex', flexDirection: 'column', gap: 3, marginTop: 2 }}>
                {directoryNavItems.map((item) => renderEnterpriseNavItem(item, false, () => setIsMobileDrawerOpen(false)))}
              </nav>
            )}
          </div>

          <div style={{ marginBottom: 10 }}>
            {renderSidebarSectionHeader('catalog', 'Catalog & Security', '#7C3AED', false)}
            {!collapsedSections['catalog'] && (
              <nav style={{ display: 'flex', flexDirection: 'column', gap: 3, marginTop: 2 }}>
                {servicesNavItems.map((item) => renderEnterpriseNavItem(item, false, () => setIsMobileDrawerOpen(false)))}
              </nav>
            )}
          </div>
        </div>

        <div style={{ paddingTop: 12, borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #EEF2F6', display: 'flex', alignItems: 'center', gap: 8 }}>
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
              border: isDark ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid #EEF2F6',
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
                fontSize: '0.8rem',
                fontWeight: 800,
                color: '#E11D48',
                flexShrink: 0,
              }}
            >
              {user?.firstName?.[0]?.toUpperCase() || 'A'}
            </div>
            <div style={{ minWidth: 0 }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: isDark ? '#F1F5F9' : '#0F172A', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.firstName ? `${user.firstName} ${user.lastName || ''}` : 'Master Admin'}
              </span>
              <span style={{ fontSize: '0.67rem', color: isDark ? '#94A3B8' : '#64748B', display: 'block' }}>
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
          width: isSidebarCollapsed ? 80 : 256,
          backgroundColor: isDark ? '#0B1120' : '#FFFFFF',
          borderRight: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #EEF2F6',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: isSidebarCollapsed ? '16px 10px' : '18px 14px',
          transition: 'width 0.22s cubic-bezier(0.4, 0, 0.2, 1)',
          position: 'sticky',
          top: 0,
          height: '100vh',
          zIndex: 40,
        }}
      >
        <div>
          {/* Header Brand */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: isSidebarCollapsed ? 'center' : 'space-between',
              paddingBottom: 16,
              borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #EEF2F6',
              marginBottom: 14,
            }}
          >
            <div
              onClick={() => setActiveTab('METRICS')}
              style={{
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <ServiceHubLogo size={isSidebarCollapsed ? 'sm' : 'md'} animated={false} />
              {!isSidebarCollapsed && (
                <span
                  style={{
                    fontSize: '0.58rem',
                    fontWeight: 800,
                    letterSpacing: '0.08em',
                    padding: '2px 6px',
                    borderRadius: 4,
                    textTransform: 'uppercase',
                    backgroundColor: isDark ? 'rgba(225, 29, 72, 0.2)' : '#FFE4E6',
                    color: isDark ? '#FDA4AF' : '#E11D48',
                    border: isDark ? '1px solid rgba(225, 29, 72, 0.35)' : '1px solid #FECDD3',
                    fontFamily: 'ui-monospace, monospace',
                  }}
                >
                  ENTERPRISE
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsSidebarCollapsed((prev) => !prev)}
              style={{
                display: isSidebarCollapsed ? 'none' : 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 24,
                height: 24,
                borderRadius: 6,
                border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.04)' : '#F8FAFC',
                color: isDark ? '#94A3B8' : '#64748B',
                cursor: 'pointer',
              }}
              title={isSidebarCollapsed ? 'Expand Navigation' : 'Collapse Navigation'}
            >
              <Menu size={14} />
            </button>
          </div>

          {/* Navigation Sections */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto', maxHeight: 'calc(100vh - 160px)' }}>
            <div style={{ marginBottom: 6 }}>
              {renderSidebarSectionHeader('governance', 'Platform Governance', '#E11D48', isSidebarCollapsed)}
              {(!collapsedSections['governance'] || isSidebarCollapsed) && (
                <nav style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {overviewNavItems.map((item) => renderEnterpriseNavItem(item, isSidebarCollapsed))}
                </nav>
              )}
            </div>

            <div style={{ marginBottom: 6 }}>
              {renderSidebarSectionHeader('analytics', language === 'hi' ? 'एनालिटिक्स और इंटेलिजेंस' : 'Executive Analytics', '#10B981', isSidebarCollapsed)}
              {(!collapsedSections['analytics'] || isSidebarCollapsed) && (
                <nav style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {analyticsNavItems.map((item) => renderEnterpriseNavItem(item, isSidebarCollapsed))}
                </nav>
              )}
            </div>

            <div style={{ marginBottom: 6 }}>
              {renderSidebarSectionHeader('directory', 'Directory & Partners', '#2563EB', isSidebarCollapsed)}
              {(!collapsedSections['directory'] || isSidebarCollapsed) && (
                <nav style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {directoryNavItems.map((item) => renderEnterpriseNavItem(item, isSidebarCollapsed))}
                </nav>
              )}
            </div>

            <div style={{ marginBottom: 6 }}>
              {renderSidebarSectionHeader('catalog', 'Catalog & Security', '#7C3AED', isSidebarCollapsed)}
              {(!collapsedSections['catalog'] || isSidebarCollapsed) && (
                <nav style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {servicesNavItems.map((item) => renderEnterpriseNavItem(item, isSidebarCollapsed))}
                </nav>
              )}
            </div>
          </div>
        </div>

        {/* Desktop Bottom User / Logout */}
        <div
          style={{
            paddingTop: 12,
            borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #EEF2F6',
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
                  border: isDark ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid #EEF2F6',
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
                    fontSize: '0.8rem',
                    fontWeight: 800,
                    color: '#E11D48',
                    flexShrink: 0,
                  }}
                >
                  {user?.firstName?.[0]?.toUpperCase() || 'A'}
                </div>
                <div style={{ minWidth: 0 }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: isDark ? '#F1F5F9' : '#0F172A', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {user?.firstName ? `${user.firstName} ${user.lastName || ''}` : 'Master Admin'}
                  </span>
                  <span style={{ fontSize: '0.67rem', color: isDark ? '#94A3B8' : '#64748B', display: 'block' }}>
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
            </>
          ) : (
            <button
              type="button"
              onClick={onLogout}
              style={{
                width: 38,
                height: 38,
                borderRadius: 8,
                border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : '#F8FAFC',
                color: isDark ? '#94A3B8' : '#64748B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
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

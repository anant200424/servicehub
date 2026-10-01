import React from 'react';
import { ServiceHubLogo } from '../../common/ServiceHubLogo.js';
import {
  Briefcase,
  DollarSign,
  Calendar,
  Layers,
  Store,
  Star,
  UserCheck,
  Settings,
  LogOut,
  X,
  ShieldCheck,
} from 'lucide-react';

export interface ProviderSidebarProps {
  isDark: boolean;
  language: string;
  activeTab: string;
  setActiveTab: (tab: any) => void;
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
  const borderColor = isDark ? '#1E293B' : '#E2E8F0';
  const textPrimary = isDark ? '#F1F5F9' : '#0F172A';
  const textSecondary = isDark ? '#94A3B8' : '#64748B';

  const handleLogout = () => {
    logout();
  };

  const sidebarItems = [
    {
      id: 'JOBS',
      label: language === 'hi' ? 'आवंटित कार्य' : 'Assigned Jobs',
      icon: Briefcase,
      color: '#10B981',
      bg: isDark ? 'rgba(16, 185, 129, 0.15)' : '#ECFDF5',
      badge: bookingsCount > 0 ? bookingsCount : null,
      desc: language === 'hi' ? 'दैनिक बुकिंग्स व ऑर्डर' : 'Daily bookings & visits',
    },
    {
      id: 'EARNINGS',
      label: language === 'hi' ? 'कमाई और भुगतान' : 'Earnings & Payouts',
      icon: DollarSign,
      color: '#3B82F6',
      bg: isDark ? 'rgba(59, 130, 246, 0.15)' : '#EFF6FF',
      badge: null,
      desc: language === 'hi' ? 'खाता विवरण व पेआउट' : 'Bank settlement & ledger',
    },
    {
      id: 'CALENDAR',
      label: language === 'hi' ? 'उपलब्धता एवं समय' : 'Availability & Slots',
      icon: Calendar,
      color: '#F59E0B',
      bg: isDark ? 'rgba(245, 158, 11, 0.15)' : '#FFFBEB',
      badge: null,
      desc: language === 'hi' ? 'कार्य समय व स्लॉट' : 'Working hours & slots',
    },
    {
      id: 'SERVICES',
      label: language === 'hi' ? 'मेरी सेवाएं व दरें' : 'My Services & Rates',
      icon: Layers,
      color: '#E11D48',
      bg: isDark ? 'rgba(225, 29, 72, 0.15)' : '#FFF1F2',
      badge: null,
      desc: language === 'hi' ? 'रेट कार्ड व कौशल' : 'Rate card & skill catalog',
    },
    {
      id: 'SHOWCASE',
      label: language === 'hi' ? 'दुकान व स्टूडियो शोकेस' : 'Shop Showcase & Portfolio',
      icon: Store,
      color: '#8B5CF6',
      bg: isDark ? 'rgba(139, 92, 246, 0.15)' : '#F5F3FF',
      badge: 'NEW',
      desc: language === 'hi' ? 'दुकान फोटो, पता व सुविधाएं' : 'Photos, address & amenities',
    },
  ];

  const profileSidebarItems = [
    {
      id: 'REVIEWS',
      label: language === 'hi' ? 'ग्राहक समीक्षाएं' : 'Client Feedback',
      icon: Star,
      color: '#F59E0B',
      bg: isDark ? 'rgba(245, 158, 11, 0.15)' : '#FFFBEB',
      badge: null,
      desc: language === 'hi' ? 'समीक्षाएं व रेटिंग' : 'Ratings & testimonials',
    },
    {
      id: 'PROFILE',
      label: language === 'hi' ? 'प्रोफ़ाइल व सत्यापन' : 'Specialist Profile & KYC',
      icon: UserCheck,
      color: '#06B6D4',
      bg: isDark ? 'rgba(6, 182, 212, 0.15)' : '#ECFEFF',
      badge: '100%',
      desc: language === 'hi' ? 'पहचान व सरकारी सत्यापन' : 'Govt KYC & ID badge',
    },
    {
      id: 'SETTINGS',
      label: language === 'hi' ? 'सेटिंग्स व प्राथमिकताएं' : 'Specialist Settings',
      icon: Settings,
      color: '#E11D48',
      bg: isDark ? 'rgba(225, 29, 72, 0.15)' : '#FFF1F2',
      badge: null,
      desc: language === 'hi' ? 'कार्यक्षेत्र, पेआउट व अलर्ट' : 'Coverage, payouts & alerts',
    },
  ];

  const renderSidebarButton = (item: any, isMobile = false) => {
    const Icon = item.icon;
    const isActive = activeTab === item.id;
    return (
      <button
        type="button"
        key={item.id}
        onClick={() => {
          setActiveTab(item.id);
          if (isMobile) setIsMobileDrawerOpen(false);
        }}
        className={`sh-sidebar-nav-btn ${isActive ? 'active' : ''}`}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
          padding: '10px 14px',
          borderRadius: 12,
          border: 'none',
          backgroundColor: isActive
            ? (isDark ? 'rgba(255, 255, 255, 0.08)' : '#F1F5F9')
            : 'transparent',
          color: isActive ? textPrimary : textSecondary,
          fontWeight: isActive ? 700 : 500,
          fontSize: '0.85rem',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          textAlign: 'left',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              backgroundColor: isActive
                ? item.color
                : (isDark ? 'rgba(255,255,255,0.06)' : item.bg),
              color: isActive ? '#FFFFFF' : item.color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s ease',
              flexShrink: 0,
              boxShadow: isActive ? `0 2px 8px ${item.color}45` : 'none',
            }}
          >
            <Icon size={17} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <span style={{ lineHeight: 1.25, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {item.label}
            </span>
            {item.desc && (
              <span style={{ fontSize: '0.6875rem', opacity: 0.7, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {item.desc}
              </span>
            )}
          </div>
        </div>

        {item.badge !== null && item.badge !== undefined && (
          <span
            style={{
              backgroundColor: isActive ? item.color : (isDark ? '#334155' : '#E2E8F0'),
              color: isActive ? '#FFFFFF' : (isDark ? '#CBD5E1' : '#475569'),
              fontSize: '0.6875rem',
              fontWeight: 800,
              borderRadius: 9999,
              padding: '2px 8px',
              minWidth: 18,
              textAlign: 'center',
              flexShrink: 0,
              boxShadow: isActive ? `0 2px 6px ${item.color}35` : 'none',
            }}
          >
            {item.badge}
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
        style={{ backgroundColor: cardBg, borderColor }}
      >
        <div>
          {/* Logo & Close Button */}
          <div
            style={{
              padding: '0 4px 18px 4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: `1px solid ${borderColor}`,
              marginBottom: 16,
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

          {/* Section 1: OPERATIONS */}
          <div
            style={{
              padding: '4px 12px 8px 12px',
              fontSize: '0.6875rem',
              fontWeight: 800,
              color: textSecondary,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
            }}
          >
            {language === 'hi' ? 'संचालन एवं कार्य' : 'Operations & Dispatch'}
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {sidebarItems.map((item) => renderSidebarButton(item, true))}
          </nav>

          {/* Section 2: REPUTATION & VERIFICATION */}
          <div
            style={{
              padding: '20px 12px 8px 12px',
              fontSize: '0.6875rem',
              fontWeight: 800,
              color: textSecondary,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
            }}
          >
            {language === 'hi' ? 'समीक्षा एवं सत्यापन' : 'Trust & Reputation'}
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {profileSidebarItems.map((item) => renderSidebarButton(item, true))}
          </nav>
        </div>

        {/* Mobile Bottom Actions: Logout */}
        <div style={{ paddingTop: 16, borderTop: `1px solid ${borderColor}` }}>
          <button
            type="button"
            onClick={() => {
              setIsMobileDrawerOpen(false);
              handleLogout();
            }}
            className="sh-sidebar-nav-btn"
            style={{ color: '#E11D48', display: 'flex', alignItems: 'center', gap: 12, width: '100%', padding: '10px 12px' }}
          >
            <LogOut size={18} />
            <span>{language === 'hi' ? 'लॉग आउट' : 'Logout'}</span>
          </button>
        </div>
      </aside>

      {/* 1. Desktop Fixed Sidebar */}
      <aside
        className="sh-dashboard-sidebar-desktop"
        style={{
          backgroundColor: cardBg,
          borderRight: `1px solid ${borderColor}`,
        }}
      >
        <div>
          {/* Logo & Portal Badge */}
          <div
            style={{
              padding: '0 8px 18px 8px',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              cursor: 'pointer',
              borderBottom: `1px solid ${borderColor}`,
              marginBottom: 18,
            }}
            onClick={() => setActiveTab('JOBS')}
          >
            <ServiceHubLogo size="md" animated={false} />
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                backgroundColor: isDark ? 'rgba(16, 185, 129, 0.15)' : '#ECFDF5',
                color: '#10B981',
                padding: '4px 10px',
                borderRadius: 8,
                fontSize: '0.6875rem',
                fontWeight: 700,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                width: 'fit-content',
                border: isDark ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid #A7F3D0',
              }}
            >
              <ShieldCheck size={13} />
              <span>Partner Operations</span>
            </div>
          </div>

          {/* Section 1: OPERATIONS */}
          <div
            style={{
              padding: '4px 12px 8px 12px',
              fontSize: '0.6875rem',
              fontWeight: 800,
              color: textSecondary,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
            }}
          >
            {language === 'hi' ? 'संचालन एवं कार्य' : 'Operations & Dispatch'}
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {sidebarItems.map((item) => renderSidebarButton(item, false))}
          </nav>

          {/* Section 2: REPUTATION & VERIFICATION */}
          <div
            style={{
              padding: '20px 12px 8px 12px',
              fontSize: '0.6875rem',
              fontWeight: 800,
              color: textSecondary,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
            }}
          >
            {language === 'hi' ? 'समीक्षा एवं सत्यापन' : 'Trust & Reputation'}
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {profileSidebarItems.map((item) => renderSidebarButton(item, false))}
          </nav>

          {/* Live Specialist Availability Card */}
          <div
            style={{
              marginTop: 18,
              padding: '14px 16px',
              borderRadius: 14,
              backgroundColor: subtleBg,
              border: `1px solid ${borderColor}`,
              fontSize: '0.75rem',
            }}
          >
            <div style={{ fontWeight: 800, color: textPrimary, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="sh-pulse-dot" style={{ backgroundColor: isOnline ? '#10B981' : '#94A3B8' }} />
              <span>Status: {isOnline ? (language === 'hi' ? 'सक्रिय (Online)' : 'Online & Available') : (language === 'hi' ? 'ऑफ़लाइन (Offline)' : 'Offline / On Break')}</span>
            </div>
            <div style={{ color: textSecondary, lineHeight: 1.45, fontSize: '0.7rem' }}>
              Verified Specialist Partner<br />
              Direct Booking Dispatch Enabled
            </div>
          </div>
        </div>

        {/* Bottom Actions: Logout */}
        <div style={{ paddingTop: 16, borderTop: `1px solid ${borderColor}` }}>
          <button
            type="button"
            onClick={handleLogout}
            className="sh-sidebar-nav-btn"
            style={{ color: textSecondary, display: 'flex', alignItems: 'center', gap: 12, width: '100%', padding: '10px 12px', cursor: 'pointer' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#E11D48';
              e.currentTarget.style.backgroundColor = isDark ? 'rgba(225,29,72,0.15)' : '#FFF1F2';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = textSecondary;
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            <LogOut size={18} />
            <span>{language === 'hi' ? 'लॉग आउट' : 'Logout'}</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default ProviderSidebar;

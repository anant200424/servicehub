import React from 'react';
import {
  Menu,
  Briefcase,
  DollarSign,
  Calendar,
  Layers,
  Store,
  Star,
  UserCheck,
  Settings,
  ChevronDown,
  User,
  ShieldCheck,
  LogOut,
  Sparkles,
  Zap,
  Globe,
  Sun,
  Moon,
  CheckCircle2,
  Wrench,
  Clock,
  ArrowLeft,
} from 'lucide-react';
import { useThemeLanguage } from '../../../context/ThemeLanguageContext.js';
import { useToast } from '../../common/ToastContext.js';

export interface ProviderHeaderProps {
  isDark: boolean;
  language: string;
  activeTab: string;
  setActiveTab: (tab: any) => void;
  isSidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
  isOnline: boolean;
  handleToggleOnline: () => void;
  isUpdating: boolean;
  user: any;
  logout: () => void;
  setIsMobileDrawerOpen: (open: boolean) => void;
  setIsProviderProfileModalOpen: (open: boolean) => void;
  netProviderEarnings: number;
  inProgressBookings: any[] | number;
  bookingsCount: number;
  bookings?: any[];
}

export const ProviderHeader: React.FC<ProviderHeaderProps> = ({
  isDark,
  language,
  activeTab,
  setActiveTab,
  isSidebarCollapsed = false,
  onToggleSidebar,
  isOnline,
  handleToggleOnline,
  isUpdating,
  user,
  logout,
  setIsMobileDrawerOpen,
  setIsProviderProfileModalOpen,
  netProviderEarnings,
  inProgressBookings,
  bookingsCount,
  bookings = [],
}) => {
  const { toggleLanguage, toggleTheme } = useThemeLanguage();
  const { showToast } = useToast();
  const cardBg = isDark ? '#0F172A' : '#FFFFFF';
  const subtleBg = isDark ? '#060B13' : '#F8FAFC';
  const borderColor = isDark ? '#1E293B' : '#E2E8F0';
  const textPrimary = isDark ? '#F1F5F9' : '#0F172A';
  const textSecondary = isDark ? '#94A3B8' : '#64748B';

  const handleLogout = () => logout();
  const handleToggleAvailability = () => handleToggleOnline();
  const setIsOnline = (_v: any) => {};

  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = React.useState(false);

  const navItems = [
    { id: 'JOBS', label: language === 'hi' ? 'कार्य व ऑर्डर' : 'Jobs & Orders', icon: Briefcase, badge: bookingsCount > 0 ? bookingsCount : null },
    { id: 'EARNINGS', label: language === 'hi' ? 'कमाई और भुगतान' : 'Earnings & Payouts', icon: DollarSign },
    { id: 'CALENDAR', label: language === 'hi' ? 'उपलब्धता कैलेंडर' : 'Availability Calendar', icon: Calendar },
    { id: 'SERVICES', label: language === 'hi' ? 'कौशल और दरें' : 'Skills & Rates', icon: Layers },
    { id: 'SHOWCASE', label: language === 'hi' ? 'दुकान और स्टूडियो' : 'Shop & Studio', icon: Store },
    { id: 'REVIEWS', label: language === 'hi' ? 'ग्राहक समीक्षाएं' : 'Client Reviews', icon: Star },
    { id: 'PROFILE', label: language === 'hi' ? 'केवाईसी और सत्यापन' : 'KYC & Verification', icon: UserCheck },
    { id: 'SETTINGS', label: language === 'hi' ? 'सेटिंग्स और सुरक्षा' : 'Settings & Security', icon: Settings },
  ];

  const getTimeGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 4 && hour < 12) {
      return language === 'hi' ? 'शुभ प्रभात' : 'Good morning';
    } else if (hour >= 12 && hour < 17) {
      return language === 'hi' ? 'शुभ दोपहर' : 'Good afternoon';
    } else if (hour >= 17 && hour < 22) {
      return language === 'hi' ? 'शुभ संध्या' : 'Good evening';
    } else {
      return language === 'hi' ? 'शुभ रात्रि' : 'Good evening';
    }
  };

  const providerFirstName = user?.firstName || (user?.name ? user.name.split(' ')[0] : 'Partner');

  const nextAppointmentBooking = React.useMemo(() => {
    if (!bookings || !Array.isArray(bookings)) return null;
    return bookings.find((b: any) => ['ASSIGNED', 'ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS', 'PENDING'].includes(b.status));
  }, [bookings]);

  const getOperationalSubtitle = () => {
    if (activeTab === 'JOBS') {
      if (nextAppointmentBooking) {
        const slot = nextAppointmentBooking.scheduledTimeSlot || nextAppointmentBooking.timeSlot || '10:30 AM';
        return language === 'hi'
          ? `अगली नियुक्ति: ${slot} • आज ${bookingsCount} कार्य निर्धारित हैं`
          : `Next appointment at ${slot} • ${bookingsCount} job${bookingsCount === 1 ? '' : 's'} scheduled today`;
      }
      return language === 'hi'
        ? `आज आपके पास ${bookingsCount} कार्य निर्धारित हैं`
        : `You have ${bookingsCount} job${bookingsCount === 1 ? '' : 's'} scheduled today`;
    }
    if (activeTab === 'EARNINGS') {
      return language === 'hi' ? 'वित्तीय विवरण, कमीशन कटौती और पेआउट।' : 'Financial statement, commission deduction, and payouts.';
    }
    if (activeTab === 'CALENDAR') {
      return language === 'hi' ? 'साप्ताहिक कार्य समय और स्लॉट उपलब्धता।' : 'Weekly working hours and slot availability.';
    }
    if (activeTab === 'SERVICES') {
      return language === 'hi' ? 'सेवा सूची, मूल्य निर्धारण और सक्रिय स्थिति।' : 'Service offerings, pricing, and active statuses.';
    }
    if (activeTab === 'SHOWCASE') {
      return language === 'hi' ? 'दुकान व स्टूडियो शोकेस, फोटो और सुविधाएं।' : 'Shop & studio photos, address, starting rates, and amenities.';
    }
    if (activeTab === 'REVIEWS') {
      return language === 'hi' ? 'ग्राहक समीक्षाएं और प्रदर्शन रेटिंग।' : 'Client testimonials and performance ratings.';
    }
    return language === 'hi' ? 'विशेषज्ञ प्रोफ़ाइल और सरकारी केवाईसी सत्यापन।' : 'Specialist profile and government KYC verification.';
  };

  return (
        <header
          className="sh-dashboard-header"
          style={{
            backgroundColor: cardBg,
            borderBottom: `1px solid ${borderColor}`,
          }}
        >
          {/* Left Greeting & Back to Jobs button */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
            <button
              type="button"
              id="provider-header-hamburger-btn"
              className="sh-dashboard-hamburger"
              onClick={() => {
                if (window.innerWidth < 1024) {
                  setIsMobileDrawerOpen(true);
                } else if (onToggleSidebar) {
                  onToggleSidebar();
                } else {
                  setIsMobileDrawerOpen(true);
                }
              }}
              aria-label="Toggle navigation sidebar"
              title="Toggle sidebar"
              style={{ color: textPrimary }}
            >
              <Menu size={20} />
            </button>

            {activeTab !== 'JOBS' && (
              <button
                type="button"
                onClick={() => setActiveTab('JOBS')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '7px 12px',
                  borderRadius: 10,
                  border: `1px solid ${borderColor}`,
                  backgroundColor: subtleBg,
                  color: textPrimary,
                  fontWeight: 700,
                  fontSize: '0.8125rem',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  flexShrink: 0,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = isDark ? 'rgba(225, 29, 72, 0.2)' : '#FFF1F2';
                  e.currentTarget.style.color = '#E11D48';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = subtleBg;
                  e.currentTarget.style.color = textPrimary;
                }}
              >
                <ArrowLeft size={15} />
                <span>{language === 'hi' ? 'कार्य सूची' : 'Back to Jobs'}</span>
              </button>
            )}

            <div>
              <h1
                style={{
                  fontSize: 'clamp(0.92rem, 2vw, 1.15rem)',
                  fontWeight: 800,
                  color: textPrimary,
                  margin: 0,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  lineHeight: 1.25,
                }}
              >
                <span className="sh-provider-title-desktop">
                  {getTimeGreeting()}, {providerFirstName}
                </span>
                <span className="sh-provider-title-mobile">
                  {navItems.find((n) => n.id === activeTab)?.label || 'Jobs'}
                </span>
              </h1>
              <p
                className="sh-provider-header-subtitle"
                style={{
                  fontSize: '0.76rem',
                  color: textSecondary,
                  margin: '2px 0 0 0',
                  lineHeight: 1.3,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: 'min(520px, 50vw)',
                }}
              >
                {getOperationalSubtitle()}
              </p>
            </div>
          </div>

          {/* Right Controls: Availability Toggle, Theme/Language, Clickable Profile Avatar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {/* Live Availability Switch (Section 9 Enterprise Go-Online) */}
            <button
              type="button"
              disabled={isUpdating}
              onClick={handleToggleAvailability}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 14px',
                borderRadius: 20,
                border: '1px solid',
                borderColor: isOnline ? (isDark ? 'rgba(16,185,129,0.3)' : '#A7F3D0') : borderColor,
                backgroundColor: isOnline ? (isDark ? 'rgba(16,185,129,0.15)' : '#ECFDF5') : subtleBg,
                color: isOnline ? '#10B981' : textSecondary,
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: isOnline ? '#10B981' : '#94A3B8',
                  boxShadow: isOnline ? '0 0 8px #10B981' : 'none',
                }}
              />
              <span className="sh-provider-online-text">{isOnline ? (language === 'hi' ? 'ऑनलाइन' : 'Online for Dispatch') : (language === 'hi' ? 'ऑफ़लाइन' : 'Offline')}</span>
            </button>

            {/* Language & Theme Controls */}
            <div
              className="sh-provider-quick-lang-theme"
              style={{
                display: 'flex',
                alignItems: 'center',
                backgroundColor: subtleBg,
                border: `1px solid ${borderColor}`,
                borderRadius: 20,
                padding: '2px 4px',
              }}
            >
              <button
                type="button"
                onClick={toggleLanguage}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '5px 8px',
                  cursor: 'pointer',
                  borderRadius: 16,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: isDark ? '#38BDF8' : '#0284C7',
                }}
                title="Switch Language (हिन्दी / English)"
              >
                <Globe size={13} />
                <span>{language.toUpperCase()}</span>
              </button>
              <button
                type="button"
                id="provider-theme-toggle-btn"
                onClick={toggleTheme}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '5px 8px',
                  cursor: 'pointer',
                  borderRadius: 16,
                  color: textSecondary,
                }}
                title="Toggle Theme"
              >
                {isDark ? <Sun size={13} color="#F59E0B" /> : <Moon size={13} color="#6366F1" />}
              </button>
            </div>

            {/* Specialist Profile Pill with Interactive Dropdown Menu */}
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '4px 12px 4px 6px',
                  borderRadius: 30,
                  backgroundColor: isProfileDropdownOpen
                    ? (isDark ? '#1E293B' : '#EEF2F6')
                    : subtleBg,
                  border: `1px solid ${isProfileDropdownOpen ? '#E11D48' : borderColor}`,
                  cursor: 'pointer',
                  outline: 'none',
                  transition: 'all 0.2s ease',
                  boxShadow: isProfileDropdownOpen ? '0 0 0 3px rgba(225, 29, 72, 0.2)' : 'none',
                }}
                aria-expanded={isProfileDropdownOpen}
                aria-label="Provider profile menu"
              >
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #E11D48 0%, #BE123C 100%)',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: '0.9rem',
                    boxShadow: '0 2px 8px rgba(225, 29, 72, 0.35)',
                  }}
                >
                  {user?.firstName ? user.firstName.charAt(0).toUpperCase() : 'A'}
                </div>
                <div className="sh-provider-profile-name" style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <span style={{ fontSize: '0.8125rem', fontWeight: 800, color: textPrimary, lineHeight: 1.2 }}>
                      {user?.firstName || 'Anant'} {user?.lastName || 'Kumar'}
                    </span>
                    <CheckCircle2 size={13} color="#10B981" />
                  </div>
                  <span style={{ fontSize: '0.6875rem', color: textSecondary }}>Master Barber</span>
                </div>
                <ChevronDown
                  size={14}
                  color={textSecondary}
                  style={{
                    transform: isProfileDropdownOpen ? 'rotate(180deg)' : 'none',
                    transition: 'transform 0.2s ease',
                  }}
                />
              </button>

              {/* Profile Dropdown Popover */}
              {isProfileDropdownOpen && (
                <>
                  <div
                    style={{ position: 'fixed', inset: 0, zIndex: 998 }}
                    onClick={() => setIsProfileDropdownOpen(false)}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: 'calc(100% + 8px)',
                      width: 290,
                      backgroundColor: cardBg,
                      borderRadius: 18,
                      border: `1px solid ${borderColor}`,
                      boxShadow: isDark
                        ? '0 12px 32px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.06)'
                        : '0 12px 32px rgba(0,0,0,0.12), 0 0 0 1px rgba(0,0,0,0.04)',
                      padding: 16,
                      zIndex: 999,
                      animation: 'fadeIn 0.15s ease-out',
                    }}
                  >
                    {/* Specialist Profile Details Header */}
                    <div
                      style={{
                        paddingBottom: 14,
                        marginBottom: 12,
                        borderBottom: `1px solid ${borderColor}`,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                      }}
                    >
                      <div
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #E11D48 0%, #BE123C 100%)',
                          color: '#FFFFFF',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 800,
                          fontSize: '1.1rem',
                          flexShrink: 0,
                          boxShadow: '0 4px 12px rgba(225, 29, 72, 0.3)',
                        }}
                      >
                        {user?.firstName ? user.firstName.charAt(0).toUpperCase() : 'A'}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                          <span style={{ fontSize: '0.9rem', fontWeight: 800, color: textPrimary }}>
                            {user?.firstName || 'Anant'} {user?.lastName || 'Kumar'}
                          </span>
                          <span
                            style={{
                              backgroundColor: isDark ? 'rgba(16,185,129,0.2)' : '#DCFCE7',
                              color: '#10B981',
                              fontSize: '0.625rem',
                              fontWeight: 800,
                              padding: '1px 6px',
                              borderRadius: 6,
                            }}
                          >
                            KYC VERIFIED
                          </span>
                        </div>
                        <div style={{ fontSize: '0.72rem', color: textSecondary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {user?.email || 'anant.barber@servicehub.com'}
                        </div>
                      </div>
                    </div>

                    {/* Quick Online / Offline Switch */}
                    <div
                      style={{
                        padding: '10px 12px',
                        borderRadius: 12,
                        backgroundColor: subtleBg,
                        border: `1px solid ${borderColor}`,
                        marginBottom: 12,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            backgroundColor: isOnline ? '#10B981' : '#94A3B8',
                            boxShadow: isOnline ? '0 0 8px #10B981' : 'none',
                          }}
                        />
                        <span style={{ fontSize: '0.78rem', fontWeight: 700, color: textPrimary }}>
                          {isOnline ? (language === 'hi' ? 'सक्रिय (Online)' : 'Online for Dispatch') : (language === 'hi' ? 'ऑफ़लाइन (Offline)' : 'Offline')}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setIsOnline(!isOnline);
                          showToast(
                            !isOnline
                              ? (language === 'hi' ? 'आप बुकिंग हेतु ऑनलाइन हैं!' : 'You are now ONLINE for bookings')
                              : (language === 'hi' ? 'आप ऑफ़लाइन हैं' : 'You are now OFFLINE'),
                            !isOnline ? 'success' : 'info'
                          );
                        }}
                        style={{
                          padding: '4px 10px',
                          borderRadius: 8,
                          border: 'none',
                          backgroundColor: isOnline ? '#E11D48' : '#10B981',
                          color: '#FFFFFF',
                          fontSize: '0.6875rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {isOnline ? (language === 'hi' ? 'रोकें' : 'Pause') : (language === 'hi' ? 'चालू करें' : 'Go Online')}
                      </button>
                    </div>

                    {/* Navigation Links */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('SHOWCASE');
                          setIsProfileDropdownOpen(false);
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          padding: '8px 10px',
                          borderRadius: 10,
                          border: 'none',
                          backgroundColor: 'transparent',
                          color: textPrimary,
                          fontSize: '0.8125rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.15s ease',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = subtleBg;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                      >
                        <Store size={15} color="#8B5CF6" />
                        <span>{language === 'hi' ? 'दुकान व स्टूडियो शोकेस' : 'Shop & Studio Showcase'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('SERVICES');
                          setIsProfileDropdownOpen(false);
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          padding: '8px 10px',
                          borderRadius: 10,
                          border: 'none',
                          backgroundColor: 'transparent',
                          color: textPrimary,
                          fontSize: '0.8125rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.15s ease',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = subtleBg;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                      >
                        <Wrench size={15} color="#E11D48" />
                        <span>{language === 'hi' ? 'मेरी सेवाएं व दरें' : 'My Services & Rates'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('PROFILE');
                          setIsProfileDropdownOpen(false);
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          padding: '8px 10px',
                          borderRadius: 10,
                          border: 'none',
                          backgroundColor: 'transparent',
                          color: textPrimary,
                          fontSize: '0.8125rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.15s ease',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = subtleBg;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                      >
                        <ShieldCheck size={15} color="#06B6D4" />
                        <span>{language === 'hi' ? 'प्रोफ़ाइल व केवाईसी' : 'Specialist Profile & KYC'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('CALENDAR');
                          setIsProfileDropdownOpen(false);
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          padding: '8px 10px',
                          borderRadius: 10,
                          border: 'none',
                          backgroundColor: 'transparent',
                          color: textPrimary,
                          fontSize: '0.8125rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.15s ease',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = subtleBg;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                      >
                        <Clock size={15} color="#F59E0B" />
                        <span>{language === 'hi' ? 'उपलब्धता एवं समय' : 'Availability & Slots'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('EARNINGS');
                          setIsProfileDropdownOpen(false);
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          padding: '8px 10px',
                          borderRadius: 10,
                          border: 'none',
                          backgroundColor: 'transparent',
                          color: textPrimary,
                          fontSize: '0.8125rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.15s ease',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = subtleBg;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                      >
                        <DollarSign size={15} color="#10B981" />
                        <span>{language === 'hi' ? 'कमाई और भुगतान' : 'Earnings & Payouts'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('SETTINGS');
                          setIsProfileDropdownOpen(false);
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          padding: '8px 10px',
                          borderRadius: 10,
                          border: 'none',
                          backgroundColor: 'transparent',
                          color: textPrimary,
                          fontSize: '0.8125rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.15s ease',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = subtleBg;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                      >
                        <Settings size={15} color="#E11D48" />
                        <span>{language === 'hi' ? 'सेटिंग्स व प्राथमिकताएं' : 'Specialist Settings'}</span>
                      </button>
                    </div>

                    {/* Divider & Logout */}
                    <div style={{ marginTop: 10, paddingTop: 10, borderTop: `1px solid ${borderColor}` }}>
                      <button
                        type="button"
                        onClick={() => {
                          setIsProfileDropdownOpen(false);
                          handleLogout();
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          width: '100%',
                          padding: '8px 10px',
                          borderRadius: 10,
                          border: 'none',
                          backgroundColor: 'transparent',
                          color: '#E11D48',
                          fontSize: '0.8125rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.15s ease',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = isDark ? 'rgba(225,29,72,0.15)' : '#FFF1F2';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                      >
                        <LogOut size={15} color="#E11D48" />
                        <span>{language === 'hi' ? 'लॉग आउट (Sign Out)' : 'Sign Out'}</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

  );
};

export default ProviderHeader;

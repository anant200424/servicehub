import React, { useState } from 'react';
import {
  Camera,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  Award,
  Wallet,
  MapPin,
  Lock,
  Edit3,
  Globe,
  Smartphone,
  User,
  Star,
  Clock,
  Sparkles,
  Share2,
  Sliders,
  Check,
  KeyRound,
  Shield,
  Layers,
  HelpCircle,
  Zap,
} from 'lucide-react';
import { CustomerProfileInfoCard } from '../profile/CustomerProfileInfoCard';
import { CustomerSavedAddressesCard } from '../profile/CustomerSavedAddressesCard';

export interface CustomerProfileTabProps {
  language: 'en' | 'hi';
  isDark: boolean;
  textPrimary: string;
  textSecondary: string;
  cardBg: string;
  subtleBg: string;
  borderColor: string;
  savedAddresses: any[];
  setSavedAddresses: React.Dispatch<React.SetStateAction<any[]>>;
  setIsProfileModalOpen: (open: boolean) => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  user?: any;
  walletBalance?: number;
  onNavigateTab?: (tab: any) => void;
}

type ProfileSubTab = 'ABOUT' | 'ADDRESSES' | 'SECURITY' | 'WALLET' | 'PREFERENCES';

export const CustomerProfileTab: React.FC<CustomerProfileTabProps> = ({
  language,
  isDark,
  textPrimary,
  textSecondary,
  cardBg,
  subtleBg,
  borderColor,
  savedAddresses,
  setSavedAddresses,
  setIsProfileModalOpen,
  showToast,
  user,
  walletBalance = 2450,
  onNavigateTab,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<ProfileSubTab>('ABOUT');
  const [bioText, setBioText] = useState(
    'Passionate homeowner in Indiranagar, Bengaluru. Valuing punctual, certified technicians for deep cleaning, AC maintenance, and electrical works.'
  );
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [tempBio, setTempBio] = useState(bioText);

  // Quick recharge state for wallet tab
  const [rechargeAmt, setRechargeAmt] = useState('1000');

  const displayName = `${user?.firstName || 'Alex'} ${user?.lastName || 'Johnson'}`.trim();
  const displayEmail = user?.email || 'alex@servicehub.com';
  const displayPhone = user?.phone || '+91 98765 43212';
  const initials = `${(user?.firstName || 'Alex')[0]}${(user?.lastName || 'Johnson')[0]}`.toUpperCase();

  const handleSaveBio = () => {
    setBioText(tempBio.trim());
    setIsEditingBio(false);
    showToast(language === 'hi' ? 'बायो सफलतापूर्वक अपडेट किया गया!' : 'Bio updated successfully!', 'success');
  };

  const handleShareProfile = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast(language === 'hi' ? 'प्रोफ़ाइल लिंक कॉपी हो गया!' : 'Profile link copied to clipboard!', 'info');
    } else {
      showToast('Profile link copied!', 'info');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, width: '100%' }}>
      {/* 1. Breadcrumbs */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', color: textSecondary }}>
        <span>{language === 'hi' ? 'खाता एवं सुरक्षा' : 'Your Account'}</span>
        <ChevronRight size={13} />
        <span style={{ fontWeight: 700, color: textPrimary }}>
          {language === 'hi' ? 'सार्वजनिक प्रोफ़ाइल एवं सेटिंग्स' : 'Customer Profile & Settings'}
        </span>
      </div>

      {/* 2. Facebook-Style Hero & Cover Banner Container */}
      <div
        style={{
          backgroundColor: cardBg,
          borderRadius: 20,
          border: `1px solid ${borderColor}`,
          overflow: 'hidden',
          boxShadow: isDark ? '0 8px 30px rgba(0,0,0,0.45)' : '0 4px 18px rgba(0,0,0,0.04)',
        }}
      >
        {/* Cover Photo Header */}
        <div
          style={{
            position: 'relative',
            height: 215,
            backgroundImage: 'url("https://res.cloudinary.com/cevbjkcc/image/upload/f_auto,q_auto,w_1600/v1798301813/servicehub/catalog/photo-1600585154340-be6161a56a0c.jpg")',
            backgroundSize: 'cover',
            backgroundPosition: 'center 40%',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            padding: '16px 20px',
          }}
        >
          {/* Subtle Contrast Gradient Overlay */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(15,23,42,0.4) 0%, rgba(15,23,42,0.1) 40%, rgba(15,23,42,0.85) 100%)',
              pointerEvents: 'none',
            }}
          />

          {/* Top Left: Verified Resident Badge */}
          <div
            style={{
              position: 'relative',
              zIndex: 2,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '5px 12px',
              borderRadius: 20,
              backgroundColor: 'rgba(15, 23, 42, 0.75)',
              backdropFilter: 'blur(8px)',
              color: '#34D399',
              border: '1px solid rgba(52, 211, 153, 0.3)',
              fontSize: '0.72rem',
              fontWeight: 800,
              letterSpacing: '0.02em',
            }}
          >
            <ShieldCheck size={13} />
            <span>{language === 'hi' ? 'सत्यापित निवासी प्रोफ़ाइल' : 'Verified Resident • Indiranagar Hub'}</span>
          </div>

          {/* Top Right: Edit Cover Photo Button */}
          <button
            type="button"
            onClick={() => showToast(language === 'hi' ? 'कवर फ़ोटो अपलोड विंडो खुली' : 'Cover photo upload dialog opened', 'info')}
            style={{
              position: 'relative',
              zIndex: 2,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 14px',
              borderRadius: 8,
              backgroundColor: 'rgba(15, 23, 42, 0.75)',
              backdropFilter: 'blur(8px)',
              color: '#FFFFFF',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              fontSize: '0.72rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'background-color 0.15s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(15, 23, 42, 0.95)')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'rgba(15, 23, 42, 0.75)')}
          >
            <Camera size={13} />
            <span>{language === 'hi' ? 'कवर फ़ोटो बदलें' : 'Edit Cover Photo'}</span>
          </button>
        </div>

        {/* Profile Main Information & Account Metrics Strip */}
        <div style={{ padding: '0 28px 20px 28px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 20,
              paddingTop: 14,
              marginBottom: 16,
            }}
          >
            {/* Left: Avatar overlapping cover + User Identity */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
              {/* Profile Avatar with negative top margin so ONLY avatar extends over cover photo */}
              <div style={{ position: 'relative', marginTop: -62, zIndex: 4, flexShrink: 0 }}>
                <div
                  style={{
                    width: 106,
                    height: 106,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #E91E63 0%, #BE185D 100%)',
                    color: '#FFFFFF',
                    fontWeight: 900,
                    fontSize: '2.3rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 6px 22px rgba(233, 30, 99, 0.45)',
                    border: isDark ? '4px solid #0F172A' : '4px solid #FFFFFF',
                  }}
                >
                  {initials}
                </div>

                {/* Online Indicator */}
                <span
                  title="Online & Active Now"
                  style={{
                    position: 'absolute',
                    bottom: 4,
                    right: 4,
                    width: 18,
                    height: 18,
                    borderRadius: '50%',
                    backgroundColor: '#10B981',
                    border: isDark ? '3px solid #0F172A' : '3px solid #FFFFFF',
                  }}
                />

                {/* Edit Photo Icon Button */}
                <button
                  type="button"
                  title="Change profile photo"
                  onClick={() => setIsProfileModalOpen(true)}
                  style={{
                    position: 'absolute',
                    bottom: 2,
                    left: 2,
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                    border: `1.5px solid ${borderColor}`,
                    color: textPrimary,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                  }}
                >
                  <Camera size={13} />
                </button>
              </div>

              {/* Name & Identity */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <h1 style={{ fontSize: '1.5rem', fontWeight: 900, color: textPrimary, margin: 0, letterSpacing: '-0.02em' }}>
                    {displayName}
                  </h1>
                  <span
                    title="Verified ServiceHub Member"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 20,
                      height: 20,
                      borderRadius: '50%',
                      backgroundColor: '#3B82F6',
                      color: '#FFFFFF',
                    }}
                  >
                    <Check size={13} strokeWidth={3} />
                  </span>

                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '2px 9px',
                      borderRadius: 6,
                      backgroundColor: '#FEF3C7',
                      color: '#B45309',
                      border: '1px solid #FDE68A',
                      fontSize: '0.72rem',
                      fontWeight: 800,
                    }}
                  >
                    <Award size={12} />
                    <span>GOLD MEMBER</span>
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', fontSize: '0.8rem', color: textSecondary, marginBottom: 8 }}>
                  <span>{displayEmail}</span>
                  <span>•</span>
                  <span>{displayPhone}</span>
                  <span>•</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <MapPin size={12} color="#EF4444" />
                    <span>Indiranagar, Bengaluru</span>
                  </span>
                </div>

                {/* Verified Badges Strip */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '3px 9px',
                      borderRadius: 6,
                      backgroundColor: isDark ? 'rgba(16,185,129,0.15)' : '#DCFCE7',
                      color: '#15803D',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                    }}
                  >
                    <CheckCircle2 size={12} />
                    <span>Email Verified</span>
                  </span>

                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '3px 9px',
                      borderRadius: 6,
                      backgroundColor: isDark ? 'rgba(59,130,246,0.15)' : '#EFF6FF',
                      color: '#1D4ED8',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                    }}
                  >
                    <CheckCircle2 size={12} />
                    <span>Phone OTP Secured</span>
                  </span>

                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '3px 9px',
                      borderRadius: 6,
                      backgroundColor: isDark ? 'rgba(233,30,99,0.12)' : '#FFF0F5',
                      color: '#BE185D',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                    }}
                  >
                    <ShieldCheck size={12} />
                    <span>KYC Tier 1</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Rich Account Stats & Action Suite (Fills Entire Right Side) */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap', paddingBottom: 6 }}>
              {/* Account Quick Metrics Card */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  gap: 12,
                  padding: '10px 16px',
                  borderRadius: 14,
                  backgroundColor: subtleBg,
                  border: `1px solid ${borderColor}`,
                }}
              >
                <div style={{ textAlign: 'center', padding: '0 6px' }}>
                  <span style={{ fontSize: '0.625rem', color: textSecondary, textTransform: 'uppercase', display: 'block', fontWeight: 700 }}>
                    Escrow Wallet
                  </span>
                  <span style={{ fontSize: '1rem', fontWeight: 900, color: '#10B981' }}>
                    ₹{walletBalance.toLocaleString('en-IN')}
                  </span>
                </div>

                <div style={{ textAlign: 'center', padding: '0 6px', borderLeft: `1px solid ${borderColor}` }}>
                  <span style={{ fontSize: '0.625rem', color: textSecondary, textTransform: 'uppercase', display: 'block', fontWeight: 700 }}>
                    Addresses
                  </span>
                  <span style={{ fontSize: '1rem', fontWeight: 900, color: textPrimary }}>
                    {savedAddresses.length}
                  </span>
                </div>

                <div style={{ textAlign: 'center', padding: '0 6px', borderLeft: `1px solid ${borderColor}` }}>
                  <span style={{ fontSize: '0.625rem', color: textSecondary, textTransform: 'uppercase', display: 'block', fontWeight: 700 }}>
                    Bookings
                  </span>
                  <span style={{ fontSize: '1rem', fontWeight: 900, color: '#E11D48' }}>
                    12
                  </span>
                </div>

                <div style={{ textAlign: 'center', padding: '0 6px', borderLeft: `1px solid ${borderColor}` }}>
                  <span style={{ fontSize: '0.625rem', color: textSecondary, textTransform: 'uppercase', display: 'block', fontWeight: 700 }}>
                    Security Score
                  </span>
                  <span style={{ fontSize: '1rem', fontWeight: 900, color: '#3B82F6' }}>
                    98/100
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <button
                  type="button"
                  onClick={() => setIsProfileModalOpen(true)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    padding: '9px 18px',
                    borderRadius: 10,
                    backgroundColor: '#E91E63',
                    color: '#FFFFFF',
                    border: 'none',
                    fontWeight: 700,
                    fontSize: '0.8125rem',
                    cursor: 'pointer',
                    boxShadow: '0 2px 8px rgba(233,30,99,0.25)',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#D81B60')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#E91E63')}
                >
                  <Edit3 size={15} />
                  <span>{language === 'hi' ? 'फ़ोटो व प्रोफ़ाइल संपादित करें' : 'Edit Profile & Photos'}</span>
                </button>

                <div style={{ display: 'flex', gap: 6 }}>
                  {onNavigateTab && (
                    <button
                      type="button"
                      onClick={() => onNavigateTab('security')}
                      style={{
                        flex: 1,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                        padding: '7px 12px',
                        borderRadius: 9,
                        backgroundColor: 'transparent',
                        color: textPrimary,
                        border: `1px solid ${borderColor}`,
                        fontWeight: 600,
                        fontSize: '0.75rem',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <Lock size={12} />
                      <span>{language === 'hi' ? 'सुरक्षा सेटिंग्स' : 'Security & Login'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    title="Share Profile Card"
                    onClick={handleShareProfile}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '7px 10px',
                      borderRadius: 9,
                      backgroundColor: subtleBg,
                      color: textSecondary,
                      border: `1px solid ${borderColor}`,
                      cursor: 'pointer',
                    }}
                  >
                    <Share2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Facebook-Style Profile Navigation Tab Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              borderTop: `1px solid ${borderColor}`,
              paddingTop: 14,
              overflowX: 'auto',
            }}
          >
            {[
              { id: 'ABOUT' as ProfileSubTab, label: language === 'hi' ? 'बायो व विवरण' : 'Overview & About', icon: <User size={14} /> },
              { id: 'ADDRESSES' as ProfileSubTab, label: `${language === 'hi' ? 'वितरण पते' : 'Address Book'} (${savedAddresses.length})`, icon: <MapPin size={14} /> },
              { id: 'SECURITY' as ProfileSubTab, label: language === 'hi' ? 'सुरक्षा व पासकी' : 'Security & Credentials', icon: <ShieldCheck size={14} /> },
              { id: 'WALLET' as ProfileSubTab, label: `${language === 'hi' ? 'एस्क्रो वॉलेट' : 'Wallet & Escrow'} (₹${walletBalance.toLocaleString('en-IN')})`, icon: <Wallet size={14} /> },
              { id: 'PREFERENCES' as ProfileSubTab, label: language === 'hi' ? 'डोरस्टेप प्राथमिकताएं' : 'Doorstep Preferences', icon: <Sliders size={14} /> },
            ].map((tab) => {
              const active = activeSubTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveSubTab(tab.id)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '8px 16px',
                    borderRadius: 10,
                    border: active ? '1px solid #E91E63' : `1px solid transparent`,
                    backgroundColor: active ? (isDark ? 'rgba(233,30,99,0.15)' : '#FDF2F8') : 'transparent',
                    color: active ? '#E91E63' : textSecondary,
                    fontWeight: active ? 800 : 600,
                    fontSize: '0.8125rem',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Facebook-Style Two-Column Feed Layout */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '360px minmax(0, 1fr)',
          gap: 20,
          alignItems: 'start',
          width: '100%',
        }}
        className="sh-profile-facebook-grid"
      >
        {/* LEFT COLUMN: Facebook-Style "Intro" & Trust Sidebars */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Card 1: Intro / Bio Card */}
          <div
            style={{
              backgroundColor: cardBg,
              borderRadius: 16,
              border: `1px solid ${borderColor}`,
              padding: '20px',
              boxShadow: isDark ? '0 2px 10px rgba(0,0,0,0.25)' : '0 1px 4px rgba(0,0,0,0.02)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 800, color: textPrimary, margin: 0 }}>
                {language === 'hi' ? 'परिचय एवं बायो' : 'Intro & About'}
              </h3>
              {!isEditingBio && (
                <button
                  type="button"
                  onClick={() => {
                    setTempBio(bioText);
                    setIsEditingBio(true);
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '4px 8px',
                    borderRadius: 6,
                    border: 'none',
                    backgroundColor: subtleBg,
                    color: textSecondary,
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <Edit3 size={11} />
                  <span>{language === 'hi' ? 'संपादित करें' : 'Edit Bio'}</span>
                </button>
              )}
            </div>

            {isEditingBio ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 14 }}>
                <textarea
                  value={tempBio}
                  onChange={(e) => setTempBio(e.target.value)}
                  rows={3}
                  maxLength={180}
                  style={{
                    width: '100%',
                    padding: '8px 10px',
                    borderRadius: 8,
                    border: `1px solid ${borderColor}`,
                    backgroundColor: subtleBg,
                    color: textPrimary,
                    fontSize: '0.8rem',
                    fontFamily: 'inherit',
                    resize: 'none',
                    boxSizing: 'border-box',
                  }}
                />
                <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    onClick={() => setIsEditingBio(false)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 6,
                      border: `1px solid ${borderColor}`,
                      backgroundColor: 'transparent',
                      color: textSecondary,
                      fontSize: '0.72rem',
                      cursor: 'pointer',
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveBio}
                    style={{
                      padding: '4px 12px',
                      borderRadius: 6,
                      border: 'none',
                      backgroundColor: '#E91E63',
                      color: '#FFFFFF',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <p style={{ fontSize: '0.82rem', color: textSecondary, lineHeight: 1.5, margin: '0 0 14px 0' }}>
                {bioText}
              </p>
            )}

            {/* Quick Profile Factoids */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.8rem', color: textSecondary }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <MapPin size={15} color="#EF4444" />
                <span>Lives in <strong style={{ color: textPrimary }}>Indiranagar, Bengaluru</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Layers size={15} color="#3B82F6" />
                <span>Residence: <strong style={{ color: textPrimary }}>2BHK Gated Community</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Clock size={15} color="#10B981" />
                <span>Member since <strong style={{ color: textPrimary }}>September 2026</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Globe size={15} color="#8B5CF6" />
                <span>Languages: <strong style={{ color: textPrimary }}>English, हिन्दी</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Smartphone size={15} color="#F59E0B" />
                <span>Phone privacy: <strong style={{ color: '#10B981' }}>Masked during transit</strong></span>
              </div>
            </div>
          </div>

          {/* Card 2: Identity & Trust Shield */}
          <div
            style={{
              backgroundColor: cardBg,
              borderRadius: 16,
              border: `1px solid ${borderColor}`,
              padding: '20px',
              boxShadow: isDark ? '0 2px 10px rgba(0,0,0,0.25)' : '0 1px 4px rgba(0,0,0,0.02)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <ShieldCheck size={18} color="#10B981" />
              <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: textPrimary, margin: 0 }}>
                {language === 'hi' ? 'सत्यापित पहचान एवं सुरक्षा' : 'Identity & Trust Score'}
              </h3>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: '50%',
                  background: 'conic-gradient(#10B981 0% 98%, #334155 98% 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 8px rgba(16,185,129,0.25)',
                }}
              >
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: '50%',
                    backgroundColor: cardBg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 900,
                    fontSize: '0.8rem',
                    color: '#10B981',
                  }}
                >
                  98%
                </div>
              </div>
              <div>
                <span style={{ fontSize: '0.8125rem', fontWeight: 800, color: textPrimary, display: 'block' }}>
                  Tier 1 Certified Customer
                </span>
                <span style={{ fontSize: '0.72rem', color: textSecondary }}>
                  All 4 government & cryptographic verification checks passed
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: textSecondary }}>
                <span>Government Aadhaar / ID</span>
                <span style={{ color: '#10B981', fontWeight: 700 }}>✓ Verified</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: textSecondary }}>
                <span>Mobile OTP Cryptography</span>
                <span style={{ color: '#10B981', fontWeight: 700 }}>✓ Verified</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: textSecondary }}>
                <span>Biometric WebAuthn Passkey</span>
                <span style={{ color: '#3B82F6', fontWeight: 700 }}>✓ Active</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: textSecondary }}>
                <span>100% Escrow Protection</span>
                <span style={{ color: '#10B981', fontWeight: 700 }}>✓ Guaranteed</span>
              </div>
            </div>
          </div>

          {/* Card 3: VIP Membership Privileges */}
          <div
            style={{
              backgroundColor: cardBg,
              borderRadius: 16,
              border: '1px solid #FDE68A',
              padding: '18px',
              background: isDark
                ? 'linear-gradient(135deg, rgba(254,243,199,0.06) 0%, rgba(217,119,6,0.06) 100%)'
                : 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <Award size={18} color="#D97706" />
              <h4 style={{ fontSize: '0.9rem', fontWeight: 800, color: '#B45309', margin: 0 }}>
                Gold VIP Privileges Active
              </h4>
            </div>
            <p style={{ fontSize: '0.74rem', color: isDark ? '#D1D5DB' : '#78350F', lineHeight: 1.4, margin: '0 0 10px 0' }}>
              Enjoy express priority dispatch, zero cancellation penalties, and exclusive 5% wallet cashback on every verified booking.
            </p>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.6875rem', fontWeight: 700, padding: '3px 8px', borderRadius: 6, backgroundColor: '#FDE68A', color: '#92400E' }}>
                ⚡ 30m Express ETA
              </span>
              <span style={{ fontSize: '0.6875rem', fontWeight: 700, padding: '3px 8px', borderRadius: 6, backgroundColor: '#FDE68A', color: '#92400E' }}>
                💰 5% Cashback
              </span>
              <span style={{ fontSize: '0.6875rem', fontWeight: 700, padding: '3px 8px', borderRadius: 6, backgroundColor: '#FDE68A', color: '#92400E' }}>
                🛡️ Zero Cancellation Fee
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Full Dynamic Workspaces depending on sub-tab */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* TAB 1: OVERVIEW & PERSONAL INFO */}
          {activeSubTab === 'ABOUT' && (
            <>
              {/* Personal Information Card */}
              <CustomerProfileInfoCard
                language={language}
                isDark={isDark}
                showToast={showToast}
                user={user}
              />

              {/* Doorstep Service Instructions & Preferences Card */}
              <div
                style={{
                  backgroundColor: cardBg,
                  borderRadius: 16,
                  border: `1px solid ${borderColor}`,
                  padding: '22px 24px',
                  boxShadow: isDark ? '0 2px 10px rgba(0,0,0,0.25)' : '0 1px 4px rgba(0,0,0,0.02)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Sliders size={18} color="#E91E63" />
                    <h3 style={{ fontSize: '1rem', fontWeight: 800, color: textPrimary, margin: 0 }}>
                      {language === 'hi' ? 'डोरस्टेप सेवा निर्देश' : 'Doorstep Service Instructions & Delivery Notes'}
                    </h3>
                  </div>
                  <span style={{ fontSize: '0.72rem', color: '#10B981', fontWeight: 700 }}>
                    ✓ Auto-Shared with Assigned Specialist
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
                  <div style={{ padding: '12px 14px', borderRadius: 10, backgroundColor: subtleBg, border: `1px solid ${borderColor}` }}>
                    <span style={{ fontSize: '0.72rem', color: textSecondary, fontWeight: 700, display: 'block', marginBottom: 4 }}>
                      🚪 Gate Security & Intercom Note
                    </span>
                    <span style={{ fontSize: '0.8125rem', color: textPrimary, fontWeight: 600 }}>
                      "Flat 402, Tower B. Please mention ServiceHub appointment at Indiranagar main security gate."
                    </span>
                  </div>

                  <div style={{ padding: '12px 14px', borderRadius: 10, backgroundColor: subtleBg, border: `1px solid ${borderColor}` }}>
                    <span style={{ fontSize: '0.72rem', color: textSecondary, fontWeight: 700, display: 'block', marginBottom: 4 }}>
                      ⏰ Preferred Time Window
                    </span>
                    <span style={{ fontSize: '0.8125rem', color: textPrimary, fontWeight: 600 }}>
                      Morning 09:00 AM - 12:00 PM & Evening 04:00 PM - 07:00 PM
                    </span>
                  </div>
                </div>
              </div>

              {/* Recent Verified Service Activity Preview */}
              <div
                style={{
                  backgroundColor: cardBg,
                  borderRadius: 16,
                  border: `1px solid ${borderColor}`,
                  padding: '22px 24px',
                  boxShadow: isDark ? '0 2px 10px rgba(0,0,0,0.25)' : '0 1px 4px rgba(0,0,0,0.02)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 800, color: textPrimary, margin: 0 }}>
                    {language === 'hi' ? 'हाल की सेवा गतिविधियां' : 'Recent Doorstep Service History'}
                  </h3>
                  {onNavigateTab && (
                    <button
                      type="button"
                      onClick={() => onNavigateTab('bookings')}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#E91E63',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <span>View All Bookings</span>
                      <ChevronRight size={13} />
                    </button>
                  )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 14px',
                      borderRadius: 10,
                      backgroundColor: subtleBg,
                      border: `1px solid ${borderColor}`,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 8,
                          backgroundColor: isDark ? '#1E293B' : '#E2E8F0',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 800,
                          color: '#E91E63',
                        }}
                      >
                        🧹
                      </div>
                      <div>
                        <span style={{ fontSize: '0.84rem', fontWeight: 700, color: textPrimary, display: 'block' }}>
                          Complete 2BHK Deep Home Sanitization
                        </span>
                        <span style={{ fontSize: '0.72rem', color: textSecondary }}>
                          Oct 2, 2026 • Verified Specialist Rajesh Sharma • ₹1,499
                        </span>
                      </div>
                    </div>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#10B981', padding: '3px 8px', borderRadius: 6, backgroundColor: isDark ? 'rgba(16,185,129,0.15)' : '#DCFCE7' }}>
                      Completed & Paid
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 14px',
                      borderRadius: 10,
                      backgroundColor: subtleBg,
                      border: `1px solid ${borderColor}`,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 8,
                          backgroundColor: isDark ? '#1E293B' : '#E2E8F0',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 800,
                          color: '#3B82F6',
                        }}
                      >
                        ❄️
                      </div>
                      <div>
                        <span style={{ fontSize: '0.84rem', fontWeight: 700, color: textPrimary, display: 'block' }}>
                          AC Jet Pump Deep Cleaning
                        </span>
                        <span style={{ fontSize: '0.72rem', color: textSecondary }}>
                          Sep 28, 2026 • Technician Sunil Verma • ₹699
                        </span>
                      </div>
                    </div>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#10B981', padding: '3px 8px', borderRadius: 6, backgroundColor: isDark ? 'rgba(16,185,129,0.15)' : '#DCFCE7' }}>
                      Completed & Paid
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* TAB 2: SAVED ADDRESSES */}
          {activeSubTab === 'ADDRESSES' && (
            <CustomerSavedAddressesCard
              language={language}
              isDark={isDark}
              textPrimary={textPrimary}
              textSecondary={textSecondary}
              cardBg={cardBg}
              subtleBg={subtleBg}
              borderColor={borderColor}
              savedAddresses={savedAddresses}
              setSavedAddresses={setSavedAddresses}
              showToast={showToast}
            />
          )}

          {/* TAB 3: SECURITY & PASSKEYS */}
          {activeSubTab === 'SECURITY' && (
            <div
              style={{
                backgroundColor: cardBg,
                borderRadius: 16,
                border: `1px solid ${borderColor}`,
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: 18,
                boxShadow: isDark ? '0 2px 10px rgba(0,0,0,0.25)' : '0 1px 4px rgba(0,0,0,0.02)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <KeyRound size={20} color="#3B82F6" />
                <div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: textPrimary, margin: 0 }}>
                    Security Credentials & Biometric Passkeys
                  </h3>
                  <span style={{ fontSize: '0.75rem', color: textSecondary }}>
                    Protect your account with encrypted passwords and FIDO2 biometric authentication
                  </span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
                {/* Password Protection */}
                <div style={{ padding: '16px', borderRadius: 12, backgroundColor: subtleBg, border: `1px solid ${borderColor}` }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontWeight: 700, fontSize: '0.85rem', color: textPrimary }}>Master Password</span>
                    <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#10B981', padding: '2px 6px', borderRadius: 4, backgroundColor: isDark ? 'rgba(16,185,129,0.15)' : '#DCFCE7' }}>
                      Set & Secure
                    </span>
                  </div>
                  <p style={{ fontSize: '0.75rem', color: textSecondary, margin: '0 0 12px 0' }}>
                    Last changed 18 days ago. Includes numbers, uppercase letters, and special symbols.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      if (onNavigateTab) onNavigateTab('security');
                      else showToast('Opening security credentials console...', 'info');
                    }}
                    style={{
                      padding: '7px 14px',
                      borderRadius: 8,
                      border: `1px solid ${borderColor}`,
                      backgroundColor: cardBg,
                      color: textPrimary,
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                    }}
                  >
                    Change Password
                  </button>
                </div>

                {/* Biometric Passkey */}
                <div style={{ padding: '16px', borderRadius: 12, backgroundColor: subtleBg, border: `1px solid ${borderColor}` }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontWeight: 700, fontSize: '0.85rem', color: textPrimary }}>Windows Hello / Fingerprint</span>
                    <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#3B82F6', padding: '2px 6px', borderRadius: 4, backgroundColor: isDark ? 'rgba(59,130,246,0.15)' : '#EFF6FF' }}>
                      Passkey Active
                    </span>
                  </div>
                  <p style={{ fontSize: '0.75rem', color: textSecondary, margin: '0 0 12px 0' }}>
                    1 hardware device enrolled. Authenticate instantly using Touch ID or Windows biometric scanner.
                  </p>
                  <button
                    type="button"
                    onClick={() => showToast('Passkey verified and synchronized!', 'success')}
                    style={{
                      padding: '7px 14px',
                      borderRadius: 8,
                      border: `1px solid #3B82F6`,
                      backgroundColor: 'transparent',
                      color: '#3B82F6',
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                    }}
                  >
                    Manage Passkeys
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: WALLET & ESCROW */}
          {activeSubTab === 'WALLET' && (
            <div
              style={{
                backgroundColor: cardBg,
                borderRadius: 16,
                border: `1px solid ${borderColor}`,
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: 20,
                boxShadow: isDark ? '0 2px 10px rgba(0,0,0,0.25)' : '0 1px 4px rgba(0,0,0,0.02)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 12,
                      backgroundColor: isDark ? 'rgba(16,185,129,0.15)' : '#DCFCE7',
                      color: '#10B981',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Wallet size={24} />
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: textSecondary, fontWeight: 700, textTransform: 'uppercase' }}>
                      ServiceHub Escrow Balance
                    </span>
                    <h2 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#10B981', margin: 0 }}>
                      ₹{walletBalance.toLocaleString('en-IN')}
                    </h2>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  {['500', '1000', '2000'].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setRechargeAmt(amt)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 8,
                        border: rechargeAmt === amt ? '1px solid #10B981' : `1px solid ${borderColor}`,
                        backgroundColor: rechargeAmt === amt ? (isDark ? 'rgba(16,185,129,0.2)' : '#DCFCE7') : subtleBg,
                        color: rechargeAmt === amt ? '#10B981' : textPrimary,
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      +₹{amt}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => showToast(`Added ₹${rechargeAmt} to Escrow Wallet!`, 'success')}
                    style={{
                      padding: '8px 18px',
                      borderRadius: 10,
                      backgroundColor: '#10B981',
                      color: '#FFFFFF',
                      border: 'none',
                      fontSize: '0.8125rem',
                      fontWeight: 800,
                      cursor: 'pointer',
                    }}
                  >
                    Instant Top-up
                  </button>
                </div>
              </div>

              {/* Escrow Guarantee Explainer */}
              <div
                style={{
                  padding: '16px',
                  borderRadius: 12,
                  backgroundColor: subtleBg,
                  border: `1px solid ${borderColor}`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                }}
              >
                <Shield size={24} color="#3B82F6" style={{ flexShrink: 0 }} />
                <div style={{ fontSize: '0.78rem', color: textSecondary, lineHeight: 1.4 }}>
                  <strong style={{ color: textPrimary, display: 'block', marginBottom: 2 }}>
                    100% Escrow Protection Guarantee
                  </strong>
                  Payments are locked in secure escrow and only released to the service specialist after you share the 4-digit completion OTP at your doorstep.
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: PREFERENCES & PRIVACY */}
          {activeSubTab === 'PREFERENCES' && (
            <div
              style={{
                backgroundColor: cardBg,
                borderRadius: 16,
                border: `1px solid ${borderColor}`,
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: 18,
                boxShadow: isDark ? '0 2px 10px rgba(0,0,0,0.25)' : '0 1px 4px rgba(0,0,0,0.02)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Sliders size={20} color="#E91E63" />
                <div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: textPrimary, margin: 0 }}>
                    Doorstep Preferences & Alert Matrix
                  </h3>
                  <span style={{ fontSize: '0.75rem', color: textSecondary }}>
                    Control how ServiceHub contacts you and manages your service appointments
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  { title: 'WhatsApp Instant Booking Updates', desc: 'Receive real-time technician GPS tracking and digital invoice PDF on WhatsApp', enabled: true },
                  { title: 'Doorstep Phone Number Masking', desc: 'Hide your real mobile number from technicians. A virtual secure relay number is used.', enabled: true },
                  { title: 'Emergency Gate Security Alerts', desc: 'Technicians receive alert to call ahead at security checkpoint before arrival', enabled: true },
                  { title: 'Email Booking Summaries & GST Invoices', desc: 'Sent automatically upon service completion for tax filing records', enabled: true },
                ].map((pref, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 16px',
                      borderRadius: 10,
                      backgroundColor: subtleBg,
                      border: `1px solid ${borderColor}`,
                    }}
                  >
                    <div>
                      <span style={{ fontSize: '0.84rem', fontWeight: 700, color: textPrimary, display: 'block' }}>
                        {pref.title}
                      </span>
                      <span style={{ fontSize: '0.72rem', color: textSecondary }}>
                        {pref.desc}
                      </span>
                    </div>
                    <span
                      style={{
                        padding: '4px 10px',
                        borderRadius: 6,
                        backgroundColor: isDark ? 'rgba(16,185,129,0.15)' : '#DCFCE7',
                        color: '#15803D',
                        fontSize: '0.7rem',
                        fontWeight: 800,
                      }}
                    >
                      ENABLED
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

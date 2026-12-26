import React, { useState, useMemo } from 'react';
import {
  Search,
  Calendar,
  Clock,
  ArrowRight,
  Star,
  User,
  RotateCcw,
  HelpCircle,
  X,
  Sparkles,
  SlidersHorizontal,
} from 'lucide-react';
import {
  ENTERPRISE_SERVICES,
  ENTERPRISE_CATEGORIES,
  getServiceImageUrl,
} from '../../../data/customerServicesData';

export interface CustomerDashboardHomeTabProps {
  isDark: boolean;
  language: string;
  profileName: string;
  user: any;
  walletBalance: number;
  bookings: any[];
  favoriteIds: string[];
  cardBg?: string;
  subtleBg?: string;
  borderColor?: string;
  textPrimary?: string;
  textSecondary?: string;
  setActiveNav: (nav: any) => void;
  setIsAddMoneyOpen: (open: boolean) => void;
  handleOpenPayment?: (booking: any) => void;
  showToast?: (msg: string, type: 'success' | 'error' | 'info') => void;
  setSearchFilter?: (query: string) => void;
}

export const CustomerDashboardHomeTab: React.FC<CustomerDashboardHomeTabProps> = ({
  isDark,
  language,
  profileName,
  user,
  walletBalance: _walletBalance,
  bookings = [],
  setActiveNav,
  setIsAddMoneyOpen: _setIsAddMoneyOpen,
  setSearchFilter,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [priceFilter, setPriceFilter] = useState<'all' | 'under_500' | '500_1500' | '1500_plus'>('all');

  const surfaceBg = isDark ? '#0F172A' : '#FFFFFF';
  const border = isDark ? '1px solid #1E293B' : '1px solid #E8EBF0';
  const textTitle = isDark ? '#F8FAFC' : '#172033';
  const textSub = isDark ? '#94A3B8' : '#5F6878';

  const firstName = user?.firstName || profileName?.split(' ')[0] || 'there';

  // Greeting period
  const currentHour = new Date().getHours();
  const greetingTime =
    currentHour < 12
      ? language === 'hi' ? 'शुभ प्रभात' : 'Good morning'
      : currentHour < 17
      ? language === 'hi' ? 'शुभ दोपहर' : 'Good afternoon'
      : language === 'hi' ? 'शुभ संध्या' : 'Good evening';

  // Authoritative active / upcoming booking (ONE source of truth)
  const upcomingBooking = bookings.find(
    (b) => b.status === 'CONFIRMED' || b.status === 'IN_PROGRESS' || b.status === 'PENDING' || b.status === 'ACCEPTED'
  ) || null;

  // Category service counts for Image 2 style badges
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    ENTERPRISE_CATEGORIES.forEach((cat) => {
      if (cat.id === 'all') {
        counts[cat.id] = ENTERPRISE_SERVICES.length;
      } else {
        counts[cat.id] = ENTERPRISE_SERVICES.filter((s) => s.categorySlug === cat.id).length;
      }
    });
    return counts;
  }, []);

  // Filter recommended services (4 clean cards on desktop)
  const filteredServices = useMemo(() => {
    return ENTERPRISE_SERVICES.filter((srv) => {
      const matchesCat = selectedCategory === 'all' || srv.categorySlug === selectedCategory;
      const matchesSearch =
        !searchQuery.trim() ||
        srv.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        srv.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        srv.description.toLowerCase().includes(searchQuery.toLowerCase());

      let matchesPrice = true;
      if (priceFilter === 'under_500') matchesPrice = srv.price < 500;
      else if (priceFilter === '500_1500') matchesPrice = srv.price >= 500 && srv.price <= 1500;
      else if (priceFilter === '1500_plus') matchesPrice = srv.price > 1500;

      return matchesCat && matchesSearch && matchesPrice;
    }).slice(0, 4);
  }, [selectedCategory, searchQuery, priceFilter]);

  // Past bookings for Quick Rebook (completed or past)
  const pastBookings = bookings.filter((b) => b.status === 'COMPLETED' || b.status === 'CANCELLED');
  const recentRebookList = pastBookings.length > 0 ? pastBookings.slice(0, 2) : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      if (setSearchFilter) setSearchFilter(searchQuery.trim());
      setActiveNav('services');
    }
  };

  const activeCategoryObj = ENTERPRISE_CATEGORIES.find((c) => c.id === selectedCategory);

  const getServiceBadge = (srv: any, lang: string) => {
    if (srv.featured) {
      return {
        label: lang === 'hi' ? 'लोकप्रिय' : 'Bestseller',
        bg: '#E91E63',
        color: '#FFFFFF',
        icon: '🔥',
      };
    }
    if (srv.rating >= 4.9) {
      return {
        label: lang === 'hi' ? 'टॉप रेटेड' : 'Top Rated',
        bg: '#D97706',
        color: '#FFFFFF',
        icon: '⭐',
      };
    }
    if (srv.categorySlug === 'pest-control') {
      return {
        label: lang === 'hi' ? '90-दिन वारंटी' : '90-Day Warranty',
        bg: '#16A34A',
        color: '#FFFFFF',
        icon: '🛡️',
      };
    }
    if (srv.categorySlug === 'ac-repair') {
      return {
        label: lang === 'hi' ? 'सत्यापित प्रो' : 'Verified Pro',
        bg: '#0284C7',
        color: '#FFFFFF',
        icon: '✓',
      };
    }
    if (srv.categorySlug === 'cleaning') {
      return {
        label: lang === 'hi' ? 'इको सेफ' : 'Eco-Safe',
        bg: '#059669',
        color: '#FFFFFF',
        icon: '🌿',
      };
    }
    if (srv.categorySlug === 'electrician' || srv.categorySlug === 'plumbing') {
      return {
        label: lang === 'hi' ? '30-मिनट सेवा' : 'Fast 30-Min',
        bg: '#7C3AED',
        color: '#FFFFFF',
        icon: '⚡',
      };
    }
    return {
      label: lang === 'hi' ? 'सत्यापित' : 'Verified',
      bg: '#475569',
      color: '#FFFFFF',
      icon: '✓',
    };
  };

  return (
    <div
      className="sh-customer-home-tab"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        width: '100%',
        boxSizing: 'border-box',
      }}
    >
      {/* 1. AMAZON/FLIPKART TOP GREETING & ACCOUNT BAR */}
      <section
        className="sh-customer-greeting-header"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
          width: '100%',
          paddingBottom: 2,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
            <h1
              style={{
                fontSize: '1.15rem',
                fontWeight: 800,
                color: textTitle,
                margin: 0,
                letterSpacing: '-0.025em',
                lineHeight: 1.2,
              }}
            >
              {greetingTime}, {firstName} 👋
            </h1>
            <span
              style={{
                fontSize: '0.6875rem',
                fontWeight: 600,
                padding: '2px 8px',
                borderRadius: 9999,
                backgroundColor: isDark ? 'rgba(14, 165, 233, 0.14)' : '#E0F2FE',
                color: isDark ? '#38BDF8' : '#0284C7',
                border: isDark ? '1px solid rgba(14, 165, 233, 0.25)' : '1px solid #BAE6FD',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <span>📍</span>
              <span>Flat 402, Bengaluru</span>
            </span>
          </div>
          <p style={{ fontSize: '0.74rem', color: textSub, margin: '2px 0 0 0', lineHeight: 1.35 }}>
            {upcomingBooking
              ? (language === 'hi'
                  ? `आपकी आगामी सेवा आज ${upcomingBooking.timeSlot || '02:30 PM'} पर निर्धारित है।`
                  : `Your next service is scheduled for ${upcomingBooking.timeSlot || '02:30 PM - 03:30 PM'}.`)
              : (language === 'hi'
                  ? 'सत्यापित गृह सेवाएं बुक करें — तत्काल आगमन व पारदर्शी मूल्य'
                  : 'Book verified home services with upfront pricing & 30-min arrival guarantee')}
          </p>
        </div>

        {/* Desktop Quick Actions / Upcoming Booking Widget */}
        {upcomingBooking ? (
          <div
            className="sh-upcoming-booking-compact-card"
            style={{
              backgroundColor: surfaceBg,
              borderRadius: 12,
              border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
              padding: '8px 12px',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.35)' : '0 1px 3px rgba(15, 23, 42, 0.05)',
              flexShrink: 0,
            }}
          >
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 8,
                overflow: 'hidden',
                backgroundColor: isDark ? '#334155' : '#E8EBF0',
                flexShrink: 0,
              }}
            >
              <img
                src={upcomingBooking.image || getServiceImageUrl(upcomingBooking)}
                alt={upcomingBooking.serviceName || 'Service'}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301742/servicehub/static/services/cleaning.jpg';
                }}
              />
            </div>

            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                <span style={{ fontSize: '0.62rem', fontWeight: 800, color: textSub, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {language === 'hi' ? 'आगामी सेवा' : 'UPCOMING SERVICE'}
                </span>
                <span
                  style={{
                    fontSize: '0.60rem',
                    fontWeight: 700,
                    padding: '1px 6px',
                    borderRadius: 4,
                    backgroundColor: isDark ? 'rgba(22, 163, 74, 0.16)' : '#ECFDF5',
                    color: '#16A34A',
                    border: isDark ? '1px solid rgba(22, 163, 74, 0.3)' : '1px solid #BBF7D0',
                  }}
                >
                  ● {upcomingBooking.status || 'CONFIRMED'}
                </span>
                <span style={{ fontSize: '0.78rem', fontWeight: 800, color: textTitle, marginLeft: 'auto' }}>
                  ₹{(upcomingBooking.amount || 699).toLocaleString('en-IN')}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ minWidth: 0 }}>
                  <h4 style={{ fontSize: '0.75rem', fontWeight: 700, color: textTitle, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 190 }}>
                    {upcomingBooking.serviceName || 'Premium Haircut & Beard Grooming'}
                  </h4>
                  <div style={{ fontSize: '0.66rem', color: textSub, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span>{upcomingBooking.timeSlot || 'Today · 02:30 PM'}</span>
                    <span>•</span>
                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 90 }}>{upcomingBooking.providerName || 'Vikram Sethi'}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveNav('bookings')}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 6,
                    backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
                    color: textTitle,
                    border: border,
                    fontSize: '0.6875rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    flexShrink: 0,
                    transition: 'background-color 0.15s ease',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {language === 'hi' ? 'विवरण देखें' : 'View Booking'} →
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="sh-desktop-greeting-actions" style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <button
              type="button"
              onClick={() => setActiveNav('bookings')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '6px 12px',
                borderRadius: 8,
                backgroundColor: surfaceBg,
                color: textTitle,
                border: border,
                fontSize: '0.75rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'background-color 0.15s ease',
              }}
            >
              <Calendar size={13} />
              <span>{language === 'hi' ? 'मेरी बुकिंग्स' : 'My Bookings'}</span>
              {bookings.length > 0 && (
                <span
                  style={{
                    fontSize: '0.65rem',
                    padding: '1px 6px',
                    borderRadius: 9999,
                    backgroundColor: isDark ? '#334155' : '#E2E8F0',
                    color: textTitle,
                    fontWeight: 700,
                  }}
                >
                  {bookings.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveNav('services')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '6px 14px',
                borderRadius: 8,
                backgroundColor: '#E91E63',
                color: '#FFFFFF',
                border: 'none',
                fontSize: '0.75rem',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(233, 30, 99, 0.22)',
                transition: 'opacity 0.15s ease',
              }}
            >
              <span>{language === 'hi' ? 'सेवाएं खोजें' : 'Book a Service'}</span>
              <ArrowRight size={12} />
            </button>
          </div>
        )}
      </section>

      {/* 2. UNIFIED SEARCH & CATEGORY COMMAND CARD (Image 2 style, full-width, zero gap) */}
      <section
        className="sh-customer-command-card"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          backgroundColor: surfaceBg,
          padding: '16px 18px',
          borderRadius: 16,
          border: isDark ? '1px solid #1E293B' : '1px solid #E8EBF0',
          boxShadow: isDark ? '0 2px 8px rgba(0,0,0,0.25)' : '0 1px 3px rgba(0,0,0,0.04)',
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
        {/* Row A: Full-width Search Input */}
        <div style={{ position: 'relative', width: '100%' }}>
          <Search
            size={18}
            color={isDark ? '#94A3B8' : '#64748B'}
            style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
          />
          <input
            type="text"
            className="sh-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSearchSubmit(e);
            }}
            placeholder={
              language === 'hi'
                ? 'सेवा खोजें: जैसे AC सर्विस, डीप क्लीनिंग, वायरिंग, प्लंबिंग, सैलून...'
                : 'Search services: e.g. AC deep cleaning, full home sanitization, switchboard, haircut...'
            }
            style={{
              width: '100%',
              boxSizing: 'border-box',
              padding: '11px 40px 11px 44px',
              borderRadius: 12,
              border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
              backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
              color: isDark ? '#F8FAFC' : '#0F172A',
              fontSize: '0.84rem',
              fontWeight: 500,
              outline: 'none',
              transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
            }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              style={{
                position: 'absolute',
                right: 14,
                top: '50%',
                transform: 'translateY(-50%)',
                background: isDark ? '#1E293B' : '#E2E8F0',
                border: 'none',
                cursor: 'pointer',
                color: isDark ? '#94A3B8' : '#64748B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 22,
                height: 22,
                borderRadius: '50%',
                padding: 0,
                transition: 'all 0.15s ease',
              }}
            >
              <X size={13} />
            </button>
          )}
        </div>

        {/* Row B: All 8 Categories Pills Wrapping (Zero Cut-Offs) */}
        <div
          className="sh-category-pills-row"
          style={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 8,
            width: '100%',
          }}
        >
          {ENTERPRISE_CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            const count = categoryCounts[cat.id] || 0;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '7px 13px',
                  borderRadius: 9999,
                  border: isActive
                    ? '1px solid #E91E63'
                    : (isDark ? '1px solid #334155' : '1px solid #E2E8F0'),
                  backgroundColor: isActive
                    ? '#E91E63'
                    : (isDark ? '#0F172A' : '#FFFFFF'),
                  color: isActive ? '#FFFFFF' : (isDark ? '#F1F5F9' : '#172033'),
                  fontSize: '0.78rem',
                  fontWeight: isActive ? 700 : 500,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  whiteSpace: 'nowrap',
                }}
              >
                <span>{cat.icon}</span>
                <span>{language === 'hi' ? cat.labelHi : cat.label}</span>
                <span
                  style={{
                    fontSize: '0.64rem',
                    fontWeight: 700,
                    padding: '1px 6px',
                    borderRadius: 9999,
                    backgroundColor: isActive
                      ? 'rgba(255, 255, 255, 0.28)'
                      : (isDark ? '#1E293B' : '#F1F5F9'),
                    color: isActive ? '#FFFFFF' : (isDark ? '#94A3B8' : '#64748B'),
                  }}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Row C: Quick Filter Strip (Budget & Amenities) */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 8,
            paddingTop: 8,
            borderTop: isDark ? '1px solid #1E293B' : '1px solid #F1F4F9',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: textSub }}>
              {language === 'hi' ? 'बजट:' : 'Budget:'}
            </span>
            {[
              { id: 'all', label: 'All Prices', labelHi: 'सभी मूल्य' },
              { id: 'under_500', label: 'Under ₹500', labelHi: '₹500 से कम' },
              { id: '500_1500', label: '₹500 - ₹1,500', labelHi: '₹500 - ₹1,500' },
              { id: '1500_plus', label: '₹1,500+', labelHi: '₹1,500+' },
            ].map((bucket) => {
              const isBActive = priceFilter === bucket.id;
              return (
                <button
                  key={bucket.id}
                  type="button"
                  onClick={() => setPriceFilter(bucket.id as any)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 6,
                    border: isBActive ? '1px solid #E91E63' : border,
                    backgroundColor: isBActive ? (isDark ? 'rgba(233, 30, 99, 0.15)' : '#FFF1F5') : 'transparent',
                    color: isBActive ? '#E91E63' : textSub,
                    fontSize: '0.70rem',
                    fontWeight: isBActive ? 700 : 500,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {language === 'hi' ? bucket.labelHi : bucket.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setActiveNav('services')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '4px 8px',
              borderRadius: 6,
              backgroundColor: 'transparent',
              border: 'none',
              color: '#E91E63',
              fontSize: '0.72rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <SlidersHorizontal size={12} />
            <span>{language === 'hi' ? 'सभी 18+ फ़िल्टर देखें' : 'Amenities & Guarantees (18+)'}</span>
          </button>
        </div>
      </section>

      {/* 3. RECOMMENDED / CATEGORY SERVICES (Amazon/Flipkart Density Catalog Grid) */}
      <section className="sh-customer-recommended-section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <h2 style={{ fontSize: '0.88rem', fontWeight: 800, color: textTitle, margin: 0, display: 'flex', alignItems: 'center', gap: 5 }}>
                  {activeCategoryObj && selectedCategory !== 'all' ? (
                    <>
                      <span>{activeCategoryObj.icon}</span>
                      <span>
                        {language === 'hi'
                          ? `${activeCategoryObj.labelHi} सेवाएं`
                          : `${activeCategoryObj.label} Services`}
                      </span>
                    </>
                  ) : (
                    <span>{language === 'hi' ? 'आपके लिए अनुशंसित सेवाएं' : 'Recommended For You'}</span>
                  )}
                </h2>

                {selectedCategory !== 'all' && (
                  <span
                    style={{
                      fontSize: '0.60rem',
                      fontWeight: 700,
                      padding: '1px 5px',
                      borderRadius: 9999,
                      backgroundColor: isDark ? 'rgba(233, 30, 99, 0.16)' : '#FCE7F3',
                      color: '#E91E63',
                      border: isDark ? '1px solid rgba(233, 30, 99, 0.3)' : '1px solid #FBCFE8',
                    }}
                  >
                    {filteredServices.length} {language === 'hi' ? 'उपलब्ध' : 'Available'}
                  </span>
                )}
              </div>

              <p style={{ fontSize: '0.66rem', color: textSub, margin: '1px 0 0 0' }}>
                {selectedCategory !== 'all'
                  ? (language === 'hi'
                      ? `सत्यापित पेशेवरों द्वारा प्रदान की जाने वाली प्रीमियम सेवाएं • 30-दिन वारंटी`
                      : `Top-rated verified professionals in Bengaluru • 30-Day Free Rework Warranty`)
                  : (language === 'hi'
                      ? 'सत्यापित पेशेवरों द्वारा उच्च-रेटेड सेवाएं • पारदर्शी मूल्य निर्धारण'
                      : 'Top-rated specialists with transparent upfront pricing & instant booking')}
              </p>
            </div>

            {selectedCategory !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 3,
                  padding: '2px 6px',
                  borderRadius: 9999,
                  backgroundColor: surfaceBg,
                  border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
                  color: textSub,
                  fontSize: '0.62rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
                title="Clear category filter"
              >
                <span>{language === 'hi' ? 'फ़िल्टर हटाएं' : 'Clear filter'}</span>
                <X size={10} />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setActiveNav('services')}
            style={{
              background: 'none',
              border: 'none',
              color: '#E91E63',
              fontSize: '0.70rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 3,
            }}
          >
            <span>{language === 'hi' ? 'कैटलॉग में सभी देखें' : 'View Full Catalog'}</span>
            <ArrowRight size={11} />
          </button>
        </div>

        {filteredServices.length === 0 ? (
          <div
            style={{
              backgroundColor: surfaceBg,
              borderRadius: 8,
              border: border,
              padding: '16px 12px',
              textAlign: 'center',
            }}
          >
            <p style={{ fontSize: '0.74rem', color: textSub, margin: 0 }}>
              {language === 'hi' ? 'इस श्रेणी में कोई सेवा नहीं मिली।' : 'No services found matching your query.'}
            </p>
          </div>
        ) : (
          <div className="sh-customer-services-adaptive-grid">
            {filteredServices.map((srv) => {
              const badge = getServiceBadge(srv, language);
              return (
                <div
                  key={srv.id}
                  className="sh-customer-service-card"
                  style={{
                    backgroundColor: surfaceBg,
                    borderRadius: 9,
                    border: border,
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    minWidth: 0,
                    boxShadow: isDark ? '0 1px 2px rgba(0,0,0,0.3)' : '0 1px 2px rgba(15, 23, 42, 0.04)',
                    transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                  }}
                >
                  {/* Top Image with Authentic Service Image & Consistent Badge */}
                  <div className="sh-card-image-wrapper" style={{ width: '100%', height: 94, position: 'relative', overflow: 'hidden' }}>
                    <img
                      src={getServiceImageUrl(srv)}
                      alt={srv.name}
                      className="sh-card-img"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = 'https://res.cloudinary.com/cevbjkcc/image/upload/v1798301742/servicehub/static/services/cleaning.jpg';
                      }}
                    />
                    <span
                      style={{
                        position: 'absolute',
                        top: 5,
                        left: 5,
                        fontSize: '0.58rem',
                        fontWeight: 700,
                        padding: '1.5px 5px',
                        borderRadius: 4,
                        backgroundColor: badge.bg,
                        color: badge.color,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 2,
                        boxShadow: '0 1px 4px rgba(0,0,0,0.25)',
                        letterSpacing: '0.02em',
                      }}
                    >
                      <span>{badge.icon}</span>
                      <span>{badge.label}</span>
                    </span>
                  </div>

                  {/* Service Card Content (Uniform Height & Bottom Aligned) */}
                  <div className="sh-card-content-wrapper" style={{ padding: '7px 9px', display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 3 }}>
                        <span style={{ color: '#D97706', fontWeight: 800, fontSize: '0.65rem', display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                          <Star size={10} fill="#D97706" color="#D97706" /> {srv.rating}
                        </span>
                        <span style={{ color: textSub, fontSize: '0.60rem' }}>({srv.reviews || srv.reviewCount})</span>
                      </div>

                      <h3
                        style={{
                          fontSize: '0.73rem',
                          fontWeight: 700,
                          color: textTitle,
                          margin: '0 0 2px 0',
                          lineHeight: 1.2,
                          minHeight: 28,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                        }}
                      >
                        {srv.name}
                      </h3>
                      <p
                        style={{
                          fontSize: '0.63rem',
                          color: textSub,
                          margin: '0 0 5px 0',
                          lineHeight: 1.25,
                          minHeight: 24,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {srv.description}
                      </p>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 5, borderTop: border }}>
                      <div>
                        <span style={{ fontSize: '0.54rem', color: textSub, display: 'block' }}>Starting at</span>
                        <span style={{ fontSize: '0.80rem', fontWeight: 800, color: textTitle }}>
                          ₹{srv.price.toLocaleString('en-IN')}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveNav('services')}
                        style={{
                          padding: '3px 8px',
                          borderRadius: 5,
                          backgroundColor: '#E91E63',
                          color: '#FFFFFF',
                          border: 'none',
                          fontSize: '0.68rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          transition: 'opacity 0.15s ease',
                        }}
                      >
                        {language === 'hi' ? 'बुक करें' : 'Book Now'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 6. BOOK AGAIN / RECENT ACTIVITY (Only shown when past booking history exists) */}
      {recentRebookList.length > 0 && (
        <section className="sh-customer-rebook-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <h2 style={{ fontSize: '0.88rem', fontWeight: 800, color: textTitle, margin: 0 }}>
              {language === 'hi' ? 'दोबारा बुक करें' : 'Book Again'}
            </h2>
            <button
              type="button"
              onClick={() => setActiveNav('bookings')}
              style={{
                background: 'none',
                border: 'none',
                color: textSub,
                fontSize: '0.70rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {language === 'hi' ? 'बुकिंग इतिहास' : 'Booking History'}
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))', gap: 8 }}>
            {recentRebookList.map((item) => (
              <div
                key={item.id}
                style={{
                  backgroundColor: surfaceBg,
                  borderRadius: 8,
                  border: border,
                  padding: '7px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <div>
                  <h4 style={{ fontSize: '0.74rem', fontWeight: 700, color: textTitle, margin: '0 0 1px 0' }}>
                    {item.serviceName}
                  </h4>
                  <div style={{ fontSize: '0.66rem', color: textSub }}>
                    {item.date} • ₹{item.amount.toLocaleString('en-IN')}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveNav('services')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '3.5px 9px',
                    borderRadius: 5,
                    backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
                    color: textTitle,
                    border: border,
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    flexShrink: 0,
                  }}
                >
                  <RotateCcw size={11} />
                  <span>{language === 'hi' ? 'पुनः बुक करें' : 'Book Again'}</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 7. CONCIERGE / 24/7 SUPPORT BANNER (Subtle & Contextual) */}
      <section
        className="sh-customer-concierge-strip"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 8,
          padding: '6px 12px',
          borderRadius: 8,
          backgroundColor: isDark ? 'rgba(30, 41, 59, 0.4)' : '#F8FAFC',
          border: border,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <HelpCircle size={14} color="#E91E63" />
          <span style={{ fontSize: '0.68rem', color: textSub }}>
            {language === 'hi'
              ? 'क्या आपको किसी चल रही सेवा या रिफंड में मदद चाहिए? हमारी दरबान टीम 24/7 उपलब्ध है।'
              : 'Need help with an ongoing service or refund? Concierge support is available 24/7.'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setActiveNav('messages')}
          style={{
            background: 'none',
            border: 'none',
            color: '#E91E63',
            fontSize: '0.68rem',
            fontWeight: 700,
            cursor: 'pointer',
            padding: 0,
          }}
        >
          {language === 'hi' ? 'सपोर्ट से चैट करें' : 'Contact Support'} →
        </button>
      </section>
    </div>
  );
};

export default CustomerDashboardHomeTab;

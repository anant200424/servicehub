import React from 'react';
import {
  Search,
  MapPin,
  ChevronDown,
  X,
  Check,
  Sparkles,
  Bot,
  ArrowRight,
  ShieldCheck,
  CreditCard,
  Headphones,
  Calendar,
} from 'lucide-react';
import {
  SUPPORTED_LOCATIONS,
  setSelectedLocation,
  validateSearchQuery,
  SearchSuggestion,
} from '../../services/searchService.js';

export interface LandingHeroSectionProps {
  language: string;
  onNavigate: (route: string, params?: any) => void;
  setActiveTrustModalTab: (tab: 'VERIFICATION' | 'PAYMENT' | 'SUPPORT' | 'BOOKING' | null) => void;
  locationQuery: string;
  setLocationQuery: (loc: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  isSearchFocused: boolean;
  setIsSearchFocused: (focused: boolean) => void;
  heroSuggestions: SearchSuggestion[];
  highlightedIndex: number;
  isHeroCityOpen: boolean;
  setIsHeroCityOpen: React.Dispatch<React.SetStateAction<boolean>>;
  handleSearchSubmit: (e: React.FormEvent) => void;
  handleSelectSuggestion: (item: SearchSuggestion) => void;
  handleSearchKeyDown: (e: React.KeyboardEvent) => void;
  searchWrapperRef: React.RefObject<HTMLDivElement | null>;
  heroCityRef: React.RefObject<HTMLDivElement | null>;
}

export const LandingHeroSection: React.FC<LandingHeroSectionProps> = ({
  language,
  onNavigate,
  setActiveTrustModalTab,
  locationQuery,
  setLocationQuery,
  searchQuery,
  setSearchQuery,
  isSearchFocused,
  setIsSearchFocused,
  heroSuggestions,
  highlightedIndex,
  isHeroCityOpen,
  setIsHeroCityOpen,
  handleSearchSubmit,
  handleSelectSuggestion,
  handleSearchKeyDown,
  searchWrapperRef,
  heroCityRef,
}) => {
  return (
    <section className="sh-container" style={{ marginTop: 16 }}>
      <div className="sh-hero-exact-container">
        <div className="sh-hero-exact-grid">
        {/* Left Column: Breadcrumb Tag, Heading, Subtitle, Search Capsule, Trust Badges */}
        <div className="sh-hero-exact-left-col">
          {/* Top Breadcrumb Badge matching mockup */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '3px 10px',
              borderRadius: 9999,
              backgroundColor: 'rgba(225, 29, 72, 0.08)',
              color: '#E11D48',
              fontSize: '0.72rem',
              fontWeight: 700,
              marginBottom: 10,
              width: 'fit-content',
            }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M3 9.5L12 3l9 6.5v10.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 20V9.5z" />
            </svg>
            <span>{language === 'hi' ? 'व्यावसायिक गृह सेवाएं' : 'Professional Home Services'}</span>
          </div>

          {/* Bold Dual-Line Headline */}
          <h1 style={{ margin: '0 0 10px 0', lineHeight: 1.12 }}>
            <span
              style={{
                display: 'block',
                fontSize: 'clamp(2.1rem, 3.2vw, 2.75rem)',
                fontWeight: 800,
                color: 'var(--sh-text-primary)',
                letterSpacing: '-0.025em',
              }}
            >
              {language === 'hi' ? 'भरोसेमंद Service,' : 'Trusted Services,'}
            </span>
            <span
              style={{
                display: 'block',
                fontSize: 'clamp(2.1rem, 3.2vw, 2.75rem)',
                fontWeight: 800,
                color: '#E11D48',
                letterSpacing: '-0.025em',
              }}
            >
              {language === 'hi' ? 'सीधे आपके घर पर।' : 'Right at Your Doorstep.'}
            </span>
          </h1>

          {/* Subtitle Matching Reference */}
          <p
            style={{
              color: 'var(--sh-text-secondary)',
              fontSize: '0.9rem',
              maxWidth: 450,
              lineHeight: 1.5,
              margin: '0 0 18px 0',
            }}
          >
            {language === 'hi'
              ? 'अपने घर के लिए Verified Professional खोजें और कुछ ही Steps में Service Book करें।'
              : 'Find verified professionals for your home and book in just a few steps.'}
          </p>

          {/* Search Capsule Bar with Location & Autocomplete */}
          <div style={{ position: 'relative', width: '100%', maxWidth: 540 }} ref={searchWrapperRef}>
            <form onSubmit={handleSearchSubmit} className="sh-hero-exact-search-bar">
              {/* Service Search Input */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  flex: 1.6,
                  minWidth: 160,
                }}
              >
                <Search size={18} color="#94A3B8" style={{ flexShrink: 0 }} />
                <input
                  type="text"
                  placeholder={language === 'hi' ? 'आपको कौन-सी Service चाहिए?' : 'What service do you need?'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value.slice(0, 60))}
                  onFocus={() => {
                    setIsSearchFocused(true);
                    setIsHeroCityOpen(false);
                  }}
                  onKeyDown={handleSearchKeyDown}
                  maxLength={60}
                  title="Search services (max 60 characters)"
                  style={{
                    border: 'none',
                    outline: 'none',
                    width: '100%',
                    fontSize: '0.9375rem',
                    fontWeight: 500,
                    color: 'var(--sh-text-primary)',
                    backgroundColor: 'transparent',
                  }}
                  id="hero-service-search"
                  autoComplete="off"
                />

                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#94A3B8',
                      cursor: 'pointer',
                      padding: 2,
                      display: 'flex',
                      alignItems: 'center',
                    }}
                    title="Clear search"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              {/* Vertical Divider */}
              <div
                style={{
                  width: 1,
                  height: 26,
                  backgroundColor: 'var(--sh-border)',
                  margin: '0 8px',
                  flexShrink: 0,
                }}
              />

              {/* Enterprise Custom Location Selector */}
              <div style={{ position: 'relative' }} ref={heroCityRef}>
                <button
                  type="button"
                  id="hero-location-select"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsSearchFocused(false);
                    setIsHeroCityOpen((prev) => !prev);
                  }}
                  style={{
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                    cursor: 'pointer',
                    padding: '6px 4px',
                    borderRadius: 8,
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    color: isHeroCityOpen ? 'var(--sh-primary)' : 'var(--sh-text-primary)',
                    transition: 'color 0.15s ease',
                  }}
                  aria-label="Location"
                  aria-expanded={isHeroCityOpen}
                  title="Change location context"
                >
                  <MapPin size={15} color={isHeroCityOpen ? 'var(--sh-primary)' : '#94A3B8'} style={{ flexShrink: 0 }} />
                  <span style={{ maxWidth: 105, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {locationQuery}
                  </span>
                  <ChevronDown
                    size={14}
                    color="#94A3B8"
                    style={{
                      transform: isHeroCityOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.18s ease',
                      flexShrink: 0,
                    }}
                  />
                </button>

                {/* Popover City List */}
                {isHeroCityOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 12px)',
                      left: 0,
                      width: 215,
                      backgroundColor: 'var(--sh-bg-surface, #FFFFFF)',
                      border: '1px solid var(--sh-border, #E2E8F0)',
                      borderRadius: 16,
                      boxShadow: '0 20px 48px -8px rgba(15, 23, 42, 0.22), 0 4px 14px rgba(0,0,0,0.06)',
                      padding: '6px',
                      zIndex: 1100,
                      animation: 'shDropdownFade 0.15s ease',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '0.6875rem',
                        fontWeight: 700,
                        color: 'var(--sh-text-muted, #94A3B8)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                        padding: '6px 10px 4px',
                      }}
                    >
                      {language === 'hi' ? 'सेवा शहर चुनें' : 'Service Location'}
                    </div>
                    {SUPPORTED_LOCATIONS.map((loc) => {
                      const isSelected = loc === locationQuery;
                      return (
                        <div
                          key={loc}
                          onClick={() => {
                            setLocationQuery(loc);
                            setSelectedLocation(loc);
                            setIsHeroCityOpen(false);
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '8px 10px',
                            borderRadius: 8,
                            cursor: 'pointer',
                            fontSize: '0.84rem',
                            fontWeight: isSelected ? 700 : 500,
                            color: isSelected ? 'var(--sh-primary, #E11D48)' : 'var(--sh-text-primary, #0F172A)',
                            backgroundColor: isSelected ? 'var(--sh-primary-light, #FFF1F2)' : 'transparent',
                            transition: 'background-color 0.12s ease',
                          }}
                          onMouseEnter={(e) => {
                            if (!isSelected) e.currentTarget.style.backgroundColor = 'var(--sh-bg-subtle, #F1F5F9)';
                          }}
                          onMouseLeave={(e) => {
                            if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent';
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <MapPin size={13} color={isSelected ? 'var(--sh-primary, #E11D48)' : '#94A3B8'} />
                            <span>{loc}</span>
                          </div>
                          {isSelected && <Check size={14} color="var(--sh-primary, #E11D48)" strokeWidth={2.5} />}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Pink Search Pill CTA Button */}
              <button
                type="submit"
                className="sh-hero-search-btn-pink"
                id="hero-search-submit-btn"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Search size={15} strokeWidth={2.5} />
                <span>{language === 'hi' ? 'खोजें' : 'Search'}</span>
              </button>
            </form>

            {/* Live Search Suggestions Dropdown */}
            {isSearchFocused && (
              <div className="sh-search-suggestions-dropdown">
                {/* Discovery Mode: Trending Quick Pills (When search input is empty) */}
                {!searchQuery.trim() && (
                  <div style={{ padding: '4px 6px 10px 6px', borderBottom: '1px solid var(--sh-border, #E2E8F0)', marginBottom: 8 }}>
                    <div
                      style={{
                        fontSize: '0.6875rem',
                        fontWeight: 700,
                        color: 'var(--sh-text-muted, #94A3B8)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        marginBottom: 8,
                      }}
                    >
                      {language === 'hi' ? `${locationQuery} में लोकप्रिय खोजें` : `Popular searches in ${locationQuery}`}
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {[
                        { label: 'Deep Cleaning', icon: '🧹' },
                        { label: 'AC Service', icon: '❄️' },
                        { label: 'Plumbing', icon: '🔧' },
                        { label: 'Electrician', icon: '⚡' },
                        { label: 'Haircut', icon: '✂️' },
                      ].map((pill) => (
                        <button
                          key={pill.label}
                          type="button"
                          onClick={() => {
                            setSearchQuery(pill.label);
                            const { normalizedQuery } = validateSearchQuery(pill.label);
                            window.dispatchEvent(
                              new CustomEvent('sh-search-query', {
                                detail: { search: normalizedQuery, location: locationQuery },
                              })
                            );
                            setIsSearchFocused(false);
                            onNavigate('services', { search: normalizedQuery, location: locationQuery });
                          }}
                          style={{
                            background: 'var(--sh-bg-canvas, #F8FAFC)',
                            border: '1px solid var(--sh-border, #E2E8F0)',
                            borderRadius: 9999,
                            padding: '4px 10px',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            color: 'var(--sh-text-secondary, #475569)',
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            transition: 'all 0.15s ease',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = 'var(--sh-primary, #E11D48)';
                            e.currentTarget.style.color = 'var(--sh-primary, #E11D48)';
                            e.currentTarget.style.background = 'var(--sh-primary-light, #FFF1F2)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = 'var(--sh-border, #E2E8F0)';
                            e.currentTarget.style.color = 'var(--sh-text-secondary, #475569)';
                            e.currentTarget.style.background = 'var(--sh-bg-canvas, #F8FAFC)';
                          }}
                        >
                          <span>{pill.icon}</span>
                          <span>{pill.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Section Title */}
                <div
                  style={{
                    padding: '4px 8px 6px',
                    fontSize: '0.6875rem',
                    fontWeight: 700,
                    color: 'var(--sh-text-muted)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    minWidth: 0,
                    width: '100%',
                    boxSizing: 'border-box',
                  }}
                >
                  <span
                    style={{
                      display: 'block',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      minWidth: 0,
                      flex: 1,
                      maxWidth: '100%',
                    }}
                    title={
                      searchQuery.trim()
                        ? language === 'hi'
                          ? `"${searchQuery}" से मेल खाती सेवाएं`
                          : `Services matching "${searchQuery}"`
                        : undefined
                    }
                  >
                    {searchQuery.trim()
                      ? language === 'hi'
                        ? `"${searchQuery.length > 22 ? searchQuery.slice(0, 22) + '…' : searchQuery}" से मेल खाती सेवाएं`
                        : `Services matching "${searchQuery.length > 22 ? searchQuery.slice(0, 22) + '…' : searchQuery}"`
                      : language === 'hi'
                      ? `${locationQuery} में टॉप रेटेड सेवाएं`
                      : `Top rated services in ${locationQuery}`}
                  </span>
                  <span style={{ fontSize: '0.6875rem', color: '#059669', fontWeight: 600, flexShrink: 0 }}>
                    📍 {locationQuery}
                  </span>
                </div>

                {/* Service Items */}
                {heroSuggestions.length > 0 ? (
                  heroSuggestions.slice(0, 6).map((item, idx) => {
                    const isHighlighted = highlightedIndex === idx;
                    return (
                      <div
                        key={item.id}
                        className={`sh-search-suggestion-item ${isHighlighted ? 'active' : ''}`}
                        onClick={() => handleSelectSuggestion(item)}
                        style={{
                          padding: '9px 12px',
                          borderRadius: 12,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                          <div
                            style={{
                              width: 30,
                              height: 30,
                              borderRadius: 8,
                              backgroundColor: isHighlighted ? 'var(--sh-primary)' : 'rgba(225, 29, 72, 0.08)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: isHighlighted ? '#FFFFFF' : 'var(--sh-primary)',
                              flexShrink: 0,
                              transition: 'all 0.15s ease',
                            }}
                          >
                            <Sparkles size={14} />
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div
                              style={{
                                fontWeight: 600,
                                fontSize: '0.875rem',
                                color: isHighlighted ? 'var(--sh-primary)' : 'var(--sh-text-primary)',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                            >
                              {item.name}
                            </div>
                            <div className="sh-suggestion-category-tag" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span>{item.categoryName}</span>
                              {item.localProviderCount !== undefined && item.localProviderCount > 0 && (
                                <span style={{ color: '#059669', fontWeight: 700 }}>
                                  • {item.localProviderCount} pros in {locationQuery}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        {item.basePrice && (
                          <div className="sh-suggestion-price" style={{ flexShrink: 0, paddingLeft: 8 }}>
                            ₹{item.basePrice}
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div style={{ padding: '16px', fontSize: '0.84rem', color: 'var(--sh-text-muted)', textAlign: 'center' }}>
                    {language === 'hi'
                      ? `"${searchQuery}" के लिए कोई सटीक सेवा नहीं मिली। पूरा कैटलॉग देखने के लिए खोजें दबाएं।`
                      : `No direct matches for "${searchQuery}". Press Search to browse all services.`}
                  </div>
                )}

                {/* AI Assistant Instant Query Pill */}
                {searchQuery.trim() && (
                  <div
                    className="sh-search-suggestion-item"
                    style={{
                      borderTop: '1px dashed var(--sh-border)',
                      marginTop: 6,
                      paddingTop: 8,
                      backgroundColor: 'var(--sh-primary-light, #FFF1F2)',
                      borderRadius: 12,
                    }}
                    onClick={() => {
                      setIsSearchFocused(false);
                      window.dispatchEvent(
                        new CustomEvent('open-servicehub-chatbot', {
                          detail: { query: searchQuery, autoSend: true },
                        })
                      );
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div
                        style={{
                          width: 26,
                          height: 26,
                          borderRadius: '50%',
                          backgroundColor: 'var(--sh-primary)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Bot size={13} color="#FFFFFF" />
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.84rem', color: 'var(--sh-primary)' }}>
                          {language === 'hi' ? `AI Assistant से पूछें: "${searchQuery}"` : `Ask ServiceHub Assistant: "${searchQuery}"`}
                        </div>
                        <div className="sh-suggestion-category-tag" style={{ color: 'var(--sh-primary)', fontSize: '0.65rem' }}>
                          Instant Answer & Smart Specialist Matching
                        </div>
                      </div>
                    </div>
                    <ArrowRight size={14} color="var(--sh-primary)" />
                  </div>
                )}

                {/* Bottom Enter Key Helper */}
                <div
                  style={{
                    borderTop: '1px solid var(--sh-border, #E2E8F0)',
                    marginTop: 6,
                    paddingTop: 8,
                    paddingLeft: 8,
                    paddingRight: 8,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.7rem',
                    color: 'var(--sh-text-muted, #94A3B8)',
                  }}
                >
                  <span>Press ↵ to view all matching results in {locationQuery}</span>
                  <button
                    type="submit"
                    onClick={(e) => handleSearchSubmit(e)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--sh-primary, #E11D48)',
                      fontWeight: 700,
                      cursor: 'pointer',
                      fontSize: '0.72rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <span>Search All</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 4 Interactive Enterprise Trust Cards */}
          <div className="sh-hero-trust-chips-row">
            <button
              type="button"
              onClick={() => setActiveTrustModalTab('VERIFICATION')}
              className="sh-hero-trust-chip"
              title={language === 'hi' ? 'सत्यापन मानक देखें' : 'Click to view 5-Step Verification Standards'}
            >
              <ShieldCheck size={16} strokeWidth={2.2} />
              <span>Verified Professionals</span>
              <span className="sh-trust-card-pill">{language === 'hi' ? 'जरूरी जांच' : '5-Tier Vetted'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTrustModalTab('PAYMENT')}
              className="sh-hero-trust-chip"
              title={language === 'hi' ? 'एस्क्रो सुरक्षा देखें' : 'Click to view Escrow Payment Protection'}
            >
              <CreditCard size={15} strokeWidth={2.2} />
              <span>{language === 'hi' ? 'सुरक्षित Payment' : 'Secure Payments'}</span>
              <span className="sh-trust-card-pill">{language === 'hi' ? '100% सुरक्षित' : 'Escrow Safe'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTrustModalTab('SUPPORT')}
              className="sh-hero-trust-chip"
              title={language === 'hi' ? '24/7 सहायता हेल्पलाइन देखें' : 'Click to view 24/7 Helpline & Concierge Details'}
            >
              <Headphones size={15} strokeWidth={2.2} />
              <span>{language === 'hi' ? '24/7 Customer Support' : '24/7 Support'}</span>
              <span className="sh-trust-card-pill">1800 Helpline</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTrustModalTab('BOOKING')}
              className="sh-hero-trust-chip"
              title={language === 'hi' ? '60-सेकंड बुकिंग प्रक्रिया देखें' : 'Click to view 60-Second Express Booking Process'}
            >
              <Calendar size={15} strokeWidth={2.2} />
              <span>{language === 'hi' ? 'आसान और तेज़ Booking' : 'Easy Booking'}</span>
              <span className="sh-trust-card-pill">{language === 'hi' ? 'Quick Slots' : '2-Hr Slot'}</span>
            </button>
          </div>
        </div>

        {/* Right Column: Flush Photo Edge-to-Edge with Modern Curved Arch */}
        <div className="sh-hero-exact-image-col">
          <img
            src="https://res.cloudinary.com/cevbjkcc/image/upload/v1798301695/servicehub/static/hero-service-pro.jpg"
            alt="ServiceHub Professional and Homeowner"
            className="sh-hero-exact-img"
            loading="eager"
          />
        </div>
      </div>
    </div>
  </section>
);
};

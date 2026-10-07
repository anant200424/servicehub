import React from 'react';
import {
  Search,
  X,
  ChevronRight,
  Calendar,
  DollarSign,
  ShieldCheck,
  Activity,
  TrendingUp,
  Layers,
  Users,
  Settings,
  Sparkles,
} from 'lucide-react';

export interface AdminHeaderSearchProps {
  searchContainerRef: React.RefObject<HTMLDivElement | null>;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  isDark: boolean;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  language: string;
  searchResults: any[];
  setBookingsPage: (p: number) => void;
  setUsersPage: (p: number) => void;
  setProvidersPage: (p: number) => void;
  setServicesPage: (p: number) => void;
  setAuditPage: (p: number) => void;
  setActiveTab?: (tab: string) => void;
}

export const AdminHeaderSearch: React.FC<AdminHeaderSearchProps> = ({
  searchContainerRef,
  searchInputRef,
  isDark,
  isSearchOpen,
  setIsSearchOpen,
  searchQuery,
  setSearchQuery,
  language,
  searchResults,
  setBookingsPage,
  setUsersPage,
  setProvidersPage,
  setServicesPage,
  setAuditPage,
  setActiveTab,
}) => {
  const quickNavItems = [
    {
      key: 'BOOKINGS',
      title: language === 'hi' ? 'बुकिंग और ऑर्डर्स' : 'Bookings & Orders Dispatch',
      subtitle: language === 'hi' ? 'आगमन स्लॉट, स्थिति व ओटीपी सत्यापन' : 'Live customer bookings, slot schedules & dispatch',
      icon: Calendar,
      color: '#E11D48',
      bg: isDark ? 'rgba(225, 29, 72, 0.15)' : '#FFF1F2',
    },
    {
      key: 'TRANSACTIONS',
      title: language === 'hi' ? 'भुगतान और वित्तीय लेजर' : 'Payment Ledger & Audits',
      subtitle: language === 'hi' ? 'लेन-देन, प्लेटफ़ॉर्म कट व जीएसटी चालान' : 'Platform transactions, fee cuts & GST invoices',
      icon: DollarSign,
      color: '#2563EB',
      bg: isDark ? 'rgba(37, 99, 235, 0.15)' : '#EFF6FF',
    },
    {
      key: 'PROVIDERS',
      title: language === 'hi' ? 'सेवा विशेषज्ञ और केवाईसी' : 'Service Specialists & Partners',
      subtitle: language === 'hi' ? 'सत्यापित विशेषज्ञ, केवाईसी व प्रदर्शन' : 'Specialist directory, verification & partner rating',
      icon: ShieldCheck,
      color: '#059669',
      bg: isDark ? 'rgba(5, 150, 105, 0.15)' : '#ECFDF5',
    },
    {
      key: 'USERS',
      title: language === 'hi' ? 'ग्राहक और उपयोगकर्ता' : 'Client & Customer Directory',
      subtitle: language === 'hi' ? 'पंजीकृत उपयोगकर्ता, खाते व इतिहास' : 'Registered clients, customer 360 & history',
      icon: Users,
      color: '#7C3AED',
      bg: isDark ? 'rgba(124, 58, 237, 0.15)' : '#F5F3FF',
    },
    {
      key: 'OPERATIONS',
      title: language === 'hi' ? 'ऑपरेशंस और एसएलए अलर्ट' : 'Operations & SLA Center',
      subtitle: language === 'hi' ? 'टेलीमेट्री, सिस्टम हेल्थ व बैकग्राउंड जॉब्स' : 'Infrastructure health, live SLA triage & queue',
      icon: Activity,
      color: '#D97706',
      bg: isDark ? 'rgba(217, 119, 6, 0.15)' : '#FFFBEB',
    },
    {
      key: 'CATALOG',
      title: language === 'hi' ? 'कैटलॉग और सेवा मूल्य' : 'Marketplace Service Catalog',
      subtitle: language === 'hi' ? 'श्रेणियां, सेवाएं व बेस मूल्य निर्धारण' : 'Service categories, tier rates & availability',
      icon: Layers,
      color: '#0284C7',
      bg: isDark ? 'rgba(2, 132, 199, 0.15)' : '#F0F9FF',
    },
  ];

  const suggestedQueries = [
    'Deep Cleaning',
    'AC Jet Pump',
    'Rahul Sharma',
    'Switchboard Repair',
    'TXN-2026',
  ];

  const handleQuickNav = (tabKey: string) => {
    if (setActiveTab) {
      setActiveTab(tabKey);
    }
    setIsSearchOpen(false);
  };

  const handleSelectSuggested = (text: string) => {
    setSearchQuery(text);
    searchInputRef.current?.focus();
  };

  return (
    <div
      ref={searchContainerRef}
      className="sh-admin-search-wrapper"
      style={{
        position: 'relative',
        flex: 1,
        minWidth: 0,
        maxWidth: 320,
      }}
    >
      {/* Search Input Box */}
      <div
        className={`sh-admin-search-box ${isSearchOpen ? 'is-focused' : ''}`}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          backgroundColor: isDark
            ? (isSearchOpen ? '#0F172A' : '#1E293B')
            : (isSearchOpen ? '#FFFFFF' : '#F8FAFC'),
          border: isDark
            ? (isSearchOpen ? '1px solid rgba(255, 255, 255, 0.22)' : '1px solid rgba(255, 255, 255, 0.1)')
            : (isSearchOpen ? '1px solid #CBD5E1' : '1px solid #E2E8F0'),
          borderRadius: 8,
          padding: '0 10px',
          height: 36,
          width: '100%',
          maxWidth: isSearchOpen || searchQuery ? 320 : 260,
          transition: 'all 0.18s ease',
          boxShadow: isSearchOpen
            ? (isDark ? '0 1px 3px rgba(0,0,0,0.5)' : '0 1px 2px rgba(15, 23, 42, 0.05), 0 0 0 2px rgba(15, 23, 42, 0.04)')
            : 'none',
          boxSizing: 'border-box',
        }}
      >
        <Search
          size={15}
          color={isDark ? (isSearchOpen ? '#F1F5F9' : '#94A3B8') : (isSearchOpen ? '#0F172A' : '#64748B')}
          style={{ flexShrink: 0, transition: 'color 0.15s ease' }}
        />

        <input
          ref={searchInputRef}
          type="text"
          placeholder={language === 'hi' ? 'प्लेटफ़ॉर्म में खोजें...' : 'Search platform...'}
          value={searchQuery}
          maxLength={50}
          title="Search platform (Ctrl+K)"
          onFocus={() => setIsSearchOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setIsSearchOpen(false);
              searchInputRef.current?.blur();
            }
          }}
          onChange={(e) => {
            const limitedVal = e.target.value.slice(0, 50);
            setSearchQuery(limitedVal);
            setIsSearchOpen(true);
            setBookingsPage(1);
            setUsersPage(1);
            setProvidersPage(1);
            setServicesPage(1);
            setAuditPage(1);
          }}
          style={{
            border: 'none',
            outline: 'none',
            background: 'transparent',
            backgroundColor: 'transparent',
            fontSize: '0.8125rem',
            color: isDark ? '#F8FAFC' : '#0F172A',
            width: '100%',
            height: '24px',
            lineHeight: '24px',
            padding: 0,
            paddingRight: searchQuery ? 40 : 36,
            margin: 0,
            boxSizing: 'border-box',
          }}
        />

        {/* Right shortcut or clear button */}
        {searchQuery ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)' }}>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setBookingsPage(1);
                setUsersPage(1);
                setProvidersPage(1);
                setServicesPage(1);
                setAuditPage(1);
                searchInputRef.current?.focus();
              }}
              style={{
                background: isDark ? 'rgba(255, 255, 255, 0.08)' : '#F1F5F9',
                border: 'none',
                borderRadius: 4,
                color: isDark ? '#CBD5E1' : '#64748B',
                cursor: 'pointer',
                padding: '2px 4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              title="Clear search"
            >
              <X size={12} />
            </button>
          </div>
        ) : (
          <div className="sh-admin-search-kbd" style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
            <span
              style={{
                fontSize: '0.625rem',
                fontWeight: 700,
                padding: '2px 5px',
                borderRadius: 4,
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#F1F5F9',
                border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #E2E8F0',
                color: isDark ? '#94A3B8' : '#64748B',
                lineHeight: 1,
                fontFamily: 'ui-monospace, monospace',
              }}
            >
              Ctrl K
            </span>
          </div>
        )}
      </div>

      {/* Enterprise Command Palette Dropdown */}
      {isSearchOpen && (
        <div
          className="sh-admin-search-dropdown"
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            right: 0,
            width: 440,
            maxWidth: 'calc(100vw - 32px)',
            maxHeight: 460,
            overflowY: 'auto',
            backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
            border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
            borderRadius: 12,
            boxShadow: isDark
              ? '0 20px 40px -10px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(255, 255, 255, 0.06)'
              : '0 16px 36px -8px rgba(15, 23, 42, 0.12), 0 0 0 1px rgba(0, 0, 0, 0.04)',
            zIndex: 1200,
          }}
        >
          {/* Dropdown Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '9px 14px',
              borderBottom: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9',
              backgroundColor: isDark ? 'rgba(15, 23, 42, 0.95)' : '#F8FAFC',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', color: isDark ? '#94A3B8' : '#475569' }}>
                {searchQuery.trim().length >= 2
                  ? (language === 'hi' ? 'खोज परिणाम' : 'SEARCH RESULTS')
                  : (language === 'hi' ? 'त्वरित नेविगेशन' : 'COMMAND PALETTE')}
              </span>
            </div>
            <span style={{ fontSize: '0.675rem', color: isDark ? '#94A3B8' : '#64748B', fontWeight: 600 }}>
              {searchQuery.trim().length >= 2
                ? `${searchResults.reduce((acc, g) => acc + g.items.length, 0)} results`
                : 'Instant Jump'}
            </span>
          </div>

          {/* Dropdown Content */}
          <div style={{ padding: '6px 0', maxHeight: 360, overflowY: 'auto' }}>
            {/* Case A: User hasn't typed anything yet -> Show Quick Navigation & Suggestions */}
            {searchQuery.trim().length === 0 && (
              <div>
                <div style={{ padding: '6px 14px 2px 14px', fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: isDark ? '#64748B' : '#94A3B8' }}>
                  {language === 'hi' ? 'मॉड्यूल शॉर्टकट' : 'PLATFORM MODULES'}
                </div>

                {quickNavItems.map((nav) => {
                  const NavIcon = nav.icon;
                  return (
                    <div
                      key={nav.key}
                      onClick={() => handleQuickNav(nav.key)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        padding: '8px 14px',
                        cursor: 'pointer',
                        transition: 'background-color 0.12s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = isDark ? 'rgba(255, 255, 255, 0.05)' : '#F8FAFC';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }}
                    >
                      <div
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: 6,
                          backgroundColor: nav.bg,
                          color: nav.color,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <NavIcon size={16} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: isDark ? '#F1F5F9' : '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {nav.title}
                        </div>
                        <div style={{ fontSize: '0.70rem', color: isDark ? '#94A3B8' : '#64748B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {nav.subtitle}
                        </div>
                      </div>
                      <ChevronRight size={14} color={isDark ? '#64748B' : '#CBD5E1'} style={{ flexShrink: 0 }} />
                    </div>
                  );
                })}

                {/* Popular Search Suggestions */}
                <div style={{ padding: '10px 14px 6px 14px', borderTop: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9', marginTop: 4 }}>
                  <div style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: isDark ? '#64748B' : '#94A3B8', marginBottom: 6 }}>
                    {language === 'hi' ? 'सुझाई गई खोजें' : 'POPULAR SEARCHES'}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {suggestedQueries.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => handleSelectSuggested(tag)}
                        style={{
                          fontSize: '0.72rem',
                          fontWeight: 500,
                          padding: '3px 8px',
                          borderRadius: 6,
                          backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : '#F1F5F9',
                          border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
                          color: isDark ? '#CBD5E1' : '#334155',
                          cursor: 'pointer',
                          transition: 'all 0.12s ease',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = isDark ? 'rgba(225, 29, 72, 0.15)' : '#FFF1F2';
                          e.currentTarget.style.color = '#E11D48';
                          e.currentTarget.style.borderColor = '#FECDD3';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = isDark ? 'rgba(255, 255, 255, 0.05)' : '#F1F5F9';
                          e.currentTarget.style.color = isDark ? '#CBD5E1' : '#334155';
                          e.currentTarget.style.borderColor = isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0';
                        }}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Case B: User typed only 1 character */}
            {searchQuery.trim().length === 1 && (
              <div style={{ padding: '24px 20px', textAlign: 'center' }}>
                <Search size={18} color={isDark ? '#64748B' : '#94A3B8'} style={{ margin: '0 auto 8px auto' }} />
                <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: isDark ? '#F1F5F9' : '#1E293B', marginBottom: 2 }}>
                  {language === 'hi' ? 'खोज जारी रखें...' : 'Keep typing...'}
                </div>
                <div style={{ fontSize: '0.72rem', color: isDark ? '#94A3B8' : '#64748B' }}>
                  {language === 'hi' ? 'ग्राहक, विशेषज्ञ या बुकिंग खोजने के लिए कम से कम 2 अक्षर दर्ज करें।' : 'Enter at least 2 characters to search across bookings, clients, and services.'}
                </div>
              </div>
            )}

            {/* Case C: User typed 2+ chars and 0 results found */}
            {searchQuery.trim().length >= 2 && searchResults.length === 0 && (
              <div style={{ padding: '28px 20px', textAlign: 'center' }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', backgroundColor: isDark ? '#1E293B' : '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px auto', color: '#94A3B8' }}>
                  <Search size={16} />
                </div>
                <div style={{ fontWeight: 600, fontSize: '0.84rem', color: isDark ? '#F1F5F9' : '#1E293B', marginBottom: 4 }}>
                  {language === 'hi' ? 'कोई मेल नहीं मिला' : 'No matching records found'}
                </div>
                <div style={{ fontSize: '0.72rem', color: isDark ? '#94A3B8' : '#64748B', maxWidth: 300, margin: '0 auto' }}>
                  {language === 'hi'
                    ? `"${searchQuery}" के लिए कोई रिकॉर्ड नहीं मिला। ग्राहक, विशेषज्ञ या बुकिंग आईडी खोजें।`
                    : `No records matched "${searchQuery}". Try searching by customer name, order number, or specialist.`}
                </div>
              </div>
            )}

            {/* Case D: Results found */}
            {searchQuery.trim().length >= 2 && searchResults.length > 0 && (
              searchResults.map((group: any, groupIdx: number) => (
                <div key={groupIdx} style={{ marginBottom: 6 }}>
                  <div className="sh-search-palette-group-title" style={{ padding: '6px 14px 2px 14px', fontSize: '0.65rem', fontWeight: 700, color: isDark ? '#64748B' : '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    <span>{group.category}</span>
                  </div>
                  {group.items.map((item: any) => {
                    const ItemIcon = item.icon;
                    return (
                      <div
                        key={item.id}
                        className="sh-search-palette-item"
                        onClick={item.action}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                          padding: '8px 14px',
                          cursor: 'pointer',
                        }}
                      >
                        <div
                          style={{
                            width: 30,
                            height: 30,
                            borderRadius: 6,
                            backgroundColor: item.iconBg,
                            color: item.iconColor,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <ItemIcon size={15} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: isDark ? '#F8FAFC' : '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {item.title}
                            </span>
                            {item.badge && (
                              <span
                                style={{
                                  fontSize: '0.60rem',
                                  fontWeight: 700,
                                  padding: '1px 5px',
                                  borderRadius: 4,
                                  backgroundColor: item.iconBg,
                                  color: item.iconColor,
                                  letterSpacing: '0.03em',
                                  flexShrink: 0,
                                }}
                              >
                                {item.badge}
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: '0.70rem', color: isDark ? '#94A3B8' : '#64748B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: 1 }}>
                            {item.subtitle}
                          </div>
                        </div>
                        <ChevronRight size={14} color={isDark ? '#64748B' : '#CBD5E1'} style={{ flexShrink: 0 }} />
                      </div>
                    );
                  })}
                </div>
              ))
            )}
          </div>

          {/* Dropdown Keyboard Hints Footer */}
          <div
            style={{
              padding: '7px 14px',
              borderTop: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9',
              backgroundColor: isDark ? 'rgba(15, 23, 42, 0.95)' : '#F8FAFC',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '0.675rem',
              color: isDark ? '#94A3B8' : '#64748B',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span><kbd className="sh-search-kbd-chip">ESC</kbd> to close</span>
              <span>•</span>
              <span><kbd className="sh-search-kbd-chip">↵</kbd> to jump</span>
            </div>
            <span style={{ fontSize: '0.625rem', letterSpacing: '0.02em', color: isDark ? '#64748B' : '#94A3B8' }}>
              ServiceHub Discovery
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

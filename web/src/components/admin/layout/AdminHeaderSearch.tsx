import React from 'react';
import { Search, X, Sparkles, ChevronRight } from 'lucide-react';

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
}) => {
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
      <div
        className={`sh-admin-search-box ${isSearchOpen ? 'is-focused' : ''}`}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          backgroundColor: isDark ? (isSearchOpen ? '#0F172A' : '#1E293B') : (isSearchOpen ? '#FFFFFF' : '#F8FAFC'),
          border: isSearchOpen
            ? '1.5px solid #6366F1'
            : isDark ? '1px solid #334155' : '1px solid #CBD5E1',
          borderRadius: 9999,
          padding: '6px 12px 6px 14px',
          width: '100%',
          maxWidth: isSearchOpen || searchQuery ? 310 : 250,
          transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
          boxShadow: isSearchOpen
            ? '0 0 0 3px rgba(99, 102, 241, 0.18), 0 4px 12px rgba(0,0,0,0.08)'
            : 'none',
        }}
      >
        <Search size={15} color={isSearchOpen ? '#6366F1' : '#94A3B8'} style={{ flexShrink: 0, transition: 'color 0.2s ease' }} />
        <input
          ref={searchInputRef}
          type="text"
          placeholder={language === 'hi' ? 'खोजें (ग्राहक, विशेषज्ञ, ऑर्डर्स)...' : 'Search dashboard (clients, orders)...'}
          value={searchQuery}
          maxLength={50}
          title="Search query across all modules (Ctrl+K)"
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
            fontSize: '0.8125rem',
            color: isDark ? '#F8FAFC' : '#1E293B',
            width: '100%',
            paddingRight: searchQuery ? 46 : 40,
          }}
        />

        {/* Right controls inside input: counter + clear OR shortcut badge */}
        {searchQuery ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)' }}>
            <span style={{ fontSize: '0.65rem', color: '#94A3B8', fontWeight: 600 }}>
              {searchQuery.length}/50
            </span>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setBookingsPage(1);
                setUsersPage(1);
                setProvidersPage(1);
                setServicesPage(1);
                setAuditPage(1);
              }}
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
              <X size={13} />
            </button>
          </div>
        ) : (
          <div style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
            <span className="sh-search-kbd-chip">Ctrl K</span>
          </div>
        )}
      </div>

      {/* Enterprise Search & Command Palette Dropdown */}
      {isSearchOpen && (
        <div className="sh-admin-search-dropdown">
          {/* Dropdown Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 14px',
              borderBottom: isDark ? '1px solid #334155' : '1px solid #F1F5F9',
              backgroundColor: isDark ? 'rgba(30, 41, 59, 0.6)' : 'rgba(248, 250, 252, 0.8)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.72rem', fontWeight: 800, color: '#6366F1', letterSpacing: '0.04em' }}>
              <Sparkles size={13} />
              <span>{language === 'hi' ? 'ग्लोबल डैशबोर्ड खोज' : 'GLOBAL DASHBOARD DISCOVERY'}</span>
            </div>
            <span style={{ fontSize: '0.68rem', color: '#94A3B8', fontWeight: 600 }}>
              {searchQuery ? `${searchResults.reduce((acc, g) => acc + g.items.length, 0)} results` : 'Instant Access'}
            </span>
          </div>

          {/* Dropdown Results Body */}
          <div style={{ padding: '6px 0', maxHeight: 360, overflowY: 'auto' }}>
            {searchResults.length === 0 ? (
              <div style={{ padding: '28px 20px', textAlign: 'center' }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', backgroundColor: isDark ? '#334155' : '#F1F5F9', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px auto', color: '#94A3B8' }}>
                  <Search size={18} />
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.875rem', color: isDark ? '#F1F5F9' : '#1E293B', marginBottom: 4 }}>
                  {language === 'hi' ? 'कोई मेल नहीं मिला' : 'No matching results found'}
                </div>
                <div style={{ fontSize: '0.75rem', color: '#94A3B8', maxWidth: 300, margin: '0 auto' }}>
                  {language === 'hi' ? `"${searchQuery}" के लिए कोई रिकॉर्ड नहीं मिला। ग्राहक, विशेषज्ञ या बुकिंग आईडी खोजें।` : `No records matched "${searchQuery}". Try searching for client names, email, phone, or service categories.`}
                </div>
              </div>
            ) : (
              searchResults.map((group: any, groupIdx: number) => (
                <div key={groupIdx} style={{ marginBottom: 6 }}>
                  <div className="sh-search-palette-group-title">
                    <span>{group.category}</span>
                  </div>
                  {group.items.map((item: any) => {
                    const ItemIcon = item.icon;
                    return (
                      <div
                        key={item.id}
                        className="sh-search-palette-item"
                        onClick={item.action}
                      >
                        <div
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: 8,
                            backgroundColor: item.iconBg,
                            color: item.iconColor,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <ItemIcon size={16} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {item.title}
                            </span>
                            {item.badge && (
                              <span
                                style={{
                                  fontSize: '0.62rem',
                                  fontWeight: 800,
                                  padding: '2px 6px',
                                  borderRadius: 4,
                                  backgroundColor: item.iconBg,
                                  color: item.iconColor,
                                  letterSpacing: '0.04em',
                                  flexShrink: 0,
                                }}
                              >
                                {item.badge}
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: '0.72rem', color: '#94A3B8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: 1 }}>
                            {item.subtitle}
                          </div>
                        </div>
                        <ChevronRight size={14} color="#94A3B8" style={{ flexShrink: 0 }} />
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
              padding: '8px 14px',
              borderTop: isDark ? '1px solid #334155' : '1px solid #F1F5F9',
              backgroundColor: isDark ? 'rgba(30, 41, 59, 0.4)' : 'rgba(248, 250, 252, 0.6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '0.68rem',
              color: '#94A3B8',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span><kbd className="sh-search-kbd-chip">ESC</kbd> to close</span>
              <span>•</span>
              <span><kbd className="sh-search-kbd-chip">↵</kbd> to select</span>
            </div>
            <span>Instant Live Discovery</span>
          </div>
        </div>
      )}
    </div>
  );
};

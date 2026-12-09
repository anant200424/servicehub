import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, ChevronDown, Check, X, Sparkles } from 'lucide-react';
import {
  SUPPORTED_LOCATIONS,
  normalizeSearchQuery,
  validateSearchQuery,
  getSelectedLocation,
  setSelectedLocation,
  subscribeToLocationChanges,
  getSearchSuggestions,
  SearchSuggestion,
} from '../../services/searchService.js';
import { useThemeLanguage } from '../../context/ThemeLanguageContext.js';

interface HeaderSearchProps {
  onNavigate: (route: string, params?: any) => void;
  className?: string;
}

export const HeaderSearch: React.FC<HeaderSearchProps> = ({ onNavigate, className }) => {
  const { language } = useThemeLanguage();
  const [query, setQuery] = useState('');
  const [currentLocation, setCurrentLocation] = useState<string>(getSelectedLocation);
  const [isCityDropdownOpen, setIsCityDropdownOpen] = useState(false);
  const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const cityDropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync location with global context
  useEffect(() => {
    return subscribeToLocationChanges((loc) => {
      setCurrentLocation(loc);
    });
  }, []);

  // Fetch suggestions with debouncing
  useEffect(() => {
    let isCancelled = false;
    const timer = setTimeout(async () => {
      if (isSuggestionsOpen) {
        setIsLoadingSuggestions(true);
        try {
          const res = await getSearchSuggestions(query, currentLocation);
          if (!isCancelled) {
            setSuggestions(res);
            setHighlightedIndex(-1);
          }
        } catch {
          if (!isCancelled) setSuggestions([]);
        } finally {
          if (!isCancelled) setIsLoadingSuggestions(false);
        }
      }
    }, 180);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [query, isSuggestionsOpen, currentLocation]);

  // Click outside listener
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsSuggestionsOpen(false);
        setIsCityDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCitySelect = (city: string) => {
    setSelectedLocation(city);
    setCurrentLocation(city);
    setIsCityDropdownOpen(false);
  };

  const executeSearch = (forcedQuery?: string) => {
    const raw = forcedQuery !== undefined ? forcedQuery : query;
    const { normalizedQuery } = validateSearchQuery(raw);
    setIsSuggestionsOpen(false);
    setIsCityDropdownOpen(false);

    // Broadcast for active in-page listeners
    window.dispatchEvent(
      new CustomEvent('sh-search-query', {
        detail: { search: normalizedQuery, location: currentLocation },
      })
    );

    // Navigate to shared Service Results page
    onNavigate('services', {
      search: normalizedQuery,
      location: currentLocation,
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isSuggestionsOpen) {
        setIsSuggestionsOpen(true);
        return;
      }
      if (suggestions.length > 0) {
        setHighlightedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (suggestions.length > 0) {
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (isSuggestionsOpen && highlightedIndex >= 0 && suggestions[highlightedIndex]) {
        const item = suggestions[highlightedIndex];
        setIsSuggestionsOpen(false);
        // Navigate using genuine identifier
        onNavigate('service-detail', { id: item.id });
      } else {
        executeSearch();
      }
    } else if (e.key === 'Escape') {
      setIsSuggestionsOpen(false);
      setIsCityDropdownOpen(false);
    }
  };

  const handleSelectSuggestion = (item: SearchSuggestion) => {
    setIsSuggestionsOpen(false);
    // Real identifier routing directly to service details
    onNavigate('service-detail', { id: item.id });
  };

  return (
    <div
      ref={containerRef}
      className={`sh-header-search-container ${className || ''}`}
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
      }}
    >
      <form
        id="header-search-form"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          executeSearch();
        }}
        style={{
          display: 'flex',
          alignItems: 'center',
          backgroundColor: isInputFocused ? 'var(--sh-bg-surface, #FFFFFF)' : 'var(--sh-bg-canvas, #F8FAFC)',
          border: isInputFocused ? '1px solid var(--sh-primary, #E11D48)' : '1px solid var(--sh-border, #E2E8F0)',
          borderRadius: 9999,
          padding: '3px 4px 3px 10px',
          gap: 4,
          boxShadow: isInputFocused
            ? '0 0 0 3px rgba(225, 29, 72, 0.12), 0 2px 6px rgba(0, 0, 0, 0.04)'
            : '0 1px 2px rgba(0, 0, 0, 0.03)',
          transition: 'all 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* 1. Global Service Discovery Query Input */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Search
            size={13}
            color={isInputFocused ? 'var(--sh-primary, #E11D48)' : '#94A3B8'}
            style={{ flexShrink: 0, transition: 'color 0.2s ease' }}
          />
          <input
            ref={inputRef}
            type="text"
            id="header-search-input"
            name="headerSearch"
            value={query}
            placeholder={language === 'hi' ? 'खोजें...' : 'Search services...'}
            autoComplete="off"
            maxLength={60}
            onChange={(e) => {
              const val = e.target.value;
              // Clean input: strip dangerous HTML tags and limit length
              const sanitized = val.replace(/[<>]/g, '').slice(0, 60);
              setQuery(sanitized);
              if (!isSuggestionsOpen) setIsSuggestionsOpen(true);
            }}
            onFocus={() => {
              setIsInputFocused(true);
              setIsSuggestionsOpen(true);
            }}
            onBlur={() => setIsInputFocused(false)}
            onKeyDown={handleKeyDown}
            style={{
              border: 'none',
              outline: 'none',
              background: 'transparent',
              fontSize: '0.8125rem',
              color: 'var(--sh-text-primary, #0F172A)',
              width: isInputFocused || query ? 160 : 110,
              minWidth: 60,
              maxWidth: 220,
              fontWeight: 500,
              transition: 'width 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            aria-label="Search for services"
            title="Global service discovery"
          />

          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                if (inputRef.current) inputRef.current.focus();
              }}
              style={{
                background: 'none',
                border: 'none',
                padding: 2,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                color: '#94A3B8',
              }}
              title="Clear query"
            >
              <X size={12} />
            </button>
          )}
        </div>

        {/* Clean Vertical Divider */}
        <div style={{ width: 1, height: 16, backgroundColor: 'var(--sh-border, #E2E8F0)', flexShrink: 0 }} />

        {/* 2. Global Location Selector Context */}
        <div style={{ position: 'relative' }} ref={cityDropdownRef}>
          <button
            type="button"
            id="header-location-selector-btn"
            onClick={(e) => {
              e.stopPropagation();
              setIsSuggestionsOpen(false);
              setIsCityDropdownOpen((prev) => !prev);
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              border: 'none',
              background: isCityDropdownOpen ? 'var(--sh-primary-light, #FFF1F2)' : 'transparent',
              color: isCityDropdownOpen ? 'var(--sh-primary, #E11D48)' : 'var(--sh-text-secondary, #475569)',
              cursor: 'pointer',
              padding: '3px 6px',
              borderRadius: 6,
              fontSize: '0.78rem',
              fontWeight: 600,
              transition: 'all 0.15s ease',
            }}
            title="Change service location"
            aria-haspopup="listbox"
            aria-expanded={isCityDropdownOpen}
          >
            <MapPin size={11} color={isCityDropdownOpen ? 'var(--sh-primary, #E11D48)' : '#94A3B8'} />
            <span style={{ maxWidth: 76, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {currentLocation}
            </span>
            <ChevronDown
              size={11}
              style={{
                transform: isCityDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.18s ease',
              }}
            />
          </button>

          {/* Location Dropdown Menu */}
          {isCityDropdownOpen && (
            <div
              className="sh-header-location-dropdown"
              style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                right: 0,
                width: 195,
                backgroundColor: 'var(--sh-bg-surface, #FFFFFF)',
                border: '1px solid var(--sh-border, #E2E8F0)',
                borderRadius: '14px',
                boxShadow: '0 16px 36px -4px rgba(15, 23, 42, 0.18), 0 4px 12px rgba(0,0,0,0.06)',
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
                  padding: '6px 8px 4px',
                }}
              >
                {language === 'hi' ? 'Service City चुनें' : 'Service Location'}
              </div>
              {SUPPORTED_LOCATIONS.map((city) => {
                const isSelected = city === currentLocation;
                return (
                  <div
                    key={city}
                    onClick={() => handleCitySelect(city)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '7px 10px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '0.8125rem',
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
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                      <MapPin size={12} color={isSelected ? 'var(--sh-primary, #E11D48)' : '#94A3B8'} />
                      <span>{city}</span>
                    </div>
                    {isSelected && <Check size={13} color="var(--sh-primary, #E11D48)" strokeWidth={2.5} />}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 3. Compact Search Action Button */}
        <button
          type="submit"
          id="header-search-submit-btn"
          style={{
            background: 'linear-gradient(135deg, #E11D48 0%, #BE123C 100%)',
            border: 'none',
            color: '#FFFFFF',
            borderRadius: 9999,
            padding: '4px 10px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            fontSize: '0.75rem',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 2px 6px rgba(225, 29, 72, 0.25)',
            transition: 'all 0.15s ease',
            whiteSpace: 'nowrap',
          }}
          title="Search services"
        >
          <Search size={11} strokeWidth={2.5} />
          <span>{language === 'hi' ? 'खोजें' : 'Search'}</span>
        </button>
      </form>

      {/* 4. Live Service Autocomplete / Suggestions Dropdown */}
      {isSuggestionsOpen && (
        <div
          className="sh-header-search-suggestions"
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            right: 0,
            width: 360,
            maxWidth: 'calc(100vw - 32px)',
            backgroundColor: 'var(--sh-bg-surface, #FFFFFF)',
            border: '1px solid var(--sh-border, #E2E8F0)',
            borderRadius: 16,
            boxShadow: '0 20px 48px -8px rgba(15, 23, 42, 0.2), 0 4px 14px rgba(0,0,0,0.06)',
            padding: '10px 8px',
            zIndex: 1200,
            animation: 'shDropdownFade 0.16s ease',
            boxSizing: 'border-box',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              padding: '4px 10px 8px',
              fontSize: '0.6875rem',
              fontWeight: 700,
              color: 'var(--sh-text-muted, #94A3B8)',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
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
                query.trim()
                  ? language === 'hi'
                    ? `"${query}" के परिणाम`
                    : `Services matching "${query}"`
                  : undefined
              }
            >
              {query.trim()
                ? language === 'hi'
                  ? `"${query.length > 22 ? query.slice(0, 22) + '…' : query}" के परिणाम`
                  : `Services matching "${query.length > 22 ? query.slice(0, 22) + '…' : query}"`
                : language === 'hi'
                ? `लोकप्रिय सेवाएं (${currentLocation})`
                : `Popular in ${currentLocation}`}
            </span>
            {isLoadingSuggestions && (
              <span
                style={{
                  fontSize: '0.6875rem',
                  color: 'var(--sh-primary, #E11D48)',
                  fontWeight: 600,
                  flexShrink: 0,
                }}
              >
                Searching...
              </span>
            )}
          </div>

          {suggestions.length > 0 ? (
            suggestions.slice(0, 6).map((item, idx) => {
              const isHighlighted = highlightedIndex === idx;
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelectSuggestion(item)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 10px',
                    borderRadius: 10,
                    cursor: 'pointer',
                    backgroundColor: isHighlighted ? 'var(--sh-primary-light, #FFF1F2)' : 'transparent',
                    transition: 'all 0.12s ease',
                  }}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 8,
                        backgroundColor: 'rgba(225, 29, 72, 0.08)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--sh-primary, #E11D48)',
                        flexShrink: 0,
                      }}
                    >
                      <Sparkles size={13} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: '0.8125rem',
                          fontWeight: 600,
                          color: isHighlighted ? 'var(--sh-primary, #E11D48)' : 'var(--sh-text-primary, #0F172A)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {item.name}
                      </div>
                      <div
                        style={{
                          fontSize: '0.7rem',
                          color: 'var(--sh-text-muted, #94A3B8)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <span>{item.categoryName}</span>
                        {item.localProviderCount !== undefined && item.localProviderCount > 0 && (
                          <span style={{ color: '#059669', fontWeight: 600 }}>
                            • {item.localProviderCount} pros in {currentLocation}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {item.basePrice && (
                    <div
                      style={{
                        fontSize: '0.8125rem',
                        fontWeight: 700,
                        color: 'var(--sh-primary, #E11D48)',
                        paddingLeft: 8,
                        whiteSpace: 'nowrap',
                        flexShrink: 0,
                      }}
                    >
                      ₹{item.basePrice}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div
              style={{
                padding: '14px 10px',
                textAlign: 'center',
                fontSize: '0.8125rem',
                color: 'var(--sh-text-muted, #94A3B8)',
                overflowWrap: 'anywhere',
                wordBreak: 'break-word',
              }}
            >
              {language === 'hi'
                ? 'कोई सीधा परिणाम नहीं मिला। सभी परिणाम देखने के लिए Enter दबाएं।'
                : 'No direct matches. Press Enter to view all results.'}
            </div>
          )}

          {/* Enterprise Navigation Shortcut Footer */}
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
              fontSize: '0.6875rem',
              color: 'var(--sh-text-muted, #94A3B8)',
            }}
          >
            <span>
              <kbd style={{ padding: '1px 4px', border: '1px solid var(--sh-border)', borderRadius: 4, marginRight: 3 }}>↑</kbd>
              <kbd style={{ padding: '1px 4px', border: '1px solid var(--sh-border)', borderRadius: 4, marginRight: 4 }}>↓</kbd>
              to navigate
            </span>
            <button
              type="button"
              onClick={() => executeSearch()}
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
              <span>Search all results</span>
              <span>→</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

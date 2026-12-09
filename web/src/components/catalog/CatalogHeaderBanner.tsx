import React, { useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  ChevronDown,
  Check,
  SlidersHorizontal,
} from 'lucide-react';
import { SUPPORTED_LOCATIONS } from '../../services/searchService.js';
import { FilterState } from '../common/filters/filterTypes.js';

export interface CatalogHeaderBannerProps {
  language: string;
  isDark: boolean;
  t: (key: string, defaultVal: string) => string;
  filters: FilterState;
  categories: any[];
  selectedLocation: string;
  onLocationSelect: (loc: string) => void;
  filteredCount: number;
  activeFiltersCount: number;
  isDesktopSidebarVisible: boolean;
  onToggleDesktopSidebar: () => void;
  onOpenMobileDrawer: () => void;
}

export const CatalogHeaderBanner: React.FC<CatalogHeaderBannerProps> = ({
  language,
  isDark,
  t,
  filters,
  categories,
  selectedLocation,
  onLocationSelect,
  filteredCount,
  activeFiltersCount,
  isDesktopSidebarVisible,
  onToggleDesktopSidebar,
  onOpenMobileDrawer,
}) => {
  const [isLocationDropdownOpen, setIsLocationDropdownOpen] = useState(false);

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        flexWrap: 'wrap',
        gap: 16,
        marginBottom: 20,
      }}
    >
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <span
            style={{
              fontSize: '0.78rem',
              fontWeight: 800,
              color: '#E11D48',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            {language === 'hi' ? 'सेवा कैटलॉग एवं खोज' : 'Doorstep Catalog & Discovery'}
          </span>
          <span
            style={{
              fontSize: '0.68rem',
              fontWeight: 700,
              backgroundColor: 'rgba(16, 185, 129, 0.12)',
              color: '#10B981',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              padding: '1px 6px',
              borderRadius: 4,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <CheckCircle2 size={10} /> Escrow Protected
          </span>
        </div>

        <h1
          style={{
            fontSize: '1.95rem',
            fontWeight: 800,
            margin: '0 0 8px 0',
            color: isDark ? '#F8FAFC' : '#0F172A',
            letterSpacing: '-0.02em',
          }}
        >
          {filters.searchQuery ? (
            <>
              {language === 'hi' ? 'खोज परिणाम: ' : 'Services matching '}{' '}
              <span style={{ color: '#E11D48' }}>"{filters.searchQuery}"</span>
            </>
          ) : filters.selectedCategory !== 'all' ? (
            categories.find((c) => c.slug === filters.selectedCategory)?.name ||
            filters.selectedCategory.replace(/-/g, ' ').toUpperCase()
          ) : (
            t('services.heading', 'Discover Professional Doorstep Services')
          )}
        </h1>

        {/* Location Selector Pill */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              onClick={() => setIsLocationDropdownOpen((prev) => !prev)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '5px 12px',
                borderRadius: 9999,
                backgroundColor: isDark ? 'rgba(16, 185, 129, 0.15)' : '#ECFDF5',
                color: '#10B981',
                border: isDark ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid #A7F3D0',
                fontSize: '0.8rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
              title="Click to switch city"
            >
              <MapPin size={13} />
              <span>{selectedLocation}</span>
              <ChevronDown size={11} />
            </button>

            {isLocationDropdownOpen && (
              <div
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 6px)',
                  left: 0,
                  width: 180,
                  backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                  border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                  borderRadius: 12,
                  boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
                  padding: 6,
                  zIndex: 100,
                }}
              >
                <div style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#94A3B8', padding: '4px 8px', textTransform: 'uppercase' }}>
                  Select City
                </div>
                {SUPPORTED_LOCATIONS.map((loc) => {
                  const isSel = loc === selectedLocation;
                  return (
                    <div
                      key={loc}
                      onClick={() => {
                        onLocationSelect(loc);
                        setIsLocationDropdownOpen(false);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '6px 10px',
                        borderRadius: 6,
                        fontSize: '0.8125rem',
                        cursor: 'pointer',
                        fontWeight: isSel ? 700 : 500,
                        backgroundColor: isSel ? (isDark ? 'rgba(225, 29, 72, 0.2)' : '#FFF1F2') : 'transparent',
                        color: isSel ? '#E11D48' : isDark ? '#F1F5F9' : '#0F172A',
                      }}
                    >
                      <span>{loc}</span>
                      {isSel && <Check size={12} color="#E11D48" />}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <span style={{ fontSize: '0.8125rem', color: isDark ? '#94A3B8' : '#64748B' }}>
            • {filteredCount} {filteredCount === 1 ? 'service' : 'services'} available
          </span>

          {/* Desktop: Toggle Sidebar ("Hide Filters" / "Show Filters") like Airbnb/Amazon */}
          <button
            type="button"
            className="sh-desktop-filter-toggle"
            onClick={onToggleDesktopSidebar}
            style={{
              alignItems: 'center',
              gap: 6,
              padding: '6px 14px',
              borderRadius: 9999,
              backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
              color: isDark ? '#F1F5F9' : '#334155',
              border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
              fontSize: '0.78rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            <SlidersHorizontal size={13} />
            <span>
              {isDesktopSidebarVisible
                ? (language === 'hi' ? 'फ़िल्टर छुपाएं' : 'Hide Filters')
                : (language === 'hi' ? 'फ़िल्टर दिखाएं' : 'Show Filters')}
            </span>
            {activeFiltersCount > 0 && (
              <span
                style={{
                  backgroundColor: '#E11D48',
                  color: '#FFFFFF',
                  borderRadius: 999,
                  padding: '1px 6px',
                  fontSize: '0.6875rem',
                  fontWeight: 800,
                }}
              >
                {activeFiltersCount}
              </span>
            )}
          </button>

          {/* Mobile / Tablet (< 960px): Off-Canvas Drawer Trigger */}
          <button
            type="button"
            className="sh-mobile-filter-btn"
            onClick={onOpenMobileDrawer}
            style={{
              alignItems: 'center',
              gap: 6,
              padding: '6px 14px',
              borderRadius: 9999,
              backgroundColor: activeFiltersCount > 0 ? '#E11D48' : isDark ? '#1E293B' : '#F1F5F9',
              color: activeFiltersCount > 0 ? '#FFFFFF' : isDark ? '#F1F5F9' : '#334155',
              border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
              fontSize: '0.78rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <SlidersHorizontal size={13} />
            <span>{language === 'hi' ? 'फ़िल्टर' : 'Filters'}</span>
            {activeFiltersCount > 0 && <span>({activeFiltersCount})</span>}
          </button>
        </div>
      </div>
    </div>
  );
};

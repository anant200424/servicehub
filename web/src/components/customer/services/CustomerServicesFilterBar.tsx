import React from 'react';
import { Search, X, SlidersHorizontal, ArrowUpDown, RotateCcw } from 'lucide-react';
import { FilterState } from '../../common/filters/filterTypes.js';
import { ENTERPRISE_CATEGORIES } from '../../../data/customerServicesData.js';

export interface CustomerServicesFilterBarProps {
  filters: FilterState;
  onUpdateFilters: (updater: (prev: FilterState) => FilterState) => void;
  onOpenAmenitiesModal: () => void;
  categoryCounts: Record<string, number>;
  totalServicesCount: number;
  isDark: boolean;
  language: string;
  getAmenityLabel: (id: string) => string;
}

const PRICE_BUCKETS = [
  { id: 'any', label: 'All Prices', labelHi: 'सभी मूल्य' },
  { id: 'under_500', label: 'Under ₹500', labelHi: '₹500 से कम' },
  { id: '500_1500', label: '₹500 - ₹1,500', labelHi: '₹500 - ₹1,500' },
  { id: '1500_plus', label: '₹1,500+', labelHi: '₹1,500+' },
] as const;

const SORT_OPTIONS = [
  { id: 'recommended', label: 'Recommended', labelHi: 'अनुशंसित' },
  { id: 'rating_desc', label: 'Rating: High to Low', labelHi: 'रेटिंग: उच्चतम पहले' },
  { id: 'price_asc', label: 'Price: Low to High', labelHi: 'कीमत: कम से अधिक' },
  { id: 'price_desc', label: 'Price: High to Low', labelHi: 'कीमत: अधिक से कम' },
  { id: 'duration', label: 'Duration: Shortest', labelHi: 'समय: सबसे कम' },
];

export const CustomerServicesFilterBar: React.FC<CustomerServicesFilterBarProps> = ({
  filters,
  onUpdateFilters,
  onOpenAmenitiesModal,
  categoryCounts,
  totalServicesCount,
  isDark,
  language,
  getAmenityLabel,
}) => {
  const activeAmenitiesCount =
    filters.amenities.length + filters.guarantees.length + filters.dispatchSpeed.length;

  const activeFiltersCount =
    (filters.selectedCategory !== 'all' ? 1 : 0) +
    (filters.priceBucket !== 'any' ? 1 : 0) +
    (filters.minRating > 0 ? 1 : 0) +
    activeAmenitiesCount +
    (filters.searchQuery.trim() ? 1 : 0);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        backgroundColor: isDark ? '#162032' : '#FFFFFF',
        padding: '18px 20px',
        borderRadius: 16,
        border: isDark ? '1px solid #1E293B' : '1px solid #E8EBF0',
        boxShadow: isDark ? '0 4px 12px rgba(0,0,0,0.2)' : '0 2px 8px rgba(0,0,0,0.03)',
      }}
    >
      {/* Row 1: Search Input Bar */}
      <div style={{ position: 'relative', width: '100%' }}>
        <Search
          size={18}
          color={isDark ? '#94A3B8' : '#64748B'}
          style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}
        />
        <input
          type="text"
          className="sh-search-input"
          value={filters.searchQuery}
          onChange={(e) => onUpdateFilters((prev) => ({ ...prev, searchQuery: e.target.value }))}
          placeholder={
            language === 'hi'
              ? 'सेवा खोजें: जैसे AC सर्विस, डीप क्लीनिंग, वायरिंग, प्लंबिंग, सैलून...'
              : 'Search services: e.g. AC deep cleaning, full home sanitization, switchboard, haircut...'
          }
          style={{
            width: '100%',
            boxSizing: 'border-box',
            padding: '12px 42px 12px 46px',
            borderRadius: 12,
            border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
            backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
            color: isDark ? '#F8FAFC' : '#0F172A',
            fontSize: '0.875rem',
            fontWeight: 500,
            outline: 'none',
            transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
          }}
        />
        {filters.searchQuery && (
          <button
            type="button"
            onClick={() => onUpdateFilters((prev) => ({ ...prev, searchQuery: '' }))}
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

      {/* Row 2: Category Filter Pills */}
      <div
        className="sh-category-pills-row"
        style={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 8,
          width: '100%',
          paddingBottom: 2,
        }}
      >
        {ENTERPRISE_CATEGORIES.map((cat: any) => {
          const isActive = filters.selectedCategory === cat.id;
          const count = cat.id === 'all' ? totalServicesCount : (categoryCounts[cat.id] || 0);

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onUpdateFilters((prev) => ({ ...prev, selectedCategory: cat.id }))}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 14px',
                borderRadius: 9999,
                border: isActive
                  ? '1px solid #E91E63'
                  : isDark
                  ? '1px solid #334155'
                  : '1px solid #E2E8F0',
                backgroundColor: isActive
                  ? '#E91E63'
                  : isDark
                  ? '#0F172A'
                  : '#FFFFFF',
                color: isActive
                  ? '#FFFFFF'
                  : isDark
                  ? '#E2E8F0'
                  : '#334155',
                fontWeight: isActive ? 700 : 500,
                fontSize: '0.8125rem',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.18s cubic-bezier(0.4, 0, 0.2, 1)',
                flexShrink: 0,
                boxShadow: isActive ? '0 2px 8px rgba(233, 30, 99, 0.28)' : '0 1px 2px rgba(0,0,0,0.02)',
              }}
            >
              <span style={{ fontSize: '0.9rem' }}>{cat.icon}</span>
              <span>{language === 'hi' ? cat.labelHi : cat.label}</span>
              {count > 0 && (
                <span
                  style={{
                    backgroundColor: isActive ? 'rgba(255,255,255,0.28)' : isDark ? '#1E293B' : '#F1F5F9',
                    color: isActive ? '#FFFFFF' : isDark ? '#94A3B8' : '#64748B',
                    padding: '1px 6px',
                    borderRadius: 999,
                    fontSize: '0.6875rem',
                    fontWeight: 700,
                  }}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Row 3: Faceted Controls (Price Range + Amenities Modal Trigger + Sort) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          paddingTop: 12,
          borderTop: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9',
        }}
      >
        {/* Price Bucket Quick Chips */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: isDark ? '#94A3B8' : '#5F6878', marginRight: 4 }}>
            {language === 'hi' ? 'बजट:' : 'Budget:'}
          </span>
          {PRICE_BUCKETS.map((b) => {
            const isSelected = filters.priceBucket === b.id;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() =>
                  onUpdateFilters((prev) => ({
                    ...prev,
                    priceBucket: prev.priceBucket === b.id ? 'any' : b.id,
                  }))
                }
                style={{
                  padding: '5px 11px',
                  borderRadius: 8,
                  fontSize: '0.75rem',
                  fontWeight: isSelected ? 700 : 500,
                  border: isSelected
                    ? '1px solid #E91E63'
                    : isDark
                    ? '1px solid #334155'
                    : '1px solid #E8EBF0',
                  backgroundColor: isSelected
                    ? (isDark ? 'rgba(233,30,99,0.18)' : '#FFF5F8')
                    : (isDark ? '#0F172A' : '#FFFFFF'),
                  color: isSelected ? '#E91E63' : (isDark ? '#94A3B8' : '#5F6878'),
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {language === 'hi' ? b.labelHi : b.label}
              </button>
            );
          })}
        </div>

        {/* Action Buttons: Amenities Modal Trigger & Sort Dropdown */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          {/* 3-Column Amenities & Inclusions Modal Button */}
          <button
            type="button"
            onClick={onOpenAmenitiesModal}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 13px',
              borderRadius: 8,
              backgroundColor:
                activeAmenitiesCount > 0
                  ? (isDark ? 'rgba(233,30,99,0.2)' : '#FFF5F8')
                  : (isDark ? '#0F172A' : '#F8FAFC'),
              border:
                activeAmenitiesCount > 0
                  ? '1px solid #E91E63'
                  : (isDark ? '1px solid #334155' : '1px solid #E8EBF0'),
              color:
                activeAmenitiesCount > 0
                  ? '#E91E63'
                  : (isDark ? '#F8FAFC' : '#172033'),
              fontSize: '0.8125rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            <SlidersHorizontal size={14} color="#E91E63" />
            <span>{language === 'hi' ? 'विशेष सुविधाएं एवं सुरक्षा (18+)' : 'Amenities & Guarantees (18+)'}</span>
            {activeAmenitiesCount > 0 && (
              <span
                style={{
                  backgroundColor: '#E91E63',
                  color: '#FFFFFF',
                  borderRadius: 999,
                  padding: '1px 6px',
                  fontSize: '0.6875rem',
                  fontWeight: 800,
                }}
              >
                {activeAmenitiesCount}
              </span>
            )}
          </button>

          {/* Sort Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <ArrowUpDown size={14} color={isDark ? '#94A3B8' : '#5F6878'} />
            <select
              value={filters.sortBy}
              onChange={(e) => onUpdateFilters((prev) => ({ ...prev, sortBy: e.target.value }))}
              style={{
                padding: '7px 10px',
                borderRadius: 8,
                border: isDark ? '1px solid #334155' : '1px solid #E8EBF0',
                backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                color: isDark ? '#F8FAFC' : '#172033',
                fontSize: '0.8125rem',
                fontWeight: 600,
                cursor: 'pointer',
                outline: 'none',
              }}
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {language === 'hi' ? opt.labelHi : opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Row 4: Active Filter Chips Bar (Shown when any filter is active) */}
      {activeFiltersCount > 0 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            flexWrap: 'wrap',
            paddingTop: 10,
            borderTop: isDark ? '1px dashed #334155' : '1px dashed #E8EBF0',
          }}
        >
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#E91E63' }}>
            {language === 'hi' ? 'लागू फ़िल्टर:' : 'Active Filters:'}
          </span>

          {/* Category chip */}
          {filters.selectedCategory !== 'all' && (() => {
            const currentCat = ENTERPRISE_CATEGORIES.find((c: any) => c.id === filters.selectedCategory);
            const catLabel = (language === 'hi' ? currentCat?.labelHi : currentCat?.label) || filters.selectedCategory;
            return (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '3px 9px',
                  borderRadius: 999,
                  fontSize: '0.75rem',
                  backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
                  border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
                  color: isDark ? '#F8FAFC' : '#1E293B',
                  fontWeight: 600,
                }}
              >
                <span>{language === 'hi' ? `श्रेणी: ${catLabel}` : `Category: ${catLabel}`}</span>
                <button
                  type="button"
                  onClick={() => onUpdateFilters((prev) => ({ ...prev, selectedCategory: 'all' }))}
                  aria-label="Remove category filter"
                  style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: '#94A3B8' }}
                >
                  <X size={12} />
                </button>
              </span>
            );
          })()}

          {/* Price chip */}
          {filters.priceBucket !== 'any' && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '3px 9px',
                borderRadius: 999,
                fontSize: '0.75rem',
                backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
                border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
                color: isDark ? '#F8FAFC' : '#1E293B',
                fontWeight: 600,
              }}
            >
              <span>
                {filters.priceBucket === 'under_500' && '< ₹500'}
                {filters.priceBucket === '500_1500' && '₹500 - ₹1.5k'}
                {filters.priceBucket === '1500_plus' && '₹1.5k+'}
              </span>
              <button
                type="button"
                onClick={() => onUpdateFilters((prev) => ({ ...prev, priceBucket: 'any' }))}
                style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: '#94A3B8' }}
              >
                <X size={12} />
              </button>
            </span>
          )}

          {/* Guarantees chips */}
          {filters.guarantees.map((g) => (
            <span
              key={g}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '3px 9px',
                borderRadius: 999,
                fontSize: '0.75rem',
                backgroundColor: isDark ? '#1E293B' : '#EFF6FF',
                border: isDark ? '1px solid #334155' : '1px solid #BFDBFE',
                color: '#2563EB',
                fontWeight: 600,
              }}
            >
              <span>🛡️ {getAmenityLabel(g)}</span>
              <button
                type="button"
                onClick={() =>
                  onUpdateFilters((prev) => ({
                    ...prev,
                    guarantees: prev.guarantees.filter((id) => id !== g),
                  }))
                }
                style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: '#94A3B8' }}
              >
                <X size={12} />
              </button>
            </span>
          ))}

          {/* Dispatch speed chips */}
          {filters.dispatchSpeed.map((s) => (
            <span
              key={s}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '3px 9px',
                borderRadius: 999,
                fontSize: '0.75rem',
                backgroundColor: isDark ? '#1E293B' : '#ECFDF5',
                border: isDark ? '1px solid #334155' : '1px solid #A7F3D0',
                color: '#059669',
                fontWeight: 600,
              }}
            >
              <span>⚡ {getAmenityLabel(s)}</span>
              <button
                type="button"
                onClick={() =>
                  onUpdateFilters((prev) => ({
                    ...prev,
                    dispatchSpeed: prev.dispatchSpeed.filter((id) => id !== s),
                  }))
                }
                style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: '#94A3B8' }}
              >
                <X size={12} />
              </button>
            </span>
          ))}

          {/* Amenities chips */}
          {filters.amenities.map((a) => (
            <span
              key={a}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '3px 9px',
                borderRadius: 999,
                fontSize: '0.75rem',
                backgroundColor: isDark ? 'rgba(233,30,99,0.15)' : '#FFF5F8',
                border: isDark ? '1px solid rgba(233,30,99,0.3)' : '1px solid #FCE4EC',
                color: '#E91E63',
                fontWeight: 600,
              }}
            >
              <span>✨ {getAmenityLabel(a)}</span>
              <button
                type="button"
                onClick={() =>
                  onUpdateFilters((prev) => ({
                    ...prev,
                    amenities: prev.amenities.filter((id) => id !== a),
                  }))
                }
                style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: '#E91E63' }}
              >
                <X size={12} />
              </button>
            </span>
          ))}

          {/* Clear all button */}
          <button
            type="button"
            onClick={() =>
              onUpdateFilters((prev) => ({
                ...prev,
                selectedCategory: 'all',
                priceBucket: 'any',
                minRating: 0,
                guarantees: [],
                dispatchSpeed: [],
                amenities: [],
                searchQuery: '',
              }))
            }
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '3px 9px',
              borderRadius: 8,
              background: 'none',
              border: 'none',
              color: '#E91E63',
              fontSize: '0.75rem',
              fontWeight: 700,
              cursor: 'pointer',
              marginLeft: 'auto',
            }}
          >
            <RotateCcw size={12} />
            <span>{language === 'hi' ? 'सभी फ़िल्टर हटाएं' : 'Reset all filters'}</span>
          </button>
        </div>
      )}
    </div>
  );
};

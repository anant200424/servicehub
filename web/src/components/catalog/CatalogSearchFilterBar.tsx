import React from 'react';
import { Search, X, Sparkles, ArrowUpDown } from 'lucide-react';
import { FilterState, ENTERPRISE_AMENITIES_CATALOG } from '../common/filters/filterTypes.js';

export interface CatalogSearchFilterBarProps {
  searchTerm: string;
  setSearchTerm: (val: string) => void;
  handleSearchSubmit: (e: React.FormEvent) => void;
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  activeFiltersCount: number;
  handleResetFilters: () => void;
  setIsAmenitiesModalOpen: (open: boolean) => void;
  isDark: boolean;
  language: string;
}

export const CatalogSearchFilterBar: React.FC<CatalogSearchFilterBarProps> = ({
  searchTerm,
  setSearchTerm,
  handleSearchSubmit,
  filters,
  setFilters,
  activeFiltersCount,
  handleResetFilters,
  setIsAmenitiesModalOpen,
  isDark,
  language,
}) => {
  return (
    <>
      {/* Top In-Catalog Search & Sort Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          flexWrap: 'wrap',
          marginBottom: 16,
        }}
      >
        {/* Search Input Box */}
        <form
          onSubmit={handleSearchSubmit}
          style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
            border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
            borderRadius: 12,
            padding: '4px 8px',
            flex: 1,
            minWidth: 260,
            maxWidth: 480,
            boxShadow: isDark ? '0 2px 8px rgba(0,0,0,0.3)' : '0 1px 4px rgba(15,23,42,0.03)',
          }}
        >
          <Search size={16} color={isDark ? '#94A3B8' : '#64748B'} style={{ marginLeft: 8, flexShrink: 0 }} />
          <input
            type="text"
            placeholder={language === 'hi' ? 'कैटलॉग में खोजें (उदा. AC, प्लंबर, सफाई)...' : 'Search catalog (e.g. AC cleaning, plumbing, haircut)...'}
            value={searchTerm}
            maxLength={60}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setFilters((prev) => ({ ...prev, searchQuery: e.target.value }));
            }}
            style={{
              border: 'none',
              outline: 'none',
              padding: '8px 10px',
              width: '100%',
              fontSize: '0.84rem',
              backgroundColor: 'transparent',
              color: isDark ? '#F8FAFC' : '#0F172A',
            }}
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setFilters((prev) => ({ ...prev, searchQuery: '' }));
              }}
              style={{
                background: 'none',
                border: 'none',
                color: '#94A3B8',
                cursor: 'pointer',
                padding: '4px 6px',
              }}
            >
              <X size={15} />
            </button>
          )}
        </form>

        {/* Sort & Amenities Modal Shortcut Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setIsAmenitiesModalOpen(true)}
            style={{
              padding: '8px 14px',
              borderRadius: 10,
              backgroundColor: filters.amenities.length > 0 ? (isDark ? 'rgba(225,29,72,0.18)' : '#FFF1F2') : (isDark ? '#1E293B' : '#FFFFFF'),
              border: filters.amenities.length > 0 ? '1px solid #E11D48' : (isDark ? '1px solid #334155' : '1px solid #E2E8F0'),
              color: filters.amenities.length > 0 ? '#E11D48' : (isDark ? '#F8FAFC' : '#334155'),
              fontSize: '0.8125rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
            }}
          >
            <Sparkles size={14} color="#E11D48" />
            <span>{language === 'hi' ? 'विशेष सुविधाएं (Amenities)' : 'All Amenities & Inclusions'}</span>
            {filters.amenities.length > 0 && (
              <span
                style={{
                  backgroundColor: '#E11D48',
                  color: '#FFFFFF',
                  borderRadius: 999,
                  padding: '1px 6px',
                  fontSize: '0.68rem',
                  fontWeight: 800,
                }}
              >
                {filters.amenities.length}
              </span>
            )}
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <ArrowUpDown size={15} color={isDark ? '#94A3B8' : '#64748B'} />
            <select
              value={filters.sortBy}
              onChange={(e) => setFilters((prev) => ({ ...prev, sortBy: e.target.value as any }))}
              className="sh-select"
              style={{
                width: 'auto',
                minWidth: 175,
                padding: '7px 10px',
                fontSize: '0.8125rem',
                borderRadius: 10,
                backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                borderColor: isDark ? '#1E293B' : '#E2E8F0',
                color: isDark ? '#F8FAFC' : '#0F172A',
              }}
            >
              <option value="recommended">{language === 'hi' ? 'अनुशंसित (Recommended)' : 'Recommended'}</option>
              <option value="price_asc">{language === 'hi' ? 'कम से ज्यादा कीमत' : 'Price: Low to High'}</option>
              <option value="price_desc">{language === 'hi' ? 'ज्यादा से कम कीमत' : 'Price: High to Low'}</option>
              <option value="rating_desc">{language === 'hi' ? 'उच्च रेटिंग (Rating)' : 'Top Rated'}</option>
              <option value="duration">{language === 'hi' ? 'कम समय' : 'Shortest Duration'}</option>
              <option value="name">{language === 'hi' ? 'नाम अनुसार (A-Z)' : 'Alphabetical (A-Z)'}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Active Filter Chips Bar */}
      {activeFiltersCount > 0 && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            flexWrap: 'wrap',
            marginBottom: 16,
            padding: '8px 12px',
            borderRadius: 10,
            backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
            border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
          }}
        >
          <span style={{ fontSize: '0.72rem', fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B', textTransform: 'uppercase' }}>
            Active Filters:
          </span>

          {filters.selectedCategory !== 'all' && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '3px 8px',
                borderRadius: 6,
                fontSize: '0.75rem',
                fontWeight: 700,
                backgroundColor: isDark ? 'rgba(225, 29, 72, 0.16)' : '#FFF1F2',
                color: '#E11D48',
                border: '1px solid #FECDD3',
              }}
            >
              Category: {filters.selectedCategory}
              <X
                size={13}
                style={{ cursor: 'pointer' }}
                onClick={() => setFilters((prev) => ({ ...prev, selectedCategory: 'all' }))}
              />
            </span>
          )}

          {filters.priceBucket !== 'any' && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '3px 8px',
                borderRadius: 6,
                fontSize: '0.75rem',
                fontWeight: 700,
                backgroundColor: isDark ? 'rgba(225, 29, 72, 0.16)' : '#FFF1F2',
                color: '#E11D48',
                border: '1px solid #FECDD3',
              }}
            >
              Price: {filters.priceBucket}
              <X
                size={13}
                style={{ cursor: 'pointer' }}
                onClick={() => setFilters((prev) => ({ ...prev, priceBucket: 'any' }))}
              />
            </span>
          )}

          {filters.minRating > 0 && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '3px 8px',
                borderRadius: 6,
                fontSize: '0.75rem',
                fontWeight: 700,
                backgroundColor: isDark ? 'rgba(245, 158, 11, 0.16)' : '#FFFBEB',
                color: '#D97706',
                border: '1px solid #FDE68A',
              }}
            >
              {filters.minRating}★+ Rating
              <X
                size={13}
                style={{ cursor: 'pointer' }}
                onClick={() => setFilters((prev) => ({ ...prev, minRating: 0 }))}
              />
            </span>
          )}

          {filters.guarantees.map((g) => (
            <span
              key={g}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '3px 8px',
                borderRadius: 6,
                fontSize: '0.75rem',
                fontWeight: 700,
                backgroundColor: isDark ? 'rgba(16, 185, 129, 0.16)' : '#ECFDF5',
                color: '#10B981',
                border: '1px solid #A7F3D0',
              }}
            >
              {g.replace(/_/g, ' ')}
              <X
                size={13}
                style={{ cursor: 'pointer' }}
                onClick={() =>
                  setFilters((prev) => ({
                    ...prev,
                    guarantees: prev.guarantees.filter((item) => item !== g),
                  }))
                }
              />
            </span>
          ))}

          {filters.amenities.map((aId) => {
            const def = ENTERPRISE_AMENITIES_CATALOG.find((item) => item.id === aId);
            return (
              <span
                key={aId}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '3px 8px',
                  borderRadius: 6,
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  backgroundColor: isDark ? 'rgba(225, 29, 72, 0.16)' : '#FFF1F2',
                  color: '#E11D48',
                  border: '1px solid #FECDD3',
                }}
              >
                {def ? def.label : aId}
                <X
                  size={13}
                  style={{ cursor: 'pointer' }}
                  onClick={() =>
                    setFilters((prev) => ({
                      ...prev,
                      amenities: prev.amenities.filter((item) => item !== aId),
                    }))
                  }
                />
              </span>
            );
          })}

          <button
            type="button"
            onClick={handleResetFilters}
            style={{
              background: 'none',
              border: 'none',
              color: '#E11D48',
              fontSize: '0.75rem',
              fontWeight: 700,
              cursor: 'pointer',
              textDecoration: 'underline',
              marginLeft: 'auto',
            }}
          >
            Clear all filters
          </button>
        </div>
      )}
    </>
  );
};

import React from 'react';
import {
  Search,
  Filter,
  Download,
  RefreshCw,
  AlertCircle,
  MapPin,
} from 'lucide-react';
import { PerformanceFilterState } from './performanceTypes.js';

interface PerformanceFiltersProps {
  filters: PerformanceFilterState;
  onFilterChange: (updated: Partial<PerformanceFilterState>) => void;
  onRefresh: () => void;
  onExport: () => void;
  isDark: boolean;
  language: string;
  isExporting?: boolean;
}

export const PerformanceFilters: React.FC<PerformanceFiltersProps> = ({
  filters,
  onFilterChange,
  onRefresh,
  onExport,
  isDark,
  language,
  isExporting = false,
}) => {
  const inputBg = isDark ? '#0F172A' : '#FFFFFF';
  const border = isDark ? '1px solid #1E293B' : '1px solid #CBD5E1';
  const textPrimary = isDark ? '#F8FAFC' : '#0F172A';
  const textMuted = isDark ? '#94A3B8' : '#64748B';

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 12,
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 20,
        padding: '16px',
        borderRadius: 12,
        backgroundColor: isDark ? '#162032' : '#F8FAFC',
        border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
      }}
    >
      {/* Search Input */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          flex: '1 1 240px',
          minWidth: 220,
          backgroundColor: inputBg,
          border,
          borderRadius: 8,
          padding: '8px 12px',
        }}
      >
        <Search size={16} color={textMuted} />
        <input
          type="text"
          value={filters.search}
          onChange={(e) => onFilterChange({ search: e.target.value })}
          placeholder={
            language === 'hi'
              ? 'विशेषज्ञ नाम, ईमेल या आईडी से खोजें...'
              : 'Search provider name, email, ID...'
          }
          style={{
            border: 'none',
            outline: 'none',
            background: 'transparent',
            width: '100%',
            fontSize: '0.875rem',
            color: textPrimary,
          }}
        />
        {filters.search && (
          <button
            onClick={() => onFilterChange({ search: '' })}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: textMuted,
              fontSize: '0.75rem',
            }}
          >
            ✕
          </button>
        )}
      </div>

      {/* Filter Controls Row */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 10,
          alignItems: 'center',
        }}
      >
        {/* City Filter */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            backgroundColor: inputBg,
            border,
            borderRadius: 8,
            padding: '6px 10px',
          }}
        >
          <MapPin size={14} color={textMuted} />
          <select
            value={filters.city}
            onChange={(e) => onFilterChange({ city: e.target.value })}
            style={{
              border: 'none',
              outline: 'none',
              background: 'transparent',
              fontSize: '0.8125rem',
              color: textPrimary,
              cursor: 'pointer',
            }}
          >
            <option value="">{language === 'hi' ? 'सभी शहर' : 'All Cities'}</option>
            <option value="Mumbai">Mumbai</option>
            <option value="Bengaluru">Bengaluru</option>
            <option value="Delhi NCR">Delhi NCR</option>
            <option value="Hyderabad">Hyderabad</option>
            <option value="Pune">Pune</option>
            <option value="Kolkata">Kolkata</option>
          </select>
        </div>

        {/* Score Status Filter */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            backgroundColor: inputBg,
            border,
            borderRadius: 8,
            padding: '6px 10px',
          }}
        >
          <Filter size={14} color={textMuted} />
          <select
            value={filters.scoreStatus}
            onChange={(e) => onFilterChange({ scoreStatus: e.target.value })}
            style={{
              border: 'none',
              outline: 'none',
              background: 'transparent',
              fontSize: '0.8125rem',
              color: textPrimary,
              cursor: 'pointer',
            }}
          >
            <option value="ALL">{language === 'hi' ? 'सभी स्कोर' : 'All Tiers'}</option>
            <option value="EXCELLENT">{language === 'hi' ? 'उत्कृष्ट (85+)' : 'Excellent (85+)'}</option>
            <option value="GOOD">{language === 'hi' ? 'अच्छा (70-84)' : 'Good (70-84)'}</option>
            <option value="FAIR">{language === 'hi' ? 'संतोषजनक (50-69)' : 'Fair (50-69)'}</option>
            <option value="POOR">{language === 'hi' ? 'कमजोर (<50)' : 'Poor (<50)'}</option>
            <option value="INSUFFICIENT_DATA">{language === 'hi' ? 'सीमित इतिहास' : 'Limited History'}</option>
          </select>
        </div>

        {/* Timeframe Selector */}
        <div
          style={{
            display: 'flex',
            backgroundColor: inputBg,
            border,
            borderRadius: 8,
            overflow: 'hidden',
          }}
        >
          {[
            { id: '30d', label: '30D' },
            { id: '90d', label: '90D' },
            { id: '365d', label: '1Y' },
            { id: 'all', label: 'ALL' },
          ].map((tf) => {
            const active = filters.timeframe === tf.id;
            return (
              <button
                key={tf.id}
                onClick={() => onFilterChange({ timeframe: tf.id })}
                style={{
                  padding: '6px 12px',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: active
                    ? (isDark ? '#3B82F6' : '#2563EB')
                    : 'transparent',
                  color: active ? '#FFFFFF' : textMuted,
                  transition: 'background-color 0.15s ease',
                }}
              >
                {tf.label}
              </button>
            );
          })}
        </div>

        {/* Needs Attention Toggle */}
        <button
          onClick={() =>
            onFilterChange({ needsAttentionOnly: !filters.needsAttentionOnly })
          }
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '7px 12px',
            borderRadius: 8,
            fontSize: '0.8125rem',
            fontWeight: 600,
            cursor: 'pointer',
            border: filters.needsAttentionOnly
              ? '1px solid #E11D48'
              : border,
            backgroundColor: filters.needsAttentionOnly
              ? (isDark ? 'rgba(225, 29, 72, 0.2)' : '#FFE4E6')
              : inputBg,
            color: filters.needsAttentionOnly ? '#E11D48' : textPrimary,
          }}
        >
          <AlertCircle size={15} color={filters.needsAttentionOnly ? '#E11D48' : textMuted} />
          {language === 'hi' ? 'केवल समीक्षा आवश्यक' : 'Needs Review'}
        </button>

        {/* Refresh Button */}
        <button
          onClick={onRefresh}
          title={language === 'hi' ? 'रिफ्रेश' : 'Refresh'}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 34,
            height: 34,
            borderRadius: 8,
            border,
            backgroundColor: inputBg,
            color: textPrimary,
            cursor: 'pointer',
          }}
        >
          <RefreshCw size={15} />
        </button>

        {/* Export CSV Button */}
        <button
          onClick={onExport}
          disabled={isExporting}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '7px 14px',
            borderRadius: 8,
            fontSize: '0.8125rem',
            fontWeight: 600,
            cursor: isExporting ? 'not-allowed' : 'pointer',
            border: 'none',
            backgroundColor: isDark ? '#10B981' : '#059669',
            color: '#FFFFFF',
            opacity: isExporting ? 0.7 : 1,
          }}
        >
          <Download size={14} />
          {isExporting
            ? (language === 'hi' ? 'निर्यात...' : 'Exporting...')
            : (language === 'hi' ? 'निर्यात' : 'Export CSV')}
        </button>
      </div>
    </div>
  );
};

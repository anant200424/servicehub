import React, { useState, useMemo } from 'react';
import { X, Search, Check, Sparkles, Shield, Clock, Wrench } from 'lucide-react';
import { FilterState, ENTERPRISE_AMENITIES_CATALOG, AmenityDefinition } from './filterTypes.js';

export interface EnterpriseAmenitiesModalProps {
  isOpen: boolean;
  onClose: () => void;
  filters: FilterState;
  onUpdateFilters: (updater: (prev: FilterState) => FilterState) => void;
  amenityCounts: Record<string, number>;
  matchingCount: number;
  isDark?: boolean;
  language?: string;
}

export const EnterpriseAmenitiesModal: React.FC<EnterpriseAmenitiesModalProps> = ({
  isOpen,
  onClose,
  filters,
  onUpdateFilters,
  amenityCounts,
  matchingCount,
  isDark = false,
  language = 'en',
}) => {
  const [modalSearch, setModalSearch] = useState('');

  // Local draft of selected amenities so user can toggle and confirm with "Apply Filters"
  const [draftAmenities, setDraftAmenities] = useState<string[]>(filters.amenities);

  // Sync draft when opened
  React.useEffect(() => {
    if (isOpen) {
      setDraftAmenities(filters.amenities);
      setModalSearch('');
    }
  }, [isOpen, filters.amenities]);

  // Group into 3 columns
  const filteredList = useMemo(() => {
    const q = modalSearch.trim().toLowerCase();
    if (!q) return ENTERPRISE_AMENITIES_CATALOG;
    return ENTERPRISE_AMENITIES_CATALOG.filter(
      (a) => a.label.toLowerCase().includes(q) || a.labelHi.toLowerCase().includes(q)
    );
  }, [modalSearch]);

  const trustAmenities = filteredList.filter((a) => a.category === 'trust');
  const speedAmenities = filteredList.filter((a) => a.category === 'speed');
  const equipmentAmenities = filteredList.filter((a) => a.category === 'equipment');

  if (!isOpen) return null;

  const toggleAmenity = (id: string) => {
    setDraftAmenities((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleApply = () => {
    onUpdateFilters((prev) => ({
      ...prev,
      amenities: draftAmenities,
    }));
    onClose();
  };

  const handleClear = () => {
    setDraftAmenities([]);
  };

  const renderAmenityCheckbox = (a: AmenityDefinition) => {
    const isChecked = draftAmenities.includes(a.id);
    const count = amenityCounts[a.id] || 0;

    return (
      <label
        key={a.id}
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 10,
          cursor: 'pointer',
          padding: '7px 8px',
          borderRadius: 8,
          backgroundColor: isChecked
            ? isDark ? 'rgba(225, 29, 72, 0.16)' : '#FFF1F2'
            : 'transparent',
          border: isChecked
            ? isDark ? '1px solid rgba(225, 29, 72, 0.35)' : '1px solid #FECDD3'
            : '1px solid transparent',
          transition: 'all 0.15s ease',
          userSelect: 'none',
        }}
      >
        <div
          onClick={(e) => {
            e.preventDefault();
            toggleAmenity(a.id);
          }}
          style={{
            width: 17,
            height: 17,
            borderRadius: 4,
            border: isChecked
              ? '2px solid #E11D48'
              : isDark ? '2px solid #475569' : '2px solid #CBD5E1',
            backgroundColor: isChecked ? '#E11D48' : 'transparent',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            marginTop: 2,
            transition: 'all 0.15s ease',
          }}
        >
          {isChecked && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize: '0.8125rem',
              fontWeight: isChecked ? 700 : 500,
              color: isDark ? (isChecked ? '#FFFFFF' : '#E2E8F0') : (isChecked ? '#0F172A' : '#334155'),
              lineHeight: 1.3,
            }}
          >
            {language === 'hi' ? a.labelHi : a.label}
            <span
              style={{
                marginLeft: 6,
                fontSize: '0.75rem',
                fontWeight: 600,
                color: isDark ? '#94A3B8' : '#64748B',
              }}
            >
              ({count})
            </span>
          </div>
        </div>
      </label>
    );
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        padding: '16px',
        boxSizing: 'border-box',
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 880,
          maxWidth: '96vw',
          maxHeight: '90vh',
          backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
          borderRadius: 20,
          border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
          boxShadow: isDark
            ? '0 25px 60px -15px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(255, 255, 255, 0.05)'
            : '0 25px 50px -12px rgba(15, 23, 42, 0.25), 0 0 0 1px rgba(0, 0, 0, 0.04)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          animation: 'shModalFadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Modal Header matching reference screenshot */}
        <div
          style={{
            padding: '18px 24px',
            borderBottom: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h2
                style={{
                  fontSize: '1.2rem',
                  fontWeight: 800,
                  margin: 0,
                  color: isDark ? '#F8FAFC' : '#0F172A',
                  letterSpacing: '-0.02em',
                }}
              >
                {language === 'hi' ? 'सेवा सुविधाएं एवं सुरक्षा गारंटी' : 'Service Inclusions & Amenities'}
              </h2>
              {draftAmenities.length > 0 && (
                <span
                  style={{
                    backgroundColor: '#E11D48',
                    color: '#FFFFFF',
                    padding: '2px 8px',
                    borderRadius: 999,
                    fontSize: '0.72rem',
                    fontWeight: 700,
                  }}
                >
                  {draftAmenities.length} selected
                </span>
              )}
            </div>
            <p
              style={{
                fontSize: '0.8rem',
                color: isDark ? '#94A3B8' : '#64748B',
                margin: '4px 0 0 0',
              }}
            >
              {language === 'hi'
                ? 'अपनी जरूरत के अनुसार सुरक्षा, आने की गति, और आवश्यक औजार चुनें'
                : 'Filter services by verified guarantees, dispatch speeds, and technician supplies'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
              backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
              color: isDark ? '#CBD5E1' : '#64748B',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              flexShrink: 0,
            }}
            title="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Quick Search inside Modal */}
        <div
          style={{
            padding: '12px 24px',
            backgroundColor: isDark ? '#0B1120' : '#F8FAFC',
            borderBottom: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
              border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
              borderRadius: 10,
              padding: '7px 12px',
            }}
          >
            <Search size={15} color={isDark ? '#94A3B8' : '#64748B'} />
            <input
              type="text"
              placeholder={
                language === 'hi'
                  ? 'सुविधा खोजें (उदा. वारंटी, एस्क्रो, पार्ट्स, वैक्यूम)...'
                  : 'Search specific features (e.g. warranty, escrow, spare parts, cleanup)...'
              }
              value={modalSearch}
              onChange={(e) => setModalSearch(e.target.value)}
              style={{
                border: 'none',
                outline: 'none',
                background: 'transparent',
                fontSize: '0.84rem',
                color: isDark ? '#F8FAFC' : '#0F172A',
                width: '100%',
              }}
            />
            {modalSearch && (
              <button
                type="button"
                onClick={() => setModalSearch('')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#94A3B8',
                  cursor: 'pointer',
                  padding: 2,
                }}
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* 3-Column Checkbox Body matching reference screenshot */}
        <div
          style={{
            padding: '20px 24px',
            overflowY: 'auto',
            flex: 1,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 24,
            alignItems: 'start',
          }}
        >
          {/* Column 1: Trust, Escrow & Guarantees */}
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                marginBottom: 12,
                paddingBottom: 6,
                borderBottom: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6',
              }}
            >
              <Shield size={16} color="#10B981" />
              <h3
                style={{
                  fontSize: '0.85rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  color: isDark ? '#F1F5F9' : '#0F172A',
                  margin: 0,
                }}
              >
                {language === 'hi' ? 'सुरक्षा एवं वारंटी' : 'Trust & Protection'}
              </h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {trustAmenities.length > 0 ? (
                trustAmenities.map(renderAmenityCheckbox)
              ) : (
                <div style={{ fontSize: '0.78rem', color: '#94A3B8', padding: '6px 8px' }}>No matches</div>
              )}
            </div>
          </div>

          {/* Column 2: Arrival Speed & Scheduling */}
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                marginBottom: 12,
                paddingBottom: 6,
                borderBottom: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6',
              }}
            >
              <Clock size={16} color="#3B82F6" />
              <h3
                style={{
                  fontSize: '0.85rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  color: isDark ? '#F1F5F9' : '#0F172A',
                  margin: 0,
                }}
              >
                {language === 'hi' ? 'आगमन गति एवं स्लॉट' : 'Speed & Scheduling'}
              </h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {speedAmenities.length > 0 ? (
                speedAmenities.map(renderAmenityCheckbox)
              ) : (
                <div style={{ fontSize: '0.78rem', color: '#94A3B8', padding: '6px 8px' }}>No matches</div>
              )}
            </div>
          </div>

          {/* Column 3: Equipment, Supplies & Inclusions */}
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                marginBottom: 12,
                paddingBottom: 6,
                borderBottom: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6',
              }}
            >
              <Wrench size={16} color="#F59E0B" />
              <h3
                style={{
                  fontSize: '0.85rem',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  color: isDark ? '#F1F5F9' : '#0F172A',
                  margin: 0,
                }}
              >
                {language === 'hi' ? 'औजार व सामग्री' : 'Equipment & Supplies'}
              </h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {equipmentAmenities.length > 0 ? (
                equipmentAmenities.map(renderAmenityCheckbox)
              ) : (
                <div style={{ fontSize: '0.78rem', color: '#94A3B8', padding: '6px 8px' }}>No matches</div>
              )}
            </div>
          </div>
        </div>

        {/* Modal Footer with Clear All & Apply Filters */}
        <div
          style={{
            padding: '14px 24px',
            borderTop: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6',
            backgroundColor: isDark ? '#0B1120' : '#FAFCFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <button
            type="button"
            onClick={handleClear}
            style={{
              background: 'none',
              border: 'none',
              color: isDark ? '#94A3B8' : '#64748B',
              fontSize: '0.8125rem',
              fontWeight: 700,
              cursor: 'pointer',
              textDecoration: 'underline',
              padding: '6px 8px',
            }}
          >
            {language === 'hi' ? 'सभी हटाएं (Clear all)' : 'Clear all'}
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '9px 16px',
                borderRadius: 10,
                border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
                backgroundColor: 'transparent',
                color: isDark ? '#F1F5F9' : '#334155',
                fontSize: '0.84rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {language === 'hi' ? 'रद्द करें' : 'Cancel'}
            </button>
            <button
              type="button"
              onClick={handleApply}
              style={{
                padding: '9px 22px',
                borderRadius: 10,
                border: 'none',
                background: 'linear-gradient(135deg, #E11D48 0%, #BE123C 100%)',
                color: '#FFFFFF',
                fontSize: '0.84rem',
                fontWeight: 800,
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(225, 29, 72, 0.35)',
                transition: 'all 0.15s ease',
              }}
            >
              {language === 'hi'
                ? `फ़िल्टर लागू करें (${matchingCount} सेवाएं)`
                : `Apply Filters (${matchingCount} services)`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

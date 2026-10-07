import React, { useState } from 'react';
import {
  Filter,
  X,
  ChevronDown,
  ChevronUp,
  Shield,
  Clock,
  Sparkles,
  Star,
  Tag,
  DollarSign,
  Wrench,
  Check,
  RotateCcw,
} from 'lucide-react';
import { FilterState, ENTERPRISE_AMENITIES_CATALOG, AmenityDefinition } from './filterTypes.js';

export interface EnterpriseServiceFilterSidebarProps {
  filters: FilterState;
  onUpdateFilters: (updater: (prev: FilterState) => FilterState) => void;
  onOpenAmenitiesModal: () => void;
  categoryCounts: Record<string, number>;
  amenityCounts: Record<string, number>;
  priceCounts: { any: number; under_500: number; '500_1500': number; '1500_plus': number };
  ratingCounts: { '4.8': number; '4.5': number; '4.0': number };
  totalServicesCount: number;
  filteredCount: number;
  isDark?: boolean;
  language?: string;
  isMobileDrawer?: boolean;
  onCloseMobileDrawer?: () => void;
}

export const EnterpriseServiceFilterSidebar: React.FC<EnterpriseServiceFilterSidebarProps> = ({
  filters,
  onUpdateFilters,
  onOpenAmenitiesModal,
  categoryCounts,
  amenityCounts,
  priceCounts,
  ratingCounts,
  totalServicesCount,
  filteredCount,
  isDark = false,
  language = 'en',
  isMobileDrawer = false,
  onCloseMobileDrawer,
}) => {
  // Collapsible accordion states matching modern enterprise sidebars
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [showAllGuarantees, setShowAllGuarantees] = useState(false);

  // Active filter count calculation
  const activeFiltersCount =
    (filters.selectedCategory !== 'all' ? 1 : 0) +
    (filters.priceBucket !== 'any' ? 1 : 0) +
    (filters.minRating > 0 ? 1 : 0) +
    filters.guarantees.length +
    filters.dispatchSpeed.length +
    filters.amenities.length;

  const handleResetAll = () => {
    onUpdateFilters((prev) => ({
      ...prev,
      selectedCategory: 'all',
      priceBucket: 'any',
      minPrice: 0,
      maxPrice: 5000,
      minRating: 0,
      guarantees: [],
      dispatchSpeed: [],
      amenities: [],
    }));
  };

  const toggleCategory = (catSlug: string) => {
    onUpdateFilters((prev) => ({
      ...prev,
      selectedCategory: prev.selectedCategory === catSlug ? 'all' : catSlug,
    }));
  };

  const toggleGuarantee = (id: string) => {
    onUpdateFilters((prev) => ({
      ...prev,
      guarantees: prev.guarantees.includes(id)
        ? prev.guarantees.filter((g) => g !== id)
        : [...prev.guarantees, id],
    }));
  };

  const toggleDispatchSpeed = (id: string) => {
    onUpdateFilters((prev) => ({
      ...prev,
      dispatchSpeed: prev.dispatchSpeed.includes(id)
        ? prev.dispatchSpeed.filter((s) => s !== id)
        : [...prev.dispatchSpeed, id],
    }));
  };

  const toggleAmenity = (id: string) => {
    onUpdateFilters((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(id)
        ? prev.amenities.filter((a) => a !== id)
        : [...prev.amenities, id],
    }));
  };

  const setPriceBucket = (bucket: string) => {
    onUpdateFilters((prev) => ({
      ...prev,
      priceBucket: bucket,
    }));
  };

  const setMinRating = (rating: number) => {
    onUpdateFilters((prev) => ({
      ...prev,
      minRating: prev.minRating === rating ? 0 : rating,
    }));
  };

  // Categories list matching data
  const categoryItems = [
    { slug: 'ac-repair', label: 'AC & Appliance Repair', labelHi: 'एसी एवं उपकरण मरम्मत', countKey: 'ac-repair' },
    { slug: 'cleaning', label: 'Deep Home Sanitization', labelHi: 'डीप होम सैनिटाइजेशन', countKey: 'cleaning' },
    { slug: 'electrician', label: 'Electrical & Smart Wiring', labelHi: 'इलेक्ट्रिकल एवं वायरिंग', countKey: 'electrician' },
    { slug: 'plumbing', label: 'Plumbing & Drainage Care', labelHi: 'प्लंबिंग एवं पाइप रिपेयर', countKey: 'plumbing' },
    { slug: 'haircut-grooming', label: 'Salon & Spa for Men / Women', labelHi: 'सैलून एवं स्पा केयर', countKey: 'haircut-grooming' },
    { slug: 'pest-control', label: 'Pest Control & Disinfection', labelHi: 'पेस्ट कंट्रोल सुरक्षा', countKey: 'pest-control' },
    { slug: 'carpentry', label: 'Carpentry & Furniture Repair', labelHi: 'बढ़ई एवं फर्नीचर रिपेयर', countKey: 'carpentry' },
  ];

  const visibleCategories = showAllCategories ? categoryItems : categoryItems.slice(0, 4);

  // Top trust items for sidebar
  const trustSidebarItems = [
    { id: 'escrow', label: 'Escrow Payment Protection', labelHi: 'एस्क्रो सुरक्षित भुगतान' },
    { id: 'warranty', label: '30-Day Doorstep Warranty', labelHi: '30-दिन डोरस्टेप वारंटी' },
    { id: 'police_verified', label: 'Police Background Verified', labelHi: 'पुलिस सत्यापित विशेषज्ञ' },
    { id: 'fixed_rate', label: 'Fixed Transparent Rate Card', labelHi: 'पारदर्शी निश्चित दर' },
  ];

  // Top speed items for sidebar
  const speedSidebarItems = [
    { id: 'instant_60', label: '60-Minute Instant Arrival', labelHi: '60 मिनट में आगमन' },
    { id: 'same_day', label: 'Same-Day Booking Slot', labelHi: 'उसी दिन का स्लॉट' },
    { id: 'weekend', label: 'Weekend Availability', labelHi: 'शनिवार/रविवार स्लॉट' },
  ];

  // Top amenities for sidebar preview
  const amenitySidebarItems = [
    { id: 'oem_parts', label: 'Genuine OEM Spare Parts', labelHi: 'असली स्पेयर पार्ट्स' },
    { id: 'free_inspection', label: 'Free Diagnostic Check', labelHi: 'मुफ्त डायग्नोस्टिक जांच' },
    { id: 'post_cleanup', label: 'Post-Service Clean-up', labelHi: 'काम के बाद सफाई' },
    { id: 'eco_friendly', label: 'Eco-Friendly Supplies', labelHi: 'इको-फ्रेंडली केमिकल' },
  ];

  return (
    <aside
      className="sh-enterprise-filter-sidebar"
      style={{
        width: '100%',
        backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
        borderRadius: isMobileDrawer ? 0 : 18,
        border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
        padding: '18px 20px',
        boxShadow: isDark
          ? '0 10px 30px -10px rgba(0, 0, 0, 0.5)'
          : '0 4px 20px -4px rgba(15, 23, 42, 0.05)',
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
        boxSizing: 'border-box',
        height: isMobileDrawer ? 'auto' : '100%',
        maxHeight: isMobileDrawer ? 'none' : '100%',
        overflowY: isMobileDrawer ? 'visible' : 'auto',
        overscrollBehavior: 'contain',
        position: 'relative',
      }}
    >
      {/* 1. Header Bar with Clear All */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingBottom: 14,
          borderBottom: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              backgroundColor: isDark ? 'rgba(225, 29, 72, 0.16)' : '#FFF1F2',
              color: '#E11D48',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Filter size={16} strokeWidth={2.4} />
          </div>
          <div>
            <span
              style={{
                fontSize: '0.95rem',
                fontWeight: 800,
                color: isDark ? '#F8FAFC' : '#0F172A',
                letterSpacing: '-0.01em',
              }}
            >
              {language === 'hi' ? 'फ़िल्टर' : 'Filter Services'}
            </span>
            {activeFiltersCount > 0 && (
              <span
                style={{
                  marginLeft: 6,
                  backgroundColor: '#E11D48',
                  color: '#FFFFFF',
                  padding: '1px 6px',
                  borderRadius: 999,
                  fontSize: '0.68rem',
                  fontWeight: 800,
                }}
              >
                {activeFiltersCount}
              </span>
            )}
          </div>
        </div>

        {activeFiltersCount > 0 && (
          <button
            type="button"
            onClick={handleResetAll}
            style={{
              background: 'none',
              border: 'none',
              color: '#E11D48',
              fontSize: '0.75rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 3,
              padding: 0,
            }}
          >
            <RotateCcw size={12} />
            <span>{language === 'hi' ? 'रीसेट' : 'Clear all'}</span>
          </button>
        )}

        {isMobileDrawer && onCloseMobileDrawer && (
          <button
            type="button"
            onClick={onCloseMobileDrawer}
            style={{
              background: 'none',
              border: 'none',
              color: '#94A3B8',
              cursor: 'pointer',
              padding: 4,
            }}
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* 2. Price Range Budget (Matching User's Reference Screenshot) */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <span
            style={{
              fontSize: '0.78rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: isDark ? '#CBD5E1' : '#475569',
            }}
          >
            {language === 'hi' ? 'बजट एवं दर' : 'Price Budget'}
          </span>
          <span style={{ fontSize: '0.72rem', color: isDark ? '#94A3B8' : '#64748B', fontWeight: 600 }}>
            {filters.priceBucket === 'any'
              ? 'All Prices'
              : filters.priceBucket === 'under_500'
              ? 'Under ₹500'
              : filters.priceBucket === '500_1500'
              ? '₹500 - ₹1,500'
              : '₹1,500+'}
          </span>
        </div>

        {/* Quick Price Pills */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6 }}>
          {[
            { id: 'any', label: 'Any', count: priceCounts.any },
            { id: 'under_500', label: '< ₹500', count: priceCounts.under_500 },
            { id: '500_1500', label: '₹500 - ₹1.5k', count: priceCounts['500_1500'] },
            { id: '1500_plus', label: '₹1,500+', count: priceCounts['1500_plus'] },
          ].map((pb) => {
            const isSel = filters.priceBucket === pb.id;
            return (
              <button
                key={pb.id}
                type="button"
                onClick={() => setPriceBucket(pb.id)}
                style={{
                  padding: '7px 10px',
                  borderRadius: 8,
                  border: isSel
                    ? '1.5px solid #E11D48'
                    : isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                  backgroundColor: isSel
                    ? isDark ? 'rgba(225, 29, 72, 0.16)' : '#FFF1F2'
                    : isDark ? '#1E293B' : '#F8FAFC',
                  color: isSel ? '#E11D48' : isDark ? '#E2E8F0' : '#475569',
                  fontSize: '0.78rem',
                  fontWeight: isSel ? 800 : 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  transition: 'all 0.15s ease',
                }}
              >
                <span>{pb.label}</span>
                <span style={{ fontSize: '0.7rem', color: isSel ? '#E11D48' : '#94A3B8' }}>
                  ({pb.count})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Service Categories (with counts & "More v" toggle matching image) */}
      <div style={{ borderTop: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9', paddingTop: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <span
            style={{
              fontSize: '0.78rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: isDark ? '#CBD5E1' : '#475569',
            }}
          >
            {language === 'hi' ? 'सेवा श्रेणी' : 'Service Category'}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {visibleCategories.map((cat) => {
            const isChecked = filters.selectedCategory === cat.slug;
            const count = categoryCounts[cat.countKey] || 0;

            return (
              <label
                key={cat.slug}
                onClick={(e) => {
                  e.preventDefault();
                  toggleCategory(cat.slug);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '6px 8px',
                  borderRadius: 8,
                  cursor: 'pointer',
                  backgroundColor: isChecked
                    ? isDark ? 'rgba(225, 29, 72, 0.14)' : '#FFF1F2'
                    : 'transparent',
                  transition: 'all 0.15s ease',
                  userSelect: 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                  <div
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: 4,
                      border: isChecked
                        ? '2px solid #E11D48'
                        : isDark ? '2px solid #475569' : '2px solid #CBD5E1',
                      backgroundColor: isChecked ? '#E11D48' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {isChecked && <Check size={11} color="#FFFFFF" strokeWidth={3} />}
                  </div>
                  <span
                    style={{
                      fontSize: '0.8125rem',
                      fontWeight: isChecked ? 700 : 500,
                      color: isDark ? (isChecked ? '#FFFFFF' : '#E2E8F0') : (isChecked ? '#0F172A' : '#334155'),
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {language === 'hi' ? cat.labelHi : cat.label}
                  </span>
                </div>
                <span style={{ fontSize: '0.74rem', color: isDark ? '#94A3B8' : '#64748B', fontWeight: 600 }}>
                  ({count})
                </span>
              </label>
            );
          })}
        </div>

        {/* More Categories Toggle link matching reference screenshot */}
        <button
          type="button"
          onClick={() => setShowAllCategories((prev) => !prev)}
          style={{
            background: 'none',
            border: 'none',
            color: '#E11D48',
            fontSize: '0.78rem',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: '6px 8px 0 8px',
          }}
        >
          <span>{showAllCategories ? (language === 'hi' ? 'कम दिखाएं' : 'Less') : (language === 'hi' ? 'और श्रेणियां' : 'More categories')}</span>
          {showAllCategories ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>

      {/* 4. Trust & Protection Guarantee (with Payment Protection icon matching image) */}
      <div style={{ borderTop: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9', paddingTop: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Shield size={14} color="#10B981" />
            <span
              style={{
                fontSize: '0.78rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: isDark ? '#CBD5E1' : '#475569',
              }}
            >
              {language === 'hi' ? 'सुरक्षा एवं वारंटी' : 'Trust & Protection'}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {trustSidebarItems.map((item) => {
            const isChecked = filters.guarantees.includes(item.id);
            const count = amenityCounts[item.id] || 0;

            return (
              <label
                key={item.id}
                onClick={(e) => {
                  e.preventDefault();
                  toggleGuarantee(item.id);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '6px 8px',
                  borderRadius: 8,
                  cursor: 'pointer',
                  backgroundColor: isChecked
                    ? isDark ? 'rgba(16, 185, 129, 0.14)' : '#ECFDF5'
                    : 'transparent',
                  transition: 'all 0.15s ease',
                  userSelect: 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                  <div
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: 4,
                      border: isChecked
                        ? '2px solid #10B981'
                        : isDark ? '2px solid #475569' : '2px solid #CBD5E1',
                      backgroundColor: isChecked ? '#10B981' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {isChecked && <Check size={11} color="#FFFFFF" strokeWidth={3} />}
                  </div>
                  <span
                    style={{
                      fontSize: '0.8125rem',
                      fontWeight: isChecked ? 700 : 500,
                      color: isDark ? (isChecked ? '#FFFFFF' : '#E2E8F0') : (isChecked ? '#0F172A' : '#334155'),
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {language === 'hi' ? item.labelHi : item.label}
                  </span>
                </div>
                <span style={{ fontSize: '0.74rem', color: isDark ? '#94A3B8' : '#64748B', fontWeight: 600 }}>
                  ({count})
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* 5. Dispatch Speed & Availability */}
      <div style={{ borderTop: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9', paddingTop: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Clock size={14} color="#3B82F6" />
            <span
              style={{
                fontSize: '0.78rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: isDark ? '#CBD5E1' : '#475569',
              }}
            >
              {language === 'hi' ? 'आगमन गति' : 'Arrival Speed'}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {speedSidebarItems.map((item) => {
            const isChecked = filters.dispatchSpeed.includes(item.id);
            const count = amenityCounts[item.id] || 0;

            return (
              <label
                key={item.id}
                onClick={(e) => {
                  e.preventDefault();
                  toggleDispatchSpeed(item.id);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '6px 8px',
                  borderRadius: 8,
                  cursor: 'pointer',
                  backgroundColor: isChecked
                    ? isDark ? 'rgba(59, 130, 246, 0.14)' : '#EFF6FF'
                    : 'transparent',
                  transition: 'all 0.15s ease',
                  userSelect: 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                  <div
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: 4,
                      border: isChecked
                        ? '2px solid #3B82F6'
                        : isDark ? '2px solid #475569' : '2px solid #CBD5E1',
                      backgroundColor: isChecked ? '#3B82F6' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {isChecked && <Check size={11} color="#FFFFFF" strokeWidth={3} />}
                  </div>
                  <span
                    style={{
                      fontSize: '0.8125rem',
                      fontWeight: isChecked ? 700 : 500,
                      color: isDark ? (isChecked ? '#FFFFFF' : '#E2E8F0') : (isChecked ? '#0F172A' : '#334155'),
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {language === 'hi' ? item.labelHi : item.label}
                  </span>
                </div>
                <span style={{ fontSize: '0.74rem', color: isDark ? '#94A3B8' : '#64748B', fontWeight: 600 }}>
                  ({count})
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* 6. Key Amenities & Features (with "More v" Modal Trigger matching image) */}
      <div style={{ borderTop: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9', paddingTop: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Wrench size={14} color="#F59E0B" />
            <span
              style={{
                fontSize: '0.78rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: isDark ? '#CBD5E1' : '#475569',
              }}
            >
              {language === 'hi' ? 'सुविधाएं एवं औजार' : 'Features & Inclusions'}
            </span>
          </div>
          {filters.amenities.length > 0 && (
            <span style={{ fontSize: '0.72rem', color: '#E11D48', fontWeight: 700 }}>
              {filters.amenities.length} active
            </span>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {amenitySidebarItems.map((item) => {
            const isChecked = filters.amenities.includes(item.id);
            const count = amenityCounts[item.id] || 0;

            return (
              <label
                key={item.id}
                onClick={(e) => {
                  e.preventDefault();
                  toggleAmenity(item.id);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '6px 8px',
                  borderRadius: 8,
                  cursor: 'pointer',
                  backgroundColor: isChecked
                    ? isDark ? 'rgba(245, 158, 11, 0.14)' : '#FFFBEB'
                    : 'transparent',
                  transition: 'all 0.15s ease',
                  userSelect: 'none',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                  <div
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: 4,
                      border: isChecked
                        ? '2px solid #F59E0B'
                        : isDark ? '2px solid #475569' : '2px solid #CBD5E1',
                      backgroundColor: isChecked ? '#F59E0B' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {isChecked && <Check size={11} color="#FFFFFF" strokeWidth={3} />}
                  </div>
                  <span
                    style={{
                      fontSize: '0.8125rem',
                      fontWeight: isChecked ? 700 : 500,
                      color: isDark ? (isChecked ? '#FFFFFF' : '#E2E8F0') : (isChecked ? '#0F172A' : '#334155'),
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {language === 'hi' ? item.labelHi : item.label}
                  </span>
                </div>
                <span style={{ fontSize: '0.74rem', color: isDark ? '#94A3B8' : '#64748B', fontWeight: 600 }}>
                  ({count})
                </span>
              </label>
            );
          })}
        </div>

        {/* The Exact "More Amenities v" link that triggers the grand 3-column modal */}
        <button
          type="button"
          onClick={onOpenAmenitiesModal}
          style={{
            background: 'none',
            border: 'none',
            color: '#E11D48',
            fontSize: '0.8125rem',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 8px 0 8px',
            textDecoration: 'underline',
          }}
        >
          <span>{language === 'hi' ? 'सभी सुविधाएं देखें (18+) v' : 'More Amenities (18+) v'}</span>
        </button>
      </div>

      {/* 7. Minimum Specialist Rating */}
      <div style={{ borderTop: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9', paddingTop: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <span
            style={{
              fontSize: '0.78rem',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: isDark ? '#CBD5E1' : '#475569',
            }}
          >
            {language === 'hi' ? 'विशेषज्ञ रेटिंग' : 'Minimum Rating'}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          {[
            { val: 0, label: 'Any' },
            { val: 4.0, label: '4.0★+' },
            { val: 4.5, label: '4.5★+' },
            { val: 4.8, label: '4.8★+' },
          ].map((r) => {
            const isSel = filters.minRating === r.val;
            return (
              <button
                key={r.val}
                type="button"
                onClick={() => setMinRating(r.val)}
                style={{
                  padding: '6px 12px',
                  borderRadius: 8,
                  border: isSel
                    ? '1.5px solid #F59E0B'
                    : isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                  backgroundColor: isSel
                    ? isDark ? 'rgba(245, 158, 11, 0.16)' : '#FFFBEB'
                    : isDark ? '#1E293B' : '#F8FAFC',
                  color: isSel ? '#D97706' : isDark ? '#E2E8F0' : '#475569',
                  fontSize: '0.78rem',
                  fontWeight: isSel ? 800 : 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 3,
                  transition: 'all 0.15s ease',
                }}
              >
                {r.val > 0 && <Star size={11} fill={isSel ? '#F59E0B' : '#94A3B8'} color={isSel ? '#F59E0B' : '#94A3B8'} />}
                <span>{r.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Summary Pill */}
      <div
        style={{
          marginTop: 'auto',
          paddingTop: 14,
          borderTop: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span style={{ fontSize: '0.78rem', color: isDark ? '#94A3B8' : '#64748B' }}>
          Matching Services:
        </span>
        <strong style={{ fontSize: '0.875rem', color: '#E11D48', fontWeight: 800 }}>
          {filteredCount} / {totalServicesCount}
        </strong>
      </div>
    </aside>
  );
};

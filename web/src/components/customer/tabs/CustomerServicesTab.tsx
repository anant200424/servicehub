import React, { useState, useEffect, useMemo } from 'react';
import {
  MapPin,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { apiRequest } from '../../../services/apiClient';
import { CustomerServiceProvidersView } from '../services/CustomerServiceProvidersView';
import { matchesFavorite } from '../../../data/customerServicesData';
import { EnterpriseAmenitiesModal } from '../../common/filters/EnterpriseAmenitiesModal.js';
import {
  FilterState,
  INITIAL_FILTER_STATE,
  ENTERPRISE_AMENITIES_CATALOG,
} from '../../common/filters/filterTypes.js';
import {
  filterServicesList,
  sortServicesList,
  calculateFilterCounts,
} from '../../common/filters/filterUtils.js';
import { CustomerServicesFilterBar } from '../services/CustomerServicesFilterBar';
import { CustomerServiceCard } from '../services/CustomerServiceCard';

export interface CustomerServicesTabProps {
  theme: string;
  language: string;
  servicesList: any[];
  favoriteIds: string[];
  toggleFavorite: (serviceId: string) => void;
  setActiveNav: (nav: any) => void;
  setCheckoutServiceId: (id: string) => void;
  setCheckoutProviderId: (id: string) => void;
  setSelectedProviderPreview: (provider: any) => void;
  setIsProviderPreviewOpen: (open: boolean) => void;
}

export const CustomerServicesTab: React.FC<CustomerServicesTabProps> = ({
  theme,
  language,
  servicesList,
  favoriteIds,
  toggleFavorite,
  setActiveNav,
  setCheckoutServiceId,
  setCheckoutProviderId,
  setSelectedProviderPreview,
  setIsProviderPreviewOpen,
}) => {
  const isDark = theme === 'dark';
  const [selectedServiceForProviders, setSelectedServiceForProviders] = useState<any | null>(null);
  const [availableProvidersForService, setAvailableProvidersForService] = useState<any[]>([]);
  const [isLoadingProviders, setIsLoadingProviders] = useState<boolean>(false);
  const [isAmenitiesModalOpen, setIsAmenitiesModalOpen] = useState<boolean>(false);

  // Enterprise Faceted Filter State
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTER_STATE);

  // Load available providers when selectedServiceForProviders changes
  useEffect(() => {
    if (!selectedServiceForProviders) {
      setAvailableProvidersForService([]);
      return;
    }

    async function loadProvidersForSelectedService() {
      setIsLoadingProviders(true);
      try {
        const targetSvcId = selectedServiceForProviders._id || selectedServiceForProviders.id;
        const res = await apiRequest(`/providers?limit=100`);
        if (res.success && res.data) {
          const list = Array.isArray(res.data) ? res.data : (res.data.providers || []);

          const matched = list.filter((p: any) => {
            if (p.approvalStatus === 'BLOCKED' || p.approvalStatus === 'REJECTED') return false;
            if (p.serviceIds && Array.isArray(p.serviceIds)) {
              const hasService = p.serviceIds.some((sItem: any) => {
                const sId = typeof sItem === 'string' ? sItem : String(sItem._id || sItem.id);
                const sSlug = sItem.slug;
                const sName = sItem.name;
                return (
                  sId === String(targetSvcId) ||
                  (sSlug && selectedServiceForProviders.slug && sSlug === selectedServiceForProviders.slug) ||
                  (sName && selectedServiceForProviders.name && sName === selectedServiceForProviders.name)
                );
              });
              if (hasService) return true;
            }
            const cat = (selectedServiceForProviders.category || '').toLowerCase();
            const bName = (p.businessName || '').toLowerCase();
            if (cat.includes('ac') && (bName.includes('ac') || bName.includes('cool') || bName.includes('hvac') || bName.includes('frost'))) return true;
            if (cat.includes('clean') && (bName.includes('clean') || bName.includes('spark') || bName.includes('sanit') || bName.includes('shine'))) return true;
            if (cat.includes('salon') && (bName.includes('groom') || bName.includes('barber') || bName.includes('spa') || bName.includes('studio'))) return true;
            if (cat.includes('plumb') && (bName.includes('plumb') || bName.includes('pipe') || bName.includes('leak') || bName.includes('flow') || bName.includes('aqua'))) return true;
            if (cat.includes('elect') && (bName.includes('elect') || bName.includes('volt') || bName.includes('power') || bName.includes('circuit'))) return true;
            return false;
          });

          if (matched.length > 0) {
            setAvailableProvidersForService(matched);
          } else {
            setAvailableProvidersForService(list.filter((p: any) => p.approvalStatus === 'APPROVED').slice(0, 15));
          }
        }
      } catch (err) {
        console.error('Error fetching providers for service', err);
      } finally {
        setIsLoadingProviders(false);
      }
    }

    loadProvidersForSelectedService();
  }, [selectedServiceForProviders]);

  // Dynamic filter facet counts
  const filterCounts = useMemo(() => {
    return calculateFilterCounts(servicesList);
  }, [servicesList]);

  // Filtered & sorted services based on enterprise filter engine
  const filteredServices = useMemo(() => {
    const matched = filterServicesList(servicesList, filters);
    return sortServicesList(matched, filters.sortBy);
  }, [servicesList, filters]);

  // Active filters count
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.selectedCategory && filters.selectedCategory !== 'all') count++;
    if (filters.priceBucket && filters.priceBucket !== 'any') count++;
    if (filters.minRating > 0) count++;
    count += (filters.guarantees?.length || 0);
    count += (filters.dispatchSpeed?.length || 0);
    count += (filters.amenities?.length || 0);
    if (filters.searchQuery.trim()) count++;
    return count;
  }, [filters]);

  const getAmenityLabel = (id: string) => {
    const found = ENTERPRISE_AMENITIES_CATALOG.find((a) => a.id === id);
    if (!found) return id;
    return language === 'hi' ? found.labelHi : found.label;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {!selectedServiceForProviders ? (
        /* STATE 1: SERVICE CATALOG BROWSER */
        <>
          {/* Header Banner */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 14 }}>
            <div>
              <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: theme === 'dark' ? '#F8FAFC' : '#1E293B', margin: '0 0 4px 0' }}>
                {language === 'hi' ? 'घरेलू सेवाएं खोजें एवं विशेषज्ञ चुनें' : 'Explore & Book Services'}
              </h2>
              <p style={{ fontSize: '0.84rem', color: theme === 'dark' ? '#94A3B8' : '#64748B', margin: 0 }}>
                {language === 'hi'
                  ? 'अपनी पसंद के अनुसार सत्यापित सर्विस प्रोवाइडर और लाइव दरें देखें।'
                  : 'Select any doorstep service to inspect verified specialists, upfront pricing, and reviews.'}
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setActiveNav('map')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '8px 14px',
                  borderRadius: 8,
                  backgroundColor: '#E91E63',
                  color: '#FFFFFF',
                  border: 'none',
                  fontSize: '0.8125rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: '0 2px 6px rgba(233, 30, 99, 0.22)',
                  transition: 'opacity 0.2s',
                }}
              >
                <MapPin size={15} />
                <span>{language === 'hi' ? 'मानचित्र देखें' : 'View on Map'}</span>
              </button>
            </div>
          </div>

          {/* Search Bar, Categories & Enterprise Filter Toolbar */}
          <CustomerServicesFilterBar
            filters={filters}
            onUpdateFilters={setFilters}
            onOpenAmenitiesModal={() => setIsAmenitiesModalOpen(true)}
            categoryCounts={filterCounts.categoryCounts}
            totalServicesCount={servicesList.length}
            isDark={isDark}
            language={language}
            getAmenityLabel={getAmenityLabel}
          />

          {/* Results Summary Bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 4px' }}>
            <span style={{ fontSize: '0.8125rem', color: isDark ? '#94A3B8' : '#5F6878', fontWeight: 600 }}>
              {language === 'hi'
                ? `${filteredServices.length} सेवाएं उपलब्ध (कुल ${servicesList.length} में से)`
                : `Showing ${filteredServices.length} of ${servicesList.length} verified services`}
            </span>
            {activeFiltersCount > 0 && (
              <button
                type="button"
                onClick={() => setFilters(INITIAL_FILTER_STATE)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#E91E63',
                  fontSize: '0.8125rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                {language === 'hi' ? 'फ़िल्टर हटाएं ✕' : 'Clear Filters ✕'}
              </button>
            )}
          </div>

          {/* Service Cards Grid */}
          {filteredServices.length === 0 ? (
            <div
              style={{
                padding: '60px 20px',
                textAlign: 'center',
                backgroundColor: isDark ? '#162032' : '#FFFFFF',
                borderRadius: 14,
                border: isDark ? '1px solid #1E293B' : '1px solid #E8EBF0',
              }}
            >
              <Sparkles size={40} color="#94A3B8" style={{ margin: '0 auto 12px auto' }} />
              <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#172033', margin: '0 0 6px 0' }}>
                {language === 'hi' ? 'कोई सेवा आपकी खोज से मेल नहीं खाती' : 'No Services Match Your Active Filters'}
              </h4>
              <p style={{ fontSize: '0.84rem', color: isDark ? '#94A3B8' : '#5F6878', margin: '0 0 16px 0' }}>
                {language === 'hi'
                  ? 'कृपया फ़िल्टर रीसेट करें या कोई अन्य श्रेणी चुनें।'
                  : 'Try loosening your price, amenities, or speed filters to view available services.'}
              </p>
              <button
                type="button"
                onClick={() => setFilters(INITIAL_FILTER_STATE)}
                style={{
                  padding: '9px 18px',
                  borderRadius: 8,
                  backgroundColor: '#E91E63',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: '0 2px 6px rgba(233, 30, 99, 0.22)',
                }}
              >
                {language === 'hi' ? 'फ़िल्टर रीसेट करें' : 'Reset All Filters'}
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
              {filteredServices.map((srv) => (
                <CustomerServiceCard
                  key={srv.id || srv._id}
                  service={srv}
                  theme={theme}
                  language={language}
                  isFavorite={matchesFavorite(srv, favoriteIds)}
                  onToggleFavorite={toggleFavorite}
                  onSelectService={setSelectedServiceForProviders}
                />
              ))}
            </div>
          )}
        </>
      ) : (
        /* STATE 2: SERVICE PROVIDERS SELECTION VIEW FOR SELECTED SERVICE */
        <CustomerServiceProvidersView
          theme={theme}
          language={language}
          selectedService={selectedServiceForProviders}
          availableProviders={availableProvidersForService}
          isLoadingProviders={isLoadingProviders}
          onBackToServices={() => setSelectedServiceForProviders(null)}
          setCheckoutServiceId={setCheckoutServiceId}
          setCheckoutProviderId={setCheckoutProviderId}
          setSelectedProviderPreview={setSelectedProviderPreview}
          setIsProviderPreviewOpen={setIsProviderPreviewOpen}
          setActiveNav={setActiveNav}
        />
      )}
      {/* 3-Column Enterprise Amenities & Inclusions Modal */}
      <EnterpriseAmenitiesModal
        isOpen={isAmenitiesModalOpen}
        onClose={() => setIsAmenitiesModalOpen(false)}
        filters={filters}
        onUpdateFilters={setFilters}
        amenityCounts={filterCounts.amenityCounts}
        matchingCount={filteredServices.length}
        isDark={isDark}
        language={language}
      />
    </div>
  );
};

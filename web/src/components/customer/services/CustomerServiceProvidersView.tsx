import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Star,
  ShieldCheck,
  MapPin,
  Store,
  Search,
  LayoutGrid,
  List,
  AlertCircle,
} from 'lucide-react';

export interface CustomerServiceProvidersViewProps {
  theme: string;
  language: string;
  selectedService: any;
  availableProviders: any[];
  isLoadingProviders: boolean;
  onBackToServices: () => void;
  setCheckoutServiceId: (id: string) => void;
  setCheckoutProviderId: (id: string) => void;
  setSelectedProviderPreview: (provider: any) => void;
  setIsProviderPreviewOpen: (open: boolean) => void;
  setActiveNav: (nav: any) => void;
}

export const CustomerServiceProvidersView: React.FC<CustomerServiceProvidersViewProps> = ({
  theme,
  language,
  selectedService,
  availableProviders,
  isLoadingProviders,
  onBackToServices,
  setCheckoutServiceId,
  setCheckoutProviderId,
  setSelectedProviderPreview,
  setIsProviderPreviewOpen,
  setActiveNav,
}) => {
  const [providerSearchQuery, setProviderSearchQuery] = useState<string>('');
  const [providerCityFilter, setProviderCityFilter] = useState<string>('ALL');
  const [providerSortBy, setProviderSortBy] = useState<'RATING' | 'PRICE_LOW' | 'EXPERIENCE'>('RATING');
  const [providerViewMode, setProviderViewMode] = useState<'GRID' | 'LIST'>('GRID');

  const filtered = availableProviders
    .filter((p: any) => {
      const q = providerSearchQuery.toLowerCase();
      const matchesQ =
        !q ||
        (p.businessName || '').toLowerCase().includes(q) ||
        (p.city || '').toLowerCase().includes(q) ||
        `${p.userId?.firstName || ''} ${p.userId?.lastName || ''}`.toLowerCase().includes(q);
      const matchesCity = providerCityFilter === 'ALL' || (p.city || '').toLowerCase() === providerCityFilter.toLowerCase();
      return matchesQ && matchesCity;
    })
    .sort((a: any, b: any) => {
      if (providerSortBy === 'PRICE_LOW') {
        return (a.basePrice || selectedService.price) - (b.basePrice || selectedService.price);
      }
      if (providerSortBy === 'EXPERIENCE') {
        return (b.experienceYears || 0) - (a.experienceYears || 0);
      }
      return (b.rating || 5) - (a.rating || 5);
    });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Top Bar: Back Button */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button
          type="button"
          onClick={onBackToServices}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            background: 'transparent',
            border: 'none',
            color: '#E11D48',
            fontWeight: 800,
            fontSize: '0.875rem',
            cursor: 'pointer',
            padding: '6px 0',
          }}
        >
          <ArrowLeft size={18} />
          <span>{language === 'hi' ? 'सभी सेवाओं पर वापस जाएं' : 'Back to All Services'}</span>
        </button>
        <span style={{ fontSize: '0.8125rem', color: theme === 'dark' ? '#94A3B8' : '#64748B' }}>
          {language === 'hi' ? 'कदम 1 / 2: अपनी पसंद का विशेषज्ञ चुनें' : 'Step 1 of 2: Select Your Preferred Provider'}
        </span>
      </div>

      {/* Selected Service Hero Banner */}
      <div
        style={{
          backgroundColor: theme === 'dark' ? '#162032' : '#FFFFFF',
          borderRadius: 18,
          border: theme === 'dark' ? '1px solid #1E293B' : '1px solid #EEF2F6',
          padding: 20,
          display: 'flex',
          alignItems: 'center',
          gap: 20,
          flexWrap: 'wrap',
          boxShadow: theme === 'dark' ? '0 4px 14px rgba(0,0,0,0.3)' : '0 2px 10px rgba(0,0,0,0.03)',
        }}
      >
        <img
          src={selectedService.image}
          alt={selectedService.name}
          style={{ width: 84, height: 84, borderRadius: 14, objectFit: 'cover', flexShrink: 0 }}
        />
        <div style={{ flex: 1, minWidth: 260 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
            <span style={{ padding: '3px 8px', borderRadius: 6, backgroundColor: '#FFF1F2', color: '#E11D48', fontSize: '0.72rem', fontWeight: 800 }}>
              {selectedService.category}
            </span>
            <span style={{ fontSize: '0.78rem', color: theme === 'dark' ? '#94A3B8' : '#64748B' }}>
              ⏱️ {selectedService.duration}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', fontWeight: 700, color: '#D97706' }}>
              <Star size={13} fill="#D97706" /> {selectedService.rating} ({selectedService.reviews} reviews)
            </span>
          </div>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: theme === 'dark' ? '#F8FAFC' : '#1E293B', margin: '0 0 6px 0' }}>
            {selectedService.name}
          </h3>
          <p style={{ fontSize: '0.8125rem', color: theme === 'dark' ? '#94A3B8' : '#64748B', margin: 0, lineHeight: 1.4 }}>
            {selectedService.description}
          </p>
        </div>

        <div style={{ textAlign: 'right', paddingLeft: 16, borderLeft: theme === 'dark' ? '1px solid #1E293B' : '1px solid #EEF2F6', flexShrink: 0 }}>
          <div style={{ fontSize: '0.72rem', color: '#94A3B8', textTransform: 'uppercase' }}>
            {language === 'hi' ? 'मानक दर' : 'Standard Rate'}
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#E11D48' }}>
            ₹{selectedService.price}
          </div>
          <div style={{ fontSize: '0.72rem', color: '#10B981', fontWeight: 700, marginTop: 2 }}>
            ✓ {availableProviders.length} {language === 'hi' ? 'विशेषज्ञ उपलब्ध' : 'Verified Specialists Available'}
          </div>
        </div>
      </div>

      {/* Filter & View Mode Controls Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          padding: '14px 18px',
          borderRadius: 14,
          backgroundColor: theme === 'dark' ? '#162032' : '#FFFFFF',
          border: theme === 'dark' ? '1px solid #1E293B' : '1px solid #EEF2F6',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', flex: 1 }}>
          <div style={{ position: 'relative', minWidth: 220 }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
            <input
              type="text"
              placeholder={language === 'hi' ? 'विशेषज्ञ या दुकान खोजें...' : 'Search specialists by name, shop...'}
              value={providerSearchQuery}
              maxLength={60}
              onChange={(e) => setProviderSearchQuery(e.target.value.slice(0, 60))}
              style={{
                width: '100%',
                padding: '8px 12px 8px 34px',
                borderRadius: 10,
                border: theme === 'dark' ? '1px solid #334155' : '1px solid #CBD5E1',
                background: theme === 'dark' ? '#0F172A' : '#FFFFFF',
                color: theme === 'dark' ? '#F1F5F9' : '#1E293B',
                fontSize: '0.8125rem',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <select
            value={providerCityFilter}
            onChange={(e) => setProviderCityFilter(e.target.value)}
            style={{
              padding: '8px 12px',
              borderRadius: 10,
              border: theme === 'dark' ? '1px solid #334155' : '1px solid #CBD5E1',
              background: theme === 'dark' ? '#0F172A' : '#FFFFFF',
              color: theme === 'dark' ? '#F1F5F9' : '#1E293B',
              fontSize: '0.8125rem',
              fontWeight: 600,
              outline: 'none',
              cursor: 'pointer',
            }}
          >
            <option value="ALL">{language === 'hi' ? 'सभी शहर (All Cities)' : 'All Operational Cities'}</option>
            <option value="Bengaluru">Bengaluru</option>
            <option value="Mumbai">Mumbai</option>
            <option value="New Delhi">New Delhi</option>
            <option value="Hyderabad">Hyderabad</option>
            <option value="Pune">Pune</option>
            <option value="Chennai">Chennai</option>
            <option value="Kolkata">Kolkata</option>
            <option value="Ahmedabad">Ahmedabad</option>
            <option value="Jaipur">Jaipur</option>
            <option value="Chandigarh">Chandigarh</option>
          </select>

          <select
            value={providerSortBy}
            onChange={(e) => setProviderSortBy(e.target.value as any)}
            style={{
              padding: '8px 12px',
              borderRadius: 10,
              border: theme === 'dark' ? '1px solid #334155' : '1px solid #CBD5E1',
              background: theme === 'dark' ? '#0F172A' : '#FFFFFF',
              color: theme === 'dark' ? '#F1F5F9' : '#1E293B',
              fontSize: '0.8125rem',
              fontWeight: 600,
              outline: 'none',
              cursor: 'pointer',
            }}
          >
            <option value="RATING">{language === 'hi' ? 'उच्चतम रेटिंग (★ 4.9+)' : 'Top Rated (★ 4.9+)'}</option>
            <option value="PRICE_LOW">{language === 'hi' ? 'कम से कम शुल्क (Lowest Price)' : 'Lowest Base Price'}</option>
            <option value="EXPERIENCE">{language === 'hi' ? 'सर्वाधिक अनुभव (Most Experienced)' : 'Most Experienced'}</option>
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: theme === 'dark' ? '#0F172A' : '#F1F5F9', padding: 4, borderRadius: 10 }}>
          <button
            type="button"
            onClick={() => setProviderViewMode('GRID')}
            style={{
              padding: '6px 10px',
              borderRadius: 8,
              border: 'none',
              background: providerViewMode === 'GRID' ? '#E11D48' : 'transparent',
              color: providerViewMode === 'GRID' ? '#FFFFFF' : (theme === 'dark' ? '#94A3B8' : '#64748B'),
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '0.78rem',
              fontWeight: 700,
            }}
          >
            <LayoutGrid size={15} />
            <span>{language === 'hi' ? 'कार्ड व्यू' : 'Cards'}</span>
          </button>
          <button
            type="button"
            onClick={() => setProviderViewMode('LIST')}
            style={{
              padding: '6px 10px',
              borderRadius: 8,
              border: 'none',
              background: providerViewMode === 'LIST' ? '#E11D48' : 'transparent',
              color: providerViewMode === 'LIST' ? '#FFFFFF' : (theme === 'dark' ? '#94A3B8' : '#64748B'),
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '0.78rem',
              fontWeight: 700,
            }}
          >
            <List size={15} />
            <span>{language === 'hi' ? 'लिस्ट व्यू' : 'List'}</span>
          </button>
        </div>
      </div>

      {/* Providers Grid or Table */}
      {isLoadingProviders ? (
        <div style={{ padding: '60px', textAlign: 'center', color: '#94A3B8' }}>
          <div
            style={{
              display: 'inline-block',
              width: 32,
              height: 32,
              border: '3px solid #E11D48',
              borderTopColor: 'transparent',
              borderRadius: '50%',
              animation: 'sh-spin 1s linear infinite',
            }}
          />
          <p style={{ marginTop: 12, fontWeight: 700 }}>
            {language === 'hi' ? 'सत्यापित विशेषज्ञ लोड हो रहे हैं...' : 'Finding verified specialists near you...'}
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div
          style={{
            padding: '50px 20px',
            textAlign: 'center',
            backgroundColor: theme === 'dark' ? '#162032' : '#FFFFFF',
            borderRadius: 16,
            border: theme === 'dark' ? '1px solid #1E293B' : '1px solid #EEF2F6',
          }}
        >
          <AlertCircle size={40} color="#F59E0B" style={{ margin: '0 auto 12px auto' }} />
          <h4 style={{ margin: '0 0 6px 0', fontSize: '1rem', fontWeight: 800, color: theme === 'dark' ? '#F8FAFC' : '#1E293B' }}>
            {language === 'hi' ? 'इस फ़िल्टर में कोई विशेषज्ञ नहीं मिला' : 'No Specialists Found for Selected Criteria'}
          </h4>
          <p style={{ margin: 0, fontSize: '0.8125rem', color: '#94A3B8' }}>
            {language === 'hi' ? 'कृपया शहर या खोज शब्द बदलें।' : 'Try selecting "All Cities" or clearing the search query.'}
          </p>
        </div>
      ) : providerViewMode === 'GRID' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
          {filtered.map((p: any) => {
            const id = p.id || p._id;
            const cover = p.coverImage || 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=600&q=80';
            return (
              <div
                key={id}
                style={{
                  backgroundColor: theme === 'dark' ? '#162032' : '#FFFFFF',
                  borderRadius: 18,
                  border: theme === 'dark' ? '1px solid #1E293B' : '1px solid #EEF2F6',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: theme === 'dark' ? '0 4px 14px rgba(0,0,0,0.3)' : '0 2px 10px rgba(0,0,0,0.03)',
                  transition: 'all 0.2s ease',
                }}
              >
                <div>
                  <div style={{ position: 'relative', height: 120 }}>
                    <img src={cover} alt={p.businessName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <div style={{ position: 'absolute', top: 10, right: 10 }}>
                      <span style={{ padding: '3px 8px', borderRadius: 6, backgroundColor: 'rgba(15, 23, 42, 0.85)', color: '#FFFFFF', fontSize: '0.72rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Star size={12} fill="#D97706" color="#D97706" /> {p.rating?.toFixed(1) || '4.9'}
                      </span>
                    </div>
                    <div style={{ position: 'absolute', bottom: -18, left: 16 }}>
                      <div style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: '#E11D48', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1rem', border: '3px solid #FFFFFF', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
                        {p.businessName?.charAt(0) || 'S'}
                      </div>
                    </div>
                  </div>

                  <div style={{ padding: '26px 18px 14px 18px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#10B981', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <ShieldCheck size={13} /> {language === 'hi' ? 'सत्यापित पार्टनर' : 'KYC Verified Specialist'}
                      </span>
                    </div>
                    <h4 style={{ fontSize: '1rem', fontWeight: 800, color: theme === 'dark' ? '#F8FAFC' : '#1E293B', margin: '0 0 4px 0', lineHeight: 1.3 }}>
                      {p.businessName}
                    </h4>
                    <div style={{ fontSize: '0.78rem', color: theme === 'dark' ? '#94A3B8' : '#64748B', marginBottom: 10 }}>
                      Specialist: {p.userId?.firstName} {p.userId?.lastName} ({p.experienceYears || 4}+ yrs exp)
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#94A3B8', fontSize: '0.75rem', marginBottom: 12 }}>
                      <MapPin size={13} color="#E11D48" />
                      <span>{p.city || 'Bengaluru'} (within {p.serviceAreaRadiusKm || 20} km)</span>
                    </div>

                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <span style={{ padding: '2px 8px', borderRadius: 6, background: theme === 'dark' ? '#0F172A' : '#F1F5F9', color: theme === 'dark' ? '#CBD5E1' : '#475569', fontSize: '0.7rem', fontWeight: 600 }}>
                        ✓ Sanitized Tools
                      </span>
                      <span style={{ padding: '2px 8px', borderRadius: 6, background: theme === 'dark' ? '#0F172A' : '#F1F5F9', color: theme === 'dark' ? '#CBD5E1' : '#475569', fontSize: '0.7rem', fontWeight: 600 }}>
                        ✓ Doorstep Visit
                      </span>
                      <span style={{ padding: '2px 8px', borderRadius: 6, background: theme === 'dark' ? '#0F172A' : '#F1F5F9', color: theme === 'dark' ? '#CBD5E1' : '#475569', fontSize: '0.7rem', fontWeight: 600 }}>
                        ✓ Insured
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ padding: '14px 18px', borderTop: theme === 'dark' ? '1px solid #1E293B' : '1px solid #EEF2F6', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <div>
                    <span style={{ fontSize: '0.6875rem', color: '#94A3B8', textTransform: 'uppercase', display: 'block' }}>
                      {language === 'hi' ? 'विशेषज्ञ शुल्क' : 'Service Rate'}
                    </span>
                    <span style={{ fontSize: '1.15rem', fontWeight: 800, color: '#E11D48' }}>
                      ₹{selectedService.price}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedProviderPreview(p);
                        setIsProviderPreviewOpen(true);
                      }}
                      style={{
                        padding: '8px 10px',
                        borderRadius: 10,
                        border: theme === 'dark' ? '1px solid #334155' : '1px solid #E2E8F0',
                        background: theme === 'dark' ? '#0F172A' : '#FFFFFF',
                        color: theme === 'dark' ? '#F1F5F9' : '#1E293B',
                        fontWeight: 700,
                        fontSize: '0.75rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <Store size={14} color="#8B5CF6" />
                      <span>{language === 'hi' ? 'दुकान देखें' : 'Profile'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setCheckoutServiceId(selectedService.id || selectedService._id);
                        setCheckoutProviderId(id);
                        setActiveNav('checkout');
                      }}
                      style={{
                        padding: '8px 14px',
                        borderRadius: 10,
                        border: 'none',
                        backgroundColor: '#E11D48',
                        color: '#FFFFFF',
                        fontWeight: 800,
                        fontSize: '0.78rem',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        boxShadow: '0 4px 10px rgba(225,29,72,0.25)',
                      }}
                    >
                      <span>{language === 'hi' ? 'बुक करें' : 'Book Specialist'}</span>
                      <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{ backgroundColor: theme === 'dark' ? '#162032' : '#FFFFFF', borderRadius: 16, border: theme === 'dark' ? '1px solid #1E293B' : '1px solid #EEF2F6', overflowX: 'auto' }}>
          <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
            <thead>
              <tr style={{ borderBottom: theme === 'dark' ? '1px solid #1E293B' : '1px solid #EEF2F6', color: theme === 'dark' ? '#94A3B8' : '#64748B' }}>
                <th style={{ padding: '14px 16px', fontWeight: 700 }}>{language === 'hi' ? 'सर्विस पार्टनर / दुकान' : 'Specialist & Business'}</th>
                <th style={{ padding: '14px 16px', fontWeight: 700 }}>{language === 'hi' ? 'स्थान व दूरी' : 'City & Radius'}</th>
                <th style={{ padding: '14px 16px', fontWeight: 700 }}>{language === 'hi' ? 'रेटिंग' : 'Rating'}</th>
                <th style={{ padding: '14px 16px', fontWeight: 700 }}>{language === 'hi' ? 'अनुभव' : 'Experience'}</th>
                <th style={{ padding: '14px 16px', fontWeight: 700 }}>{language === 'hi' ? 'शुल्क' : 'Price'}</th>
                <th style={{ padding: '14px 16px', fontWeight: 700, textAlign: 'right' }}>{language === 'hi' ? 'कार्रवाई' : 'Action'}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p: any) => {
                const id = p.id || p._id;
                return (
                  <tr key={id} style={{ borderBottom: theme === 'dark' ? '1px solid #1E293B' : '1px solid #F8FAFC' }}>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: '#E11D48', color: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>
                          {p.businessName?.charAt(0) || 'S'}
                        </div>
                        <div>
                          <div style={{ fontWeight: 800, color: theme === 'dark' ? '#F8FAFC' : '#1E293B' }}>{p.businessName}</div>
                          <div style={{ fontSize: '0.74rem', color: '#94A3B8' }}>
                            Specialist: {p.userId?.firstName} {p.userId?.lastName} • <span style={{ color: '#10B981', fontWeight: 700 }}>✓ Verified</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '14px 16px', color: theme === 'dark' ? '#CBD5E1' : '#64748B' }}>
                      📍 {p.city || 'Bengaluru'} ({p.serviceAreaRadiusKm || 20} km)
                    </td>
                    <td style={{ padding: '14px 16px', fontWeight: 700, color: '#D97706' }}>
                      ★ {p.rating?.toFixed(1) || '4.9'} ({p.reviewCount || 48})
                    </td>
                    <td style={{ padding: '14px 16px', color: theme === 'dark' ? '#CBD5E1' : '#64748B' }}>
                      {p.experienceYears || 4}+ Years
                    </td>
                    <td style={{ padding: '14px 16px', fontWeight: 800, color: '#E11D48', fontSize: '0.95rem' }}>
                      ₹{selectedService.price}
                    </td>
                    <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedProviderPreview(p);
                            setIsProviderPreviewOpen(true);
                          }}
                          style={{
                            padding: '6px 12px',
                            borderRadius: 8,
                            border: theme === 'dark' ? '1px solid #334155' : '1px solid #CBD5E1',
                            background: theme === 'dark' ? '#0F172A' : '#FFFFFF',
                            color: theme === 'dark' ? '#F1F5F9' : '#1E293B',
                            fontWeight: 700,
                            fontSize: '0.75rem',
                            cursor: 'pointer',
                          }}
                        >
                          {language === 'hi' ? 'प्रोफ़ाइल' : 'Profile'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setCheckoutServiceId(selectedService.id || selectedService._id);
                            setCheckoutProviderId(id);
                            setActiveNav('checkout');
                          }}
                          style={{
                            padding: '6px 14px',
                            borderRadius: 8,
                            border: 'none',
                            backgroundColor: '#E11D48',
                            color: '#FFFFFF',
                            fontWeight: 800,
                            fontSize: '0.75rem',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                          }}
                        >
                          <span>{language === 'hi' ? 'बुक करें' : 'Book Specialist'}</span>
                          <ArrowRight size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

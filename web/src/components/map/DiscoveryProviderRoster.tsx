import React from 'react';
import { MapPin, ShieldCheck, Star } from 'lucide-react';

export interface ProviderCardData {
  id: string;
  name: string;
  avatar?: string;
  businessName: string;
  rating: number;
  reviewCount: number;
  startingPrice: number;
  servicesOffered: string[];
  approximateDistanceKm: number;
  location: {
    lat: number;
    lng: number;
  };
  isOnline: boolean;
  kycStatus: string;
  badges: string[];
  experienceYears?: number;
}

export interface DiscoveryProviderRosterProps {
  providers: ProviderCardData[];
  selectedProviderId: string | null;
  onSelectCard: (p: ProviderCardData) => void;
  onSelectProviderForBooking?: (providerId: string, serviceName?: string) => void;
  isDark: boolean;
  language: string;
  setRadiusKm: (r: number) => void;
  setServiceType: (s: string) => void;
  fetchNearbyProviders: () => void;
}

export const DiscoveryProviderRoster: React.FC<DiscoveryProviderRosterProps> = ({
  providers,
  selectedProviderId,
  onSelectCard,
  onSelectProviderForBooking,
  isDark,
  language,
  setRadiusKm,
  setServiceType,
  fetchNearbyProviders,
}) => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        maxHeight: 560,
        overflowY: 'auto',
        paddingRight: 4,
      }}
    >
      {providers.length === 0 ? (
        /* Professional Empty State */
        <div
          style={{
            borderRadius: 16,
            backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
            border: `1px solid ${isDark ? '#334155' : '#E2E8F0'}`,
            padding: '32px 20px',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: '50%',
              backgroundColor: isDark ? '#334155' : '#F1F5F9',
              color: '#94A3B8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
            }}
          >
            <MapPin size={24} />
          </div>
          <h4
            style={{
              fontSize: '1.05rem',
              fontWeight: 800,
              color: isDark ? '#F8FAFC' : '#0F172A',
              marginBottom: 8,
            }}
          >
            {language === 'hi' ? 'कोई प्रदाता उपलब्ध नहीं' : 'No Specialists Within Range'}
          </h4>
          <p
            style={{
              fontSize: '0.84rem',
              color: isDark ? '#94A3B8' : '#64748B',
              marginBottom: 20,
              lineHeight: 1.45,
            }}
          >
            {language === 'hi'
              ? 'आपके चुने हुए दायरे में वर्तमान में कोई सत्यापित प्रदाता ऑनलाइन नहीं है।'
              : 'No verified providers are currently online within your selected radius.'}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button
              onClick={() => {
                setRadiusKm(50);
                setTimeout(fetchNearbyProviders, 100);
              }}
              style={{
                padding: '8px 14px',
                borderRadius: 10,
                backgroundColor: '#E11D48',
                color: '#FFFFFF',
                border: 'none',
                fontWeight: 700,
                fontSize: '0.82rem',
                cursor: 'pointer',
              }}
            >
              Expand Radius to 50 km
            </button>
            <button
              onClick={() => {
                setServiceType('');
                setTimeout(fetchNearbyProviders, 100);
              }}
              style={{
                padding: '8px 14px',
                borderRadius: 10,
                backgroundColor: isDark ? '#334155' : '#F1F5F9',
                color: isDark ? '#E2E8F0' : '#475569',
                border: 'none',
                fontWeight: 700,
                fontSize: '0.82rem',
                cursor: 'pointer',
              }}
            >
              Show All Service Categories
            </button>
          </div>
        </div>
      ) : (
        providers.map((p) => {
          const isSelected = selectedProviderId === p.id;
          return (
            <div
              key={p.id}
              onClick={() => onSelectCard(p)}
              style={{
                padding: '14px 16px',
                borderRadius: 16,
                backgroundColor: isSelected
                  ? isDark
                    ? '#312E81'
                    : '#EFF6FF'
                  : isDark
                  ? '#1E293B'
                  : '#FFFFFF',
                border: `1.5px solid ${
                  isSelected ? '#3B82F6' : isDark ? '#334155' : '#E2E8F0'
                }`,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                boxShadow: isSelected ? '0 4px 12px rgba(59, 130, 246, 0.15)' : 'none',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: 20,
                      backgroundColor: '#ECFDF5',
                      color: '#059669',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <ShieldCheck size={12} />
                    Verified
                  </span>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: 20,
                      backgroundColor: '#F0FDF4',
                      color: '#16A34A',
                    }}
                  >
                    🟢 Online
                  </span>
                </div>

                <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#D97706', display: 'flex', alignItems: 'center', gap: 3 }}>
                  <Star size={13} fill="#D97706" />
                  {p.rating ? p.rating.toFixed(1) : '5.0'}
                </span>
              </div>

              <h4
                style={{
                  fontSize: '0.98rem',
                  fontWeight: 800,
                  color: isDark ? '#F8FAFC' : '#0F172A',
                  margin: '0 0 4px 0',
                }}
              >
                {p.name || p.businessName}
              </h4>

              <div style={{ fontSize: '0.78rem', color: isDark ? '#94A3B8' : '#64748B', marginBottom: 10 }}>
                {p.servicesOffered?.slice(0, 2).join(' • ') || 'General Specialist'}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 8, borderTop: `1px solid ${isDark ? '#334155' : '#F1F5F9'}` }}>
                <div>
                  <span style={{ fontSize: '0.74rem', color: isDark ? '#94A3B8' : '#64748B', display: 'block' }}>
                    Distance
                  </span>
                  <span style={{ fontSize: '0.88rem', fontWeight: 800, color: isDark ? '#E2E8F0' : '#1E293B' }}>
                    {p.approximateDistanceKm} km
                  </span>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '0.74rem', color: isDark ? '#94A3B8' : '#64748B', display: 'block' }}>
                    Starting from
                  </span>
                  <span style={{ fontSize: '0.95rem', fontWeight: 800, color: '#E11D48' }}>
                    ₹{p.startingPrice || 349}
                  </span>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onSelectProviderForBooking) {
                      onSelectProviderForBooking(p.id, p.servicesOffered?.[0]);
                    }
                  }}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 8,
                    backgroundColor: '#E11D48',
                    color: '#FFFFFF',
                    border: 'none',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  Book
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
};

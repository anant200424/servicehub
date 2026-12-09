import React from 'react';
import { RefreshCw } from 'lucide-react';

export interface DiscoveryMapControlsProps {
  isDark: boolean;
  language: string;
  serviceType: string;
  setServiceType: (type: string) => void;
  radiusKm: number;
  setRadiusKm: (radius: number) => void;
  providersCount: number;
  fetchNearbyProviders: () => void;
  isLoadingProviders: boolean;
}

export const DiscoveryMapControls: React.FC<DiscoveryMapControlsProps> = ({
  isDark,
  language,
  serviceType,
  setServiceType,
  radiusKm,
  setRadiusKm,
  providersCount,
  fetchNearbyProviders,
  isLoadingProviders,
}) => {
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        padding: '16px 20px',
        borderRadius: 16,
        backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
        border: `1px solid ${isDark ? '#334155' : '#E2E8F0'}`,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        {/* Service Category */}
        <div style={{ position: 'relative' }}>
          <select
            value={serviceType}
            onChange={(e) => {
              setServiceType(e.target.value);
              setTimeout(fetchNearbyProviders, 100);
            }}
            style={{
              padding: '9px 14px',
              borderRadius: 10,
              fontSize: '0.875rem',
              fontWeight: 700,
              border: `1px solid ${isDark ? '#475569' : '#CBD5E1'}`,
              backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
              color: isDark ? '#F8FAFC' : '#0F172A',
              cursor: 'pointer',
            }}
          >
            <option value="">{language === 'hi' ? 'सभी सेवाएं (All Services)' : 'All Service Categories'}</option>
            <option value="plumber">🚿 Plumber &amp; Leak Repair</option>
            <option value="electrician">⚡ Electrician &amp; Wiring</option>
            <option value="ac-repair">❄️ AC Service &amp; Jet Clean</option>
            <option value="cleaning">🧹 Deep Home Cleaning</option>
            <option value="carpenter">🪚 Carpenter &amp; Woodwork</option>
            <option value="appliance">🔌 Appliance Repair</option>
          </select>
        </div>

        {/* Search Radius */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: '0.82rem', fontWeight: 600, color: isDark ? '#94A3B8' : '#64748B' }}>
            Radius:
          </span>
          <select
            value={radiusKm}
            onChange={(e) => {
              setRadiusKm(Number(e.target.value));
              setTimeout(fetchNearbyProviders, 100);
            }}
            style={{
              padding: '9px 12px',
              borderRadius: 10,
              fontSize: '0.875rem',
              fontWeight: 700,
              border: `1px solid ${isDark ? '#475569' : '#CBD5E1'}`,
              backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
              color: isDark ? '#F8FAFC' : '#0F172A',
              cursor: 'pointer',
            }}
          >
            <option value="5">5 km</option>
            <option value="10">10 km</option>
            <option value="20">20 km</option>
            <option value="35">35 km</option>
            <option value="50">50 km</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: '0.82rem',
            fontWeight: 700,
            padding: '6px 12px',
            borderRadius: 20,
            backgroundColor: '#ECFDF5',
            color: '#059669',
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: '#10B981',
              animation: 'pulse 1.5s infinite',
            }}
          />
          {providersCount} {language === 'hi' ? 'ऑनलाइन उपलब्ध' : 'Specialists Online'}
        </span>

        <button
          onClick={fetchNearbyProviders}
          disabled={isLoadingProviders}
          style={{
            padding: '9px 14px',
            borderRadius: 10,
            border: `1px solid ${isDark ? '#475569' : '#CBD5E1'}`,
            backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
            color: isDark ? '#F8FAFC' : '#1E293B',
            fontWeight: 700,
            fontSize: '0.82rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <RefreshCw size={15} className={isLoadingProviders ? 'animate-spin' : ''} />
          {language === 'hi' ? 'रिफ्रेश' : 'Refresh'}
        </button>
      </div>
    </div>
  );
};

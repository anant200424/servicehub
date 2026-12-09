import React from 'react';
import { Compass, Navigation, AlertCircle } from 'lucide-react';

export interface PresetCity {
  name: string;
  lat: number;
  lng: number;
}

export interface LocationPermissionBannerProps {
  isDark: boolean;
  language: string;
  locationError: string | null;
  isRequestingLocation: boolean;
  handleRequestLocation: () => void;
  presetCities: PresetCity[];
  handleSelectPresetCity: (city: PresetCity) => void;
}

export const LocationPermissionBanner: React.FC<LocationPermissionBannerProps> = ({
  isDark,
  language,
  locationError,
  isRequestingLocation,
  handleRequestLocation,
  presetCities,
  handleSelectPresetCity,
}) => {
  return (
    <div
      style={{
        borderRadius: 20,
        backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
        border: `1px solid ${isDark ? '#334155' : '#E2E8F0'}`,
        padding: '40px 24px',
        textAlign: 'center',
        boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
        maxWidth: 680,
        margin: '20px auto',
      }}
    >
      <div
        style={{
          width: 72,
          height: 72,
          borderRadius: '50%',
          backgroundColor: '#FFE4E6',
          color: '#E11D48',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 20px',
        }}
      >
        <Compass size={36} />
      </div>

      <h3
        style={{
          fontSize: '1.4rem',
          fontWeight: 800,
          color: isDark ? '#F8FAFC' : '#0F172A',
          marginBottom: 10,
        }}
      >
        {language === 'hi' ? 'निकटतम सेवा प्रदाता खोजें' : 'Find Nearby Available Service Specialists'}
      </h3>

      <p
        style={{
          fontSize: '0.95rem',
          color: isDark ? '#94A3B8' : '#64748B',
          maxWidth: 520,
          margin: '0 auto 24px',
          lineHeight: 1.5,
        }}
      >
        {language === 'hi'
          ? 'सर्विसहब को आपके आस-पास के 100% सत्यापित, ऑनलाइन और उपलब्ध तकनीशियनों को लाइव मैप पर प्रदर्शित करने के लिए आपके स्थान की अनुमति की आवश्यकता है।'
          : 'Allow location to find nearby available service providers. We use your coordinates solely to calculate distances and match online verified specialists within your service radius.'}
      </p>

      {locationError && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 12,
            backgroundColor: isDark ? '#450A0A' : '#FEF2F2',
            color: '#DC2626',
            fontSize: '0.88rem',
            marginBottom: 20,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            justifyContent: 'center',
          }}
        >
          <AlertCircle size={18} />
          <span>{locationError}</span>
        </div>
      )}

      <button
        onClick={handleRequestLocation}
        disabled={isRequestingLocation}
        style={{
          backgroundColor: '#E11D48',
          color: '#FFFFFF',
          border: 'none',
          borderRadius: 12,
          padding: '14px 32px',
          fontSize: '1rem',
          fontWeight: 800,
          cursor: isRequestingLocation ? 'wait' : 'pointer',
          boxShadow: '0 4px 14px rgba(225, 29, 72, 0.35)',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          transition: 'all 0.2s ease',
        }}
      >
        <Navigation size={18} />
        {isRequestingLocation
          ? language === 'hi'
            ? 'स्थान प्राप्त किया जा रहा है...'
            : 'Acquiring GPS Signal...'
          : language === 'hi'
          ? 'स्थान की अनुमति दें'
          : 'Allow Location to Find Nearby Providers'}
      </button>

      <div style={{ marginTop: 28, borderTop: `1px solid ${isDark ? '#334155' : '#EEF2F6'}`, paddingTop: 20 }}>
        <span style={{ fontSize: '0.82rem', color: isDark ? '#64748B' : '#94A3B8', fontWeight: 600 }}>
          {language === 'hi' ? 'या किसी प्रमुख शहर का चयन करें:' : 'Or choose from quick major metropolitan centers:'}
        </span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 12 }}>
          {presetCities.map((city) => (
            <button
              key={city.name}
              onClick={() => handleSelectPresetCity(city)}
              style={{
                padding: '8px 14px',
                borderRadius: 10,
                fontSize: '0.82rem',
                fontWeight: 600,
                backgroundColor: isDark ? '#334155' : '#F1F5F9',
                color: isDark ? '#E2E8F0' : '#475569',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              📍 {city.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { MapPin, Clock } from 'lucide-react';
import { AnalyticsCategoryItem, AnalyticsCityItem } from './types';

export interface AnalyticsCategoryAndGeoSectionProps {
  isDark: boolean;
  categories: AnalyticsCategoryItem[];
  cities: AnalyticsCityItem[];
}

export const AnalyticsCategoryAndGeoSection: React.FC<AnalyticsCategoryAndGeoSectionProps> = ({
  isDark,
  categories,
  cities,
}) => {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
        gap: 20,
      }}
    >
      {/* Left: Donut Chart - Category Revenue Share */}
      <div
        className="sh-admin-card"
        style={{
          backgroundColor: isDark ? '#111827' : '#FFFFFF',
          borderRadius: 14,
          padding: '22px 24px',
          border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E9ECF1',
          boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 14px rgba(15, 23, 42, 0.03)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#172033', margin: 0 }}>
              Category Revenue Distribution (Pie Chart)
            </h3>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: isDark ? '#94A3B8' : '#5F6878' }}>5 Sectors</span>
          </div>

          {/* Donut Graphic Visualizer */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '20px 0' }}>
            <div style={{ position: 'relative', width: 170, height: 170 }}>
              <svg width="170" height="170" viewBox="0 0 42 42">
                <circle cx="21" cy="21" r="15.91549430918954" fill="transparent" stroke={isDark ? '#1E293B' : '#F1F5F9'} strokeWidth="6" />
                {/* Segment 1: AC & HVAC (34%) */}
                <circle
                  cx="21"
                  cy="21"
                  r="15.91549430918954"
                  fill="transparent"
                  stroke="#2563EB"
                  strokeWidth="6.5"
                  strokeDasharray="34 66"
                  strokeDashoffset="25"
                />
                {/* Segment 2: Cleaning (26%) */}
                <circle
                  cx="21"
                  cy="21"
                  r="15.91549430918954"
                  fill="transparent"
                  stroke="#16A34A"
                  strokeWidth="6.5"
                  strokeDasharray="26 74"
                  strokeDashoffset="91"
                />
                {/* Segment 3: Electrical (18%) */}
                <circle
                  cx="21"
                  cy="21"
                  r="15.91549430918954"
                  fill="transparent"
                  stroke="#D97706"
                  strokeWidth="6.5"
                  strokeDasharray="18 82"
                  strokeDashoffset="65"
                />
                {/* Segment 4: Plumbing (12%) */}
                <circle
                  cx="21"
                  cy="21"
                  r="15.91549430918954"
                  fill="transparent"
                  stroke="#E91E63"
                  strokeWidth="6.5"
                  strokeDasharray="12 88"
                  strokeDashoffset="47"
                />
                {/* Segment 5: Salon (10%) */}
                <circle
                  cx="21"
                  cy="21"
                  r="15.91549430918954"
                  fill="transparent"
                  stroke="#8B5CF6"
                  strokeWidth="6.5"
                  strokeDasharray="10 90"
                  strokeDashoffset="35"
                />
              </svg>

              {/* Central Stat Badge */}
              <div
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  textAlign: 'center',
                }}
              >
                <span style={{ fontSize: '0.68rem', color: isDark ? '#94A3B8' : '#5F6878', fontWeight: 600, textTransform: 'uppercase' }}>
                  Total Buy
                </span>
                <div style={{ fontSize: '1.05rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#172033' }}>
                  ₹8.42L
                </div>
              </div>
            </div>
          </div>

          {/* Category Legend List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {categories.map((cat) => (
              <div
                key={cat.name}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 12px',
                  borderRadius: 8,
                  backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                  border: isDark ? '1px solid #334155' : '1px solid #E9ECF1',
                  fontSize: '0.8125rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: cat.color }} />
                  <span style={{ fontWeight: 600, color: isDark ? '#F8FAFC' : '#172033' }}>{cat.name}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ color: isDark ? '#94A3B8' : '#5F6878' }}>₹{cat.amount.toLocaleString('en-IN')}</span>
                  <span
                    style={{
                      padding: '2px 8px',
                      borderRadius: 6,
                      backgroundColor: isDark ? '#111827' : '#FFFFFF',
                      border: isDark ? '1px solid #334155' : '1px solid #E9ECF1',
                      fontWeight: 700,
                      color: cat.color,
                    }}
                  >
                    {cat.percentage}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Regional Market Penetration & City Share */}
      <div
        className="sh-admin-card"
        style={{
          backgroundColor: isDark ? '#111827' : '#FFFFFF',
          borderRadius: 14,
          padding: '22px 24px',
          border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E9ECF1',
          boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 14px rgba(15, 23, 42, 0.03)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#172033', margin: 0 }}>
              Metropolitan Revenue Hubs
            </h3>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#16A34A' }}>+24% Expansion</span>
          </div>
          <p style={{ fontSize: '0.8125rem', color: isDark ? '#94A3B8' : '#5F6878', margin: '0 0 20px 0' }}>
            Doorstep fulfillment demand concentrated across tier-1 urban clusters.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {cities.map((c) => (
              <div key={c.city}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem', marginBottom: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: isDark ? '#F8FAFC' : '#172033' }}>
                    <MapPin size={13} color="#E91E63" />
                    <span>{c.city}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ color: isDark ? '#F8FAFC' : '#172033', fontWeight: 800 }}>{c.revenue}</span>
                    <span style={{ color: '#16A34A', fontWeight: 700, fontSize: '0.75rem' }}>{c.growth}</span>
                  </div>
                </div>
                {/* Progress Bar */}
                <div style={{ height: 8, backgroundColor: isDark ? '#1E293B' : '#F1F5F9', borderRadius: 9999, overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${c.percentage * 2.5}%`,
                      background: 'linear-gradient(90deg, #E91E63 0%, #C2185B 100%)',
                      borderRadius: 9999,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick SLA Banner */}
        <div
          style={{
            marginTop: 20,
            padding: '14px 16px',
            borderRadius: 12,
            backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
            border: isDark ? '1px solid #334155' : '1px solid #E9ECF1',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Clock size={16} color="#2563EB" />
            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#172033' }}>Average Dispatch Latency</div>
              <div style={{ fontSize: '0.72rem', color: isDark ? '#94A3B8' : '#5F6878' }}>18.4 mins from click to specialist assignment</div>
            </div>
          </div>
          <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#2563EB' }}>Optimal</span>
        </div>
      </div>
    </div>
  );
};

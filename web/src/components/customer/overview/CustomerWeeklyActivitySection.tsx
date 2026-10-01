import React, { useState } from 'react';
import {
  BarChart2,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';

export interface CustomerWeeklyActivitySectionProps {
  isDark: boolean;
  cardBg: string;
  subtleBg: string;
  borderColor: string;
  textPrimary: string;
  textSecondary: string;
  language: string;
}

export const CustomerWeeklyActivitySection: React.FC<CustomerWeeklyActivitySectionProps> = ({
  isDark,
  cardBg,
  subtleBg,
  borderColor,
  textPrimary,
  textSecondary,
  language,
}) => {
  const [activityTimeframe, setActivityTimeframe] = useState<'week' | 'month'>('week');
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1.6fr 1fr',
        gap: 22,
        alignItems: 'stretch',
      }}
      className="sh-dashboard-chart-grid"
    >
      {/* Left Card: Weekly Service Activity & Time Saved Bar Chart */}
      <div
        style={{
          backgroundColor: cardBg,
          borderRadius: 20,
          border: `1px solid ${borderColor}`,
          padding: '22px 24px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxShadow: isDark
            ? '0 10px 25px -5px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.03)'
            : '0 4px 16px -2px rgba(15,23,42,0.05), 0 1px 3px rgba(15,23,42,0.03)',
          position: 'relative',
        }}
      >
        {/* Card Header & Controls */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                backgroundColor: isDark ? 'rgba(99, 102, 241, 0.15)' : '#EEF2FF',
                color: '#6366F1',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: isDark ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid #C7D2FE',
              }}
            >
              <BarChart2 size={20} strokeWidth={2.4} />
            </div>
            <div>
              <h3 style={{ fontSize: '0.98rem', fontWeight: 800, color: textPrimary, margin: 0, letterSpacing: '-0.02em' }}>
                {language === 'hi' ? 'डोरस्टेप सेवा गतिविधि एवं समय बचत' : 'Doorstep Activity & Time-Saved Analytics'}
              </h3>
              <span style={{ fontSize: '0.74rem', color: textSecondary }}>
                {language === 'hi' ? 'साप्ताहिक सेवा घंटे एवं व्यक्तिगत समय बचत' : 'Scheduled hours, job execution, and client productivity saved'}
              </span>
            </div>
          </div>

          {/* Timeframe Switcher */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: 3,
                borderRadius: 8,
                backgroundColor: subtleBg,
                border: `1px solid ${borderColor}`,
              }}
            >
              <button
                type="button"
                onClick={() => setActivityTimeframe('week')}
                style={{
                  border: 'none',
                  background: activityTimeframe === 'week' ? (isDark ? '#1E293B' : '#FFFFFF') : 'transparent',
                  color: activityTimeframe === 'week' ? '#6366F1' : textSecondary,
                  fontWeight: activityTimeframe === 'week' ? 700 : 500,
                  fontSize: '0.72rem',
                  padding: '4px 10px',
                  borderRadius: 6,
                  cursor: 'pointer',
                  boxShadow: activityTimeframe === 'week' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                  transition: 'all 0.15s ease',
                }}
              >
                7 Days
              </button>
              <button
                type="button"
                onClick={() => setActivityTimeframe('month')}
                style={{
                  border: 'none',
                  background: activityTimeframe === 'month' ? (isDark ? '#1E293B' : '#FFFFFF') : 'transparent',
                  color: activityTimeframe === 'month' ? '#6366F1' : textSecondary,
                  fontWeight: activityTimeframe === 'month' ? 700 : 500,
                  fontSize: '0.72rem',
                  padding: '4px 10px',
                  borderRadius: 6,
                  cursor: 'pointer',
                  boxShadow: activityTimeframe === 'month' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                  transition: 'all 0.15s ease',
                }}
              >
                4 Weeks
              </button>
            </div>
          </div>
        </div>

        {/* Top Stats Strip */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 10,
            padding: '10px 14px',
            borderRadius: 12,
            backgroundColor: subtleBg,
            border: `1px solid ${borderColor}`,
            marginBottom: 16,
          }}
        >
          <div>
            <span style={{ fontSize: '0.6875rem', fontWeight: 600, color: textSecondary, textTransform: 'uppercase' }}>
              Time Saved
            </span>
            <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#10B981', display: 'flex', alignItems: 'baseline', gap: 4 }}>
              38.5 hrs
              <span style={{ fontSize: '0.6875rem', fontWeight: 600, color: '#10B981' }}>+12.4h vs DIY</span>
            </div>
          </div>
          <div>
            <span style={{ fontSize: '0.6875rem', fontWeight: 600, color: textSecondary, textTransform: 'uppercase' }}>
              Avg Arrival ETA
            </span>
            <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#6366F1' }}>
              42 Mins
            </div>
          </div>
          <div>
            <span style={{ fontSize: '0.6875rem', fontWeight: 600, color: textSecondary, textTransform: 'uppercase' }}>
              Resolution Rate
            </span>
            <div style={{ fontSize: '1.1rem', fontWeight: 800, color: textPrimary }}>
              99.4%
            </div>
          </div>
        </div>

        {/* SVG Bar Chart */}
        <div style={{ width: '100%', height: 195, position: 'relative' }}>
          <svg viewBox="0 0 540 190" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
            <defs>
              <linearGradient id="barGradIndigo" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#818CF8" />
                <stop offset="100%" stopColor="#4F46E5" />
              </linearGradient>
              <linearGradient id="barGradRose" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FB7185" />
                <stop offset="100%" stopColor="#E11D48" />
              </linearGradient>
            </defs>

            {/* Horizontal Gridlines */}
            {[
              { y: 25, label: '6h' },
              { y: 60, label: '4.5h' },
              { y: 95, label: '3h' },
              { y: 130, label: '1.5h' },
              { y: 165, label: '0h' },
            ].map((grid) => (
              <g key={grid.y}>
                <line
                  x1="45"
                  y1={grid.y}
                  x2="520"
                  y2={grid.y}
                  stroke={isDark ? 'rgba(255,255,255,0.06)' : '#F1F5F9'}
                  strokeDasharray="4 6"
                  strokeWidth="1"
                />
                <text
                  x="38"
                  y={grid.y + 3}
                  textAnchor="end"
                  fontSize="9"
                  fontWeight="600"
                  fill={isDark ? '#64748B' : '#94A3B8'}
                >
                  {grid.label}
                </text>
              </g>
            ))}

            {/* Bar Columns */}
            {(() => {
              const items =
                activityTimeframe === 'week'
                  ? [
                      { label: 'Mon', serviceHours: 1.6, savedHours: 2.5, jobs: 1, top: 'Salon Care' },
                      { label: 'Tue', serviceHours: 0.9, savedHours: 1.5, jobs: 1, top: 'Plumbing Fix' },
                      { label: 'Wed', serviceHours: 2.4, savedHours: 3.8, jobs: 2, top: 'Electrical Safety' },
                      { label: 'Thu', serviceHours: 1.2, savedHours: 2.0, jobs: 1, top: 'AC Jet Clean' },
                      { label: 'Fri', serviceHours: 3.1, savedHours: 4.6, jobs: 2, top: 'Deep Kitchen Clean' },
                      { label: 'Sat', serviceHours: 4.8, savedHours: 7.2, jobs: 3, top: 'AC Master Service' },
                      { label: 'Sun', serviceHours: 3.8, savedHours: 5.6, jobs: 2, top: 'Full Home Sanitization' },
                    ]
                  : [
                      { label: 'Week 1', serviceHours: 7.2, savedHours: 11.4, jobs: 4, top: 'Deep Sanitization' },
                      { label: 'Week 2', serviceHours: 8.8, savedHours: 13.6, jobs: 5, top: 'AC Jet Clean & Gas' },
                      { label: 'Week 3', serviceHours: 6.0, savedHours: 9.5, jobs: 3, top: 'Electrical Overhaul' },
                      { label: 'Week 4', serviceHours: 9.8, savedHours: 15.2, jobs: 6, top: 'Full Home Refresh' },
                    ];

              const count = items.length;
              const availableWidth = 475;
              const step = availableWidth / count;

              return items.map((item, idx) => {
                const centerX = 45 + idx * step + step / 2;
                const barWidth = count === 7 ? 12 : 20;
                const gap = count === 7 ? 4 : 6;

                // Scale max 8h -> 140px height
                const h1 = Math.min((item.serviceHours / 8) * 140, 140);
                const h2 = Math.min((item.savedHours / 8) * 140, 140);
                const y1 = 165 - h1;
                const y2 = 165 - h2;
                const isHovered = hoveredBarIdx === idx;

                return (
                  <g
                    key={idx}
                    onMouseEnter={() => setHoveredBarIdx(idx)}
                    onMouseLeave={() => setHoveredBarIdx(null)}
                    style={{ cursor: 'pointer' }}
                  >
                    {/* Large Transparent Hit Area */}
                    <rect
                      x={centerX - step / 2}
                      y="15"
                      width={step}
                      height="165"
                      fill={isHovered ? (isDark ? 'rgba(255,255,255,0.03)' : 'rgba(99,102,241,0.03)') : 'transparent'}
                      rx="8"
                    />

                    {/* Primary Bar: Service Hours (Indigo) */}
                    <rect
                      x={centerX - barWidth - gap / 2}
                      y={y1}
                      width={barWidth}
                      height={h1}
                      rx="4"
                      fill="url(#barGradIndigo)"
                      opacity={isHovered ? 1 : 0.88}
                      style={{ transition: 'all 0.2s ease' }}
                    />

                    {/* Secondary Bar: Hours Saved (Rose) */}
                    <rect
                      x={centerX + gap / 2}
                      y={y2}
                      width={barWidth}
                      height={h2}
                      rx="4"
                      fill="url(#barGradRose)"
                      opacity={isHovered ? 1 : 0.88}
                      style={{ transition: 'all 0.2s ease' }}
                    />

                    {/* Day/Week Label */}
                    <text
                      x={centerX}
                      y="184"
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight={isHovered ? 800 : 600}
                      fill={isHovered ? (isDark ? '#F8FAFC' : '#0F172A') : (isDark ? '#94A3B8' : '#64748B')}
                    >
                      {item.label}
                    </text>
                  </g>
                );
              });
            })()}
          </svg>

          {/* Floating Tooltip for Hovered Bar */}
          {hoveredBarIdx !== null && (() => {
            const items =
              activityTimeframe === 'week'
                ? [
                    { label: 'Monday', serviceHours: '1.6 hrs', savedHours: '2.5 hrs saved', jobs: 1, top: 'Salon & Spa Care' },
                    { label: 'Tuesday', serviceHours: '0.9 hrs', savedHours: '1.5 hrs saved', jobs: 1, top: 'Plumbing Leak Fix' },
                    { label: 'Wednesday', serviceHours: '2.4 hrs', savedHours: '3.8 hrs saved', jobs: 2, top: 'Electrical Safety Audit' },
                    { label: 'Thursday', serviceHours: '1.2 hrs', savedHours: '2.0 hrs saved', jobs: 1, top: 'AC Jet Cleaning' },
                    { label: 'Friday', serviceHours: '3.1 hrs', savedHours: '4.6 hrs saved', jobs: 2, top: 'Deep Kitchen Sanitization' },
                    { label: 'Saturday', serviceHours: '4.8 hrs', savedHours: '7.2 hrs saved', jobs: 3, top: 'AC Master Service & Deep Clean' },
                    { label: 'Sunday', serviceHours: '3.8 hrs', savedHours: '5.6 hrs saved', jobs: 2, top: 'Full Home Sanitization' },
                  ]
                : [
                    { label: 'Week 1 (1–7 Sep)', serviceHours: '7.2 hrs', savedHours: '11.4 hrs saved', jobs: 4, top: 'Deep Sanitization' },
                    { label: 'Week 2 (8–14 Sep)', serviceHours: '8.8 hrs', savedHours: '13.6 hrs saved', jobs: 5, top: 'AC Jet Clean & Gas' },
                    { label: 'Week 3 (15–21 Sep)', serviceHours: '6.0 hrs', savedHours: '9.5 hrs saved', jobs: 3, top: 'Electrical Overhaul' },
                    { label: 'Week 4 (22–28 Sep)', serviceHours: '9.8 hrs', savedHours: '15.2 hrs saved', jobs: 6, top: 'Full Home Refresh' },
                  ];
            const item = items[hoveredBarIdx];
            if (!item) return null;
            const count = items.length;
            const pct = ((hoveredBarIdx + 0.5) / count) * 100;
            const clampedPct = Math.min(Math.max(pct, 18), 82);

            return (
              <div
                style={{
                  position: 'absolute',
                  left: `${clampedPct}%`,
                  top: 20,
                  transform: 'translateX(-50%)',
                  backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                  border: `1px solid ${borderColor}`,
                  borderRadius: 12,
                  padding: '10px 14px',
                  boxShadow: '0 12px 28px -6px rgba(15, 23, 42, 0.25), 0 0 0 1px rgba(0,0,0,0.04)',
                  pointerEvents: 'none',
                  zIndex: 20,
                  minWidth: 175,
                }}
              >
                <div style={{ fontSize: '0.72rem', fontWeight: 800, color: textPrimary, marginBottom: 4 }}>
                  {item.label}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', marginBottom: 2 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#6366F1' }} />
                  <span style={{ color: textSecondary }}>Service:</span>
                  <strong style={{ color: '#6366F1' }}>{item.serviceHours}</strong>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', marginBottom: 4 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#E11D48' }} />
                  <span style={{ color: textSecondary }}>You Saved:</span>
                  <strong style={{ color: '#E11D48' }}>{item.savedHours}</strong>
                </div>
                <div style={{ fontSize: '0.6875rem', color: textSecondary, borderTop: `1px solid ${borderColor}`, paddingTop: 4, marginTop: 4 }}>
                  {item.jobs} jobs • {item.top}
                </div>
              </div>
            );
          })()}
        </div>

        {/* Chart Footer Legend & Micro Insight */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: `1px solid ${borderColor}`, paddingTop: 12, marginTop: 8, flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: '0.72rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: '#6366F1' }} />
              <span style={{ color: textSecondary }}>On-site Service (hrs)</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: '#E11D48' }} />
              <span style={{ color: textSecondary }}>Client Time Saved (hrs)</span>
            </div>
          </div>
          <span style={{ fontSize: '0.7rem', color: '#10B981', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <CheckCircle2 size={12} />
            Peak Weekend Optimization
          </span>
        </div>
      </div>

      {/* Right Card: Service Quality Index & Category Donut/Pie */}
      <div
        style={{
          backgroundColor: cardBg,
          borderRadius: 20,
          border: `1px solid ${borderColor}`,
          padding: '22px 24px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxShadow: isDark
            ? '0 10px 25px -5px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.03)'
            : '0 4px 16px -2px rgba(15,23,42,0.05), 0 1px 3px rgba(15,23,42,0.03)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                backgroundColor: isDark ? 'rgba(16, 185, 129, 0.15)' : '#ECFDF5',
                color: '#10B981',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: isDark ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid #A7F3D0',
              }}
            >
              <ShieldCheck size={20} strokeWidth={2.4} />
            </div>
            <div>
              <h3 style={{ fontSize: '0.98rem', fontWeight: 800, color: textPrimary, margin: 0, letterSpacing: '-0.02em' }}>
                {language === 'hi' ? 'गुणवत्ता सूचकांक व वितरण' : 'Quality Index & Category Share'}
              </h3>
              <span style={{ fontSize: '0.74rem', color: textSecondary }}>
                {language === 'hi' ? 'डोरस्टेप संतुष्टि एवं सक्रिय वारंटी' : 'Verified SLA compliance & doorstep satisfaction'}
              </span>
            </div>
          </div>
        </div>

        {/* Aesthetic Multi-Segment Donut Chart */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, padding: '6px 0' }}>
          <div style={{ position: 'relative', width: 120, height: 120, flexShrink: 0 }}>
            <svg width="120" height="120" viewBox="0 0 42 42">
              {/* Background Ring */}
              <circle cx="21" cy="21" r="15.91549430918954" fill="transparent" stroke={isDark ? '#1E293B' : '#F1F5F9'} strokeWidth="5.5" />
              {/* Segment 1: Climate & AC (35%) */}
              <circle
                cx="21"
                cy="21"
                r="15.91549430918954"
                fill="transparent"
                stroke="#6366F1"
                strokeWidth="5.5"
                strokeDasharray="35 65"
                strokeDashoffset="25"
              />
              {/* Segment 2: Deep Sanitization (30%) */}
              <circle
                cx="21"
                cy="21"
                r="15.91549430918954"
                fill="transparent"
                stroke="#10B981"
                strokeWidth="5.5"
                strokeDasharray="30 70"
                strokeDashoffset="90"
              />
              {/* Segment 3: Salon & Grooming (20%) */}
              <circle
                cx="21"
                cy="21"
                r="15.91549430918954"
                fill="transparent"
                stroke="#E11D48"
                strokeWidth="5.5"
                strokeDasharray="20 80"
                strokeDashoffset="60"
              />
              {/* Segment 4: Smart Electricals (15%) */}
              <circle
                cx="21"
                cy="21"
                r="15.91549430918954"
                fill="transparent"
                stroke="#F59E0B"
                strokeWidth="5.5"
                strokeDasharray="15 85"
                strokeDashoffset="40"
              />
            </svg>
            {/* Center Badge */}
            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '1.05rem', fontWeight: 800, color: textPrimary, lineHeight: 1.1 }}>4.92 ★</div>
              <div style={{ fontSize: '0.58rem', color: '#10B981', fontWeight: 700, letterSpacing: '0.03em', textTransform: 'uppercase' }}>98.8% CSAT</div>
            </div>
          </div>

          {/* Category Legend Rows */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
            {[
              { name: 'Climate & AC Systems', pct: 35, color: '#6366F1' },
              { name: 'Deep Sanitization', pct: 30, color: '#10B981' },
              { name: 'Salon & Grooming', pct: 20, color: '#E11D48' },
              { name: 'Smart Electricals', pct: 15, color: '#F59E0B' },
            ].map((cat, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.72rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: cat.color }} />
                  <span style={{ fontWeight: 600, color: textPrimary }}>{cat.name}</span>
                </div>
                <span style={{ fontWeight: 700, color: cat.color }}>{cat.pct}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* 4 SLA & Quality Assurances */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 8,
            borderTop: `1px solid ${borderColor}`,
            paddingTop: 12,
            marginTop: 6,
          }}
        >
          <div style={{ padding: '8px 10px', borderRadius: 8, backgroundColor: subtleBg, border: `1px solid ${borderColor}` }}>
            <div style={{ fontSize: '0.65rem', color: textSecondary, fontWeight: 600 }}>On-Time Arrival</div>
            <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#10B981' }}>98.6% Met</div>
          </div>
          <div style={{ padding: '8px 10px', borderRadius: 8, backgroundColor: subtleBg, border: `1px solid ${borderColor}` }}>
            <div style={{ fontSize: '0.65rem', color: textSecondary, fontWeight: 600 }}>Specialist Vetting</div>
            <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#6366F1' }}>100% KYC</div>
          </div>
          <div style={{ padding: '8px 10px', borderRadius: 8, backgroundColor: subtleBg, border: `1px solid ${borderColor}` }}>
            <div style={{ fontSize: '0.65rem', color: textSecondary, fontWeight: 600 }}>Rework Guarantee</div>
            <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#E11D48' }}>30-Day Free</div>
          </div>
          <div style={{ padding: '8px 10px', borderRadius: 8, backgroundColor: subtleBg, border: `1px solid ${borderColor}` }}>
            <div style={{ fontSize: '0.65rem', color: textSecondary, fontWeight: 600 }}>Damage Insurance</div>
            <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#F59E0B' }}>₹10,000 Free</div>
          </div>
        </div>
      </div>
    </div>
  );
};

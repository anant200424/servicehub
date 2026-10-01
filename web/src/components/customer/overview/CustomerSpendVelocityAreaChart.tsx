import React from 'react';
import { ArrowUpRight } from 'lucide-react';

export interface CustomerSpendVelocityAreaChartProps {
  chartMetric: 'spend' | 'visits';
  customerSelectedMonth: number;
  customerHoveredMonth: number | null;
  setCustomerSelectedMonth: (idx: number) => void;
  setCustomerHoveredMonth: (idx: number | null) => void;
  isDark: boolean;
}

export const CustomerSpendVelocityAreaChart: React.FC<CustomerSpendVelocityAreaChartProps> = ({
  chartMetric,
  customerSelectedMonth,
  customerHoveredMonth,
  setCustomerSelectedMonth,
  setCustomerHoveredMonth,
  isDark,
}) => {
  return (
    <div
      style={{
        backgroundColor: isDark ? '#0B1120' : '#FAFCFF',
        borderRadius: 16,
        border: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6',
        padding: '18px 20px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        minHeight: 340,
      }}
    >
      {/* Subheader */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <div>
          <span
            style={{
              fontSize: '0.6875rem',
              fontWeight: 800,
              color: isDark ? '#94A3B8' : '#64748B',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            {chartMetric === 'spend' ? 'Monthly Expenditure (₹ INR)' : 'Completed Doorstep Visits'}
          </span>
          <div style={{ fontSize: '1.18rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', marginTop: 2 }}>
            {chartMetric === 'spend' ? '₹3,450' : '4 Visits'}
            <span style={{ fontSize: '0.74rem', fontWeight: 500, color: isDark ? '#94A3B8' : '#64748B', marginLeft: 8 }}>
              in September (Latest)
            </span>
          </div>
        </div>
        <span
          style={{
            fontSize: '0.6875rem',
            color: '#10B981',
            fontWeight: 700,
            backgroundColor: isDark ? 'rgba(16, 185, 129, 0.15)' : '#ECFDF5',
            border: isDark ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid #A7F3D0',
            padding: '3px 8px',
            borderRadius: 6,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
          }}
        >
          <ArrowUpRight size={12} strokeWidth={2.5} />
          +14.2% vs last cycle
        </span>
      </div>

      {/* Chart Container with Increased Height (195px) */}
      <div style={{ width: '100%', height: 195, position: 'relative' }}>
        <svg
          viewBox="0 0 540 195"
          style={{ width: '100%', height: '100%', overflow: 'visible' }}
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="shSpendGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E11D48" stopOpacity={isDark ? 0.32 : 0.18} />
              <stop offset="65%" stopColor="#E11D48" stopOpacity={isDark ? 0.08 : 0.03} />
              <stop offset="100%" stopColor="#E11D48" stopOpacity={0.0} />
            </linearGradient>
            <filter id="shLineShadow" x="-10%" y="-10%" width="120%" height="130%">
              <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#E11D48" floodOpacity="0.25" />
            </filter>
          </defs>

          {/* Background Horizontal Grid Lines with Reference Labels */}
          {[
            { y: 20, val: chartMetric === 'spend' ? '₹4k' : '5' },
            { y: 51, val: chartMetric === 'spend' ? '₹3k' : '4' },
            { y: 82, val: chartMetric === 'spend' ? '₹2k' : '3' },
            { y: 113, val: chartMetric === 'spend' ? '₹1k' : '2' },
            { y: 145, val: chartMetric === 'spend' ? '₹0' : '0' },
          ].map((grid) => (
            <g key={grid.y}>
              <line
                x1="45"
                y1={grid.y}
                x2="520"
                y2={grid.y}
                stroke={isDark ? 'rgba(255, 255, 255, 0.06)' : '#F1F5F9'}
                strokeDasharray="4 6"
                strokeWidth="1"
              />
              <text
                x="38"
                y={grid.y + 3.5}
                textAnchor="end"
                fontSize="9"
                fontWeight="600"
                fill={isDark ? '#64748B' : '#94A3B8'}
              >
                {grid.val}
              </text>
            </g>
          ))}

          {/* Area Fill */}
          <path
            d={
              chartMetric === 'spend'
                ? "M 45 106 C 92 106, 92 68, 140 68 C 187 68, 187 88, 235 88 C 282 88, 282 46, 330 46 C 377 46, 377 76, 425 76 C 472 76, 472 32, 520 32 L 520 145 L 45 145 Z"
                : "M 45 114 C 92 114, 92 82, 140 82 C 187 82, 187 114, 235 114 C 282 114, 282 50, 330 50 C 377 50, 377 82, 425 82 C 472 82, 472 50, 520 50 L 520 145 L 45 145 Z"
            }
            fill="url(#shSpendGrad)"
          />

          {/* Spline Curve Stroke */}
          <path
            d={
              chartMetric === 'spend'
                ? "M 45 106 C 92 106, 92 68, 140 68 C 187 68, 187 88, 235 88 C 282 88, 282 46, 330 46 C 377 46, 377 76, 425 76 C 472 76, 472 32, 520 32"
                : "M 45 114 C 92 114, 92 82, 140 82 C 187 82, 187 114, 235 114 C 282 114, 282 50, 330 50 C 377 50, 377 82, 425 82 C 472 82, 472 50, 520 50"
            }
            fill="none"
            stroke="#E11D48"
            strokeWidth="2.8"
            strokeLinecap="round"
            filter="url(#shLineShadow)"
          />

          {/* Active Month Beacon Crosshair */}
          {(() => {
            const pts = [
              { x: 45, y: chartMetric === 'spend' ? 106 : 114 },
              { x: 140, y: chartMetric === 'spend' ? 68 : 82 },
              { x: 235, y: chartMetric === 'spend' ? 88 : 114 },
              { x: 330, y: chartMetric === 'spend' ? 46 : 50 },
              { x: 425, y: chartMetric === 'spend' ? 76 : 82 },
              { x: 520, y: chartMetric === 'spend' ? 32 : 50 },
            ];
            const activeIdx = customerHoveredMonth !== null ? customerHoveredMonth : customerSelectedMonth;
            const activePt = pts[activeIdx];
            if (!activePt) return null;
            return (
              <g>
                <line
                  x1={activePt.x}
                  y1="14"
                  x2={activePt.x}
                  y2="145"
                  stroke="#E11D48"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                  opacity="0.6"
                />
                <circle cx={activePt.x} cy={activePt.y} r="9" fill="#E11D48" fillOpacity="0.15" />
                <circle cx={activePt.x} cy={activePt.y} r="5" fill="#E11D48" />
                <circle cx={activePt.x} cy={activePt.y} r="2" fill="#FFFFFF" />
              </g>
            );
          })()}

          {/* Interactive Month Nodes */}
          {[
            { month: 'Apr', spend: '₹1,299', visits: 2, x: 45, y: chartMetric === 'spend' ? 106 : 114 },
            { month: 'May', spend: '₹2,450', visits: 3, x: 140, y: chartMetric === 'spend' ? 68 : 82 },
            { month: 'Jun', spend: '₹1,850', visits: 2, x: 235, y: chartMetric === 'spend' ? 88 : 114 },
            { month: 'Jul', spend: '₹3,100', visits: 4, x: 330, y: chartMetric === 'spend' ? 46 : 50 },
            { month: 'Aug', spend: '₹2,199', visits: 3, x: 425, y: chartMetric === 'spend' ? 76 : 82 },
            { month: 'Sep', spend: '₹3,450', visits: 4, x: 520, y: chartMetric === 'spend' ? 32 : 50 },
          ].map((pt, idx) => {
            const isSelected = customerSelectedMonth === idx;
            const isHovered = customerHoveredMonth === idx;
            return (
              <g
                key={idx}
                onClick={() => setCustomerSelectedMonth(idx)}
                onMouseEnter={() => setCustomerHoveredMonth(idx)}
                onMouseLeave={() => setCustomerHoveredMonth(null)}
                style={{ cursor: 'pointer' }}
              >
                {/* Large Transparent Hit Box */}
                <rect x={pt.x - 28} y="10" width="56" height="155" fill="transparent" />

                {/* Normal Node Dot (when not hovered/selected) */}
                {!isSelected && !isHovered && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="3.5"
                    fill={isDark ? '#0B1120' : '#FFFFFF'}
                    stroke="#E11D48"
                    strokeWidth="2"
                  />
                )}

                {/* Month X-Axis Label */}
                <text
                  x={pt.x}
                  y={168}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight={isSelected ? 800 : isHovered ? 700 : 500}
                  fill={isSelected ? '#E11D48' : isHovered ? (isDark ? '#F8FAFC' : '#0F172A') : (isDark ? '#94A3B8' : '#64748B')}
                >
                  {pt.month}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Floating Tooltip Card */}
        {customerHoveredMonth !== null && (() => {
          const pts = [
            { month: 'April 2026', spend: '₹1,299', visits: 2, topService: 'Salon & Spa Care', change: '+8% vs Mar', x: 45, y: chartMetric === 'spend' ? 106 : 114 },
            { month: 'May 2026', spend: '₹2,450', visits: 3, topService: 'Master AC Service', change: '+88% vs Apr', x: 140, y: chartMetric === 'spend' ? 68 : 82 },
            { month: 'June 2026', spend: '₹1,850', visits: 2, topService: 'Deep Home Sanitization', change: '-24% vs May', x: 235, y: chartMetric === 'spend' ? 88 : 114 },
            { month: 'July 2026', spend: '₹3,100', visits: 4, topService: 'Deep Home Sanitization', change: '+67% vs Jun', x: 330, y: chartMetric === 'spend' ? 46 : 50 },
            { month: 'August 2026', spend: '₹2,199', visits: 3, topService: 'Electrical Safety Audit', change: '-29% vs Jul', x: 425, y: chartMetric === 'spend' ? 76 : 82 },
            { month: 'September 2026', spend: '₹3,450', visits: 4, topService: 'Deep Home Sanitization', change: '+56% vs Aug', x: 520, y: chartMetric === 'spend' ? 32 : 50 },
          ];
          const hov = pts[customerHoveredMonth];
          if (!hov) return null;
          const leftPct = (hov.x / 540) * 100;
          const clampedPct = Math.min(Math.max(leftPct, 18), 82);

          return (
            <div
              style={{
                position: 'absolute',
                left: `${clampedPct}%`,
                top: `${(hov.y / 195) * 100}%`,
                transform: 'translate(-50%, -120%)',
                backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                border: '1px solid var(--sh-border, #E2E8F0)',
                borderRadius: 10,
                padding: '8px 12px',
                boxShadow: '0 10px 24px -4px rgba(15, 23, 42, 0.22), 0 0 0 1px rgba(0,0,0,0.04)',
                pointerEvents: 'none',
                zIndex: 30,
                minWidth: 155,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 3 }}>
                <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B' }}>
                  {hov.month}
                </span>
                <span style={{ fontSize: '0.65rem', fontWeight: 700, color: hov.change.startsWith('+') ? '#10B981' : '#EF4444' }}>
                  {hov.change}
                </span>
              </div>
              <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#E11D48', lineHeight: 1.15 }}>
                {chartMetric === 'spend' ? hov.spend : `${hov.visits} Visits`}
              </div>
              <div style={{ fontSize: '0.7rem', color: isDark ? '#CBD5E1' : '#475569', marginTop: 3, display: 'flex', alignItems: 'center', gap: 4 }}>
                <span>{hov.visits} bookings</span>
                <span>•</span>
                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{hov.topService}</span>
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
};

import React from 'react';

export interface VelocityBarChartProps {
  isDark: boolean;
  statHoveredIndex: number | null;
  setStatHoveredIndex: (idx: number | null) => void;
  kpiSelectedMonth: number;
  setKpiSelectedMonth: (idx: number) => void;
}

export const VelocityBarChart: React.FC<VelocityBarChartProps> = ({
  isDark,
  statHoveredIndex,
  setStatHoveredIndex,
  kpiSelectedMonth,
  setKpiSelectedMonth,
}) => {
  const statsData = [
    { month: 'Jan', orders: 16800, gmv: '₹1.17 Cr', growth: '+14.2%', topService: 'AC Jet Cleaning' },
    { month: 'Feb', orders: 6400, gmv: '₹44.8 L', growth: '-61.9%', topService: 'Switchboard Repair' },
    { month: 'Mar', orders: 22800, gmv: '₹1.59 Cr', growth: '+256.2%', topService: 'Deep Home Cleaning' },
    { month: 'Apr', orders: 19200, gmv: '₹1.34 Cr', growth: '-15.8%', topService: 'AC Gas Recharging' },
    { month: 'May', orders: 13600, gmv: '₹95.2 L', growth: '-29.2%', topService: 'Plumbing Emergency' },
    { month: 'Jun', orders: 19800, gmv: '₹1.38 Cr', growth: '+45.6%', topService: 'Kitchen Degreasing' },
    { month: 'Jul', orders: 7600, gmv: '₹53.2 L', growth: '-61.6%', topService: 'Sofa Shampooing' },
    { month: 'Aug', orders: 450, gmv: '₹3.15 L', growth: '-94.1%', topService: 'Locksmith Support' },
    { month: 'Sep', orders: 16400, gmv: '₹1.14 Cr', growth: '+35.4%', topService: 'Salon Haircut & Spa' },
    { month: 'Oct', orders: 28000, gmv: '₹1.96 Cr', growth: '+70.7% (Peak)', topService: 'Festival Full Deep Cleaning' },
    { month: 'Nov', orders: 15900, gmv: '₹1.11 Cr', growth: '-43.2%', topService: 'Appliance Diagnostics' },
    { month: 'Dec', orders: 13200, gmv: '₹92.4 L', growth: '-17.0%', topService: 'Geyser & Winter Care' },
  ];

  const maxVal = 28000;
  const svgWidth = 800;
  const svgHeight = 170;
  const chartTop = 16;
  const chartBottom = 138;
  const chartHeight = chartBottom - chartTop; // 122px
  const startX = 46;
  const endX = 784;
  const colWidth = (endX - startX) / statsData.length; // ~61.5px
  const barWidth = 30;

  // Grid tick values (0, 7k, 14k, 21k, 28k)
  const gridTicks = [0, 7000, 14000, 21000, 28000];

  return (
    <div style={{ position: 'relative', width: '100%', maxHeight: 165, marginBottom: 4, overflow: 'hidden' }}>
      <svg
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        style={{ width: '100%', height: 'auto', maxHeight: 165, display: 'block', overflow: 'hidden' }}
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="shActiveBarGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E91E63" />
            <stop offset="100%" stopColor="#C2185B" />
          </linearGradient>
          <linearGradient id="shDefaultBarGradLight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#E2E8F0" />
          </linearGradient>
          <linearGradient id="shDefaultBarGradDark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>
        </defs>

        {/* Subtle Horizontal Gridlines & Y-Axis Labels */}
        {gridTicks.map((val) => {
          const y = chartBottom - (val / maxVal) * chartHeight;
          const label = val === 0 ? '0' : `${val / 1000}k`;
          return (
            <g key={val}>
              <line
                x1={startX}
                y1={y}
                x2={endX}
                y2={y}
                stroke={isDark ? 'rgba(255, 255, 255, 0.06)' : '#F1F5F9'}
                strokeWidth="1"
                strokeDasharray={val === 0 ? 'none' : '3 3'}
              />
              <text
                x={startX - 8}
                y={y + 3}
                textAnchor="end"
                fontSize="9.5"
                fontWeight="500"
                fill={isDark ? '#64748B' : '#94A3B8'}
                fontFamily="system-ui, -apple-system, sans-serif"
              >
                {label}
              </text>
            </g>
          );
        })}

        {/* Minimal Bars */}
        {statsData.map((d, idx) => {
          const bHeight = Math.max(6, (d.orders / maxVal) * chartHeight);
          const by = chartBottom - bHeight;
          const colCenter = startX + idx * colWidth + colWidth / 2;
          const bx = colCenter - barWidth / 2;
          const isHovered = statHoveredIndex === idx;
          const isSelected = kpiSelectedMonth === idx;

          const barFill = isSelected
            ? 'url(#shActiveBarGrad)'
            : isHovered
            ? (isDark ? '#F48FB1' : '#E91E63')
            : isDark
            ? 'url(#shDefaultBarGradDark)'
            : 'url(#shDefaultBarGradLight)';

          return (
            <g
              key={d.month}
              onClick={() => setKpiSelectedMonth(idx)}
              onMouseEnter={() => setStatHoveredIndex(idx)}
              onMouseLeave={() => setStatHoveredIndex(null)}
              style={{ cursor: 'pointer' }}
            >
              {/* Hit Target Slice */}
              <rect
                x={startX + idx * colWidth}
                y={chartTop}
                width={colWidth}
                height={chartHeight + 25}
                fill="transparent"
              />

              {/* Hover / Selected subtle column aura */}
              {(isHovered || isSelected) && (
                <rect
                  x={bx - 4}
                  y={chartTop}
                  width={barWidth + 8}
                  height={chartHeight}
                  fill="#E91E63"
                  opacity={isDark ? '0.09' : '0.05'}
                  rx="6"
                />
              )}

              {/* Production Rounded Bar */}
              <rect
                x={bx}
                y={by}
                width={barWidth}
                height={bHeight}
                fill={barFill}
                rx="5"
                ry="5"
                style={{
                  transition: 'all 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
                  filter: isHovered || isSelected
                    ? 'drop-shadow(0 2px 6px rgba(233, 30, 99, 0.22))'
                    : 'none',
                  opacity: statHoveredIndex !== null && !isHovered && !isSelected ? 0.65 : 1,
                }}
              />

              {/* Month Label on X-Axis */}
              <text
                x={colCenter}
                y={156}
                textAnchor="middle"
                fontSize="10"
                fontWeight={isSelected ? 700 : isHovered ? 700 : 500}
                fill={isSelected ? (isDark ? '#F8FAFC' : '#0F172A') : isHovered ? (isDark ? '#E2E8F0' : '#1E293B') : (isDark ? '#94A3B8' : '#64748B')}
                fontFamily="system-ui, -apple-system, sans-serif"
              >
                {d.month}
              </text>

              {/* Value Indicator on Bar Top when hovered or selected */}
              {(isHovered || isSelected) && (
                <text
                  x={colCenter}
                  y={Math.max(12, by - 4)}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="700"
                  fill={isDark ? '#F1F5F9' : '#0F172A'}
                  fontFamily="system-ui, -apple-system, sans-serif"
                >
                  {d.orders >= 1000 ? `${(d.orders / 1000).toFixed(d.orders % 1000 === 0 ? 0 : 1)}k` : d.orders}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Floating Interactive Tooltip on Hover */}
      {statHoveredIndex !== null && (
        <div
          style={{
            position: 'absolute',
            left: `${Math.max(12, Math.min(88, ((startX + statHoveredIndex * colWidth + colWidth / 2) / svgWidth) * 100))}%`,
            top: `${(Math.max(chartTop, chartBottom - (statsData[statHoveredIndex].orders / maxVal) * chartHeight) / svgHeight) * 100}%`,
            transform: 'translate(-50%, -115%)',
            backgroundColor: isDark ? 'rgba(15, 23, 42, 0.96)' : 'rgba(255, 255, 255, 0.98)',
            backdropFilter: 'blur(10px)',
            padding: '10px 14px',
            borderRadius: 10,
            border: isDark ? '1px solid #1E293B' : '1px solid #E9ECF1',
            boxShadow: '0 4px 14px rgba(15, 23, 42, 0.08)',
            pointerEvents: 'none',
            zIndex: 30,
            minWidth: 190,
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#172033', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {statsData[statHoveredIndex].month} 2026
            </span>
            <span
              style={{
                fontSize: '0.625rem',
                fontWeight: 700,
                padding: '1px 6px',
                borderRadius: 9999,
                backgroundColor: statHoveredIndex === 9 ? 'rgba(233, 30, 99, 0.12)' : 'rgba(22, 163, 74, 0.12)',
                color: statHoveredIndex === 9 ? '#E91E63' : '#16A34A',
              }}
            >
              {statsData[statHoveredIndex].growth}
            </span>
          </div>
          <div style={{ fontSize: '0.78rem', display: 'flex', justifyContent: 'space-between', gap: 12 }}>
            <span style={{ color: isDark ? '#94A3B8' : '#5F6878' }}>Bookings:</span>
            <strong style={{ color: isDark ? '#F8FAFC' : '#172033', fontWeight: 700 }}>
              {statsData[statHoveredIndex].orders.toLocaleString('en-IN')}
            </strong>
          </div>
          <div style={{ fontSize: '0.78rem', display: 'flex', justifyContent: 'space-between', gap: 12, marginTop: 2 }}>
            <span style={{ color: isDark ? '#94A3B8' : '#5F6878' }}>Gross GMV:</span>
            <strong style={{ color: '#16A34A', fontWeight: 700 }}>{statsData[statHoveredIndex].gmv}</strong>
          </div>
          <div style={{ fontSize: '0.75rem', display: 'flex', justifyContent: 'space-between', gap: 12, marginTop: 2 }}>
            <span style={{ color: isDark ? '#94A3B8' : '#5F6878' }}>Top Service:</span>
            <strong style={{ color: '#2563EB', fontWeight: 600 }}>{statsData[statHoveredIndex].topService}</strong>
          </div>
        </div>
      )}
    </div>
  );
};

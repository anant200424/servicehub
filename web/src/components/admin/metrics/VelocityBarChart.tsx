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
  const avgVal = 15000; // Benchmark average ~15k
  const svgWidth = 840;
  const svgHeight = 185;
  const chartTop = 32;
  const chartBottom = 152;
  const chartHeight = chartBottom - chartTop; // 120px
  const startX = 46;
  const colWidth = 60; // 12 * 60 = 720px (from x=46 to x=766)
  const endX = startX + statsData.length * colWidth; // 766
  const barWidth = 24; // Balanced modern bar width
  const trackWidth = 32; // Background channel track width

  // Grid tick values (0, 7k, 14k, 21k, 28k)
  const gridTicks = [0, 7000, 14000, 21000, 28000];
  const avgY = chartBottom - (avgVal / maxVal) * chartHeight;

  return (
    <div style={{ position: 'relative', width: '100%', maxHeight: 185, marginBottom: 2, overflow: 'visible' }}>
      <svg
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        style={{ width: '100%', height: 'auto', maxHeight: 185, display: 'block', overflow: 'visible' }}
        preserveAspectRatio="none"
      >
        <defs>
          {/* Active Bar Gradient - Swiggy/Amazon Tech Red/Rose */}
          <linearGradient id="shActiveBarGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E11D48" />
            <stop offset="100%" stopColor="#9F1239" />
          </linearGradient>

          {/* Hover Bar Gradient */}
          <linearGradient id="shHoverBarGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FB7185" />
            <stop offset="100%" stopColor="#E11D48" />
          </linearGradient>

          {/* Default Inactive Bar - Light Mode (Clean Slate Gradient) */}
          <linearGradient id="shDefaultBarLight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#64748B" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>

          {/* Default Inactive Bar - Dark Mode */}
          <linearGradient id="shDefaultBarDark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#64748B" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>

          {/* Filter for Active Bar Glow */}
          <filter id="shActiveGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#E11D48" floodOpacity={isDark ? "0.45" : "0.32"} />
          </filter>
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
                stroke={isDark ? 'rgba(255, 255, 255, 0.06)' : '#E2E8F0'}
                strokeWidth="1"
                strokeDasharray={val === 0 ? 'none' : '3 3'}
              />
              <text
                x={startX - 10}
                y={y + 3.5}
                textAnchor="end"
                fontSize="9"
                fontWeight="600"
                fill={isDark ? '#64748B' : '#94A3B8'}
                fontFamily="system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
              >
                {label}
              </text>
            </g>
          );
        })}

        {/* Benchmark Reference Target Line (Avg 15k) with Non-Colliding Gutter Badge */}
        <g>
          <line
            x1={startX}
            y1={avgY}
            x2={endX}
            y2={avgY}
            stroke={isDark ? 'rgba(245, 158, 11, 0.45)' : 'rgba(217, 119, 6, 0.45)'}
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          {/* Reference Line Label in Dedicated Right Gutter (Past Dec Column) */}
          <rect
            x={endX + 6}
            y={avgY - 8}
            width="58"
            height="16"
            rx="4"
            fill={isDark ? '#1E293B' : '#FEF3C7'}
            stroke={isDark ? 'rgba(245, 158, 11, 0.35)' : '#FDE68A'}
            strokeWidth="0.8"
          />
          <text
            x={endX + 35}
            y={avgY + 4}
            textAnchor="middle"
            fontSize="8.5"
            fontWeight="700"
            fill={isDark ? '#FBBF24' : '#B45309'}
            fontFamily="system-ui, -apple-system, sans-serif"
          >
            Avg: 15.0k
          </text>
        </g>

        {/* Month Columns: Background Channel Track + Data Bar + X Label */}
        {statsData.map((d, idx) => {
          const bHeight = Math.max(8, (d.orders / maxVal) * chartHeight);
          const by = chartBottom - bHeight;
          const colCenter = startX + idx * colWidth + colWidth / 2;
          const bx = colCenter - barWidth / 2;
          const trackX = colCenter - trackWidth / 2;
          const isHovered = statHoveredIndex === idx;
          const isSelected = kpiSelectedMonth === idx;

          const barFill = isSelected
            ? 'url(#shActiveBarGrad)'
            : isHovered
            ? 'url(#shHoverBarGrad)'
            : isDark
            ? 'url(#shDefaultBarDark)'
            : 'url(#shDefaultBarLight)';

          const badgeY = Math.max(6, by - 22);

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
                y={chartTop - 12}
                width={colWidth}
                height={chartHeight + 42}
                fill="transparent"
              />

              {/* Background Channel Track (Ghost Pillar) */}
              <rect
                x={trackX}
                y={chartTop}
                width={trackWidth}
                height={chartHeight}
                rx="6"
                fill={
                  isSelected
                    ? isDark
                      ? 'rgba(225, 29, 72, 0.08)'
                      : 'rgba(225, 29, 72, 0.04)'
                    : isHovered
                    ? isDark
                      ? 'rgba(255, 255, 255, 0.05)'
                      : '#F8FAFC'
                    : isDark
                    ? 'rgba(255, 255, 255, 0.02)'
                    : '#F8FAFC'
                }
                stroke={
                  isSelected
                    ? isDark
                      ? 'rgba(225, 29, 72, 0.25)'
                      : 'rgba(225, 29, 72, 0.15)'
                    : 'none'
                }
                strokeWidth="1"
                style={{ transition: 'all 0.18s ease' }}
              />

              {/* Enterprise Precision Data Bar */}
              <rect
                x={bx}
                y={by}
                width={barWidth}
                height={bHeight}
                rx="5"
                ry="5"
                fill={barFill}
                filter={isSelected ? 'url(#shActiveGlow)' : 'none'}
                style={{
                  transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                  opacity: statHoveredIndex !== null && !isHovered && !isSelected ? 0.55 : 1,
                }}
              />

              {/* Floating Value Pill Badge on Active / Hovered Bar */}
              {(isSelected || isHovered) && (
                <g style={{ transition: 'all 0.18s ease' }}>
                  {/* Badge Container */}
                  <rect
                    x={colCenter - 18}
                    y={badgeY}
                    width="36"
                    height="16"
                    rx="4"
                    fill={isSelected ? '#E11D48' : isDark ? '#1E293B' : '#0F172A'}
                    filter={isSelected ? 'drop-shadow(0 2px 5px rgba(225, 29, 72, 0.35))' : 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.15))'}
                  />
                  {/* Micro Pointer Arrow */}
                  <polygon
                    points={`${colCenter - 3.5},${badgeY + 16} ${colCenter + 3.5},${badgeY + 16} ${colCenter},${badgeY + 19.5}`}
                    fill={isSelected ? '#E11D48' : isDark ? '#1E293B' : '#0F172A'}
                  />
                  {/* Text */}
                  <text
                    x={colCenter}
                    y={badgeY + 11.5}
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="800"
                    fill="#FFFFFF"
                    fontFamily="system-ui, -apple-system, sans-serif"
                    letterSpacing="-0.02em"
                  >
                    {d.orders >= 1000 ? `${(d.orders / 1000).toFixed(d.orders % 1000 === 0 ? 0 : 1)}k` : d.orders}
                  </text>
                </g>
              )}

              {/* Month Label on X-Axis */}
              <text
                x={colCenter}
                y={168}
                textAnchor="middle"
                fontSize="10"
                fontWeight={isSelected ? 800 : isHovered ? 700 : 500}
                fill={
                  isSelected
                    ? isDark
                      ? '#FB7185'
                      : '#E11D48'
                    : isHovered
                    ? isDark
                      ? '#F8FAFC'
                      : '#0F172A'
                    : isDark
                    ? '#94A3B8'
                    : '#64748B'
                }
                fontFamily="system-ui, -apple-system, sans-serif"
              >
                {d.month}
              </text>

              {/* Active Indicator Dot under Selected Month */}
              {isSelected && (
                <circle
                  cx={colCenter}
                  cy={177}
                  r="2"
                  fill={isDark ? '#FB7185' : '#E11D48'}
                />
              )}
            </g>
          );
        })}
      </svg>

      {/* Floating Glassmorphic Tooltip on Hover */}
      {statHoveredIndex !== null && (
        <div
          style={{
            position: 'absolute',
            left: `${Math.max(12, Math.min(88, ((startX + statHoveredIndex * colWidth + colWidth / 2) / svgWidth) * 100))}%`,
            top: `${(Math.max(chartTop, chartBottom - (statsData[statHoveredIndex].orders / maxVal) * chartHeight) / svgHeight) * 100}%`,
            transform: 'translate(-50%, -115%)',
            backgroundColor: isDark ? 'rgba(15, 23, 42, 0.95)' : 'rgba(255, 255, 255, 0.97)',
            backdropFilter: 'blur(12px)',
            padding: '10px 14px',
            borderRadius: 10,
            border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid #E2E8F0',
            boxShadow: isDark
              ? '0 10px 25px -5px rgba(0, 0, 0, 0.6), 0 4px 10px rgba(0, 0, 0, 0.4)'
              : '0 10px 25px -5px rgba(15, 23, 42, 0.12), 0 4px 8px -2px rgba(15, 23, 42, 0.04)',
            pointerEvents: 'none',
            zIndex: 40,
            minWidth: 200,
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ fontSize: '0.74rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', letterSpacing: '-0.01em' }}>
              {statsData[statHoveredIndex].month} 2026
            </span>
            <span
              style={{
                fontSize: '0.625rem',
                fontWeight: 700,
                padding: '2px 7px',
                borderRadius: 9999,
                backgroundColor: statHoveredIndex === 9
                  ? 'rgba(225, 29, 72, 0.12)'
                  : statsData[statHoveredIndex].growth.startsWith('+')
                  ? 'rgba(22, 163, 74, 0.12)'
                  : 'rgba(239, 68, 68, 0.12)',
                color: statHoveredIndex === 9
                  ? '#E11D48'
                  : statsData[statHoveredIndex].growth.startsWith('+')
                  ? '#16A34A'
                  : '#EF4444',
              }}
            >
              {statsData[statHoveredIndex].growth}
            </span>
          </div>
          <div style={{ fontSize: '0.76rem', display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 3 }}>
            <span style={{ color: isDark ? '#94A3B8' : '#64748B' }}>Total Bookings:</span>
            <strong style={{ color: isDark ? '#F8FAFC' : '#0F172A', fontWeight: 700 }}>
              {statsData[statHoveredIndex].orders.toLocaleString('en-IN')}
            </strong>
          </div>
          <div style={{ fontSize: '0.76rem', display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 3 }}>
            <span style={{ color: isDark ? '#94A3B8' : '#64748B' }}>Gross GMV:</span>
            <strong style={{ color: '#16A34A', fontWeight: 700 }}>{statsData[statHoveredIndex].gmv}</strong>
          </div>
          <div style={{ fontSize: '0.74rem', display: 'flex', justifyContent: 'space-between', gap: 12, paddingTop: 4, borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #F1F5F9' }}>
            <span style={{ color: isDark ? '#94A3B8' : '#64748B' }}>Top Category:</span>
            <strong style={{ color: isDark ? '#38BDF8' : '#0284C7', fontWeight: 600 }}>{statsData[statHoveredIndex].topService}</strong>
          </div>
        </div>
      )}
    </div>
  );
};

export default VelocityBarChart;

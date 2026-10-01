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
    { month: 'Jan', orders: 16800, color: '#BAE6FD', gmv: '₹1.17 Cr', growth: '+14.2%', topService: 'AC Jet Cleaning' },
    { month: 'Feb', orders: 6400, color: '#93C5FD', gmv: '₹44.8 L', growth: '-61.9%', topService: 'Switchboard Repair' },
    { month: 'Mar', orders: 22800, color: '#DDD6FE', gmv: '₹1.59 Cr', growth: '+256.2%', topService: 'Deep Home Cleaning' },
    { month: 'April', orders: 19200, color: '#F472B6', gmv: '₹1.34 Cr', growth: '-15.8%', topService: 'AC Gas Recharging' },
    { month: 'May', orders: 13600, color: '#FB7185', gmv: '₹95.2 L', growth: '-29.2%', topService: 'Plumbing Emergency' },
    { month: 'June', orders: 19800, color: '#FDA4AF', gmv: '₹1.38 Cr', growth: '+45.6%', topService: 'Kitchen Degreasing' },
    { month: 'July', orders: 7600, color: '#FDBA74', gmv: '₹53.2 L', growth: '-61.6%', topService: 'Sofa Shampooing' },
    { month: 'Aug', orders: 450, color: '#FEF08A', gmv: '₹3.15 L', growth: '-94.1%', topService: 'Locksmith Support' },
    { month: 'Sep', orders: 16400, color: '#FDE68A', gmv: '₹1.14 Cr', growth: '+3544%', topService: 'Salon Haircut & Spa' },
    { month: 'Oct', orders: 28000, color: '#FBBF24', gmv: '₹1.96 Cr', growth: '+70.7% (Peak)', topService: 'Festival Full Deep Cleaning' },
    { month: 'Nov', orders: 15900, color: '#FECDD3', gmv: '₹1.11 Cr', growth: '-43.2%', topService: 'Appliance Diagnostics' },
    { month: 'Dec', orders: 13200, color: '#FBCFE8', gmv: '₹92.4 L', growth: '-17.0%', topService: 'Geyser & Winter Care' },
  ];

  const maxVal = 28000;
  const chartTop = 35;
  const chartBottom = 215;
  const chartHeight = chartBottom - chartTop; // 180px
  const startX = 75;
  const endX = 805;
  const colWidth = (endX - startX) / statsData.length; // ~60.83px
  const barWidth = 38;

  return (
    <div style={{ position: 'relative', width: '100%', marginBottom: 20 }}>
      <svg
        viewBox="0 0 820 260"
        style={{ width: '100%', height: 260, overflow: 'visible' }}
        preserveAspectRatio="none"
      >
        {/* Horizontal Reference Grid Lines */}
        {[
          { val: '28000', y: 35 },
          { val: '21000', y: 80 },
          { val: '14000', y: 125 },
          { val: '7000', y: 170 },
          { val: '0', y: 215 },
        ].map((grid) => (
          <g key={grid.val}>
            <line
              x1={startX}
              y1={grid.y}
              x2={endX}
              y2={grid.y}
              stroke={isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0'}
              strokeWidth="1"
            />
            <text
              x={startX - 10}
              y={grid.y + 3.5}
              textAnchor="end"
              fontSize="10"
              fontWeight="600"
              fill={isDark ? '#64748B' : '#94A3B8'}
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              {grid.val}
            </text>
          </g>
        ))}

        {/* Vertical Grid Lines between Month Columns */}
        {Array.from({ length: 13 }).map((_, idx) => {
          const vx = startX + idx * colWidth;
          return (
            <line
              key={idx}
              x1={vx}
              y1={chartTop}
              x2={vx}
              y2={chartBottom}
              stroke={isDark ? 'rgba(255, 255, 255, 0.04)' : '#F1F5F9'}
              strokeWidth="1"
            />
          );
        })}

        {/* 12 Pastel Multi-Colored Bars */}
        {statsData.map((d, idx) => {
          const bHeight = Math.max(4, (d.orders / maxVal) * chartHeight);
          const by = chartBottom - bHeight;
          const colCenter = startX + idx * colWidth + colWidth / 2;
          const bx = colCenter - barWidth / 2;
          const isHovered = statHoveredIndex === idx;
          const isSelected = kpiSelectedMonth === idx;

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
                height={chartHeight + 35}
                fill="transparent"
              />

              {/* Selected / Hover Column Aura */}
              {(isHovered || isSelected) && (
                <rect
                  x={bx - 4}
                  y={chartTop}
                  width={barWidth + 8}
                  height={chartHeight}
                  fill={d.color}
                  opacity="0.12"
                  rx="8"
                />
              )}

              {/* Main Bar with Rounded Top */}
              <rect
                x={bx}
                y={by}
                width={barWidth}
                height={bHeight}
                fill={d.color}
                rx="6"
                ry="6"
                style={{
                  transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                  filter: isHovered
                    ? 'drop-shadow(0 4px 12px rgba(0,0,0,0.18)) brightness(1.05)'
                    : isSelected
                    ? 'drop-shadow(0 4px 10px rgba(0,0,0,0.14))'
                    : 'none',
                  opacity: statHoveredIndex !== null && !isHovered ? 0.75 : 1,
                }}
              />

              {/* Month Label on X-Axis */}
              <text
                x={colCenter}
                y={236}
                textAnchor="middle"
                fontSize="11"
                fontWeight={isSelected ? 900 : isHovered ? 800 : 600}
                fill={isSelected ? (isDark ? '#F8FAFC' : '#0F172A') : isHovered ? (isDark ? '#E2E8F0' : '#1E293B') : (isDark ? '#94A3B8' : '#64748B')}
                fontFamily="system-ui, -apple-system, sans-serif"
              >
                {d.month}
              </text>

              {/* Floating Value on Bar Top when hovered or selected */}
              {(isHovered || isSelected || idx === 9) && (
                <text
                  x={colCenter}
                  y={Math.max(22, by - 6)}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="800"
                  fill={isDark ? '#F1F5F9' : '#1E293B'}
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
            left: `${((startX + statHoveredIndex * colWidth + colWidth / 2) / 820) * 100}%`,
            top: `${(Math.max(chartTop, chartBottom - (statsData[statHoveredIndex].orders / maxVal) * chartHeight) / 260) * 100}%`,
            transform: 'translate(-50%, -115%)',
            backgroundColor: isDark ? 'rgba(15, 23, 42, 0.97)' : 'rgba(255, 255, 255, 0.98)',
            backdropFilter: 'blur(12px)',
            padding: '12px 16px',
            borderRadius: 12,
            border: isDark ? '1px solid rgba(255, 255, 255, 0.16)' : '1px solid #CBD5E1',
            boxShadow: '0 12px 28px rgba(0, 0, 0, 0.22)',
            pointerEvents: 'none',
            zIndex: 30,
            minWidth: 200,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  backgroundColor: statsData[statHoveredIndex].color,
                  display: 'inline-block',
                  border: '1px solid rgba(0,0,0,0.1)',
                }}
              />
              <span style={{ fontSize: '0.75rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {statsData[statHoveredIndex].month} 2026
              </span>
            </div>
            <span
              style={{
                fontSize: '0.625rem',
                fontWeight: 800,
                padding: '1px 6px',
                borderRadius: 9999,
                backgroundColor: statHoveredIndex === 9 ? 'rgba(251, 191, 36, 0.2)' : 'rgba(16, 185, 129, 0.12)',
                color: statHoveredIndex === 9 ? '#D97706' : '#10B981',
              }}
            >
              {statsData[statHoveredIndex].growth}
            </span>
          </div>
          <div style={{ fontSize: '0.8125rem', display: 'flex', justifyContent: 'space-between', gap: 14 }}>
            <span style={{ color: isDark ? '#94A3B8' : '#64748B' }}>Total Bookings:</span>
            <strong style={{ color: isDark ? '#F8FAFC' : '#0F172A', fontWeight: 800 }}>
              {statsData[statHoveredIndex].orders.toLocaleString('en-IN')} orders
            </strong>
          </div>
          <div style={{ fontSize: '0.8125rem', display: 'flex', justifyContent: 'space-between', gap: 14, marginTop: 3 }}>
            <span style={{ color: isDark ? '#94A3B8' : '#64748B' }}>Gross GMV:</span>
            <strong style={{ color: '#10B981', fontWeight: 800 }}>{statsData[statHoveredIndex].gmv}</strong>
          </div>
          <div style={{ fontSize: '0.8125rem', display: 'flex', justifyContent: 'space-between', gap: 14, marginTop: 3 }}>
            <span style={{ color: isDark ? '#94A3B8' : '#64748B' }}>Top Demand:</span>
            <strong style={{ color: '#6366F1', fontWeight: 700, fontSize: '0.75rem' }}>{statsData[statHoveredIndex].topService}</strong>
          </div>
        </div>
      )}
    </div>
  );
};

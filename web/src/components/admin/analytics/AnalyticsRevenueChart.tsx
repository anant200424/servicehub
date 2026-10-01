import React from 'react';

export interface MonthlyDataPoint {
  month: string;
  revenue: number;
  bookings: number;
  prevRevenue: number;
}

export interface AnalyticsRevenueChartProps {
  isDark: boolean;
  monthlyData: MonthlyDataPoint[];
  maxRevenue: number;
  hoveredPoint: number | null;
  setHoveredPoint: (idx: number | null) => void;
}

export const AnalyticsRevenueChart: React.FC<AnalyticsRevenueChartProps> = ({
  isDark,
  monthlyData,
  maxRevenue,
  hoveredPoint,
  setHoveredPoint,
}) => {
  const svgWidth = 720;
  const svgHeight = 220;
  const paddingX = 40;
  const paddingY = 24;

  const points = monthlyData.map((d, i) => {
    const x = paddingX + (i / (monthlyData.length - 1)) * (svgWidth - paddingX * 2);
    const y = svgHeight - paddingY - (d.revenue / maxRevenue) * (svgHeight - paddingY * 2);
    return { x, y, ...d };
  });

  const prevPoints = monthlyData.map((d, i) => {
    const x = paddingX + (i / (monthlyData.length - 1)) * (svgWidth - paddingX * 2);
    const y = svgHeight - paddingY - (d.prevRevenue / maxRevenue) * (svgHeight - paddingY * 2);
    return { x, y };
  });

  const pathD = points.reduce((acc, p, i) => {
    if (i === 0) return `M ${p.x} ${p.y}`;
    const prev = points[i - 1];
    const cx1 = prev.x + (p.x - prev.x) / 2;
    const cy1 = prev.y;
    const cx2 = prev.x + (p.x - prev.x) / 2;
    const cy2 = p.y;
    return `${acc} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${p.x} ${p.y}`;
  }, '');

  const areaD = `${pathD} L ${points[points.length - 1].x} ${svgHeight - paddingY} L ${points[0].x} ${svgHeight - paddingY} Z`;

  const prevPathD = prevPoints.reduce((acc, p, i) => {
    if (i === 0) return `M ${p.x} ${p.y}`;
    const prev = prevPoints[i - 1];
    const cx = prev.x + (p.x - prev.x) / 2;
    return `${acc} C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`;
  }, '');

  return (
    <div
      style={{
        backgroundColor: isDark ? '#162032' : '#FFFFFF',
        borderRadius: 16,
        padding: '24px',
        border: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6',
        boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 3px rgba(0,0,0,0.04)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', margin: 0 }}>
            Gross Revenue Trajectory &amp; Historical Volatility
          </h3>
          <p style={{ fontSize: '0.8125rem', color: isDark ? '#94A3B8' : '#64748B', margin: '4px 0 0 0' }}>
            Comparing active fiscal cycle trajectory vs prior year performance benchmark.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: '0.75rem', fontWeight: 700 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 14, height: 3, backgroundColor: '#E11D48', borderRadius: 2 }} />
            <span style={{ color: isDark ? '#F8FAFC' : '#1E293B' }}>Current Cycle (₹8.42L Peak)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 14, height: 2, borderTop: isDark ? '2px dashed #64748B' : '2px dashed #94A3B8' }} />
            <span style={{ color: isDark ? '#94A3B8' : '#64748B' }}>Prior Year Baseline</span>
          </div>
        </div>
      </div>

      {/* Responsive Interactive SVG Canvas */}
      <div style={{ width: '100%', position: 'relative' }}>
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          style={{ width: '100%', height: 'auto', overflow: 'visible' }}
        >
          <defs>
            <linearGradient id="shRevenueGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#E11D48" stopOpacity="0.28" />
              <stop offset="85%" stopColor="#E11D48" stopOpacity="0.02" />
              <stop offset="100%" stopColor="#E11D48" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Horizontal Gridlines */}
          {[0, 250000, 500000, 750000, 1000000].map((val) => {
            const y = svgHeight - paddingY - (val / maxRevenue) * (svgHeight - paddingY * 2);
            return (
              <g key={val}>
                <line
                  x1={paddingX}
                  y1={y}
                  x2={svgWidth - paddingX}
                  y2={y}
                  stroke={isDark ? '#1E293B' : '#F1F5F9'}
                  strokeWidth="1"
                  strokeDasharray={val === 0 ? 'none' : '3 3'}
                />
                <text
                  x={paddingX - 8}
                  y={y + 4}
                  fontSize="10"
                  fill={isDark ? '#64748B' : '#94A3B8'}
                  textAnchor="end"
                  fontWeight="600"
                >
                  ₹{(val / 100000).toFixed(1)}L
                </text>
              </g>
            );
          })}

          {/* Area Fill */}
          <path d={areaD} fill="url(#shRevenueGradient)" />

          {/* Prior Year Curve */}
          <path
            d={prevPathD}
            fill="none"
            stroke={isDark ? '#475569' : '#CBD5E1'}
            strokeWidth="2"
            strokeDasharray="4 4"
          />

          {/* Current Year Primary Spline */}
          <path
            d={pathD}
            fill="none"
            stroke="#E11D48"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data Point Circles with Tooltips */}
          {points.map((p, i) => {
            const isHovered = hoveredPoint === i;
            return (
              <g key={i}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isHovered ? 6 : 4}
                  fill={isDark ? '#162032' : '#FFFFFF'}
                  stroke="#E11D48"
                  strokeWidth={isHovered ? 3 : 2.5}
                  style={{ cursor: 'pointer', transition: 'r 0.15s ease' }}
                  onMouseEnter={() => setHoveredPoint(i)}
                  onMouseLeave={() => setHoveredPoint(null)}
                />

                {/* X-axis Label */}
                <text
                  x={p.x}
                  y={svgHeight - 8}
                  fontSize="10"
                  fill={isHovered ? '#E11D48' : (isDark ? '#94A3B8' : '#64748B')}
                  fontWeight={isHovered ? '800' : '600'}
                  textAnchor="middle"
                >
                  {p.month}
                </text>

                {/* Active Tooltip */}
                {isHovered && (
                  <g>
                    <rect
                      x={p.x - 55}
                      y={p.y - 48}
                      width="110"
                      height="38"
                      rx="8"
                      fill={isDark ? '#020617' : '#0F172A'}
                      stroke={isDark ? '#334155' : 'transparent'}
                      strokeWidth="1"
                      filter="drop-shadow(0 4px 8px rgba(0,0,0,0.35))"
                    />
                    <text
                      x={p.x}
                      y={p.y - 32}
                      fontSize="11"
                      fill="#FFFFFF"
                      fontWeight="800"
                      textAnchor="middle"
                    >
                      ₹{p.revenue.toLocaleString('en-IN')}
                    </text>
                    <text
                      x={p.x}
                      y={p.y - 18}
                      fontSize="9"
                      fill="#94A3B8"
                      fontWeight="600"
                      textAnchor="middle"
                    >
                      {p.bookings} verified orders
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

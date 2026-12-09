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
  const svgWidth = 760;
  const svgHeight = 220;
  const paddingLeft = 56;
  const paddingRight = 36;
  const paddingY = 26;
  const usableWidth = svgWidth - paddingLeft - paddingRight;

  const points = monthlyData.map((d, i) => {
    const x = paddingLeft + (i / (monthlyData.length - 1)) * usableWidth;
    const y = svgHeight - paddingY - (d.revenue / maxRevenue) * (svgHeight - paddingY * 2);
    return { x, y, ...d };
  });

  const prevPoints = monthlyData.map((d, i) => {
    const x = paddingLeft + (i / (monthlyData.length - 1)) * usableWidth;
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
      className="sh-admin-card"
      style={{
        backgroundColor: isDark ? '#111827' : '#FFFFFF',
        borderRadius: 14,
        padding: '20px 22px',
        border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E9ECF1',
        boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 14px rgba(15, 23, 42, 0.03)',
        overflow: 'hidden',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#172033', margin: 0 }}>
            Gross Revenue Trajectory &amp; Historical Volatility
          </h3>
          <p style={{ fontSize: '0.8125rem', color: isDark ? '#94A3B8' : '#5F6878', margin: '3px 0 0 0' }}>
            Comparing active fiscal cycle trajectory vs prior year performance benchmark.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: '0.75rem', fontWeight: 600 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 14, height: 3, backgroundColor: '#E91E63', borderRadius: 2 }} />
            <span style={{ color: isDark ? '#F8FAFC' : '#172033' }}>Current Cycle</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 14, height: 2, borderTop: isDark ? '2px dashed #64748B' : '2px dashed #94A3B8' }} />
            <span style={{ color: isDark ? '#94A3B8' : '#5F6878' }}>Prior Year Baseline</span>
          </div>
        </div>
      </div>

      {/* Responsive Interactive SVG Canvas */}
      <div style={{ width: '100%', position: 'relative', overflow: 'hidden' }}>
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          style={{ width: '100%', height: 'auto', display: 'block', overflow: 'hidden' }}
        >
          <defs>
            <linearGradient id="shRevenueGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#E91E63" stopOpacity="0.08" />
              <stop offset="85%" stopColor="#E91E63" stopOpacity="0.0" />
              <stop offset="100%" stopColor="#E91E63" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Horizontal Gridlines & Y-Axis Labels */}
          {[0, 250000, 500000, 750000, 1000000].map((val) => {
            const y = svgHeight - paddingY - (val / maxRevenue) * (svgHeight - paddingY * 2);
            return (
              <g key={val}>
                <line
                  x1={paddingLeft}
                  y1={y}
                  x2={svgWidth - paddingRight}
                  y2={y}
                  stroke={isDark ? 'rgba(255, 255, 255, 0.06)' : '#F1F5F9'}
                  strokeWidth="1"
                  strokeDasharray={val === 0 ? 'none' : '3 3'}
                />
                <text
                  x={paddingLeft - 8}
                  y={y + 3.5}
                  fontSize="9.5"
                  fill={isDark ? '#64748B' : '#94A3B8'}
                  textAnchor="end"
                  fontWeight="500"
                  fontFamily="system-ui, -apple-system, sans-serif"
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
            strokeWidth="1.8"
            strokeDasharray="4 4"
          />

          {/* Current Year Primary Spline */}
          <path
            d={pathD}
            fill="none"
            stroke="#E91E63"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data Point Circles with Tooltips */}
          {points.map((p, i) => {
            const isHovered = hoveredPoint === i;
            const tooltipX = Math.max(60, Math.min(svgWidth - 60, p.x));

            return (
              <g key={i}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isHovered ? 5.5 : 3.5}
                  fill={isDark ? '#162032' : '#FFFFFF'}
                  stroke="#E91E63"
                  strokeWidth={isHovered ? 3 : 2}
                  style={{ cursor: 'pointer', transition: 'r 0.15s ease' }}
                  onMouseEnter={() => setHoveredPoint(i)}
                  onMouseLeave={() => setHoveredPoint(null)}
                />

                {/* X-axis Label */}
                <text
                  x={p.x}
                  y={svgHeight - 8}
                  fontSize="9.5"
                  fill={isHovered ? '#E91E63' : (isDark ? '#94A3B8' : '#5F6878')}
                  fontWeight={isHovered ? '700' : '500'}
                  textAnchor="middle"
                  fontFamily="system-ui, -apple-system, sans-serif"
                >
                  {p.month}
                </text>

                {/* Active Tooltip */}
                {isHovered && (
                  <g pointerEvents="none">
                    <rect
                      x={tooltipX - 52}
                      y={p.y - 44}
                      width="104"
                      height="34"
                      rx="6"
                      fill={isDark ? '#020617' : '#0F172A'}
                      stroke={isDark ? '#334155' : 'transparent'}
                      strokeWidth="1"
                    />
                    <text
                      x={tooltipX}
                      y={p.y - 30}
                      fill="#FFFFFF"
                      fontSize="9"
                      fontWeight="600"
                      textAnchor="middle"
                      fontFamily="system-ui, -apple-system, sans-serif"
                    >
                      {p.month}: ₹{(p.revenue / 100000).toFixed(2)}L
                    </text>
                    <text
                      x={tooltipX}
                      y={p.y - 18}
                      fill="#94A3B8"
                      fontSize="8.5"
                      textAnchor="middle"
                      fontFamily="system-ui, -apple-system, sans-serif"
                    >
                      {p.bookings} bookings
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

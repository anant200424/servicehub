import React from 'react';

export interface VelocitySplineChartProps {
  isDark: boolean;
  kpiChartMode: 'REVENUE' | 'COMMISSION' | 'VOLUME';
  kpiHoveredIndex: number | null;
  setKpiHoveredIndex: (idx: number | null) => void;
  kpiSelectedMonth: number;
  setKpiSelectedMonth: (idx: number) => void;
}

export const VelocitySplineChart: React.FC<VelocitySplineChartProps> = ({
  isDark,
  kpiChartMode,
  kpiHoveredIndex,
  setKpiHoveredIndex,
  kpiSelectedMonth,
  setKpiSelectedMonth,
}) => {
  const rawData = [
    { month: 'Oct 25', gmv: 420000, cut: 63000, volume: 142, yRev: 160, yCut: 165, yVol: 155 },
    { month: 'Nov 25', gmv: 480000, cut: 72000, volume: 164, yRev: 150, yCut: 154, yVol: 146 },
    { month: 'Dec 25', gmv: 560000, cut: 84000, volume: 188, yRev: 136, yCut: 142, yVol: 132 },
    { month: 'Jan 26', gmv: 510000, cut: 76500, volume: 172, yRev: 144, yCut: 148, yVol: 140 },
    { month: 'Feb 26', gmv: 620000, cut: 93000, volume: 208, yRev: 112, yCut: 118, yVol: 112 },
    { month: 'Mar 26', gmv: 680000, cut: 102000, volume: 228, yRev: 92, yCut: 102, yVol: 95 },
    { month: 'Apr 26', gmv: 640000, cut: 96000, volume: 215, yRev: 102, yCut: 110, yVol: 105 },
    { month: 'May 26', gmv: 730000, cut: 109500, volume: 245, yRev: 78, yCut: 88, yVol: 82 },
    { month: 'Jun 26', gmv: 780000, cut: 117000, volume: 260, yRev: 62, yCut: 72, yVol: 68 },
    { month: 'Jul 26', gmv: 750000, cut: 112500, volume: 252, yRev: 72, yCut: 82, yVol: 75 },
    { month: 'Aug 26', gmv: 810000, cut: 121500, volume: 272, yRev: 50, yCut: 58, yVol: 54 },
    { month: 'Sep 26', gmv: 842850, cut: 126427, volume: 281, yRev: 34, yCut: 44, yVol: 38 },
  ];

  const svgWidth = 800;
  const svgHeight = 175;
  const paddingLeft = 44;
  const paddingRight = 44;
  const usableWidth = svgWidth - paddingLeft - paddingRight;

  const points = rawData.map((d, i) => {
    const x = paddingLeft + (i / (rawData.length - 1)) * usableWidth;
    const rawY = kpiChartMode === 'REVENUE' ? d.yRev : kpiChartMode === 'COMMISSION' ? d.yCut : d.yVol;
    const y = 20 + (rawY / 196) * 114;
    const displayVal = kpiChartMode === 'REVENUE' ? `₹${(d.gmv / 100000).toFixed(1)}L` : kpiChartMode === 'COMMISSION' ? `₹${(d.cut / 1000).toFixed(0)}k` : `${d.volume}`;
    return { ...d, x, y, displayVal };
  });

  const primaryColor = kpiChartMode === 'REVENUE' ? '#E11D48' : kpiChartMode === 'COMMISSION' ? '#2563EB' : '#16A34A';

  // Smooth cubic bezier SVG path
  let pathD = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const curr = points[i];
    const next = points[i + 1];
    const mx = (curr.x + next.x) / 2;
    pathD += ` C ${mx} ${curr.y}, ${mx} ${next.y}, ${next.x} ${next.y}`;
  }

  const baselineY = 142;
  const areaD = `${pathD} L ${points[points.length - 1].x} ${baselineY} L ${points[0].x} ${baselineY} Z`;

  return (
    <div style={{ position: 'relative', width: '100%', maxHeight: 175, marginBottom: 2, overflow: 'visible' }}>
      <svg
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        style={{ width: '100%', height: 'auto', maxHeight: 175, display: 'block', overflow: 'visible' }}
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="kpiBigAreaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={primaryColor} stopOpacity={isDark ? "0.28" : "0.16"} />
            <stop offset="60%" stopColor={primaryColor} stopOpacity={isDark ? "0.08" : "0.04"} />
            <stop offset="100%" stopColor={primaryColor} stopOpacity="0.0" />
          </linearGradient>

          <filter id="kpiGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor={primaryColor} floodOpacity="0.35" />
          </filter>
        </defs>

        {/* Horizontal Gridlines */}
        {[26, 55, 84, 113, baselineY].map((gy, idx) => (
          <line
            key={idx}
            x1={paddingLeft}
            y1={gy}
            x2={svgWidth - paddingRight}
            y2={gy}
            stroke={isDark ? 'rgba(255, 255, 255, 0.06)' : '#E2E8F0'}
            strokeWidth="1"
            strokeDasharray={gy === baselineY ? 'none' : '3 3'}
          />
        ))}

        {/* Gradient Area Fill */}
        <path d={areaD} fill="url(#kpiBigAreaGradient)" />

        {/* Main Bezier Stroke Curve */}
        <path
          d={pathD}
          fill="none"
          stroke={primaryColor}
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#kpiGlow)"
        />

        {/* Vertical Crosshair Guide for Hovered Point */}
        {kpiHoveredIndex !== null && (
          <line
            x1={points[kpiHoveredIndex].x}
            y1={20}
            x2={points[kpiHoveredIndex].x}
            y2={baselineY}
            stroke={primaryColor}
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity="0.5"
          />
        )}

        {/* Plot Points, Hover Slices & Labels */}
        {points.map((pt, idx) => {
          const isHovered = kpiHoveredIndex === idx;
          const isSelected = kpiSelectedMonth === idx;

          return (
            <g
              key={idx}
              onClick={() => setKpiSelectedMonth(idx)}
              onMouseEnter={() => setKpiHoveredIndex(idx)}
              onMouseLeave={() => setKpiHoveredIndex(null)}
              style={{ cursor: 'pointer' }}
            >
              {/* Invisible Click & Hover Slice */}
              <rect x={pt.x - 22} y="15" width="44" height={baselineY - 10} fill="transparent" />

              {/* Point Circle */}
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isSelected ? 6 : isHovered ? 5.5 : 3.5}
                fill={isDark ? '#0F172A' : '#FFFFFF'}
                stroke={primaryColor}
                strokeWidth={isSelected || isHovered ? 3 : 2}
                style={{ transition: 'all 0.16s ease' }}
              />

              {/* Floating Value Pill Badge on Active / Hovered Point */}
              {(isSelected || isHovered) && (
                <g style={{ transition: 'all 0.18s ease' }}>
                  <rect
                    x={pt.x - 20}
                    y={Math.max(4, pt.y - 24)}
                    width="40"
                    height="17"
                    rx="4"
                    fill={primaryColor}
                    filter="drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2))"
                  />
                  <polygon
                    points={`${pt.x - 3},${Math.max(4, pt.y - 24) + 17} ${pt.x + 3},${Math.max(4, pt.y - 24) + 17} ${pt.x},${Math.max(4, pt.y - 24) + 20}`}
                    fill={primaryColor}
                  />
                  <text
                    x={pt.x}
                    y={Math.max(4, pt.y - 24) + 12}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="800"
                    fill="#FFFFFF"
                    fontFamily="system-ui, -apple-system, sans-serif"
                    letterSpacing="-0.02em"
                  >
                    {pt.displayVal}
                  </text>
                </g>
              )}

              {/* Month Label */}
              <text
                x={pt.x}
                y={158}
                textAnchor="middle"
                fontSize="10"
                fontWeight={isSelected ? 800 : isHovered ? 700 : 500}
                fill={
                  isSelected
                    ? primaryColor
                    : isHovered
                    ? (isDark ? '#F8FAFC' : '#0F172A')
                    : (isDark ? '#94A3B8' : '#64748B')
                }
                fontFamily="system-ui, -apple-system, sans-serif"
              >
                {pt.month}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Active Hover Floating Glassmorphic Tooltip */}
      {kpiHoveredIndex !== null && (
        <div
          style={{
            position: 'absolute',
            left: `${Math.max(12, Math.min(88, (points[kpiHoveredIndex].x / svgWidth) * 100))}%`,
            top: `${(points[kpiHoveredIndex].y / svgHeight) * 100}%`,
            transform: 'translate(-50%, -125%)',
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
            minWidth: 190,
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ fontSize: '0.74rem', fontWeight: 800, color: primaryColor, letterSpacing: '-0.01em' }}>
              {points[kpiHoveredIndex].month} Snapshot
            </span>
          </div>
          <div style={{ fontSize: '0.76rem', display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 3 }}>
            <span style={{ color: isDark ? '#94A3B8' : '#64748B' }}>Gross GMV:</span>
            <strong style={{ color: isDark ? '#F8FAFC' : '#0F172A', fontWeight: 700 }}>
              ₹{(points[kpiHoveredIndex].gmv / 100000).toFixed(2)} Lakhs
            </strong>
          </div>
          <div style={{ fontSize: '0.76rem', display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 3 }}>
            <span style={{ color: isDark ? '#94A3B8' : '#64748B' }}>Platform Cut (15%):</span>
            <strong style={{ color: '#16A34A', fontWeight: 700 }}>
              ₹{(points[kpiHoveredIndex].cut / 1000).toFixed(1)}k
            </strong>
          </div>
          <div style={{ fontSize: '0.74rem', display: 'flex', justifyContent: 'space-between', gap: 12, paddingTop: 4, borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #F1F5F9' }}>
            <span style={{ color: isDark ? '#94A3B8' : '#64748B' }}>Completed Jobs:</span>
            <strong style={{ color: isDark ? '#38BDF8' : '#0284C7', fontWeight: 600 }}>
              {points[kpiHoveredIndex].volume} orders
            </strong>
          </div>
        </div>
      )}
    </div>
  );
};

export default VelocitySplineChart;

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
  const svgHeight = 170;
  const paddingLeft = 44;
  const paddingRight = 44;
  const usableWidth = svgWidth - paddingLeft - paddingRight;

  const points = rawData.map((d, i) => {
    const x = paddingLeft + (i / (rawData.length - 1)) * usableWidth;
    const rawY = kpiChartMode === 'REVENUE' ? d.yRev : kpiChartMode === 'COMMISSION' ? d.yCut : d.yVol;
    const y = 14 + (rawY / 196) * 118;
    const displayVal = kpiChartMode === 'REVENUE' ? `₹${(d.gmv / 100000).toFixed(1)}L` : kpiChartMode === 'COMMISSION' ? `₹${(d.cut / 1000).toFixed(0)}k` : `${d.volume}`;
    return { ...d, x, y, displayVal };
  });

  const primaryColor = kpiChartMode === 'REVENUE' ? '#E91E63' : kpiChartMode === 'COMMISSION' ? '#2563EB' : '#16A34A';

  // Smooth cubic bezier SVG path
  let pathD = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const curr = points[i];
    const next = points[i + 1];
    const mx = (curr.x + next.x) / 2;
    pathD += ` C ${mx} ${curr.y}, ${mx} ${next.y}, ${next.x} ${next.y}`;
  }

  const baselineY = 138;
  const areaD = `${pathD} L ${points[points.length - 1].x} ${baselineY} L ${points[0].x} ${baselineY} Z`;

  return (
    <div style={{ position: 'relative', width: '100%', maxHeight: 165, marginBottom: 4, overflow: 'hidden' }}>
      <svg
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        style={{ width: '100%', height: 'auto', maxHeight: 165, display: 'block', overflow: 'hidden' }}
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="kpiBigAreaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={primaryColor} stopOpacity="0.08" />
            <stop offset="85%" stopColor={primaryColor} stopOpacity="0.0" />
            <stop offset="100%" stopColor={primaryColor} stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Horizontal Gridlines */}
        {[25, 55, 85, 115, baselineY].map((gy, idx) => (
          <line
            key={idx}
            x1={paddingLeft}
            y1={gy}
            x2={svgWidth - paddingRight}
            y2={gy}
            stroke={isDark ? 'rgba(255, 255, 255, 0.06)' : '#F1F5F9'}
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
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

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
              <rect x={pt.x - 24} y="15" width="48" height={baselineY - 10} fill="transparent" />

              {/* Point Circle */}
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isSelected ? 5.5 : isHovered ? 5.5 : 3.5}
                fill={isDark ? '#0F172A' : '#FFFFFF'}
                stroke={primaryColor}
                strokeWidth={isSelected || isHovered ? 3 : 2}
                style={{ transition: 'all 0.16s ease' }}
              />

              {/* Month Label */}
              <text
                x={pt.x}
                y={156}
                textAnchor="middle"
                fontSize="10"
                fontWeight={isSelected ? 700 : isHovered ? 700 : 500}
                fill={isSelected ? primaryColor : isHovered ? primaryColor : (isDark ? '#94A3B8' : '#64748B')}
                fontFamily="system-ui, -apple-system, sans-serif"
              >
                {pt.month}
              </text>

              {/* Floating Value Tag on Hover/Selected */}
              {(isSelected || isHovered) && (
                <text
                  x={pt.x}
                  y={pt.y - 10}
                  textAnchor="middle"
                  fontSize="9.5"
                  fontWeight="700"
                  fill={isDark ? '#F1F5F9' : '#0F172A'}
                  fontFamily="system-ui, -apple-system, sans-serif"
                >
                  {pt.displayVal}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Active Hover Floating Tooltip */}
      {kpiHoveredIndex !== null && (
        <div
          style={{
            position: 'absolute',
            left: `${Math.max(12, Math.min(88, (points[kpiHoveredIndex].x / svgWidth) * 100))}%`,
            top: `${(points[kpiHoveredIndex].y / svgHeight) * 100}%`,
            transform: 'translate(-50%, -125%)',
            backgroundColor: isDark ? 'rgba(15, 23, 42, 0.96)' : 'rgba(255, 255, 255, 0.98)',
            backdropFilter: 'blur(10px)',
            padding: '10px 14px',
            borderRadius: 10,
            border: isDark ? '1px solid #1E293B' : '1px solid #E9ECF1',
            boxShadow: '0 4px 14px rgba(15, 23, 42, 0.08)',
            pointerEvents: 'none',
            zIndex: 30,
            minWidth: 180,
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 800, color: primaryColor, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {points[kpiHoveredIndex].month} Snapshot
            </span>
          </div>
          <div style={{ fontSize: '0.78rem', display: 'flex', justifyContent: 'space-between', gap: 12 }}>
            <span style={{ color: isDark ? '#94A3B8' : '#5F6878' }}>Gross GMV:</span>
            <strong style={{ color: '#16A34A', fontWeight: 700 }}>₹{points[kpiHoveredIndex].gmv.toLocaleString('en-IN')}</strong>
          </div>
          <div style={{ fontSize: '0.78rem', display: 'flex', justifyContent: 'space-between', gap: 12, marginTop: 2 }}>
            <span style={{ color: isDark ? '#94A3B8' : '#5F6878' }}>Platform Cut (15%):</span>
            <strong style={{ color: '#2563EB', fontWeight: 700 }}>₹{points[kpiHoveredIndex].cut.toLocaleString('en-IN')}</strong>
          </div>
          <div style={{ fontSize: '0.78rem', display: 'flex', justifyContent: 'space-between', gap: 12, marginTop: 2 }}>
            <span style={{ color: isDark ? '#94A3B8' : '#5F6878' }}>Orders:</span>
            <strong style={{ color: '#E91E63', fontWeight: 700 }}>{points[kpiHoveredIndex].volume}</strong>
          </div>
        </div>
      )}
    </div>
  );
};

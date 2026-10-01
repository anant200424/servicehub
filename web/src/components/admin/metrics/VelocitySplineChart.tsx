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
    { month: 'Oct 25', gmv: 420000, cut: 63000, volume: 142, yRev: 165, yCut: 170, yVol: 160 },
    { month: 'Nov 25', gmv: 480000, cut: 72000, volume: 164, yRev: 155, yCut: 158, yVol: 150 },
    { month: 'Dec 25', gmv: 560000, cut: 84000, volume: 188, yRev: 140, yCut: 145, yVol: 135 },
    { month: 'Jan 26', gmv: 510000, cut: 76500, volume: 172, yRev: 148, yCut: 152, yVol: 144 },
    { month: 'Feb 26', gmv: 620000, cut: 93000, volume: 208, yRev: 115, yCut: 122, yVol: 115 },
    { month: 'Mar 26', gmv: 680000, cut: 102000, volume: 228, yRev: 95, yCut: 105, yVol: 98 },
    { month: 'Apr 26', gmv: 640000, cut: 96000, volume: 215, yRev: 105, yCut: 114, yVol: 108 },
    { month: 'May 26', gmv: 730000, cut: 109500, volume: 245, yRev: 80, yCut: 90, yVol: 85 },
    { month: 'Jun 26', gmv: 780000, cut: 117000, volume: 260, yRev: 65, yCut: 75, yVol: 70 },
    { month: 'Jul 26', gmv: 750000, cut: 112500, volume: 252, yRev: 75, yCut: 84, yVol: 78 },
    { month: 'Aug 26', gmv: 810000, cut: 121500, volume: 272, yRev: 52, yCut: 60, yVol: 56 },
    { month: 'Sep 26', gmv: 842850, cut: 126427, volume: 281, yRev: 36, yCut: 46, yVol: 40 },
  ];

  const points = rawData.map((d, i) => {
    const x = 60 + i * 64;
    const y = kpiChartMode === 'REVENUE' ? d.yRev : kpiChartMode === 'COMMISSION' ? d.yCut : d.yVol;
    const displayVal = kpiChartMode === 'REVENUE' ? `₹${(d.gmv / 100000).toFixed(1)}L` : kpiChartMode === 'COMMISSION' ? `₹${(d.cut / 1000).toFixed(0)}k` : `${d.volume}`;
    return { ...d, x, y, displayVal };
  });

  const primaryColor = kpiChartMode === 'REVENUE' ? '#E11D48' : kpiChartMode === 'COMMISSION' ? '#2563EB' : '#10B981';

  // Generate smooth cubic bezier SVG path
  let pathD = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const curr = points[i];
    const next = points[i + 1];
    const mx = (curr.x + next.x) / 2;
    pathD += ` C ${mx} ${curr.y}, ${mx} ${next.y}, ${next.x} ${next.y}`;
  }

  const areaD = `${pathD} L ${points[points.length - 1].x} 205 L ${points[0].x} 205 Z`;

  return (
    <div style={{ position: 'relative', width: '100%', marginBottom: 12 }}>
      <svg
        viewBox="0 0 820 240"
        style={{ width: '100%', height: 215, overflow: 'visible' }}
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="kpiBigAreaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={primaryColor} stopOpacity="0.32" />
            <stop offset="70%" stopColor={primaryColor} stopOpacity="0.08" />
            <stop offset="100%" stopColor={primaryColor} stopOpacity="0.0" />
          </linearGradient>
          <filter id="kpiGlowFilter" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor={primaryColor} floodOpacity="0.35" />
          </filter>
        </defs>

        {/* Dashed Horizontal Grid Lines with Y-Axis value labels */}
        {[
          { gy: 40, val: kpiChartMode === 'REVENUE' ? '₹8.5L' : kpiChartMode === 'COMMISSION' ? '₹130k' : '280' },
          { gy: 80, val: kpiChartMode === 'REVENUE' ? '₹7.0L' : kpiChartMode === 'COMMISSION' ? '₹105k' : '230' },
          { gy: 120, val: kpiChartMode === 'REVENUE' ? '₹5.5L' : kpiChartMode === 'COMMISSION' ? '₹80k' : '180' },
          { gy: 160, val: kpiChartMode === 'REVENUE' ? '₹4.0L' : kpiChartMode === 'COMMISSION' ? '₹60k' : '130' },
          { gy: 205, val: 'Base' },
        ].map((grid) => (
          <g key={grid.gy}>
            <line
              x1="45"
              y1={grid.gy}
              x2="795"
              y2={grid.gy}
              stroke={isDark ? 'rgba(255, 255, 255, 0.07)' : '#F1F5F9'}
              strokeDasharray={grid.gy === 205 ? 'none' : '4 4'}
              strokeWidth="1"
            />
            <text
              x="40"
              y={grid.gy + 3}
              textAnchor="end"
              fontSize="9"
              fontWeight="600"
              fill={isDark ? '#64748B' : '#94A3B8'}
            >
              {grid.val}
            </text>
          </g>
        ))}

        {/* Gradient Area Fill */}
        <path d={areaD} fill="url(#kpiBigAreaGradient)" />

        {/* Target Projection Benchmark Dotted Line */}
        <path
          d={`M ${points[0].x} 175 C 240 160, 480 110, ${points[points.length - 1].x} 50`}
          fill="none"
          stroke={isDark ? 'rgba(255,255,255,0.15)' : 'rgba(100, 116, 139, 0.25)'}
          strokeWidth="1.5"
          strokeDasharray="5 5"
        />

        {/* Main Bezier Stroke Curve with Glow */}
        <path
          d={pathD}
          fill="none"
          stroke={primaryColor}
          strokeWidth="3.5"
          strokeLinecap="round"
          filter="url(#kpiGlowFilter)"
        />

        {/* Active Selected Month Beacon Beam */}
        {kpiSelectedMonth !== null && points[kpiSelectedMonth] && (
          <g>
            <rect
              x={points[kpiSelectedMonth].x - 14}
              y="30"
              width="28"
              height="175"
              fill={primaryColor}
              opacity="0.08"
              rx="6"
            />
            <line
              x1={points[kpiSelectedMonth].x}
              y1="30"
              x2={points[kpiSelectedMonth].x}
              y2="205"
              stroke={primaryColor}
              strokeWidth="2"
              strokeDasharray="3 3"
              opacity="0.9"
            />
          </g>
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
              {/* Invisible Click & Hover Receptor Slice */}
              <rect x={pt.x - 30} y="15" width="60" height="210" fill="transparent" />

              {/* Hover Guide Line */}
              {isHovered && !isSelected && (
                <line
                  x1={pt.x}
                  y1="30"
                  x2={pt.x}
                  y2="205"
                  stroke={primaryColor}
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                  opacity="0.6"
                />
              )}

              {/* Pinned Triple Ring Circle for Selected Month */}
              {isSelected && (
                <g>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="14"
                    fill={primaryColor}
                    fillOpacity="0.18"
                  />
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="9"
                    fill={primaryColor}
                    fillOpacity="0.32"
                  />
                </g>
              )}

              {/* Point Circle */}
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isSelected ? 6 : isHovered ? 6 : 4}
                fill={isDark ? '#0F172A' : '#FFFFFF'}
                stroke={primaryColor}
                strokeWidth={isSelected || isHovered ? 3.5 : 2.5}
                style={{ transition: 'all 0.16s ease' }}
              />

              {/* Month Label */}
              <text
                x={pt.x}
                y={224}
                textAnchor="middle"
                fontSize="11"
                fontWeight={isSelected ? 900 : isHovered ? 800 : 600}
                fill={isSelected ? primaryColor : isHovered ? primaryColor : (isDark ? '#94A3B8' : '#64748B')}
              >
                {pt.month}
              </text>

              {/* Floating Value Tag */}
              <text
                x={pt.x}
                y={pt.y - 12}
                textAnchor="middle"
                fontSize="10"
                fontWeight={isSelected ? '900' : '800'}
                fill={isSelected ? primaryColor : isHovered ? primaryColor : (isDark ? '#F1F5F9' : '#0F172A')}
              >
                {pt.displayVal}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Active Hover / Pinned Floating Tooltip Popover */}
      {kpiHoveredIndex !== null && (
        <div
          style={{
            position: 'absolute',
            left: `${(points[kpiHoveredIndex].x / 820) * 100}%`,
            top: `${(points[kpiHoveredIndex].y / 240) * 100}%`,
            transform: 'translate(-50%, -125%)',
            backgroundColor: isDark ? 'rgba(15, 23, 42, 0.96)' : 'rgba(255, 255, 255, 0.98)',
            backdropFilter: 'blur(12px)',
            padding: '12px 16px',
            borderRadius: 12,
            border: isDark ? '1px solid rgba(255, 255, 255, 0.16)' : '1px solid #CBD5E1',
            boxShadow: '0 12px 30px rgba(0, 0, 0, 0.3)',
            pointerEvents: 'none',
            zIndex: 30,
            minWidth: 190,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 800, color: primaryColor, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {points[kpiHoveredIndex].month} Snapshot
            </span>
            <span style={{ fontSize: '0.65rem', color: '#94A3B8' }}>Click to Pin</span>
          </div>
          <div style={{ fontSize: '0.8125rem', display: 'flex', justifyContent: 'space-between', gap: 14 }}>
            <span style={{ color: isDark ? '#94A3B8' : '#64748B' }}>Gross GMV:</span>
            <strong style={{ color: '#10B981', fontWeight: 800 }}>₹{points[kpiHoveredIndex].gmv.toLocaleString('en-IN')}</strong>
          </div>
          <div style={{ fontSize: '0.8125rem', display: 'flex', justifyContent: 'space-between', gap: 14, marginTop: 3 }}>
            <span style={{ color: isDark ? '#94A3B8' : '#64748B' }}>Escrow Margin (15%):</span>
            <strong style={{ color: '#2563EB', fontWeight: 800 }}>₹{points[kpiHoveredIndex].cut.toLocaleString('en-IN')}</strong>
          </div>
          <div style={{ fontSize: '0.8125rem', display: 'flex', justifyContent: 'space-between', gap: 14, marginTop: 3 }}>
            <span style={{ color: isDark ? '#94A3B8' : '#64748B' }}>Executed Orders:</span>
            <strong style={{ color: '#E11D48', fontWeight: 800 }}>{points[kpiHoveredIndex].volume}</strong>
          </div>
        </div>
      )}
    </div>
  );
};

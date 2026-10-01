import React from 'react';
import { Home, Sparkles, Wind, Wrench } from 'lucide-react';

export interface CustomerSpendCategoryDonutProps {
  isDark: boolean;
  language: string;
  activeCategoryIndex: number | null;
  setActiveCategoryIndex: React.Dispatch<React.SetStateAction<number | null>>;
}

export const CustomerSpendCategoryDonut: React.FC<CustomerSpendCategoryDonutProps> = ({
  isDark,
  language,
  activeCategoryIndex,
  setActiveCategoryIndex,
}) => {
  // Helper to calculate polar coordinates to cartesian for SVG
  const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
    const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
    return {
      x: centerX + radius * Math.cos(angleInRadians),
      y: centerY + radius * Math.sin(angleInRadians),
    };
  };

  // Helper to generate SVG path for a donut slice (annular sector)
  const describeDonutSlice = (
    x: number,
    y: number,
    innerRadius: number,
    outerRadius: number,
    startAngle: number,
    endAngle: number
  ) => {
    const sweepAngle = endAngle - startAngle;
    const safeEndAngle = sweepAngle >= 360 ? startAngle + 359.99 : endAngle;
    const largeArcFlag = sweepAngle > 180 ? 1 : 0;

    const startOuter = polarToCartesian(x, y, outerRadius, startAngle);
    const endOuter = polarToCartesian(x, y, outerRadius, safeEndAngle);
    const startInner = polarToCartesian(x, y, innerRadius, startAngle);
    const endInner = polarToCartesian(x, y, innerRadius, safeEndAngle);

    return [
      `M ${startOuter.x} ${startOuter.y}`,
      `A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${endOuter.x} ${endOuter.y}`,
      `L ${endInner.x} ${endInner.y}`,
      `A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${startInner.x} ${startInner.y}`,
      'Z',
    ].join(' ');
  };

  const categoryBreakdown = [
    {
      id: 'sanitization',
      name: 'Deep Home Sanitization',
      nameHi: 'डीप होम सैनिटाइजेशन',
      pct: 38,
      amount: '₹5,452',
      color: '#10B981',
      haloColor: 'rgba(16, 185, 129, 0.22)',
      icon: Home,
      startDeg: 0,
      endDeg: 136.8,
      midDeg: 68.4,
      tooltipPos: {
        top: -14,
        left: 100,
        transform: 'translate(-25%, -100%)',
        arrowPos: 'bottom' as const,
        arrowLeft: '28%',
      },
    },
    {
      id: 'salon',
      name: 'Salon & Spa Care',
      nameHi: 'सैलून एवं स्पा केयर',
      pct: 28,
      amount: '₹4,017',
      color: '#EC4899',
      haloColor: 'rgba(236, 72, 153, 0.22)',
      icon: Sparkles,
      startDeg: 136.8,
      endDeg: 237.6,
      midDeg: 187.2,
      tooltipPos: {
        top: 155,
        left: 100,
        transform: 'translate(-50%, 15px)',
        arrowPos: 'top' as const,
        arrowLeft: '50%',
      },
    },
    {
      id: 'ac',
      name: 'AC Jet Cleaning & Gas',
      nameHi: 'एसी जेट क्लीनिंग व गैस',
      pct: 22,
      amount: '₹3,156',
      color: '#3B82F6',
      haloColor: 'rgba(59, 130, 246, 0.22)',
      icon: Wind,
      startDeg: 237.6,
      endDeg: 316.8,
      midDeg: 277.2,
      tooltipPos: {
        top: 60,
        left: 5,
        transform: 'translate(-50%, -100%)',
        arrowPos: 'bottom' as const,
        arrowLeft: '50%',
      },
    },
    {
      id: 'electrical',
      name: 'Electrical & Plumbing',
      nameHi: 'इलेक्ट्रिकल एवं प्लंबिंग',
      pct: 12,
      amount: '₹1,723',
      color: '#F59E0B',
      haloColor: 'rgba(245, 158, 11, 0.22)',
      icon: Wrench,
      startDeg: 316.8,
      endDeg: 360,
      midDeg: 338.4,
      tooltipPos: {
        top: -14,
        left: 60,
        transform: 'translate(-50%, -100%)',
        arrowPos: 'bottom' as const,
        arrowLeft: '50%',
      },
    },
  ];

  const activeCat = activeCategoryIndex !== null ? categoryBreakdown[activeCategoryIndex] : null;

  return (
    <div
      style={{
        backgroundColor: isDark ? '#0B1120' : '#FFFFFF',
        borderRadius: 16,
        border: isDark ? '1px solid #1E293B' : '1px solid #EEF2F6',
        padding: '18px 22px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        boxShadow: isDark
          ? '0 4px 20px -2px rgba(0, 0, 0, 0.4)'
          : '0 2px 14px -2px rgba(15, 23, 42, 0.04)',
        position: 'relative',
        minHeight: 340,
      }}
    >
      {/* Card Header matching 2nd image */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 9,
              backgroundColor: isDark ? 'rgba(124, 58, 237, 0.2)' : '#F3E8FF',
              border: isDark ? '1px solid rgba(139, 92, 246, 0.35)' : '1px solid #E9D5FF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#7C3AED',
              flexShrink: 0,
            }}
          >
            <Home size={16} strokeWidth={2.2} />
          </div>
          <span style={{ fontSize: '0.98rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#1E293B', letterSpacing: '-0.015em' }}>
            {language === 'hi' ? 'श्रेणी अनुसार व्यय' : 'Spending by Category'}
          </span>
        </div>
        <span style={{ fontSize: '0.72rem', color: isDark ? '#94A3B8' : '#64748B', fontWeight: 600 }}>
          4 Top Categories
        </span>
      </div>

      {/* Card Body: Left Interactive Donut Chart + Hairline Divider + Right Legend List */}
      <div
        className="sh-donut-card-body"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          flexWrap: 'wrap',
          position: 'relative',
          flex: 1,
        }}
      >
        {/* Left Column: Donut Chart with Hover Halo & Floating Tooltip */}
        <div
          style={{
            position: 'relative',
            width: 200,
            height: 200,
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: 14,
            marginBottom: 6,
          }}
          onMouseLeave={() => {
            setActiveCategoryIndex(null);
          }}
        >
          {/* Dynamic Floating Enterprise Tooltip (Matching Image 2 - ONLY rendered when hovered) */}
          {activeCat && (
            <div
              style={{
                position: 'absolute',
                top: activeCat.tooltipPos.top,
                left: activeCat.tooltipPos.left,
                transform: activeCat.tooltipPos.transform,
                backgroundColor: '#1E293B',
                border: '1px solid rgba(255, 255, 255, 0.16)',
                borderRadius: 9,
                padding: '7px 11px',
                boxShadow: '0 12px 28px -4px rgba(0, 0, 0, 0.55), 0 4px 10px -2px rgba(0, 0, 0, 0.3)',
                pointerEvents: 'none',
                zIndex: 50,
                display: 'flex',
                flexDirection: 'column',
                gap: 3,
                whiteSpace: 'nowrap',
                maxWidth: 'calc(100vw - 36px)',
                boxSizing: 'border-box',
                transition: 'top 0.22s cubic-bezier(0.16, 1, 0.3, 1), left 0.22s cubic-bezier(0.16, 1, 0.3, 1), transform 0.22s ease',
              }}
            >
              {/* Tooltip Row 1: Icon Badge + Category Name */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <div
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: 5,
                    backgroundColor: `${activeCat.color}25`,
                    border: `1px solid ${activeCat.color}50`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: activeCat.color,
                    flexShrink: 0,
                  }}
                >
                  <activeCat.icon size={12} strokeWidth={2.4} />
                </div>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#F8FAFC' }}>
                  {language === 'hi' ? activeCat.nameHi : activeCat.name}
                </span>
              </div>

              {/* Tooltip Row 2: Amount & Percentage */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, paddingLeft: 27 }}>
                <span style={{ fontSize: '0.86rem', fontWeight: 800, color: '#FFFFFF', letterSpacing: '-0.01em' }}>
                  {activeCat.amount}
                </span>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#CBD5E1' }}>
                  ({activeCat.pct}%)
                </span>
              </div>

              {/* Tooltip Pointer Triangle */}
              {activeCat.tooltipPos.arrowPos === 'bottom' ? (
                <div
                  style={{
                    position: 'absolute',
                    bottom: -6,
                    left: activeCat.tooltipPos.arrowLeft,
                    transform: 'translateX(-50%)',
                    width: 0,
                    height: 0,
                    borderLeft: '6px solid transparent',
                    borderRight: '6px solid transparent',
                    borderTop: '6px solid #1E293B',
                  }}
                />
              ) : (
                <div
                  style={{
                    position: 'absolute',
                    top: -6,
                    left: activeCat.tooltipPos.arrowLeft,
                    transform: 'translateX(-50%)',
                    width: 0,
                    height: 0,
                    borderLeft: '6px solid transparent',
                    borderRight: '6px solid transparent',
                    borderBottom: '6px solid #1E293B',
                  }}
                />
              )}
            </div>
          )}

          {/* The SVG Donut Chart */}
          <svg
            width="200"
            height="200"
            viewBox="0 0 200 200"
            style={{ overflow: 'visible' }}
          >
            {/* Donut Slices */}
            {categoryBreakdown.map((cat, idx) => {
              const isHovered = activeCategoryIndex === idx;
              const midRad = ((cat.midDeg - 90) * Math.PI) / 180;
              const offsetDist = isHovered ? 4 : 0;
              const tx = Math.cos(midRad) * offsetDist;
              const ty = Math.sin(midRad) * offsetDist;
              const labelPos = polarToCartesian(100, 100, 63, cat.midDeg);

              return (
                <g key={cat.id}>
                  {/* Active Outer Halo Glow Arc (Matching Image 2) */}
                  {isHovered && (
                    <path
                      d={describeDonutSlice(100, 100, 81.5, 88, cat.startDeg, cat.endDeg)}
                      fill={cat.haloColor}
                      stroke={cat.color}
                      strokeWidth={0.8}
                      style={{
                        pointerEvents: 'none',
                        transition: 'opacity 0.2s ease',
                        filter: `drop-shadow(0 0 5px ${cat.color}60)`,
                      }}
                    />
                  )}

                  {/* Slice Segment */}
                  <path
                    d={describeDonutSlice(100, 100, 46, 80, cat.startDeg, cat.endDeg)}
                    fill={cat.color}
                    stroke={isDark ? '#0B1120' : '#FFFFFF'}
                    strokeWidth={2.2}
                    style={{
                      transform: `translate(${tx}px, ${ty}px)`,
                      transformOrigin: '100px 100px',
                      transition: 'transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1), filter 0.2s ease',
                      cursor: 'pointer',
                      filter: isHovered
                        ? `drop-shadow(0 6px 12px ${cat.color}50)`
                        : 'none',
                    }}
                    onMouseEnter={() => {
                      setActiveCategoryIndex(idx);
                    }}
                    onMouseLeave={() => {
                      setActiveCategoryIndex(null);
                    }}
                    onClick={() => {
                      setActiveCategoryIndex(activeCategoryIndex === idx ? null : idx);
                    }}
                  />

                  {/* Percentage Label inside Slice */}
                  <text
                    x={labelPos.x + tx}
                    y={labelPos.y + ty}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#FFFFFF"
                    fontSize="11"
                    fontWeight="800"
                    pointerEvents="none"
                    style={{
                      transition: 'transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
                      textShadow: '0 1px 2px rgba(0,0,0,0.45)',
                      userSelect: 'none',
                    }}
                  >
                    {cat.pct}%
                  </text>
                </g>
              );
            })}

            {/* Donut Center Hole */}
            <circle
              cx="100"
              cy="100"
              r="44"
              fill={isDark ? '#0B1120' : '#FFFFFF'}
              stroke={isDark ? '#1E293B' : '#F1F5F9'}
              strokeWidth="1"
            />
            <text
              x="100"
              y="92"
              textAnchor="middle"
              fill={isDark ? '#94A3B8' : '#64748B'}
              fontSize="11"
              fontWeight="600"
              style={{ userSelect: 'none' }}
            >
              Total
            </text>
            <text
              x="100"
              y="112"
              textAnchor="middle"
              fill={isDark ? '#F8FAFC' : '#0F172A'}
              fontSize="16.5"
              fontWeight="800"
              letterSpacing="-0.02em"
              style={{ userSelect: 'none' }}
            >
              ₹14.3k
            </text>
          </svg>
        </div>

        {/* Hairline Divider (Matching Image 2 - Responsive for mobile/desktop) */}
        <div className="sh-donut-card-divider" />

        {/* Right Column: Breakdown List (Matching Image 2) */}
        <div
          className="sh-donut-card-list"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            flex: 1,
            minWidth: 220,
            justifyContent: 'center',
          }}
        >
          {categoryBreakdown.map((cat, idx) => {
            const isSelected = activeCategoryIndex === idx;
            return (
              <div
                key={cat.id}
                onMouseEnter={() => {
                  setActiveCategoryIndex(idx);
                }}
                onMouseLeave={() => {
                  setActiveCategoryIndex(null);
                }}
                onClick={() => {
                  setActiveCategoryIndex(activeCategoryIndex === idx ? null : idx);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '9px 12px',
                  borderRadius: 10,
                  cursor: 'pointer',
                  backgroundColor: isSelected
                    ? (isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.035)')
                    : 'transparent',
                  transition: 'all 0.16s ease',
                  gap: 12,
                }}
              >
                {/* Left: Dot & Name */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: 1 }}>
                  <span
                    style={{
                      width: 9,
                      height: 9,
                      borderRadius: '50%',
                      backgroundColor: cat.color,
                      flexShrink: 0,
                      boxShadow: isSelected ? `0 0 0 3px ${cat.color}35` : 'none',
                      transform: isSelected ? 'scale(1.2)' : 'scale(1)',
                      transition: 'all 0.16s ease',
                    }}
                  />
                  <span
                    style={{
                      fontSize: '0.83rem',
                      fontWeight: isSelected ? 700 : 600,
                      color: isDark ? '#F1F5F9' : '#1E293B',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {language === 'hi' ? cat.nameHi : cat.name}
                  </span>
                </div>

                {/* Right: Amount & Colored Percentage */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexShrink: 0 }}>
                  <span
                    style={{
                      fontSize: '0.83rem',
                      fontWeight: 800,
                      color: isDark ? '#F8FAFC' : '#1E293B',
                      letterSpacing: '-0.01em',
                    }}
                  >
                    {cat.amount}
                  </span>
                  <span
                    style={{
                      fontSize: '0.83rem',
                      fontWeight: 700,
                      color: cat.color,
                      minWidth: 32,
                      textAlign: 'right',
                    }}
                  >
                    {cat.pct}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

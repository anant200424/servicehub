import React, { useState } from 'react';
import { PerformanceTrendPoint } from './performanceTypes.js';

interface QualityTrendsChartProps {
  trends: PerformanceTrendPoint[];
  isDark: boolean;
  language: string;
}

export const QualityTrendsChart: React.FC<QualityTrendsChartProps> = ({
  trends,
  isDark,
  language,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const cardBg = isDark ? '#111827' : '#FFFFFF';
  const border = isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0';
  const textPrimary = isDark ? '#F8FAFC' : '#0F172A';
  const textMuted = isDark ? '#94A3B8' : '#64748B';

  const hasData = trends && trends.length > 0;

  const svgWidth = 720;
  const svgHeight = 220;
  const padX = 44;
  const padY = 24;

  const validPoints = hasData ? trends : [];

  // Coordinates for Completion Rate (0 - 100%)
  const completionPoints = validPoints.map((pt, i) => {
    const x =
      validPoints.length > 1
        ? padX + (i / (validPoints.length - 1)) * (svgWidth - padX * 2)
        : svgWidth / 2;
    const y = svgHeight - padY - (pt.completionRate / 100) * (svgHeight - padY * 2);
    return { x, y, ...pt };
  });

  // Coordinates for SLA Compliance Rate (0 - 100%)
  const slaPoints = validPoints.map((pt, i) => {
    const x =
      validPoints.length > 1
        ? padX + (i / (validPoints.length - 1)) * (svgWidth - padX * 2)
        : svgWidth / 2;
    const y =
      svgHeight - padY - (pt.slaComplianceRate / 100) * (svgHeight - padY * 2);
    return { x, y, ...pt };
  });

  const generateSmoothPath = (pts: Array<{ x: number; y: number }>) => {
    if (pts.length === 0) return '';
    if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
    return pts.reduce((acc, p, i) => {
      if (i === 0) return `M ${p.x} ${p.y}`;
      const prev = pts[i - 1];
      const cx1 = prev.x + (p.x - prev.x) / 2;
      const cy1 = prev.y;
      const cx2 = prev.x + (p.x - prev.x) / 2;
      const cy2 = p.y;
      return `${acc} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${p.x} ${p.y}`;
    }, '');
  };

  const completionPath = generateSmoothPath(completionPoints);
  const slaPath = generateSmoothPath(slaPoints);

  const completionArea =
    completionPoints.length > 1
      ? `${completionPath} L ${completionPoints[completionPoints.length - 1].x} ${svgHeight - padY} L ${completionPoints[0].x} ${svgHeight - padY} Z`
      : '';

  return (
    <div
      className="sh-admin-card"
      style={{
        backgroundColor: cardBg,
        borderRadius: 14,
        padding: '20px 24px',
        border,
        marginBottom: 24,
        boxShadow: isDark
          ? '0 4px 14px rgba(0,0,0,0.3)'
          : '0 1px 3px rgba(15, 23, 42, 0.04)',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          marginBottom: 16,
        }}
      >
        <div>
          <h3
            style={{
              fontSize: '1rem',
              fontWeight: 700,
              color: textPrimary,
              margin: 0,
            }}
          >
            {language === 'hi'
              ? 'सेवा गुणवत्ता एवं एसएलए अनुपालन रुझान'
              : 'Quality & SLA Compliance Trajectory'}
          </h3>
          <p
            style={{
              fontSize: '0.8125rem',
              color: textMuted,
              margin: '3px 0 0 0',
            }}
          >
            {language === 'hi'
              ? 'साप्ताहिक कार्य निष्पादन दर एवं एसएलए अनुपालन का ऐतिहासिक विश्लेषण।'
              : 'Weekly fulfillment rates and SLA timeliness aggregated from authoritative booking events.'}
          </p>
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: '0.75rem', fontWeight: 600 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span
              style={{
                width: 12,
                height: 3,
                borderRadius: 2,
                backgroundColor: '#10B981',
              }}
            />
            <span style={{ color: textPrimary }}>
              {language === 'hi' ? 'समापन दर (%)' : 'Completion Rate (%)'}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span
              style={{
                width: 12,
                height: 3,
                borderRadius: 2,
                backgroundColor: '#8B5CF6',
              }}
            />
            <span style={{ color: textPrimary }}>
              {language === 'hi' ? 'एसएलए अनुपालन (%)' : 'SLA Compliance (%)'}
            </span>
          </div>
        </div>
      </div>

      {!hasData ? (
        <div
          style={{
            padding: '36px',
            textAlign: 'center',
            color: textMuted,
            fontSize: '0.875rem',
          }}
        >
          {language === 'hi'
            ? 'इस समयावधि के लिए पर्याप्त ऐतिहासिक ट्रेंड डेटा उपलब्ध नहीं है।'
            : 'Not enough historical data points to render trend trajectory.'}
        </div>
      ) : (
        <div style={{ width: '100%', position: 'relative' }}>
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            style={{ width: '100%', height: 'auto', display: 'block', overflow: 'hidden' }}
          >
            <defs>
              <linearGradient id="completionGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Horizontal Grid lines at 0%, 50%, 100% */}
            {[0, 50, 100].map((pct) => {
              const y = svgHeight - padY - (pct / 100) * (svgHeight - padY * 2);
              return (
                <g key={pct}>
                  <line
                    x1={padX}
                    y1={y}
                    x2={svgWidth - padX}
                    y2={y}
                    stroke={isDark ? '#1E293B' : '#F1F5F9'}
                    strokeDasharray={pct === 0 || pct === 100 ? 'none' : '4 4'}
                    strokeWidth={1}
                  />
                  <text
                    x={padX - 8}
                    y={y + 4}
                    textAnchor="end"
                    fill={textMuted}
                    fontSize="10"
                    fontWeight="500"
                  >
                    {pct}%
                  </text>
                </g>
              );
            })}

            {/* Area fill for completion */}
            {completionArea && (
              <path d={completionArea} fill="url(#completionGrad)" />
            )}

            {/* Completion Line */}
            {completionPath && (
              <path
                d={completionPath}
                fill="none"
                stroke="#10B981"
                strokeWidth={2.5}
                strokeLinecap="round"
              />
            )}

            {/* SLA Line */}
            {slaPath && (
              <path
                d={slaPath}
                fill="none"
                stroke="#8B5CF6"
                strokeWidth={2}
                strokeDasharray="4 2"
                strokeLinecap="round"
              />
            )}

            {/* Interactive Data Points */}
            {completionPoints.map((pt, i) => (
              <g
                key={`point-${i}`}
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
                style={{ cursor: 'pointer' }}
              >
                {/* Completion Dot */}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={hoveredIdx === i ? 6 : 4}
                  fill="#10B981"
                  stroke={isDark ? '#0F172A' : '#FFFFFF'}
                  strokeWidth={2}
                />
                {/* SLA Dot */}
                <circle
                  cx={slaPoints[i].x}
                  cy={slaPoints[i].y}
                  r={hoveredIdx === i ? 5 : 3.5}
                  fill="#8B5CF6"
                  stroke={isDark ? '#0F172A' : '#FFFFFF'}
                  strokeWidth={1.5}
                />
                {/* Date Label under x-axis */}
                <text
                  x={pt.x}
                  y={svgHeight - 6}
                  textAnchor="middle"
                  fill={textMuted}
                  fontSize="10"
                  fontWeight="500"
                >
                  {pt.date}
                </text>
              </g>
            ))}
          </svg>

          {/* Hover Tooltip Overlay */}
          {hoveredIdx !== null && completionPoints[hoveredIdx] && (
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: `${(completionPoints[hoveredIdx].x / svgWidth) * 100}%`,
                transform: 'translateX(-50%)',
                backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
                padding: '8px 12px',
                borderRadius: 8,
                fontSize: '0.75rem',
                boxShadow: '0 4px 14px rgba(0,0,0,0.15)',
                pointerEvents: 'none',
                zIndex: 10,
                minWidth: 140,
              }}
            >
              <div style={{ fontWeight: 700, color: textPrimary, marginBottom: 4 }}>
                {completionPoints[hoveredIdx].date}
              </div>
              <div style={{ color: '#10B981', display: 'flex', justifyContent: 'space-between' }}>
                <span>Completion:</span>
                <span style={{ fontWeight: 700 }}>
                  {completionPoints[hoveredIdx].completionRate.toFixed(1)}%
                </span>
              </div>
              <div style={{ color: '#8B5CF6', display: 'flex', justifyContent: 'space-between' }}>
                <span>SLA Compliance:</span>
                <span style={{ fontWeight: 700 }}>
                  {slaPoints[hoveredIdx].slaComplianceRate.toFixed(1)}%
                </span>
              </div>
              <div style={{ color: textMuted, display: 'flex', justifyContent: 'space-between', marginTop: 2 }}>
                <span>Total Jobs:</span>
                <span>{completionPoints[hoveredIdx].totalBookings}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

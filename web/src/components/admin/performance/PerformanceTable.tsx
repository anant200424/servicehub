import React from 'react';
import {
  Star,
  Shield,
  ShieldCheck,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  MapPin,
  Clock,
  HelpCircle,
} from 'lucide-react';
import {
  ProviderPerformanceProfile,
  PerformanceScoreStatus,
} from './performanceTypes.js';

interface PerformanceTableProps {
  providers: ProviderPerformanceProfile[];
  isLoading: boolean;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  onSortChange: (column: string) => void;
  onSelectProvider: (provider: ProviderPerformanceProfile) => void;
  isDark: boolean;
  language: string;
}

export const PerformanceTable: React.FC<PerformanceTableProps> = ({
  providers,
  isLoading,
  sortBy,
  sortOrder,
  onSortChange,
  onSelectProvider,
  isDark,
  language,
}) => {
  const cardBg = isDark ? '#162032' : '#FFFFFF';
  const headerBg = isDark ? '#0F172A' : '#F8FAFC';
  const border = isDark ? '1px solid #1E293B' : '1px solid #E2E8F0';
  const rowHoverBg = isDark ? '#1E293B' : '#F8FAFC';
  const textPrimary = isDark ? '#F8FAFC' : '#0F172A';
  const textMuted = isDark ? '#94A3B8' : '#64748B';

  const getScoreBadge = (status: PerformanceScoreStatus, score: number, isLowVolume: boolean) => {
    if (isLowVolume) {
      return (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: '3px 8px',
            borderRadius: 6,
            fontSize: '0.75rem',
            fontWeight: 600,
            backgroundColor: isDark ? 'rgba(148, 163, 184, 0.15)' : '#F1F5F9',
            color: isDark ? '#94A3B8' : '#64748B',
          }}
          title="Fewer than 3 completed bookings. Low-volume provider protection active."
        >
          <HelpCircle size={12} />
          {language === 'hi' ? 'सीमित इतिहास' : 'Limited History'}
        </span>
      );
    }

    const configs = {
      EXCELLENT: {
        bg: isDark ? 'rgba(16, 185, 129, 0.15)' : '#ECFDF5',
        color: '#10B981',
        label: `${score} • Excellent`,
      },
      GOOD: {
        bg: isDark ? 'rgba(59, 130, 246, 0.15)' : '#EFF6FF',
        color: '#3B82F6',
        label: `${score} • Good`,
      },
      FAIR: {
        bg: isDark ? 'rgba(245, 158, 11, 0.15)' : '#FFFBEB',
        color: '#F59E0B',
        label: `${score} • Fair`,
      },
      POOR: {
        bg: isDark ? 'rgba(239, 68, 68, 0.15)' : '#FEF2F2',
        color: '#EF4444',
        label: `${score} • Poor`,
      },
      INSUFFICIENT_DATA: {
        bg: isDark ? 'rgba(148, 163, 184, 0.15)' : '#F1F5F9',
        color: textMuted,
        label: 'Limited History',
      },
    };

    const c = configs[status] || configs.INSUFFICIENT_DATA;
    return (
      <span
        style={{
          display: 'inline-block',
          padding: '3px 8px',
          borderRadius: 6,
          fontSize: '0.75rem',
          fontWeight: 700,
          backgroundColor: c.bg,
          color: c.color,
        }}
      >
        {c.label}
      </span>
    );
  };

  const renderSortIndicator = (column: string) => {
    if (sortBy !== column) return null;
    return sortOrder === 'asc' ? <ChevronUp size={13} /> : <ChevronDown size={13} />;
  };

  return (
    <div
      style={{
        backgroundColor: cardBg,
        border,
        borderRadius: 12,
        overflow: 'hidden',
        boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.2)' : '0 1px 3px rgba(0,0,0,0.03)',
      }}
    >
      <div style={{ overflowX: 'auto', width: '100%' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr
              style={{
                backgroundColor: headerBg,
                borderBottom: border,
                color: textMuted,
                fontSize: '0.75rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}
            >
              <th style={{ padding: '14px 16px' }}>
                {language === 'hi' ? 'सेवा विशेषज्ञ' : 'Provider'}
              </th>
              <th
                onClick={() => onSortChange('totalCompleted')}
                style={{ padding: '14px 12px', cursor: 'pointer', whiteSpace: 'nowrap' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span>{language === 'hi' ? 'पूर्ण कार्य' : 'Completed'}</span>
                  {renderSortIndicator('totalCompleted')}
                </div>
              </th>
              <th
                onClick={() => onSortChange('acceptanceRate')}
                style={{ padding: '14px 12px', cursor: 'pointer', whiteSpace: 'nowrap' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span>{language === 'hi' ? 'स्वीकृति' : 'Acceptance'}</span>
                  {renderSortIndicator('acceptanceRate')}
                </div>
              </th>
              <th
                onClick={() => onSortChange('cancellationRate')}
                style={{ padding: '14px 12px', cursor: 'pointer', whiteSpace: 'nowrap' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span>{language === 'hi' ? 'रद्दीकरण' : 'Cancellation'}</span>
                  {renderSortIndicator('cancellationRate')}
                </div>
              </th>
              <th
                onClick={() => onSortChange('averageRating')}
                style={{ padding: '14px 12px', cursor: 'pointer', whiteSpace: 'nowrap' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span>{language === 'hi' ? 'रेटिंग' : 'Rating'}</span>
                  {renderSortIndicator('averageRating')}
                </div>
              </th>
              <th
                onClick={() => onSortChange('slaComplianceRate')}
                style={{ padding: '14px 12px', cursor: 'pointer', whiteSpace: 'nowrap' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span>{language === 'hi' ? 'एसएलए अनुपालन' : 'SLA'}</span>
                  {renderSortIndicator('slaComplianceRate')}
                </div>
              </th>
              <th
                onClick={() => onSortChange('complaintCount')}
                style={{ padding: '14px 12px', cursor: 'pointer', whiteSpace: 'nowrap' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span>{language === 'hi' ? 'शिकायतें' : 'Complaints'}</span>
                  {renderSortIndicator('complaintCount')}
                </div>
              </th>
              <th
                onClick={() => onSortChange('performanceScore')}
                style={{ padding: '14px 12px', cursor: 'pointer', whiteSpace: 'nowrap' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span>{language === 'hi' ? 'प्रदर्शन स्कोर' : 'Performance'}</span>
                  {renderSortIndicator('performanceScore')}
                </div>
              </th>
              <th style={{ padding: '14px 16px', textAlign: 'right' }}>
                {language === 'hi' ? 'कार्रवाई' : 'Action'}
              </th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={9} style={{ padding: '40px', textAlign: 'center', color: textMuted }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                    <Clock size={16} />
                    <span>{language === 'hi' ? 'प्रदर्शन मेट्रिक्स लोड हो रहे हैं...' : 'Loading provider performance data...'}</span>
                  </div>
                </td>
              </tr>
            ) : providers.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ padding: '48px', textAlign: 'center', color: textMuted }}>
                  <Shield size={32} style={{ margin: '0 auto 12px auto', opacity: 0.4 }} />
                  <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: textPrimary }}>
                    {language === 'hi' ? 'कोई प्रदाता रिकॉर्ड नहीं मिला' : 'No provider performance records found'}
                  </div>
                  <div style={{ fontSize: '0.8125rem', marginTop: 4 }}>
                    {language === 'hi' ? 'फ़िल्टर या खोज मानदंड बदलकर पुनः प्रयास करें।' : 'Try adjusting your search criteria, city filter, or timeframe.'}
                  </div>
                </td>
              </tr>
            ) : (
              providers.map((p) => {
                return (
                  <tr
                    key={p.providerId}
                    style={{
                      borderBottom: border,
                      transition: 'background-color 0.15s ease',
                      backgroundColor: p.needsAttention
                        ? (isDark ? 'rgba(225, 29, 72, 0.04)' : 'rgba(254, 226, 226, 0.35)')
                        : 'transparent',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = rowHoverBg)}
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = p.needsAttention
                        ? (isDark ? 'rgba(225, 29, 72, 0.04)' : 'rgba(254, 226, 226, 0.35)')
                        : 'transparent')
                    }
                  >
                    {/* Provider Column */}
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div
                          style={{
                            width: 36,
                            height: 36,
                            borderRadius: '50%',
                            backgroundColor: isDark ? '#1E293B' : '#E2E8F0',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                            fontSize: '0.875rem',
                            color: textPrimary,
                            flexShrink: 0,
                          }}
                        >
                          {p.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span style={{ fontSize: '0.875rem', fontWeight: 700, color: textPrimary }}>
                              {p.name}
                            </span>
                            {p.verificationStatus === 'APPROVED' && (
                              <span title="Verified Specialist" style={{ display: 'inline-flex' }}>
                                <ShieldCheck size={14} color="#10B981" />
                              </span>
                            )}
                            {p.needsAttention && (
                              <span
                                style={{
                                  fontSize: '0.625rem',
                                  fontWeight: 700,
                                  padding: '1px 5px',
                                  borderRadius: 4,
                                  backgroundColor: '#E11D48',
                                  color: '#FFFFFF',
                                }}
                                title={p.attentionReasons.join(', ')}
                              >
                                REVIEW
                              </span>
                            )}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.75rem', color: textMuted, marginTop: 2 }}>
                            <MapPin size={11} />
                            <span>{p.city || 'Location N/A'}</span>
                            <span>•</span>
                            <span>{p.email}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Completed */}
                    <td style={{ padding: '14px 12px', fontSize: '0.8125rem', color: textPrimary, fontWeight: 600 }}>
                      {p.totalCompleted}
                      <span style={{ fontSize: '0.6875rem', color: textMuted, marginLeft: 4 }}>
                        / {p.totalAssigned}
                      </span>
                    </td>

                    {/* Acceptance */}
                    <td style={{ padding: '14px 12px', fontSize: '0.8125rem' }}>
                      <span style={{ fontWeight: 600, color: p.acceptanceRate >= 80 ? '#10B981' : '#F59E0B' }}>
                        {p.acceptanceRate.toFixed(1)}%
                      </span>
                    </td>

                    {/* Cancellation */}
                    <td style={{ padding: '14px 12px', fontSize: '0.8125rem' }}>
                      <span
                        style={{
                          fontWeight: 600,
                          color: p.cancellationRate > 15 ? '#EF4444' : textPrimary,
                        }}
                      >
                        {p.cancellationRate.toFixed(1)}%
                      </span>
                      {p.cancellationRate > 15 && (
                        <AlertTriangle size={12} color="#EF4444" style={{ marginLeft: 4, verticalAlign: 'middle' }} />
                      )}
                    </td>

                    {/* Rating */}
                    <td style={{ padding: '14px 12px', fontSize: '0.8125rem' }}>
                      {p.reviewCount > 0 ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <span style={{ fontWeight: 700, color: '#F59E0B' }}>
                            {p.averageRating.toFixed(1)}
                          </span>
                          <Star size={12} fill="#F59E0B" color="#F59E0B" />
                          <span style={{ fontSize: '0.6875rem', color: textMuted }}>
                            ({p.reviewCount})
                          </span>
                        </div>
                      ) : (
                        <span style={{ color: textMuted, fontSize: '0.75rem' }}>No reviews</span>
                      )}
                    </td>

                    {/* SLA Compliance */}
                    <td style={{ padding: '14px 12px', fontSize: '0.8125rem' }}>
                      <span
                        style={{
                          fontWeight: 600,
                          color: p.slaComplianceRate >= 85 ? '#10B981' : (p.slaComplianceRate >= 70 ? '#F59E0B' : '#EF4444'),
                        }}
                      >
                        {p.slaComplianceRate.toFixed(1)}%
                      </span>
                      {p.slaBreachesCount > 0 && (
                        <span style={{ fontSize: '0.6875rem', color: '#EF4444', marginLeft: 4 }}>
                          ({p.slaBreachesCount} breaches)
                        </span>
                      )}
                    </td>

                    {/* Complaints */}
                    <td style={{ padding: '14px 12px', fontSize: '0.8125rem' }}>
                      {p.complaintCount > 0 ? (
                        <span
                          style={{
                            fontWeight: 700,
                            color: '#E11D48',
                            backgroundColor: isDark ? 'rgba(225, 29, 72, 0.15)' : '#FFE4E6',
                            padding: '2px 6px',
                            borderRadius: 4,
                          }}
                        >
                          {p.complaintCount}
                        </span>
                      ) : (
                        <span style={{ color: textMuted }}>0</span>
                      )}
                    </td>

                    {/* Performance Score */}
                    <td style={{ padding: '14px 12px' }}>
                      {getScoreBadge(p.scoreStatus, p.performanceScore, p.isLowVolume)}
                    </td>

                    {/* Actions */}
                    <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                      <button
                        onClick={() => onSelectProvider(p)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          padding: '6px 12px',
                          borderRadius: 6,
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
                          border: isDark ? '1px solid #334155' : '1px solid #CBD5E1',
                          color: textPrimary,
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = isDark ? '#334155' : '#E2E8F0';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = isDark ? '#1E293B' : '#F1F5F9';
                        }}
                      >
                        <span>{language === 'hi' ? 'स्कोर विवरण' : 'View Score'}</span>
                        <ExternalLink size={12} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

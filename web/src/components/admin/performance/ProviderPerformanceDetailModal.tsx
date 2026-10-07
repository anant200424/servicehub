import React from 'react';
import {
  X,
  Star,
  Shield,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Phone,
  Mail,
  MapPin,
  TrendingUp,
  Percent,
  MessageSquare,
  HelpCircle,
  FileText,
  AlertCircle,
} from 'lucide-react';
import { ProviderPerformanceProfile } from './performanceTypes.js';

interface ProviderPerformanceDetailModalProps {
  provider: ProviderPerformanceProfile | null;
  isOpen: boolean;
  onClose: () => void;
  isDark: boolean;
  language: string;
}

export const ProviderPerformanceDetailModal: React.FC<
  ProviderPerformanceDetailModalProps
> = ({ provider, isOpen, onClose, isDark, language }) => {
  if (!isOpen || !provider) return null;

  const bg = isDark ? '#162032' : '#FFFFFF';
  const headerBg = isDark ? '#0F172A' : '#F8FAFC';
  const border = isDark ? '1px solid #1E293B' : '1px solid #E2E8F0';
  const cardSubBg = isDark ? '#0F172A' : '#F8FAFC';
  const textPrimary = isDark ? '#F8FAFC' : '#0F172A';
  const textMuted = isDark ? '#94A3B8' : '#64748B';

  const { scoreBreakdown } = provider;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        padding: 16,
        backdropFilter: 'blur(3px)',
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: bg,
          borderRadius: 16,
          border,
          width: '100%',
          maxWidth: 820,
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: isDark
            ? '0 20px 40px rgba(0,0,0,0.6)'
            : '0 20px 40px rgba(0,0,0,0.15)',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '20px 24px',
            backgroundColor: headerBg,
            borderBottom: border,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                backgroundColor: isDark ? '#3B82F6' : '#2563EB',
                color: '#FFFFFF',
                fontSize: '1.25rem',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {provider.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <h2
                  style={{
                    margin: 0,
                    fontSize: '1.25rem',
                    fontWeight: 800,
                    color: textPrimary,
                  }}
                >
                  {provider.name}
                </h2>
                {provider.verificationStatus === 'APPROVED' && (
                  <span
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: '0.6875rem',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: 12,
                      backgroundColor: isDark ? 'rgba(16, 185, 129, 0.2)' : '#ECFDF5',
                      color: '#10B981',
                    }}
                  >
                    <ShieldCheck size={13} />
                    Verified Specialist
                  </span>
                )}
                {provider.isOnline && (
                  <span
                    style={{
                      display: 'inline-block',
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      backgroundColor: '#10B981',
                    }}
                    title="Currently Online"
                  />
                )}
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  fontSize: '0.8125rem',
                  color: textMuted,
                  marginTop: 4,
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <MapPin size={13} /> {provider.city || 'City N/A'}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Mail size={13} /> {provider.email}
                </span>
                {provider.phone && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Phone size={13} /> {provider.phone}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            aria-label="Close Performance Modal"
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: textMuted,
              padding: 6,
              borderRadius: 8,
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div style={{ padding: '24px', overflowY: 'auto' }}>
          {/* Low Volume Protection Banner */}
          {provider.isLowVolume && (
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 12,
                padding: '14px 16px',
                borderRadius: 10,
                backgroundColor: isDark ? 'rgba(59, 130, 246, 0.1)' : '#EFF6FF',
                border: isDark ? '1px solid rgba(59, 130, 246, 0.25)' : '1px solid #BFDBFE',
                marginBottom: 20,
              }}
            >
              <HelpCircle size={20} color="#3B82F6" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <h4
                  style={{
                    margin: 0,
                    fontSize: '0.875rem',
                    fontWeight: 700,
                    color: isDark ? '#60A5FA' : '#1E40AF',
                  }}
                >
                  {language === 'hi'
                    ? 'सीमित इतिहास सुरक्षा सक्रिय (लो-वॉल्यूम प्रोटेक्शन)'
                    : 'Low-Volume Provider Protection Active'}
                </h4>
                <p
                  style={{
                    margin: '3px 0 0 0',
                    fontSize: '0.8125rem',
                    color: isDark ? '#94A3B8' : '#1E3A8A',
                  }}
                >
                  {language === 'hi'
                    ? 'इस विशेषज्ञ के पास 3 से कम पूर्ण बुकिंग्स हैं। छोटे नमूना आकार के आधार पर गलत स्कोर से बचने के लिए इसे सीमित इतिहास के रूप में सुरक्षित रखा गया है।'
                    : 'This specialist has completed fewer than 3 bookings. A composite score is withheld to prevent misleading performance evaluation from a tiny sample size.'}
                </p>
              </div>
            </div>
          )}

          {/* Score & Factors Banner */}
          <div
            style={{
              padding: '20px',
              borderRadius: 12,
              backgroundColor: cardSubBg,
              border,
              marginBottom: 20,
              display: 'flex',
              flexWrap: 'wrap',
              gap: 20,
              justifyContent: 'space-between',
            }}
          >
            {/* Score Number & Status */}
            <div style={{ flex: '1 1 200px' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: textMuted, textTransform: 'uppercase' }}>
                {language === 'hi' ? 'व्याख्यात्मक प्रदर्शन स्कोर' : 'Explainable Performance Score'}
              </span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 4 }}>
                <span
                  style={{
                    fontSize: '2.5rem',
                    fontWeight: 900,
                    color: provider.isLowVolume
                      ? textMuted
                      : provider.performanceScore >= 70
                        ? '#10B981'
                        : provider.performanceScore >= 50
                          ? '#F59E0B'
                          : '#EF4444',
                  }}
                >
                  {provider.isLowVolume ? '—' : provider.performanceScore}
                </span>
                <span style={{ fontSize: '1rem', color: textMuted }}>/ 100</span>
                <span
                  style={{
                    fontSize: '0.875rem',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: 6,
                    backgroundColor: isDark ? '#1E293B' : '#E2E8F0',
                    color: textPrimary,
                    marginLeft: 8,
                  }}
                >
                  {provider.scoreStatus}
                </span>
              </div>
              <p style={{ margin: '6px 0 0 0', fontSize: '0.75rem', color: textMuted }}>
                {language === 'hi'
                  ? 'यह स्कोर रेटिंग (25%), कार्य समापन (25%), स्वीकृति (20%), एसएलए (20%) एवं रद्दीकरण नियंत्रण (10%) से पारदर्शी रूप से निर्मित है।'
                  : 'Computed transparently: Rating (25%), Completion (25%), Acceptance (20%), SLA (20%), Cancellation Retention (10%), minus Support penalties.'}
              </p>
            </div>

            {/* Contributing Factors */}
            <div style={{ flex: '1 1 300px' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: textMuted, textTransform: 'uppercase' }}>
                {language === 'hi' ? 'स्कोर कारक विवरण' : 'Contributing Deterministic Factors'}
              </span>

              {scoreBreakdown.positiveFactors.length > 0 && (
                <div style={{ marginTop: 6 }}>
                  {scoreBreakdown.positiveFactors.map((fact, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        color: '#10B981',
                        marginBottom: 3,
                      }}
                    >
                      <CheckCircle2 size={13} />
                      <span>{fact}</span>
                    </div>
                  ))}
                </div>
              )}

              {scoreBreakdown.riskFactors.length > 0 && (
                <div style={{ marginTop: 6 }}>
                  {scoreBreakdown.riskFactors.map((risk, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        color: '#EF4444',
                        marginBottom: 3,
                      }}
                    >
                      <AlertTriangle size={13} />
                      <span>{risk}</span>
                    </div>
                  ))}
                </div>
              )}

              {scoreBreakdown.positiveFactors.length === 0 && scoreBreakdown.riskFactors.length === 0 && (
                <div style={{ fontSize: '0.75rem', color: textMuted, marginTop: 6 }}>
                  Standard baseline performance.
                </div>
              )}
            </div>
          </div>

          {/* Operational Metrics Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: 12,
              marginBottom: 20,
            }}
          >
            <div style={{ padding: '12px 14px', borderRadius: 8, backgroundColor: cardSubBg, border }}>
              <span style={{ fontSize: '0.75rem', color: textMuted }}>Assigned Jobs</span>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: textPrimary, marginTop: 2 }}>
                {provider.totalAssigned}
              </div>
              <span style={{ fontSize: '0.6875rem', color: textMuted }}>Total dispatched</span>
            </div>

            <div style={{ padding: '12px 14px', borderRadius: 8, backgroundColor: cardSubBg, border }}>
              <span style={{ fontSize: '0.75rem', color: textMuted }}>Acceptance Rate</span>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#10B981', marginTop: 2 }}>
                {provider.acceptanceRate.toFixed(1)}%
              </div>
              <span style={{ fontSize: '0.6875rem', color: textMuted }}>{provider.totalAccepted} accepted</span>
            </div>

            <div style={{ padding: '12px 14px', borderRadius: 8, backgroundColor: cardSubBg, border }}>
              <span style={{ fontSize: '0.75rem', color: textMuted }}>Completion Rate</span>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#06B6D4', marginTop: 2 }}>
                {provider.completionRate.toFixed(1)}%
              </div>
              <span style={{ fontSize: '0.6875rem', color: textMuted }}>{provider.totalCompleted} completed</span>
            </div>

            <div style={{ padding: '12px 14px', borderRadius: 8, backgroundColor: cardSubBg, border }}>
              <span style={{ fontSize: '0.75rem', color: textMuted }}>Cancellation Rate</span>
              <div
                style={{
                  fontSize: '1.25rem',
                  fontWeight: 800,
                  color: provider.cancellationRate > 15 ? '#EF4444' : textPrimary,
                  marginTop: 2,
                }}
              >
                {provider.cancellationRate.toFixed(1)}%
              </div>
              <span style={{ fontSize: '0.6875rem', color: textMuted }}>{provider.totalCancelled} cancelled</span>
            </div>

            <div style={{ padding: '12px 14px', borderRadius: 8, backgroundColor: cardSubBg, border }}>
              <span style={{ fontSize: '0.75rem', color: textMuted }}>Average Rating</span>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#F59E0B', marginTop: 2 }}>
                {provider.averageRating > 0 ? `${provider.averageRating.toFixed(2)} ★` : 'No reviews'}
              </div>
              <span style={{ fontSize: '0.6875rem', color: textMuted }}>{provider.reviewCount} customer reviews</span>
            </div>

            <div style={{ padding: '12px 14px', borderRadius: 8, backgroundColor: cardSubBg, border }}>
              <span style={{ fontSize: '0.75rem', color: textMuted }}>SLA Compliance</span>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#8B5CF6', marginTop: 2 }}>
                {provider.slaComplianceRate.toFixed(1)}%
              </div>
              <span style={{ fontSize: '0.6875rem', color: textMuted }}>{provider.slaBreachesCount} breaches</span>
            </div>
          </div>

          {/* Recent Reviews Section */}
          <div style={{ marginBottom: 20 }}>
            <h4
              style={{
                margin: '0 0 12px 0',
                fontSize: '0.9375rem',
                fontWeight: 700,
                color: textPrimary,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <MessageSquare size={16} />
              {language === 'hi' ? 'हाल की ग्राहक समीक्षाएं' : 'Recent Verified Customer Reviews'}
              <span style={{ fontSize: '0.75rem', color: textMuted, fontWeight: 500 }}>
                ({provider.reviewCount})
              </span>
            </h4>

            {provider.recentReviews && provider.recentReviews.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {provider.recentReviews.map((rev) => (
                  <div
                    key={rev.id}
                    style={{
                      padding: '12px 16px',
                      borderRadius: 8,
                      backgroundColor: cardSubBg,
                      border,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontWeight: 700, fontSize: '0.8125rem', color: textPrimary }}>
                          {rev.customerName || 'Customer'}
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              size={12}
                              fill={i < rev.rating ? '#F59E0B' : 'none'}
                              color={i < rev.rating ? '#F59E0B' : textMuted}
                            />
                          ))}
                        </div>
                      </div>
                      <span style={{ fontSize: '0.6875rem', color: textMuted }}>
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    {rev.comment && (
                      <p style={{ margin: '6px 0 0 0', fontSize: '0.8125rem', color: textPrimary }}>
                        "{rev.comment}"
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ fontSize: '0.8125rem', color: textMuted, padding: '12px 0' }}>
                {language === 'hi' ? 'अभी तक कोई समीक्षा दर्ज नहीं की गई है।' : 'No reviews recorded for this provider yet.'}
              </div>
            )}
          </div>

          {/* Operational Alerts / Complaints */}
          {provider.recentAlerts && provider.recentAlerts.length > 0 && (
            <div>
              <h4
                style={{
                  margin: '0 0 12px 0',
                  fontSize: '0.9375rem',
                  fontWeight: 700,
                  color: textPrimary,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <AlertCircle size={16} color="#E11D48" />
                {language === 'hi' ? 'संबद्ध परिचालन और एसएलए अलर्ट' : 'Associated SLA & Operational Alerts'}
              </h4>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {provider.recentAlerts.map((al) => (
                  <div
                    key={al.id}
                    style={{
                      padding: '10px 14px',
                      borderRadius: 8,
                      backgroundColor: isDark ? 'rgba(225, 29, 72, 0.08)' : '#FFF1F2',
                      border: isDark ? '1px solid rgba(225, 29, 72, 0.2)' : '1px solid #FFE4E6',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: textPrimary }}>
                        {al.title}
                      </span>
                      <div style={{ fontSize: '0.6875rem', color: textMuted, marginTop: 2 }}>
                        Type: {al.alertType} • Status: {al.status}
                      </div>
                    </div>
                    <span
                      style={{
                        fontSize: '0.6875rem',
                        fontWeight: 700,
                        padding: '2px 8px',
                        borderRadius: 6,
                        backgroundColor: al.severity === 'CRITICAL' ? '#E11D48' : '#F59E0B',
                        color: '#FFFFFF',
                      }}
                    >
                      {al.severity}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

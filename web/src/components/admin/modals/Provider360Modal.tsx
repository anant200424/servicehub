import React, { useState, useEffect } from 'react';
import { Modal } from '../../common/Modal';
import { Button } from '../../common/Button';
import { apiRequest } from '../../../services/apiClient';
import {
  Shield,
  Award,
  Calendar,
  ShieldAlert,
  Headphones,
  Star,
  Activity,
  Layers,
  MapPin,
  Clock,
  DollarSign,
  AlertTriangle,
  CheckCircle2,
  Edit3,
} from 'lucide-react';

interface Provider360ModalProps {
  isOpen: boolean;
  onClose: () => void;
  providerId: string | null;
  isDark?: boolean;
  onOpenEdit?: (provider: any) => void;
  onOpenBlock?: (provider: any, action: 'SUSPEND' | 'BLOCK') => void;
  onApprove?: (providerId: string) => Promise<void> | void;
}

export const Provider360Modal: React.FC<Provider360ModalProps> = ({
  isOpen,
  onClose,
  providerId,
  isDark = false,
  onOpenEdit,
  onOpenBlock,
  onApprove,
}) => {
  const [activeTab, setActiveTab] = useState<
    'OVERVIEW' | 'PERFORMANCE' | 'BOOKINGS' | 'ALERTS' | 'COMPLAINTS' | 'REVIEWS' | 'AUDIT'
  >('OVERVIEW');
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && providerId) {
      setIsLoading(true);
      setError(null);
      apiRequest(`/admin/providers/${providerId}/360`)
        .then((res) => {
          if (res.success && res.data) {
            setData(res.data);
          } else {
            setError(res.error?.message || 'Unable to load provider 360 dossier.');
          }
        })
        .catch((err) => {
          setError(err?.message || 'Network error fetching provider telemetry.');
        })
        .finally(() => setIsLoading(false));
    } else {
      setData(null);
      setActiveTab('OVERVIEW');
    }
  }, [isOpen, providerId]);

  if (!isOpen) return null;

  const p = data?.provider;
  const perf = data?.performance;
  const wl = data?.workload;
  const fin = data?.financials;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Provider 360° Operations Dossier"
    >
      {isLoading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: isDark ? '#94A3B8' : '#64748B' }}>
          <div style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 8 }}>
            Assembling Provider 360° Profile...
          </div>
          <p style={{ margin: 0, fontSize: '0.8125rem' }}>
            Aggregating accredited services, performance score, SLA alerts, complaints, and earnings ledger.
          </p>
        </div>
      ) : error ? (
        <div style={{ padding: '24px', textAlign: 'center', color: '#EF4444' }}>
          <AlertTriangle size={32} style={{ margin: '0 auto 8px auto' }} />
          <div style={{ fontWeight: 700 }}>Error loading provider dossier</div>
          <div style={{ fontSize: '0.8125rem', marginTop: 4 }}>{error}</div>
        </div>
      ) : p ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Header Profile Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px',
              backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
              borderRadius: 12,
              border: isDark ? '1px solid #1E293B' : '1px solid #E9ECF1',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 50,
                  height: 50,
                  borderRadius: 12,
                  backgroundColor: isDark ? 'rgba(233, 30, 99, 0.16)' : '#FFF1F5',
                  color: '#E91E63',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.4rem',
                  border: '1px solid rgba(233, 30, 99, 0.25)',
                }}
              >
                🛠️
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#172033' }}>
                    {p.businessName}
                  </h3>
                  <span
                    style={{
                      fontSize: '0.6875rem',
                      fontWeight: 800,
                      padding: '2px 8px',
                      borderRadius: 9999,
                      backgroundColor: p.approvalStatus === 'APPROVED' ? '#ECFDF3' : '#FFF7ED',
                      color: p.approvalStatus === 'APPROVED' ? '#16A34A' : '#D97706',
                      border: `1px solid ${p.approvalStatus === 'APPROVED' ? '#BBF7D0' : '#FED7AA'}`,
                    }}
                  >
                    {p.approvalStatus}
                  </span>
                  <span
                    style={{
                      fontSize: '0.6875rem',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: 9999,
                      backgroundColor: p.kycStatus === 'VERIFIED' ? '#ECFDF3' : '#FEF2F2',
                      color: p.kycStatus === 'VERIFIED' ? '#16A34A' : '#DC2626',
                      border: `1px solid ${p.kycStatus === 'VERIFIED' ? '#BBF7D0' : '#FECACA'}`,
                    }}
                  >
                    KYC: {p.kycStatus}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 16, marginTop: 4, fontSize: '0.8125rem', color: isDark ? '#94A3B8' : '#5F6878' }}>
                  <span>
                    Specialist: <strong>{p.user.firstName} {p.user.lastName}</strong>
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <MapPin size={13} /> {p.city} ({p.serviceAreaRadiusKm} km radius)
                  </span>
                  <span style={{ color: '#F59E0B', fontWeight: 700 }}>
                    ★ {p.rating.toFixed(1)} ({p.reviewCount} reviews)
                  </span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              {p.approvalStatus !== 'APPROVED' && onApprove && (
                <Button variant="primary" size="sm" onClick={() => onApprove(p.id)}>
                  Approve Specialist
                </Button>
              )}
              {onOpenEdit && (
                <Button variant="outline" size="sm" onClick={() => onOpenEdit(p)}>
                  <Edit3 size={13} /> Edit
                </Button>
              )}
              {p.approvalStatus === 'APPROVED' && onOpenBlock && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onOpenBlock(p, 'SUSPEND')}
                  style={{ borderColor: '#FDA4AF', color: '#E11D48' }}
                >
                  Suspend
                </Button>
              )}
            </div>
          </div>

          {/* KPI Summary Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
            {/* Explainable Performance Score */}
            <div
              style={{
                padding: '12px',
                backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
                borderRadius: 8,
              }}
            >
              <span style={{ fontSize: '0.6875rem', color: isDark ? '#94A3B8' : '#64748B', display: 'block' }}>
                PERFORMANCE SCORE
              </span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 2 }}>
                <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#3B82F6' }}>
                  {perf?.score?.score ?? '—'}
                </span>
                <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#94A3B8' }}>/100</span>
                <span
                  style={{
                    fontSize: '0.625rem',
                    fontWeight: 800,
                    padding: '2px 6px',
                    borderRadius: 4,
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    color: '#3B82F6',
                  }}
                >
                  {perf?.score?.statusLabel || 'Active'}
                </span>
              </div>
            </div>

            {/* Active Workload */}
            <div
              style={{
                padding: '12px',
                backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
                borderRadius: 8,
              }}
            >
              <span style={{ fontSize: '0.6875rem', color: isDark ? '#94A3B8' : '#64748B', display: 'block' }}>
                DISPATCH LOAD
              </span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 2 }}>
                <span style={{ fontSize: '1.25rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A' }}>
                  {wl.activeBookingsCount}
                </span>
                <span
                  style={{
                    fontSize: '0.625rem',
                    fontWeight: 800,
                    padding: '2px 6px',
                    borderRadius: 4,
                    backgroundColor: wl.status === 'HEAVY' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                    color: wl.status === 'HEAVY' ? '#EF4444' : '#10B981',
                  }}
                >
                  {wl.status}
                </span>
              </div>
            </div>

            {/* Net Earnings (85%) */}
            <div
              style={{
                padding: '12px',
                backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
                borderRadius: 8,
              }}
            >
              <span style={{ fontSize: '0.6875rem', color: isDark ? '#94A3B8' : '#64748B', display: 'block' }}>
                SPECIALIST PAYOUT (85%)
              </span>
              <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#10B981', display: 'block', marginTop: 2 }}>
                ₹{fin.netSpecialistEarnings.toLocaleString()}
              </span>
            </div>

            {/* Platform Commission (15%) */}
            <div
              style={{
                padding: '12px',
                backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
                borderRadius: 8,
              }}
            >
              <span style={{ fontSize: '0.6875rem', color: isDark ? '#94A3B8' : '#64748B', display: 'block' }}>
                COMMISSION (15%)
              </span>
              <span style={{ fontSize: '1.2rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', display: 'block', marginTop: 2 }}>
                ₹{fin.platformCommission.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Navigation Sub-Tabs */}
          <div
            style={{
              display: 'flex',
              gap: 4,
              borderBottom: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
              paddingBottom: 4,
              overflowX: 'auto',
            }}
          >
            {[
              { key: 'OVERVIEW', label: `Credentials & Services (${data.services.length})`, icon: Layers },
              { key: 'PERFORMANCE', label: 'Quality & Scoring', icon: Award },
              { key: 'BOOKINGS', label: `Jobs & Bookings (${data.recentBookings.length})`, icon: Calendar },
              { key: 'ALERTS', label: `SLA Alerts (${data.alerts.length})`, icon: ShieldAlert },
              { key: 'COMPLAINTS', label: `Complaints (${data.complaints.length})`, icon: Headphones },
              { key: 'REVIEWS', label: `Reviews (${data.reviews.length})`, icon: Star },
              { key: 'AUDIT', label: `Audit Log (${data.auditLogs.length})`, icon: Shield },
            ].map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key as any)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '8px 12px',
                    borderRadius: 6,
                    border: 'none',
                    backgroundColor: isSelected ? (isDark ? '#1E293B' : '#E2E8F0') : 'transparent',
                    color: isSelected ? (isDark ? '#F8FAFC' : '#0F172A') : (isDark ? '#94A3B8' : '#64748B'),
                    fontWeight: isSelected ? 700 : 500,
                    fontSize: '0.8125rem',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <Icon size={14} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Content Area */}
          <div style={{ maxHeight: 380, overflowY: 'auto' }}>
            {activeTab === 'OVERVIEW' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: 10,
                    padding: '14px',
                    backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                    borderRadius: 8,
                    border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
                  }}
                >
                  <div>
                    <span style={{ fontSize: '0.75rem', color: '#94A3B8', display: 'block' }}>Experience</span>
                    <span style={{ fontWeight: 700, color: isDark ? '#F8FAFC' : '#0F172A' }}>
                      {p.experienceYears} Years Field Work
                    </span>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: '#94A3B8', display: 'block' }}>Availability Today</span>
                    <span style={{ fontWeight: 700, color: p.isAvailableToday ? '#10B981' : '#EF4444' }}>
                      {p.isAvailableToday ? 'Available for Bookings' : 'Marked Unavailable'}
                    </span>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: '#94A3B8', display: 'block' }}>Real-time State</span>
                    <span style={{ fontWeight: 700, color: p.isOnline ? '#10B981' : '#94A3B8' }}>
                      {p.isOnline ? 'Online & GPS Active' : 'Offline'}
                    </span>
                  </div>
                </div>

                <h4 style={{ margin: '8px 0 0 0', fontSize: '0.875rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#0F172A' }}>
                  Accredited Service Offerings ({data.services.length})
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
                  {data.services.map((s: any, idx: number) => (
                    <div
                      key={idx}
                      style={{
                        padding: '12px',
                        backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                        border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
                        borderRadius: 8,
                        fontSize: '0.8125rem',
                      }}
                    >
                      <div style={{ fontWeight: 700, color: isDark ? '#F8FAFC' : '#0F172A' }}>
                        {s.serviceId?.name || 'Service Offering'}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B', marginTop: 2 }}>
                        Base: ₹{s.serviceId?.basePrice} • {s.serviceId?.durationMinutes} mins
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'PERFORMANCE' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {perf?.score ? (
                  <>
                    <div
                      style={{
                        padding: '14px',
                        backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                        borderRadius: 8,
                        border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
                      }}
                    >
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94A3B8', marginBottom: 4 }}>
                        SCORE FORMULA
                      </div>
                      <code style={{ fontSize: '0.75rem', color: isDark ? '#F8FAFC' : '#0F172A' }}>
                        {perf.score.formula}
                      </code>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                      <div
                        style={{
                          padding: '12px',
                          backgroundColor: isDark ? '#0F172A' : '#F0FDF4',
                          border: isDark ? '1px solid #1E293B' : '1px solid #DCFCE7',
                          borderRadius: 8,
                        }}
                      >
                        <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#10B981', marginBottom: 6 }}>
                          POSITIVE FACTORS
                        </div>
                        {perf.score.positiveFactors?.map((f: string, idx: number) => (
                          <div key={idx} style={{ fontSize: '0.75rem', color: isDark ? '#F8FAFC' : '#14532D', marginTop: 2 }}>
                            ✓ {f}
                          </div>
                        ))}
                      </div>

                      <div
                        style={{
                          padding: '12px',
                          backgroundColor: isDark ? '#0F172A' : '#FFF1F2',
                          border: isDark ? '1px solid #1E293B' : '1px solid #FFE4E6',
                          borderRadius: 8,
                        }}
                      >
                        <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#E11D48', marginBottom: 6 }}>
                          RISK FACTORS
                        </div>
                        {perf.score.riskFactors?.length === 0 ? (
                          <div style={{ fontSize: '0.75rem', color: '#94A3B8' }}>None detected</div>
                        ) : (
                          perf.score.riskFactors?.map((f: string, idx: number) => (
                            <div key={idx} style={{ fontSize: '0.75rem', color: isDark ? '#F8FAFC' : '#9F1239', marginTop: 2 }}>
                              ⚠ {f}
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  <div style={{ padding: '24px', textAlign: 'center', color: '#94A3B8', fontSize: '0.8125rem' }}>
                    Performance telemetry not calculated yet.
                  </div>
                )}
              </div>
            )}

            {activeTab === 'BOOKINGS' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {data.recentBookings.length === 0 ? (
                  <div style={{ padding: '24px', textAlign: 'center', color: '#94A3B8', fontSize: '0.8125rem' }}>
                    No bookings assigned to this specialist.
                  </div>
                ) : (
                  data.recentBookings.map((b: any) => (
                    <div
                      key={b._id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 14px',
                        backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                        border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
                        borderRadius: 8,
                        fontSize: '0.8125rem',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, color: isDark ? '#F8FAFC' : '#0F172A' }}>
                          #{b.bookingNumber} • {b.serviceId?.name || 'Service'}
                        </div>
                        <div style={{ color: isDark ? '#94A3B8' : '#64748B', fontSize: '0.75rem', marginTop: 2 }}>
                          Client: {b.customerId?.firstName} {b.customerId?.lastName} • {b.scheduledDate} ({b.scheduledTimeSlot})
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', display: 'block' }}>
                          ₹{b.totalAmount}
                        </span>
                        <span
                          style={{
                            fontSize: '0.6875rem',
                            fontWeight: 700,
                            color: b.status === 'COMPLETED' ? '#10B981' : b.status === 'CANCELLED' ? '#EF4444' : '#3B82F6',
                          }}
                        >
                          {b.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'ALERTS' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {data.alerts.length === 0 ? (
                  <div style={{ padding: '24px', textAlign: 'center', color: '#94A3B8', fontSize: '0.8125rem' }}>
                    Zero SLA alerts triggered. Specialist adheres to dispatch milestones.
                  </div>
                ) : (
                  data.alerts.map((a: any) => (
                    <div
                      key={a._id}
                      style={{
                        padding: '10px 14px',
                        backgroundColor: isDark ? '#0F172A' : '#FFF1F2',
                        border: isDark ? '1px solid #1E293B' : '1px solid #FFE4E6',
                        borderRadius: 8,
                        fontSize: '0.8125rem',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontWeight: 700, color: '#E11D48' }}>
                          {a.type} • {a.severity}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B' }}>
                          {new Date(a.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: isDark ? '#F8FAFC' : '#334155', marginTop: 4 }}>
                        {a.message}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'COMPLAINTS' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {data.complaints.length === 0 ? (
                  <div style={{ padding: '24px', textAlign: 'center', color: '#94A3B8', fontSize: '0.8125rem' }}>
                    Zero customer complaints logged.
                  </div>
                ) : (
                  data.complaints.map((t: any) => (
                    <div
                      key={t._id}
                      style={{
                        padding: '10px 14px',
                        backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                        border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
                        borderRadius: 8,
                        fontSize: '0.8125rem',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontWeight: 700, color: isDark ? '#F8FAFC' : '#0F172A' }}>
                          #{t.ticketNumber}: {t.subject}
                        </span>
                        <span style={{ fontSize: '0.6875rem', fontWeight: 800, color: t.status === 'RESOLVED' ? '#10B981' : '#F59E0B' }}>
                          {t.status}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B', marginTop: 4 }}>
                        Category: {t.category} • Client: {t.customerId?.firstName} {t.customerId?.lastName}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'REVIEWS' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {data.reviews.length === 0 ? (
                  <div style={{ padding: '24px', textAlign: 'center', color: '#94A3B8', fontSize: '0.8125rem' }}>
                    No reviews received yet.
                  </div>
                ) : (
                  data.reviews.map((rev: any) => (
                    <div
                      key={rev._id}
                      style={{
                        padding: '10px 14px',
                        backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                        border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
                        borderRadius: 8,
                        fontSize: '0.8125rem',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontWeight: 700, color: isDark ? '#F8FAFC' : '#0F172A' }}>
                          {rev.customerId?.firstName} {rev.customerId?.lastName} ({rev.serviceId?.name || 'Service'})
                        </span>
                        <span style={{ color: '#F59E0B', fontWeight: 800 }}>
                          ★ {rev.rating}/5
                        </span>
                      </div>
                      <p style={{ margin: '4px 0 0 0', color: isDark ? '#CBD5E1' : '#334155' }}>
                        "{rev.comment}"
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'AUDIT' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {data.auditLogs.length === 0 ? (
                  <div style={{ padding: '24px', textAlign: 'center', color: '#94A3B8', fontSize: '0.8125rem' }}>
                    No audit records.
                  </div>
                ) : (
                  data.auditLogs.map((a: any, idx: number) => (
                    <div
                      key={idx}
                      style={{
                        padding: '8px 12px',
                        backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                        borderRadius: 6,
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.75rem',
                      }}
                    >
                      <span style={{ fontWeight: 600, color: isDark ? '#F8FAFC' : '#1E293B' }}>
                        {a.action} ({a.resourceType})
                      </span>
                      <span style={{ color: isDark ? '#64748B' : '#94A3B8' }}>
                        {new Date(a.timestamp).toLocaleString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Footer Action */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 8, borderTop: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0' }}>
            <Button variant="secondary" onClick={onClose}>
              Close Dossier
            </Button>
          </div>
        </div>
      ) : null}
    </Modal>
  );
};

export default Provider360Modal;

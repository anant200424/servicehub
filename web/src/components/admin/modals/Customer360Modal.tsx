import React, { useState, useEffect } from 'react';
import { Modal } from '../../common/Modal';
import { Button } from '../../common/Button';
import { apiRequest } from '../../../services/apiClient';
import {
  User,
  Calendar,
  CreditCard,
  RotateCcw,
  Headphones,
  Star,
  Shield,
  Clock,
  MapPin,
  Mail,
  Phone,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  Activity,
  FileText,
} from 'lucide-react';

interface Customer360ModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string | null;
  isDark?: boolean;
  onToggleStatus?: (userId: string, currentStatus: string) => void;
  onNavigateResource?: (type: string, id: string) => void;
}

export const Customer360Modal: React.FC<Customer360ModalProps> = ({
  isOpen,
  onClose,
  userId,
  isDark = false,
  onToggleStatus,
  onNavigateResource,
}) => {
  const [activeTab, setActiveTab] = useState<
    'OVERVIEW' | 'BOOKINGS' | 'PAYMENTS' | 'REFUNDS' | 'TICKETS' | 'REVIEWS' | 'AUDIT'
  >('OVERVIEW');
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && userId) {
      setIsLoading(true);
      setError(null);
      apiRequest(`/admin/customers/${userId}/360`)
        .then((res) => {
          if (res.success && res.data) {
            setData(res.data);
          } else {
            setError(res.error?.message || 'Unable to load customer 360 dossier.');
          }
        })
        .catch((err) => {
          setError(err?.message || 'Network error fetching customer telemetry.');
        })
        .finally(() => setIsLoading(false));
    } else {
      setData(null);
      setActiveTab('OVERVIEW');
    }
  }, [isOpen, userId]);

  if (!isOpen) return null;

  const c = data?.customer;
  const m = data?.metrics;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Customer 360° Operations Dossier"
    >
      {isLoading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: isDark ? '#94A3B8' : '#64748B' }}>
          <div style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 8 }}>
            Assembling Customer 360° Profile...
          </div>
          <p style={{ margin: 0, fontSize: '0.8125rem' }}>
            Aggregating orders, payments, refunds, support tickets, and audit trails.
          </p>
        </div>
      ) : error ? (
        <div style={{ padding: '24px', textAlign: 'center', color: '#EF4444' }}>
          <AlertTriangle size={32} style={{ margin: '0 auto 8px auto' }} />
          <div style={{ fontWeight: 700 }}>Error loading customer telemetry</div>
          <div style={{ fontSize: '0.8125rem', marginTop: 4 }}>{error}</div>
        </div>
      ) : c ? (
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
                  borderRadius: '50%',
                  backgroundColor: isDark ? 'rgba(233, 30, 99, 0.16)' : '#FFF1F5',
                  color: '#E91E63',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.25rem',
                  fontWeight: 800,
                  border: '1px solid rgba(233, 30, 99, 0.25)',
                }}
              >
                {c.firstName ? c.firstName[0].toUpperCase() : 'C'}
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#172033' }}>
                    {c.firstName} {c.lastName}
                  </h3>
                  <span
                    style={{
                      fontSize: '0.6875rem',
                      fontWeight: 800,
                      padding: '2px 8px',
                      borderRadius: 9999,
                      backgroundColor: c.status === 'ACTIVE' ? '#ECFDF3' : '#FEF2F2',
                      color: c.status === 'ACTIVE' ? '#16A34A' : '#DC2626',
                      border: `1px solid ${c.status === 'ACTIVE' ? '#BBF7D0' : '#FECACA'}`,
                    }}
                  >
                    {c.status}
                  </span>
                  {c.isEmailVerified && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 3,
                        fontSize: '0.6875rem',
                        color: '#16A34A',
                        fontWeight: 700,
                      }}
                    >
                      <CheckCircle2 size={12} /> Verified
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 16, marginTop: 4, fontSize: '0.8125rem', color: isDark ? '#94A3B8' : '#5F6878' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Mail size={13} /> {c.email}
                  </span>
                  {c.phone && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Phone size={13} /> {c.phone}
                    </span>
                  )}
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Clock size={13} /> Joined {m.accountAgeDays} days ago
                  </span>
                </div>
              </div>
            </div>

            {onToggleStatus && (
              <Button
                variant={c.status === 'ACTIVE' ? 'outline' : 'primary'}
                size="sm"
                onClick={() => onToggleStatus(c.id, c.status)}
                style={c.status === 'ACTIVE' ? { borderColor: '#FECACA', color: '#DC2626' } : {}}
              >
                {c.status === 'ACTIVE' ? 'Suspend Account' : 'Reactivate'}
              </Button>
            )}
          </div>

          {/* KPI Summary Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
            <div
              style={{
                padding: '12px',
                backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
                borderRadius: 8,
              }}
            >
              <span style={{ fontSize: '0.6875rem', color: isDark ? '#94A3B8' : '#64748B', display: 'block' }}>
                LIFETIME SPEND
              </span>
              <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#10B981' }}>
                ₹{m.totalSpend.toLocaleString()}
              </span>
            </div>

            <div
              style={{
                padding: '12px',
                backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
                borderRadius: 8,
              }}
            >
              <span style={{ fontSize: '0.6875rem', color: isDark ? '#94A3B8' : '#64748B', display: 'block' }}>
                TOTAL BOOKINGS
              </span>
              <span style={{ fontSize: '1.2rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A' }}>
                {m.totalBookings} <span style={{ fontSize: '0.75rem', color: '#10B981' }}>({m.completedBookings} done)</span>
              </span>
            </div>

            <div
              style={{
                padding: '12px',
                backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
                borderRadius: 8,
              }}
            >
              <span style={{ fontSize: '0.6875rem', color: isDark ? '#94A3B8' : '#64748B', display: 'block' }}>
                CANCELLATION RATE
              </span>
              <span
                style={{
                  fontSize: '1.2rem',
                  fontWeight: 800,
                  color: m.cancellationRate > 20 ? '#EF4444' : isDark ? '#F8FAFC' : '#0F172A',
                }}
              >
                {m.cancellationRate}%
              </span>
            </div>

            <div
              style={{
                padding: '12px',
                backgroundColor: isDark ? '#0F172A' : '#F8FAFC',
                border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
                borderRadius: 8,
              }}
            >
              <span style={{ fontSize: '0.6875rem', color: isDark ? '#94A3B8' : '#64748B', display: 'block' }}>
                AVG RATING GIVEN
              </span>
              <span style={{ fontSize: '1.2rem', fontWeight: 800, color: '#F59E0B' }}>
                ★ {m.averageRatingGiven > 0 ? m.averageRatingGiven.toFixed(1) : '—'}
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
              { key: 'OVERVIEW', label: 'Overview & Addresses', icon: MapPin },
              { key: 'BOOKINGS', label: `Bookings (${data.recentBookings.length})`, icon: Calendar },
              { key: 'PAYMENTS', label: `Payments (${data.payments.length})`, icon: CreditCard },
              { key: 'REFUNDS', label: `Refunds (${data.refunds.length})`, icon: RotateCcw },
              { key: 'TICKETS', label: `Tickets (${data.supportTickets.length})`, icon: Headphones },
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

          {/* Tab Content */}
          <div style={{ maxHeight: 380, overflowY: 'auto' }}>
            {activeTab === 'OVERVIEW' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <h4 style={{ margin: '4px 0 0 0', fontSize: '0.875rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#0F172A' }}>
                  Saved Doorstep Delivery Addresses ({data.addresses.length})
                </h4>
                {data.addresses.length === 0 ? (
                  <div style={{ padding: '16px', textAlign: 'center', color: '#94A3B8', fontSize: '0.8125rem' }}>
                    No addresses configured.
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
                    {data.addresses.map((addr: any, idx: number) => (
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
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                          <span style={{ fontWeight: 700, color: isDark ? '#F8FAFC' : '#0F172A' }}>
                            {addr.street || 'Address'}
                          </span>
                          {addr.isDefault && (
                            <span style={{ fontSize: '0.625rem', fontWeight: 800, color: '#10B981', backgroundColor: 'rgba(16, 185, 129, 0.1)', padding: '2px 6px', borderRadius: 4 }}>
                              DEFAULT
                            </span>
                          )}
                        </div>
                        <div style={{ color: isDark ? '#94A3B8' : '#64748B' }}>
                          {addr.city}, {addr.state} - {addr.postalCode}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'BOOKINGS' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {data.recentBookings.length === 0 ? (
                  <div style={{ padding: '24px', textAlign: 'center', color: '#94A3B8', fontSize: '0.8125rem' }}>
                    No bookings found for this customer.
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
                          {b.scheduledDate} ({b.scheduledTimeSlot}) • Specialist: {b.providerId?.businessName || 'Auto-Dispatch'}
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

            {activeTab === 'PAYMENTS' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {data.payments.length === 0 ? (
                  <div style={{ padding: '24px', textAlign: 'center', color: '#94A3B8', fontSize: '0.8125rem' }}>
                    No payment records.
                  </div>
                ) : (
                  data.payments.map((p: any) => (
                    <div
                      key={p._id}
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
                          Order: {p.orderId}
                        </div>
                        <div style={{ color: isDark ? '#94A3B8' : '#64748B', fontSize: '0.75rem' }}>
                          Gateway: {p.gateway} • {new Date(p.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontWeight: 800, color: '#10B981', display: 'block' }}>
                          ₹{p.amount}
                        </span>
                        <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: p.status === 'PAID' ? '#10B981' : '#F59E0B' }}>
                          {p.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'REFUNDS' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {data.refunds.length === 0 ? (
                  <div style={{ padding: '24px', textAlign: 'center', color: '#94A3B8', fontSize: '0.8125rem' }}>
                    Zero refund requests recorded.
                  </div>
                ) : (
                  data.refunds.map((r: any) => (
                    <div
                      key={r._id}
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
                          Refund #{r.refundNumber} • {r.reason}
                        </span>
                        <span style={{ fontWeight: 800, color: '#E11D48' }}>
                          ₹{r.approvedAmount || r.requestedAmount}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B', marginTop: 4 }}>
                        Status: <strong style={{ color: r.status === 'PROCESSED' ? '#10B981' : '#F59E0B' }}>{r.status}</strong>
                        {r.customerNote && ` • "${r.customerNote}"`}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'TICKETS' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {data.supportTickets.length === 0 ? (
                  <div style={{ padding: '24px', textAlign: 'center', color: '#94A3B8', fontSize: '0.8125rem' }}>
                    Zero support tickets opened.
                  </div>
                ) : (
                  data.supportTickets.map((t: any) => (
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
                        Category: {t.category} • Priority: {t.priority} • Opened {new Date(t.createdAt).toLocaleDateString()}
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
                    No reviews submitted yet.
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
                          {rev.serviceId?.name || 'Service'} ({rev.providerId?.businessName || 'Specialist'})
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
                    No customer audit logs found.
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

export default Customer360Modal;

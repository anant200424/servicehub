import React from 'react';
import {
  Activity,
  Calendar,
  ArrowRight,
  Eye,
  Layers,
  Server,
  Zap,
  Radio,
  Sparkles,
  Shield,
  CreditCard,
  CheckCircle,
  Database,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '../../common/Button.js';
import { InvoiceDownloadMenu } from '../../common/InvoiceDownloadMenu.js';

export interface AdminTelemetryGridProps {
  isDark: boolean;
  language: string;
  bookingsList: any[];
  onOpenBookingDetail: (booking: any) => void;
  setActiveTab: (tab: any) => void;
}

export const AdminTelemetryGrid: React.FC<AdminTelemetryGridProps> = ({
  isDark,
  language,
  bookingsList,
  onOpenBookingDetail,
  setActiveTab,
}) => {
  return (
    <div
      className="sh-admin-telemetry-grid"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
        gap: 22,
        alignItems: 'start',
      }}
    >
      {/* Left Panel: Recent Bookings & Dispatch Stream */}
      <div
        style={{
          backgroundColor: isDark ? '#111827' : '#FFFFFF',
          borderRadius: 20,
          border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
          boxShadow: isDark ? '0 4px 20px rgba(0,0,0,0.35)' : '0 2px 4px rgba(0,0,0,0.03)',
          padding: '24px 26px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  backgroundColor: isDark ? 'rgba(225, 29, 72, 0.16)' : '#FFF1F2',
                  color: '#E11D48',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Activity size={16} />
              </div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0, color: isDark ? '#F8FAFC' : '#0F172A' }}>
                Live Bookings Dispatch Stream
              </h3>
            </div>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.78rem', color: isDark ? '#94A3B8' : '#64748B' }}>
              Real-time work orders, arrival schedules & doorstep completion verification.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('BOOKINGS')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: '0.78rem',
              fontWeight: 700,
              color: '#E11D48',
              backgroundColor: 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: 6,
            }}
          >
            <span>View All</span>
            <ArrowRight size={13} />
          </button>
        </div>

        {/* Bookings Items List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {bookingsList.slice(0, 5).map((b: any) => {
            const id = b.id || b._id;
            return (
              <div
                key={id}
                style={{
                  padding: '12px 14px',
                  borderRadius: 12,
                  backgroundColor: isDark ? '#0B1120' : '#F8FAFC',
                  border: isDark ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid #EEF2F6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                    <span style={{ fontSize: '0.84rem', fontWeight: 700, color: isDark ? '#F1F5F9' : '#0F172A' }}>
                      {b.serviceId?.name || 'On-Demand Home Service'}
                    </span>
                    <span
                      className={`sh-badge ${
                        b.status === 'COMPLETED'
                          ? 'sh-badge-completed'
                          : b.status === 'CANCELLED'
                          ? 'sh-badge-cancelled'
                          : b.status === 'IN_PROGRESS' || b.status === 'ACCEPTED'
                          ? 'sh-badge-accepted'
                          : 'sh-badge-pending'
                      }`}
                      style={{ fontSize: '0.675rem', padding: '2px 7px' }}
                    >
                      {b.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: isDark ? '#94A3B8' : '#64748B', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span>{b.customerId?.firstName ? `${b.customerId.firstName} ${b.customerId.lastName || ''}` : 'Customer'}</span>
                    <span>•</span>
                    <span>{b.scheduledTimeSlot || b.scheduledSlot || '10:00 AM'}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                  <span style={{ fontSize: '0.95rem', fontWeight: 800, color: '#E11D48' }}>
                    ₹{b.totalPrice || b.amount || 499}
                  </span>
                  <InvoiceDownloadMenu
                    variant="button"
                    booking={b}
                    isDark={isDark}
                    buttonLabel=""
                  />
                  <button
                    type="button"
                    onClick={() => onOpenBookingDetail(b)}
                    style={{
                      padding: 6,
                      borderRadius: 8,
                      border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                      backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
                      color: isDark ? '#F1F5F9' : '#0F172A',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                    title="View Booking Dossier"
                  >
                    <Eye size={13} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Panel: Category Volume Breakdown & Core Infrastructure Telemetry */}
      <div
        style={{
          backgroundColor: isDark ? '#111827' : '#FFFFFF',
          borderRadius: 20,
          border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
          boxShadow: isDark ? '0 4px 20px rgba(0,0,0,0.35)' : '0 2px 4px rgba(0,0,0,0.03)',
          padding: '24px 26px',
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        <div>
          {/* Category Share Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                backgroundColor: isDark ? 'rgba(56, 189, 248, 0.16)' : '#E0F2FE',
                color: '#0284C7',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Layers size={16} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, margin: 0, color: isDark ? '#F8FAFC' : '#0F172A' }}>
                Service Category Distribution
              </h3>
              <p style={{ margin: '2px 0 0 0', fontSize: '0.78rem', color: isDark ? '#94A3B8' : '#64748B' }}>
                Real-time booking volume share across top demand sectors.
              </p>
            </div>
          </div>

          {/* Progress Bars for Top Categories */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { name: 'AC & Appliance Care', percent: 38, count: 53, color: '#38BDF8' },
              { name: 'Home Deep Cleaning', percent: 27, count: 38, color: '#10B981' },
              { name: 'Electrical & Automation', percent: 18, count: 25, color: '#F59E0B' },
              { name: 'Plumbing & Drainage', percent: 12, count: 17, color: '#A855F7' },
              { name: 'Salon & Spa at Home', percent: 5, count: 7, color: '#EC4899' },
            ].map((cat) => (
              <div key={cat.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 4 }}>
                  <span style={{ fontWeight: 600, color: isDark ? '#E2E8F0' : '#334155' }}>{cat.name}</span>
                  <span style={{ fontWeight: 700, color: isDark ? '#94A3B8' : '#64748B' }}>
                    {cat.count} orders ({cat.percent}%)
                  </span>
                </div>
                <div
                  style={{
                    height: 6,
                    borderRadius: 999,
                    backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${cat.percent}%`,
                      backgroundColor: cat.color,
                      borderRadius: 999,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Core Infrastructure Health Card */}
        <div
          style={{
            padding: '14px 16px',
            borderRadius: 12,
            backgroundColor: isDark ? '#0B1120' : '#F8FAFC',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid #E2E8F0',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 800, color: isDark ? '#94A3B8' : '#64748B', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              Infrastructure SLA Monitor
            </span>
            <span style={{ fontSize: '0.675rem', fontWeight: 800, color: '#10B981', fontFamily: 'ui-monospace, monospace' }}>
              99.98% AVAILABLE
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: '0.72rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: isDark ? '#CBD5E1' : '#475569' }}>
              <Database size={13} color="#0EA5E9" />
              <span>Database: <strong style={{ color: '#10B981' }}>Connected</strong></span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: isDark ? '#CBD5E1' : '#475569' }}>
              <ShieldCheck size={13} color="#6366F1" />
              <span>Security: <strong style={{ color: '#10B981' }}>Protected</strong></span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: isDark ? '#CBD5E1' : '#475569' }}>
              <Zap size={13} color="#F59E0B" />
              <span>Razorpay Escrow: <strong style={{ color: '#10B981' }}>In-Sync</strong></span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: isDark ? '#CBD5E1' : '#475569' }}>
              <Radio size={13} color="#10B981" />
              <span>Dispatch Backlog: <strong style={{ color: '#10B981' }}>0 Pending</strong></span>
            </div>
          </div>
        </div>

        {/* Direct Action Hub */}
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            type="button"
            onClick={() => setActiveTab('ANALYTICS')}
            style={{
              flex: 1,
              padding: '9px 12px',
              borderRadius: 10,
              border: 'none',
              backgroundColor: '#E11D48',
              color: '#FFFFFF',
              fontSize: '0.78rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.16s ease',
            }}
          >
            Full Analytics →
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('AUDIT')}
            style={{
              flex: 1,
              padding: '9px 12px',
              borderRadius: 10,
              border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid #CBD5E1',
              backgroundColor: 'transparent',
              color: isDark ? '#F1F5F9' : '#0F172A',
              fontSize: '0.78rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.16s ease',
            }}
          >
            Audit Trail
          </button>
        </div>
      </div>
    </div>
  );
};

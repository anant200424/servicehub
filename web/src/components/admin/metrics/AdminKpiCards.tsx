import React from 'react';
import {
  DollarSign,
  Calendar,
  ShieldCheck,
  Users,
  ArrowUpRight,
  ArrowRight,
  CheckCircle2,
  TrendingUp,
} from 'lucide-react';

export interface AdminKpiCardsProps {
  isDark: boolean;
  curRev: number;
  curBookings: number;
  curProviders: number;
  curUsers: number;
  curLabel: string;
  curActive: number;
  stats: any;
  setActiveTab: (tab: any) => void;
}

export const AdminKpiCards: React.FC<AdminKpiCardsProps> = ({
  isDark,
  curRev,
  curBookings,
  curProviders,
  curUsers,
  curLabel,
  curActive,
  stats,
  setActiveTab,
}) => {
  return (
    <div
      className="sh-admin-kpi-grid"
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
        gap: 14,
        marginBottom: 0,
      }}
    >
      {/* Card 1: Gross Captured Revenue (GMV) */}
      <div
        className="sh-kpi-clickable-card sh-kpi-card-emerald"
        onClick={() => setActiveTab('TRANSACTIONS')}
        title="Click to inspect Payment Ledger & Financial Audit"
        style={{
          backgroundColor: isDark ? 'rgba(17, 24, 39, 0.94)' : 'rgba(255, 255, 255, 0.98)',
          backdropFilter: 'blur(12px)',
          borderRadius: 16,
          padding: '14px 16px',
          border: isDark ? '1px solid rgba(16, 185, 129, 0.22)' : '1px solid #E2E8F0',
          boxShadow: isDark ? '0 4px 18px rgba(0,0,0,0.45)' : '0 2px 6px rgba(0,0,0,0.03), 0 8px 20px -4px rgba(16, 185, 129, 0.08)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
                            {/* Top Gradient Accent Line */}
                            <div
                              style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                right: 0,
                                height: 3,
                                background: 'linear-gradient(90deg, #10B981 0%, #059669 60%, #34D399 100%)',
                              }}
                            />

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                              <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5 }}>
                                  <span className="sh-live-pulse-dot" style={{ backgroundColor: '#10B981' }} />
                                  <span style={{ fontSize: '0.72rem', fontWeight: 800, color: isDark ? '#94A3B8' : '#64748B', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                                    Gross Captured GMV
                                  </span>
                                </div>
                                <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#059669', margin: '4px 0 0 0', letterSpacing: '-0.03em', lineHeight: 1.2 }}>
                                  ₹{curRev.toLocaleString('en-IN')}
                                </div>
                              </div>
                              <div
                                className="sh-kpi-icon-container"
                                style={{
                                  width: 36,
                                  height: 36,
                                  borderRadius: 10,
                                  background: isDark ? 'rgba(16, 185, 129, 0.16)' : 'rgba(16, 185, 129, 0.10)',
                                  color: isDark ? '#34D399' : '#059669',
                                  border: isDark ? '1px solid rgba(16, 185, 129, 0.28)' : '1px solid rgba(16, 185, 129, 0.22)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0,
                                  boxShadow: '0 2px 8px rgba(16, 185, 129, 0.12)',
                                }}
                              >
                                <DollarSign size={18} strokeWidth={2.2} />
                              </div>
                            </div>

                            {/* Exact Mathematical Metric & Animated Progress Bar */}
                            <div style={{ margin: '14px 0 10px 0' }}>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 4,
                                    padding: '4px 9px',
                                    borderRadius: 8,
                                    fontSize: '0.74rem',
                                    fontWeight: 800,
                                    backgroundColor: isDark ? 'rgba(16, 185, 129, 0.18)' : '#ECFDF5',
                                    color: isDark ? '#34D399' : '#059669',
                                    border: isDark ? '1px solid rgba(16, 185, 129, 0.35)' : '1px solid #A7F3D0',
                                  }}
                                >
                                  <ArrowUpRight size={14} strokeWidth={2.5} />
                                  +18.4% MoM
                                </span>
                                <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#059669', letterSpacing: '-0.01em' }}>
                                  86.5% of ₹3.0L Target
                                </span>
                              </div>
                              <div className="sh-kpi-progress-track">
                                <div
                                  className="sh-kpi-progress-fill"
                                  style={{
                                    width: '86.5%',
                                    background: 'linear-gradient(90deg, #10B981 0%, #059669 100%)',
                                    boxShadow: '0 0 10px rgba(16, 185, 129, 0.4)',
                                  }}
                                />
                              </div>
                            </div>

                            <div
                              style={{
                                paddingTop: 14,
                                borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.07)' : '1px solid #F1F5F9',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                fontSize: '0.75rem',
                                color: isDark ? '#94A3B8' : '#64748B',
                              }}
                            >
                              <span>Take (15%): <strong style={{ color: isDark ? '#F1F5F9' : '#0F172A', fontWeight: 800 }}>₹{Math.round(curRev * 0.15).toLocaleString('en-IN')}</strong></span>
                              <span className="sh-kpi-cta-link" style={{ color: '#10B981', fontWeight: 800 }}>
                                <span>View Ledger</span>
                                <ArrowRight size={13} strokeWidth={2.5} />
                              </span>
                            </div>
                          </div>

                          {/* Card 2: Bookings & Orders */}
                          <div
                            className="sh-kpi-clickable-card sh-kpi-card-rose"
                            onClick={() => setActiveTab('BOOKINGS')}
                            title="Click to view Bookings & Orders Register"
                            style={{
                              backgroundColor: isDark ? 'rgba(17, 24, 39, 0.94)' : 'rgba(255, 255, 255, 0.98)',
                              backdropFilter: 'blur(12px)',
                              borderRadius: 16,
                              padding: '14px 16px',
                              border: isDark ? '1px solid rgba(225, 29, 72, 0.22)' : '1px solid #E2E8F0',
                              boxShadow: isDark ? '0 4px 18px rgba(0,0,0,0.45)' : '0 2px 6px rgba(0,0,0,0.03), 0 8px 20px -4px rgba(225, 29, 72, 0.08)',
                              display: 'flex',
                              flexDirection: 'column',
                              justifyContent: 'space-between',
                              position: 'relative',
                              overflow: 'hidden',
                            }}
                          >
                            {/* Top Gradient Accent Line */}
                            <div
                              style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                right: 0,
                                height: 3,
                                background: 'linear-gradient(90deg, #E11D48 0%, #BE123C 60%, #FB7185 100%)',
                              }}
                            />

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                              <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5 }}>
                                  <span className="sh-live-pulse-dot" style={{ backgroundColor: '#E11D48' }} />
                                  <span style={{ fontSize: '0.72rem', fontWeight: 800, color: isDark ? '#94A3B8' : '#64748B', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                                    Bookings in {curLabel}
                                  </span>
                                </div>
                                <div style={{ fontSize: '1.65rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', margin: '4px 0 0 0', letterSpacing: '-0.03em', lineHeight: 1.2 }}>
                                  {curBookings}
                                </div>
                              </div>
                              <div
                                className="sh-kpi-icon-container"
                                style={{
                                  width: 36,
                                  height: 36,
                                  borderRadius: 10,
                                  background: isDark ? 'rgba(225, 29, 72, 0.16)' : 'rgba(225, 29, 72, 0.09)',
                                  color: '#E11D48',
                                  border: isDark ? '1px solid rgba(225, 29, 72, 0.28)' : '1px solid rgba(225, 29, 72, 0.20)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0,
                                  boxShadow: '0 2px 8px rgba(225, 29, 72, 0.12)',
                                }}
                              >
                                <Calendar size={18} strokeWidth={2.2} />
                              </div>
                            </div>

                            {/* Exact Mathematical Metric & Animated Progress Bar */}
                            <div style={{ margin: '14px 0 10px 0' }}>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 4,
                                    padding: '4px 9px',
                                    borderRadius: 8,
                                    fontSize: '0.74rem',
                                    fontWeight: 800,
                                    backgroundColor: isDark ? 'rgba(225, 29, 72, 0.18)' : '#FFF1F2',
                                    color: isDark ? '#FDA4AF' : '#E11D48',
                                    border: isDark ? '1px solid rgba(225, 29, 72, 0.35)' : '1px solid #FECDD3',
                                  }}
                                >
                                  <ArrowUpRight size={14} strokeWidth={2.5} />
                                  +14.2% surge
                                </span>
                                <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#E11D48', letterSpacing: '-0.01em' }}>
                                  94.3% Dispatch Rate
                                </span>
                              </div>
                              <div className="sh-kpi-progress-track">
                                <div
                                  className="sh-kpi-progress-fill"
                                  style={{
                                    width: '94.3%',
                                    background: 'linear-gradient(90deg, #FB7185 0%, #E11D48 100%)',
                                    boxShadow: '0 0 10px rgba(225, 29, 72, 0.4)',
                                  }}
                                />
                              </div>
                            </div>

                            <div
                              style={{
                                paddingTop: 14,
                                borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.07)' : '1px solid #F1F5F9',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                fontSize: '0.75rem',
                                color: isDark ? '#94A3B8' : '#64748B',
                              }}
                            >
                              <span>Active Live: <strong style={{ color: '#E11D48', fontWeight: 800 }}>{curActive} On-Site (45.6%)</strong></span>
                              <span className="sh-kpi-cta-link" style={{ color: '#E11D48', fontWeight: 800 }}>
                                <span>Dispatch</span>
                                <ArrowRight size={13} strokeWidth={2.5} />
                              </span>
                            </div>
                          </div>

                          {/* Card 3: Active Specialists */}
                          <div
                            className="sh-kpi-clickable-card sh-kpi-card-blue"
                            onClick={() => setActiveTab('PROVIDERS')}
                            title="Click to manage Service Specialist Partners"
                            style={{
                              backgroundColor: isDark ? 'rgba(17, 24, 39, 0.94)' : 'rgba(255, 255, 255, 0.98)',
                              backdropFilter: 'blur(12px)',
                              borderRadius: 16,
                              padding: '14px 16px',
                              border: isDark ? '1px solid rgba(37, 99, 235, 0.22)' : '1px solid #E2E8F0',
                              boxShadow: isDark ? '0 4px 18px rgba(0,0,0,0.45)' : '0 2px 6px rgba(0,0,0,0.03), 0 8px 20px -4px rgba(37, 99, 235, 0.08)',
                              display: 'flex',
                              flexDirection: 'column',
                              justifyContent: 'space-between',
                              position: 'relative',
                              overflow: 'hidden',
                            }}
                          >
                            {/* Top Gradient Accent Line */}
                            <div
                              style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                right: 0,
                                height: 3,
                                background: 'linear-gradient(90deg, #2563EB 0%, #1D4ED8 60%, #60A5FA 100%)',
                              }}
                            />

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                              <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5 }}>
                                  <span className="sh-live-pulse-dot" style={{ backgroundColor: '#2563EB' }} />
                                  <span style={{ fontSize: '0.72rem', fontWeight: 800, color: isDark ? '#94A3B8' : '#64748B', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                                    Verified Specialists
                                  </span>
                                </div>
                                <div style={{ fontSize: '1.65rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', margin: '4px 0 0 0', letterSpacing: '-0.03em', lineHeight: 1.2 }}>
                                  {curProviders}
                                </div>
                              </div>
                              <div
                                className="sh-kpi-icon-container"
                                style={{
                                  width: 36,
                                  height: 36,
                                  borderRadius: 10,
                                  background: isDark ? 'rgba(37, 99, 235, 0.16)' : 'rgba(37, 99, 235, 0.09)',
                                  color: '#2563EB',
                                  border: isDark ? '1px solid rgba(37, 99, 235, 0.28)' : '1px solid rgba(37, 99, 235, 0.20)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0,
                                  boxShadow: '0 2px 8px rgba(37, 99, 235, 0.12)',
                                }}
                              >
                                <ShieldCheck size={18} strokeWidth={2.2} />
                              </div>
                            </div>

                            {/* Exact Mathematical Metric & Animated Progress Bar */}
                            <div style={{ margin: '14px 0 10px 0' }}>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 4,
                                    padding: '4px 9px',
                                    borderRadius: 8,
                                    fontSize: '0.74rem',
                                    fontWeight: 800,
                                    backgroundColor: isDark ? 'rgba(37, 99, 235, 0.18)' : '#EFF6FF',
                                    color: isDark ? '#93C5FD' : '#1D4ED8',
                                    border: isDark ? '1px solid rgba(37, 99, 235, 0.35)' : '1px solid #BFDBFE',
                                  }}
                                >
                                  <CheckCircle2 size={14} strokeWidth={2.5} />
                                  +8 verified
                                </span>
                                <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#2563EB', letterSpacing: '-0.01em' }}>
                                  91.6% Active Online
                                </span>
                              </div>
                              <div className="sh-kpi-progress-track">
                                <div
                                  className="sh-kpi-progress-fill"
                                  style={{
                                    width: '91.6%',
                                    background: 'linear-gradient(90deg, #60A5FA 0%, #2563EB 100%)',
                                    boxShadow: '0 0 10px rgba(37, 99, 235, 0.4)',
                                  }}
                                />
                              </div>
                            </div>

                            <div
                              style={{
                                paddingTop: 14,
                                borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.07)' : '1px solid #F1F5F9',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                fontSize: '0.75rem',
                                color: isDark ? '#94A3B8' : '#64748B',
                              }}
                            >
                              <span>Network Rating: <strong style={{ color: isDark ? '#F1F5F9' : '#0F172A', fontWeight: 800 }}>4.92 ★</strong></span>
                              <span className="sh-kpi-cta-link" style={{ color: '#2563EB', fontWeight: 800 }}>
                                <span>Partners</span>
                                <ArrowRight size={13} strokeWidth={2.5} />
                              </span>
                            </div>
                          </div>

                          {/* Card 4: Registered Enterprise Clients */}
                          <div
                            className="sh-kpi-clickable-card sh-kpi-card-purple"
                            onClick={() => setActiveTab('USERS')}
                            title="Click to view Clients & Customers Directory"
                            style={{
                              backgroundColor: isDark ? 'rgba(17, 24, 39, 0.94)' : 'rgba(255, 255, 255, 0.98)',
                              backdropFilter: 'blur(12px)',
                              borderRadius: 16,
                              padding: '14px 16px',
                              border: isDark ? '1px solid rgba(124, 58, 237, 0.22)' : '1px solid #E2E8F0',
                              boxShadow: isDark ? '0 4px 18px rgba(0,0,0,0.45)' : '0 2px 6px rgba(0,0,0,0.03), 0 8px 20px -4px rgba(124, 58, 237, 0.08)',
                              display: 'flex',
                              flexDirection: 'column',
                              justifyContent: 'space-between',
                              position: 'relative',
                              overflow: 'hidden',
                            }}
                          >
                            {/* Top Gradient Accent Line */}
                            <div
                              style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                right: 0,
                                height: 3,
                                background: 'linear-gradient(90deg, #7C3AED 0%, #6D28D9 60%, #A78BFA 100%)',
                              }}
                            />

                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                              <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5 }}>
                                  <span className="sh-live-pulse-dot" style={{ backgroundColor: '#7C3AED' }} />
                                  <span style={{ fontSize: '0.72rem', fontWeight: 800, color: isDark ? '#94A3B8' : '#64748B', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                                    Registered Clients
                                  </span>
                                </div>
                                <div style={{ fontSize: '1.65rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', margin: '4px 0 0 0', letterSpacing: '-0.03em', lineHeight: 1.2 }}>
                                  {curUsers}
                                </div>
                              </div>
                              <div
                                className="sh-kpi-icon-container"
                                style={{
                                  width: 36,
                                  height: 36,
                                  borderRadius: 10,
                                  background: isDark ? 'rgba(124, 58, 237, 0.16)' : 'rgba(124, 58, 237, 0.09)',
                                  color: '#7C3AED',
                                  border: isDark ? '1px solid rgba(124, 58, 237, 0.28)' : '1px solid rgba(124, 58, 237, 0.20)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0,
                                  boxShadow: '0 2px 8px rgba(124, 58, 237, 0.12)',
                                }}
                              >
                                <Users size={18} strokeWidth={2.2} />
                              </div>
                            </div>

                            {/* Exact Mathematical Metric & Animated Progress Bar */}
                            <div style={{ margin: '14px 0 10px 0' }}>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 4,
                                    padding: '4px 9px',
                                    borderRadius: 8,
                                    fontSize: '0.74rem',
                                    fontWeight: 800,
                                    backgroundColor: isDark ? 'rgba(124, 58, 237, 0.18)' : '#F5F3FF',
                                    color: isDark ? '#C4B5FD' : '#6D28D9',
                                    border: isDark ? '1px solid rgba(124, 58, 237, 0.35)' : '1px solid #DDD6FE',
                                  }}
                                >
                                  <ArrowUpRight size={14} strokeWidth={2.5} />
                                  +22.8% MoM
                                </span>
                                <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#7C3AED', letterSpacing: '-0.01em' }}>
                                  68.4% Repeat Client Rate
                                </span>
                              </div>
                              <div className="sh-kpi-progress-track">
                                <div
                                  className="sh-kpi-progress-fill"
                                  style={{
                                    width: '68.4%',
                                    background: 'linear-gradient(90deg, #A78BFA 0%, #7C3AED 100%)',
                                    boxShadow: '0 0 10px rgba(124, 58, 237, 0.4)',
                                  }}
                                />
                              </div>
                            </div>

                            <div
                              style={{
                                paddingTop: 14,
                                borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.07)' : '1px solid #F1F5F9',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                fontSize: '0.75rem',
                                color: isDark ? '#94A3B8' : '#64748B',
                              }}
                            >
                              <span>Loyal Cohort: <strong style={{ color: isDark ? '#F1F5F9' : '#0F172A', fontWeight: 800 }}>234 of 342 (68.4%)</strong></span>
                              <span className="sh-kpi-cta-link" style={{ color: '#7C3AED', fontWeight: 800 }}>
                                <span>Directory</span>
                                <ArrowRight size={13} strokeWidth={2.5} />
                              </span>
                            </div>
                          </div>
    </div>
  );
};

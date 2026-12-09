import React from 'react';
import { AlertCircle, ShieldAlert, AlertTriangle, Clock, CheckCircle2, Activity } from 'lucide-react';
import { OperationalAlertSummaryData } from './operationalAlertTypes.js';

interface SummaryCardsProps {
  summary: OperationalAlertSummaryData | null;
  isDark: boolean;
  onFilterSelect?: (filter: { status?: any; severity?: any }) => void;
}

export const OperationalAlertSummaryCards: React.FC<SummaryCardsProps> = ({
  summary,
  isDark,
  onFilterSelect,
}) => {
  const cards = [
    {
      title: 'Open Alerts',
      value: summary?.open ?? 0,
      icon: AlertCircle,
      color: '#E11D48',
      bgLight: '#FFF1F2',
      bgDark: '#2C1217',
      subtext: 'Awaiting operator triage',
      onClick: () => onFilterSelect?.({ status: 'OPEN', severity: 'ALL' }),
    },
    {
      title: 'Critical Breaches',
      value: summary?.critical ?? 0,
      icon: ShieldAlert,
      color: '#DC2626',
      bgLight: '#FEF2F2',
      bgDark: '#2E1010',
      subtext: 'Immediate action required',
      onClick: () => onFilterSelect?.({ severity: 'CRITICAL', status: 'ALL' }),
    },
    {
      title: 'Approaching Breach',
      value: summary?.warning ?? 0,
      icon: AlertTriangle,
      color: '#F59E0B',
      bgLight: '#FFFBEB',
      bgDark: '#2B2109',
      subtext: 'Within warning threshold',
      onClick: () => onFilterSelect?.({ severity: 'WARNING', status: 'ALL' }),
    },
    {
      title: 'In-Flight Handling',
      value: summary?.acknowledged ?? 0,
      icon: Clock,
      color: '#3B82F6',
      bgLight: '#EFF6FF',
      bgDark: '#0D1E3A',
      subtext: 'Acknowledged by operations',
      onClick: () => onFilterSelect?.({ status: 'ACKNOWLEDGED', severity: 'ALL' }),
    },
    {
      title: 'Resolved Today',
      value: summary?.resolvedToday ?? 0,
      icon: CheckCircle2,
      color: '#10B981',
      bgLight: '#ECFDF5',
      bgDark: '#062618',
      subtext: 'Successfully mitigated',
      onClick: () => onFilterSelect?.({ status: 'RESOLVED', severity: 'ALL' }),
    },
  ];

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
        gap: 16,
        width: '100%',
      }}
    >
      {cards.map((c, i) => {
        const Icon = c.icon;
        return (
          <div
            key={i}
            className="sh-admin-card"
            onClick={c.onClick}
            style={{
              backgroundColor: isDark ? '#111827' : '#FFFFFF',
              border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
              borderRadius: 12,
              padding: '18px 20px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              cursor: 'pointer',
              transition: 'transform 0.15s ease, box-shadow 0.15s ease',
              boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.04)';
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color: isDark ? '#94A3B8' : '#64748B',
                }}
              >
                {c.title}
              </span>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  backgroundColor: isDark ? c.bgDark : c.bgLight,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon size={18} color={c.color} />
              </div>
            </div>

            <div style={{ marginTop: 14 }}>
              <div
                style={{
                  fontSize: '1.875rem',
                  fontWeight: 800,
                  color: isDark ? '#F8FAFC' : '#0F172A',
                  lineHeight: 1,
                }}
              >
                {c.value}
              </div>
              <div
                style={{
                  fontSize: '0.75rem',
                  color: isDark ? '#94A3B8' : '#64748B',
                  marginTop: 6,
                }}
              >
                {c.subtext}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

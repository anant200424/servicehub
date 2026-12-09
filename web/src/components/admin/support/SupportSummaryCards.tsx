import React from 'react';
import {
  LifeBuoy,
  AlertTriangle,
  Clock,
  UserCheck,
  CheckCircle2,
  FolderOpen,
  Users,
} from 'lucide-react';
import { SupportSummaryData } from '../../support/supportTypes.js';

interface SummaryCardsProps {
  summary: SupportSummaryData | null;
  isDark: boolean;
  onFilterSelect?: (filter: { status?: any; priority?: any; assignedTo?: any }) => void;
}

export const SupportSummaryCards: React.FC<SummaryCardsProps> = ({
  summary,
  isDark,
  onFilterSelect,
}) => {
  const cards = [
    {
      title: 'Open Tickets',
      value: summary?.open ?? 0,
      icon: FolderOpen,
      color: '#E91E63',
      bgLight: '#FFF1F5',
      bgDark: '#2C1217',
      subtext: 'Awaiting triage or assignment',
      onClick: () => onFilterSelect?.({ status: 'OPEN', priority: 'ALL' }),
    },
    {
      title: 'Urgent Incidents',
      value: summary?.urgent ?? 0,
      icon: AlertTriangle,
      color: '#DC2626',
      bgLight: '#FEF2F2',
      bgDark: '#2E1010',
      subtext: 'High-impact customer escalation',
      onClick: () => onFilterSelect?.({ priority: 'URGENT', status: 'ALL' }),
    },
    {
      title: 'In Progress',
      value: summary?.inProgress ?? 0,
      icon: Clock,
      color: '#2563EB',
      bgLight: '#EFF6FF',
      bgDark: '#0D1E3A',
      subtext: 'Actively handled by operations',
      onClick: () => onFilterSelect?.({ status: 'IN_PROGRESS', priority: 'ALL' }),
    },
    {
      title: 'Unassigned',
      value: summary?.unassigned ?? 0,
      icon: Users,
      color: '#D97706',
      bgLight: '#FFFBEB',
      bgDark: '#2B2109',
      subtext: 'No assigned support operator',
      onClick: () => onFilterSelect?.({ assignedTo: 'UNASSIGNED' }),
    },
    {
      title: 'Waiting on User',
      value: summary?.waiting ?? 0,
      icon: UserCheck,
      color: '#7C3AED',
      bgLight: '#F5F3FF',
      bgDark: '#1E1535',
      subtext: 'Pending client or provider response',
      onClick: () => onFilterSelect?.({ status: 'WAITING_FOR_CUSTOMER' }),
    },
    {
      title: 'Resolved Today',
      value: summary?.resolvedToday ?? 0,
      icon: CheckCircle2,
      color: '#16A34A',
      bgLight: '#ECFDF3',
      bgDark: '#062618',
      subtext: 'Successfully closed tickets',
      onClick: () => onFilterSelect?.({ status: 'RESOLVED', priority: 'ALL' }),
    },
  ];

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
        gap: 14,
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
              border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E9ECF1',
              borderRadius: 12,
              padding: '16px 18px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              cursor: 'pointer',
              transition: 'transform 0.15s ease, box-shadow 0.15s ease',
              boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 14px rgba(15, 23, 42, 0.03)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 1px 2px rgba(15, 23, 42, 0.04)';
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  color: isDark ? '#94A3B8' : '#5F6878',
                }}
              >
                {c.title}
              </span>
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 8,
                  backgroundColor: isDark ? c.bgDark : c.bgLight,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon size={16} color={c.color} />
              </div>
            </div>

            <div style={{ marginTop: 12 }}>
              <div
                style={{
                  fontSize: '1.75rem',
                  fontWeight: 800,
                  color: isDark ? '#F8FAFC' : '#172033',
                  lineHeight: 1,
                }}
              >
                {c.value}
              </div>
              <div
                style={{
                  fontSize: '0.75rem',
                  color: isDark ? '#94A3B8' : '#5F6878',
                  marginTop: 4,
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

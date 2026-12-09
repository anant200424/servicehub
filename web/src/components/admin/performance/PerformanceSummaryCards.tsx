import React from 'react';
import {
  Users,
  Star,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ShieldAlert,
  Percent,
} from 'lucide-react';
import { PerformanceOverviewKPIs } from './performanceTypes.js';

interface PerformanceSummaryCardsProps {
  summary: PerformanceOverviewKPIs | null;
  isDark: boolean;
  language: string;
  onFilterNeedsAttention?: () => void;
}

export const PerformanceSummaryCards: React.FC<PerformanceSummaryCardsProps> = ({
  summary,
  isDark,
  language,
  onFilterNeedsAttention,
}) => {
  const cardBg = isDark ? '#111827' : '#FFFFFF';
  const border = isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0';
  const textPrimary = isDark ? '#F8FAFC' : '#0F172A';
  const textMuted = isDark ? '#94A3B8' : '#64748B';

  const cards = [
    {
      title: language === 'hi' ? 'सक्रिय विशेषज्ञ' : 'Active Providers',
      value: summary ? summary.totalActiveProviders : null,
      formatter: (v: number) => v.toLocaleString(),
      subtext: language === 'hi' ? 'सत्यापित व सक्रिय' : 'Live on platform',
      icon: Users,
      color: '#3B82F6',
      bg: isDark ? 'rgba(59, 130, 246, 0.15)' : '#EFF6FF',
    },
    {
      title: language === 'hi' ? 'औसत रेटिंग' : 'Average Rating',
      value: summary && summary.averageRating > 0 ? summary.averageRating : null,
      formatter: (v: number) => `${v.toFixed(2)} ★`,
      subtext: language === 'hi' ? 'सत्यापित समीक्षाएं' : 'Verified customer reviews',
      icon: Star,
      color: '#F59E0B',
      bg: isDark ? 'rgba(245, 158, 11, 0.15)' : '#FFFBEB',
    },
    {
      title: language === 'hi' ? 'स्वीकृति दर' : 'Acceptance Rate',
      value: summary ? summary.averageAcceptanceRate : null,
      formatter: (v: number) => `${v.toFixed(1)}%`,
      subtext: language === 'hi' ? 'ऑर्डर स्वीकार अनुपात' : 'Order acceptance ratio',
      icon: CheckCircle2,
      color: '#10B981',
      bg: isDark ? 'rgba(16, 185, 129, 0.15)' : '#ECFDF5',
    },
    {
      title: language === 'hi' ? 'समापन दर' : 'Completion Rate',
      value: summary ? summary.averageCompletionRate : null,
      formatter: (v: number) => `${v.toFixed(1)}%`,
      subtext: language === 'hi' ? 'सफल कार्य निष्पादन' : 'Successfully fulfilled',
      icon: Percent,
      color: '#06B6D4',
      bg: isDark ? 'rgba(6, 182, 212, 0.15)' : '#ECFEFF',
    },
    {
      title: language === 'hi' ? 'रद्दीकरण दर' : 'Cancellation Rate',
      value: summary ? summary.averageCancellationRate : null,
      formatter: (v: number) => `${v.toFixed(1)}%`,
      subtext: language === 'hi' ? 'प्रदाता द्वारा रद्द' : 'Provider cancellations',
      icon: AlertTriangle,
      color: '#EF4444',
      bg: isDark ? 'rgba(239, 68, 68, 0.15)' : '#FEF2F2',
    },
    {
      title: language === 'hi' ? 'एसएलए अनुपालन' : 'SLA Compliance',
      value: summary ? summary.averageSlaComplianceRate : null,
      formatter: (v: number) => `${v.toFixed(1)}%`,
      subtext: language === 'hi' ? 'समयबद्ध निष्पादन' : 'Timely dispatch & start',
      icon: Clock,
      color: '#8B5CF6',
      bg: isDark ? 'rgba(139, 92, 246, 0.15)' : '#F5F3FF',
    },
    {
      title: language === 'hi' ? 'समीक्षा आवश्यक' : 'Needs Attention',
      value: summary ? summary.needsAttentionCount : null,
      formatter: (v: number) => `${v}`,
      subtext: language === 'hi' ? 'जोखिम या एसएलए उल्लंघन' : 'Risk or SLA alerts',
      icon: ShieldAlert,
      color: '#E11D48',
      bg: isDark ? 'rgba(225, 29, 72, 0.15)' : '#FFF1F2',
      isActionable: true,
    },
  ];

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: 16,
        marginBottom: 24,
      }}
    >
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className="sh-admin-card"
            onClick={() => {
              if (card.isActionable && onFilterNeedsAttention) {
                onFilterNeedsAttention();
              }
            }}
            style={{
              backgroundColor: cardBg,
              border,
              borderRadius: 12,
              padding: '16px 20px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              cursor: card.isActionable ? 'pointer' : 'default',
              transition: 'transform 0.15s ease, box-shadow 0.15s ease',
              boxShadow: isDark
                ? '0 2px 8px rgba(0,0,0,0.2)'
                : '0 1px 3px rgba(0,0,0,0.04)',
            }}
            onMouseEnter={(e) => {
              if (card.isActionable) {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = isDark
                  ? '0 6px 16px rgba(0,0,0,0.4)'
                  : '0 4px 12px rgba(0,0,0,0.08)';
              }
            }}
            onMouseLeave={(e) => {
              if (card.isActionable) {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = isDark
                  ? '0 2px 8px rgba(0,0,0,0.2)'
                  : '0 1px 3px rgba(0,0,0,0.04)';
              }
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 12,
              }}
            >
              <span
                style={{
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  color: textMuted,
                  letterSpacing: '0.01em',
                }}
              >
                {card.title}
              </span>
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 8,
                  backgroundColor: card.bg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: card.color,
                }}
              >
                <Icon size={18} />
              </div>
            </div>

            <div>
              <div
                style={{
                  fontSize: '1.5rem',
                  fontWeight: 800,
                  color: textPrimary,
                  letterSpacing: '-0.02em',
                }}
              >
                {card.value !== null && card.value !== undefined
                  ? card.formatter(card.value)
                  : (
                    <span
                      style={{
                        fontSize: '0.875rem',
                        fontWeight: 500,
                        color: textMuted,
                      }}
                    >
                      {language === 'hi' ? 'डेटा उपलब्ध नहीं' : 'Not enough data'}
                    </span>
                  )}
              </div>
              <div
                style={{
                  fontSize: '0.75rem',
                  color: card.isActionable && summary && summary.needsAttentionCount > 0 ? '#E11D48' : textMuted,
                  fontWeight: card.isActionable ? 600 : 500,
                  marginTop: 4,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                {card.subtext}
                {card.isActionable && summary && summary.needsAttentionCount > 0 && (
                  <span
                    style={{
                      fontSize: '0.6875rem',
                      padding: '1px 6px',
                      borderRadius: 10,
                      backgroundColor: isDark ? 'rgba(225, 29, 72, 0.2)' : '#FFE4E6',
                      color: '#E11D48',
                    }}
                  >
                    Action
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

import React from 'react';
import {
  AlertTriangle,
  ChevronRight,
  ShieldAlert,
  CheckCircle2,
  MapPin,
} from 'lucide-react';
import { ProviderPerformanceProfile } from './performanceTypes.js';

interface NeedsAttentionSectionProps {
  providers: ProviderPerformanceProfile[];
  onSelectProvider: (provider: ProviderPerformanceProfile) => void;
  isDark: boolean;
  language: string;
}

export const NeedsAttentionSection: React.FC<NeedsAttentionSectionProps> = ({
  providers,
  onSelectProvider,
  isDark,
  language,
}) => {
  const cardBg = isDark ? '#162032' : '#FFFFFF';
  const border = isDark ? '1px solid #1E293B' : '1px solid #E2E8F0';
  const textPrimary = isDark ? '#F8FAFC' : '#0F172A';
  const textMuted = isDark ? '#94A3B8' : '#64748B';

  if (!providers || providers.length === 0) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '16px 20px',
          marginBottom: 24,
          borderRadius: 12,
          backgroundColor: isDark ? 'rgba(16, 185, 129, 0.08)' : '#ECFDF5',
          border: isDark ? '1px solid rgba(16, 185, 129, 0.2)' : '1px solid #A7F3D0',
        }}
      >
        <CheckCircle2 size={20} color="#10B981" />
        <div>
          <h4
            style={{
              margin: 0,
              fontSize: '0.875rem',
              fontWeight: 700,
              color: isDark ? '#34D399' : '#065F46',
            }}
          >
            {language === 'hi'
              ? 'परिचालन स्वास्थ्य सामान्य'
              : 'Operational Health Optimal'}
          </h4>
          <p
            style={{
              margin: '2px 0 0 0',
              fontSize: '0.8125rem',
              color: isDark ? '#94A3B8' : '#047857',
            }}
          >
            {language === 'hi'
              ? 'सभी सक्रिय सेवा विशेषज्ञ स्वीकार्य प्रदर्शन व एसएलए सीमाओं के भीतर हैं।'
              : 'No providers currently exceed critical operational breach thresholds.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        marginBottom: 24,
        padding: '20px',
        borderRadius: 12,
        backgroundColor: isDark ? '#162032' : '#FFFFFF',
        border: isDark ? '1px solid #7F1D1D' : '1px solid #FECDD3',
        boxShadow: isDark
          ? '0 4px 14px rgba(0,0,0,0.3)'
          : '0 1px 3px rgba(0,0,0,0.03)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              backgroundColor: isDark ? 'rgba(225, 29, 72, 0.2)' : '#FFE4E6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#E11D48',
            }}
          >
            <ShieldAlert size={18} />
          </div>
          <div>
            <h3
              style={{
                margin: 0,
                fontSize: '1rem',
                fontWeight: 700,
                color: textPrimary,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              {language === 'hi'
                ? 'परिचालन समीक्षा आवश्यक (ऑपरेशंस ट्राइएज)'
                : 'Operational Review Required (Triage)'}
              <span
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: 12,
                  backgroundColor: isDark ? '#E11D48' : '#BE123C',
                  color: '#FFFFFF',
                }}
              >
                {providers.length}
              </span>
            </h3>
            <p
              style={{
                margin: '2px 0 0 0',
                fontSize: '0.8125rem',
                color: textMuted,
              }}
            >
              {language === 'hi'
                ? 'उच्च रद्दीकरण, एसएलए उल्लंघन, या ग्राहक शिकायतों के आधार पर चिन्हित प्रदाता।'
                : 'Providers flagged by deterministic thresholds (Cancellation ≥15%, Rating <3.8, SLA breaches, or Complaints ≥2).'}
            </p>
          </div>
        </div>
      </div>

      {/* Grid of Attention Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: 12,
        }}
      >
        {providers.map((p) => (
          <div
            key={p.providerId}
            onClick={() => onSelectProvider(p)}
            style={{
              padding: '14px 16px',
              borderRadius: 10,
              backgroundColor: isDark ? '#0F172A' : '#FFF1F2',
              border: isDark ? '1px solid #1E293B' : '1px solid #FFE4E6',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              transition: 'transform 0.15s ease, border-color 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#E11D48';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = isDark ? '#1E293B' : '#FFE4E6';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 8,
                }}
              >
                <div>
                  <span
                    style={{
                      fontSize: '0.875rem',
                      fontWeight: 700,
                      color: textPrimary,
                    }}
                  >
                    {p.name}
                  </span>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: '0.75rem',
                      color: textMuted,
                      marginTop: 2,
                    }}
                  >
                    <MapPin size={12} />
                    <span>{p.city || 'Location N/A'}</span>
                    <span>•</span>
                    <span>{p.totalCompleted} jobs completed</span>
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-end',
                  }}
                >
                  <span
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 800,
                      color: '#E11D48',
                    }}
                  >
                    Score: {p.performanceScore}/100
                  </span>
                  <span
                    style={{
                      fontSize: '0.6875rem',
                      color: textMuted,
                    }}
                  >
                    {p.scoreStatus}
                  </span>
                </div>
              </div>

              {/* Attention Badges */}
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 6,
                  marginTop: 8,
                }}
              >
                {p.attentionReasons.map((reason, rIdx) => (
                  <span
                    key={rIdx}
                    style={{
                      fontSize: '0.6875rem',
                      fontWeight: 600,
                      padding: '2px 8px',
                      borderRadius: 6,
                      backgroundColor: isDark ? 'rgba(225, 29, 72, 0.2)' : '#FECDD3',
                      color: isDark ? '#FDA4AF' : '#9F1239',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <AlertTriangle size={11} />
                    {reason}
                  </span>
                ))}
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                marginTop: 12,
                gap: 4,
                fontSize: '0.75rem',
                fontWeight: 600,
                color: isDark ? '#38BDF8' : '#0284C7',
              }}
            >
              <span>{language === 'hi' ? 'विवरण देखें' : 'Inspect Details'}</span>
              <ChevronRight size={14} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

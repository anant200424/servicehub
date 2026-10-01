import React, { useState } from 'react';
import { TrendingUp, Calendar } from 'lucide-react';
import { CustomerSpendVelocityAreaChart } from './CustomerSpendVelocityAreaChart';
import { CustomerSpendCategoryDonut } from './CustomerSpendCategoryDonut';

export interface CustomerSpendVelocityConsoleProps {
  isDark: boolean;
  language: string;
  setActiveNav: (nav: any) => void;
}

export const CustomerSpendVelocityConsole: React.FC<CustomerSpendVelocityConsoleProps> = ({
  isDark,
  language,
  setActiveNav,
}) => {
  const [chartMetric, setChartMetric] = useState<'spend' | 'visits'>('spend');
  const [customerSelectedMonth, setCustomerSelectedMonth] = useState<number>(5);
  const [customerHoveredMonth, setCustomerHoveredMonth] = useState<number | null>(null);

  // Enterprise Interactive Donut Chart State (null by default so tooltip ONLY opens on hover)
  const [activeCategoryIndex, setActiveCategoryIndex] = useState<number | null>(null);

  const spendPoints = [
    { month: 'April 2026', spend: '₹1,299', jobs: 2, cat: 'Salon & Spa Care' },
    { month: 'May 2026', spend: '₹2,450', jobs: 3, cat: 'Master AC Service' },
    { month: 'June 2026', spend: '₹1,850', jobs: 2, cat: 'Deep Home Sanitization' },
    { month: 'July 2026', spend: '₹3,100', jobs: 4, cat: 'Deep Home Sanitization' },
    { month: 'August 2026', spend: '₹2,199', jobs: 3, cat: 'Electrical Safety Audit' },
    { month: 'September 2026', spend: '₹3,450', jobs: 4, cat: 'Deep Home Sanitization' },
  ];
  const sel = spendPoints[customerSelectedMonth] || spendPoints[5];

  return (
    <div
      className="sh-spend-console-card"
      style={{
        backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
        borderRadius: 16,
        border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
        padding: '14px 18px',
        boxShadow: isDark
          ? '0 8px 24px -8px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.04)'
          : '0 4px 16px -4px rgba(15, 23, 42, 0.04), 0 1px 3px rgba(15, 23, 42, 0.02)',
        transition: 'all 0.2s ease',
      }}
    >
      {/* Header bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 10,
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              backgroundColor: isDark ? 'rgba(225, 29, 72, 0.15)' : 'rgba(225, 29, 72, 0.08)',
              color: '#E11D48',
              border: isDark ? '1px solid rgba(225, 29, 72, 0.3)' : '1px solid rgba(225, 29, 72, 0.18)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: '0 2px 6px rgba(225, 29, 72, 0.12)',
            }}
          >
            <TrendingUp size={18} strokeWidth={2.4} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: isDark ? '#F8FAFC' : '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
                {language === 'hi' ? 'सेवा व्यय एवं रुझान विश्लेषण' : 'Service Spend Velocity & Insights'}
              </h3>
              <span
                style={{
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  padding: '2px 7px',
                  borderRadius: 9999,
                  backgroundColor: isDark ? 'rgba(16, 185, 129, 0.15)' : '#ECFDF5',
                  color: '#10B981',
                  border: isDark ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid #A7F3D0',
                }}
              >
                Live Sync
              </span>
            </div>
            <p style={{ fontSize: '0.74rem', color: isDark ? '#94A3B8' : '#64748B', margin: '2px 0 0 0' }}>
              {language === 'hi' ? '6 महीनों का व्यय रुझान और श्रेणी अनुसार विश्लेषण' : '6-month expenditure trajectory & category breakdown from verified invoices'}
            </p>
          </div>
        </div>

        {/* Header Metrics & Toggle Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {/* Metric Toggle Tabs */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: 2,
              borderRadius: 8,
              backgroundColor: isDark ? '#1E293B' : '#F1F5F9',
              border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
            }}
          >
            <button
              type="button"
              onClick={() => setChartMetric('spend')}
              style={{
                border: 'none',
                background: chartMetric === 'spend' ? (isDark ? '#0F172A' : '#FFFFFF') : 'transparent',
                color: chartMetric === 'spend' ? '#E11D48' : (isDark ? '#94A3B8' : '#64748B'),
                fontWeight: chartMetric === 'spend' ? 700 : 500,
                fontSize: '0.72rem',
                padding: '4px 10px',
                borderRadius: 6,
                cursor: 'pointer',
                boxShadow: chartMetric === 'spend' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                transition: 'all 0.15s ease',
              }}
            >
              Spend (₹)
            </button>
            <button
              type="button"
              onClick={() => setChartMetric('visits')}
              style={{
                border: 'none',
                background: chartMetric === 'visits' ? (isDark ? '#0F172A' : '#FFFFFF') : 'transparent',
                color: chartMetric === 'visits' ? '#E11D48' : (isDark ? '#94A3B8' : '#64748B'),
                fontWeight: chartMetric === 'visits' ? 700 : 500,
                fontSize: '0.72rem',
                padding: '4px 10px',
                borderRadius: 6,
                cursor: 'pointer',
                boxShadow: chartMetric === 'visits' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                transition: 'all 0.15s ease',
              }}
            >
              Visits
            </button>
          </div>

          <div
            style={{
              padding: '4px 10px',
              borderRadius: 9999,
              backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
              border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
              fontSize: '0.72rem',
              fontWeight: 600,
              color: isDark ? '#E2E8F0' : '#334155',
              display: 'flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <span style={{ color: isDark ? '#94A3B8' : '#64748B' }}>Avg:</span>
            <strong>₹2,391/mo</strong>
          </div>

          <div
            style={{
              padding: '4px 10px',
              borderRadius: 9999,
              backgroundColor: isDark ? 'rgba(225, 29, 72, 0.12)' : '#FFF1F2',
              border: isDark ? '1px solid rgba(225, 29, 72, 0.28)' : '1px solid #FECDD3',
              fontSize: '0.72rem',
              fontWeight: 700,
              color: '#E11D48',
            }}
          >
            Total: ₹14,348
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.08fr 1fr',
          gap: 22,
          alignItems: 'stretch',
        }}
        className="sh-dashboard-chart-grid"
      >
        {/* Left Column: Enterprise SVG Spline Area Chart */}
        <CustomerSpendVelocityAreaChart
          chartMetric={chartMetric}
          customerSelectedMonth={customerSelectedMonth}
          customerHoveredMonth={customerHoveredMonth}
          setCustomerSelectedMonth={setCustomerSelectedMonth}
          setCustomerHoveredMonth={setCustomerHoveredMonth}
          isDark={isDark}
        />

        {/* Right Column: Enterprise Donut Chart & Category Breakdown */}
        <CustomerSpendCategoryDonut
          isDark={isDark}
          language={language}
          activeCategoryIndex={activeCategoryIndex}
          setActiveCategoryIndex={setActiveCategoryIndex}
        />
      </div>

      {/* Selected Month Interactive Detail Banner */}
      <div
        style={{
          marginTop: 10,
          padding: '8px 14px',
          borderRadius: 10,
          backgroundColor: isDark ? '#0B1120' : '#F8FAFC',
          border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: '0.74rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A' }}>
            📅 {sel.month} Summary:
          </span>
          <span style={{ fontSize: '0.74rem', color: isDark ? '#94A3B8' : '#64748B' }}>
            <strong style={{ color: '#E11D48' }}>{sel.spend}</strong> across <strong style={{ color: isDark ? '#F8FAFC' : '#0F172A' }}>{sel.jobs} doorstep visits</strong> (Primary: <em>{sel.cat}</em>)
          </span>
        </div>
        <button
          type="button"
          onClick={() => setActiveNav('bookings')}
          style={{
            padding: '5px 12px',
            borderRadius: 7,
            backgroundColor: isDark ? 'rgba(225, 29, 72, 0.15)' : '#FFF1F2',
            color: '#E11D48',
            border: isDark ? '1px solid rgba(225, 29, 72, 0.3)' : '1px solid #FECDD3',
            fontSize: '0.72rem',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            transition: 'all 0.15s ease',
          }}
        >
          <Calendar size={12} strokeWidth={2.2} />
          <span>View Invoices &amp; Bookings</span>
        </button>
      </div>
    </div>
  );
};


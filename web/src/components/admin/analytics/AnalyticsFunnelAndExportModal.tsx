import React from 'react';
import { EnterpriseExportModal } from '../EnterpriseExportModal';
import { AnalyticsCategoryItem, AnalyticsFunnelStep } from './types';

export interface AnalyticsFunnelAndExportModalProps {
  isDark: boolean;
  funnelSteps: AnalyticsFunnelStep[];
  isExportModalOpen: boolean;
  setIsExportModalOpen: (open: boolean) => void;
  categories: AnalyticsCategoryItem[];
  totalGMV: number;
  totalBookingsCount: number;
  totalActiveClients: number;
  totalActiveVendors: number;
}

export const AnalyticsFunnelAndExportModal: React.FC<AnalyticsFunnelAndExportModalProps> = ({
  isDark,
  funnelSteps,
  isExportModalOpen,
  setIsExportModalOpen,
  categories,
  totalGMV,
  totalBookingsCount,
  totalActiveClients,
  totalActiveVendors,
}) => {
  return (
    <>
      {/* 7. Platform Conversion Funnel */}
      <div
        style={{
          backgroundColor: isDark ? '#162032' : '#FFFFFF',
          borderRadius: 14,
          padding: '24px',
          border: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
          boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.35)' : '0 1px 3px rgba(15, 23, 42, 0.04)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', margin: 0 }}>
              End-to-End Customer Conversion Pipeline
            </h3>
            <p style={{ fontSize: '0.8125rem', color: isDark ? '#94A3B8' : '#64748B', margin: '4px 0 0 0' }}>
              Funnel efficiency from discovery to secured payment and invoice release.
            </p>
          </div>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#10B981' }}>
            38.0% Net Conversion
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 16,
          }}
        >
          {funnelSteps.map((step, idx) => (
            <div
              key={step.label}
              style={{
                backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
                borderRadius: 12,
                padding: '16px 18px',
                border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                position: 'relative',
              }}
            >
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: isDark ? '#64748B' : '#94A3B8', textTransform: 'uppercase', marginBottom: 4 }}>
                Stage 0{idx + 1}
              </div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A', marginBottom: 2 }}>
                {step.count}
              </div>
              <div style={{ fontSize: '0.8125rem', color: isDark ? '#CBD5E1' : '#475569', fontWeight: 500, marginBottom: 8 }}>
                {step.label}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    color: step.color,
                    backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                    padding: '2px 6px',
                    borderRadius: 4,
                    border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                  }}
                >
                  {step.rate}
                </span>
                <span style={{ fontSize: '0.7rem', color: isDark ? '#64748B' : '#94A3B8' }}>retention</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Enterprise Analytics Intelligence Export Modal */}
      <EnterpriseExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        title="Executive Revenue Intelligence & Platform Dossier"
        datasetName="ServiceHub_Executive_Intelligence_2026"
        data={categories.map((c) => ({
          category: c.name,
          amount: `₹${c.amount.toLocaleString('en-IN')}`,
          orders: `${c.orders} Fulfilled`,
          share: `${c.percentage}% GMV`,
        }))}
        columns={[
          { header: 'Service Category', key: 'category' },
          { header: 'Gross Captured GMV', key: 'amount' },
          { header: 'Volume Fulfilled', key: 'orders' },
          { header: 'Portfolio Share', key: 'share' },
        ]}
        summaryStats={[
          { label: 'Total Platform GMV', value: `₹${totalGMV.toLocaleString('en-IN')}` },
          { label: 'Total Orders Fulfilled', value: `${totalBookingsCount.toLocaleString('en-IN')} Bookings` },
          { label: 'Active Client Base', value: `${totalActiveClients.toLocaleString('en-IN')} Clients` },
          { label: 'Verified Partners', value: `${totalActiveVendors.toLocaleString('en-IN')} Specialists` },
        ]}
      />
    </>
  );
};

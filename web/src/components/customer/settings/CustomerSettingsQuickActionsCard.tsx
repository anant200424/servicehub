import React, { useState } from 'react';
import {
  Download,
  FileText,
  Trash2,
  RotateCcw,
  CheckCircle2,
  HardDrive,
  Cloud,
} from 'lucide-react';

export interface CustomerSettingsQuickActionsCardProps {
  language: 'en' | 'hi';
  isDark: boolean;
  textPrimary: string;
  textSecondary: string;
  cardBg: string;
  subtleBg: string;
  borderColor: string;
  onExportData: () => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const CustomerSettingsQuickActionsCard: React.FC<CustomerSettingsQuickActionsCardProps> = ({
  language,
  isDark,
  textPrimary,
  textSecondary,
  cardBg,
  subtleBg,
  borderColor,
  onExportData,
  showToast,
}) => {
  const [isExportingTax, setIsExportingTax] = useState(false);
  const [isClearingCache, setIsClearingCache] = useState(false);

  const handleDownloadTaxLedger = () => {
    setIsExportingTax(true);
    setTimeout(() => {
      setIsExportingTax(false);
      const csv =
        'Invoice_Number,Date,Service_Description,Specialist,Base_Amount,CGST_9pct,SGST_9pct,Total_INR,GSTIN,ITC_Eligible\n' +
        'INV-2026-9041,2026-09-30,"AC Jet Pump Deep Cleaning","Rajesh Kumar",699.00,62.91,62.91,824.82,"29AABCU9603R1ZM",YES\n' +
        'INV-2026-8941,2026-09-24,"Whole House Deep Cleaning","CleanPro Enterprise",3499.00,314.91,314.91,4128.82,"29AABCU9603R1ZM",YES\n' +
        'INV-2026-8812,2026-09-12,"Switchboard & Circuit Rewiring","Amit Sharma",599.00,53.91,53.91,706.82,"29AABCU9603R1ZM",YES\n';
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `servicehub-gst-tax-ledger-FY25-26.csv`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Annual B2B GST tax invoice ledger downloaded successfully!', 'success');
    }, 800);
  };

  const handleClearCache = () => {
    setIsClearingCache(true);
    setTimeout(() => {
      setIsClearingCache(false);
      showToast('Client-side cache and offline service catalog refreshed!', 'success');
    }, 600);
  };

  const handleResetDefaults = () => {
    showToast('Preferences restored to standard enterprise defaults.', 'info');
  };

  return (
    <div
      style={{
        backgroundColor: cardBg,
        borderRadius: 20,
        border: `1px solid ${borderColor}`,
        padding: '24px',
        boxShadow: isDark ? '0 4px 20px rgba(0,0,0,0.25)' : '0 2px 12px rgba(0,0,0,0.02)',
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              backgroundColor: isDark ? 'rgba(59,130,246,0.18)' : '#EFF6FF',
              color: '#3B82F6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <HardDrive size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: textPrimary, margin: 0 }}>
              {language === 'hi' ? 'डेटा प्रबंधन एवं त्वरित टूल्स' : 'Data Management & Quick Tools'}
            </h3>
            <span style={{ fontSize: '0.74rem', color: textSecondary }}>
              Encrypted account exports & local storage controls
            </span>
          </div>
        </div>

        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: '3px 8px',
            borderRadius: 6,
            backgroundColor: isDark ? 'rgba(16,185,129,0.15)' : '#ECFDF5',
            color: '#10B981',
            fontSize: '0.6875rem',
            fontWeight: 800,
          }}
        >
          <Cloud size={11} /> SYNCED
        </span>
      </div>

      {/* Action Buttons Grid */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {/* Export JSON Profile */}
        <button
          type="button"
          onClick={onExportData}
          style={{
            padding: '12px 14px',
            borderRadius: 12,
            border: `1px solid ${borderColor}`,
            backgroundColor: subtleBg,
            color: textPrimary,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#3B82F6')}
          onMouseLeave={(e) => (e.currentTarget.style.borderColor = borderColor)}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Download size={16} color="#3B82F6" />
            <div style={{ textAlign: 'left' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, display: 'block' }}>
                {language === 'hi' ? 'संपूर्ण खाता प्रोफाइल निर्यात (JSON)' : 'Export Full Account Archive (.JSON)'}
              </span>
              <span style={{ fontSize: '0.7rem', color: textSecondary }}>
                Contains addresses, alert matrix, and billing profile
              </span>
            </div>
          </div>
          <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#3B82F6' }}>
            Download
          </span>
        </button>

        {/* Download Tax Ledger CSV */}
        <button
          type="button"
          onClick={handleDownloadTaxLedger}
          disabled={isExportingTax}
          style={{
            padding: '12px 14px',
            borderRadius: 12,
            border: `1px solid ${borderColor}`,
            backgroundColor: subtleBg,
            color: textPrimary,
            cursor: isExportingTax ? 'wait' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#10B981')}
          onMouseLeave={(e) => (e.currentTarget.style.borderColor = borderColor)}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <FileText size={16} color="#10B981" />
            <div style={{ textAlign: 'left' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, display: 'block' }}>
                {language === 'hi' ? 'वार्षिक जीएसटी टैक्स लेजर (.CSV)' : 'Download GST Tax Ledger (FY 2025-26)'}
              </span>
              <span style={{ fontSize: '0.7rem', color: textSecondary }}>
                Reconciliation spreadsheet for CA & ITC claims
              </span>
            </div>
          </div>
          <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#10B981' }}>
            {isExportingTax ? 'Generating...' : 'Export CSV'}
          </span>
        </button>

        {/* Refresh Local Cache */}
        <button
          type="button"
          onClick={handleClearCache}
          disabled={isClearingCache}
          style={{
            padding: '12px 14px',
            borderRadius: 12,
            border: `1px solid ${borderColor}`,
            backgroundColor: subtleBg,
            color: textPrimary,
            cursor: isClearingCache ? 'wait' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#F59E0B')}
          onMouseLeave={(e) => (e.currentTarget.style.borderColor = borderColor)}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <RotateCcw size={16} color="#F59E0B" />
            <div style={{ textAlign: 'left' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, display: 'block' }}>
                {language === 'hi' ? 'लोकल कैशे व ऑफलाइन डेटा रिफ्रेश करें' : 'Purge Local App Cache'}
              </span>
              <span style={{ fontSize: '0.7rem', color: textSecondary }}>
                Re-sync offline service catalog and static assets
              </span>
            </div>
          </div>
          <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#F59E0B' }}>
            {isClearingCache ? 'Clearing...' : 'Clear'}
          </span>
        </button>

        {/* Reset Defaults */}
        <button
          type="button"
          onClick={handleResetDefaults}
          style={{
            padding: '12px 14px',
            borderRadius: 12,
            border: `1px solid ${borderColor}`,
            backgroundColor: subtleBg,
            color: textPrimary,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#E11D48')}
          onMouseLeave={(e) => (e.currentTarget.style.borderColor = borderColor)}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Trash2 size={16} color="#E11D48" />
            <div style={{ textAlign: 'left' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 700, display: 'block' }}>
                {language === 'hi' ? 'डिफ़ॉल्ट सेटिंग्स पुनर्स्थापित करें' : 'Reset Preferences to Standard'}
              </span>
              <span style={{ fontSize: '0.7rem', color: textSecondary }}>
                Revert alert matrix and localization to recommended
              </span>
            </div>
          </div>
          <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#E11D48' }}>
            Reset
          </span>
        </button>
      </div>
    </div>
  );
};

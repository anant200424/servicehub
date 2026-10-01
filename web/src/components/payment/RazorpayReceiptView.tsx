import React from 'react';
import { CheckCircle2, ShieldCheck, Download, X } from 'lucide-react';
import { RazorpayReceiptData } from './types.js';

interface RazorpayReceiptViewProps {
  receiptDetails: RazorpayReceiptData;
  language: string;
  onDownloadReceipt: () => void;
  onClose: () => void;
}

export const RazorpayReceiptView: React.FC<RazorpayReceiptViewProps> = ({
  receiptDetails,
  language,
  onDownloadReceipt,
  onClose,
}) => {
  return (
    <div style={{ padding: '32px 36px', display: 'flex', flexDirection: 'column' }}>
      {/* Success Celebration Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: '50%',
              backgroundColor: '#DCFCE7',
              color: '#15803D',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 0 6px #F0FDF4',
            }}
          >
            <CheckCircle2 size={32} />
          </div>
          <div>
            <span
              style={{
                fontSize: '0.6875rem',
                textTransform: 'uppercase',
                fontWeight: 800,
                letterSpacing: '0.05em',
                color: '#15803D',
                backgroundColor: '#DCFCE7',
                padding: '2px 8px',
                borderRadius: 99,
              }}
            >
              Payment Authorized & Escrowed
            </span>
            <h2 style={{ margin: '4px 0 0 0', fontSize: '1.4rem', fontWeight: 800, color: '#0F172A', letterSpacing: '-0.02em' }}>
              {language === 'hi' ? 'Payment सफलतापूर्वक प्राप्त हुआ!' : 'Payment Successfully Captured!'}
            </h2>
          </div>
        </div>

        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: '#64748B',
            padding: 6,
          }}
        >
          <X size={20} />
        </button>
      </div>

      {/* Structured Receipt Card */}
      <div
        style={{
          backgroundColor: '#F8FAFC',
          borderRadius: 14,
          border: '1px solid #E2E8F0',
          padding: '20px 22px',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        {/* Receipt Header Data */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #E2E8F0', paddingBottom: 12 }}>
          <div>
            <div style={{ fontSize: '0.6875rem', color: '#64748B', textTransform: 'uppercase', fontWeight: 700 }}>
              Receipt Reference
            </div>
            <div style={{ fontSize: '0.875rem', fontWeight: 800, color: '#0F172A', fontFamily: 'monospace' }}>
              {receiptDetails.receiptNumber}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.6875rem', color: '#64748B', textTransform: 'uppercase', fontWeight: 700 }}>
              Razorpay Payment ID
            </div>
            <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0284C7', fontFamily: 'monospace' }}>
              {receiptDetails.paymentId}
            </div>
          </div>
        </div>

        {/* Service & OTP Highlight */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 12, padding: '4px 0' }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#64748B' }}>Service Booked</div>
            <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: '#0F172A' }}>
              {receiptDetails.serviceName}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#64748B', marginTop: 2 }}>
              Specialist: <strong style={{ color: '#334155' }}>{receiptDetails.providerName}</strong>
            </div>
          </div>

          {/* 4-Digit Completion OTP Pill */}
          <div
            style={{
              backgroundColor: '#FEF3C7',
              border: '1.5px dashed #F59E0B',
              borderRadius: 10,
              padding: '8px 12px',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '0.6875rem', fontWeight: 800, color: '#92400E', textTransform: 'uppercase' }}>
              Doorstep OTP
            </div>
            <div style={{ fontSize: '1.375rem', fontWeight: 900, color: '#78350F', letterSpacing: 4 }}>
              {receiptDetails.completionOtp}
            </div>
          </div>
        </div>

        {/* Ledger Breakdown */}
        <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: 10, display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.8125rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748B' }}>
            <span>Base Service Charge</span>
            <span>₹{receiptDetails.rawBase.toLocaleString('en-IN')}.00</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748B' }}>
            <span>Platform Safety & Convenience Fee</span>
            <span>₹{receiptDetails.platformFee.toLocaleString('en-IN')}.00</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748B' }}>
            <span>Standard GST (18%)</span>
            <span>₹{receiptDetails.gst.toLocaleString('en-IN')}.00</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #E2E8F0', paddingTop: 8, fontWeight: 800, fontSize: '1rem', color: '#0F172A' }}>
            <span>Total Captured</span>
            <span style={{ color: '#10B981' }}>₹{receiptDetails.amount.toLocaleString('en-IN')}.00</span>
          </div>
        </div>
      </div>

      {/* Escrow Badge Notice */}
      <div
        style={{
          marginTop: 14,
          padding: '10px 14px',
          borderRadius: 8,
          backgroundColor: '#EFF6FF',
          border: '1px solid #BFDBFE',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          fontSize: '0.75rem',
          color: '#1E40AF',
        }}
      >
        <ShieldCheck size={16} color="#2563EB" />
        <span>
          <strong>{language === 'hi' ? '₹10,000 Guarantee सुरक्षित' : '₹10,000 Guarantee Active'}</strong>: {language === 'hi' ? 'Professional को Payment तभी मिलता है जब आप अपना 4 अंकों का OTP साझा करते हैं।' : 'Specialist receives payment only after you provide your 4-digit OTP.'}
        </span>
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 20 }}>
        <button
          onClick={onDownloadReceipt}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            padding: '12px 18px',
            borderRadius: 10,
            border: '1.5px solid #CBD5E1',
            backgroundColor: '#FFFFFF',
            color: '#0F172A',
            fontWeight: 700,
            fontSize: '0.875rem',
            cursor: 'pointer',
          }}
        >
          <Download size={16} /> {language === 'hi' ? 'रसीद Download करें' : 'Download Official Receipt'}
        </button>

        <button
          onClick={onClose}
          style={{
            flex: 1,
            padding: '12px 18px',
            borderRadius: 10,
            border: 'none',
            backgroundColor: '#0B66E4',
            color: '#FFFFFF',
            fontWeight: 700,
            fontSize: '0.875rem',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(11, 102, 228, 0.3)',
          }}
        >
          {language === 'hi' ? 'मेरी Bookings पर जाएं' : 'Done / View Bookings'}
        </button>
      </div>
    </div>
  );
};

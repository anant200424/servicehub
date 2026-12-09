import React from 'react';
import { ShieldCheck, ChevronRight, Lock } from 'lucide-react';
import { RazorpayCheckoutBooking } from './types.js';

interface RazorpayBrandSidebarProps {
  language: string;
  finalAmount: number;
  customerPhone: string;
  booking: RazorpayCheckoutBooking | null;
}

export const RazorpayBrandSidebar: React.FC<RazorpayBrandSidebarProps> = ({
  language,
  finalAmount,
  customerPhone,
  booking,
}) => {
  return (
    <div
      style={{
        width: 320,
        backgroundColor: '#0B66E4',
        backgroundImage: 'linear-gradient(145deg, #0B66E4 0%, #0052CC 60%, #093370 100%)',
        color: '#FFFFFF',
        padding: '28px 24px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
        flexShrink: 0,
      }}
    >
      {/* Top Branding */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 900,
              fontSize: 18,
            }}
          >
            ⚡
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.02em', color: '#FFFFFF' }}>
              ServiceHub
            </h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  fontSize: '0.6875rem',
                  fontWeight: 700,
                  backgroundColor: 'rgba(16, 185, 129, 0.22)',
                  color: '#A7F3D0',
                  padding: '2px 7px',
                  borderRadius: 99,
                  border: '1px solid rgba(16, 185, 129, 0.4)',
                }}
              >
                <ShieldCheck size={11} /> Razorpay Trusted Business
              </span>
            </div>
          </div>
        </div>

        {/* Price Summary Floating Card */}
        <div
          style={{
            marginTop: 24,
            backgroundColor: 'rgba(255, 255, 255, 0.14)',
            backdropFilter: 'blur(12px)',
            borderRadius: 14,
            padding: '16px 18px',
            border: '1px solid rgba(255, 255, 255, 0.2)',
          }}
        >
          <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'rgba(255, 255, 255, 0.8)', fontWeight: 600 }}>
            {language === 'hi' ? 'Payment Summary' : 'Price Summary'}
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 900, margin: '6px 0 12px 0', letterSpacing: '-0.03em', color: '#FFFFFF' }}>
            ₹{finalAmount.toLocaleString('en-IN')}<span style={{ fontSize: '1.125rem', fontWeight: 500, opacity: 0.85 }}>.00</span>
          </div>

          <div style={{ height: 1, backgroundColor: 'rgba(255, 255, 255, 0.18)', marginBottom: 12 }} />

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8125rem' }}>
            <span style={{ color: 'rgba(255, 255, 255, 0.85)' }}>
              {language === 'hi' ? `${customerPhone} के रूप में` : `Using as ${customerPhone}`}
            </span>
            <ChevronRight size={14} style={{ opacity: 0.8 }} />
          </div>
        </div>

        {/* Service Details Pill */}
        <div style={{ marginTop: 14, fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.75)', lineHeight: 1.4 }}>
          {language === 'hi' ? 'Service: ' : 'Item: '}<strong style={{ color: '#FFFFFF' }}>{booking?.serviceName || booking?.serviceId?.name || 'Home Maintenance'}</strong>
        </div>
      </div>

      {/* Bottom Decorative Art & Secured by Razorpay */}
      <div>
        {/* Shopping Bags / Gifts Vector Art */}
        <div style={{ position: 'relative', height: 80, display: 'flex', alignItems: 'flex-end', opacity: 0.9 }}>
          <div
            style={{
              width: 52,
              height: 56,
              backgroundColor: 'rgba(255, 255, 255, 0.18)',
              borderRadius: '8px 8px 4px 4px',
              position: 'absolute',
              left: 10,
              bottom: 0,
              border: '2px solid rgba(255, 255, 255, 0.3)',
            }}
          />
          <div
            style={{
              width: 64,
              height: 68,
              backgroundColor: 'rgba(255, 255, 255, 0.28)',
              borderRadius: '10px 10px 4px 4px',
              position: 'absolute',
              left: 45,
              bottom: 0,
              border: '2px solid rgba(255, 255, 255, 0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span style={{ fontSize: '1.25rem', fontWeight: 900, color: '#10B981' }}>%</span>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: '0.75rem',
            color: 'rgba(255, 255, 255, 0.8)',
            paddingTop: 12,
            borderTop: '1px solid rgba(255, 255, 255, 0.15)',
            marginTop: 8,
          }}
        >
          <Lock size={12} />
          <span>Secured by <strong>Razorpay</strong></span>
        </div>
      </div>
    </div>
  );
};

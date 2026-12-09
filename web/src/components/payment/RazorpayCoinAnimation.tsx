import React from 'react';
import { Sparkles } from 'lucide-react';

interface RazorpayCoinAnimationProps {
  language: string;
  animationStep: number;
  animationProgress: number;
}

export const RazorpayCoinAnimation: React.FC<RazorpayCoinAnimationProps> = ({
  language,
  animationStep,
  animationProgress,
}) => {
  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 32,
        textAlign: 'center',
        backgroundColor: '#FAFCFF',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* The Golden Rupee Coin running across with 3D Spin */}
      <div
        style={{
          position: 'relative',
          width: 90,
          height: 90,
          marginBottom: 24,
        }}
      >
        {/* Glowing Aura Ring */}
        <div
          style={{
            position: 'absolute',
            inset: -15,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(234, 179, 8, 0.4) 0%, rgba(234, 179, 8, 0) 70%)',
            animation: 'pulseGlow 1.5s infinite ease-in-out',
          }}
        />

        {/* 3D Spinning Golden Coin */}
        <div
          style={{
            width: 90,
            height: 90,
            borderRadius: '50%',
            background: 'radial-gradient(circle at 30% 30%, #FFE066 0%, #F59E0B 60%, #B45309 100%)',
            boxShadow: '0 10px 25px rgba(245, 158, 11, 0.5), inset 0 3px 6px rgba(255, 255, 255, 0.8), inset 0 -4px 8px rgba(0, 0, 0, 0.4)',
            border: '3px solid #FDE68A',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#78350F',
            fontSize: '2.5rem',
            fontWeight: 900,
            textShadow: '0 2px 4px rgba(255, 255, 255, 0.6)',
            animation: 'coinRollAcross 2.4s cubic-bezier(0.34, 1.56, 0.64, 1) infinite',
          }}
        >
          ₹
        </div>
      </div>

      {/* Progress Bar & Sequence Status */}
      <h3 style={{ margin: '0 0 6px 0', fontSize: '1.25rem', fontWeight: 800, color: '#0F172A' }}>
        {animationStep === 1 && (language === 'hi' ? 'Bank से संपर्क किया जा रहा है...' : 'Connecting to Issuing Bank...')}
        {animationStep === 2 && (language === 'hi' ? 'Razorpay से Payment Authorize हो रहा है...' : 'Authorizing Escrow Deposit via Razorpay...')}
        {animationStep === 3 && (language === 'hi' ? '₹10,000 In-Home Protection Guarantee Lock की जा रही है...' : 'Locking In-Home ₹10,000 Guarantee...')}
      </h3>

      <p style={{ margin: 0, fontSize: '0.8125rem', color: '#64748B', maxWidth: 360 }}>
        {language === 'hi'
          ? 'कृपया इस Window को बंद न करें और Back या Refresh न दबाएं।'
          : 'Please do not close this window or click back while the payment token is authenticated.'}
      </p>

      {/* Visual Progress Bar */}
      <div style={{ width: 280, height: 6, backgroundColor: '#E2E8F0', borderRadius: 99, marginTop: 24, overflow: 'hidden' }}>
        <div
          style={{
            height: '100%',
            width: `${animationProgress}%`,
            backgroundColor: '#0B66E4',
            backgroundImage: 'linear-gradient(90deg, #0B66E4 0%, #10B981 100%)',
            borderRadius: 99,
            transition: 'width 0.8s ease-in-out',
          }}
        />
      </div>

      <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.6875rem', color: '#10B981', fontWeight: 700 }}>
        <Sparkles size={13} /> {language === 'hi' ? '256-Bit Bank Level Encryption सक्रिय है' : '256-Bit Bank Level Encryption Active'}
      </div>
    </div>
  );
};

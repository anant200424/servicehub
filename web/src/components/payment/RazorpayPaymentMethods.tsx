import React from 'react';
import {
  QrCode,
  Smartphone,
  CreditCard,
  Building,
  Wallet,
  Clock,
  Lock,
} from 'lucide-react';
import { PaymentMethodType } from './types.js';

interface RazorpayPaymentMethodsProps {
  language: string;
  selectedMethod: PaymentMethodType;
  setSelectedMethod: (method: PaymentMethodType) => void;
  upiId: string;
  setUpiId: (id: string) => void;
  cardNumber: string;
  setCardNumber: (num: string) => void;
  cardExpiry: string;
  setCardExpiry: (exp: string) => void;
  cardCvv: string;
  setCardCvv: (cvv: string) => void;
  cardHolder: string;
  setCardHolder: (holder: string) => void;
  saveCard: boolean;
  setSaveCard: (save: boolean) => void;
  selectedBank: string;
  setSelectedBank: (bank: string) => void;
  selectedWallet: string;
  setSelectedWallet: (wallet: string) => void;
  countdown: number;
  formatTimer: (seconds: number) => string;
  finalAmount: number;
  triggerPaymentFlow: (method: string) => void;
}

export const RazorpayPaymentMethods: React.FC<RazorpayPaymentMethodsProps> = ({
  language,
  selectedMethod,
  setSelectedMethod,
  upiId,
  setUpiId,
  cardNumber,
  setCardNumber,
  cardExpiry,
  setCardExpiry,
  cardCvv,
  setCardCvv,
  cardHolder,
  setCardHolder,
  saveCard,
  setSaveCard,
  selectedBank,
  setSelectedBank,
  selectedWallet,
  setSelectedWallet,
  countdown,
  formatTimer,
  finalAmount,
  triggerPaymentFlow,
}) => {
  return (
    <div style={{ display: 'flex', flex: 1, minHeight: 440 }}>
      {/* Left Column: Method List */}
      <div
        style={{
          width: 200,
          borderRight: '1px solid #E2E8F0',
          backgroundColor: '#F8FAFC',
          padding: '12px 8px',
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
        }}
      >
        {[
          { id: 'RECOMMENDED', label: language === 'hi' ? 'Recommended' : 'Recommended', sub: 'UPI QR', icon: QrCode, badge: 'Popular' },
          { id: 'UPI', label: 'UPI', sub: 'GPay, PhonePe', icon: Smartphone },
          { id: 'CARDS', label: 'Cards', sub: 'Visa, Master, RuPay', icon: CreditCard },
          { id: 'NETBANKING', label: 'Netbanking', sub: 'All Indian Banks', icon: Building },
          { id: 'WALLET', label: 'Wallet', sub: 'Paytm, Mobikwik', icon: Wallet },
          { id: 'PAYLATER', label: 'Pay Later', sub: 'Simpl, LazyPay', icon: Clock },
        ].map((m) => {
          const Icon = m.icon;
          const active = selectedMethod === m.id;
          return (
            <button
              key={m.id}
              onClick={() => setSelectedMethod(m.id as PaymentMethodType)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '12px 14px',
                borderRadius: 10,
                border: 'none',
                textAlign: 'left',
                backgroundColor: active ? '#FFFFFF' : 'transparent',
                color: active ? '#0B66E4' : '#334155',
                boxShadow: active ? '0 2px 8px rgba(0, 0, 0, 0.06)' : 'none',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <Icon size={17} color={active ? '#0B66E4' : '#64748B'} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.8125rem', fontWeight: active ? 700 : 600 }}>{m.label}</div>
                <div style={{ fontSize: '0.6875rem', color: '#94A3B8' }}>{m.sub}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Right Column: Active Option View */}
      <div style={{ flex: 1, padding: '24px 28px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        {/* OPTION 1: RECOMMENDED UPI QR */}
        {selectedMethod === 'RECOMMENDED' && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0F172A' }}>UPI QR</span>
              <span style={{ fontSize: '0.75rem', color: '#64748B', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Clock size={12} /> {formatTimer(countdown)}
              </span>
            </div>

            {/* Interactive QR Display */}
            <div
              style={{
                backgroundColor: '#F8FAFC',
                borderRadius: 14,
                padding: 20,
                border: '1px solid #E2E8F0',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
              }}
            >
              {/* Generated QR Code Graphic */}
              <div
                style={{
                  width: 170,
                  height: 170,
                  backgroundColor: '#FFFFFF',
                  padding: 10,
                  borderRadius: 12,
                  boxShadow: '0 4px 14px rgba(0, 0, 0, 0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                }}
              >
                <svg viewBox="0 0 100 100" width="100%" height="100%">
                  <rect width="100" height="100" fill="#FFFFFF" />
                  {/* QR Corners */}
                  <rect x="5" y="5" width="28" height="28" fill="#000000" rx="3" />
                  <rect x="9" y="9" width="20" height="20" fill="#FFFFFF" rx="2" />
                  <rect x="13" y="13" width="12" height="12" fill="#000000" rx="1" />

                  <rect x="67" y="5" width="28" height="28" fill="#000000" rx="3" />
                  <rect x="71" y="9" width="20" height="20" fill="#FFFFFF" rx="2" />
                  <rect x="75" y="13" width="12" height="12" fill="#000000" rx="1" />

                  <rect x="5" y="67" width="28" height="28" fill="#000000" rx="3" />
                  <rect x="9" y="71" width="20" height="20" fill="#FFFFFF" rx="2" />
                  <rect x="13" y="75" width="12" height="12" fill="#000000" rx="1" />

                  {/* Matrix Pattern Simulation */}
                  <rect x="40" y="8" width="6" height="6" fill="#000000" />
                  <rect x="52" y="14" width="6" height="6" fill="#000000" />
                  <rect x="42" y="24" width="6" height="6" fill="#000000" />
                  <rect x="52" y="32" width="6" height="6" fill="#000000" />
                  <rect x="14" y="42" width="6" height="6" fill="#000000" />
                  <rect x="24" y="52" width="6" height="6" fill="#000000" />
                  <rect x="40" y="48" width="20" height="20" fill="#0B66E4" rx="4" />
                  <circle cx="50" cy="58" r="6" fill="#FFFFFF" />
                  <rect x="72" y="42" width="6" height="6" fill="#000000" />
                  <rect x="84" y="52" width="6" height="6" fill="#000000" />
                  <rect x="66" y="68" width="6" height="6" fill="#000000" />
                  <rect x="80" y="76" width="6" height="6" fill="#000000" />
                  <rect x="48" y="78" width="6" height="6" fill="#000000" />
                </svg>
              </div>

              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginTop: 12, letterSpacing: '0.05em' }}>
                SCAN WITH ANY APP
              </div>

              {/* App Badges */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
                <span style={{ fontSize: '0.6875rem', fontWeight: 800, color: '#4285F4', backgroundColor: '#EFF6FF', padding: '2px 6px', borderRadius: 4 }}>GPay</span>
                <span style={{ fontSize: '0.6875rem', fontWeight: 800, color: '#5F259F', backgroundColor: '#F3E8FF', padding: '2px 6px', borderRadius: 4 }}>PhonePe</span>
                <span style={{ fontSize: '0.6875rem', fontWeight: 800, color: '#00BAF2', backgroundColor: '#E0F2FE', padding: '2px 6px', borderRadius: 4 }}>Paytm</span>
                <span style={{ fontSize: '0.6875rem', fontWeight: 800, color: '#FF9900', backgroundColor: '#FEF3C7', padding: '2px 6px', borderRadius: 4 }}>BHIM</span>
              </div>
            </div>
          </div>
        )}

        {/* OPTION 2: UPI ID */}
        {selectedMethod === 'UPI' && (
          <div>
            <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0F172A', marginBottom: 14 }}>
              Pay via UPI ID / VPA
            </div>
            <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#64748B', marginBottom: 6 }}>
              Enter Virtual Payment Address (VPA)
            </label>
            <input
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="e.g. 9939495269@okhdfcbank"
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 8,
                border: '1.5px solid #CBD5E1',
                fontSize: '0.875rem',
                outline: 'none',
              }}
            />
            <p style={{ margin: '8px 0 0 0', fontSize: '0.6875rem', color: '#94A3B8' }}>
              A collect request will be sent immediately to your phone for 1-click approval.
            </p>
          </div>
        )}

        {/* OPTION 3: CARDS */}
        {selectedMethod === 'CARDS' && (
          <div>
            <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0F172A', marginBottom: 12 }}>
              Credit / Debit Card
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#64748B', marginBottom: 4 }}>
                  Card Number
                </label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1.5px solid #CBD5E1', fontSize: '0.875rem' }}
                />
              </div>

              <div style={{ display: 'flex', gap: 10 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#64748B', marginBottom: 4 }}>
                    Expiry (MM/YY)
                  </label>
                  <input
                    type="text"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1.5px solid #CBD5E1', fontSize: '0.875rem' }}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#64748B', marginBottom: 4 }}>
                    CVV
                  </label>
                  <input
                    type="password"
                    value={cardCvv}
                    maxLength={3}
                    onChange={(e) => setCardCvv(e.target.value)}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1.5px solid #CBD5E1', fontSize: '0.875rem' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#64748B', marginBottom: 4 }}>
                  Cardholder Name
                </label>
                <input
                  type="text"
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1.5px solid #CBD5E1', fontSize: '0.875rem' }}
                />
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.75rem', color: '#475569', cursor: 'pointer' }}>
                <input type="checkbox" checked={saveCard} onChange={(e) => setSaveCard(e.target.checked)} />
                Save card securely for future appointments
              </label>
            </div>
          </div>
        )}

        {/* OPTION 4: NETBANKING */}
        {selectedMethod === 'NETBANKING' && (
          <div>
            <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0F172A', marginBottom: 14 }}>
              Select Your Bank
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
              {['HDFC', 'ICICI', 'SBI', 'Axis', 'Kotak', 'PNB'].map((bank) => (
                <button
                  key={bank}
                  onClick={() => setSelectedBank(bank)}
                  style={{
                    padding: '14px 10px',
                    borderRadius: 10,
                    border: selectedBank === bank ? '2px solid #0B66E4' : '1px solid #E2E8F0',
                    backgroundColor: selectedBank === bank ? '#EFF6FF' : '#FFFFFF',
                    fontWeight: 700,
                    fontSize: '0.8125rem',
                    color: selectedBank === bank ? '#0B66E4' : '#1E293B',
                    cursor: 'pointer',
                  }}
                >
                  {bank} Bank
                </button>
              ))}
            </div>
          </div>
        )}

        {/* OPTION 5: WALLET */}
        {selectedMethod === 'WALLET' && (
          <div>
            <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0F172A', marginBottom: 14 }}>
              Choose Wallet
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { id: 'PAYTM', name: 'Paytm Wallet', icon: '📱' },
                { id: 'PHONEPE', name: 'PhonePe Wallet', icon: '🟣' },
                { id: 'MOBIKWIK', name: 'MobiKwik', icon: '💳' },
              ].map((w) => (
                <button
                  key={w.id}
                  onClick={() => setSelectedWallet(w.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 14px',
                    borderRadius: 10,
                    border: selectedWallet === w.id ? '2px solid #0B66E4' : '1px solid #E2E8F0',
                    backgroundColor: selectedWallet === w.id ? '#EFF6FF' : '#FFFFFF',
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: '0.875rem',
                  }}
                >
                  <span>{w.icon}</span>
                  <span>{w.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* OPTION 6: PAY LATER */}
        {selectedMethod === 'PAYLATER' && (
          <div>
            <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0F172A', marginBottom: 14 }}>
              Pay Later Options
            </div>
            <div style={{ padding: 16, backgroundColor: '#F8FAFC', borderRadius: 10, border: '1px solid #E2E8F0', fontSize: '0.8125rem', color: '#475569' }}>
              Eligible accounts can split in 15 days via Simpl or LazyPay with 0 interest.
            </div>
          </div>
        )}

        {/* Action Bottom Bar */}
        <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid #E2E8F0' }}>
          <button
            onClick={() => triggerPaymentFlow(selectedMethod)}
            style={{
              width: '100%',
              backgroundColor: '#0B66E4',
              backgroundImage: 'linear-gradient(180deg, #1677FF 0%, #0B66E4 100%)',
              color: '#FFFFFF',
              padding: '14px',
              borderRadius: 10,
              fontSize: '0.9375rem',
              fontWeight: 700,
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              boxShadow: '0 4px 14px rgba(11, 102, 228, 0.35)',
              transition: 'transform 0.15s ease, box-shadow 0.15s ease',
            }}
          >
            <Lock size={15} /> {language === 'hi' ? `₹${finalAmount.toLocaleString('en-IN')}.00 Pay करें` : `Pay ₹${finalAmount.toLocaleString('en-IN')}.00`}
          </button>

          <div style={{ textAlign: 'center', marginTop: 10, fontSize: '0.6875rem', color: '#64748B' }}>
            {language === 'hi' ? 'Razorpay Test Transaction Mode' : 'Simulating Instant Razorpay Test Transaction'}
          </div>
        </div>
      </div>
    </div>
  );
};

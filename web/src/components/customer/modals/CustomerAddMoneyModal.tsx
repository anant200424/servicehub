import React from 'react';
import { Wallet, X } from 'lucide-react';

export interface CustomerAddMoneyModalProps {
  isOpen: boolean;
  onClose: () => void;
  addMoneyAmount: string;
  setAddMoneyAmount: (v: string) => void;
  onAddMoney: (e: React.FormEvent) => void;
  cardBg: string;
  borderColor: string;
  textPrimary: string;
  textSecondary: string;
  inputBg: string;
  subtleBg: string;
  isDark: boolean;
}

export const CustomerAddMoneyModal: React.FC<CustomerAddMoneyModalProps> = ({
  isOpen,
  onClose,
  addMoneyAmount,
  setAddMoneyAmount,
  onAddMoney,
  cardBg,
  borderColor,
  textPrimary,
  textSecondary,
  inputBg,
  subtleBg,
  isDark,
}) => {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.75)',
        backdropFilter: 'blur(4px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <div
        style={{
          backgroundColor: cardBg,
          borderRadius: 20,
          border: `1px solid ${borderColor}`,
          width: '100%',
          maxWidth: 420,
          padding: '24px',
          boxShadow: '0 20px 25px -5px rgba(0,0,0,0.3)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Wallet size={20} color="#E11D48" />
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: textPrimary, margin: 0 }}>
              Top-up ServiceHub Wallet
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: textSecondary, cursor: 'pointer' }}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={onAddMoney} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: textSecondary, marginBottom: 6 }}>
              Enter Amount (₹)
            </label>
            <input
              type="number"
              value={addMoneyAmount}
              onChange={(e) => setAddMoneyAmount(e.target.value)}
              style={{
                width: '100%',
                padding: '12px 14px',
                borderRadius: 10,
                border: `1px solid ${borderColor}`,
                backgroundColor: inputBg,
                fontSize: '1.1rem',
                fontWeight: 700,
                color: textPrimary,
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            {['500', '1000', '2000', '5000'].map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setAddMoneyAmount(amt)}
                style={{
                  flex: 1,
                  padding: '8px',
                  borderRadius: 8,
                  border: `1px solid ${borderColor}`,
                  backgroundColor: addMoneyAmount === amt ? (isDark ? 'rgba(225,29,72,0.2)' : '#FFF1F2') : subtleBg,
                  color: addMoneyAmount === amt ? '#E11D48' : textSecondary,
                  fontWeight: 700,
                  fontSize: '0.78rem',
                  cursor: 'pointer',
                }}
              >
                +₹{amt}
              </button>
            ))}
          </div>

          <button
            type="submit"
            style={{
              padding: '12px',
              borderRadius: 12,
              border: 'none',
              backgroundColor: '#E11D48',
              color: '#FFFFFF',
              fontWeight: 800,
              fontSize: '0.875rem',
              cursor: 'pointer',
              marginTop: 6,
            }}
          >
            Proceed to Add ₹{addMoneyAmount}
          </button>
        </form>
      </div>
    </div>
  );
};

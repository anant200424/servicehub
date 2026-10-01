import React from 'react';
import { X } from 'lucide-react';

export interface CustomerAddAddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  newAddrTag: string;
  setNewAddrTag: (tag: string) => void;
  newAddrStreet: string;
  setNewAddrStreet: (street: string) => void;
  newAddrCity: string;
  setNewAddrCity: (city: string) => void;
  newAddrPincode: string;
  setNewAddrPincode: (pin: string) => void;
  onAddAddress: (e: React.FormEvent) => void;
  cardBg: string;
  borderColor: string;
  textPrimary: string;
  textSecondary: string;
  inputBg: string;
  subtleBg: string;
  isDark: boolean;
}

export const CustomerAddAddressModal: React.FC<CustomerAddAddressModalProps> = ({
  isOpen,
  onClose,
  newAddrTag,
  setNewAddrTag,
  newAddrStreet,
  setNewAddrStreet,
  newAddrCity,
  setNewAddrCity,
  newAddrPincode,
  setNewAddrPincode,
  onAddAddress,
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
          maxWidth: 480,
          padding: '24px',
          boxShadow: '0 20px 25px -5px rgba(0,0,0,0.3)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: textPrimary, margin: 0 }}>
            Add New Service Address
          </h3>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: textSecondary, cursor: 'pointer' }}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={onAddAddress} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: textSecondary, marginBottom: 6 }}>
              Address Type / Label
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              {['Home', 'Office', 'Parents', 'Other'].map((label) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setNewAddrTag(label)}
                  style={{
                    flex: 1,
                    padding: '8px',
                    borderRadius: 8,
                    border: `1px solid ${borderColor}`,
                    backgroundColor: newAddrTag === label ? (isDark ? 'rgba(225,29,72,0.2)' : '#FFF1F2') : subtleBg,
                    color: newAddrTag === label ? '#E11D48' : textSecondary,
                    fontWeight: 700,
                    fontSize: '0.78rem',
                    cursor: 'pointer',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: textSecondary, marginBottom: 6 }}>
              House / Flat / Street Details
            </label>
            <input
              type="text"
              placeholder="e.g. Flat 301, Sunshine Heights, 12th Main"
              value={newAddrStreet}
              onChange={(e) => setNewAddrStreet(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 10,
                border: `1px solid ${borderColor}`,
                backgroundColor: inputBg,
                color: textPrimary,
                fontSize: '0.875rem',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: textSecondary, marginBottom: 6 }}>
                Locality & City
              </label>
              <input
                type="text"
                placeholder="e.g. Koramangala, Bengaluru"
                value={newAddrCity}
                onChange={(e) => setNewAddrCity(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 10,
                  border: `1px solid ${borderColor}`,
                  backgroundColor: inputBg,
                  color: textPrimary,
                  fontSize: '0.875rem',
                  boxSizing: 'border-box',
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: textSecondary, marginBottom: 6 }}>
                Pincode
              </label>
              <input
                type="text"
                placeholder="560034"
                value={newAddrPincode}
                onChange={(e) => setNewAddrPincode(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 10,
                  border: `1px solid ${borderColor}`,
                  backgroundColor: inputBg,
                  color: textPrimary,
                  fontSize: '0.875rem',
                  boxSizing: 'border-box',
                }}
              />
            </div>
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
            Save Doorstep Address
          </button>
        </form>
      </div>
    </div>
  );
};

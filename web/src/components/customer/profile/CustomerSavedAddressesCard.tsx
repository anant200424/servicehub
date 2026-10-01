import React, { useState } from 'react';
import {
  Plus,
  Trash2,
} from 'lucide-react';
import { Modal } from '../../common/Modal.js';

export interface CustomerSavedAddressesCardProps {
  language: 'en' | 'hi';
  isDark: boolean;
  textPrimary: string;
  textSecondary: string;
  cardBg: string;
  subtleBg: string;
  borderColor: string;
  savedAddresses: any[];
  setSavedAddresses: React.Dispatch<React.SetStateAction<any[]>>;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const CustomerSavedAddressesCard: React.FC<CustomerSavedAddressesCardProps> = ({
  isDark,
  textPrimary,
  textSecondary,
  cardBg,
  subtleBg,
  borderColor,
  savedAddresses,
  setSavedAddresses,
  showToast,
}) => {
  const [isAddAddressOpen, setIsAddAddressOpen] = useState(false);
  const [newAddrTag, setNewAddrTag] = useState<'Home' | 'Work' | 'Other'>('Home');
  const [newAddrStreet, setNewAddrStreet] = useState('');
  const [newAddrCity, setNewAddrCity] = useState('');
  const [newAddrPincode, setNewAddrPincode] = useState('');

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddrStreet.trim() || !newAddrCity.trim() || !newAddrPincode.trim()) {
      showToast('Please fill all address fields', 'error');
      return;
    }
    const newAddress = {
      id: `addr-${Date.now()}`,
      tag: newAddrTag,
      street: newAddrStreet.trim(),
      city: newAddrCity.trim(),
      pincode: newAddrPincode.trim(),
      isDefault: savedAddresses.length === 0,
    };
    setSavedAddresses([...savedAddresses, newAddress]);
    setIsAddAddressOpen(false);
    setNewAddrStreet('');
    setNewAddrCity('');
    setNewAddrPincode('');
    showToast('New address saved to your address book!', 'success');
  };

  const handleDeleteAddress = (id: string) => {
    setSavedAddresses(savedAddresses.filter((a) => a.id !== id));
    showToast('Address removed', 'info');
  };

  const handleSetDefaultAddress = (id: string) => {
    setSavedAddresses(
      savedAddresses.map((a) => ({
        ...a,
        isDefault: a.id === id,
      }))
    );
    showToast('Default service address updated', 'success');
  };

  return (
    <>
      <div
        style={{
          backgroundColor: cardBg,
          borderRadius: 20,
          border: `1px solid ${borderColor}`,
          padding: '24px',
          boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, color: textPrimary, margin: 0 }}>
            Saved Addresses
          </h3>
          <button
            onClick={() => setIsAddAddressOpen(true)}
            style={{
              padding: '6px 12px',
              borderRadius: 8,
              border: `1px solid ${borderColor}`,
              backgroundColor: subtleBg,
              color: '#E11D48',
              fontWeight: 700,
              fontSize: '0.78rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Plus size={14} />
            <span>Add New</span>
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {savedAddresses.map((addr) => (
            <div
              key={addr.id}
              style={{
                backgroundColor: subtleBg,
                borderRadius: 14,
                padding: '14px 16px',
                border: addr.isDefault ? '2px solid #E11D48' : `1px solid ${borderColor}`,
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span style={{ fontSize: '0.84rem', fontWeight: 800, color: textPrimary }}>
                    {addr.tag}
                  </span>
                  {addr.isDefault && (
                    <span style={{ backgroundColor: isDark ? 'rgba(225,29,72,0.2)' : '#FFF1F2', color: '#E11D48', fontSize: '0.6875rem', fontWeight: 700, padding: '2px 6px', borderRadius: 4 }}>
                      DEFAULT
                    </span>
                  )}
                </div>
                <div style={{ fontSize: '0.78rem', color: textSecondary, lineHeight: 1.4 }}>
                  {addr.street}<br />
                  {addr.city} - {addr.pincode}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {!addr.isDefault && (
                  <button
                    onClick={() => handleSetDefaultAddress(addr.id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#2563EB',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Make Default
                  </button>
                )}
                <button
                  onClick={() => handleDeleteAddress(addr.id)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#94A3B8',
                    cursor: 'pointer',
                    padding: 4,
                  }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ADD NEW ADDRESS MODAL */}
      <Modal isOpen={isAddAddressOpen} onClose={() => setIsAddAddressOpen(false)} title="Add Delivery Address">
        <form onSubmit={handleAddAddress} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: textSecondary, marginBottom: 6 }}>
              Address Tag
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              {(['Home', 'Work', 'Other'] as const).map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setNewAddrTag(tag)}
                  style={{
                    flex: 1,
                    padding: '8px',
                    borderRadius: 8,
                    border: newAddrTag === tag ? '1.5px solid #E11D48' : `1px solid ${borderColor}`,
                    backgroundColor: newAddrTag === tag ? (isDark ? 'rgba(225,29,72,0.15)' : '#FFF1F2') : subtleBg,
                    color: newAddrTag === tag ? '#E11D48' : textPrimary,
                    fontWeight: 700,
                    fontSize: '0.78rem',
                    cursor: 'pointer',
                  }}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: textSecondary, marginBottom: 4 }}>
              House / Flat / Street <span style={{ color: '#E11D48' }}>*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. 402, Greenfield Heights, 12th Main"
              value={newAddrStreet}
              onChange={(e) => setNewAddrStreet(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 12px',
                borderRadius: 8,
                border: `1px solid ${borderColor}`,
                backgroundColor: subtleBg,
                color: textPrimary,
                fontSize: '0.84rem',
                boxSizing: 'border-box',
                outline: 'none',
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: textSecondary, marginBottom: 4 }}>
                City <span style={{ color: '#E11D48' }}>*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. New Delhi"
                value={newAddrCity}
                onChange={(e) => setNewAddrCity(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: 8,
                  border: `1px solid ${borderColor}`,
                  backgroundColor: subtleBg,
                  color: textPrimary,
                  fontSize: '0.84rem',
                  boxSizing: 'border-box',
                  outline: 'none',
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 700, color: textSecondary, marginBottom: 4 }}>
                Pincode <span style={{ color: '#E11D48' }}>*</span>
              </label>
              <input
                type="text"
                required
                maxLength={6}
                placeholder="e.g. 110001"
                value={newAddrPincode}
                onChange={(e) => setNewAddrPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: 8,
                  border: `1px solid ${borderColor}`,
                  backgroundColor: subtleBg,
                  color: textPrimary,
                  fontSize: '0.84rem',
                  boxSizing: 'border-box',
                  outline: 'none',
                }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 10 }}>
            <button
              type="button"
              onClick={() => setIsAddAddressOpen(false)}
              style={{
                padding: '8px 14px',
                borderRadius: 8,
                border: `1px solid ${borderColor}`,
                background: 'transparent',
                color: textSecondary,
                fontSize: '0.8125rem',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              style={{
                padding: '8px 18px',
                borderRadius: 8,
                border: 'none',
                backgroundColor: '#E11D48',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '0.8125rem',
                cursor: 'pointer',
              }}
            >
              Save Address
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
};

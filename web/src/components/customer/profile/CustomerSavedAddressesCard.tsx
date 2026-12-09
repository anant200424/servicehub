import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Home,
  Briefcase,
  MapPin,
  CheckCircle2,
  Shield,
  Navigation,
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
  language,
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
      showToast(language === 'hi' ? 'कृपया सभी आवश्यक फ़ील्ड भरें' : 'Please fill all address fields', 'error');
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
    showToast(language === 'hi' ? 'नया पता सफलतापूर्वक सहेजा गया!' : 'New address saved to your address book!', 'success');
  };

  const handleDeleteAddress = (id: string) => {
    setSavedAddresses(savedAddresses.filter((a) => a.id !== id));
    showToast(language === 'hi' ? 'पता हटा दिया गया' : 'Address removed from address book', 'info');
  };

  const handleSetDefaultAddress = (id: string) => {
    setSavedAddresses(
      savedAddresses.map((a) => ({
        ...a,
        isDefault: a.id === id,
      }))
    );
    showToast(language === 'hi' ? 'डिफ़ॉल्ट सेवा पता अपडेट किया गया' : 'Default doorstep service address updated!', 'success');
  };

  const getTagIcon = (tag: string) => {
    switch (tag?.toLowerCase()) {
      case 'home':
        return <Home size={13} />;
      case 'work':
        return <Briefcase size={13} />;
      default:
        return <MapPin size={13} />;
    }
  };

  return (
    <>
      <div
        style={{
          backgroundColor: cardBg,
          borderRadius: 16,
          border: `1px solid ${borderColor}`,
          padding: '24px',
          boxShadow: isDark ? '0 4px 16px rgba(0,0,0,0.3)' : '0 2px 6px rgba(0,0,0,0.02)',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        {/* Card Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: textPrimary, margin: 0 }}>
              {language === 'hi' ? 'सहेजे गए वितरण पते' : 'Saved Delivery Addresses'}
            </h3>
            <p style={{ margin: '2px 0 0 0', fontSize: '0.78rem', color: textSecondary }}>
              {language === 'hi'
                ? 'डोरस्टेप सेवा वितरण एवं तकनीशियन प्रेषण के लिए पते प्रबंधित करें'
                : 'Manage doorstep destination points and verified gatehouse coordinates'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsAddAddressOpen(true)}
            style={{
              padding: '7px 14px',
              borderRadius: 8,
              border: `1px solid ${borderColor}`,
              backgroundColor: isDark ? 'rgba(233,30,99,0.12)' : '#FFF5F8',
              color: '#E91E63',
              fontWeight: 700,
              fontSize: '0.8125rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              transition: 'all 0.15s ease',
            }}
          >
            <Plus size={15} />
            <span>{language === 'hi' ? 'नया पता जोड़ें' : 'Add New Address'}</span>
          </button>
        </div>

        {/* Info Strip */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 12px',
            borderRadius: 10,
            backgroundColor: isDark ? 'rgba(59,130,246,0.1)' : '#EFF6FF',
            border: isDark ? '1px solid rgba(59,130,246,0.2)' : '1px solid #DBEAFE',
            fontSize: '0.74rem',
            color: isDark ? '#93C5FD' : '#1D4ED8',
          }}
        >
          <Navigation size={13} style={{ flexShrink: 0 }} />
          <span>
            {language === 'hi'
              ? 'तकनीशियन आगमन से 30 मिनट पहले केवल डिफ़ॉल्ट पते के निर्देशांक ही साझा किए जाते हैं।'
              : 'Technicians receive high-precision GPS navigation only to your selected default address.'}
          </span>
        </div>

        {/* Addresses Grid / List */}
        {savedAddresses.length === 0 ? (
          <div
            style={{
              padding: '36px 20px',
              borderRadius: 12,
              backgroundColor: subtleBg,
              border: `1px dashed ${borderColor}`,
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                backgroundColor: isDark ? 'rgba(233,30,99,0.15)' : '#FFF5F8',
                color: '#E91E63',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <MapPin size={22} />
            </div>
            <div>
              <div style={{ fontSize: '0.9rem', fontWeight: 800, color: textPrimary }}>
                {language === 'hi' ? 'कोई सहेजा गया पता नहीं मिला' : 'No saved addresses yet'}
              </div>
              <div style={{ fontSize: '0.75rem', color: textSecondary, marginTop: 2 }}>
                {language === 'hi' ? 'तुरंत सेवा बुक करने के लिए अपना पहला पता जोड़ें' : 'Add your home or work address for 1-click doorstep service booking'}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsAddAddressOpen(true)}
              style={{
                marginTop: 4,
                padding: '7px 16px',
                borderRadius: 8,
                backgroundColor: '#E91E63',
                color: '#FFFFFF',
                border: 'none',
                fontWeight: 700,
                fontSize: '0.78rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Plus size={14} />
              <span>{language === 'hi' ? 'पहला पता जोड़ें' : 'Add First Address'}</span>
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {savedAddresses.map((addr) => (
              <div
                key={addr.id}
                style={{
                  backgroundColor: subtleBg,
                  borderRadius: 12,
                  padding: '16px',
                  border: addr.isDefault ? '2px solid #E91E63' : `1px solid ${borderColor}`,
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: 14,
                  transition: 'all 0.15s ease',
                  position: 'relative',
                }}
              >
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        padding: '3px 8px',
                        borderRadius: 6,
                        backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#FFFFFF',
                        border: `1px solid ${borderColor}`,
                        fontSize: '0.72rem',
                        fontWeight: 800,
                        color: textPrimary,
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                      }}
                    >
                      {getTagIcon(addr.tag)}
                      <span>{addr.tag}</span>
                    </span>

                    {addr.isDefault && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          backgroundColor: isDark ? 'rgba(233,30,99,0.18)' : '#FFF0F5',
                          color: '#E91E63',
                          border: isDark ? '1px solid rgba(233,30,99,0.3)' : '1px solid #FCE4EC',
                          fontSize: '0.6875rem',
                          fontWeight: 800,
                          padding: '2px 7px',
                          borderRadius: 6,
                          letterSpacing: '0.04em',
                        }}
                      >
                        <CheckCircle2 size={11} strokeWidth={2.5} />
                        <span>DEFAULT DELIVERY DESTINATION</span>
                      </span>
                    )}
                  </div>

                  <div style={{ fontSize: '0.84rem', fontWeight: 600, color: textPrimary, lineHeight: 1.45, marginBottom: 4 }}>
                    {addr.street}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: textSecondary }}>
                    {addr.city} • <span style={{ fontWeight: 700, color: textPrimary }}>{addr.pincode}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                  {!addr.isDefault ? (
                    <button
                      type="button"
                      onClick={() => handleSetDefaultAddress(addr.id)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 6,
                        border: `1px solid ${borderColor}`,
                        backgroundColor: cardBg,
                        color: '#2563EB',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {language === 'hi' ? 'डिफ़ॉल्ट बनाएं' : 'Make Default'}
                    </button>
                  ) : null}

                  <button
                    type="button"
                    title={language === 'hi' ? 'पता हटाएं' : 'Remove address'}
                    onClick={() => handleDeleteAddress(addr.id)}
                    style={{
                      padding: 6,
                      borderRadius: 6,
                      border: 'none',
                      backgroundColor: 'transparent',
                      color: textSecondary,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'color 0.15s ease',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = '#EF4444')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = textSecondary)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ADD NEW ADDRESS MODAL (AMAZON / FLIPKART STYLE) */}
      <Modal isOpen={isAddAddressOpen} onClose={() => setIsAddAddressOpen(false)} title={language === 'hi' ? 'नया वितरण पता जोड़ें' : 'Add New Service Delivery Address'}>
        <form onSubmit={handleAddAddress} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: textSecondary, marginBottom: 8 }}>
              {language === 'hi' ? 'पता श्रेणी' : 'Address Category Label'}
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {(['Home', 'Work', 'Other'] as const).map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setNewAddrTag(tag)}
                  style={{
                    padding: '9px 10px',
                    borderRadius: 10,
                    border: newAddrTag === tag ? '1.5px solid #E91E63' : `1px solid ${borderColor}`,
                    backgroundColor: newAddrTag === tag ? (isDark ? 'rgba(233,30,99,0.15)' : '#FFF0F5') : subtleBg,
                    color: newAddrTag === tag ? '#E91E63' : textPrimary,
                    fontWeight: 700,
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    transition: 'all 0.15s ease',
                  }}
                >
                  {getTagIcon(tag)}
                  <span>{tag}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: textSecondary, marginBottom: 6 }}>
              {language === 'hi' ? 'फ्लैट / मकान नं. / बिल्डिंग / सड़क' : 'House / Flat No., Apartment, Street Address'} <span style={{ color: '#E91E63' }}>*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Flat 402, Rosewood Apartments, 12th Main Indiranagar"
              value={newAddrStreet}
              onChange={(e) => setNewAddrStreet(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 10,
                border: `1px solid ${borderColor}`,
                backgroundColor: subtleBg,
                color: textPrimary,
                fontSize: '0.84rem',
                boxSizing: 'border-box',
                outline: 'none',
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: textSecondary, marginBottom: 6 }}>
                {language === 'hi' ? 'शहर' : 'City / Metro'} <span style={{ color: '#E91E63' }}>*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Bengaluru"
                value={newAddrCity}
                onChange={(e) => setNewAddrCity(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 10,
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
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: textSecondary, marginBottom: 6 }}>
                {language === 'hi' ? 'पिनकोड' : 'Pincode (6-Digits)'} <span style={{ color: '#E91E63' }}>*</span>
              </label>
              <input
                type="text"
                required
                maxLength={6}
                placeholder="e.g. 560038"
                value={newAddrPincode}
                onChange={(e) => setNewAddrPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 10,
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

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
            <button
              type="button"
              onClick={() => setIsAddAddressOpen(false)}
              style={{
                padding: '9px 16px',
                borderRadius: 8,
                border: `1px solid ${borderColor}`,
                background: 'transparent',
                color: textSecondary,
                fontSize: '0.8125rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {language === 'hi' ? 'रद्द करें' : 'Cancel'}
            </button>
            <button
              type="submit"
              style={{
                padding: '9px 20px',
                borderRadius: 8,
                border: 'none',
                backgroundColor: '#E91E63',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '0.8125rem',
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(233,30,99,0.25)',
              }}
            >
              {language === 'hi' ? 'पता सहेजें' : 'Save Address'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
};

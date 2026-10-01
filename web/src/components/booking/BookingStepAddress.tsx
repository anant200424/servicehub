import React from 'react';
import { Plus, MapPin } from 'lucide-react';
import { Button } from '../common/Button.js';

export interface BookingStepAddressProps {
  language: string;
  addresses: any[];
  selectedAddressId: string;
  setSelectedAddressId: (id: string) => void;
  notes: string;
  setNotes: (notes: string) => void;
  onOpenAddressModal: () => void;
}

export const BookingStepAddress: React.FC<BookingStepAddressProps> = ({
  language,
  addresses,
  selectedAddressId,
  setSelectedAddressId,
  notes,
  setNotes,
  onOpenAddressModal,
}) => {
  return (
    <div className="sh-card">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 'var(--sh-radius-full)',
              backgroundColor: 'var(--sh-primary-light)',
              color: 'var(--sh-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: '0.875rem',
            }}
          >
            2
          </div>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 700 }}>
            {language === 'hi' ? 'अपना पता चुनें' : 'Service Address'}
          </h2>
        </div>

        <Button
          variant="outline"
          size="sm"
          iconLeft={<Plus size={14} />}
          onClick={onOpenAddressModal}
        >
          {language === 'hi' ? 'नया पता जोड़ें' : 'Add Address'}
        </Button>
      </div>

      {addresses.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '24px 16px', backgroundColor: 'var(--sh-bg-canvas)', borderRadius: 'var(--sh-radius-md)' }}>
          <MapPin size={28} color="var(--sh-text-muted)" style={{ margin: '0 auto 8px auto' }} />
          <p style={{ fontSize: '0.875rem', color: 'var(--sh-text-secondary)', marginBottom: 12 }}>
            {language === 'hi' ? 'कोई सेव किया गया पता नहीं मिला। कृपया अपना पता जोड़ें।' : 'No saved addresses found. Please add your delivery address.'}
          </p>
          <Button variant="primary" size="sm" onClick={onOpenAddressModal}>
            {language === 'hi' ? 'नया पता जोड़ें' : 'Add Address'}
          </Button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {addresses.map((addr) => {
            const isSelected = selectedAddressId === (addr.id || addr._id);
            return (
              <div
                key={addr.id || addr._id}
                onClick={() => setSelectedAddressId(addr.id || addr._id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 16px',
                  borderRadius: 'var(--sh-radius-md)',
                  border: `1px solid ${isSelected ? 'var(--sh-primary)' : 'var(--sh-border)'}`,
                  backgroundColor: isSelected ? 'var(--sh-primary-light)' : 'var(--sh-bg-surface)',
                  cursor: 'pointer',
                  transition: 'var(--sh-transition)',
                }}
              >
                <input
                  type="radio"
                  checked={isSelected}
                  onChange={() => setSelectedAddressId(addr.id || addr._id)}
                  style={{ accentColor: 'var(--sh-primary)', cursor: 'pointer' }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontWeight: 700, fontSize: '0.875rem' }}>{addr.label}</span>
                    {addr.isDefault && <span className="sh-badge sh-badge-rose" style={{ fontSize: '0.65rem' }}>Default</span>}
                  </div>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--sh-text-secondary)', marginTop: 2 }}>
                    {addr.street}, {addr.landmark ? `${addr.landmark}, ` : ''}{addr.city} {addr.postalCode}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Special Customer Notes Input */}
      <div style={{ marginTop: 20 }}>
        <label className="sh-label" style={{ marginBottom: 6, display: 'block' }}>
          {language === 'hi' ? 'Professional के लिए निर्देश (वैकल्पिक)' : 'Instructions for Professional (Optional)'}
        </label>
        <textarea
          className="sh-textarea"
          rows={2}
          placeholder={language === 'hi' ? 'उदा. कृपया डोरबेल 2 बार बजाएं, गेट पासकोड आदि...' : 'E.g., Please ring the bell twice, gate passcode 1234, hair preferences...'}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>
    </div>
  );
};

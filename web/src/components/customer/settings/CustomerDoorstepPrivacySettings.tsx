import React, { useState } from 'react';
import { Shield, RefreshCw } from 'lucide-react';

export interface CustomerDoorstepPrivacySettingsProps {
  language: 'en' | 'hi';
  isDark: boolean;
  liveLocationSharing: boolean;
  setLiveLocationSharing: (val: boolean) => void;
  phoneMasking: boolean;
  setPhoneMasking: (val: boolean) => void;
  doorstepNotes: string;
  setDoorstepNotes: (notes: string) => void;
  textPrimary: string;
  textSecondary: string;
  cardBg: string;
  subtleBg: string;
  borderColor: string;
  inputBg: string;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const CustomerDoorstepPrivacySettings: React.FC<CustomerDoorstepPrivacySettingsProps> = ({
  language,
  isDark,
  liveLocationSharing,
  setLiveLocationSharing,
  phoneMasking,
  setPhoneMasking,
  doorstepNotes,
  setDoorstepNotes,
  textPrimary,
  textSecondary,
  cardBg,
  subtleBg,
  borderColor,
  inputBg,
  showToast,
}) => {
  const [isSavingNotes, setIsSavingNotes] = useState(false);

  const handleSaveDoorstepNotes = () => {
    setIsSavingNotes(true);
    setTimeout(() => {
      setIsSavingNotes(false);
      showToast('Permanent doorstep instructions saved! Synced with future bookings.', 'success');
    }, 500);
  };

  return (
    <div
      style={{
        backgroundColor: cardBg,
        borderRadius: 20,
        border: `1px solid ${borderColor}`,
        padding: '24px 26px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            backgroundColor: isDark ? 'rgba(16,185,129,0.2)' : '#ECFDF5',
            color: '#10B981',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Shield size={20} />
        </div>
        <div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: textPrimary, margin: '0 0 2px 0' }}>
            {language === 'hi' ? 'डोरस्टेप सुरक्षा एवं पहचान गोपनीयता' : 'Doorstep Privacy & Identity Masking'}
          </h3>
          <span style={{ fontSize: '0.78rem', color: textSecondary }}>
            {language === 'hi'
              ? 'फोन नंबर मास्किंग और स्वचालित आगमन निर्देश नियंत्रित करें'
              : 'End-to-end phone number encryption, ephemeral virtual routing, and gatehouse entry notes'}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Phone Masking */}
        <div
          style={{
            padding: '16px',
            borderRadius: 14,
            backgroundColor: subtleBg,
            border: `1px solid ${borderColor}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
          }}
        >
          <div>
            <div style={{ fontSize: '0.86rem', fontWeight: 700, color: textPrimary, marginBottom: 2 }}>
              {language === 'hi' ? 'सुरक्षित वर्चुअल कॉल मास्किंग' : 'Ephemeral Virtual Phone Number Masking'}
            </div>
            <div style={{ fontSize: '0.76rem', color: textSecondary }}>
              {language === 'hi'
                ? 'टेक्नीशियन कभी भी आपका असली मोबाइल नंबर नहीं देख पाएंगे; कॉल हमारे सुरक्षित वर्चुअल सर्वर से रूट होगी'
                : 'Technicians never see your private phone number. In-app calls route through encrypted cloud bridge.'}
            </div>
          </div>

          <label style={{ position: 'relative', display: 'inline-block', width: 44, height: 24, flexShrink: 0, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={phoneMasking}
              onChange={(e) => {
                setPhoneMasking(e.target.checked);
                showToast(`Phone number masking ${e.target.checked ? 'activated' : 'deactivated'}`, 'info');
              }}
              style={{ opacity: 0, width: 0, height: 0 }}
            />
            <span
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: phoneMasking ? '#10B981' : isDark ? '#334155' : '#CBD5E1',
                transition: '0.2s ease',
                borderRadius: 24,
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  height: 18,
                  width: 18,
                  left: phoneMasking ? 23 : 3,
                  bottom: 3,
                  backgroundColor: '#FFFFFF',
                  transition: '0.2s ease',
                  borderRadius: '50%',
                }}
              />
            </span>
          </label>
        </div>

        {/* Live Location Sharing */}
        <div
          style={{
            padding: '16px',
            borderRadius: 14,
            backgroundColor: subtleBg,
            border: `1px solid ${borderColor}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
          }}
        >
          <div>
            <div style={{ fontSize: '0.86rem', fontWeight: 700, color: textPrimary, marginBottom: 2 }}>
              {language === 'hi' ? 'सटीक जीपीएस डोरस्टेप नेविगेशन' : 'High-Precision GPS Dispatch Guidance'}
            </div>
            <div style={{ fontSize: '0.76rem', color: textSecondary }}>
              {language === 'hi'
                ? 'टेक्नीशियन को आपकी सोसायटी या गेट तक पहुंचने के लिए अंतिम 15 मिनट में सटीक जीपीएस पिन साझा करें'
                : 'Allows verified specialists to view building coordinates only during the active 30-minute booking window.'}
            </div>
          </div>

          <label style={{ position: 'relative', display: 'inline-block', width: 44, height: 24, flexShrink: 0, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={liveLocationSharing}
              onChange={(e) => {
                setLiveLocationSharing(e.target.checked);
                showToast(`Live dispatch tracking ${e.target.checked ? 'granted' : 'restricted'}`, 'info');
              }}
              style={{ opacity: 0, width: 0, height: 0 }}
            />
            <span
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: liveLocationSharing ? '#10B981' : isDark ? '#334155' : '#CBD5E1',
                transition: '0.2s ease',
                borderRadius: 24,
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  height: 18,
                  width: 18,
                  left: liveLocationSharing ? 23 : 3,
                  bottom: 3,
                  backgroundColor: '#FFFFFF',
                  transition: '0.2s ease',
                  borderRadius: '50%',
                }}
              />
            </span>
          </label>
        </div>

        {/* Permanent Gatehouse & Doorstep Instructions */}
        <div style={{ padding: '16px 18px', borderRadius: 14, backgroundColor: subtleBg, border: `1px solid ${borderColor}` }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <label style={{ fontSize: '0.82rem', fontWeight: 800, color: textPrimary }}>
              {language === 'hi' ? 'स्थायी डोरस्टेप / गेटहाउस आगमन निर्देश' : 'Default Doorstep & Gatehouse Entry Notes'}
            </label>
            <span style={{ fontSize: '0.7rem', color: textSecondary, fontWeight: 600 }}>
              {doorstepNotes.length}/250 characters
            </span>
          </div>

          <span style={{ display: 'block', fontSize: '0.74rem', color: textSecondary, marginBottom: 12 }}>
            {language === 'hi'
              ? 'ये निर्देश स्वचालित रूप से आपके सभी भावी बुकिंग तकनीशियनों को कार्य आदेश पर दिखाए जाएंगे'
              : 'Automatically pre-populated on work orders dispatched to incoming specialists for smooth arrival.'}
          </span>

          {/* Quick Preset Prompt Chips */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
            {[
              { label: '🔔 Ring doorbell twice', text: 'Please ring doorbell twice. Call upon arrival at security gate.' },
              { label: '📞 Call at gate', text: 'Call on arrival at the society main security gate for visitor entry approval.' },
              { label: '📦 Leave with guard', text: 'Leave service materials at tower reception/security desk if unavailable.' },
              { label: '🚫 Contactless sign-off', text: 'Contactless service requested. Please sanitize hands before entry.' },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setDoorstepNotes(preset.text)}
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  padding: '4px 10px',
                  borderRadius: 20,
                  border: doorstepNotes === preset.text ? '1px solid #E91E63' : `1px solid ${borderColor}`,
                  backgroundColor: doorstepNotes === preset.text ? (isDark ? 'rgba(233,30,99,0.15)' : '#FFF0F5') : cardBg,
                  color: doorstepNotes === preset.text ? '#E91E63' : textSecondary,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <textarea
            rows={3}
            maxLength={250}
            value={doorstepNotes}
            onChange={(e) => setDoorstepNotes(e.target.value.slice(0, 250))}
            placeholder="e.g. Please ring doorbell twice. Dial flat intercom 402 upon arrival at security gate."
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: 10,
              border: `1px solid ${borderColor}`,
              backgroundColor: inputBg,
              color: textPrimary,
              fontSize: '0.84rem',
              lineHeight: 1.5,
              boxSizing: 'border-box',
              resize: 'none',
              outline: 'none',
              transition: 'border-color 0.15s ease',
            }}
            onFocus={(e) => (e.currentTarget.style.borderColor = '#E91E63')}
            onBlur={(e) => (e.currentTarget.style.borderColor = borderColor)}
          />

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
            <span style={{ fontSize: '0.7rem', color: textSecondary, display: 'flex', alignItems: 'center', gap: 4 }}>
              <Shield size={12} color="#10B981" />
              <span>Visible only during active service dispatch</span>
            </span>

            <button
              type="button"
              onClick={handleSaveDoorstepNotes}
              disabled={isSavingNotes}
              style={{
                padding: '7px 18px',
                borderRadius: 8,
                border: 'none',
                backgroundColor: '#E91E63',
                color: '#FFFFFF',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                boxShadow: '0 2px 6px rgba(233, 30, 99, 0.25)',
                transition: 'all 0.15s ease',
              }}
            >
              {isSavingNotes && <RefreshCw size={13} style={{ animation: 'sh-spin 1s linear infinite' }} />}
              <span>{isSavingNotes ? 'Saving...' : 'Save Entry Notes'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

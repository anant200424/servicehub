import React from 'react';
import { Bell } from 'lucide-react';

export interface CustomerNotificationMatrixProps {
  language: 'en' | 'hi';
  isDark: boolean;
  emailAlerts: boolean;
  setEmailAlerts: (val: boolean) => void;
  smsAlerts: boolean;
  setSmsAlerts: (val: boolean) => void;
  whatsappAlerts: boolean;
  setWhatsappAlerts: (val: boolean) => void;
  pushAlerts: boolean;
  setPushAlerts: (val: boolean) => void;
  promotionalAlerts: boolean;
  setPromotionalAlerts: (val: boolean) => void;
  textPrimary: string;
  textSecondary: string;
  cardBg: string;
  subtleBg: string;
  borderColor: string;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const CustomerNotificationMatrix: React.FC<CustomerNotificationMatrixProps> = ({
  language,
  isDark,
  emailAlerts,
  setEmailAlerts,
  smsAlerts,
  setSmsAlerts,
  whatsappAlerts,
  setWhatsappAlerts,
  pushAlerts,
  setPushAlerts,
  promotionalAlerts,
  setPromotionalAlerts,
  textPrimary,
  textSecondary,
  cardBg,
  subtleBg,
  borderColor,
  showToast,
}) => {
  const channels = [
    {
      id: 'whatsapp',
      label: language === 'hi' ? 'व्हाट्सएप रियल-टाइम अलर्ट' : 'WhatsApp Real-Time Alerts',
      desc: language === 'hi' ? 'विशेषज्ञ आगमन, ओटीपी एवं डिजिटल चालान' : 'Instant specialist dispatch, arrival OTP, and live map tracking',
      checked: whatsappAlerts,
      onChange: (v: boolean) => {
        setWhatsappAlerts(v);
        showToast(`WhatsApp alerts ${v ? 'activated' : 'muted'}`, 'info');
      },
    },
    {
      id: 'sms',
      label: language === 'hi' ? 'एसएमएस टेक्स्ट मैसेज (SMS)' : 'SMS Text Dispatch Notifications',
      desc: language === 'hi' ? 'महत्वपूर्ण सुरक्षा कोड और बैकअप सत्यापन' : 'Mandatory security authentication codes and appointment status',
      checked: smsAlerts,
      onChange: (v: boolean) => {
        setSmsAlerts(v);
        showToast(`SMS notifications ${v ? 'enabled' : 'muted'}`, 'info');
      },
    },
    {
      id: 'email',
      label: language === 'hi' ? 'ईमेल रसीद और जीएसटी बिल' : 'Email Invoices & GST Invoicing Packets',
      desc: language === 'hi' ? 'विस्तृत पीडीएफ बिल, भुगतान पुष्टिकरण' : 'Comprehensive PDF tax invoices, warranty certificates, and receipts',
      checked: emailAlerts,
      onChange: (v: boolean) => {
        setEmailAlerts(v);
        showToast(`Email reports ${v ? 'enabled' : 'muted'}`, 'info');
      },
    },
    {
      id: 'push',
      label: language === 'hi' ? 'ब्राउज़र / ऐप पुश नोटिफिकेशन' : 'Browser Web Push Notifications',
      desc: language === 'hi' ? 'टेक्नीशियन का लाइव लोकेशन और संदेश' : 'Direct technician in-chat replies and 10-minute arrival heads-up',
      checked: pushAlerts,
      onChange: (v: boolean) => {
        setPushAlerts(v);
        showToast(`Push notifications ${v ? 'enabled' : 'muted'}`, 'info');
      },
    },
    {
      id: 'promo',
      label: language === 'hi' ? 'प्रचार एवं विशेष छूट वाउचर' : 'Promotional & Seasonal VIP Offers',
      desc: language === 'hi' ? '20% तक की छूट और त्योहारी उपहार' : 'Curated seasonal home maintenance packages and discount credits',
      checked: promotionalAlerts,
      onChange: (v: boolean) => {
        setPromotionalAlerts(v);
        showToast(`Marketing offers ${v ? 'subscribed' : 'unsubscribed'}`, 'info');
      },
    },
  ];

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
            backgroundColor: isDark ? 'rgba(245,158,11,0.2)' : '#FFFBEB',
            color: '#D97706',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Bell size={20} />
        </div>
        <div>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: textPrimary, margin: '0 0 2px 0' }}>
            {language === 'hi' ? 'मल्टी-चैनल संचार एवं सूचनाएं' : 'Multi-Channel Notification Matrix'}
          </h3>
          <span style={{ fontSize: '0.78rem', color: textSecondary }}>
            {language === 'hi'
              ? 'चुनें कि आप किन माध्यमों पर अपॉइंटमेंट स्टेटस और बिल प्राप्त करना चाहते हैं'
              : 'Granular controls for WhatsApp, SMS, Email, and Push dispatch communication'}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {channels.map((chan) => (
          <div
            key={chan.id}
            style={{
              padding: '14px 16px',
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
                {chan.label}
              </div>
              <div style={{ fontSize: '0.76rem', color: textSecondary }}>
                {chan.desc}
              </div>
            </div>

            <label
              style={{
                position: 'relative',
                display: 'inline-block',
                width: 44,
                height: 24,
                flexShrink: 0,
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={chan.checked}
                onChange={(e) => chan.onChange(e.target.checked)}
                style={{ opacity: 0, width: 0, height: 0 }}
              />
              <span
                style={{
                  position: 'absolute',
                  cursor: 'pointer',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundColor: chan.checked ? '#10B981' : isDark ? '#334155' : '#CBD5E1',
                  transition: '0.2s ease',
                  borderRadius: 24,
                }}
              >
                <span
                  style={{
                    position: 'absolute',
                    content: '""',
                    height: 18,
                    width: 18,
                    left: chan.checked ? 23 : 3,
                    bottom: 3,
                    backgroundColor: '#FFFFFF',
                    transition: '0.2s ease',
                    borderRadius: '50%',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                  }}
                />
              </span>
            </label>
          </div>
        ))}
      </div>
    </div>
  );
};

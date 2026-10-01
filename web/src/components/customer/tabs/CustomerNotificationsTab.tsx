import React from 'react';
import { Tag, Shield, Calendar } from 'lucide-react';

interface CustomerNotificationsTabProps {
  language: 'en' | 'hi';
  isDark: boolean;
  textPrimary: string;
  textSecondary: string;
  cardBg: string;
  subtleBg: string;
  borderColor: string;
  notifications: any[];
  setNotifications: React.Dispatch<React.SetStateAction<any[]>>;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const CustomerNotificationsTab: React.FC<CustomerNotificationsTabProps> = ({
  language,
  isDark,
  textPrimary,
  textSecondary,
  cardBg,
  subtleBg,
  borderColor,
  notifications,
  setNotifications,
  showToast,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: textPrimary, margin: 0 }}>
            {language === 'hi' ? 'सूचनाएं' : 'Notifications & Updates'}
          </h2>
          <span style={{ fontSize: '0.8125rem', color: textSecondary }}>
            Stay informed about appointments, security alerts, and exclusive offers
          </span>
        </div>
        <button
          onClick={() => {
            setNotifications(notifications.map((n) => ({ ...n, unread: false })));
            showToast('All notifications marked as read', 'success');
          }}
          style={{
            padding: '8px 14px',
            borderRadius: 10,
            border: `1px solid ${borderColor}`,
            backgroundColor: subtleBg,
            color: textSecondary,
            fontWeight: 600,
            fontSize: '0.78rem',
            cursor: 'pointer',
          }}
        >
          Mark All as Read
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {notifications.map((n) => (
          <div
            key={n.id}
            style={{
              backgroundColor: cardBg,
              borderRadius: 16,
              border: `1px solid ${borderColor}`,
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 1px 4px rgba(0,0,0,0.02)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  backgroundColor:
                    n.category === 'OFFERS'
                      ? (isDark ? 'rgba(217,119,6,0.2)' : '#FEF3C7')
                      : n.category === 'SECURITY'
                      ? (isDark ? 'rgba(220,38,38,0.2)' : '#FEE2E2')
                      : (isDark ? 'rgba(37,99,235,0.2)' : '#EFF6FF'),
                  color:
                    n.category === 'OFFERS'
                      ? '#F59E0B'
                      : n.category === 'SECURITY'
                      ? '#EF4444'
                      : '#3B82F6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {n.category === 'OFFERS' ? <Tag size={18} /> : n.category === 'SECURITY' ? <Shield size={18} /> : <Calendar size={18} />}
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: '0.875rem', fontWeight: 800, color: textPrimary }}>
                    {n.title}
                  </span>
                  {n.unread && (
                    <span style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: '#E11D48' }} />
                  )}
                </div>
                <p style={{ fontSize: '0.78rem', color: textSecondary, margin: '2px 0 0 0' }}>
                  {n.desc}
                </p>
              </div>
            </div>
            <span style={{ fontSize: '0.72rem', color: textSecondary }}>{n.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

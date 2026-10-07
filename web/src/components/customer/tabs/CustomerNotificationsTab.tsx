import React, { useState } from 'react';
import { Tag, Shield, Calendar, Bell, Check, Trash2, Filter } from 'lucide-react';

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
  const [filter, setFilter] = useState<'ALL' | 'UNREAD' | 'APPOINTMENT' | 'OFFERS' | 'SECURITY'>('ALL');

  const unreadCount = notifications.filter((n) => n.unread).length;

  const filteredNotifications = notifications.filter((n) => {
    if (filter === 'UNREAD') return n.unread;
    if (filter === 'APPOINTMENT') return n.category === 'APPOINTMENT' || n.category === 'BOOKING';
    if (filter === 'OFFERS') return n.category === 'OFFERS';
    if (filter === 'SECURITY') return n.category === 'SECURITY';
    return true;
  });

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    showToast('All notifications marked as read', 'success');
  };

  const toggleReadStatus = (id: string | number) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: !n.unread } : n))
    );
  };

  const removeNotification = (id: string | number) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    showToast('Notification dismissed', 'info');
  };

  // Group by Today vs Earlier based on time string or index
  const todayNotifications = filteredNotifications.filter(
    (n) => n.time?.toLowerCase().includes('min') || n.time?.toLowerCase().includes('hour') || n.time?.toLowerCase().includes('today')
  );
  const earlierNotifications = filteredNotifications.filter(
    (n) => !todayNotifications.includes(n)
  );

  const renderNotificationCard = (n: any) => {
    const isSecurity = n.category === 'SECURITY';
    const isOffer = n.category === 'OFFERS';
    const iconBg = isOffer
      ? (isDark ? 'rgba(245, 158, 11, 0.15)' : '#FEF3C7')
      : isSecurity
      ? (isDark ? 'rgba(239, 68, 68, 0.15)' : '#FEE2E2')
      : (isDark ? 'rgba(37, 99, 235, 0.15)' : '#EFF6FF');

    const iconColor = isOffer ? '#D97706' : isSecurity ? '#DC2626' : '#2563EB';

    return (
      <div
        key={n.id}
        style={{
          backgroundColor: cardBg,
          borderRadius: 14,
          border: `1px solid ${n.unread ? (isDark ? '#334155' : '#CBD5E1') : borderColor}`,
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.03)',
          transition: 'all 0.15s ease',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1, minWidth: 0 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              backgroundColor: iconBg,
              color: iconColor,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {isOffer ? <Tag size={18} /> : isSecurity ? <Shield size={18} /> : <Calendar size={18} />}
          </div>

          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.875rem', fontWeight: 700, color: textPrimary }}>
                {n.title}
              </span>
              {n.unread && (
                <span
                  style={{
                    fontSize: '0.6875rem',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: 6,
                    backgroundColor: isDark ? 'rgba(233,30,99,0.18)' : '#FFF5F8',
                    color: '#E91E63',
                    border: isDark ? '1px solid rgba(233,30,99,0.3)' : '1px solid #FCE4EC',
                  }}
                >
                  Unread
                </span>
              )}
            </div>
            <p
              style={{
                fontSize: '0.8125rem',
                color: textSecondary,
                margin: '3px 0 0 0',
                lineHeight: 1.4,
              }}
            >
              {n.desc}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
          <span style={{ fontSize: '0.75rem', color: textSecondary, whiteSpace: 'nowrap' }}>
            {n.time}
          </span>
          <button
            type="button"
            onClick={() => toggleReadStatus(n.id)}
            title={n.unread ? 'Mark as read' : 'Mark as unread'}
            style={{
              padding: '6px',
              borderRadius: 8,
              border: `1px solid ${borderColor}`,
              backgroundColor: subtleBg,
              color: textSecondary,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Check size={14} />
          </button>
          <button
            type="button"
            onClick={() => removeNotification(n.id)}
            title="Dismiss notification"
            style={{
              padding: '6px',
              borderRadius: 8,
              border: `1px solid ${borderColor}`,
              backgroundColor: subtleBg,
              color: textSecondary,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Top Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: textPrimary, margin: 0 }}>
            {language === 'hi' ? 'सूचना केंद्र' : 'Notification Center'}
          </h2>
          <span style={{ fontSize: '0.8125rem', color: textSecondary }}>
            {language === 'hi'
              ? 'अपॉइंटमेंट्स, सुरक्षा चेतावनियां और अपडेट देखें'
              : 'Keep track of service progress, verified security alerts, and system notifications'}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllAsRead}
              style={{
                padding: '8px 14px',
                borderRadius: 8,
                border: `1px solid ${borderColor}`,
                backgroundColor: cardBg,
                color: '#E91E63',
                fontWeight: 700,
                fontSize: '0.8125rem',
                cursor: 'pointer',
              }}
            >
              Mark All as Read ({unreadCount})
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          flexWrap: 'wrap',
          backgroundColor: cardBg,
          padding: '8px 12px',
          borderRadius: 12,
          border: `1px solid ${borderColor}`,
        }}
      >
        <Filter size={15} color={textSecondary} style={{ marginRight: 4 }} />
        {[
          { key: 'ALL', label: language === 'hi' ? 'सभी' : 'All' },
          { key: 'UNREAD', label: `${language === 'hi' ? 'अपठित' : 'Unread'} (${unreadCount})` },
          { key: 'APPOINTMENT', label: language === 'hi' ? 'बुकिंग्स' : 'Bookings' },
          { key: 'OFFERS', label: language === 'hi' ? 'ऑफ़र्स' : 'Offers' },
          { key: 'SECURITY', label: language === 'hi' ? 'सुरक्षा' : 'Security' },
        ].map((item) => {
          const isActive = filter === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key as any)}
              style={{
                padding: '6px 14px',
                borderRadius: 8,
                border: 'none',
                backgroundColor: isActive ? '#E91E63' : 'transparent',
                color: isActive ? '#FFFFFF' : textSecondary,
                fontWeight: isActive ? 700 : 500,
                fontSize: '0.8125rem',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Notification Lists */}
      {filteredNotifications.length === 0 ? (
        <div
          style={{
            backgroundColor: cardBg,
            borderRadius: 14,
            border: `1px solid ${borderColor}`,
            padding: '48px 24px',
            textAlign: 'center',
          }}
        >
          <Bell size={40} color={textSecondary} style={{ margin: '0 auto 12px auto', opacity: 0.5 }} />
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: textPrimary, margin: '0 0 6px 0' }}>
            No notifications in this category
          </h3>
          <p style={{ fontSize: '0.8125rem', color: textSecondary, margin: 0 }}>
            You're all caught up! New updates regarding your bookings will appear here.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {todayNotifications.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span style={{ fontSize: '0.8125rem', fontWeight: 800, color: textSecondary, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Today
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {todayNotifications.map(renderNotificationCard)}
              </div>
            </div>
          )}

          {earlierNotifications.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span style={{ fontSize: '0.8125rem', fontWeight: 800, color: textSecondary, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Earlier
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {earlierNotifications.map(renderNotificationCard)}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CustomerNotificationsTab;

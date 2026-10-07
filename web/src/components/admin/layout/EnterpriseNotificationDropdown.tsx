import React from 'react';
import {
  Bell,
  Calendar,
  ShieldAlert,
  RotateCcw,
  Headphones,
  ShieldCheck,
  Check,
  ChevronRight,
  Clock,
} from 'lucide-react';

interface EnterpriseNotificationDropdownProps {
  isOpen: boolean;
  onClose: () => void;
  isDark?: boolean;
  language?: string;
  notifications: any[];
  unreadCount: number;
  onMarkAllRead: () => void;
  onNavigateTab?: (tab: string) => void;
}

export const EnterpriseNotificationDropdown: React.FC<EnterpriseNotificationDropdownProps> = ({
  isOpen,
  onClose,
  isDark = false,
  language = 'en',
  notifications = [],
  unreadCount = 0,
  onMarkAllRead,
  onNavigateTab,
}) => {
  if (!isOpen) return null;

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'SLA_ALERT':
      case 'OPERATIONAL_ALERT':
        return <ShieldAlert size={16} color="#E11D48" />;
      case 'REFUND_STATUS':
      case 'REFUND_UPDATE':
        return <RotateCcw size={16} color="#F59E0B" />;
      case 'SUPPORT_TICKET':
      case 'SUPPORT_UPDATE':
        return <Headphones size={16} color="#3B82F6" />;
      case 'SECURITY':
      case 'KYC_UPDATE':
        return <ShieldCheck size={16} color="#10B981" />;
      default:
        return <Calendar size={16} color="#6366F1" />;
    }
  };

  const handleNotificationClick = (n: any) => {
    if (!onNavigateTab) return;
    const type = n.type || '';
    if (type.includes('ALERT') || type.includes('SLA')) {
      onNavigateTab('ALERTS');
    } else if (type.includes('REFUND')) {
      onNavigateTab('REFUNDS');
    } else if (type.includes('SUPPORT') || type.includes('TICKET')) {
      onNavigateTab('SUPPORT');
    } else if (type.includes('KYC')) {
      onNavigateTab('KYC');
    } else {
      onNavigateTab('BOOKINGS');
    }
    onClose();
  };

  return (
    <div
      style={{
        position: 'absolute',
        top: 48,
        right: 0,
        width: 360,
        backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
        border: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
        borderRadius: 12,
        boxShadow: isDark ? '0 10px 25px rgba(0,0,0,0.5)' : '0 10px 25px rgba(0,0,0,0.1)',
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '12px 16px',
          borderBottom: isDark ? '1px solid #1E293B' : '1px solid #E2E8F0',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Bell size={16} color="#E11D48" />
          <h4 style={{ margin: 0, fontSize: '0.875rem', fontWeight: 800, color: isDark ? '#F8FAFC' : '#0F172A' }}>
            {language === 'hi' ? 'सूचनाएं' : 'Notifications'}
          </h4>
          {unreadCount > 0 && (
            <span
              style={{
                fontSize: '0.6875rem',
                fontWeight: 800,
                backgroundColor: '#E11D48',
                color: '#FFFFFF',
                padding: '1px 6px',
                borderRadius: 9999,
              }}
            >
              {unreadCount}
            </span>
          )}
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '0.75rem',
              fontWeight: 600,
              color: '#3B82F6',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Check size={12} /> {language === 'hi' ? 'सभी पढ़ें' : 'Mark all read'}
          </button>
        )}
      </div>

      {/* Notifications List */}
      <div style={{ maxHeight: 320, overflowY: 'auto' }}>
        {notifications.length === 0 ? (
          <div style={{ padding: '32px 16px', textAlign: 'center', color: isDark ? '#94A3B8' : '#64748B', fontSize: '0.8125rem' }}>
            Zero unread alerts. You are completely up to date!
          </div>
        ) : (
          notifications.map((n, idx) => {
            const isUnread = !n.isRead && n.unread !== false;
            return (
              <div
                key={n._id || n.id || idx}
                onClick={() => handleNotificationClick(n)}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 12,
                  padding: '12px 16px',
                  backgroundColor: isUnread
                    ? (isDark ? 'rgba(225, 29, 72, 0.08)' : '#FFF1F2')
                    : 'transparent',
                  borderBottom: isDark ? '1px solid #1E293B' : '1px solid #F1F5F9',
                  cursor: 'pointer',
                  transition: 'background-color 0.15s ease',
                }}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {getNotificationIcon(n.type)}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.8125rem', fontWeight: isUnread ? 800 : 600, color: isDark ? '#F8FAFC' : '#0F172A' }}>
                      {n.title}
                    </span>
                    {isUnread && (
                      <span
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: '50%',
                          backgroundColor: '#E11D48',
                          flexShrink: 0,
                        }}
                      />
                    )}
                  </div>
                  <p
                    style={{
                      margin: '2px 0 0 0',
                      fontSize: '0.75rem',
                      color: isDark ? '#94A3B8' : '#64748B',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {n.message}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4, fontSize: '0.6875rem', color: isDark ? '#64748B' : '#94A3B8' }}>
                    <Clock size={11} />
                    <span>
                      {n.createdAt ? new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer link to Audit */}
      {onNavigateTab && (
        <div
          onClick={() => {
            onNavigateTab('AUDIT');
            onClose();
          }}
          style={{
            padding: '10px 16px',
            backgroundColor: isDark ? '#1E293B' : '#F8FAFC',
            borderTop: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
            textAlign: 'center',
            fontSize: '0.75rem',
            fontWeight: 700,
            color: '#E11D48',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
          }}
        >
          <span>View Comprehensive Security Audit Trail</span>
          <ChevronRight size={13} />
        </div>
      )}
    </div>
  );
};

export default EnterpriseNotificationDropdown;

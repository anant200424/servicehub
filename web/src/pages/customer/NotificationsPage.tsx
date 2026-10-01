import React, { useState, useEffect } from 'react';
import { useToast } from '../../components/common/ToastContext.js';
import { Button } from '../../components/common/Button.js';
import { Skeleton } from '../../components/common/Skeleton.js';
import { NotificationItemSkeleton } from '../../components/common/CardSkeletons.js';
import { EmptyState } from '../../components/common/EmptyState.js';
import { apiRequest } from '../../services/apiClient.js';
import { Bell, CheckCheck, Clock, Calendar, Sparkles } from 'lucide-react';

export const NotificationsPage: React.FC = () => {
  const { showToast } = useToast();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const fetchNotifications = async () => {
    setIsLoading(true);
    try {
      const res = await apiRequest('/notifications?limit=30');
      if (res.success && res.data) {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unreadCount || 0);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAllRead = async () => {
    const res = await apiRequest('/notifications/read-all', { method: 'PATCH' });
    if (res.success) {
      showToast('All notifications marked as read', 'success');
      setNotifications(notifications.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    }
  };

  const handleMarkRead = async (id: string) => {
    await apiRequest(`/notifications/${id}/read`, { method: 'PATCH' });
    setNotifications(
      notifications.map((n) => ((n.id || n._id) === id ? { ...n, isRead: true } : n))
    );
    setUnreadCount(Math.max(0, unreadCount - 1));
  };

  return (
    <div className="sh-container" style={{ paddingTop: 32, paddingBottom: 64, maxWidth: 760 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--sh-primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Alerts & Updates
          </span>
          <h1 style={{ fontSize: '2.25rem', marginTop: 4 }}>Notifications</h1>
        </div>

        {unreadCount > 0 && (
          <Button variant="ghost" size="sm" iconLeft={<CheckCheck size={16} />} onClick={handleMarkAllRead}>
            Mark all as read
          </Button>
        )}
      </div>

      {isLoading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[1, 2, 3, 4].map((n) => (
            <NotificationItemSkeleton key={n} />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={<Bell size={48} color="var(--sh-primary)" />}
          title="You're all caught up"
          description="You do not have any pending service alerts or notifications right now."
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {notifications.map((notif) => {
            const id = notif.id || notif._id;
            return (
              <div
                key={id}
                className="sh-card"
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 16,
                  padding: 18,
                  backgroundColor: notif.isRead ? 'var(--sh-bg-surface)' : 'var(--sh-primary-light)',
                  borderLeft: notif.isRead ? '1px solid var(--sh-border)' : '4px solid var(--sh-primary)',
                  cursor: notif.isRead ? 'default' : 'pointer',
                  transition: 'var(--sh-transition)',
                }}
                onClick={() => !notif.isRead && handleMarkRead(id)}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 'var(--sh-radius-full)',
                    backgroundColor: notif.isRead ? 'var(--sh-bg-subtle)' : '#FFFFFF',
                    color: 'var(--sh-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Sparkles size={18} />
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                    <h3 style={{ fontSize: '0.9375rem', fontWeight: 700 }}>{notif.title}</h3>
                    <span style={{ fontSize: '0.75rem', color: 'var(--sh-text-muted)' }}>
                      {new Date(notif.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.875rem', color: 'var(--sh-text-secondary)', lineHeight: 1.5 }}>
                    {notif.message}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

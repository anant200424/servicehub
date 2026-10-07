import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useNavigation } from '../../navigation/NavigationContext';
import { useToast } from '../../context/ToastContext';
import { mobileApiRequest } from '../../services/apiClient';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';

export const CustomerNotificationsScreen: React.FC = () => {
  const { colors } = useTheme();
  const { goBack, setActiveTab } = useNavigation();
  const { showToast } = useToast();

  const [notifications, setNotifications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [filter, setFilter] = useState<'ALL' | 'UNREAD'>('ALL');

  const fetchNotifications = async () => {
    try {
      const res = await mobileApiRequest('/notifications?limit=50');
      if (res.success && Array.isArray(res.data)) {
        setNotifications(res.data);
      }
    } catch (e) {
      console.warn('Failed loading notifications', e);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const onRefresh = () => {
    setIsRefreshing(true);
    fetchNotifications();
  };

  const handleMarkAllRead = async () => {
    try {
      const res = await mobileApiRequest('/notifications/read-all', { method: 'PATCH' });
      if (res.success) {
        showToast('All notifications marked as read', 'success');
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true, isRead: true })));
      }
    } catch (e) {
      showToast('Could not mark notifications as read', 'error');
    }
  };

  const filteredList = notifications.filter((n) => {
    if (filter === 'UNREAD') return !n.read && !n.isRead;
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.read && !n.isRead).length;

  const renderNotificationItem = ({ item }: { item: any }) => {
    const isRead = item.read || item.isRead;
    const dateFormatted = item.createdAt
      ? new Date(item.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })
      : 'Just now';

    let iconName = 'notifications-outline';
    let iconColor = colors.primary;

    if (item.type?.includes('BOOKING') || item.type?.includes('ASSIGNMENT')) {
      iconName = 'calendar-outline';
      iconColor = colors.info;
    } else if (item.type?.includes('PAYMENT')) {
      iconName = 'card-outline';
      iconColor = colors.success;
    } else if (item.type?.includes('SECURITY') || item.type?.includes('ALERT')) {
      iconName = 'shield-alert-outline';
      iconColor = colors.warning;
    }

    return (
      <Card
        style={[
          styles.notifCard,
          !isRead ? { backgroundColor: colors.primaryLight, borderColor: colors.primaryBorder } : undefined,
        ]}
      >
        <View style={styles.notifRow}>
          <View style={[styles.notifIconCircle, { backgroundColor: colors.surface }]}>
            <Ionicons name={iconName as any} size={20} color={iconColor} />
          </View>
          <View style={styles.notifContent}>
            <View style={styles.notifHeaderRow}>
              <Text style={[styles.notifTitle, { color: colors.textPrimary }]} numberOfLines={1}>
                {item.title || 'System Notification'}
              </Text>
              <Text style={[styles.notifTime, { color: colors.textMuted }]}>{dateFormatted}</Text>
            </View>
            <Text style={[styles.notifMessage, { color: colors.textSecondary }]}>
              {item.message || item.body || 'You have an update regarding your ServiceHub account.'}
            </Text>
          </View>
        </View>
      </Card>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.headerBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => goBack()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Notifications</Text>
        {unreadCount > 0 ? (
          <TouchableOpacity onPress={handleMarkAllRead} activeOpacity={0.7}>
            <Text style={[styles.markReadText, { color: colors.primary }]}>Mark all read</Text>
          </TouchableOpacity>
        ) : (
          <View style={{ width: 36 }} />
        )}
      </View>

      {/* Filter Tabs */}
      <View style={[styles.filterBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.filterTab, filter === 'ALL' && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
          onPress={() => setFilter('ALL')}
        >
          <Text style={[styles.filterTabText, { color: filter === 'ALL' ? colors.primary : colors.textSecondary }]}>
            All ({notifications.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterTab, filter === 'UNREAD' && { borderBottomColor: colors.primary, borderBottomWidth: 2 }]}
          onPress={() => setFilter('UNREAD')}
        >
          <Text style={[styles.filterTabText, { color: filter === 'UNREAD' ? colors.primary : colors.textSecondary }]}>
            Unread ({unreadCount})
          </Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={filteredList}
          keyExtractor={(item, index) => item.id || item._id || String(index)}
          renderItem={renderNotificationItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={[colors.primary]} />
          }
          ListEmptyComponent={
            <EmptyState
              title="No Notifications"
              description={filter === 'UNREAD' ? 'You have read all your alerts.' : 'You will receive real-time updates when specialists are dispatched.'}
              icon="notifications-off-outline"
            />
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  markReadText: {
    fontSize: 12,
    fontWeight: '600',
  },
  filterBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  filterTabText: {
    fontSize: 13,
    fontWeight: '700',
  },
  listContent: {
    padding: 16,
    gap: 10,
  },
  notifCard: {
    padding: 12,
    borderRadius: 12,
  },
  notifRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  notifIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  notifContent: {
    flex: 1,
  },
  notifHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  notifTitle: {
    fontSize: 13,
    fontWeight: '700',
    flex: 1,
    marginRight: 8,
  },
  notifTime: {
    fontSize: 10,
  },
  notifMessage: {
    fontSize: 11,
    lineHeight: 16,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

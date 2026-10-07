import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useNavigation } from '../../navigation/NavigationContext';
import { useToast } from '../../context/ToastContext';
import { mobileApiRequest } from '../../services/apiClient';
import { BookingCard } from '../../components/booking/BookingCard';
import { RescheduleModal } from '../../components/booking/RescheduleModal';
import { CancelModal } from '../../components/booking/CancelModal';
import { ReviewModal } from '../../components/booking/ReviewModal';
import { MobileRazorpayModal } from '../../components/MobileRazorpayModal';
import { EmptyState } from '../../components/common/EmptyState';

export const CustomerBookingsScreen: React.FC = () => {
  const { colors } = useTheme();
  const { setActiveTab } = useNavigation();
  const { showToast } = useToast();

  const [bookings, setBookings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [filter, setFilter] = useState<'ALL' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED'>('ALL');

  // Modals state
  const [rescheduleBooking, setRescheduleBooking] = useState<any>(null);
  const [cancelBooking, setCancelBooking] = useState<any>(null);
  const [reviewBooking, setReviewBooking] = useState<any>(null);
  const [paymentBooking, setPaymentBooking] = useState<any>(null);

  const fetchBookings = async () => {
    try {
      const res = await mobileApiRequest('/bookings?limit=40');
      if (res.success && Array.isArray(res.data)) {
        setBookings(res.data);
      }
    } catch (e) {
      console.warn('Failed to fetch bookings', e);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const onRefresh = () => {
    setIsRefreshing(true);
    fetchBookings();
  };

  const filteredBookings = useMemo(() => {
    if (filter === 'ALL') return bookings;
    if (filter === 'ACTIVE') {
      return bookings.filter((b) => ['PENDING', 'ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS'].includes(b.status));
    }
    if (filter === 'COMPLETED') {
      return bookings.filter((b) => b.status === 'COMPLETED');
    }
    if (filter === 'CANCELLED') {
      return bookings.filter((b) => b.status === 'CANCELLED');
    }
    return bookings;
  }, [bookings, filter]);

  const activeCount = useMemo(
    () => bookings.filter((b) => ['PENDING', 'ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS'].includes(b.status)).length,
    [bookings]
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Screen Header */}
      <View style={[styles.headerBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>My Appointments</Text>
      </View>

      {/* Filter Tabs */}
      <View style={[styles.filterBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        {(['ALL', 'ACTIVE', 'COMPLETED', 'CANCELLED'] as const).map((tabKey) => {
          const isSelected = filter === tabKey;
          let label = tabKey;
          if (tabKey === 'ALL') label = `ALL (${bookings.length})` as any;
          if (tabKey === 'ACTIVE') label = `ACTIVE (${activeCount})` as any;

          return (
            <TouchableOpacity
              key={tabKey}
              style={[
                styles.filterTab,
                isSelected && { borderBottomColor: colors.primary, borderBottomWidth: 2 },
              ]}
              onPress={() => setFilter(tabKey)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.filterTabText,
                  { color: isSelected ? colors.primary : colors.textSecondary, fontWeight: isSelected ? '700' : '500' },
                ]}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* List */}
      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={filteredBookings}
          keyExtractor={(item, index) => item.id || item._id || String(index)}
          renderItem={({ item }) => (
            <BookingCard
              booking={item}
              onPressReschedule={() => setRescheduleBooking(item)}
              onPressCancel={() => setCancelBooking(item)}
              onPressReview={() => setReviewBooking(item)}
              onPressPay={() =>
                setPaymentBooking({
                  id: item.id || item._id,
                  bookingNumber: item.bookingNumber,
                  serviceName: item.serviceId?.name || 'Home Service',
                  totalAmount: item.totalAmount || 499,
                })
              }
            />
          )}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={[colors.primary]} />
          }
          ListEmptyComponent={
            <EmptyState
              title={filter === 'ACTIVE' ? 'No Active Appointments' : 'No Bookings Found'}
              description={
                filter === 'ACTIVE'
                  ? 'You have no scheduled appointments currently in progress.'
                  : 'Your service history and ongoing bookings will appear here.'
              }
              icon="calendar-outline"
              actionLabel="Book a Service"
              onAction={() => setActiveTab('EXPLORE')}
            />
          }
        />
      )}

      {/* Reschedule Modal */}
      {rescheduleBooking && (
        <RescheduleModal
          visible={!!rescheduleBooking}
          booking={rescheduleBooking}
          onClose={() => setRescheduleBooking(null)}
          onSuccess={() => {
            setRescheduleBooking(null);
            fetchBookings();
          }}
        />
      )}

      {/* Cancel Modal */}
      {cancelBooking && (
        <CancelModal
          visible={!!cancelBooking}
          booking={cancelBooking}
          onClose={() => setCancelBooking(null)}
          onSuccess={() => {
            setCancelBooking(null);
            fetchBookings();
          }}
        />
      )}

      {/* Review Modal */}
      {reviewBooking && (
        <ReviewModal
          visible={!!reviewBooking}
          booking={reviewBooking}
          onClose={() => setReviewBooking(null)}
          onSuccess={() => {
            setReviewBooking(null);
            fetchBookings();
          }}
        />
      )}

      {/* Razorpay Online Payment Modal */}
      {paymentBooking && (
        <MobileRazorpayModal
          isVisible={!!paymentBooking}
          booking={paymentBooking}
          onClose={() => setPaymentBooking(null)}
          onPaymentSuccess={(txnId: string) => {
            setPaymentBooking(null);
            showToast(`Payment #${txnId} received into escrow!`, 'success');
            fetchBookings();
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerBar: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  filterBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterTabText: {
    fontSize: 11,
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  Modal,
  TextInput,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Shadows } from '../theme/colors';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { mobileApiRequest } from '../services/apiClient';
import { MobileRazorpayModal } from '../components/MobileRazorpayModal';

export const CustomerBookingsScreen: React.FC<{ onNavigate: (screen: string) => void }> = ({ onNavigate }) => {
  const [bookings, setBookings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<'ALL' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED'>('ALL');

  // Cancel Modal State
  const [isCancelModalVisible, setIsCancelModalVisible] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<{ id: string; number: string } | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);

  // Razorpay Payment Modal State
  const [paymentBooking, setPaymentBooking] = useState<any>(null);
  const [isPaymentModalVisible, setIsPaymentModalVisible] = useState(false);

  const fetchBookings = async () => {
    try {
      const res = await mobileApiRequest('/bookings?limit=30');
      if (res.success && res.data) {
        setBookings(res.data);
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    setIsLoading(true);
    fetchBookings();
  }, []);

  const onRefresh = () => {
    setIsRefreshing(true);
    fetchBookings();
  };

  const filteredBookings = useMemo(() => {
    if (selectedFilter === 'ALL') return bookings;
    if (selectedFilter === 'ACTIVE') {
      return bookings.filter((b) => ['PENDING', 'ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS'].includes(b.status));
    }
    if (selectedFilter === 'COMPLETED') {
      return bookings.filter((b) => b.status === 'COMPLETED');
    }
    if (selectedFilter === 'CANCELLED') {
      return bookings.filter((b) => b.status === 'CANCELLED');
    }
    return bookings;
  }, [bookings, selectedFilter]);

  const activeCount = useMemo(() => {
    return bookings.filter((b) => ['PENDING', 'ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS'].includes(b.status)).length;
  }, [bookings]);

  const handleOpenCancel = (bookingId: string, bookingNumber: string) => {
    setSelectedBooking({ id: bookingId, number: bookingNumber });
    setCancelReason('');
    setIsCancelModalVisible(true);
  };

  const handleConfirmCancel = async () => {
    if (!selectedBooking) return;
    if (!cancelReason || cancelReason.trim().length < 5) {
      Alert.alert('Validation Error', 'Please enter a cancellation reason of at least 5 characters.');
      return;
    }

    setIsCancelling(true);
    try {
      const res = await mobileApiRequest(`/bookings/${selectedBooking.id}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ reason: cancelReason.trim() }),
      });

      if (res.success) {
        setIsCancelModalVisible(false);
        Alert.alert('Booking Cancelled', 'Your booking has been cancelled and specialist slot released.');
        fetchBookings();
      } else {
        Alert.alert('Cancellation Error', res.error?.message || 'Failed to cancel booking');
      }
    } finally {
      setIsCancelling(false);
    }
  };

  const handleOpenPayment = (item: any) => {
    setPaymentBooking({
      id: item.id || item._id,
      bookingNumber: item.bookingNumber,
      serviceName: item.serviceId?.name || 'Home Service',
      totalAmount: item.totalAmount || item.serviceId?.basePrice || 499,
    });
    setIsPaymentModalVisible(true);
  };

  const handlePaymentSuccess = (txnId: string) => {
    Alert.alert(
      'Payment Confirmed 🎉',
      `Your payment #${txnId} has been securely credited to Escrow under our ₹10,000 Protection Guarantee.`
    );
    fetchBookings();
  };

  const renderBooking = ({ item }: { item: any }) => {
    const isCancelable = ['PENDING', 'ACCEPTED'].includes(item.status);
    const isActive = ['PENDING', 'ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS'].includes(item.status);
    const otpCode = item.completionOtp || (item.bookingNumber ? item.bookingNumber.replace(/\D/g, '').slice(-4) : '3924');

    return (
      <View style={styles.card}>
        {/* Top Meta Header */}
        <View style={styles.cardHeader}>
          <View>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="receipt-outline" size={14} color={Colors.primary} style={{ marginRight: 5 }} />
              <Text style={styles.bookingNumber}>#{item.bookingNumber}</Text>
            </View>
            <Text style={styles.createdDate}>
              Booked on {new Date(item.createdAt || Date.now()).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
            </Text>
          </View>
          <Badge
            label={item.status}
            variant={
              item.status === 'COMPLETED'
                ? 'completed'
                : item.status === 'CANCELLED'
                ? 'cancelled'
                : 'accepted'
            }
          />
        </View>

        {/* Service Title & Provider */}
        <Text style={styles.serviceName}>{item.serviceId?.name || 'Home Service'}</Text>
        <View style={styles.providerRow}>
          <Ionicons name="shield-checkmark" size={14} color={Colors.primary} style={{ marginRight: 5 }} />
          <Text style={styles.providerName}>
            Specialist: {item.providerId?.businessName || 'Verified ServiceHub Pro'}
          </Text>
        </View>

        {/* Schedule Chip Row */}
        <View style={styles.metaRow}>
          <View style={styles.metaPill}>
            <Ionicons name="calendar-outline" size={13} color={Colors.textSecondary} style={{ marginRight: 5 }} />
            <Text style={styles.metaText}>{item.scheduledDate}</Text>
          </View>
          <View style={styles.metaPill}>
            <Ionicons name="time-outline" size={13} color={Colors.textSecondary} style={{ marginRight: 5 }} />
            <Text style={styles.metaText}>{item.scheduledTimeSlot}</Text>
          </View>
        </View>

        {/* Completion OTP Security Box */}
        {isActive && (
          <View style={styles.otpBanner}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flex: 1, paddingRight: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons name="key" size={14} color={Colors.primary} style={{ marginRight: 5 }} />
                  <Text style={styles.otpTitle}>Doorstep Completion OTP</Text>
                </View>
                <Text style={styles.otpNote}>Share with specialist only upon job completion</Text>
              </View>
              <View style={styles.otpPill}>
                <Text style={styles.otpCode}>{otpCode}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Pricing & Action Footer */}
        <View style={styles.footerRow}>
          <View>
            <Text style={styles.price}>₹{item.totalAmount}</Text>
            <Text style={styles.priceSub}>All taxes & fees included</Text>
          </View>

          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            {item.status !== 'CANCELLED' && (
              <TouchableOpacity
                style={styles.payBtn}
                onPress={() => handleOpenPayment(item)}
                activeOpacity={0.8}
              >
                <Ionicons name="card-outline" size={14} color="#FFFFFF" style={{ marginRight: 5 }} />
                <Text style={styles.payBtnText}>Pay Online</Text>
              </TouchableOpacity>
            )}

            {isCancelable && (
              <Button
                title="Cancel"
                size="sm"
                variant="outline"
                onPress={() => handleOpenCancel(item.id || item._id, item.bookingNumber)}
              />
            )}
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Screen Title & Subtitle */}
      <View style={styles.headerArea}>
        <Text style={styles.title}>My Appointments</Text>
        <Text style={styles.subtitle}>Track live dispatch, view OTP, and complete online payments</Text>
      </View>

      {/* Segmented Filter Control */}
      <View style={styles.filterBar}>
        {[
          { id: 'ALL', label: 'All' },
          { id: 'ACTIVE', label: `Active (${activeCount})` },
          { id: 'COMPLETED', label: 'Completed' },
          { id: 'CANCELLED', label: 'Cancelled' },
        ].map((tab) => {
          const isActiveTab = selectedFilter === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              style={[styles.filterTab, isActiveTab && styles.filterTabActive]}
              onPress={() => setSelectedFilter(tab.id as any)}
              activeOpacity={0.7}
            >
              <Text style={[styles.filterTabText, isActiveTab && styles.filterTabTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={Colors.primary} size="large" />
          <Text style={styles.loadingText}>Fetching your appointments...</Text>
        </View>
      ) : filteredBookings.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconCircle}>
            <Ionicons name="calendar-outline" size={38} color={Colors.textMuted} />
          </View>
          <Text style={styles.emptyTitle}>No appointments found</Text>
          <Text style={styles.emptyText}>
            {selectedFilter === 'ALL'
              ? 'You have not booked any services yet. Explore our verified home services!'
              : `No ${selectedFilter.toLowerCase()} bookings found under this filter.`}
          </Text>
          <Button
            title="Book a Service"
            size="md"
            icon={<Ionicons name="sparkles" size={15} color="#FFFFFF" />}
            style={{ marginTop: 18 }}
            onPress={() => onNavigate('HOME')}
          />
        </View>
      ) : (
        <FlatList
          data={filteredBookings}
          keyExtractor={(item) => item.id || item._id}
          renderItem={renderBooking}
          contentContainerStyle={{ paddingBottom: 30 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={onRefresh}
              colors={[Colors.primary]}
              tintColor={Colors.primary}
            />
          }
        />
      )}

      {/* Razorpay Modal */}
      <MobileRazorpayModal
        isVisible={isPaymentModalVisible}
        onClose={() => setIsPaymentModalVisible(false)}
        booking={paymentBooking}
        onPaymentSuccess={handlePaymentSuccess}
      />

      {/* Cancellation Modal */}
      <Modal
        visible={isCancelModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsCancelModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Cancel Appointment</Text>
            <Text style={styles.modalSubtitle}>
              Please provide a reason for cancelling #{selectedBooking?.number}:
            </Text>

            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Schedule conflict, emergency, will rebook later"
              placeholderTextColor={Colors.textMuted}
              value={cancelReason}
              onChangeText={setCancelReason}
              multiline
              numberOfLines={3}
              selectionColor={Colors.primary}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.cancelBtn]}
                onPress={() => setIsCancelModalVisible(false)}
                disabled={isCancelling}
                activeOpacity={0.7}
              >
                <Text style={styles.cancelBtnText}>Keep Booking</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.confirmBtn]}
                onPress={handleConfirmCancel}
                disabled={isCancelling}
                activeOpacity={0.7}
              >
                {isCancelling ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.confirmBtnText}>Confirm Cancel</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, padding: 16 },
  headerArea: { marginBottom: 14 },
  title: { fontSize: 22, fontWeight: '900', color: Colors.textPrimary, letterSpacing: -0.3 },
  subtitle: { fontSize: 12, color: Colors.textSecondary, marginTop: 3 },

  filterBar: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 14,
    padding: 3,
    marginBottom: 16,
    gap: 4,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 11,
  },
  filterTabActive: {
    backgroundColor: '#FFFFFF',
    ...Shadows.sm,
  },
  filterTabText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  filterTabTextActive: {
    color: Colors.primary,
    fontWeight: '800',
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 60,
  },
  loadingText: {
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 12,
  },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 14,
    ...Shadows.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  bookingNumber: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  createdDate: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  serviceName: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 4,
    letterSpacing: -0.2,
  },
  providerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  providerName: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '600',
  },

  metaRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  metaText: {
    fontSize: 12,
    color: Colors.textPrimary,
    fontWeight: '600',
  },

  otpBanner: {
    backgroundColor: Colors.primaryLight,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    marginBottom: 14,
  },
  otpTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.primaryDark,
  },
  otpNote: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  otpPill: {
    backgroundColor: Colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    ...Shadows.sm,
  },
  otpCode: {
    fontSize: 18,
    fontWeight: '900',
    color: Colors.primary,
    letterSpacing: 2,
  },

  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  price: {
    fontSize: 19,
    fontWeight: '900',
    color: Colors.textPrimary,
  },
  priceSub: {
    fontSize: 10,
    color: Colors.textMuted,
  },

  payBtn: {
    flexDirection: 'row',
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
    ...Shadows.primaryGlow,
  },
  payBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
  },

  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    marginTop: 40,
    backgroundColor: Colors.surface,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.sm,
  },
  emptyIconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: { fontSize: 17, fontWeight: '800', color: Colors.textPrimary },
  emptyText: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.backdrop,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: Colors.surface,
    borderRadius: 22,
    padding: 22,
    width: '100%',
    maxWidth: 400,
    ...Shadows.lg,
  },
  modalHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginBottom: 12,
  },
  modalTitle: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary },
  modalSubtitle: { fontSize: 12, color: Colors.textSecondary, marginTop: 4, marginBottom: 14 },
  modalInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 12,
    fontSize: 13,
    color: Colors.textPrimary,
    backgroundColor: '#F8FAFC',
    textAlignVertical: 'top',
    minHeight: 80,
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'flex-end',
  },
  modalBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtn: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cancelBtnText: {
    color: Colors.textPrimary,
    fontWeight: '700',
    fontSize: 13,
  },
  confirmBtn: {
    backgroundColor: Colors.danger,
    ...Shadows.sm,
  },
  confirmBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
});

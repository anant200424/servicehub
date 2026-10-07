import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { Card } from '../common/Card';
import { Badge } from '../Badge';
import { Button } from '../Button';

interface BookingCardProps {
  booking: any;
  onPressDetails?: () => void;
  onPressReschedule?: () => void;
  onPressCancel?: () => void;
  onPressReview?: () => void;
  onPressPay?: () => void;
  isProviderView?: boolean;
}

export const BookingCard: React.FC<BookingCardProps> = ({
  booking,
  onPressDetails,
  onPressReschedule,
  onPressCancel,
  onPressReview,
  onPressPay,
  isProviderView = false,
}) => {
  const { colors, isDark } = useTheme();

  const id = booking.id || booking._id;
  const status = booking.status || 'PENDING';
  const serviceName = booking.serviceId?.name || booking.serviceName || 'Home Service';
  const date = booking.scheduledDate
    ? new Date(booking.scheduledDate.includes('-') ? booking.scheduledDate.replace(/-/g, '/') : booking.scheduledDate).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : 'Scheduled Date';
  const slot = booking.scheduledTimeSlot || booking.scheduledSlot || 'Slot TBD';
  const amount = booking.totalPrice || booking.totalAmount || booking.amount || 0;
  const isActive = ['PENDING', 'ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS'].includes(status);
  const isCompleted = status === 'COMPLETED';
  const isCancelled = status === 'CANCELLED';

  const getStatusVariant = () => {
    switch (status) {
      case 'COMPLETED':
        return 'completed';
      case 'CANCELLED':
        return 'cancelled';
      case 'IN_PROGRESS':
      case 'ON_THE_WAY':
        return 'rose';
      case 'ACCEPTED':
        return 'rose';
      case 'PENDING':
      default:
        return 'pending';
    }
  };

  return (
    <Card style={styles.card} onPress={onPressDetails} elevated>
      {/* Header: Order ID & Status */}
      <View style={styles.cardHeader}>
        <View style={styles.orderRefRow}>
          <Ionicons name="receipt-outline" size={14} color={colors.primary} style={{ marginRight: 6 }} />
          <Text style={[styles.orderNumber, { color: colors.textPrimary }]}>
            #{booking.bookingNumber || id.slice(-6).toUpperCase()}
          </Text>
        </View>
        <Badge label={status} variant={getStatusVariant()} />
      </View>

      {/* Service Name */}
      <Text style={[styles.serviceTitle, { color: colors.textPrimary }]} numberOfLines={1}>
        {serviceName}
      </Text>

      {/* Meta: Schedule & Address */}
      <View style={styles.metaRow}>
        <Ionicons name="calendar-outline" size={13} color={colors.textMuted} style={{ marginRight: 4 }} />
        <Text style={[styles.metaText, { color: colors.textSecondary }]}>
          {date} • {slot}
        </Text>
      </View>

      {booking.address ? (
        <View style={styles.metaRow}>
          <Ionicons name="location-outline" size={13} color={colors.textMuted} style={{ marginRight: 4 }} />
          <Text style={[styles.metaText, { color: colors.textMuted }]} numberOfLines={1}>
            {booking.address.street || booking.address.city || 'Doorstep Delivery'}
          </Text>
        </View>
      ) : null}

      {/* Completion OTP Banner (For active bookings) */}
      {isActive && booking.completionOtp && !isProviderView ? (
        <View
          style={[
            styles.otpBanner,
            {
              backgroundColor: isDark ? 'rgba(225, 29, 72, 0.15)' : '#FFF1F2',
              borderColor: isDark ? 'rgba(225, 29, 72, 0.3)' : '#FECDD3',
            },
          ]}
        >
          <View>
            <Text style={[styles.otpLabel, { color: colors.textMuted }]}>
              START / COMPLETION OTP
            </Text>
            <Text style={[styles.otpSub, { color: colors.textSecondary }]}>
              Share with specialist upon arrival
            </Text>
          </View>
          <Text style={[styles.otpCode, { color: colors.primary }]}>
            {booking.completionOtp}
          </Text>
        </View>
      ) : null}

      {/* Bottom Bar: Amount & Action Buttons */}
      <View
        style={[
          styles.cardFooter,
          { borderTopColor: isDark ? colors.border : colors.borderLight },
        ]}
      >
        <View>
          <Text style={[styles.amountLabel, { color: colors.textMuted }]}>TOTAL</Text>
          <Text style={[styles.amountValue, { color: colors.textPrimary }]}>
            ₹{amount}
          </Text>
        </View>

        <View style={styles.actionsGroup}>
          {/* Active Bookings Actions */}
          {isActive && !isProviderView ? (
            <>
              {onPressCancel ? (
                <TouchableOpacity
                  onPress={onPressCancel}
                  style={[styles.smallBtn, { borderColor: colors.border }]}
                >
                  <Text style={[styles.smallBtnText, { color: colors.danger }]}>Cancel</Text>
                </TouchableOpacity>
              ) : null}
              {onPressReschedule ? (
                <TouchableOpacity
                  onPress={onPressReschedule}
                  style={[styles.smallBtn, { borderColor: colors.border }]}
                >
                  <Text style={[styles.smallBtnText, { color: colors.textPrimary }]}>Reschedule</Text>
                </TouchableOpacity>
              ) : null}
            </>
          ) : null}

          {/* Completed Review Action */}
          {isCompleted && !booking.review && onPressReview && !isProviderView ? (
            <Button
              title="Rate Service"
              size="sm"
              variant="outline"
              onPress={onPressReview}
              style={{ height: 32 }}
            />
          ) : null}

          {/* Details CTA */}
          {onPressDetails ? (
            <Button
              title="Details"
              size="sm"
              variant="ghost"
              onPress={onPressDetails}
              style={{ height: 32, paddingHorizontal: 8 }}
            />
          ) : null}
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  orderRefRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  orderNumber: {
    fontFamily: 'monospace',
    fontWeight: '700',
    fontSize: 12,
  },
  serviceTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  metaText: {
    fontSize: 12,
    fontWeight: '500',
  },
  otpBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 8,
    marginBottom: 4,
  },
  otpLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  otpSub: {
    fontSize: 10,
    marginTop: 1,
  },
  otpCode: {
    fontSize: 16,
    fontWeight: '800',
    fontFamily: 'monospace',
    letterSpacing: 2,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    marginTop: 10,
    borderTopWidth: 1,
  },
  amountLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  amountValue: {
    fontSize: 16,
    fontWeight: '800',
  },
  actionsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  smallBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1,
  },
  smallBtnText: {
    fontSize: 11,
    fontWeight: '600',
  },
});

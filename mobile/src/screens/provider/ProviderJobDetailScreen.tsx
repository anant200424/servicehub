import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Linking,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useNavigation } from '../../navigation/NavigationContext';
import { useToast } from '../../context/ToastContext';
import { mobileApiRequest, formatApiError } from '../../services/apiClient';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/Badge';

export const ProviderJobDetailScreen: React.FC = () => {
  const { colors } = useTheme();
  const { params, goBack } = useNavigation();
  const { showToast } = useToast();

  const [job, setJob] = useState<any>(params?.job || {});
  const [otp, setOtp] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const jobId = job.id || job._id;
  const status = job.status || 'PENDING';
  const totalAmount = job.totalAmount || 499;
  const specialistPayout = Math.round(totalAmount * 0.85);
  const platformFee = totalAmount - specialistPayout;

  const handleUpdateStatus = async (nextStatus: string, completionOtp?: string) => {
    setIsUpdating(true);
    try {
      const payload: any = { status: nextStatus };
      if (completionOtp) {
        payload.otp = completionOtp.trim();
      }

      const res = await mobileApiRequest(`/bookings/${jobId}/status`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });

      if (res.success && res.data) {
        setJob(res.data);
        showToast(`Job status updated to ${nextStatus}`, 'success');
        if (nextStatus === 'COMPLETED') {
          Alert.alert(
            'Job Completed 🎉',
            `OTP verified successfully. Net payout of ₹${specialistPayout} has been credited to your earnings balance.`,
            [{ text: 'Done', onPress: () => goBack() }]
          );
        }
      } else {
        showToast(formatApiError(res), 'error');
      }
    } catch (e: any) {
      showToast(e.message || 'Status update failed', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCallCustomer = () => {
    const phone = job.customerId?.phone || job.customerPhone;
    if (phone) {
      Linking.openURL(`tel:${phone.replace(/\D/g, '')}`).catch(() => {
        Alert.alert('Customer Phone', `+91 ${phone}`);
      });
    } else {
      Alert.alert('Notice', 'Customer contact phone not available.');
    }
  };

  const handleOpenMaps = () => {
    const street = job.addressId?.street || '';
    const city = job.addressId?.city || 'Bengaluru';
    const query = encodeURIComponent(`${street}, ${city}`);
    const url = `https://www.google.com/maps/search/?api=1&query=${query}`;
    Linking.openURL(url).catch(() => {
      Alert.alert('Directions', `${street}, ${city}`);
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.headerBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => goBack()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Assignment #{job.bookingNumber}</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Status Stepper Header */}
        <Card style={styles.statusCard} elevated>
          <View style={styles.statusRow}>
            <View>
              <Text style={[styles.statusLabel, { color: colors.textMuted }]}>Current Job State</Text>
              <Text style={[styles.statusText, { color: colors.primary }]}>{status}</Text>
            </View>
            <Badge
              label={status}
              variant={status === 'COMPLETED' ? 'completed' : status === 'CANCELLED' ? 'cancelled' : 'info'}
            />
          </View>
          <Text style={[styles.serviceTitle, { color: colors.textPrimary }]}>
            {job.serviceId?.name || 'Home Care Service'}
          </Text>
          <Text style={[styles.scheduleTime, { color: colors.textSecondary }]}>
            Scheduled for {job.scheduledDate} ({job.scheduledTimeSlot})
          </Text>
        </Card>

        {/* Customer & Location Card */}
        <Card style={styles.detailCard} elevated>
          <Text style={[styles.cardHeading, { color: colors.textPrimary }]}>Customer & Doorstep Details</Text>

          <View style={styles.infoRow}>
            <Ionicons name="person-outline" size={16} color={colors.primary} style={{ marginRight: 8 }} />
            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Customer:</Text>
            <Text style={[styles.infoVal, { color: colors.textPrimary }]}>
              {job.customerId?.firstName || 'ServiceHub Customer'} {job.customerId?.lastName || ''}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={16} color={colors.primary} style={{ marginRight: 8 }} />
            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Address:</Text>
            <Text style={[styles.infoVal, { color: colors.textPrimary, flex: 1 }]}>
              {job.addressId?.street ? `${job.addressId.street}, ${job.addressId.city} ${job.addressId.postalCode || ''}` : 'Location provided in app'}
            </Text>
          </View>

          {job.notes ? (
            <View style={styles.infoRow}>
              <Ionicons name="document-text-outline" size={16} color={colors.info} style={{ marginRight: 8 }} />
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Notes:</Text>
              <Text style={[styles.infoVal, { color: colors.textPrimary, flex: 1 }]}>{job.notes}</Text>
            </View>
          ) : null}

          {/* Quick Action Buttons: Call & Maps */}
          <View style={styles.actionButtonsRow}>
            <TouchableOpacity
              style={[styles.quickActionBtn, { backgroundColor: colors.primaryLight }]}
              onPress={handleCallCustomer}
              activeOpacity={0.8}
            >
              <Ionicons name="call" size={16} color={colors.primary} />
              <Text style={[styles.quickActionText, { color: colors.primary }]}>Call Customer</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.quickActionBtn, { backgroundColor: colors.surfaceSubtle }]}
              onPress={handleOpenMaps}
              activeOpacity={0.8}
            >
              <Ionicons name="navigate-outline" size={16} color={colors.textPrimary} />
              <Text style={[styles.quickActionText, { color: colors.textPrimary }]}>Open Navigation</Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Payout Breakdown (85/15) */}
        <Card style={styles.detailCard} elevated>
          <Text style={[styles.cardHeading, { color: colors.textPrimary }]}>Authoritative Payout Breakdown</Text>
          <View style={styles.payoutRow}>
            <Text style={[styles.payoutLabel, { color: colors.textSecondary }]}>Gross Customer Billing</Text>
            <Text style={[styles.payoutVal, { color: colors.textPrimary }]}>₹{totalAmount}</Text>
          </View>
          <View style={styles.payoutRow}>
            <Text style={[styles.payoutLabel, { color: colors.textSecondary }]}>Platform Commission (15%)</Text>
            <Text style={[styles.payoutVal, { color: colors.textMuted }]}>- ₹{platformFee}</Text>
          </View>
          <View style={[styles.payoutDivider, { backgroundColor: colors.border }]} />
          <View style={styles.payoutRow}>
            <Text style={[styles.netPayoutLabel, { color: colors.textPrimary }]}>Your Net Earnings (85%)</Text>
            <Text style={[styles.netPayoutVal, { color: colors.success }]}>₹{specialistPayout}</Text>
          </View>
        </Card>

        {/* Action Controls Depending on Status */}
        {status === 'ACCEPTED' && (
          <View style={styles.stageActionContainer}>
            <Text style={[styles.stageInstruction, { color: colors.textSecondary }]}>
              Ready to travel to customer's doorstep? Tap below to notify customer you are en route.
            </Text>
            <TouchableOpacity
              style={[styles.primaryActionBtn, { backgroundColor: colors.primary }]}
              onPress={() => handleUpdateStatus('ON_THE_WAY')}
              disabled={isUpdating}
            >
              {isUpdating ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <>
                  <Ionicons name="bicycle-outline" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
                  <Text style={styles.primaryActionText}>Start Travel (On The Way)</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        {status === 'ON_THE_WAY' && (
          <View style={styles.stageActionContainer}>
            <Text style={[styles.stageInstruction, { color: colors.textSecondary }]}>
              Arrived at doorstep? Tap below to record arrival and begin service.
            </Text>
            <TouchableOpacity
              style={[styles.primaryActionBtn, { backgroundColor: colors.primary }]}
              onPress={() => handleUpdateStatus('IN_PROGRESS')}
              disabled={isUpdating}
            >
              {isUpdating ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <>
                  <Ionicons name="play-outline" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
                  <Text style={styles.primaryActionText}>Begin Doorstep Service</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        {status === 'IN_PROGRESS' && (
          <Card style={styles.otpCard} elevated>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
              <Ionicons name="key-outline" size={18} color={colors.primary} style={{ marginRight: 6 }} />
              <Text style={[styles.otpCardHeading, { color: colors.textPrimary }]}>
                Complete Job & Verify OTP
              </Text>
            </View>
            <Text style={[styles.otpInstructions, { color: colors.textSecondary }]}>
              Request the 4-digit completion OTP from the customer once the home service has been fully delivered and inspected.
            </Text>

            <TextInput
              style={[styles.otpInput, { color: colors.textPrimary, borderColor: colors.border, backgroundColor: colors.surface }]}
              placeholder="Enter 4-Digit OTP"
              placeholderTextColor={colors.textMuted}
              value={otp}
              onChangeText={setOtp}
              keyboardType="numeric"
              maxLength={6}
            />

            <TouchableOpacity
              style={[
                styles.primaryActionBtn,
                { backgroundColor: otp.trim().length >= 4 ? colors.success : colors.textMuted },
              ]}
              onPress={() => handleUpdateStatus('COMPLETED', otp)}
              disabled={isUpdating || otp.trim().length < 4}
            >
              {isUpdating ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <>
                  <Ionicons name="checkmark-done" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
                  <Text style={styles.primaryActionText}>Verify OTP & Finish Job</Text>
                </>
              )}
            </TouchableOpacity>
          </Card>
        )}

        {status === 'COMPLETED' && (
          <Card style={[styles.completedCard, { backgroundColor: colors.surfaceSubtle }]}>
            <Ionicons name="checkmark-circle" size={40} color={colors.success} />
            <Text style={[styles.completedTitle, { color: colors.textPrimary }]}>Job Completed Successfully</Text>
            <Text style={[styles.completedSub, { color: colors.textSecondary }]}>
              OTP verified. Net payout of ₹{specialistPayout} has been added to your earnings ledger.
            </Text>
          </Card>
        )}
      </ScrollView>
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
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  statusCard: {
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusLabel: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  statusText: {
    fontSize: 16,
    fontWeight: '800',
  },
  serviceTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4,
  },
  scheduleTime: {
    fontSize: 12,
  },
  detailCard: {
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
  },
  cardHeading: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 10,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginRight: 6,
  },
  infoVal: {
    fontSize: 12,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  quickActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: '700',
  },
  payoutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 4,
  },
  payoutLabel: {
    fontSize: 12,
  },
  payoutVal: {
    fontSize: 12,
    fontWeight: '600',
  },
  payoutDivider: {
    height: 1,
    marginVertical: 8,
  },
  netPayoutLabel: {
    fontSize: 14,
    fontWeight: '800',
  },
  netPayoutVal: {
    fontSize: 16,
    fontWeight: '800',
  },
  stageActionContainer: {
    marginTop: 10,
  },
  stageInstruction: {
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 10,
    textAlign: 'center',
  },
  primaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
  },
  primaryActionText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  otpCard: {
    padding: 16,
    borderRadius: 14,
    marginTop: 10,
  },
  otpCardHeading: {
    fontSize: 14,
    fontWeight: '700',
  },
  otpInstructions: {
    fontSize: 11,
    lineHeight: 16,
    marginBottom: 12,
  },
  otpInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 4,
    marginBottom: 14,
  },
  completedCard: {
    alignItems: 'center',
    padding: 24,
    borderRadius: 14,
    marginTop: 10,
  },
  completedTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 10,
  },
  completedSub: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 16,
  },
});

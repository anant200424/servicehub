import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Modal,
  TextInput,
  TouchableOpacity,
  Linking,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Shadows } from '../theme/colors';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { mobileApiRequest } from '../services/apiClient';

export const ProviderJobsScreen: React.FC = () => {
  const [jobs, setJobs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [completingJob, setCompletingJob] = useState<any>(null);
  const [mobileOtp, setMobileOtp] = useState('');

  const fetchJobs = async () => {
    try {
      const res = await mobileApiRequest('/bookings?limit=25');
      if (res.success && res.data) {
        setJobs(res.data);
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    setIsLoading(true);
    fetchJobs();
  }, []);

  const onRefresh = () => {
    setIsRefreshing(true);
    fetchJobs();
  };

  const handleUpdateStatus = async (bookingId: string, status: string, otp?: string) => {
    setIsUpdating(true);
    try {
      const bodyPayload: any = { status };
      if (otp) bodyPayload.otp = otp;

      const res = await mobileApiRequest(`/bookings/${bookingId}/status`, {
        method: 'PATCH',
        body: JSON.stringify(bodyPayload),
      });

      if (res.success) {
        Alert.alert('Status Updated', `Booking status transitioned to ${status}.`);
        setCompletingJob(null);
        setMobileOtp('');
        fetchJobs();
      } else {
        Alert.alert('Error', res.error?.message || 'Status transition failed');
      }
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCallCustomer = (phone?: string) => {
    if (!phone) return;
    const cleanPhone = phone.replace(/\D/g, '');
    Linking.openURL(`tel:${cleanPhone}`).catch(() => {
      Alert.alert('Notice', `Customer phone: +91 ${phone}`);
    });
  };

  const renderJob = ({ item }: { item: any }) => {
    const id = item.id || item._id;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="receipt-outline" size={14} color={Colors.primary} style={{ marginRight: 5 }} />
            <Text style={styles.bookingNumber}>#{item.bookingNumber}</Text>
          </View>
          <Badge
            label={item.status}
            variant={item.status === 'COMPLETED' ? 'completed' : 'rose'}
          />
        </View>

        <Text style={styles.serviceName}>{item.serviceId?.name || 'Assigned Home Service'}</Text>

        {/* Customer Details Box */}
        <View style={styles.customerBox}>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
              <Ionicons name="person" size={13} color={Colors.textSecondary} style={{ marginRight: 5 }} />
              <Text style={styles.customerName}>
                {item.customerId?.firstName} {item.customerId?.lastName}
              </Text>
            </View>
            <Text style={styles.customerPhone}>+91 {item.customerId?.phone || 'N/A'}</Text>
          </View>

          {item.customerId?.phone && (
            <TouchableOpacity
              style={styles.callButton}
              onPress={() => handleCallCustomer(item.customerId?.phone)}
              activeOpacity={0.7}
            >
              <Ionicons name="call" size={14} color={Colors.primary} style={{ marginRight: 4 }} />
              <Text style={styles.callButtonText}>Call</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Schedule & Address */}
        <View style={styles.metaRow}>
          <View style={styles.metaPill}>
            <Ionicons name="calendar-outline" size={12} color={Colors.textSecondary} style={{ marginRight: 4 }} />
            <Text style={styles.metaText}>{item.scheduledDate}</Text>
          </View>
          <View style={styles.metaPill}>
            <Ionicons name="time-outline" size={12} color={Colors.textSecondary} style={{ marginRight: 4 }} />
            <Text style={styles.metaText}>{item.scheduledTimeSlot}</Text>
          </View>
        </View>

        {item.addressId && (
          <View style={styles.addressRow}>
            <Ionicons name="location" size={14} color={Colors.primary} style={{ marginRight: 6, marginTop: 1 }} />
            <Text style={styles.addressText} numberOfLines={2}>
              {item.addressId.street}, {item.addressId.city}
            </Text>
          </View>
        )}

        {item.notes ? (
          <View style={styles.notesBox}>
            <Ionicons name="information-circle-outline" size={14} color={Colors.info} style={{ marginRight: 6 }} />
            <Text style={styles.notesText} numberOfLines={2}>Note: "{item.notes}"</Text>
          </View>
        ) : null}

        {/* State Machine Transition Actions */}
        <View style={styles.actions}>
          {item.status === 'PENDING' && (
            <Button
              title="Accept Appointment"
              size="sm"
              icon={<Ionicons name="checkmark-circle-outline" size={15} color="#FFFFFF" />}
              isLoading={isUpdating}
              onPress={() => handleUpdateStatus(id, 'ACCEPTED')}
            />
          )}

          {item.status === 'ACCEPTED' && (
            <Button
              title="Mark as On The Way"
              size="sm"
              icon={<Ionicons name="navigate-outline" size={15} color="#FFFFFF" />}
              isLoading={isUpdating}
              onPress={() => handleUpdateStatus(id, 'ON_THE_WAY')}
            />
          )}

          {item.status === 'ON_THE_WAY' && (
            <Button
              title="Start Service Now"
              size="sm"
              icon={<Ionicons name="construct-outline" size={15} color="#FFFFFF" />}
              isLoading={isUpdating}
              onPress={() => handleUpdateStatus(id, 'IN_PROGRESS')}
            />
          )}

          {item.status === 'IN_PROGRESS' && (
            <Button
              title="Complete Job (Verify OTP)"
              size="sm"
              icon={<Ionicons name="key-outline" size={15} color="#FFFFFF" />}
              isLoading={isUpdating}
              onPress={() => {
                setCompletingJob(item);
                setMobileOtp('');
              }}
            />
          )}

          {item.status === 'COMPLETED' && (
            <View style={styles.completedBadgeRow}>
              <Ionicons name="checkmark-circle" size={16} color={Colors.success} style={{ marginRight: 6 }} />
              <Text style={styles.completedText}>
                Job Completed & Verified • Payout: ₹{item.totalAmount}
              </Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Provider Dispatch Console</Text>
          <Text style={styles.subtitle}>Manage your incoming appointments & doorstep completions</Text>
        </View>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={Colors.primary} size="large" />
          <Text style={styles.loadingText}>Fetching assigned appointments...</Text>
        </View>
      ) : jobs.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconCircle}>
            <Ionicons name="briefcase-outline" size={38} color={Colors.textMuted} />
          </View>
          <Text style={styles.emptyTitle}>No Assigned Jobs</Text>
          <Text style={styles.emptyText}>
            You currently have no incoming service assignments. As soon as a customer books in your coverage area, new jobs will appear here.
          </Text>
        </View>
      ) : (
        <FlatList
          data={jobs}
          keyExtractor={(item) => item.id || item._id}
          renderItem={renderJob}
          contentContainerStyle={{ paddingBottom: 28 }}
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

      {/* Customer Doorstep OTP Modal */}
      <Modal
        visible={!!completingJob}
        transparent
        animationType="fade"
        onRequestClose={() => setCompletingJob(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.otpIconCircle}>
              <Ionicons name="key" size={26} color={Colors.primary} />
            </View>
            <Text style={styles.modalTitle}>Enter Doorstep OTP</Text>
            <Text style={styles.modalDesc}>
              Ask customer <Text style={{ fontWeight: '800', color: Colors.textPrimary }}>{completingJob?.customerId?.firstName}</Text> for their 4-digit completion code to verify job completion.
            </Text>

            <TextInput
              style={styles.otpInput}
              value={mobileOtp}
              onChangeText={(t) => setMobileOtp(t.replace(/\D/g, ''))}
              maxLength={4}
              keyboardType="number-pad"
              placeholder="••••"
              placeholderTextColor={Colors.textMuted}
              selectionColor={Colors.primary}
            />

            <View style={styles.modalBtnRow}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalCancelBtn]}
                onPress={() => setCompletingJob(null)}
                activeOpacity={0.7}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.modalBtn,
                  styles.modalSubmitBtn,
                  { opacity: mobileOtp.length === 4 && !isUpdating ? 1 : 0.5 },
                ]}
                disabled={mobileOtp.length !== 4 || isUpdating}
                onPress={() => handleUpdateStatus(completingJob.id || completingJob._id, 'COMPLETED', mobileOtp)}
                activeOpacity={0.8}
              >
                <Text style={styles.modalSubmitText}>
                  {isUpdating ? 'Verifying...' : 'Verify & Complete'}
                </Text>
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
  header: { marginBottom: 16 },
  title: { fontSize: 22, fontWeight: '900', color: Colors.textPrimary, letterSpacing: -0.3 },
  subtitle: { fontSize: 12, color: Colors.textSecondary, marginTop: 3 },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 60,
  },
  loadingText: { fontSize: 13, color: Colors.textMuted, marginTop: 12 },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
    marginBottom: 14,
    ...Shadows.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  bookingNumber: { fontSize: 13, fontWeight: '800', color: Colors.primary },
  serviceName: { fontSize: 17, fontWeight: '800', color: Colors.textPrimary, marginBottom: 8, letterSpacing: -0.2 },

  customerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginBottom: 10,
  },
  customerName: { fontSize: 13, fontWeight: '700', color: Colors.textPrimary },
  customerPhone: { fontSize: 11, color: Colors.textMuted, marginTop: 1 },
  callButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
  },
  callButtonText: { fontSize: 12, fontWeight: '700', color: Colors.primary },

  metaRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  metaText: { fontSize: 11, color: Colors.textSecondary, fontWeight: '600' },

  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  addressText: { fontSize: 12, color: Colors.textSecondary, flex: 1, lineHeight: 17 },

  notesBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.infoBg,
    padding: 8,
    borderRadius: 8,
    marginBottom: 10,
  },
  notesText: { fontSize: 11, color: Colors.infoText, flex: 1 },

  actions: {
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    paddingTop: 12,
    marginTop: 4,
  },
  completedBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.successBg,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.successBorder,
  },
  completedText: { color: Colors.successText, fontWeight: '700', fontSize: 12 },

  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
    padding: 32,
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

  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.backdrop,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: Colors.surface,
    borderRadius: 22,
    padding: 24,
    alignItems: 'center',
    ...Shadows.lg,
  },
  otpIconCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  modalTitle: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary, marginBottom: 6 },
  modalDesc: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 18,
  },
  otpInput: {
    width: 200,
    height: 56,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: Colors.primary,
    textAlign: 'center',
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 10,
    color: Colors.textPrimary,
    backgroundColor: '#F8FAFC',
  },
  modalBtnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
    width: '100%',
  },
  modalBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelBtn: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modalCancelText: { color: Colors.textSecondary, fontWeight: '700', fontSize: 13 },
  modalSubmitBtn: {
    backgroundColor: Colors.primary,
    ...Shadows.primaryGlow,
  },
  modalSubmitText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
});

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Switch,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useNavigation } from '../../navigation/NavigationContext';
import { useToast } from '../../context/ToastContext';
import { mobileApiRequest, formatApiError } from '../../services/apiClient';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/Badge';
import { DiagnosticModal } from '../../components/common/DiagnosticModal';

export const ProviderHomeScreen: React.FC = () => {
  const { colors } = useTheme();
  const { user } = useAuth();
  const { navigate, setActiveTab } = useNavigation();
  const { showToast } = useToast();

  const [isOnline, setIsOnline] = useState(true);
  const [jobs, setJobs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isTogglingDuty, setIsTogglingDuty] = useState(false);
  const [isDiagnosticOpen, setIsDiagnosticOpen] = useState(false);

  const fetchJobs = async () => {
    try {
      const res = await mobileApiRequest('/bookings?limit=30');
      if (res.success && Array.isArray(res.data)) {
        setJobs(res.data);
      }
    } catch (e) {
      console.warn('Failed loading provider jobs', e);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const onRefresh = () => {
    setIsRefreshing(true);
    fetchJobs();
  };

  const handleToggleOnline = async (val: boolean) => {
    setIsTogglingDuty(true);
    try {
      const res = await mobileApiRequest('/providers/status', {
        method: 'PATCH',
        body: JSON.stringify({ isAvailable: val }),
      });

      if (res.success) {
        setIsOnline(val);
        showToast(val ? 'You are now ONLINE for assignments' : 'You are now OFFLINE', 'info');
      } else {
        // Optimistically keep or notify
        setIsOnline(val);
      }
    } catch (e) {
      setIsOnline(val);
    } finally {
      setIsTogglingDuty(false);
    }
  };

  // Compute metrics
  const activeJobs = jobs.filter((j) => ['ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS'].includes(j.status));
  const completedToday = jobs.filter((j) => j.status === 'COMPLETED').length;
  const grossVolume = jobs
    .filter((j) => j.status === 'COMPLETED')
    .reduce((sum, j) => sum + (j.totalAmount || 0), 0);
  const specialistEarnings = Math.round(grossVolume * 0.85); // 85% specialist payout

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Top Header Bar */}
      <View style={[styles.headerBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <View>
          <Text style={[styles.headerGreeting, { color: colors.textSecondary }]}>Specialist Workforce</Text>
          <Text style={[styles.headerName, { color: colors.textPrimary }]}>
            {user?.businessName || `${user?.firstName || 'Certified'} ${user?.lastName || 'Specialist'}`}
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.diagBtn, { backgroundColor: colors.surfaceSubtle }]}
          onPress={() => setIsDiagnosticOpen(true)}
          activeOpacity={0.7}
        >
          <Ionicons name="pulse" size={18} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={[colors.primary]} />}
      >
        {/* Online / Offline Duty Banner */}
        <Card style={styles.dutyCard} elevated>
          <View style={styles.dutyRow}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View
                style={[
                  styles.dutyDot,
                  { backgroundColor: isOnline ? colors.success : colors.textMuted },
                ]}
              />
              <View>
                <Text style={[styles.dutyStatusTitle, { color: colors.textPrimary }]}>
                  {isOnline ? 'Online • Available for Jobs' : 'Offline • Duty Paused'}
                </Text>
                <Text style={[styles.dutyStatusSub, { color: colors.textSecondary }]}>
                  {isOnline ? 'Receiving doorstep dispatch requests' : 'Toggle on to resume assignments'}
                </Text>
              </View>
            </View>
            <Switch
              value={isOnline}
              onValueChange={handleToggleOnline}
              disabled={isTogglingDuty}
              trackColor={{ false: '#D1D5DB', true: colors.success }}
              thumbColor="#FFFFFF"
            />
          </View>
        </Card>

        {/* Today's Key Metrics Overview */}
        <View style={[styles.metricsGrid, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.metricCell}>
            <Text style={[styles.metricNumber, { color: colors.primary }]}>{activeJobs.length}</Text>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Active Jobs</Text>
          </View>
          <View style={[styles.metricDivider, { backgroundColor: colors.border }]} />
          <View style={styles.metricCell}>
            <Text style={[styles.metricNumber, { color: colors.success }]}>{completedToday}</Text>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Completed</Text>
          </View>
          <View style={[styles.metricDivider, { backgroundColor: colors.border }]} />
          <TouchableOpacity
            style={styles.metricCell}
            onPress={() => setActiveTab('EARNINGS')}
            activeOpacity={0.7}
          >
            <Text style={[styles.metricNumber, { color: colors.textPrimary }]}>₹{specialistEarnings}</Text>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Net Earnings (85%)</Text>
          </TouchableOpacity>
        </View>

        {/* Section: Ongoing Active Assignments */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Active Assignments</Text>
          <Badge label={`${activeJobs.length} In Progress`} variant={activeJobs.length > 0 ? 'rose' : 'neutral'} />
        </View>

        {activeJobs.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Ionicons name="checkbox-outline" size={32} color={colors.textMuted} />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No Pending Assignments</Text>
            <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
              {isOnline
                ? 'You are online. New dispatch requests will show here in real time.'
                : 'Switch duty to Online to receive customer requests.'}
            </Text>
          </Card>
        ) : (
          activeJobs.map((job) => {
            const id = job.id || job._id;
            return (
              <Card key={id} style={styles.jobCard} elevated>
                <View style={styles.jobHeader}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="receipt-outline" size={14} color={colors.primary} style={{ marginRight: 4 }} />
                    <Text style={[styles.jobBookingNum, { color: colors.textPrimary }]}>#{job.bookingNumber}</Text>
                  </View>
                  <Badge label={job.status} variant="info" />
                </View>

                <Text style={[styles.jobServiceTitle, { color: colors.textPrimary }]}>
                  {job.serviceId?.name || 'Home Care Service'}
                </Text>

                <View style={styles.jobMetaRow}>
                  <Ionicons name="location-outline" size={14} color={colors.textSecondary} style={{ marginRight: 4 }} />
                  <Text style={[styles.jobAddress, { color: colors.textSecondary }]} numberOfLines={1}>
                    {job.addressId?.street ? `${job.addressId.street}, ${job.addressId.city}` : 'Doorstep Service Address'}
                  </Text>
                </View>

                <View style={styles.jobMetaRow}>
                  <Ionicons name="time-outline" size={14} color={colors.textSecondary} style={{ marginRight: 4 }} />
                  <Text style={[styles.jobTime, { color: colors.textSecondary }]}>
                    {job.scheduledDate} • {job.scheduledTimeSlot}
                  </Text>
                </View>

                <View style={styles.jobFooter}>
                  <View>
                    <Text style={[styles.payoutLabel, { color: colors.textMuted }]}>Specialist Payout (85%)</Text>
                    <Text style={[styles.payoutAmount, { color: colors.success }]}>
                      ₹{Math.round((job.totalAmount || 499) * 0.85)}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.manageJobBtn, { backgroundColor: colors.primary }]}
                    onPress={() => navigate('JOB_DETAIL', { job })}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.manageJobBtnText}>Manage & Complete</Text>
                    <Ionicons name="arrow-forward" size={14} color="#FFFFFF" style={{ marginLeft: 4 }} />
                  </TouchableOpacity>
                </View>
              </Card>
            );
          })
        )}

        {/* Trust & Escrow Handover Note */}
        <View style={[styles.escrowNotice, { backgroundColor: colors.surfaceSubtle, borderColor: colors.border }]}>
          <Ionicons name="shield-checkmark" size={18} color={colors.primary} style={{ marginRight: 8, marginTop: 2 }} />
          <Text style={[styles.escrowText, { color: colors.textSecondary }]}>
            <Text style={{ fontWeight: '700', color: colors.textPrimary }}>Escrow Guarantee: </Text>
            Collect customer's 4-digit completion OTP upon finishing work. Submitting the OTP verifies the job and releases instant payout to your earnings ledger.
          </Text>
        </View>
      </ScrollView>

      {/* Network Diagnostic Modal */}
      <DiagnosticModal visible={isDiagnosticOpen} onClose={() => setIsDiagnosticOpen(false)} />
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
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  headerGreeting: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  headerName: {
    fontSize: 16,
    fontWeight: '800',
  },
  diagBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  dutyCard: {
    padding: 14,
    borderRadius: 14,
    marginBottom: 14,
  },
  dutyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dutyDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  dutyStatusTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  dutyStatusSub: {
    fontSize: 11,
    marginTop: 2,
  },
  metricsGrid: {
    flexDirection: 'row',
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 12,
    marginBottom: 16,
  },
  metricCell: {
    flex: 1,
    alignItems: 'center',
  },
  metricNumber: {
    fontSize: 18,
    fontWeight: '800',
  },
  metricLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
  },
  metricDivider: {
    width: 1,
    height: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  emptyCard: {
    alignItems: 'center',
    padding: 24,
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 8,
  },
  emptySub: {
    fontSize: 11,
    marginTop: 4,
    textAlign: 'center',
  },
  jobCard: {
    padding: 14,
    borderRadius: 14,
    marginBottom: 12,
  },
  jobHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  jobBookingNum: {
    fontSize: 12,
    fontWeight: '700',
  },
  jobServiceTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 6,
  },
  jobMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  jobAddress: {
    fontSize: 11,
    flex: 1,
  },
  jobTime: {
    fontSize: 11,
  },
  jobFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E5E7EB',
  },
  payoutLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
  payoutAmount: {
    fontSize: 15,
    fontWeight: '800',
  },
  manageJobBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  manageJobBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  escrowNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginTop: 6,
  },
  escrowText: {
    fontSize: 11,
    lineHeight: 16,
    flex: 1,
  },
});

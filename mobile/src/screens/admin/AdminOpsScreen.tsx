import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { mobileApiRequest, checkApiHealth } from '../../services/apiClient';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/Badge';
import { DiagnosticModal } from '../../components/common/DiagnosticModal';

export const AdminOpsScreen: React.FC = () => {
  const { colors } = useTheme();
  const { logout } = useAuth();

  const [bookings, setBookings] = useState<any[]>([]);
  const [healthStatus, setHealthStatus] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isDiagnosticOpen, setIsDiagnosticOpen] = useState(false);

  const fetchOpsData = async () => {
    try {
      const [bookRes, healthRes] = await Promise.all([
        mobileApiRequest('/bookings?limit=20'),
        checkApiHealth(),
      ]);

      if (bookRes.success && Array.isArray(bookRes.data)) {
        setBookings(bookRes.data);
      }
      setHealthStatus(healthRes);
    } catch (e) {
      console.warn('Ops data load error', e);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOpsData();
  }, []);

  const onRefresh = () => {
    setIsRefreshing(true);
    fetchOpsData();
  };

  const activeCount = bookings.filter((b) =>
    ['PENDING', 'ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS'].includes(b.status)
  ).length;

  const completedCount = bookings.filter((b) => b.status === 'COMPLETED').length;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.headerBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <View>
          <Text style={[styles.headerRole, { color: colors.primary }]}>OPERATIONS CONTROL</Text>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>ServiceHub Enterprise Admin</Text>
        </View>

        <TouchableOpacity
          style={[styles.diagButton, { backgroundColor: colors.primaryLight }]}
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
        {/* System Health Card */}
        <Card style={styles.healthCard} elevated>
          <View style={styles.healthHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: healthStatus?.healthy ? colors.success : colors.warning },
                ]}
              />
              <Text style={[styles.healthTitle, { color: colors.textPrimary }]}>
                {healthStatus?.healthy ? 'All Systems Operational' : 'Checking Infrastructure...'}
              </Text>
            </View>
            <Badge
              label={healthStatus?.healthy ? `${healthStatus.latencyMs}ms` : 'Probing'}
              variant={healthStatus?.healthy ? 'completed' : 'info'}
            />
          </View>
          <Text style={[styles.healthUrl, { color: colors.textSecondary }]} numberOfLines={1}>
            API: {healthStatus?.testedUrl || 'Resolving backend endpoint...'}
          </Text>
        </Card>

        {/* Operational Metrics Grid */}
        <View style={styles.metricsGrid}>
          <Card style={styles.metricCell}>
            <Ionicons name="pulse-outline" size={20} color={colors.primary} />
            <Text style={[styles.metricVal, { color: colors.textPrimary }]}>{activeCount}</Text>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Active Dispatches</Text>
          </Card>

          <Card style={styles.metricCell}>
            <Ionicons name="checkmark-done" size={20} color={colors.success} />
            <Text style={[styles.metricVal, { color: colors.textPrimary }]}>{completedCount}</Text>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Completed Services</Text>
          </Card>

          <Card style={styles.metricCell}>
            <Ionicons name="layers-outline" size={20} color={colors.info} />
            <Text style={[styles.metricVal, { color: colors.textPrimary }]}>0</Text>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>DLQ Failures</Text>
          </Card>

          <Card style={styles.metricCell}>
            <Ionicons name="shield-checkmark-outline" size={20} color={colors.primary} />
            <Text style={[styles.metricVal, { color: colors.textPrimary }]}>100%</Text>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Aadhaar Cleared</Text>
          </Card>
        </View>

        {/* Real-Time Booking Stream */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Recent Booking Telemetry</Text>
          <Text style={[styles.sectionCount, { color: colors.textMuted }]}>{bookings.length} recorded</Text>
        </View>

        {isLoading ? (
          <ActivityIndicator size="small" color={colors.primary} style={{ marginTop: 20 }} />
        ) : (
          bookings.slice(0, 15).map((b) => (
            <Card key={b.id || b._id} style={styles.bookingRow}>
              <View style={styles.bookingHeader}>
                <Text style={[styles.bookingNum, { color: colors.textPrimary }]}>#{b.bookingNumber}</Text>
                <Badge
                  label={b.status}
                  variant={
                    b.status === 'COMPLETED'
                      ? 'completed'
                      : b.status === 'CANCELLED'
                      ? 'cancelled'
                      : 'info'
                  }
                />
              </View>
              <Text style={[styles.serviceName, { color: colors.textSecondary }]}>
                {b.serviceId?.name || 'Home Service'} • ₹{b.totalAmount || 499}
              </Text>
              <Text style={[styles.metaText, { color: colors.textMuted }]}>
                {b.addressId?.city || 'Bengaluru'} • {b.scheduledDate} ({b.scheduledTimeSlot})
              </Text>
            </Card>
          ))
        )}

        {/* Sign Out */}
        <TouchableOpacity
          style={[styles.signOutBtn, { borderColor: colors.danger }]}
          onPress={() => {
            Alert.alert('Sign Out', 'Sign out of Enterprise Admin?', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Sign Out', style: 'destructive', onPress: () => logout() },
            ]);
          }}
          activeOpacity={0.8}
        >
          <Ionicons name="log-out-outline" size={18} color={colors.danger} style={{ marginRight: 8 }} />
          <Text style={[styles.signOutText, { color: colors.danger }]}>Sign Out of Admin Control</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Diagnostic Modal */}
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
  headerRole: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  diagButton: {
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
  healthCard: {
    padding: 14,
    borderRadius: 14,
    marginBottom: 14,
  },
  healthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  healthTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  healthUrl: {
    fontSize: 10,
    marginTop: 2,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  metricCell: {
    width: '48%',
    padding: 12,
    borderRadius: 12,
  },
  metricVal: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 4,
  },
  metricLabel: {
    fontSize: 11,
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  sectionCount: {
    fontSize: 11,
  },
  bookingRow: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  bookingNum: {
    fontSize: 12,
    fontWeight: '700',
  },
  serviceName: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 2,
  },
  metaText: {
    fontSize: 10,
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 12,
    marginTop: 16,
  },
  signOutText: {
    fontSize: 13,
    fontWeight: '700',
  },
});

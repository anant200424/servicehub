import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { mobileApiRequest } from '../../services/apiClient';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/Badge';
import { EmptyState } from '../../components/common/EmptyState';

export const ProviderEarningsScreen: React.FC = () => {
  const { colors } = useTheme();

  const [bookings, setBookings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchEarningsData = async () => {
    try {
      const res = await mobileApiRequest('/bookings?status=COMPLETED&limit=50');
      if (res.success && Array.isArray(res.data)) {
        setBookings(res.data);
      }
    } catch (e) {
      console.warn('Failed to load earnings', e);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchEarningsData();
  }, []);

  const onRefresh = () => {
    setIsRefreshing(true);
    fetchEarningsData();
  };

  const totalGross = bookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
  const totalNet = Math.round(totalGross * 0.85); // 85% specialist share
  const totalCommission = totalGross - totalNet; // 15% platform fee

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.headerBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Earnings & Escrow Ledger</Text>
      </View>

      <FlatList
        data={bookings}
        keyExtractor={(item, idx) => item.id || item._id || String(idx)}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={[colors.primary]} />
        }
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <>
            {/* Net Balance Overview Card */}
            <Card style={styles.balanceCard} elevated>
              <Text style={[styles.balanceSub, { color: colors.textMuted }]}>TOTAL NET EARNINGS (85%)</Text>
              <Text style={[styles.balanceNumber, { color: colors.primary }]}>₹{totalNet}</Text>

              <View style={[styles.splitGrid, { backgroundColor: colors.surfaceSubtle }]}>
                <View style={styles.splitItem}>
                  <Text style={[styles.splitLabel, { color: colors.textMuted }]}>Gross Services</Text>
                  <Text style={[styles.splitVal, { color: colors.textPrimary }]}>₹{totalGross}</Text>
                </View>
                <View style={[styles.splitDivider, { backgroundColor: colors.border }]} />
                <View style={styles.splitItem}>
                  <Text style={[styles.splitLabel, { color: colors.textMuted }]}>Platform Fee (15%)</Text>
                  <Text style={[styles.splitVal, { color: colors.danger }]}>- ₹{totalCommission}</Text>
                </View>
                <View style={[styles.splitDivider, { backgroundColor: colors.border }]} />
                <View style={styles.splitItem}>
                  <Text style={[styles.splitLabel, { color: colors.textMuted }]}>Completed Jobs</Text>
                  <Text style={[styles.splitVal, { color: colors.success }]}>{bookings.length}</Text>
                </View>
              </View>
            </Card>

            {/* Payout Policy Explainer */}
            <View style={[styles.policyNotice, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Ionicons name="shield-checkmark" size={16} color={colors.primary} style={{ marginRight: 8, marginTop: 1 }} />
              <Text style={[styles.policyText, { color: colors.textSecondary }]}>
                <Text style={{ fontWeight: '700', color: colors.textPrimary }}>Weekly Bank Settlement: </Text>
                Escrow funds are disbursed automatically every Monday to your verified UPI/bank account without manual withdrawal requests.
              </Text>
            </View>

            <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>Completed Job Receipts</Text>
          </>
        }
        renderItem={({ item }) => {
          const gross = item.totalAmount || 499;
          const net = Math.round(gross * 0.85);

          return (
            <Card style={styles.receiptCard}>
              <View style={styles.receiptHeader}>
                <View>
                  <Text style={[styles.receiptBookingNum, { color: colors.textPrimary }]}>
                    #{item.bookingNumber}
                  </Text>
                  <Text style={[styles.receiptDate, { color: colors.textMuted }]}>
                    {item.completedAt ? new Date(item.completedAt).toLocaleDateString() : item.scheduledDate}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={[styles.receiptNet, { color: colors.success }]}>+ ₹{net}</Text>
                  <Text style={[styles.receiptGross, { color: colors.textMuted }]}>Gross: ₹{gross}</Text>
                </View>
              </View>
              <Text style={[styles.receiptService, { color: colors.textSecondary }]}>
                {item.serviceId?.name || 'Completed Doorstep Service'}
              </Text>
              <View style={styles.receiptFooter}>
                <Badge label="Escrow Settled" variant="completed" />
                <Text style={[styles.otpHandoverText, { color: colors.textMuted }]}>
                  OTP Verified
                </Text>
              </View>
            </Card>
          );
        }}
        ListEmptyComponent={
          !isLoading ? (
            <EmptyState
              title="No Completed Jobs Yet"
              description="Complete assigned doorstep services and submit customer OTPs to build your earnings."
              icon="wallet-outline"
            />
          ) : (
            <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 24 }} />
          )
        }
      />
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
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },
  balanceCard: {
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  balanceSub: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  balanceNumber: {
    fontSize: 32,
    fontWeight: '800',
    marginVertical: 4,
  },
  splitGrid: {
    flexDirection: 'row',
    width: '100%',
    borderRadius: 12,
    paddingVertical: 10,
    marginTop: 12,
  },
  splitItem: {
    flex: 1,
    alignItems: 'center',
  },
  splitLabel: {
    fontSize: 9,
    fontWeight: '600',
  },
  splitVal: {
    fontSize: 13,
    fontWeight: '800',
    marginTop: 2,
  },
  splitDivider: {
    width: 1,
    height: 24,
  },
  policyNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 16,
  },
  policyText: {
    fontSize: 11,
    lineHeight: 16,
    flex: 1,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 10,
  },
  receiptCard: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  receiptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  receiptBookingNum: {
    fontSize: 13,
    fontWeight: '700',
  },
  receiptDate: {
    fontSize: 10,
  },
  receiptNet: {
    fontSize: 14,
    fontWeight: '800',
  },
  receiptGross: {
    fontSize: 10,
  },
  receiptService: {
    fontSize: 11,
    marginBottom: 8,
  },
  receiptFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  otpHandoverText: {
    fontSize: 10,
    fontWeight: '600',
  },
});

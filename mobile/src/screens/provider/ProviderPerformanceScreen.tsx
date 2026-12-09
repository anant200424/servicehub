import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/Badge';

export const ProviderPerformanceScreen: React.FC = () => {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.headerBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Performance & Quality Score</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Quality Score Hero Card */}
        <Card style={styles.scoreHeroCard} elevated>
          <View style={[styles.scoreCircle, { backgroundColor: colors.primaryLight, borderColor: colors.primaryBorder }]}>
            <Text style={[styles.scoreNumber, { color: colors.primary }]}>98</Text>
            <Text style={[styles.scoreTotal, { color: colors.textMuted }]}>/ 100</Text>
          </View>

          <Text style={[styles.scoreRank, { color: colors.textPrimary }]}>Master Certified Specialist</Text>
          <Text style={[styles.scoreSub, { color: colors.textSecondary }]}>
            Top 5% performer across city network • Highest dispatch priority
          </Text>

          <View style={styles.badgeRow}>
            <Badge label="Aadhaar Verified" variant="completed" />
            <Badge label="Police Clearance Passed" variant="rose" />
            <Badge label="Zero Rework Claims" variant="info" />
          </View>
        </Card>

        {/* Breakdown Metric Tiles */}
        <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>Operational Quality Metrics</Text>
        <View style={styles.metricsGrid}>
          <Card style={styles.metricCard}>
            <Ionicons name="time" size={24} color={colors.primary} />
            <Text style={[styles.metricVal, { color: colors.textPrimary }]}>98.6%</Text>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>On-Time Arrival</Text>
            <Text style={[styles.metricSub, { color: colors.textMuted }]}>Arrival within slot</Text>
          </Card>

          <Card style={styles.metricCard}>
            <Ionicons name="checkmark-circle" size={24} color={colors.success} />
            <Text style={[styles.metricVal, { color: colors.textPrimary }]}>99.2%</Text>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Completion Rate</Text>
            <Text style={[styles.metricSub, { color: colors.textMuted }]}>Verified OTP finishes</Text>
          </Card>

          <Card style={styles.metricCard}>
            <Ionicons name="star" size={24} color="#F59E0B" />
            <Text style={[styles.metricVal, { color: colors.textPrimary }]}>4.94 / 5</Text>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Customer Rating</Text>
            <Text style={[styles.metricSub, { color: colors.textMuted }]}>Based on 140+ reviews</Text>
          </Card>

          <Card style={styles.metricCard}>
            <Ionicons name="shield-checkmark" size={24} color={colors.info} />
            <Text style={[styles.metricVal, { color: colors.textPrimary }]}>0.0%</Text>
            <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Warranty Re-works</Text>
            <Text style={[styles.metricSub, { color: colors.textMuted }]}>Past 30 days</Text>
          </Card>
        </View>

        {/* Quality Guidelines */}
        <Card style={styles.guidelinesCard} elevated>
          <Text style={[styles.guidelineTitle, { color: colors.textPrimary }]}>
            How to Maintain Priority Dispatch Status
          </Text>

          <View style={styles.guidelineItem}>
            <Ionicons name="sparkles-outline" size={16} color={colors.primary} style={{ marginRight: 8, marginTop: 2 }} />
            <Text style={[styles.guidelineText, { color: colors.textSecondary }]}>
              Always carry clean company uniform, shoe covers, and sanitized tools.
            </Text>
          </View>

          <View style={styles.guidelineItem}>
            <Ionicons name="call-outline" size={16} color={colors.primary} style={{ marginRight: 8, marginTop: 2 }} />
            <Text style={[styles.guidelineText, { color: colors.textSecondary }]}>
              Call the customer immediately upon marking "On The Way" to confirm landmark.
            </Text>
          </View>

          <View style={styles.guidelineItem}>
            <Ionicons name="key-outline" size={16} color={colors.primary} style={{ marginRight: 8, marginTop: 2 }} />
            <Text style={[styles.guidelineText, { color: colors.textSecondary }]}>
              Never request the OTP before finishing and cleaning up the service area.
            </Text>
          </View>
        </Card>
      </ScrollView>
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
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  scoreHeroCard: {
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  scoreCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  scoreNumber: {
    fontSize: 28,
    fontWeight: '800',
  },
  scoreTotal: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: -2,
  },
  scoreRank: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 2,
  },
  scoreSub: {
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 12,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    justifyContent: 'center',
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 10,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  metricCard: {
    width: '48%',
    padding: 14,
    borderRadius: 12,
  },
  metricVal: {
    fontSize: 18,
    fontWeight: '800',
    marginTop: 6,
  },
  metricLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
  metricSub: {
    fontSize: 10,
    marginTop: 1,
  },
  guidelinesCard: {
    padding: 16,
    borderRadius: 14,
  },
  guidelineTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 10,
  },
  guidelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  guidelineText: {
    fontSize: 11,
    lineHeight: 16,
    flex: 1,
  },
});

import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useNavigation } from '../../navigation/NavigationContext';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/Badge';

export const CustomerServiceDetailScreen: React.FC = () => {
  const { colors } = useTheme();
  const { params, goBack, navigate } = useNavigation();
  const service = params?.service || {};

  const inclusions = [
    'Complete pre-service inspection & diagnostic testing',
    'Standard industry-grade equipment & certified consumables',
    'Post-service cleanup with single-use protective drop sheets',
    'Digital service report & verified OTP completion handover',
  ];

  const exclusions = [
    'Unlisted spare parts replacement (billed with upfront approval)',
    'Major structural plumbing or electrical rewiring beyond fixture',
    'Hazardous chemical handling or external facade rope works',
  ];

  const reviewsList = [
    {
      author: 'Vikram Mehta',
      rating: 5,
      date: '2 days ago',
      comment: 'Top-tier technician. Arrived strictly on time, wore shoe covers, and solved the issue quickly.',
    },
    {
      author: 'Sneha Patel',
      rating: 5,
      date: '1 week ago',
      comment: 'Transparent pricing with no surprise charges. The 30-day warranty provides great peace of mind.',
    },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Top Header */}
      <View style={[styles.headerBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => goBack()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]} numberOfLines={1}>
          Service Details
        </Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Service Hero Banner */}
        {service.imageUrl ? (
          <Image source={{ uri: service.imageUrl }} style={styles.heroImage} resizeMode="cover" />
        ) : (
          <View style={[styles.heroPlaceholder, { backgroundColor: colors.primaryLight }]}>
            <Ionicons name="construct" size={48} color={colors.primary} />
          </View>
        )}

        <View style={styles.bodyContent}>
          {/* Category & Ratings */}
          <View style={styles.metaRow}>
            <Badge label={service.category || service.categoryId?.name || 'Home Care'} variant="rose" />
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={14} color="#F59E0B" />
              <Text style={[styles.ratingVal, { color: colors.textPrimary }]}>
                {service.rating || '4.9'}
              </Text>
              <Text style={[styles.ratingCount, { color: colors.textMuted }]}>
                ({service.reviews || service.reviewCount || 340} reviews)
              </Text>
            </View>
          </View>

          {/* Title & Description */}
          <Text style={[styles.serviceTitle, { color: colors.textPrimary }]}>
            {service.name || 'Enterprise Service'}
          </Text>
          <Text style={[styles.serviceDescription, { color: colors.textSecondary }]}>
            {service.description ||
              'High-grade professional home service performed by background-verified specialists with standard safety protocols.'}
          </Text>

          {/* Key Metrics Card */}
          <Card style={styles.metricsCard} elevated>
            <View style={styles.metricItem}>
              <Ionicons name="cash-outline" size={20} color={colors.primary} />
              <Text style={[styles.metricLabel, { color: colors.textMuted }]}>Price</Text>
              <Text style={[styles.metricVal, { color: colors.primary }]}>₹{service.price || 499}</Text>
            </View>
            <View style={[styles.metricDivider, { backgroundColor: colors.border }]} />
            <View style={styles.metricItem}>
              <Ionicons name="time-outline" size={20} color={colors.info} />
              <Text style={[styles.metricLabel, { color: colors.textMuted }]}>Duration</Text>
              <Text style={[styles.metricVal, { color: colors.textPrimary }]}>
                {service.duration || '60 mins'}
              </Text>
            </View>
            <View style={[styles.metricDivider, { backgroundColor: colors.border }]} />
            <View style={styles.metricItem}>
              <Ionicons name="shield-checkmark-outline" size={20} color={colors.success} />
              <Text style={[styles.metricLabel, { color: colors.textMuted }]}>Warranty</Text>
              <Text style={[styles.metricVal, { color: colors.success }]}>30 Days</Text>
            </View>
          </Card>

          {/* Service Guarantees Card */}
          <View style={[styles.guaranteeBox, { backgroundColor: colors.surfaceSubtle, borderColor: colors.border }]}>
            <View style={styles.guaranteeLine}>
              <Ionicons name="checkmark-circle" size={18} color={colors.success} />
              <Text style={[styles.guaranteeText, { color: colors.textPrimary }]}>
                <Text style={{ fontWeight: '700' }}>₹10,000 Property Damage Cover:</Text> Automatically insured.
              </Text>
            </View>
            <View style={styles.guaranteeLine}>
              <Ionicons name="checkmark-circle" size={18} color={colors.success} />
              <Text style={[styles.guaranteeText, { color: colors.textPrimary }]}>
                <Text style={{ fontWeight: '700' }}>Escrow Payment Protection:</Text> Specialist gets paid only after OTP handover.
              </Text>
            </View>
            <View style={styles.guaranteeLine}>
              <Ionicons name="checkmark-circle" size={18} color={colors.success} />
              <Text style={[styles.guaranteeText, { color: colors.textPrimary }]}>
                <Text style={{ fontWeight: '700' }}>100% Aadhaar Verified:</Text> Police cleared & background checked.
              </Text>
            </View>
          </View>

          {/* What is Included */}
          <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>What's Included</Text>
          <View style={styles.listContainer}>
            {inclusions.map((item, idx) => (
              <View key={idx} style={styles.listItem}>
                <Ionicons name="checkbox-outline" size={18} color={colors.primary} style={{ marginRight: 8, marginTop: 1 }} />
                <Text style={[styles.listText, { color: colors.textPrimary }]}>{item}</Text>
              </View>
            ))}
          </View>

          {/* What is Excluded */}
          <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>What's Excluded</Text>
          <View style={styles.listContainer}>
            {exclusions.map((item, idx) => (
              <View key={idx} style={styles.listItem}>
                <Ionicons name="close-circle-outline" size={18} color={colors.danger} style={{ marginRight: 8, marginTop: 1 }} />
                <Text style={[styles.listText, { color: colors.textSecondary }]}>{item}</Text>
              </View>
            ))}
          </View>

          {/* Customer Reviews Section */}
          <Text style={[styles.sectionHeading, { color: colors.textPrimary }]}>Verified Customer Reviews</Text>
          {reviewsList.map((rev, idx) => (
            <Card key={idx} style={styles.reviewCard}>
              <View style={styles.reviewHeader}>
                <Text style={[styles.reviewAuthor, { color: colors.textPrimary }]}>{rev.author}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons name="star" size={12} color="#F59E0B" />
                  <Text style={[styles.reviewRating, { color: colors.textPrimary }]}>{rev.rating}.0</Text>
                </View>
              </View>
              <Text style={[styles.reviewComment, { color: colors.textSecondary }]}>{rev.comment}</Text>
              <Text style={[styles.reviewDate, { color: colors.textMuted }]}>{rev.date}</Text>
            </Card>
          ))}
        </View>
      </ScrollView>

      {/* Floating Bottom Booking Action Bar */}
      <View style={[styles.bottomBar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <View>
          <Text style={[styles.bottomPriceLabel, { color: colors.textMuted }]}>Total Starting Price</Text>
          <Text style={[styles.bottomPriceVal, { color: colors.primary }]}>₹{service.price || 499}</Text>
        </View>
        <TouchableOpacity
          style={[styles.bookNowCta, { backgroundColor: colors.primary }]}
          onPress={() => navigate('BOOKING_FLOW', { service })}
          activeOpacity={0.85}
        >
          <Ionicons name="calendar-outline" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
          <Text style={styles.bookNowCtaText}>Book Service</Text>
        </TouchableOpacity>
      </View>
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
    flex: 1,
    textAlign: 'center',
  },
  scrollContent: {
    paddingBottom: 100,
  },
  heroImage: {
    width: '100%',
    height: 200,
  },
  heroPlaceholder: {
    width: '100%',
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bodyContent: {
    padding: 16,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingVal: {
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 3,
  },
  ratingCount: {
    fontSize: 11,
    marginLeft: 3,
  },
  serviceTitle: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
    marginBottom: 6,
  },
  serviceDescription: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 16,
  },
  metricsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 14,
    paddingHorizontal: 8,
    marginBottom: 16,
  },
  metricItem: {
    alignItems: 'center',
    flex: 1,
  },
  metricLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 4,
  },
  metricVal: {
    fontSize: 14,
    fontWeight: '800',
    marginTop: 2,
  },
  metricDivider: {
    width: 1,
    height: 30,
  },
  guaranteeBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 20,
    gap: 8,
  },
  guaranteeLine: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  guaranteeText: {
    fontSize: 12,
    flex: 1,
    lineHeight: 16,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 10,
    marginBottom: 10,
  },
  listContainer: {
    marginBottom: 16,
    gap: 8,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  listText: {
    fontSize: 12,
    lineHeight: 17,
    flex: 1,
  },
  reviewCard: {
    marginBottom: 10,
    padding: 12,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  reviewAuthor: {
    fontSize: 12,
    fontWeight: '700',
  },
  reviewRating: {
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 3,
  },
  reviewComment: {
    fontSize: 11,
    lineHeight: 16,
    marginBottom: 4,
  },
  reviewDate: {
    fontSize: 10,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  bottomPriceLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
  bottomPriceVal: {
    fontSize: 18,
    fontWeight: '800',
  },
  bookNowCta: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  bookNowCtaText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});

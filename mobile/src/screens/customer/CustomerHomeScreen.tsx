import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  RefreshControl,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useNavigation } from '../../navigation/NavigationContext';
import { mobileApiRequest } from '../../services/apiClient';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/Badge';
import { DiagnosticModal } from '../../components/common/DiagnosticModal';

const SUPPORTED_CITIES = ['Bengaluru', 'Delhi NCR', 'Mumbai', 'Hyderabad', 'Pune', 'Chennai'];

const DEFAULT_CATEGORIES = [
  { id: 'all', name: 'All Services', icon: 'grid-outline' },
  { id: 'ac-repair', name: 'AC Repair', icon: 'snow-outline' },
  { id: 'cleaning', name: 'Deep Cleaning', icon: 'sparkles-outline' },
  { id: 'plumbing', name: 'Plumbing', icon: 'water-outline' },
  { id: 'electrical', name: 'Electrician', icon: 'flash-outline' },
  { id: 'appliances', name: 'Appliance Care', icon: 'hardware-chip-outline' },
];

const FAQS = [
  {
    q: 'Are all ServiceHub specialists background verified?',
    a: 'Yes, 100%! Every technician undergoes biometric Aadhaar verification, police clearance, and trade qualification.',
  },
  {
    q: 'How does the 30-Day Free Rework Warranty work?',
    a: 'If any issue reoccurs within 30 days of service, our specialist revisits and resolves it completely free of charge.',
  },
  {
    q: 'What is the ₹10,000 Doorstep Protection Guarantee?',
    a: 'Every booking is insured up to ₹10,000 against accidental property damage at zero extra cost.',
  },
  {
    q: 'How do I release payment to the technician?',
    a: 'Payment is safeguarded. When the specialist completes the job, verify their work and share your 4-digit OTP.',
  },
];

export const CustomerHomeScreen: React.FC = () => {
  const { colors } = useTheme();
  const { user } = useAuth();
  const { navigate, setActiveTab } = useNavigation();

  const [selectedCity, setSelectedCity] = useState('Bengaluru');
  const [isCityModalOpen, setIsCityModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [services, setServices] = useState<any[]>([]);
  const [activeBooking, setActiveBooking] = useState<any>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);
  const [isDiagnosticOpen, setIsDiagnosticOpen] = useState(false);

  const loadData = async () => {
    try {
      const catRes = await mobileApiRequest('/categories');
      if (catRes.success && Array.isArray(catRes.data) && catRes.data.length > 0) {
        const mapped = catRes.data.map((c: any) => ({
          id: c.slug || c._id || c.id,
          name: c.name,
          icon: c.icon || 'hammer-outline',
        }));
        setCategories([{ id: 'all', name: 'All Services', icon: 'grid-outline' }, ...mapped]);
      }

      const srvEndpoint = selectedCategory !== 'all'
        ? `/services?category=${selectedCategory}&city=${selectedCity}&limit=30`
        : `/services?city=${selectedCity}&limit=30`;

      const srvRes = await mobileApiRequest(srvEndpoint);
      if (srvRes.success && Array.isArray(srvRes.data)) {
        setServices(srvRes.data);
      }

      if (user) {
        const bookRes = await mobileApiRequest('/bookings?limit=1');
        if (bookRes.success && Array.isArray(bookRes.data) && bookRes.data.length > 0) {
          const top = bookRes.data[0];
          if (['PENDING', 'ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS'].includes(top.status)) {
            setActiveBooking(top);
          } else {
            setActiveBooking(null);
          }
        }
      }
    } catch (e) {
      console.warn('Failed loading home data', e);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedCity, selectedCategory, user]);

  const onRefresh = () => {
    setIsRefreshing(true);
    loadData();
  };

  const filteredServices = useMemo(() => {
    if (!searchQuery.trim()) return services;
    const q = searchQuery.toLowerCase().trim();
    return services.filter((s) => {
      const name = (s.name || '').toLowerCase();
      const desc = (s.description || '').toLowerCase();
      const cat = (s.categoryId?.name || s.category?.name || s.category || '').toLowerCase();
      return name.includes(q) || desc.includes(q) || cat.includes(q);
    });
  }, [services, searchQuery]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Top Header Bar */}
      <View style={[styles.headerBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <TouchableOpacity style={styles.rowCenter} onPress={() => setIsCityModalOpen(true)} activeOpacity={0.7}>
          <Ionicons name="location-sharp" size={18} color={colors.primary} />
          <View style={{ marginLeft: 6 }}>
            <Text style={[styles.locLabel, { color: colors.textMuted }]}>CITY</Text>
            <View style={styles.rowCenter}>
              <Text style={[styles.cityName, { color: colors.textPrimary }]}>{selectedCity}</Text>
              <Ionicons name="chevron-down" size={14} color={colors.textSecondary} style={{ marginLeft: 3 }} />
            </View>
          </View>
        </TouchableOpacity>

        <View style={styles.rowCenter}>
          <TouchableOpacity
            style={[styles.headerIcon, { backgroundColor: colors.surfaceSubtle }]}
            onPress={() => setIsDiagnosticOpen(true)}
          >
            <Ionicons name="pulse-outline" size={18} color={colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.headerIcon, { backgroundColor: colors.surfaceSubtle, marginLeft: 8 }]}
            onPress={() => navigate('NOTIFICATIONS')}
          >
            <Ionicons name="notifications-outline" size={18} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={[colors.primary]} />}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Greetings & Search */}
        <View style={{ paddingHorizontal: 16, paddingTop: 14 }}>
          <Text style={[styles.greeting, { color: colors.textSecondary }]}>
            {user ? `Hello, ${user.firstName || 'Customer'}` : 'Welcome to ServiceHub'}
          </Text>
          <Text style={[styles.headline, { color: colors.textPrimary }]}>Verified doorstep home care on demand</Text>

          <View style={[styles.searchBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="search-outline" size={18} color={colors.textMuted} style={{ marginRight: 8 }} />
            <TextInput
              style={[styles.searchInput, { color: colors.textPrimary }]}
              placeholder="Search AC repair, deep cleaning, electrician..."
              placeholderTextColor={colors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery ? (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        {/* Active Booking */}
        {activeBooking && (
          <TouchableOpacity
            style={[styles.activeCard, { backgroundColor: colors.primaryLight, borderColor: colors.primaryBorder }]}
            onPress={() => setActiveTab('BOOKINGS')}
          >
            <View style={styles.rowBetween}>
              <View style={styles.rowCenter}>
                <View style={[styles.dot, { backgroundColor: colors.primary }]} />
                <Text style={[styles.activeTitle, { color: colors.primary }]}>ACTIVE APPOINTMENT</Text>
              </View>
              <Text style={{ fontSize: 11, color: colors.textSecondary }}>#{activeBooking.bookingNumber}</Text>
            </View>
            <Text style={[styles.activeService, { color: colors.textPrimary }]}>
              {activeBooking.serviceId?.name || 'Home Service'}
            </Text>
            <View style={styles.rowBetween}>
              <Text style={{ fontSize: 11, color: colors.primary }}>
                Status: {activeBooking.status} • {new Date(activeBooking.scheduledDate).toLocaleDateString()}
              </Text>
              <Ionicons name="arrow-forward-circle" size={20} color={colors.primary} />
            </View>
          </TouchableOpacity>
        )}

        {/* Categories */}
        <Text style={[styles.secTitle, { color: colors.textPrimary, marginHorizontal: 16, marginTop: 16 }]}>
          Explore Categories
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8, marginTop: 8 }}>
          {categories.map((cat) => {
            const sel = selectedCategory === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.catPill,
                  { backgroundColor: sel ? colors.primary : colors.surface, borderColor: sel ? colors.primary : colors.border },
                ]}
                onPress={() => setSelectedCategory(cat.id)}
              >
                <Ionicons name={cat.icon as any} size={15} color={sel ? '#FFFFFF' : colors.textPrimary} style={{ marginRight: 6 }} />
                <Text style={{ color: sel ? '#FFFFFF' : colors.textPrimary, fontSize: 12, fontWeight: sel ? '700' : '500' }}>
                  {cat.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Nova AI Banner */}
        <Card style={styles.novaCard} elevated>
          <View style={styles.rowCenter}>
            <View style={[styles.novaIcon, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="sparkles" size={20} color={colors.primary} />
            </View>
            <View style={{ flex: 1, marginHorizontal: 10 }}>
              <View style={styles.rowCenter}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: colors.textPrimary }}>Ask Nova AI</Text>
                <Badge label="24/7" variant="info" style={{ marginLeft: 6 }} />
              </View>
              <Text style={{ fontSize: 10, color: colors.textSecondary, marginTop: 2 }}>
                Describe your home issue in English or Hindi for diagnostics.
              </Text>
            </View>
            <TouchableOpacity
              style={[styles.novaBtn, { backgroundColor: colors.primary }]}
              onPress={() => setActiveTab('NOVA')}
            >
              <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '700' }}>Chat</Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Trust Guarantees */}
        <View style={[styles.guaranteeBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.guaranteeCol}>
            <Ionicons name="shield-checkmark-outline" size={18} color={colors.success} />
            <Text style={[styles.gTitle, { color: colors.textPrimary }]}>₹10,000 Insured</Text>
            <Text style={[styles.gSub, { color: colors.textMuted }]}>Damage cover</Text>
          </View>
          <View style={[styles.gDivider, { backgroundColor: colors.border }]} />
          <View style={styles.guaranteeCol}>
            <Ionicons name="ribbon-outline" size={18} color={colors.primary} />
            <Text style={[styles.gTitle, { color: colors.textPrimary }]}>30-Day Cover</Text>
            <Text style={[styles.gSub, { color: colors.textMuted }]}>Free rework</Text>
          </View>
          <View style={[styles.gDivider, { backgroundColor: colors.border }]} />
          <View style={styles.guaranteeCol}>
            <Ionicons name="finger-print-outline" size={18} color={colors.info} />
            <Text style={[styles.gTitle, { color: colors.textPrimary }]}>Aadhaar Cleared</Text>
            <Text style={[styles.gSub, { color: colors.textMuted }]}>100% Verified</Text>
          </View>
        </View>

        {/* Services List */}
        <View style={[styles.rowBetween, { paddingHorizontal: 16, marginTop: 18, marginBottom: 8 }]}>
          <Text style={[styles.secTitle, { color: colors.textPrimary }]}>Popular Services</Text>
          <Text style={{ fontSize: 12, color: colors.textMuted }}>{filteredServices.length} available</Text>
        </View>

        {filteredServices.map((srv) => (
          <Card key={srv.id || srv._id} style={styles.srvCard} elevated>
            <View style={{ flexDirection: 'row' }}>
              {srv.imageUrl ? (
                <Image source={{ uri: srv.imageUrl }} style={styles.srvThumb} resizeMode="cover" />
              ) : (
                <View style={[styles.srvThumb, { backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' }]}>
                  <Ionicons name="construct-outline" size={24} color={colors.primary} />
                </View>
              )}
              <View style={{ flex: 1, marginLeft: 10 }}>
                <View style={styles.rowBetween}>
                  <Badge label={srv.category || srv.categoryId?.name || 'Service'} variant="neutral" />
                  <View style={styles.rowCenter}>
                    <Ionicons name="star" size={12} color="#F59E0B" />
                    <Text style={{ fontSize: 11, fontWeight: '600', color: colors.textPrimary, marginLeft: 3 }}>
                      {srv.rating || '4.9'}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.srvTitle, { color: colors.textPrimary }]} numberOfLines={1}>{srv.name}</Text>
                <Text style={{ fontSize: 11, color: colors.textSecondary, marginBottom: 8 }} numberOfLines={2}>
                  {srv.description}
                </Text>
                <View style={styles.rowBetween}>
                  <View>
                    <Text style={[styles.srvPrice, { color: colors.primary }]}>₹{srv.price}</Text>
                    <Text style={{ fontSize: 10, color: colors.textMuted }}>⏱ {srv.duration || '60 mins'}</Text>
                  </View>
                  <View style={styles.rowCenter}>
                    <TouchableOpacity
                      style={[styles.detailsBtn, { borderColor: colors.border }]}
                      onPress={() => navigate('SERVICE_DETAIL', { service: srv })}
                    >
                      <Text style={{ fontSize: 11, color: colors.textPrimary, fontWeight: '600' }}>Details</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.bookBtn, { backgroundColor: colors.primary }]}
                      onPress={() => navigate('BOOKING_FLOW', { service: srv })}
                    >
                      <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '700' }}>Book Now</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>
          </Card>
        ))}

        {/* FAQs */}
        <Text style={[styles.secTitle, { color: colors.textPrimary, marginHorizontal: 16, marginTop: 18, marginBottom: 8 }]}>
          Frequently Asked Questions
        </Text>
        <View style={{ paddingHorizontal: 16, gap: 8 }}>
          {FAQS.map((faq, idx) => (
            <TouchableOpacity
              key={idx}
              style={[styles.faqItem, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
            >
              <View style={styles.rowBetween}>
                <Text style={{ fontSize: 12, fontWeight: '700', color: colors.textPrimary, flex: 1 }}>{faq.q}</Text>
                <Ionicons name={expandedFaq === idx ? 'chevron-up' : 'chevron-down'} size={16} color={colors.textSecondary} />
              </View>
              {expandedFaq === idx && (
                <Text style={{ fontSize: 11, color: colors.textSecondary, marginTop: 6, lineHeight: 16 }}>{faq.a}</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>

        <Text style={{ fontSize: 10, textAlign: 'center', marginTop: 24, color: colors.textMuted }}>
          ServiceHub Technologies India Pvt Ltd • ISO 27001 Certified • Secure 256-bit SSL
        </Text>
      </ScrollView>

      {/* City Modal */}
      <Modal visible={isCityModalOpen} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={[styles.cityCard, { backgroundColor: colors.surface }]}>
            <View style={[styles.rowBetween, { marginBottom: 12 }]}>
              <Text style={{ fontSize: 16, fontWeight: '800', color: colors.textPrimary }}>Select City</Text>
              <TouchableOpacity onPress={() => setIsCityModalOpen(false)}>
                <Ionicons name="close" size={20} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>
            {SUPPORTED_CITIES.map((c) => (
              <TouchableOpacity
                key={c}
                style={[styles.cityRow, { borderBottomColor: colors.border }, selectedCity === c && { backgroundColor: colors.primaryLight }]}
                onPress={() => {
                  setSelectedCity(c);
                  setIsCityModalOpen(false);
                }}
              >
                <Text style={{ fontSize: 13, color: selectedCity === c ? colors.primary : colors.textPrimary, fontWeight: selectedCity === c ? '700' : '400' }}>
                  {c}
                </Text>
                {selectedCity === c && <Ionicons name="checkmark" size={16} color={colors.primary} />}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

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
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  rowCenter: { flexDirection: 'row', alignItems: 'center' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  locLabel: { fontSize: 9, fontWeight: '700' },
  cityName: { fontSize: 14, fontWeight: '700' },
  headerIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  greeting: { fontSize: 12, fontWeight: '600' },
  headline: { fontSize: 19, fontWeight: '800', marginTop: 2, marginBottom: 10 },
  searchBox: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, borderWidth: 1, paddingHorizontal: 12, height: 42 },
  searchInput: { flex: 1, fontSize: 13 },
  activeCard: { marginHorizontal: 16, marginTop: 10, borderRadius: 12, borderWidth: 1, padding: 12 },
  dot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  activeTitle: { fontSize: 10, fontWeight: '800' },
  activeService: { fontSize: 14, fontWeight: '700', marginVertical: 3 },
  secTitle: { fontSize: 15, fontWeight: '800' },
  catPill: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 18, borderWidth: 1 },
  novaCard: { marginHorizontal: 16, marginTop: 14, padding: 10, borderRadius: 12 },
  novaIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  novaBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14 },
  guaranteeBox: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', marginHorizontal: 16, marginTop: 12, borderRadius: 12, borderWidth: 1, paddingVertical: 8 },
  guaranteeCol: { alignItems: 'center', flex: 1 },
  gTitle: { fontSize: 11, fontWeight: '700', marginTop: 2 },
  gSub: { fontSize: 9, marginTop: 1 },
  gDivider: { width: 1, height: 26 },
  srvCard: { marginHorizontal: 16, marginBottom: 10, padding: 10, borderRadius: 12 },
  srvThumb: { width: 72, height: 72, borderRadius: 8 },
  srvTitle: { fontSize: 13, fontWeight: '700', marginBottom: 2 },
  srvPrice: { fontSize: 15, fontWeight: '800' },
  detailsBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 6, borderWidth: 1, marginRight: 6 },
  bookBtn: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 6 },
  faqItem: { borderRadius: 8, borderWidth: 1, padding: 10 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 24 },
  cityCard: { borderRadius: 14, padding: 16 },
  cityRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1 },
});

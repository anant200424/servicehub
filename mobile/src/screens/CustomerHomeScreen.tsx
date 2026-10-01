import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  Modal,
  Alert,
  TextInput,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Shadows } from '../theme/colors';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { mobileApiRequest } from '../services/apiClient';
import { MobileServiceCardSkeleton, MobileCategorySkeleton } from '../components/MobileCardSkeleton';
import { MobileChatbotModal } from '../components/MobileChatbotModal';

interface CustomerHomeScreenProps {
  onNavigate: (screen: string, params?: any) => void;
  user: any;
}

const SUPPORTED_CITIES = [
  'Bengaluru',
  'Delhi NCR',
  'Mumbai',
  'Hyderabad',
  'Pune',
  'Chennai',
];

const FAQS = [
  {
    q: 'Are all ServiceHub specialists background verified?',
    a: 'Yes, 100%! Every technician undergoes biometric Aadhaar verification, local police record clearance, and a practical trade test before being dispatched.',
  },
  {
    q: 'How does the 30-Day Warranty work?',
    a: 'If any issue reoccurs within 30 days of service, our specialist will revisit and fix it completely free of charge.',
  },
  {
    q: 'What is the ₹10,000 Doorstep Protection Guarantee?',
    a: 'Every booking is automatically insured up to ₹10,000 against accidental property damage at zero extra cost to you.',
  },
  {
    q: 'Can I cancel or reschedule my appointment?',
    a: 'Yes, you can cancel or reschedule for free directly from "My Bookings" anytime before the specialist is on the way.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Amit Sharma',
    city: 'Bengaluru',
    rating: 5,
    service: 'Plumbing Repair',
    comment: 'Arrived in 40 minutes! Fixed the kitchen sink leak cleanly with transparent pricing. Highly recommended!',
  },
  {
    name: 'Priya Nair',
    city: 'Mumbai',
    rating: 5,
    service: 'AC Jet Foam Wash',
    comment: 'My split AC is chilling like brand new. The technician was polite and carried single-use drop sheets.',
  },
  {
    name: 'Rahul Verma',
    city: 'Delhi NCR',
    rating: 5,
    service: 'Electrician & MCB',
    comment: 'Quick diagnostics of MCB tripping. Safe, verified pro who followed all electrical safety guidelines.',
  },
];

// Intelligent keyword, stem, and domain category matcher
const matchServiceWithQuery = (s: any, query: string): boolean => {
  if (!query || !query.trim()) return true;
  const q = query.toLowerCase().trim();

  const name = (s.name || '').toLowerCase();
  const desc = (s.description || '').toLowerCase();
  const catName = (s.categoryId?.name || s.category?.name || '').toLowerCase();
  const catSlug = (s.categoryId?.slug || s.category?.slug || '').toLowerCase();

  // 1. Direct substring match
  if (name.includes(q) || desc.includes(q) || catName.includes(q) || catSlug.includes(q)) {
    return true;
  }

  // 2. Tokenized match with suffix stemming
  const tokens = q.split(/\s+/).filter(Boolean);
  const combined = `${name} ${desc} ${catName} ${catSlug}`;
  const allTokensMatch = tokens.every((tok) => {
    if (combined.includes(tok)) return true;
    const stem = tok.replace(/(ing|ers?|ed|s)$/, '');
    return stem.length >= 3 && combined.includes(stem);
  });
  if (allTokensMatch) return true;

  // 3. Domain semantic mapping
  // Plumbing
  if (/plumb|pipe|tap|leak|drain|sink|basin|tank|motor/i.test(q)) {
    if (catSlug.includes('plumb') || name.includes('pipe') || name.includes('leak') || desc.includes('pipe')) return true;
  }
  // AC & Cooling
  if (/ac|air\s*con|cooling|jet\s*pump|gas/i.test(q)) {
    if (catSlug.includes('ac') || name.includes('ac') || desc.includes('cooling')) return true;
  }
  // Electrician
  if (/electr|switch|wire|circuit|mcb|fuse|fan|light/i.test(q)) {
    if (catSlug.includes('electr') || name.includes('circuit') || name.includes('switchboard') || desc.includes('electrical')) return true;
  }
  // Cleaning
  if (/clean|deep|2bhk|3bhk|villa|wash|scrub|floor/i.test(q)) {
    if (catSlug.includes('clean') || name.includes('cleaning') || desc.includes('scrubbing')) return true;
  }
  // Haircut & Grooming
  if (/hair|cut|beard|groom|salon|spa|styling|fade/i.test(q)) {
    if (catSlug.includes('hair') || catSlug.includes('salon') || name.includes('hair') || name.includes('beard')) return true;
  }

  return false;
};

export const CustomerHomeScreen: React.FC<CustomerHomeScreenProps> = ({ onNavigate, user }) => {
  const [categories, setCategories] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState('Bengaluru');
  const [isCityModalOpen, setIsCityModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeBooking, setActiveBooking] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [networkError, setNetworkError] = useState<string | null>(null);

  // Chatbot Modal State
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);

  // Service Detail Modal State
  const [detailService, setDetailService] = useState<any>(null);

  // FAQ Accordion State
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);

  // Quick Booking Modal State
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<any>(null);
  const [availableProviders, setAvailableProviders] = useState<any[]>([]);
  const [selectedProviderId, setSelectedProviderId] = useState<string>('');
  const [addresses, setAddresses] = useState<any[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [newStreetAddress, setNewStreetAddress] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [selectedSlot, setSelectedSlot] = useState<string>('10:00 - 11:00 AM');
  const [bookingNotes, setBookingNotes] = useState<string>('');
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    setNetworkError(null);
    try {
      const catEndpoint = '/categories';
      const srvEndpoint = selectedCategory
        ? `/services?category=${selectedCategory}&city=${selectedCity}&limit=24`
        : `/services?city=${selectedCity}&limit=24`;

      const [catRes, srvRes, bookRes] = await Promise.all([
        mobileApiRequest(catEndpoint),
        mobileApiRequest(srvEndpoint),
        user ? mobileApiRequest('/bookings?status=ACCEPTED&limit=1') : Promise.resolve({ success: true, data: [] }),
      ]);

      if (catRes.success && catRes.data) {
        setCategories(catRes.data);
      } else if (catRes.error) {
        setNetworkError(catRes.error.message || 'Unable to connect to backend server.');
      }

      if (srvRes.success && srvRes.data) {
        setServices(srvRes.data);
      }
      if (bookRes.success && bookRes.data && bookRes.data.length > 0) {
        setActiveBooking(bookRes.data[0]);
      }
    } catch (err: any) {
      setNetworkError(err.message || 'Network error occurred while fetching services.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user, selectedCategory, selectedCity]);

  // Client-side smart search filtering
  const filteredServices = useMemo(() => {
    if (!searchQuery.trim()) return services;
    return services.filter((s) => matchServiceWithQuery(s, searchQuery));
  }, [services, searchQuery]);

  const handleChatbotStartBooking = (serviceOrCategoryName: string, categorySlug?: string) => {
    setIsChatbotOpen(false);
    setSearchQuery('');

    // 1. Try finding matching service
    const target = services.find((s) => {
      const sCatSlug = (s.categoryId?.slug || s.category?.slug || '').toLowerCase();
      if (categorySlug && sCatSlug === categorySlug.toLowerCase()) return true;
      return matchServiceWithQuery(s, serviceOrCategoryName);
    });

    if (target) {
      handleOpenBooking(target);
      return;
    }

    // 2. If target category is known, activate category
    if (categorySlug) {
      const matchCat = categories.find((c) => c.slug === categorySlug.toLowerCase());
      if (matchCat) {
        setSelectedCategory(matchCat.id || matchCat._id);
        return;
      }
    }

    // 3. Fallback search
    const clean = serviceOrCategoryName.replace(/^book\s+/i, '').trim();
    setSearchQuery(clean);
  };

  const handleChatbotSelectCategory = (slug: string) => {
    setIsChatbotOpen(false);
    setSearchQuery('');
    const cleanSlug = slug.toLowerCase().trim();
    const match = categories.find((c) =>
      c.slug === cleanSlug ||
      c.name?.toLowerCase().includes(cleanSlug) ||
      cleanSlug.includes(c.slug)
    );
    if (match) {
      setSelectedCategory(match.id || match._id);
    }
  };

  const handleOpenBooking = async (srv: any) => {
    if (!user) {
      Alert.alert(
        'Sign In Required',
        'Please sign in to your account to book this service.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Sign In', onPress: () => onNavigate('ACCOUNT') },
        ]
      );
      return;
    }

    setSelectedService(srv);
    setIsBookingModalOpen(true);

    try {
      const [srvDetail, addrRes] = await Promise.all([
        mobileApiRequest(`/services/${srv.id || srv._id}`),
        mobileApiRequest('/addresses'),
      ]);

      if (srvDetail.success && srvDetail.data?.providers?.length > 0) {
        setAvailableProviders(srvDetail.data.providers);
        const p0 = srvDetail.data.providers[0];
        setSelectedProviderId(p0.id || p0._id);
      } else {
        setAvailableProviders([]);
      }

      if (addrRes.success && addrRes.data?.length > 0) {
        setAddresses(addrRes.data);
        const defaultA = addrRes.data.find((a: any) => a.isDefault) || addrRes.data[0];
        setSelectedAddressId(defaultA.id || defaultA._id);
      } else {
        setAddresses([]);
      }
    } catch (e) {
      console.warn('Failed loading booking prerequisites', e);
    }
  };

  const handleConfirmBooking = async () => {
    if (!selectedService) return;

    let addressIdToUse = selectedAddressId;

    if (!addressIdToUse) {
      if (!newStreetAddress || newStreetAddress.trim().length < 5) {
        Alert.alert('Address Required', 'Please enter your street address or apartment number.');
        return;
      }

      try {
        const addrCreateRes = await mobileApiRequest('/addresses', {
          method: 'POST',
          body: JSON.stringify({
            label: 'Home',
            street: newStreetAddress.trim(),
            city: selectedCity,
            state: 'Karnataka',
            postalCode: '560038',
            isDefault: true,
          }),
        });

        if (addrCreateRes.success && addrCreateRes.data) {
          addressIdToUse = addrCreateRes.data.id || addrCreateRes.data._id;
        } else {
          Alert.alert('Error', addrCreateRes.error?.message || 'Could not save delivery address');
          return;
        }
      } catch (err: any) {
        Alert.alert('Error', err.message || 'Address creation failed');
        return;
      }
    }

    const providerIdToUse = selectedProviderId || (availableProviders[0]?.id || availableProviders[0]?._id);
    if (!providerIdToUse) {
      Alert.alert('Notice', 'No verified provider is currently available for this service in your area.');
      return;
    }

    setIsSubmittingBooking(true);
    try {
      const res = await mobileApiRequest('/bookings', {
        method: 'POST',
        body: JSON.stringify({
          serviceId: selectedService.id || selectedService._id,
          providerId: providerIdToUse,
          addressId: addressIdToUse,
          scheduledDate: selectedDate,
          scheduledTimeSlot: selectedSlot,
          notes: bookingNotes.trim(),
        }),
      });

      if (res.success && res.data) {
        setIsBookingModalOpen(false);
        Alert.alert(
          'Booking Confirmed! 🎉',
          `Your appointment #${res.data.bookingNumber} has been booked. You can track status in Bookings.`,
          [{ text: 'View Bookings', onPress: () => onNavigate('BOOKINGS') }]
        );
      } else {
        Alert.alert('Booking Error', res.error?.message || 'Unable to place booking');
      }
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to place booking');
    } finally {
      setIsSubmittingBooking(false);
    }
  };

  const getCategoryIconName = (slug?: string): keyof typeof Ionicons.glyphMap => {
    switch (slug) {
      case 'haircut-grooming':
        return 'cut-outline';
      case 'salon-spa':
        return 'sparkles-outline';
      case 'plumbing':
        return 'construct-outline';
      case 'electrician':
        return 'flash-outline';
      case 'cleaning':
        return 'color-wand-outline';
      case 'ac-repair':
        return 'snow-outline';
      default:
        return 'apps-outline';
    }
  };

  return (
    <View style={styles.rootContainer}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Location & Profile Header */}
        <View style={styles.topHeader}>
          <TouchableOpacity
            style={styles.locationSelector}
            onPress={() => setIsCityModalOpen(true)}
            activeOpacity={0.7}
          >
            <View style={styles.locationIconCircle}>
              <Ionicons name="location" size={16} color={Colors.primary} />
            </View>
            <View>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={styles.locationCityText}>{selectedCity}</Text>
                <Ionicons name="chevron-down" size={13} color={Colors.textSecondary} style={{ marginLeft: 3 }} />
              </View>
              <Text style={styles.locationSubText}>Doorstep delivery in {selectedCity}</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.profileBadge}
            onPress={() => onNavigate('ACCOUNT')}
            activeOpacity={0.75}
          >
            <View style={styles.avatar}>
              {user ? (
                <Text style={styles.avatarText}>{user.firstName?.[0] || 'U'}</Text>
              ) : (
                <Ionicons name="person" size={15} color={Colors.primary} />
              )}
            </View>
            <Text style={styles.profileName} numberOfLines={1}>
              {user ? user.firstName : 'Sign In'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Hero Section Matching Web Branding */}
        <View style={styles.heroCard}>
          <View style={styles.heroBadgeRow}>
            <View style={styles.heroTag}>
              <Ionicons name="sparkles" size={12} color={Colors.primary} style={{ marginRight: 4 }} />
              <Text style={styles.heroTagText}>VERIFIED DOORSTEP EXPERTS</Text>
            </View>
            <View style={styles.ratingHeroPill}>
              <Ionicons name="star" size={11} color="#D97706" style={{ marginRight: 3 }} />
              <Text style={styles.ratingHeroText}>4.9/5</Text>
            </View>
          </View>

          <Text style={styles.heroHeadline}>
            Everything You Need,{'\n'}
            <Text style={{ color: Colors.primary }}>Right at Your Door.</Text>
          </Text>

          <Text style={styles.heroSubtitle}>
            Certified specialists for AC repair, deep cleaning, plumbing, electricians & salon services.
          </Text>

          {/* Capsule Search Bar */}
          <View style={styles.searchBar}>
            <Ionicons name="search" size={18} color={Colors.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search 'AC Repair', 'Plumber', 'Haircut'..."
              placeholderTextColor={Colors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              selectionColor={Colors.primary}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
              </TouchableOpacity>
            )}
          </View>

          {/* Quick Trending Chips */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 14 }}>
            <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
              <Text style={{ fontSize: 11, fontWeight: '700', color: Colors.textSecondary }}>Trending:</Text>
              {['Plumber', 'AC Cleaning', 'Electrician', 'Deep Clean', 'Haircut'].map((pill) => (
                <TouchableOpacity
                  key={pill}
                  style={[styles.trendingChip, searchQuery === pill && styles.trendingChipActive]}
                  onPress={() => {
                    if (searchQuery === pill) {
                      setSearchQuery('');
                    } else {
                      setSelectedCategory(null);
                      setSearchQuery(pill);
                    }
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.trendingChipText, searchQuery === pill && styles.trendingChipTextActive]}>
                    {pill}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Network Error & Reconnect Banner */}
        {networkError && (
          <View style={styles.errorCard}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
              <Ionicons name="alert-circle" size={18} color={Colors.danger} style={{ marginRight: 6 }} />
              <Text style={styles.errorTitle}>Connection Issue</Text>
            </View>
            <Text style={styles.errorMessage}>{networkError}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={loadData} activeOpacity={0.8}>
              <Ionicons name="refresh" size={14} color="#FFF" style={{ marginRight: 6 }} />
              <Text style={styles.retryButtonText}>Tap to Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Active Booking Live Tracker Card (if user has active appointment) */}
        {activeBooking && (
          <View style={styles.activeCard}>
            <View style={styles.activeHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={styles.livePulseDot} />
                <Text style={styles.activeTitle}>Active Doorstep Appointment</Text>
              </View>
              <Badge label={activeBooking.status} variant="accepted" />
            </View>
            <Text style={styles.activeService}>{activeBooking.serviceId?.name}</Text>
            <View style={styles.activeMetaRow}>
              <Ionicons name="calendar-outline" size={13} color={Colors.textSecondary} style={{ marginRight: 4 }} />
              <Text style={styles.activeTime}>{activeBooking.scheduledDate} • {activeBooking.scheduledTimeSlot}</Text>
            </View>
            <View style={styles.activeMetaRow}>
              <Ionicons name="person-circle-outline" size={13} color={Colors.textSecondary} style={{ marginRight: 4 }} />
              <Text style={styles.activeProvider}>
                Specialist: {activeBooking.providerId?.businessName || 'Assigned Partner'}
              </Text>
            </View>
            <Button
              title="Track Dispatch & OTP"
              size="sm"
              variant="secondary"
              icon={<Ionicons name="navigate-outline" size={15} color={Colors.primary} />}
              style={{ marginTop: 12 }}
              onPress={() => onNavigate('BOOKINGS')}
            />
          </View>
        )}

        {/* Enterprise Trust Grid Matching Web */}
        <View style={styles.trustGrid}>
          <View style={styles.trustItem}>
            <View style={[styles.trustIconCircle, { backgroundColor: Colors.primaryLight }]}>
              <Ionicons name="shield-checkmark" size={18} color={Colors.primary} />
            </View>
            <Text style={styles.trustItemTitle}>Verified Pros</Text>
            <Text style={styles.trustItemDesc}>Aadhaar & Police Vetted</Text>
          </View>

          <View style={styles.trustItem}>
            <View style={[styles.trustIconCircle, { backgroundColor: Colors.amberBg }]}>
              <Ionicons name="flash" size={18} color={Colors.amber} />
            </View>
            <Text style={styles.trustItemTitle}>60-Min Express</Text>
            <Text style={styles.trustItemDesc}>Rapid Doorstep Dispatch</Text>
          </View>

          <View style={styles.trustItem}>
            <View style={[styles.trustIconCircle, { backgroundColor: Colors.successBg }]}>
              <Ionicons name="ribbon" size={18} color={Colors.success} />
            </View>
            <Text style={styles.trustItemTitle}>30-Day Warranty</Text>
            <Text style={styles.trustItemDesc}>Free Rework Guarantee</Text>
          </View>

          <View style={styles.trustItem}>
            <View style={[styles.trustIconCircle, { backgroundColor: Colors.infoBg }]}>
              <Ionicons name="lock-closed" size={18} color={Colors.info} />
            </View>
            <Text style={styles.trustItemTitle}>₹10,000 Cover</Text>
            <Text style={styles.trustItemDesc}>Damage Protection</Text>
          </View>
        </View>

        {/* Categories Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionTitle}>Explore Categories</Text>
              <Text style={styles.sectionSubtitle}>Handcrafted home maintenance solutions</Text>
            </View>
            {selectedCategory && (
              <TouchableOpacity onPress={() => setSelectedCategory(null)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Text style={styles.showAllText}>Show All</Text>
              </TouchableOpacity>
            )}
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
            {isLoading && categories.length === 0 ? (
              [1, 2, 3, 4].map((n) => <MobileCategorySkeleton key={n} />)
            ) : (
              categories.map((cat) => {
                const isCatActive = selectedCategory === (cat.id || cat._id);
                return (
                  <TouchableOpacity
                    key={cat.id || cat._id}
                    style={[styles.categoryCard, isCatActive && styles.categoryCardActive]}
                    onPress={() => {
                      setSearchQuery('');
                      setSelectedCategory(isCatActive ? null : (cat.id || cat._id));
                    }}
                    activeOpacity={0.75}
                  >
                    <View style={[styles.categoryIconCircle, isCatActive && styles.categoryIconCircleActive]}>
                      <Ionicons
                        name={getCategoryIconName(cat.slug)}
                        size={22}
                        color={isCatActive ? Colors.surface : Colors.primary}
                      />
                    </View>
                    <Text
                      style={[styles.categoryName, isCatActive && styles.categoryNameActive]}
                      numberOfLines={2}
                    >
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                );
              })
            )}
          </ScrollView>
        </View>

        {/* Services List Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionTitle}>
                {selectedCategory ? 'Category Services' : 'Most Popular Services'}
              </Text>
              <Text style={styles.sectionSubtitle}>
                {filteredServices.length} verified services in {selectedCity}
              </Text>
            </View>
          </View>

          {isLoading ? (
            <View style={{ marginTop: 8 }}>
              {[1, 2, 3, 4].map((n) => (
                <MobileServiceCardSkeleton key={n} />
              ))}
            </View>
          ) : filteredServices.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="search-outline" size={36} color={Colors.textMuted} style={{ marginBottom: 8 }} />
              <Text style={styles.emptyTitle}>No matching services found</Text>
              <Text style={styles.emptySubtitle}>Try searching for another keyword or clear the active category.</Text>
              <Button
                title="View All Services"
                size="sm"
                variant="outline"
                style={{ marginTop: 14 }}
                onPress={() => {
                  setSearchQuery('');
                  setSelectedCategory(null);
                }}
              />
            </View>
          ) : (
            filteredServices.map((srv) => (
              <View key={srv.id || srv._id} style={styles.serviceCard}>
                <Image
                  source={{
                    uri:
                      srv.imageUrl ||
                      'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=400&q=80',
                  }}
                  style={styles.serviceImage}
                />
                <View style={styles.serviceInfo}>
                  <View style={styles.serviceHeaderMeta}>
                    <Text style={styles.serviceCategoryTag}>{srv.categoryId?.name || srv.category?.name || 'VERIFIED'}</Text>
                    <View style={styles.ratingBadge}>
                      <Ionicons name="star" size={11} color="#D97706" style={{ marginRight: 3 }} />
                      <Text style={styles.ratingText}>4.9</Text>
                    </View>
                  </View>

                  <Text style={styles.serviceName}>{srv.name}</Text>
                  <Text style={styles.serviceDesc} numberOfLines={2}>
                    {srv.description || 'Professional doorstep service with genuine spare parts and warranty.'}
                  </Text>

                  <View style={styles.serviceMetaRow}>
                    <View style={styles.metaChip}>
                      <Ionicons name="time-outline" size={12} color={Colors.textSecondary} style={{ marginRight: 4 }} />
                      <Text style={styles.serviceDuration}>{srv.durationMinutes || 45} mins</Text>
                    </View>
                    <View style={styles.metaChip}>
                      <Ionicons name="shield-checkmark" size={12} color={Colors.success} style={{ marginRight: 4 }} />
                      <Text style={styles.serviceWarranty}>30-Day Warranty</Text>
                    </View>
                  </View>

                  <View style={styles.servicePriceRow}>
                    <View>
                      <Text style={styles.servicePrice}>₹{srv.basePrice}</Text>
                      <Text style={styles.servicePriceSub}>Fixed Upfront Price</Text>
                    </View>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <TouchableOpacity
                        style={styles.detailsBtn}
                        onPress={() => setDetailService(srv)}
                        activeOpacity={0.7}
                      >
                        <Text style={styles.detailsBtnText}>Details</Text>
                      </TouchableOpacity>
                      <Button
                        title="Book Now"
                        size="sm"
                        icon={<Ionicons name="flash" size={13} color="#FFFFFF" />}
                        onPress={() => handleOpenBooking(srv)}
                      />
                    </View>
                  </View>
                </View>
              </View>
            ))
          )}
        </View>

        {/* How It Works Section */}
        <View style={styles.howItWorksSection}>
          <Text style={styles.sectionTitle}>How ServiceHub Works</Text>
          <Text style={styles.sectionSubtitle}>Seamless doorstep booking in 3 effortless steps</Text>

          <View style={styles.stepCard}>
            <View style={styles.stepNumberCircle}>
              <Text style={styles.stepNumberText}>1</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.stepTitle}>Select Service & Upfront Quote</Text>
              <Text style={styles.stepDesc}>Choose from 50+ services with 100% transparent pricing and no doorstep negotiations.</Text>
            </View>
          </View>

          <View style={styles.stepCard}>
            <View style={styles.stepNumberCircle}>
              <Text style={styles.stepNumberText}>2</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.stepTitle}>Pick Date & Convenient Time Slot</Text>
              <Text style={styles.stepDesc}>Select preferred morning, afternoon, or evening appointment slots matching your routine.</Text>
            </View>
          </View>

          <View style={styles.stepCard}>
            <View style={styles.stepNumberCircle}>
              <Text style={styles.stepNumberText}>3</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.stepTitle}>Verified Specialist Arrives</Text>
              <Text style={styles.stepDesc}>Trained pro completes the service safely. Share Doorstep OTP only upon 100% satisfaction.</Text>
            </View>
          </View>
        </View>

        {/* Verified Customer Reviews */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Verified Customer Reviews</Text>
          <Text style={styles.sectionSubtitle}>Rated 4.9/5 by 45,000+ satisfied homeowners</Text>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.testimonialsScroll}>
            {TESTIMONIALS.map((t, idx) => (
              <View key={idx} style={styles.testimonialCard}>
                <View style={styles.testimonialHeader}>
                  <View style={{ flexDirection: 'row' }}>
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Ionicons key={s} name="star" size={13} color="#D97706" style={{ marginRight: 2 }} />
                    ))}
                  </View>
                  <View style={styles.verifiedBuyerPill}>
                    <Ionicons name="checkmark-circle" size={11} color={Colors.success} style={{ marginRight: 3 }} />
                    <Text style={styles.verifiedBuyerText}>Verified</Text>
                  </View>
                </View>
                <Text style={styles.testimonialComment}>"{t.comment}"</Text>
                <View style={styles.testimonialAuthorRow}>
                  <Text style={styles.testimonialAuthor}>{t.name}</Text>
                  <Text style={styles.testimonialMeta}>{t.service} • {t.city}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* FAQ Accordion Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
          <Text style={styles.sectionSubtitle}>Everything you need to know about ServiceHub</Text>

          <View style={{ marginTop: 12 }}>
            {FAQS.map((faq, idx) => {
              const isOpen = expandedFaq === idx;
              return (
                <TouchableOpacity
                  key={idx}
                  style={styles.faqCard}
                  onPress={() => setExpandedFaq(isOpen ? null : idx)}
                  activeOpacity={0.8}
                >
                  <View style={styles.faqQuestionRow}>
                    <Text style={styles.faqQuestion}>{faq.q}</Text>
                    <Ionicons
                      name={isOpen ? 'chevron-up' : 'chevron-down'}
                      size={18}
                      color={Colors.primary}
                    />
                  </View>
                  {isOpen && <Text style={styles.faqAnswer}>{faq.a}</Text>}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Bottom Guarantee Banner */}
        <View style={styles.guaranteeBanner}>
          <View style={styles.guaranteeIconCircle}>
            <Ionicons name="shield-checkmark" size={26} color={Colors.primary} />
          </View>
          <Text style={styles.guaranteeTitle}>The ServiceHub Promise</Text>
          <Text style={styles.guaranteeDesc}>
            Transparent Pricing • Verified Specialists • 30-Day Free Rework Warranty • 24/7 Dedicated Support
          </Text>
        </View>
      </ScrollView>

      {/* Floating Action Button for Nova AI Chatbot */}
      <TouchableOpacity
        style={styles.chatbotFab}
        onPress={() => setIsChatbotOpen(true)}
        activeOpacity={0.85}
      >
        <Ionicons name="sparkles" size={18} color="#FFFFFF" />
        <Text style={styles.chatbotFabText}>Ask Nova AI</Text>
        <View style={styles.fabPulseDot} />
      </TouchableOpacity>

      {/* Mobile Chatbot Modal */}
      <MobileChatbotModal
        isVisible={isChatbotOpen}
        onClose={() => setIsChatbotOpen(false)}
        onSelectCategory={handleChatbotSelectCategory}
        onStartBooking={handleChatbotStartBooking}
        user={user}
      />

      {/* City Selection Modal */}
      <Modal visible={isCityModalOpen} transparent animationType="fade" onRequestClose={() => setIsCityModalOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.cityModal}>
            <View style={styles.sheetHandle} />
            <Text style={styles.cityModalTitle}>Select Your City</Text>
            <Text style={styles.cityModalSub}>ServiceHub is live in 6 major metropolitan regions</Text>
            {SUPPORTED_CITIES.map((city) => {
              const isSelected = selectedCity === city;
              return (
                <TouchableOpacity
                  key={city}
                  style={[styles.cityItem, isSelected && styles.cityItemActive]}
                  onPress={() => {
                    setSelectedCity(city);
                    setIsCityModalOpen(false);
                  }}
                  activeOpacity={0.7}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons
                      name="location-outline"
                      size={18}
                      color={isSelected ? Colors.primary : Colors.textMuted}
                      style={{ marginRight: 10 }}
                    />
                    <Text style={[styles.cityName, isSelected && styles.cityNameActive]}>
                      {city}
                    </Text>
                  </View>
                  {isSelected && (
                    <Ionicons name="checkmark-circle" size={18} color={Colors.primary} />
                  )}
                </TouchableOpacity>
              );
            })}
            <Button
              title="Close"
              variant="outline"
              size="sm"
              style={{ marginTop: 14 }}
              onPress={() => setIsCityModalOpen(false)}
            />
          </View>
        </View>
      </Modal>

      {/* Service Details Modal */}
      <Modal visible={!!detailService} transparent animationType="slide" onRequestClose={() => setDetailService(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.detailSheet}>
            <View style={styles.sheetHandle} />
            <Image
              source={{ uri: detailService?.imageUrl || 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80' }}
              style={styles.detailImage}
            />
            <View style={{ padding: 20 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={styles.detailCategory}>{detailService?.categoryId?.name || detailService?.category?.name || 'VERIFIED SERVICE'}</Text>
                <TouchableOpacity onPress={() => setDetailService(null)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <Ionicons name="close-circle" size={24} color={Colors.textMuted} />
                </TouchableOpacity>
              </View>

              <Text style={styles.detailTitle}>{detailService?.name}</Text>
              <Text style={styles.detailDescription}>{detailService?.description}</Text>

              <View style={styles.detailHighlights}>
                <View style={styles.highlightRow}>
                  <Ionicons name="checkmark-circle" size={16} color={Colors.success} style={{ marginRight: 6 }} />
                  <Text style={styles.highlightItem}>100% Background Checked Specialist</Text>
                </View>
                <View style={styles.highlightRow}>
                  <Ionicons name="shield-checkmark" size={16} color={Colors.primary} style={{ marginRight: 6 }} />
                  <Text style={styles.highlightItem}>30-Day Service Re-work Warranty</Text>
                </View>
                <View style={styles.highlightRow}>
                  <Ionicons name="lock-closed" size={16} color={Colors.info} style={{ marginRight: 6 }} />
                  <Text style={styles.highlightItem}>Covered by ₹10,000 Damage Insurance</Text>
                </View>
                <View style={styles.highlightRow}>
                  <Ionicons name="time-outline" size={16} color={Colors.textSecondary} style={{ marginRight: 6 }} />
                  <Text style={styles.highlightItem}>Duration: ~{detailService?.durationMinutes || 45} mins</Text>
                </View>
              </View>

              <View style={styles.detailFooterRow}>
                <View>
                  <Text style={styles.detailPrice}>₹{detailService?.basePrice}</Text>
                  <Text style={styles.detailPriceSub}>All taxes & inspection included</Text>
                </View>
                <Button
                  title="Book This Service"
                  icon={<Ionicons name="calendar-outline" size={16} color="#FFFFFF" />}
                  onPress={() => {
                    const srv = detailService;
                    setDetailService(null);
                    handleOpenBooking(srv);
                  }}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* Quick Booking Native Modal */}
      <Modal
        visible={isBookingModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setIsBookingModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.bookingSheet}>
            <View style={styles.sheetHandle} />

            <View style={styles.bookingSheetHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.bookingSheetTitle}>{selectedService?.name}</Text>
                <Text style={styles.bookingSheetSubtitle}>
                  Duration: {selectedService?.durationMinutes} mins • Base Price: ₹{selectedService?.basePrice}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setIsBookingModalOpen(false)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="close-circle" size={24} color={Colors.textMuted} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 420 }}>
              {/* Assigned Verified Specialist */}
              {availableProviders.length > 0 && (
                <View style={{ marginBottom: 14 }}>
                  <Text style={styles.inputSectionLabel}>Assigned Verified Specialist</Text>
                  <View style={styles.providerCardBox}>
                    <View style={styles.providerAvatarCircle}>
                      <Ionicons name="shield-checkmark" size={18} color={Colors.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.providerBusinessName}>
                        {availableProviders[0]?.businessName || 'Verified ServiceHub Specialist'}
                      </Text>
                      <Text style={styles.providerMetaText}>
                        ⭐ {availableProviders[0]?.rating || '4.9'} ({availableProviders[0]?.reviewCount || 40}+ reviews) • {availableProviders[0]?.experienceYears || 6} yrs exp
                      </Text>
                    </View>
                    <View style={styles.verifiedProPill}>
                      <Ionicons name="checkmark" size={11} color="#065F46" />
                      <Text style={styles.verifiedProText}>Verified</Text>
                    </View>
                  </View>
                </View>
              )}

              {/* Date selection */}
              <Text style={styles.inputSectionLabel}>Select Appointment Date</Text>
              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
                {[1, 2, 3].map((daysAhead) => {
                  const d = new Date();
                  d.setDate(d.getDate() + daysAhead);
                  const dateStr = d.toISOString().split('T')[0];
                  const label = daysAhead === 1 ? 'Tomorrow' : d.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' });
                  const isSelected = selectedDate === dateStr;
                  return (
                    <TouchableOpacity
                      key={dateStr}
                      style={[styles.chip, isSelected && styles.chipActive]}
                      onPress={() => setSelectedDate(dateStr)}
                      activeOpacity={0.7}
                    >
                      <Ionicons
                        name="calendar-outline"
                        size={12}
                        color={isSelected ? Colors.primary : Colors.textSecondary}
                        style={{ marginRight: 4 }}
                      />
                      <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>{label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Time Slot */}
              <Text style={styles.inputSectionLabel}>Select 1-Hour Arrival Slot</Text>
              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
                {['10:00 - 11:00 AM', '02:00 - 03:00 PM', '05:00 - 06:00 PM'].map((slot) => {
                  const isSelected = selectedSlot === slot;
                  return (
                    <TouchableOpacity
                      key={slot}
                      style={[styles.chip, isSelected && styles.chipActive]}
                      onPress={() => setSelectedSlot(slot)}
                      activeOpacity={0.7}
                    >
                      <Ionicons
                        name="time-outline"
                        size={12}
                        color={isSelected ? Colors.primary : Colors.textSecondary}
                        style={{ marginRight: 4 }}
                      />
                      <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>{slot}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Address Selection */}
              <Text style={styles.inputSectionLabel}>Service Delivery Address</Text>
              {addresses.length > 0 ? (
                addresses.map((a) => {
                  const isSelected = selectedAddressId === (a.id || a._id);
                  return (
                    <TouchableOpacity
                      key={a.id || a._id}
                      style={[styles.addressItem, isSelected && styles.addressItemActive]}
                      onPress={() => setSelectedAddressId(a.id || a._id)}
                      activeOpacity={0.7}
                    >
                      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                          <Ionicons
                            name="home-outline"
                            size={14}
                            color={isSelected ? Colors.primary : Colors.textSecondary}
                            style={{ marginRight: 6 }}
                          />
                          <Text style={[styles.addressLabel, isSelected && { color: Colors.primary }]}>{a.label}</Text>
                        </View>
                        {isSelected && <Ionicons name="checkmark-circle" size={16} color={Colors.primary} />}
                      </View>
                      <Text style={styles.addressDetails} numberOfLines={1}>{a.street}, {a.city}</Text>
                    </TouchableOpacity>
                  );
                })
              ) : (
                <TextInput
                  style={styles.sheetInput}
                  placeholder="Enter Flat No., Street, Landmark"
                  placeholderTextColor={Colors.textMuted}
                  value={newStreetAddress}
                  onChangeText={setNewStreetAddress}
                  selectionColor={Colors.primary}
                />
              )}

              {/* Special Instructions */}
              <Text style={styles.inputSectionLabel}>Special Instructions (Optional)</Text>
              <TextInput
                style={styles.sheetInput}
                placeholder="e.g. Ring bell twice, ground floor entry"
                placeholderTextColor={Colors.textMuted}
                value={bookingNotes}
                onChangeText={setBookingNotes}
                selectionColor={Colors.primary}
              />
            </ScrollView>

            {/* Bottom Confirm Action */}
            <View style={styles.sheetFooter}>
              <Button
                title={isSubmittingBooking ? 'Confirming...' : `Confirm & Book Appointment (₹${selectedService ? Math.round(selectedService.basePrice * 1.23) : 0})`}
                onPress={handleConfirmBooking}
                disabled={isSubmittingBooking}
                isLoading={isSubmittingBooking}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  rootContainer: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 90 },

  // Top Header
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  locationSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.sm,
  },
  locationIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  locationCityText: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  locationSubText: {
    fontSize: 10,
    color: Colors.textMuted,
  },
  profileBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.sm,
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  avatarText: { fontSize: 13, fontWeight: '800', color: Colors.primary },
  profileName: { fontSize: 12, fontWeight: '700', color: Colors.textPrimary, maxWidth: 80 },

  // Hero Card
  heroCard: {
    backgroundColor: Colors.surface,
    padding: 20,
    borderRadius: 22,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.sm,
  },
  heroBadgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  heroTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  heroTagText: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.primary,
    letterSpacing: 0.5,
  },
  ratingHeroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  ratingHeroText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#D97706',
  },
  heroHeadline: {
    fontSize: 24,
    fontWeight: '900',
    color: Colors.textPrimary,
    lineHeight: 30,
    marginBottom: 8,
    letterSpacing: -0.4,
  },
  heroSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
    marginBottom: 16,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: Colors.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: Colors.textPrimary,
    padding: 0,
  },
  trendingChip: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  trendingChipActive: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primaryBorder,
  },
  trendingChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  trendingChipTextActive: {
    color: Colors.primary,
    fontWeight: '800',
  },

  // Trust Grid
  trustGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  trustItem: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: Colors.surface,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.sm,
  },
  trustIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  trustItemTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  trustItemDesc: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },

  // Active Card
  activeCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    padding: 16,
    marginBottom: 18,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.sm,
  },
  activeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  livePulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
    marginRight: 6,
  },
  activeTitle: { fontSize: 13, fontWeight: '800', color: Colors.textPrimary },
  activeService: { fontSize: 16, fontWeight: '800', color: Colors.textPrimary, marginBottom: 6 },
  activeMetaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 3 },
  activeTime: { fontSize: 12, color: Colors.textSecondary },
  activeProvider: { fontSize: 12, color: Colors.textSecondary },

  // Sections
  section: { marginBottom: 24 },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.2 },
  sectionSubtitle: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  showAllText: { fontSize: 13, color: Colors.primary, fontWeight: '700' },

  // Categories
  categoryScroll: { gap: 10, paddingVertical: 2 },
  categoryCard: {
    backgroundColor: Colors.surface,
    width: 92,
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    ...Shadows.sm,
  },
  categoryCardActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  categoryIconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  categoryIconCircleActive: {
    backgroundColor: Colors.primary,
  },
  categoryName: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'center',
    lineHeight: 14,
  },
  categoryNameActive: {
    color: Colors.primary,
    fontWeight: '800',
  },

  // Service Card
  serviceCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 16,
    overflow: 'hidden',
    ...Shadows.sm,
  },
  serviceImage: {
    width: '100%',
    height: 150,
    backgroundColor: '#E2E8F0',
  },
  serviceInfo: {
    padding: 16,
  },
  serviceHeaderMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  serviceCategoryTag: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.primary,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  ratingText: {
    fontSize: 11,
    color: '#D97706',
    fontWeight: '800',
  },
  serviceName: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginTop: 4,
    letterSpacing: -0.2,
  },
  serviceDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 17,
    marginTop: 4,
  },
  serviceMetaRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  serviceDuration: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  serviceWarranty: {
    fontSize: 11,
    color: Colors.successText,
    fontWeight: '700',
  },
  servicePriceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  servicePrice: {
    fontSize: 20,
    fontWeight: '900',
    color: Colors.textPrimary,
  },
  servicePriceSub: {
    fontSize: 10,
    color: Colors.textMuted,
  },
  detailsBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  detailsBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textPrimary,
  },

  // How It Works
  howItWorksSection: {
    backgroundColor: '#F1F5F9',
    padding: 20,
    borderRadius: 22,
    marginBottom: 24,
  },
  stepCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginTop: 14,
  },
  stepNumberCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  stepTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  stepDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 17,
    marginTop: 2,
  },

  // Testimonials
  testimonialsScroll: { gap: 12, marginTop: 12, paddingVertical: 2 },
  testimonialCard: {
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    width: 260,
    ...Shadows.sm,
  },
  testimonialHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  verifiedBuyerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.successBg,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  verifiedBuyerText: {
    fontSize: 10,
    color: Colors.success,
    fontWeight: '700',
  },
  testimonialComment: {
    fontSize: 12,
    color: Colors.textPrimary,
    lineHeight: 18,
    fontStyle: 'italic',
  },
  testimonialAuthorRow: {
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  testimonialAuthor: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  testimonialMeta: {
    fontSize: 10,
    color: Colors.textMuted,
    marginTop: 1,
  },

  // FAQs
  faqCard: {
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 8,
    ...Shadows.sm,
  },
  faqQuestionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  faqQuestion: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
    flex: 1,
    paddingRight: 8,
  },
  faqAnswer: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 18,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },

  // Guarantee Banner
  guaranteeBanner: {
    backgroundColor: Colors.surface,
    padding: 22,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
    alignItems: 'center',
    marginBottom: 20,
    ...Shadows.sm,
  },
  guaranteeIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  guaranteeTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  guaranteeDesc: {
    fontSize: 11,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 17,
  },

  // Chatbot FAB
  chatbotFab: {
    position: 'absolute',
    bottom: 20,
    right: 16,
    backgroundColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 28,
    ...Shadows.primaryGlow,
    elevation: 8,
  },
  chatbotFabText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
  },
  fabPulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#34D399',
  },

  // Error Card
  errorCard: {
    backgroundColor: Colors.dangerBg,
    borderColor: Colors.dangerBorder,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
  },
  errorTitle: { color: Colors.danger, fontWeight: '800', fontSize: 13 },
  errorMessage: { color: Colors.dangerText, fontSize: 12, marginBottom: 10 },
  retryButton: {
    flexDirection: 'row',
    backgroundColor: Colors.danger,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignSelf: 'flex-start',
    alignItems: 'center',
  },
  retryButtonText: { color: '#FFF', fontWeight: '700', fontSize: 12 },

  // Modals & Bottom Sheets
  modalBackdrop: { flex: 1, backgroundColor: Colors.backdrop, justifyContent: 'flex-end' },
  cityModal: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '60%',
  },
  sheetHandle: {
    width: 40,
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 14,
  },
  cityModalTitle: { fontSize: 18, fontWeight: '800', color: Colors.textPrimary },
  cityModalSub: { fontSize: 12, color: Colors.textSecondary, marginBottom: 16 },
  cityItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  cityItemActive: { backgroundColor: Colors.primaryLight },
  cityName: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary },
  cityNameActive: { color: Colors.primary, fontWeight: '800' },

  detailSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
    maxHeight: '82%',
    paddingTop: 8,
  },
  detailImage: { width: '100%', height: 180 },
  detailCategory: { fontSize: 11, fontWeight: '800', color: Colors.primary, textTransform: 'uppercase' },
  detailTitle: { fontSize: 20, fontWeight: '800', color: Colors.textPrimary, marginTop: 4 },
  detailDescription: { fontSize: 13, color: Colors.textSecondary, lineHeight: 19, marginTop: 8 },
  detailHighlights: {
    backgroundColor: '#F8FAFC',
    padding: 14,
    borderRadius: 14,
    marginTop: 14,
    gap: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  highlightRow: { flexDirection: 'row', alignItems: 'center' },
  highlightItem: { fontSize: 12, fontWeight: '600', color: Colors.textPrimary },
  detailFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  detailPrice: { fontSize: 22, fontWeight: '900', color: Colors.textPrimary },
  detailPriceSub: { fontSize: 10, color: Colors.textSecondary },

  bookingSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '85%',
  },
  bookingSheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  bookingSheetTitle: { fontSize: 17, fontWeight: '800', color: Colors.textPrimary },
  bookingSheetSubtitle: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  inputSectionLabel: { fontSize: 12, fontWeight: '700', color: Colors.textPrimary, marginBottom: 8, marginTop: 6 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: { backgroundColor: Colors.primaryLight, borderColor: Colors.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  chipTextActive: { color: Colors.primary, fontWeight: '800' },
  addressItem: {
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    marginBottom: 8,
  },
  addressItemActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryLight },
  addressLabel: { fontSize: 12, fontWeight: '700', color: Colors.textPrimary },
  addressDetails: { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  sheetInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 12,
    fontSize: 13,
    color: Colors.textPrimary,
    marginBottom: 10,
    backgroundColor: '#F8FAFC',
  },
  sheetFooter: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  emptyCard: {
    backgroundColor: Colors.surface,
    padding: 32,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    marginTop: 8,
    ...Shadows.sm,
  },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: Colors.textPrimary },
  emptySubtitle: { fontSize: 12, color: Colors.textSecondary, textAlign: 'center', marginTop: 4 },

  providerCardBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  providerAvatarCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.primaryBorder,
  },
  providerBusinessName: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  providerMetaText: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
    fontWeight: '500',
  },
  verifiedProPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    gap: 2,
  },
  verifiedProText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#065F46',
  },
});

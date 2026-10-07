import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useNavigation } from '../../navigation/NavigationContext';
import { useToast } from '../../context/ToastContext';
import { mobileApiRequest, formatApiError } from '../../services/apiClient';
import { Card } from '../../components/common/Card';

const TIME_SLOTS = [
  '09:00 - 10:00 AM',
  '11:00 AM - 12:00 PM',
  '02:00 - 03:00 PM',
  '04:00 - 05:00 PM',
  '06:00 - 07:00 PM',
];

export const CustomerBookingFlowScreen: React.FC = () => {
  const { colors } = useTheme();
  const { user } = useAuth();
  const { params, goBack, reset, setActiveTab } = useNavigation();
  const { showToast } = useToast();
  const service = params?.service || {};

  const [addresses, setAddresses] = useState<any[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [isAddingNewAddress, setIsAddingNewAddress] = useState(false);
  const [newStreet, setNewStreet] = useState('');
  const [newCity, setNewCity] = useState('Bengaluru');
  const [newPostalCode, setNewPostalCode] = useState('560038');

  // Dates: Next 7 days
  const dateOptions = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().split('T')[0];
    const dayLabel = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-US', { weekday: 'short' });
    const formatted = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return { dateStr, dayLabel, formatted };
  });

  const [selectedDate, setSelectedDate] = useState<string>(dateOptions[1].dateStr);
  const [selectedSlot, setSelectedSlot] = useState<string>(TIME_SLOTS[1]);
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'ONLINE'>('COD');
  const [notes, setNotes] = useState('');
  const [availableProviders, setAvailableProviders] = useState<any[]>([]);
  const [isLoadingPrereqs, setIsLoadingPrereqs] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function loadPrerequisites() {
      try {
        const [addrRes, srvRes]: [any, any] = await Promise.all([
          mobileApiRequest('/addresses'),
          (service.id || service._id) ? mobileApiRequest(`/services/${service.id || service._id}`) : Promise.resolve({ success: false, data: null }),
        ]);

        if (addrRes.success && Array.isArray(addrRes.data) && addrRes.data.length > 0) {
          setAddresses(addrRes.data);
          const defaultAddr = addrRes.data.find((a: any) => a.isDefault) || addrRes.data[0];
          setSelectedAddressId(defaultAddr.id || defaultAddr._id);
        } else {
          setIsAddingNewAddress(true);
        }

        if (srvRes.success && srvRes.data?.providers?.length > 0) {
          setAvailableProviders(srvRes.data.providers);
        }
      } catch (err) {
        console.warn('Prerequisites load error', err);
      } finally {
        setIsLoadingPrereqs(false);
      }
    }

    loadPrerequisites();
  }, [service]);

  const basePrice = service.price || 499;
  const taxes = Math.round(basePrice * 0.18);
  const totalPrice = basePrice + taxes;

  const handleConfirmBooking = async () => {
    if (!user) {
      Alert.alert('Sign In Required', 'Please sign in to confirm your appointment.');
      return;
    }

    let addressIdToUse = selectedAddressId;

    if (isAddingNewAddress || !addressIdToUse) {
      if (!newStreet.trim() || newStreet.trim().length < 5) {
        showToast('Please enter your complete doorstep street address.', 'error');
        return;
      }

      setIsSubmitting(true);
      try {
        const addrRes = await mobileApiRequest('/addresses', {
          method: 'POST',
          body: JSON.stringify({
            label: 'Home',
            street: newStreet.trim(),
            city: newCity,
            state: 'Karnataka',
            postalCode: newPostalCode.trim() || '560038',
            isDefault: true,
          }),
        });

        if (addrRes.success && addrRes.data) {
          addressIdToUse = addrRes.data.id || addrRes.data._id;
        } else {
          showToast(formatApiError(addrRes), 'error');
          setIsSubmitting(false);
          return;
        }
      } catch (e: any) {
        showToast(e.message || 'Address creation failed', 'error');
        setIsSubmitting(false);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const providerIdToUse = availableProviders.length > 0 ? (availableProviders[0].id || availableProviders[0]._id) : undefined;

      const payload: any = {
        serviceId: service.id || service._id,
        addressId: addressIdToUse,
        scheduledDate: selectedDate,
        scheduledTimeSlot: selectedSlot,
        notes: notes.trim(),
      };
      if (providerIdToUse) {
        payload.providerId = providerIdToUse;
      }

      const res = await mobileApiRequest('/bookings', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      if (res.success && res.data) {
        showToast('Appointment successfully scheduled!', 'success');
        Alert.alert(
          'Booking Confirmed!',
          `Your appointment #${res.data.bookingNumber || ''} is booked. A background-verified specialist will arrive at your scheduled slot.`,
          [
            {
              text: 'View My Bookings',
              onPress: () => {
                reset('MAIN');
                setActiveTab('BOOKINGS');
              },
            },
          ]
        );
      } else {
        showToast(formatApiError(res), 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Booking submission failed. Please try again.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Top Header */}
      <View style={[styles.headerBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <TouchableOpacity style={styles.backButton} onPress={() => goBack()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Schedule Appointment</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Selected Service Card */}
        <Card style={styles.serviceBanner} elevated>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={[styles.serviceIconCircle, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="sparkles" size={20} color={colors.primary} />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={[styles.serviceName, { color: colors.textPrimary }]}>{service.name || 'Home Service'}</Text>
              <Text style={[styles.serviceMeta, { color: colors.textMuted }]}>
                {service.category || 'Service'} • ⏱ {service.duration || '60 mins'}
              </Text>
            </View>
            <Text style={[styles.servicePrice, { color: colors.primary }]}>₹{basePrice}</Text>
          </View>
        </Card>

        {/* Step 1: Address Selection */}
        <View style={styles.stepHeader}>
          <View style={[styles.stepNum, { backgroundColor: colors.primary }]}>
            <Text style={styles.stepNumText}>1</Text>
          </View>
          <Text style={[styles.stepTitle, { color: colors.textPrimary }]}>Doorstep Service Address</Text>
        </View>

        {!isAddingNewAddress && addresses.length > 0 ? (
          <View style={styles.addressList}>
            {addresses.map((addr) => {
              const id = addr.id || addr._id;
              const isSelected = selectedAddressId === id;
              return (
                <TouchableOpacity
                  key={id}
                  style={[
                    styles.addressItem,
                    {
                      backgroundColor: colors.surface,
                      borderColor: isSelected ? colors.primary : colors.border,
                      borderWidth: isSelected ? 2 : 1,
                    },
                  ]}
                  onPress={() => setSelectedAddressId(id)}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                    size={20}
                    color={isSelected ? colors.primary : colors.textMuted}
                    style={{ marginRight: 10 }}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.addrLabel, { color: colors.textPrimary }]}>{addr.label || 'Home'}</Text>
                    <Text style={[styles.addrStreet, { color: colors.textSecondary }]}>
                      {addr.street}, {addr.city} {addr.postalCode}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
            <TouchableOpacity
              style={styles.addNewAddrBtn}
              onPress={() => setIsAddingNewAddress(true)}
            >
              <Ionicons name="add-circle-outline" size={16} color={colors.primary} style={{ marginRight: 6 }} />
              <Text style={[styles.addNewAddrText, { color: colors.primary }]}>Add Different Address</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <Card style={styles.newAddrCard}>
            <Text style={[styles.inputLabel, { color: colors.textPrimary }]}>Street Address / Apartment</Text>
            <TextInput
              style={[styles.inputBox, { color: colors.textPrimary, borderColor: colors.border }]}
              placeholder="e.g. Flat 402, Green Glen Layout, Bellandur"
              placeholderTextColor={colors.textMuted}
              value={newStreet}
              onChangeText={setNewStreet}
            />

            <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.inputLabel, { color: colors.textPrimary }]}>City</Text>
                <TextInput
                  style={[styles.inputBox, { color: colors.textPrimary, borderColor: colors.border }]}
                  value={newCity}
                  onChangeText={setNewCity}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.inputLabel, { color: colors.textPrimary }]}>Postal Code</Text>
                <TextInput
                  style={[styles.inputBox, { color: colors.textPrimary, borderColor: colors.border }]}
                  value={newPostalCode}
                  onChangeText={setNewPostalCode}
                  keyboardType="numeric"
                />
              </View>
            </View>

            {addresses.length > 0 && (
              <TouchableOpacity
                style={{ marginTop: 10, alignSelf: 'flex-start' }}
                onPress={() => setIsAddingNewAddress(false)}
              >
                <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '600' }}>← Choose Saved Address</Text>
              </TouchableOpacity>
            )}
          </Card>
        )}

        {/* Step 2: Date & Slot Selection */}
        <View style={styles.stepHeader}>
          <View style={[styles.stepNum, { backgroundColor: colors.primary }]}>
            <Text style={styles.stepNumText}>2</Text>
          </View>
          <Text style={[styles.stepTitle, { color: colors.textPrimary }]}>Select Date & Time Window</Text>
        </View>

        {/* Date Selector */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dateScroll}>
          {dateOptions.map((opt) => {
            const isSelected = selectedDate === opt.dateStr;
            return (
              <TouchableOpacity
                key={opt.dateStr}
                style={[
                  styles.datePill,
                  {
                    backgroundColor: isSelected ? colors.primary : colors.surface,
                    borderColor: isSelected ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setSelectedDate(opt.dateStr)}
                activeOpacity={0.7}
              >
                <Text style={[styles.dateDayLabel, { color: isSelected ? '#FFFFFF' : colors.textSecondary }]}>
                  {opt.dayLabel}
                </Text>
                <Text style={[styles.dateFormat, { color: isSelected ? '#FFFFFF' : colors.textPrimary }]}>
                  {opt.formatted}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Time Slots Grid */}
        <View style={styles.slotGrid}>
          {TIME_SLOTS.map((slot) => {
            const isSelected = selectedSlot === slot;
            return (
              <TouchableOpacity
                key={slot}
                style={[
                  styles.slotPill,
                  {
                    backgroundColor: isSelected ? colors.primaryLight : colors.surface,
                    borderColor: isSelected ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setSelectedSlot(slot)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="time-outline"
                  size={14}
                  color={isSelected ? colors.primary : colors.textSecondary}
                  style={{ marginRight: 6 }}
                />
                <Text
                  style={[
                    styles.slotText,
                    { color: isSelected ? colors.primary : colors.textPrimary, fontWeight: isSelected ? '700' : '500' },
                  ]}
                >
                  {slot}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Step 3: Payment Method */}
        <View style={styles.stepHeader}>
          <View style={[styles.stepNum, { backgroundColor: colors.primary }]}>
            <Text style={styles.stepNumText}>3</Text>
          </View>
          <Text style={[styles.stepTitle, { color: colors.textPrimary }]}>Payment Option</Text>
        </View>

        <View style={styles.paymentOptions}>
          <TouchableOpacity
            style={[
              styles.paymentItem,
              {
                backgroundColor: colors.surface,
                borderColor: paymentMethod === 'COD' ? colors.primary : colors.border,
                borderWidth: paymentMethod === 'COD' ? 2 : 1,
              },
            ]}
            onPress={() => setPaymentMethod('COD')}
            activeOpacity={0.7}
          >
            <Ionicons
              name={paymentMethod === 'COD' ? 'radio-button-on' : 'radio-button-off'}
              size={20}
              color={paymentMethod === 'COD' ? colors.primary : colors.textMuted}
              style={{ marginRight: 10 }}
            />
            <View style={{ flex: 1 }}>
              <Text style={[styles.paymentTitle, { color: colors.textPrimary }]}>
                Pay After Service Handover (Recommended)
              </Text>
              <Text style={[styles.paymentSub, { color: colors.textSecondary }]}>
                Cash, UPI QR, or Card on arrival after 4-digit OTP handover.
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.paymentItem,
              {
                backgroundColor: colors.surface,
                borderColor: paymentMethod === 'ONLINE' ? colors.primary : colors.border,
                borderWidth: paymentMethod === 'ONLINE' ? 2 : 1,
              },
            ]}
            onPress={() => setPaymentMethod('ONLINE')}
            activeOpacity={0.7}
          >
            <Ionicons
              name={paymentMethod === 'ONLINE' ? 'radio-button-on' : 'radio-button-off'}
              size={20}
              color={paymentMethod === 'ONLINE' ? colors.primary : colors.textMuted}
              style={{ marginRight: 10 }}
            />
            <View style={{ flex: 1 }}>
              <Text style={[styles.paymentTitle, { color: colors.textPrimary }]}>
                Prepay Online (Razorpay / UPI / Card)
              </Text>
              <Text style={[styles.paymentSub, { color: colors.textSecondary }]}>
                Held securely in escrow until job verified by you.
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Step 4: Price Summary */}
        <View style={styles.stepHeader}>
          <View style={[styles.stepNum, { backgroundColor: colors.primary }]}>
            <Text style={styles.stepNumText}>4</Text>
          </View>
          <Text style={[styles.stepTitle, { color: colors.textPrimary }]}>Price Summary</Text>
        </View>

        <Card style={styles.summaryCard} elevated>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Base Service Fee</Text>
            <Text style={[styles.summaryVal, { color: colors.textPrimary }]}>₹{basePrice}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Taxes & GST (18%)</Text>
            <Text style={[styles.summaryVal, { color: colors.textPrimary }]}>₹{taxes}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>₹10,000 Damage Insurance</Text>
            <Text style={[styles.summaryVal, { color: colors.success }]}>FREE</Text>
          </View>
          <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
          <View style={styles.summaryRow}>
            <Text style={[styles.totalLabel, { color: colors.textPrimary }]}>Total Payable</Text>
            <Text style={[styles.totalVal, { color: colors.primary }]}>₹{totalPrice}</Text>
          </View>
        </Card>

        {/* Optional Notes */}
        <Text style={[styles.notesLabel, { color: colors.textSecondary }]}>Special Instructions for Specialist (Optional)</Text>
        <TextInput
          style={[styles.notesInput, { color: colors.textPrimary, borderColor: colors.border, backgroundColor: colors.surface }]}
          placeholder="e.g. Please ring doorbell twice, watch for pet dog..."
          placeholderTextColor={colors.textMuted}
          value={notes}
          onChangeText={setNotes}
          multiline
        />
      </ScrollView>

      {/* Floating Bottom Confirmation CTA */}
      <View style={[styles.bottomBar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <View>
          <Text style={[styles.bottomTotalLabel, { color: colors.textMuted }]}>Authoritative Amount</Text>
          <Text style={[styles.bottomTotalVal, { color: colors.primary }]}>₹{totalPrice}</Text>
        </View>
        <TouchableOpacity
          style={[
            styles.confirmBtn,
            { backgroundColor: isSubmitting ? colors.textMuted : colors.primary },
          ]}
          onPress={handleConfirmBooking}
          disabled={isSubmitting}
          activeOpacity={0.85}
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="checkmark-circle-outline" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
              <Text style={styles.confirmBtnText}>Confirm Booking</Text>
            </>
          )}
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
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 110,
  },
  serviceBanner: {
    padding: 14,
    marginBottom: 16,
  },
  serviceIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceName: {
    fontSize: 14,
    fontWeight: '700',
  },
  serviceMeta: {
    fontSize: 11,
    marginTop: 2,
  },
  servicePrice: {
    fontSize: 16,
    fontWeight: '800',
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    marginBottom: 10,
  },
  stepNum: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  stepNumText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  stepTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  addressList: {
    gap: 8,
    marginBottom: 12,
  },
  addressItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
  },
  addrLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  addrStreet: {
    fontSize: 11,
    marginTop: 2,
  },
  addNewAddrBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  addNewAddrText: {
    fontSize: 12,
    fontWeight: '600',
  },
  newAddrCard: {
    padding: 14,
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },
  inputBox: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
  },
  dateScroll: {
    gap: 8,
    marginBottom: 12,
  },
  datePill: {
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    minWidth: 84,
  },
  dateDayLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  dateFormat: {
    fontSize: 13,
    fontWeight: '800',
    marginTop: 2,
  },
  slotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  slotPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  slotText: {
    fontSize: 11,
  },
  paymentOptions: {
    gap: 8,
    marginBottom: 16,
  },
  paymentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
  },
  paymentTitle: {
    fontSize: 12,
    fontWeight: '700',
  },
  paymentSub: {
    fontSize: 10,
    marginTop: 2,
    lineHeight: 14,
  },
  summaryCard: {
    padding: 14,
    marginBottom: 14,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 4,
  },
  summaryLabel: {
    fontSize: 12,
  },
  summaryVal: {
    fontSize: 12,
    fontWeight: '600',
  },
  summaryDivider: {
    height: 1,
    marginVertical: 8,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '800',
  },
  totalVal: {
    fontSize: 16,
    fontWeight: '800',
  },
  notesLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 6,
  },
  notesInput: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    fontSize: 12,
    minHeight: 60,
    textAlignVertical: 'top',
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
  bottomTotalLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
  bottomTotalVal: {
    fontSize: 18,
    fontWeight: '800',
  },
  confirmBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  confirmBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});

import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { mobileApiRequest, formatApiError } from '../../services/apiClient';
import { Button } from '../Button';

interface RescheduleModalProps {
  visible: boolean;
  booking: any;
  onClose: () => void;
  onSuccess: () => void;
}

const AVAILABLE_SLOTS = [
  '09:00 - 10:00 AM',
  '10:00 - 11:00 AM',
  '11:00 AM - 12:00 PM',
  '12:00 - 01:00 PM',
  '02:00 - 03:00 PM',
  '03:00 - 04:00 PM',
  '04:00 - 05:00 PM',
  '05:00 - 06:00 PM',
];

export const RescheduleModal: React.FC<RescheduleModalProps> = ({
  visible,
  booking,
  onClose,
  onSuccess,
}) => {
  const { colors, isDark } = useTheme();
  const { showToast } = useToast();

  const [selectedSlot, setSelectedSlot] = useState<string>('10:00 - 11:00 AM');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Generate next 7 selectable days
  const dateOptions = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i + 1);
    return {
      iso: d.toISOString().split('T')[0],
      display: d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }),
    };
  });

  const [selectedDate, setSelectedDate] = useState<string>(dateOptions[0].iso);

  const handleConfirmReschedule = async () => {
    const bookingId = booking?.id || booking?._id;
    if (!bookingId) return;

    setIsSubmitting(true);
    try {
      const res = await mobileApiRequest(`/bookings/${bookingId}/reschedule`, {
        method: 'PATCH',
        body: JSON.stringify({
          scheduledDate: selectedDate,
          scheduledTimeSlot: selectedSlot,
        }),
      });

      if (res.success) {
        showToast('Appointment rescheduled successfully!', 'success');
        onSuccess();
        onClose();
      } else {
        showToast(formatApiError(res.error, 'Could not reschedule slot'), 'error');
      }
    } catch {
      showToast('Network error while rescheduling.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View
          style={[
            styles.modalContainer,
            {
              backgroundColor: colors.surface,
              borderColor: isDark ? colors.border : colors.borderLight,
            },
          ]}
        >
          {/* Header */}
          <View
            style={[
              styles.header,
              { borderBottomColor: isDark ? colors.border : colors.borderLight },
            ]}
          >
            <View>
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                Reschedule Appointment
              </Text>
              <Text style={[styles.sub, { color: colors.textMuted }]}>
                Order #{booking?.bookingNumber}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={colors.textMuted} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            {/* Select Date */}
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Select New Date
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dateScroll}>
              {dateOptions.map((opt) => {
                const isSelected = selectedDate === opt.iso;
                return (
                  <TouchableOpacity
                    key={opt.iso}
                    onPress={() => setSelectedDate(opt.iso)}
                    style={[
                      styles.datePill,
                      {
                        backgroundColor: isSelected
                          ? colors.primary
                          : isDark
                          ? colors.surfaceSubtle
                          : '#F1F5F9',
                        borderColor: isSelected ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.dateText,
                        { color: isSelected ? '#FFFFFF' : colors.textPrimary },
                      ]}
                    >
                      {opt.display}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Select Slot */}
            <Text style={[styles.sectionTitle, { color: colors.textPrimary, marginTop: 16 }]}>
              Select Time Window
            </Text>
            <View style={styles.slotsGrid}>
              {AVAILABLE_SLOTS.map((slot) => {
                const isSelected = selectedSlot === slot;
                return (
                  <TouchableOpacity
                    key={slot}
                    onPress={() => setSelectedSlot(slot)}
                    style={[
                      styles.slotChip,
                      {
                        backgroundColor: isSelected
                          ? isDark
                            ? 'rgba(225, 29, 72, 0.2)'
                            : '#FFF1F2'
                          : isDark
                          ? colors.surfaceSubtle
                          : '#FFFFFF',
                        borderColor: isSelected ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.slotText,
                        {
                          color: isSelected ? colors.primary : colors.textSecondary,
                          fontWeight: isSelected ? '700' : '500',
                        },
                      ]}
                    >
                      {slot}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>

          {/* Footer */}
          <View
            style={[
              styles.footer,
              { borderTopColor: isDark ? colors.border : colors.borderLight },
            ]}
          >
            <Button
              title="Cancel"
              onPress={onClose}
              variant="outline"
              style={{ flex: 1, marginRight: 8 }}
            />
            <Button
              title={isSubmitting ? 'Confirming...' : 'Confirm Reschedule'}
              onPress={handleConfirmReschedule}
              variant="primary"
              disabled={isSubmitting}
              style={{ flex: 1.5 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  sub: {
    fontSize: 11,
    marginTop: 2,
    fontFamily: 'monospace',
  },
  closeBtn: {
    padding: 4,
  },
  body: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
  dateScroll: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  datePill: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    marginRight: 8,
    alignItems: 'center',
  },
  dateText: {
    fontSize: 12,
    fontWeight: '600',
  },
  slotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  slotChip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    width: '48%',
    alignItems: 'center',
  },
  slotText: {
    fontSize: 12,
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
  },
});

import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { mobileApiRequest, formatApiError } from '../../services/apiClient';
import { Button } from '../Button';

interface CancelModalProps {
  visible: boolean;
  booking: any;
  onClose: () => void;
  onSuccess: () => void;
}

const CANCEL_REASONS = [
  'Change of plans / Not required',
  'Need service on a different day',
  'Booked by mistake',
  'Found alternative solution',
  'Technician taking too long to arrive',
  'Other reason',
];

export const CancelModal: React.FC<CancelModalProps> = ({
  visible,
  booking,
  onClose,
  onSuccess,
}) => {
  const { colors, isDark } = useTheme();
  const { showToast } = useToast();

  const [selectedReason, setSelectedReason] = useState<string>(CANCEL_REASONS[0]);
  const [customNotes, setCustomNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleConfirmCancel = async () => {
    const bookingId = booking?.id || booking?._id;
    if (!bookingId) return;

    const finalReason =
      selectedReason === 'Other reason' && customNotes.trim()
        ? customNotes.trim()
        : selectedReason;

    setIsSubmitting(true);
    try {
      const res = await mobileApiRequest(`/bookings/${bookingId}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ reason: finalReason }),
      });

      if (res.success) {
        showToast('Booking cancelled. Specialist slot released.', 'info');
        onSuccess();
        onClose();
      } else {
        showToast(formatApiError(res.error, 'Could not cancel booking'), 'error');
      }
    } catch {
      showToast('Network error while cancelling.', 'error');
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
                Cancel Appointment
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
            {/* Warning info */}
            <View
              style={[
                styles.warningBox,
                {
                  backgroundColor: isDark ? 'rgba(239, 68, 68, 0.15)' : '#FEF2F2',
                  borderColor: isDark ? 'rgba(239, 68, 68, 0.3)' : '#FECACA',
                },
              ]}
            >
              <Ionicons name="alert-circle-outline" size={20} color={colors.danger} />
              <Text style={[styles.warningText, { color: colors.danger }]}>
                Free cancellation is active. Your assigned certified specialist will be notified immediately.
              </Text>
            </View>

            {/* Reason selector */}
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Please select a cancellation reason:
            </Text>

            {CANCEL_REASONS.map((r) => {
              const isSelected = selectedReason === r;
              return (
                <TouchableOpacity
                  key={r}
                  onPress={() => setSelectedReason(r)}
                  style={[
                    styles.reasonRow,
                    {
                      borderColor: isSelected ? colors.primary : colors.border,
                      backgroundColor: isSelected
                        ? isDark
                          ? 'rgba(225, 29, 72, 0.15)'
                          : '#FFF1F2'
                        : isDark
                        ? colors.surfaceSubtle
                        : '#FFFFFF',
                    },
                  ]}
                >
                  <Ionicons
                    name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                    size={18}
                    color={isSelected ? colors.primary : colors.textMuted}
                    style={{ marginRight: 10 }}
                  />
                  <Text
                    style={[
                      styles.reasonText,
                      {
                        color: isSelected ? colors.textPrimary : colors.textSecondary,
                        fontWeight: isSelected ? '600' : '400',
                      },
                    ]}
                  >
                    {r}
                  </Text>
                </TouchableOpacity>
              );
            })}

            {/* Optional custom notes */}
            {selectedReason === 'Other reason' ? (
              <TextInput
                style={[
                  styles.customInput,
                  {
                    backgroundColor: isDark ? colors.surfaceSubtle : '#F8FAFC',
                    borderColor: colors.border,
                    color: colors.textPrimary,
                  },
                ]}
                placeholder="Please describe why you are cancelling..."
                placeholderTextColor={colors.textMuted}
                multiline
                numberOfLines={3}
                value={customNotes}
                onChangeText={setCustomNotes}
              />
            ) : null}
          </ScrollView>

          {/* Footer */}
          <View
            style={[
              styles.footer,
              { borderTopColor: isDark ? colors.border : colors.borderLight },
            ]}
          >
            <Button
              title="Keep Booking"
              onPress={onClose}
              variant="outline"
              style={{ flex: 1, marginRight: 8 }}
            />
            <Button
              title={isSubmitting ? 'Cancelling...' : 'Confirm Cancellation'}
              onPress={handleConfirmCancel}
              variant="danger"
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
    maxHeight: '85%',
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
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 16,
    gap: 8,
  },
  warningText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 12,
  },
  reasonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
  reasonText: {
    fontSize: 13,
    flex: 1,
  },
  customInput: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    fontSize: 13,
    minHeight: 70,
    textAlignVertical: 'top',
    marginTop: 4,
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
  },
});

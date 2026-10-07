import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { mobileApiRequest, formatApiError } from '../../services/apiClient';
import { Button } from '../Button';

interface ReviewModalProps {
  visible: boolean;
  booking: any;
  onClose: () => void;
  onSuccess: () => void;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({
  visible,
  booking,
  onClose,
  onSuccess,
}) => {
  const { colors, isDark } = useTheme();
  const { showToast } = useToast();

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitReview = async () => {
    const bookingId = booking?.id || booking?._id;
    if (!bookingId) return;

    if (!comment.trim() || comment.trim().length < 5) {
      showToast('Please provide a feedback comment (min 5 characters).', 'warning');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await mobileApiRequest('/reviews', {
        method: 'POST',
        body: JSON.stringify({
          bookingId,
          rating,
          comment: comment.trim(),
        }),
      });

      if (res.success) {
        showToast('Thank you! Your verified rating was submitted.', 'success');
        onSuccess();
        onClose();
      } else {
        showToast(formatApiError(res.error, 'Could not submit review'), 'error');
      }
    } catch {
      showToast('Network error while submitting review.', 'error');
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
                Rate Completed Service
              </Text>
              <Text style={[styles.sub, { color: colors.textMuted }]}>
                {booking?.serviceId?.name || 'Verified Service'}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={colors.textMuted} />
            </TouchableOpacity>
          </View>

          <View style={styles.body}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              How was your experience?
            </Text>

            {/* Interactive Stars */}
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity
                  key={star}
                  onPress={() => setRating(star)}
                  style={styles.starBtn}
                >
                  <Ionicons
                    name={star <= rating ? 'star' : 'star-outline'}
                    size={36}
                    color="#F59E0B"
                  />
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.ratingLabel, { color: colors.textSecondary }]}>
              {rating === 5
                ? 'Excellent (5.0 ★)'
                : rating === 4
                ? 'Very Good (4.0 ★)'
                : rating === 3
                ? 'Average (3.0 ★)'
                : rating === 2
                ? 'Below Expectations (2.0 ★)'
                : 'Poor (1.0 ★)'}
            </Text>

            {/* Comment Input */}
            <TextInput
              style={[
                styles.commentInput,
                {
                  backgroundColor: isDark ? colors.surfaceSubtle : '#F8FAFC',
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
              placeholder="Tell us about the technician punctuality, work quality, cleanliness..."
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={4}
              value={comment}
              onChangeText={setComment}
            />
          </View>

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
              title={isSubmitting ? 'Submitting...' : 'Submit Rating'}
              onPress={handleSubmitReview}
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
  },
  closeBtn: {
    padding: 4,
  },
  body: {
    padding: 20,
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 16,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  starBtn: {
    padding: 4,
  },
  ratingLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 16,
  },
  commentInput: {
    width: '100%',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    fontSize: 13,
    minHeight: 90,
    textAlignVertical: 'top',
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
  },
});

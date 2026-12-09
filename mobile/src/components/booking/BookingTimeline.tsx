import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';

interface BookingTimelineProps {
  status: string;
  createdAt?: string;
  scheduledDate?: string;
  scheduledSlot?: string;
  history?: Array<{ status: string; timestamp?: string; note?: string }>;
}

export const BookingTimeline: React.FC<BookingTimelineProps> = ({
  status,
  createdAt,
  scheduledDate,
  scheduledSlot,
  history = [],
}) => {
  const { colors, isDark } = useTheme();

  const STEPS = [
    { key: 'CREATED', label: 'Order Placed', desc: 'Booking confirmed on ServiceHub' },
    { key: 'ACCEPTED', label: 'Specialist Assigned', desc: 'Certified partner assigned to booking' },
    { key: 'ON_THE_WAY', label: 'Specialist Arriving', desc: 'En route to your doorstep' },
    { key: 'IN_PROGRESS', label: 'Service Started', desc: 'OTP verified & work in progress' },
    { key: 'COMPLETED', label: 'Service Completed', desc: 'Work done & verified' },
  ];

  const getStepState = (stepKey: string, stepIndex: number) => {
    if (status === 'CANCELLED') {
      return stepIndex === 0 ? 'completed' : 'cancelled';
    }

    const statusWeights: Record<string, number> = {
      PENDING: 0,
      ACCEPTED: 1,
      ON_THE_WAY: 2,
      IN_PROGRESS: 3,
      COMPLETED: 4,
    };

    const currentWeight = statusWeights[status] ?? 0;

    if (stepIndex < currentWeight) return 'completed';
    if (stepIndex === currentWeight) return 'active';
    return 'upcoming';
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.timelineHeading, { color: colors.textPrimary }]}>
        Live Service Status Stepper
      </Text>

      {STEPS.map((step, idx) => {
        const state = getStepState(step.key, idx);
        const isLast = idx === STEPS.length - 1;

        let iconColor = colors.textMuted;
        let iconName: keyof typeof Ionicons.glyphMap = 'ellipse-outline';
        let circleBg = isDark ? colors.surfaceSubtle : '#F1F5F9';

        if (state === 'completed') {
          iconColor = colors.success;
          iconName = 'checkmark-circle';
          circleBg = isDark ? 'rgba(16, 185, 129, 0.15)' : '#ECFDF5';
        } else if (state === 'active') {
          iconColor = colors.primary;
          iconName = 'radio-button-on';
          circleBg = isDark ? 'rgba(225, 29, 72, 0.15)' : '#FFF1F2';
        }

        return (
          <View key={step.key} style={styles.stepRow}>
            {/* Left Node & Connector Line */}
            <View style={styles.nodeColumn}>
              <View style={[styles.circle, { backgroundColor: circleBg }]}>
                <Ionicons name={iconName} size={16} color={iconColor} />
              </View>
              {!isLast ? (
                <View
                  style={[
                    styles.connector,
                    {
                      backgroundColor:
                        state === 'completed'
                          ? colors.success
                          : isDark
                          ? colors.border
                          : colors.border,
                    },
                  ]}
                />
              ) : null}
            </View>

            {/* Right Details */}
            <View style={styles.contentColumn}>
              <Text
                style={[
                  styles.stepLabel,
                  {
                    color:
                      state === 'active'
                        ? colors.primary
                        : state === 'completed'
                        ? colors.textPrimary
                        : colors.textMuted,
                    fontWeight: state === 'active' ? '700' : '600',
                  },
                ]}
              >
                {step.label}
              </Text>
              <Text style={[styles.stepDesc, { color: colors.textSecondary }]}>
                {step.desc}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 12,
  },
  timelineHeading: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 16,
  },
  stepRow: {
    flexDirection: 'row',
  },
  nodeColumn: {
    alignItems: 'center',
    width: 28,
  },
  circle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  connector: {
    width: 2,
    flex: 1,
    minHeight: 28,
    marginVertical: 2,
  },
  contentColumn: {
    flex: 1,
    marginLeft: 12,
    paddingBottom: 20,
  },
  stepLabel: {
    fontSize: 13,
  },
  stepDesc: {
    fontSize: 11,
    marginTop: 2,
  },
});

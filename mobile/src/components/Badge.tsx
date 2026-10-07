import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Colors } from '../theme/colors';

interface BadgeProps {
  label: string;
  variant?: 'pending' | 'accepted' | 'progress' | 'completed' | 'cancelled' | 'rose' | 'muted' | 'info' | 'neutral';
  style?: ViewStyle;
  showDot?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'rose',
  style,
  showDot = true,
}) => {
  const getColors = () => {
    switch (variant) {
      case 'pending':
        return { bg: Colors.warningBg, text: Colors.warningText, border: Colors.warningBorder, dot: Colors.warning };
      case 'accepted':
      case 'progress':
      case 'info':
        return { bg: Colors.infoBg, text: Colors.infoText, border: Colors.infoBorder, dot: Colors.info };
      case 'completed':
        return { bg: Colors.successBg, text: Colors.successText, border: Colors.successBorder, dot: Colors.success };
      case 'cancelled':
        return { bg: Colors.dangerBg, text: Colors.dangerText, border: Colors.dangerBorder, dot: Colors.danger };
      case 'muted':
      case 'neutral':
        return { bg: Colors.surfaceSubtle, text: Colors.textSecondary, border: Colors.border, dot: Colors.textMuted };
      case 'rose':
      default:
        return { bg: Colors.primaryLight, text: Colors.primaryDark, border: Colors.primaryBorder, dot: Colors.primary };
    }
  };

  const { bg, text, border, dot } = getColors();

  return (
    <View style={[styles.badge, { backgroundColor: bg, borderColor: border }, style]}>
      {showDot && <View style={[styles.dot, { backgroundColor: dot }]} />}
      <Text style={[styles.text, { color: text }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  text: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
});


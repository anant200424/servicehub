import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle, TouchableOpacity } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { Radius, Shadows } from '../../theme/theme';

interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  activeOpacity?: number;
  elevated?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  style,
  onPress,
  activeOpacity = 0.7,
  elevated = false,
}) => {
  const { colors, isDark } = useTheme();

  const baseStyle: ViewStyle = {
    backgroundColor: colors.surface,
    borderColor: isDark ? colors.border : colors.borderLight,
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: 16,
    ...(elevated ? (isDark ? {} : Shadows.sm) : {}),
  };

  if (onPress) {
    return (
      <TouchableOpacity
        style={[baseStyle, style]}
        onPress={onPress}
        activeOpacity={activeOpacity}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={[baseStyle, style]}>{children}</View>;
};

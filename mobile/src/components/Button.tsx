import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle, View } from 'react-native';
import { Colors, Shadows } from '../theme/colors';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  isLoading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  isLoading = false,
  disabled = false,
  style,
  textStyle,
}) => {
  const getContainerStyle = (): ViewStyle => {
    switch (variant) {
      case 'secondary':
        return {
          backgroundColor: Colors.primaryLight,
          borderWidth: 1,
          borderColor: Colors.primaryBorder,
        };
      case 'outline':
        return {
          backgroundColor: Colors.surface,
          borderWidth: 1.2,
          borderColor: Colors.border,
        };
      case 'danger':
        return {
          backgroundColor: Colors.danger,
          ...Shadows.sm,
        };
      case 'ghost':
        return {
          backgroundColor: 'transparent',
        };
      case 'primary':
      default:
        return {
          backgroundColor: Colors.primary,
          ...Shadows.primaryGlow,
        };
    }
  };

  const getTextColor = (): TextStyle => {
    switch (variant) {
      case 'secondary':
        return { color: Colors.primary };
      case 'outline':
      case 'ghost':
        return { color: Colors.textPrimary };
      case 'danger':
      case 'primary':
      default:
        return { color: Colors.textInverse };
    }
  };

  const getHeight = () => (size === 'sm' ? 36 : size === 'lg' ? 52 : 46);
  const getFontSize = () => (size === 'sm' ? 13 : size === 'lg' ? 16 : 14);

  return (
    <TouchableOpacity
      activeOpacity={0.78}
      onPress={onPress}
      disabled={disabled || isLoading}
      style={[
        styles.button,
        getContainerStyle(),
        { height: getHeight(), opacity: disabled ? 0.55 : 1 },
        style,
      ]}
    >
      {isLoading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'secondary' || variant === 'outline' || variant === 'ghost' ? Colors.primary : '#FFFFFF'}
        />
      ) : (
        <View style={styles.contentRow}>
          {icon && <View style={styles.iconContainer}>{icon}</View>}
          <Text style={[styles.text, getTextColor(), { fontSize: getFontSize() }, textStyle]}>
            {title}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    marginRight: 7,
  },
  text: {
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});


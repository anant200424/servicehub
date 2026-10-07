import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { NavigationProvider } from './NavigationContext';
import { AuthNavigator } from './AuthNavigator';
import { CustomerNavigator } from './CustomerNavigator';
import { ProviderNavigator } from './ProviderNavigator';
import { AdminNavigator } from './AdminNavigator';

export const RootNavigator: React.FC = () => {
  const { colors } = useTheme();
  const { user, role, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={[styles.splashContainer, { backgroundColor: colors.surface }]}>
        <View style={[styles.splashIconCircle, { backgroundColor: colors.primaryLight }]}>
          <Ionicons name="sparkles" size={32} color={colors.primary} />
        </View>
        <Text style={[styles.splashTitle, { color: colors.textPrimary }]}>ServiceHub</Text>
        <Text style={[styles.splashSub, { color: colors.textSecondary }]}>Enterprise Home Services</Text>
        <ActivityIndicator size="small" color={colors.primary} style={{ marginTop: 24 }} />
      </View>
    );
  }

  // Not logged in -> Render Auth Navigator
  if (!user) {
    return <AuthNavigator />;
  }

  // Role-based navigation mounting
  if (role === 'PROVIDER') {
    return (
      <NavigationProvider initialScreen="MAIN">
        <ProviderNavigator />
      </NavigationProvider>
    );
  }

  if (role === 'ADMIN' || role === 'SUPER_ADMIN') {
    return (
      <NavigationProvider initialScreen="MAIN">
        <AdminNavigator />
      </NavigationProvider>
    );
  }

  // Default: Customer
  return (
    <NavigationProvider initialScreen="MAIN">
      <CustomerNavigator />
    </NavigationProvider>
  );
};

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  splashIconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  splashTitle: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  splashSub: {
    fontSize: 13,
    marginTop: 4,
  },
});

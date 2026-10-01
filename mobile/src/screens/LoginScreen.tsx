import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Alert,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Shadows } from '../theme/colors';
import { Button } from '../components/Button';
import { mobileApiRequest } from '../services/apiClient';
import { saveAuthTokens, saveUser } from '../services/secureStore';

export const LoginScreen: React.FC<{
  onLoginSuccess: (user: any) => void;
  onNavigateToRegister?: () => void;
}> = ({ onLoginSuccess, onNavigateToRegister }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Validation Error', 'Please enter your registered email and password.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await mobileApiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim().toLowerCase(), password, deviceInfo: 'ServiceHub Mobile' }),
      });

      if (res.success && res.data) {
        await saveAuthTokens(res.data.accessToken, res.data.refreshToken);
        await saveUser(res.data.user);
        onLoginSuccess(res.data.user);
      } else {
        Alert.alert('Login Failed', res.error?.message || 'Invalid email or password.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickFill = (fillEmail: string) => {
    setEmail(fillEmail);
    setPassword('ServiceHub@2026');
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: Colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.logoBadge}>
            <Ionicons name="sparkles" size={28} color="#FFFFFF" />
          </View>
          <Text style={styles.title}>Welcome to ServiceHub</Text>
          <Text style={styles.subtitle}>Sign in to manage appointments & live specialist tracking</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Email Address</Text>
          <View style={styles.inputWrapper}>
            <Ionicons name="mail-outline" size={18} color={Colors.textMuted} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="name@example.com"
              placeholderTextColor={Colors.textMuted}
              selectionColor={Colors.primary}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
            />
          </View>

          <Text style={styles.label}>Password</Text>
          <View style={styles.inputWrapper}>
            <Ionicons name="lock-closed-outline" size={18} color={Colors.textMuted} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor={Colors.textMuted}
              selectionColor={Colors.primary}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
            />
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={18}
                color={Colors.textMuted}
              />
            </TouchableOpacity>
          </View>

          <Button
            title="Sign In to ServiceHub"
            size="lg"
            isLoading={isLoading}
            onPress={handleLogin}
            icon={<Ionicons name="log-in-outline" size={18} color="#FFFFFF" />}
            style={{ marginTop: 8 }}
          />

          {/* Link to Register */}
          {onNavigateToRegister && (
            <View style={styles.registerPromptRow}>
              <Text style={styles.registerPromptText}>Don't have an account? </Text>
              <TouchableOpacity onPress={onNavigateToRegister}>
                <Text style={styles.registerLinkText}>Create Account</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Demo Fast Fills */}
          <View style={styles.quickFillContainer}>
            <Text style={styles.quickFillTitle}>Quick Demo Access (One-Tap Autofill):</Text>
            <TouchableOpacity
              style={styles.quickFillButton}
              onPress={() => handleQuickFill('client@servicehub.com')}
              activeOpacity={0.7}
            >
              <View style={styles.quickFillRow}>
                <Ionicons name="person-circle" size={18} color={Colors.primary} style={{ marginRight: 8 }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.quickFillName}>Customer Account</Text>
                  <Text style={styles.quickFillEmail}>client@servicehub.com</Text>
                </View>
                <Ionicons name="arrow-forward-circle" size={18} color={Colors.primary} />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickFillButton}
              onPress={() => handleQuickFill('provider@servicehub.com')}
              activeOpacity={0.7}
            >
              <View style={styles.quickFillRow}>
                <Ionicons name="briefcase" size={18} color={Colors.info} style={{ marginRight: 8 }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.quickFillName}>Verified Specialist</Text>
                  <Text style={styles.quickFillEmail}>provider@servicehub.com</Text>
                </View>
                <Ionicons name="arrow-forward-circle" size={18} color={Colors.info} />
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.securityFooter}>
          🔒 256-Bit Encrypted Session • Enterprise RBAC
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    padding: 20,
    justifyContent: 'center',
    minHeight: '100%',
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoBadge: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    ...Shadows.primaryGlow,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: Colors.textPrimary,
    letterSpacing: -0.4,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 16,
  },

  card: {
    backgroundColor: Colors.surface,
    padding: 22,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.sm,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1.2,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 16,
    height: 48,
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: Colors.textPrimary,
    paddingVertical: 0,
  },

  registerPromptRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 18,
  },
  registerPromptText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  registerLinkText: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.primary,
  },

  quickFillContainer: {
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  quickFillTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  quickFillButton: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 10,
    borderRadius: 12,
    marginBottom: 8,
  },
  quickFillRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quickFillName: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  quickFillEmail: {
    fontSize: 11,
    color: Colors.textMuted,
  },

  securityFooter: {
    textAlign: 'center',
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 20,
  },
});

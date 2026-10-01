import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Alert,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Shadows } from '../theme/colors';
import { Button } from '../components/Button';
import { mobileApiRequest } from '../services/apiClient';
import { saveAuthTokens, saveUser } from '../services/secureStore';

interface RegisterScreenProps {
  onRegisterSuccess: (user: any) => void;
  onNavigateToLogin: () => void;
}

export const RegisterScreen: React.FC<RegisterScreenProps> = ({
  onRegisterSuccess,
  onNavigateToLogin,
}) => {
  const [role, setRole] = useState<'CUSTOMER' | 'PROVIDER'>('CUSTOMER');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [businessName, setBusinessName] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async () => {
    // Validation
    if (!firstName.trim() || firstName.trim().length < 2) {
      Alert.alert('Validation Error', 'First name must be at least 2 characters');
      return;
    }
    if (!lastName.trim()) {
      Alert.alert('Validation Error', 'Last name is required');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      Alert.alert('Validation Error', 'Please enter a valid email address');
      return;
    }
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      Alert.alert('Validation Error', 'Please enter a valid 10-digit mobile number');
      return;
    }
    if (!password || password.length < 8) {
      Alert.alert('Validation Error', 'Password must be at least 8 characters');
      return;
    }
    if (role === 'PROVIDER' && (!businessName.trim() || businessName.trim().length < 3)) {
      Alert.alert('Validation Error', 'Business name must be at least 3 characters');
      return;
    }

    setIsLoading(true);
    try {
      const payload: any = {
        role,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase(),
        phone: cleanPhone,
        password,
        termsAccepted: true,
      };

      if (role === 'PROVIDER') {
        payload.businessName = businessName.trim();
        payload.city = city.trim();
      }

      const res = await mobileApiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      if (res.success && res.data) {
        await saveAuthTokens(res.data.accessToken, res.data.refreshToken);
        await saveUser(res.data.user);
        Alert.alert('Welcome to ServiceHub!', 'Your account has been created successfully.');
        onRegisterSuccess(res.data.user);
      } else {
        Alert.alert('Registration Failed', res.error?.message || 'Failed to create account. Please check your details.');
      }
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Connection error. Please try again.');
    } finally {
      setIsLoading(false);
    }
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
            <Ionicons name="sparkles" size={26} color="#FFFFFF" />
          </View>
          <Text style={styles.title}>Create Your Account</Text>
          <Text style={styles.subtitle}>Join 45,000+ satisfied customers and verified pros</Text>
        </View>

        <View style={styles.card}>
          {/* Account Role Selector */}
          <View style={styles.roleTabsContainer}>
            <TouchableOpacity
              style={[styles.roleTab, role === 'CUSTOMER' && styles.roleTabActive]}
              onPress={() => setRole('CUSTOMER')}
              activeOpacity={0.75}
            >
              <Ionicons
                name="person"
                size={16}
                color={role === 'CUSTOMER' ? Colors.primary : Colors.textMuted}
                style={{ marginRight: 6 }}
              />
              <Text style={[styles.roleTabText, role === 'CUSTOMER' && styles.roleTabTextActive]}>
                Customer
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.roleTab, role === 'PROVIDER' && styles.roleTabActive]}
              onPress={() => setRole('PROVIDER')}
              activeOpacity={0.75}
            >
              <Ionicons
                name="briefcase"
                size={16}
                color={role === 'PROVIDER' ? Colors.primary : Colors.textMuted}
                style={{ marginRight: 6 }}
              />
              <Text style={[styles.roleTabText, role === 'PROVIDER' && styles.roleTabTextActive]}>
                Service Partner
              </Text>
            </TouchableOpacity>
          </View>

          {/* Name Fields */}
          <View style={styles.nameRow}>
            <View style={{ flex: 1, marginRight: 6 }}>
              <Text style={styles.label}>First Name</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Rahul"
                  placeholderTextColor={Colors.textMuted}
                  selectionColor={Colors.primary}
                  value={firstName}
                  onChangeText={setFirstName}
                />
              </View>
            </View>
            <View style={{ flex: 1, marginLeft: 6 }}>
              <Text style={styles.label}>Last Name</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Sharma"
                  placeholderTextColor={Colors.textMuted}
                  selectionColor={Colors.primary}
                  value={lastName}
                  onChangeText={setLastName}
                />
              </View>
            </View>
          </View>

          {/* Email Field */}
          <Text style={styles.label}>Email Address</Text>
          <View style={styles.inputWrapper}>
            <Ionicons name="mail-outline" size={17} color={Colors.textMuted} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="rahul@example.com"
              placeholderTextColor={Colors.textMuted}
              selectionColor={Colors.primary}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>

          {/* Phone Field */}
          <Text style={styles.label}>Mobile Number (10 Digits)</Text>
          <View style={styles.inputWrapper}>
            <Text style={styles.phonePrefix}>+91</Text>
            <TextInput
              style={styles.input}
              placeholder="9876543210"
              placeholderTextColor={Colors.textMuted}
              selectionColor={Colors.primary}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              maxLength={10}
            />
          </View>

          {/* If Provider: Extra Fields */}
          {role === 'PROVIDER' && (
            <>
              <Text style={styles.label}>Business / Trade Agency Name</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="business-outline" size={17} color={Colors.textMuted} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Apex Electrical Solutions"
                  placeholderTextColor={Colors.textMuted}
                  selectionColor={Colors.primary}
                  value={businessName}
                  onChangeText={setBusinessName}
                />
              </View>

              <Text style={styles.label}>Operational City</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="location-outline" size={17} color={Colors.textMuted} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Bengaluru"
                  placeholderTextColor={Colors.textMuted}
                  selectionColor={Colors.primary}
                  value={city}
                  onChangeText={setCity}
                />
              </View>
            </>
          )}

          {/* Password Field */}
          <Text style={styles.label}>Password (Min. 8 Characters)</Text>
          <View style={styles.inputWrapper}>
            <Ionicons name="lock-closed-outline" size={17} color={Colors.textMuted} style={styles.inputIcon} />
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
            title={`Create ${role === 'CUSTOMER' ? 'Customer' : 'Partner'} Account`}
            size="lg"
            isLoading={isLoading}
            onPress={handleRegister}
            icon={<Ionicons name="checkmark-circle-outline" size={18} color="#FFFFFF" />}
            style={{ marginTop: 8 }}
          />

          {/* Link to Login */}
          <View style={styles.loginPromptRow}>
            <Text style={styles.loginPromptText}>Already have an account? </Text>
            <TouchableOpacity onPress={onNavigateToLogin}>
              <Text style={styles.loginLinkText}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.securityFooter}>
          By registering, you agree to ServiceHub's Terms & Guarantee Policies.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    padding: 20,
    paddingTop: 36,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 20,
  },
  logoBadge: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    ...Shadows.primaryGlow,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: Colors.textPrimary,
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },

  card: {
    backgroundColor: Colors.surface,
    padding: 20,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.sm,
  },

  roleTabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 14,
    padding: 4,
    marginBottom: 18,
    gap: 4,
  },
  roleTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 11,
  },
  roleTabActive: {
    backgroundColor: '#FFFFFF',
    ...Shadows.sm,
  },
  roleTabText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textMuted,
  },
  roleTabTextActive: {
    color: Colors.primary,
    fontWeight: '800',
  },

  nameRow: {
    flexDirection: 'row',
    marginBottom: 4,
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
    marginBottom: 14,
    height: 48,
  },
  inputIcon: {
    marginRight: 8,
  },
  phonePrefix: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 13,
    color: Colors.textPrimary,
    paddingVertical: 0,
  },

  loginPromptRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 18,
  },
  loginPromptText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  loginLinkText: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.primary,
  },

  securityFooter: {
    textAlign: 'center',
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 16,
  },
});

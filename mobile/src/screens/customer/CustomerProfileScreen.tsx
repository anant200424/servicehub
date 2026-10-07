import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useNavigation } from '../../navigation/NavigationContext';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/Badge';
import { DiagnosticModal } from '../../components/common/DiagnosticModal';

export const CustomerProfileScreen: React.FC = () => {
  const { colors, isDark, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const { navigate, setActiveTab } = useNavigation();

  const [isDiagnosticOpen, setIsDiagnosticOpen] = useState(false);

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out of ServiceHub?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await logout();
          },
        },
      ]
    );
  };

  const showGuaranteeAlert = () => {
    Alert.alert(
      'ServiceHub Trust & Safety',
      '• ₹10,000 Property Damage Protection\n• 30-Day Free Rework Warranty\n• 100% Biometric Aadhaar-Verified Specialists\n• Escrow Payment Released Only with 4-Digit Completion OTP'
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Top Header */}
      <View style={[styles.headerBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Account & Settings</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Profile Card Header */}
        <Card style={styles.profileCard} elevated>
          <View style={styles.avatarWrapper}>
            <View style={[styles.avatarCircle, { backgroundColor: colors.primaryLight, borderColor: colors.primaryBorder }]}>
              <Text style={[styles.avatarText, { color: colors.primary }]}>
                {user?.firstName?.[0] || 'U'}
              </Text>
            </View>
            <View style={[styles.verifiedBadge, { backgroundColor: colors.surface }]}>
              <Ionicons name="checkmark-circle" size={18} color={colors.primary} />
            </View>
          </View>

          <Text style={[styles.userName, { color: colors.textPrimary }]}>
            {user?.firstName} {user?.lastName}
          </Text>
          <Text style={[styles.userEmail, { color: colors.textSecondary }]}>{user?.email}</Text>
          {user?.phone ? (
            <Text style={[styles.userPhone, { color: colors.textMuted }]}>+91 {user.phone}</Text>
          ) : null}

          <View style={styles.badgeRow}>
            <Badge label="Verified Customer" variant="rose" />
            <Badge label="₹10,000 Insured" variant="completed" />
          </View>
        </Card>

        {/* Quick Summary Grid */}
        <View style={[styles.statsCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <TouchableOpacity
            style={styles.statItem}
            onPress={() => setActiveTab('BOOKINGS')}
            activeOpacity={0.7}
          >
            <Ionicons name="calendar-outline" size={20} color={colors.primary} />
            <Text style={[styles.statLabel, { color: colors.textPrimary }]}>Bookings</Text>
            <Text style={[styles.statSub, { color: colors.textMuted }]}>Track orders</Text>
          </TouchableOpacity>

          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />

          <TouchableOpacity
            style={styles.statItem}
            onPress={showGuaranteeAlert}
            activeOpacity={0.7}
          >
            <Ionicons name="shield-checkmark-outline" size={20} color={colors.success} />
            <Text style={[styles.statLabel, { color: colors.textPrimary }]}>Protection</Text>
            <Text style={[styles.statSub, { color: colors.textMuted }]}>₹10,000 Active</Text>
          </TouchableOpacity>

          <View style={[styles.statDivider, { backgroundColor: colors.border }]} />

          <TouchableOpacity
            style={styles.statItem}
            onPress={() => navigate('SUPPORT')}
            activeOpacity={0.7}
          >
            <Ionicons name="headset-outline" size={20} color={colors.info} />
            <Text style={[styles.statLabel, { color: colors.textPrimary }]}>Support</Text>
            <Text style={[styles.statSub, { color: colors.textMuted }]}>24/7 Helpline</Text>
          </TouchableOpacity>
        </View>

        {/* Settings Menu Options */}
        <View style={styles.sectionContainer}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Preferences & Tools</Text>

          {/* Dark Mode Toggle */}
          <View style={[styles.menuRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.menuIconCircle, { backgroundColor: colors.surfaceSubtle }]}>
              <Ionicons name={isDark ? 'moon' : 'sunny'} size={18} color={colors.primary} />
            </View>
            <View style={styles.menuTextContainer}>
              <Text style={[styles.menuTitle, { color: colors.textPrimary }]}>Dark Appearance</Text>
              <Text style={[styles.menuSub, { color: colors.textMuted }]}>
                {isDark ? 'Dark theme enabled' : 'Light theme enabled'}
              </Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: '#D1D5DB', true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          {/* Notifications */}
          <TouchableOpacity
            style={[styles.menuRow, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => navigate('NOTIFICATIONS')}
            activeOpacity={0.7}
          >
            <View style={[styles.menuIconCircle, { backgroundColor: colors.surfaceSubtle }]}>
              <Ionicons name="notifications-outline" size={18} color={colors.info} />
            </View>
            <View style={styles.menuTextContainer}>
              <Text style={[styles.menuTitle, { color: colors.textPrimary }]}>Notification Center</Text>
              <Text style={[styles.menuSub, { color: colors.textMuted }]}>Status updates & booking reminders</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>

          {/* Help & Support */}
          <TouchableOpacity
            style={[styles.menuRow, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => navigate('SUPPORT')}
            activeOpacity={0.7}
          >
            <View style={[styles.menuIconCircle, { backgroundColor: colors.surfaceSubtle }]}>
              <Ionicons name="help-buoy-outline" size={18} color={colors.success} />
            </View>
            <View style={styles.menuTextContainer}>
              <Text style={[styles.menuTitle, { color: colors.textPrimary }]}>Help & Support Desk</Text>
              <Text style={[styles.menuSub, { color: colors.textMuted }]}>Tickets & toll-free emergency call</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>

          {/* Developer Tunnel & Diagnostic Probe */}
          <TouchableOpacity
            style={[styles.menuRow, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => setIsDiagnosticOpen(true)}
            activeOpacity={0.7}
          >
            <View style={[styles.menuIconCircle, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="pulse" size={18} color={colors.primary} />
            </View>
            <View style={styles.menuTextContainer}>
              <Text style={[styles.menuTitle, { color: colors.textPrimary }]}>Network Diagnostics</Text>
              <Text style={[styles.menuSub, { color: colors.textMuted }]}>
                Probe Cloudflare tunnel, latency & DB health
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>

          {/* Service Guarantee Policy */}
          <TouchableOpacity
            style={[styles.menuRow, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={showGuaranteeAlert}
            activeOpacity={0.7}
          >
            <View style={[styles.menuIconCircle, { backgroundColor: colors.surfaceSubtle }]}>
              <Ionicons name="ribbon-outline" size={18} color={colors.primary} />
            </View>
            <View style={styles.menuTextContainer}>
              <Text style={[styles.menuTitle, { color: colors.textPrimary }]}>Service Guarantees & Terms</Text>
              <Text style={[styles.menuSub, { color: colors.textMuted }]}>30-Day rework & damage policy</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Sign Out Button */}
        <TouchableOpacity
          style={[styles.signOutBtn, { borderColor: colors.danger }]}
          onPress={handleSignOut}
          activeOpacity={0.8}
        >
          <Ionicons name="log-out-outline" size={18} color={colors.danger} style={{ marginRight: 8 }} />
          <Text style={[styles.signOutText, { color: colors.danger }]}>Sign Out of ServiceHub</Text>
        </TouchableOpacity>

        <Text style={[styles.versionText, { color: colors.textMuted }]}>
          ServiceHub Mobile v1.0.0 • Enterprise Edition
        </Text>
      </ScrollView>

      {/* Diagnostic Modal */}
      <DiagnosticModal visible={isDiagnosticOpen} onClose={() => setIsDiagnosticOpen(false)} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerBar: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  profileCard: {
    padding: 20,
    alignItems: 'center',
    borderRadius: 16,
    marginBottom: 16,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 10,
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '800',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    borderRadius: 10,
  },
  userName: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 12,
    marginBottom: 2,
  },
  userPhone: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 10,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  statsCard: {
    flexDirection: 'row',
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    marginBottom: 16,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 4,
  },
  statSub: {
    fontSize: 9,
    marginTop: 1,
  },
  statDivider: {
    width: 1,
    height: 32,
  },
  sectionContainer: {
    marginBottom: 16,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  menuIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  menuTextContainer: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  menuSub: {
    fontSize: 10,
    marginTop: 1,
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 12,
    marginTop: 8,
    marginBottom: 16,
  },
  signOutText: {
    fontSize: 13,
    fontWeight: '700',
  },
  versionText: {
    fontSize: 10,
    textAlign: 'center',
  },
});

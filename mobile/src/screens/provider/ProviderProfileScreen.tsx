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
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/Badge';
import { DiagnosticModal } from '../../components/common/DiagnosticModal';

export const ProviderProfileScreen: React.FC = () => {
  const { colors, isDark, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const [isDiagnosticOpen, setIsDiagnosticOpen] = useState(false);

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out of ServiceHub Specialist app?',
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

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.headerBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Specialist Profile & KYC</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Profile Card */}
        <Card style={styles.profileCard} elevated>
          <View style={styles.avatarWrapper}>
            <View style={[styles.avatarCircle, { backgroundColor: colors.primaryLight, borderColor: colors.primaryBorder }]}>
              <Text style={[styles.avatarText, { color: colors.primary }]}>
                {user?.businessName?.[0] || user?.firstName?.[0] || 'P'}
              </Text>
            </View>
            <View style={[styles.verifiedBadge, { backgroundColor: colors.surface }]}>
              <Ionicons name="checkmark-circle" size={18} color={colors.primary} />
            </View>
          </View>

          <Text style={[styles.businessName, { color: colors.textPrimary }]}>
            {user?.businessName || `${user?.firstName || 'Specialist'} ${user?.lastName || ''}`}
          </Text>
          <Text style={[styles.specialistEmail, { color: colors.textSecondary }]}>{user?.email}</Text>
          {user?.phone ? (
            <Text style={[styles.specialistPhone, { color: colors.textMuted }]}>+91 {user.phone}</Text>
          ) : null}

          <View style={styles.badgeRow}>
            <Badge label="KYC Cleared" variant="completed" />
            <Badge label="Aadhaar Biometric" variant="rose" />
            <Badge label="Police Verified" variant="info" />
          </View>
        </Card>

        {/* Accredited Trade & Skills */}
        <Card style={styles.sectionCard} elevated>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Accredited Trade Categories</Text>
          <View style={styles.skillsList}>
            {['AC Repair & Cooling Systems', 'Electrical Maintenance', 'Plumbing & Drainage'].map((skill, idx) => (
              <View key={idx} style={styles.skillItem}>
                <Ionicons name="checkmark-circle" size={16} color={colors.success} style={{ marginRight: 6 }} />
                <Text style={[styles.skillText, { color: colors.textPrimary }]}>{skill}</Text>
              </View>
            ))}
          </View>
        </Card>

        {/* Bank & Payout Settlement Card */}
        <Card style={styles.sectionCard} elevated>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Weekly Settlement Account</Text>
            <Badge label="Active Escrow" variant="completed" />
          </View>
          <Text style={[styles.bankDetail, { color: colors.textSecondary }]}>
            Bank: HDFC Bank Ltd • A/C: ••••••••••4819
          </Text>
          <Text style={[styles.bankDetail, { color: colors.textSecondary }]}>
            IFSC: HDFC0001234 • Status: Auto-credit every Monday
          </Text>
        </Card>

        {/* System & Tools */}
        <View style={styles.menuContainer}>
          <Text style={[styles.menuHeader, { color: colors.textSecondary }]}>Preferences</Text>

          {/* Dark Mode */}
          <View style={[styles.menuRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.menuIconCircle, { backgroundColor: colors.surfaceSubtle }]}>
              <Ionicons name={isDark ? 'moon' : 'sunny'} size={18} color={colors.primary} />
            </View>
            <View style={styles.menuTextContainer}>
              <Text style={[styles.menuTitle, { color: colors.textPrimary }]}>Dark Mode</Text>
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

          {/* Diagnostic Network Probe */}
          <TouchableOpacity
            style={[styles.menuRow, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={() => setIsDiagnosticOpen(true)}
            activeOpacity={0.7}
          >
            <View style={[styles.menuIconCircle, { backgroundColor: colors.primaryLight }]}>
              <Ionicons name="pulse" size={18} color={colors.primary} />
            </View>
            <View style={styles.menuTextContainer}>
              <Text style={[styles.menuTitle, { color: colors.textPrimary }]}>Diagnostic Network Probe</Text>
              <Text style={[styles.menuSub, { color: colors.textMuted }]}>
                Inspect Cloudflare tunnel, latency & DB health
              </Text>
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
          <Text style={[styles.signOutText, { color: colors.danger }]}>Sign Out of Specialist App</Text>
        </TouchableOpacity>

        <Text style={[styles.versionText, { color: colors.textMuted }]}>
          ServiceHub Specialist Mobile v1.0.0 • Verified Workforce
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
    marginBottom: 14,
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
  businessName: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 2,
  },
  specialistEmail: {
    fontSize: 12,
    marginBottom: 2,
  },
  specialistPhone: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 10,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    justifyContent: 'center',
  },
  sectionCard: {
    padding: 14,
    borderRadius: 14,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
  skillsList: {
    gap: 6,
  },
  skillItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  skillText: {
    fontSize: 12,
  },
  bankDetail: {
    fontSize: 11,
    lineHeight: 16,
  },
  menuContainer: {
    marginBottom: 16,
    gap: 8,
  },
  menuHeader: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 2,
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

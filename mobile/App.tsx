import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, StatusBar, ScrollView, Alert } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Shadows } from './src/theme/colors';
import { getUser, clearAuth } from './src/services/secureStore';
import { Badge } from './src/components/Badge';

// Screens
import { CustomerHomeScreen } from './src/screens/CustomerHomeScreen';
import { CustomerBookingsScreen } from './src/screens/CustomerBookingsScreen';
import { ProviderJobsScreen } from './src/screens/ProviderJobsScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { RegisterScreen } from './src/screens/RegisterScreen';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [currentTab, setCurrentTab] = useState<'HOME' | 'BOOKINGS' | 'ACCOUNT'>('HOME');
  const [authView, setAuthView] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      try {
        const u = await getUser();
        if (u) setUser(u);
      } finally {
        setIsInitializing(false);
      }
    }
    checkAuth();
  }, []);

  const handleLogout = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out of ServiceHub?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await clearAuth();
            setUser(null);
            setCurrentTab('HOME');
          },
        },
      ]
    );
  };

  if (isInitializing) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.center}>
          <View style={styles.splashLogo}>
            <Ionicons name="sparkles" size={28} color={Colors.primary} />
          </View>
          <Text style={styles.splashTitle}>ServiceHub</Text>
          <Text style={styles.splashSub}>Enterprise Home Services</Text>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  // If user is not logged in and taps Account, show auth
  if (!user && currentTab === 'ACCOUNT') {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
          <StatusBar barStyle="dark-content" backgroundColor={Colors.surface} />
          {authView === 'LOGIN' ? (
            <LoginScreen
              onLoginSuccess={(loggedInUser) => setUser(loggedInUser)}
              onNavigateToRegister={() => setAuthView('REGISTER')}
            />
          ) : (
            <RegisterScreen
              onRegisterSuccess={(registeredUser) => setUser(registeredUser)}
              onNavigateToLogin={() => setAuthView('LOGIN')}
            />
          )}
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  const isProvider = user?.role === 'PROVIDER';

  const navigateToTab = (tab: string) => {
    const upper = tab.toUpperCase();
    if (upper === 'HOME' || upper === 'BOOKINGS' || upper === 'ACCOUNT') {
      setCurrentTab(upper as any);
    }
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <StatusBar barStyle="dark-content" backgroundColor={Colors.surface} />

        {/* Main Content Area */}
        <View style={{ flex: 1 }}>
          {currentTab === 'HOME' && (
            isProvider ? <ProviderJobsScreen /> : <CustomerHomeScreen onNavigate={navigateToTab} user={user} />
          )}

          {currentTab === 'BOOKINGS' && (
            isProvider ? <ProviderJobsScreen /> : <CustomerBookingsScreen onNavigate={navigateToTab} />
          )}

          {currentTab === 'ACCOUNT' && (
            <ScrollView style={styles.accountScroll} showsVerticalScrollIndicator={false}>
              {/* Profile Card Header */}
              <View style={styles.profileHeaderCard}>
                <View style={styles.avatarWrapper}>
                  <View style={styles.avatarCircle}>
                    <Text style={styles.avatarText}>{user?.firstName?.[0] || 'U'}</Text>
                  </View>
                  <View style={styles.verifiedIconBadge}>
                    <Ionicons name="checkmark-circle" size={18} color={Colors.primary} />
                  </View>
                </View>

                <Text style={styles.userName}>{user?.firstName} {user?.lastName}</Text>
                <Text style={styles.userEmail}>{user?.email}</Text>
                {user?.phone ? <Text style={styles.userPhone}>+91 {user.phone}</Text> : null}

                <View style={styles.badgeRow}>
                  <Badge
                    label={isProvider ? 'Certified Specialist' : 'Verified Member'}
                    variant="rose"
                  />
                  <Badge label="₹10,000 Insured" variant="completed" />
                </View>
              </View>

              {/* Quick Actions Grid */}
              <View style={styles.statsCard}>
                <TouchableOpacity
                  style={styles.statItem}
                  onPress={() => setCurrentTab('BOOKINGS')}
                  activeOpacity={0.7}
                >
                  <Ionicons name="calendar-outline" size={22} color={Colors.primary} />
                  <Text style={styles.statLabel}>My Bookings</Text>
                  <Text style={styles.statSub}>View history</Text>
                </TouchableOpacity>

                <View style={styles.statDivider} />

                <TouchableOpacity
                  style={styles.statItem}
                  onPress={() => {
                    Alert.alert(
                      'ServiceHub Protection Guarantee',
                      'Every in-home service booking is backed by our ₹10,000 Property Damage Protection & 30-Day Free Rework Warranty.'
                    );
                  }}
                  activeOpacity={0.7}
                >
                  <Ionicons name="shield-checkmark-outline" size={22} color={Colors.success} />
                  <Text style={styles.statLabel}>Protection</Text>
                  <Text style={styles.statSub}>₹10,000 Active</Text>
                </TouchableOpacity>

                <View style={styles.statDivider} />

                <TouchableOpacity
                  style={styles.statItem}
                  onPress={() => {
                    Alert.alert(
                      'Official Helpline',
                      'Call 1800-SERVICE-HUB (1800-737-8423) or email support@servicehub.com for 24/7 dedicated support.'
                    );
                  }}
                  activeOpacity={0.7}
                >
                  <Ionicons name="headset-outline" size={22} color={Colors.info} />
                  <Text style={styles.statLabel}>Support</Text>
                  <Text style={styles.statSub}>24/7 Toll-free</Text>
                </TouchableOpacity>
              </View>

              {/* Grouped Menu Sections */}
              <View style={styles.menuSection}>
                <Text style={styles.menuSectionHeader}>Account & Preferences</Text>

                <TouchableOpacity
                  style={styles.menuRow}
                  onPress={() => setCurrentTab('BOOKINGS')}
                >
                  <View style={[styles.menuIconCircle, { backgroundColor: Colors.primaryLight }]}>
                    <Ionicons name="receipt-outline" size={18} color={Colors.primary} />
                  </View>
                  <View style={styles.menuTextContainer}>
                    <Text style={styles.menuTitle}>Order & Booking History</Text>
                    <Text style={styles.menuSubtitle}>Invoices, OTP status & service records</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.menuRow}
                  onPress={() => {
                    Alert.alert('Customer Helpline', 'Toll-free: 1800-737-8423\nEmail: support@servicehub.com');
                  }}
                >
                  <View style={[styles.menuIconCircle, { backgroundColor: Colors.infoBg }]}>
                    <Ionicons name="call-outline" size={18} color={Colors.info} />
                  </View>
                  <View style={styles.menuTextContainer}>
                    <Text style={styles.menuTitle}>Help & Support Center</Text>
                    <Text style={styles.menuSubtitle}>1800-SERVICE-HUB (Toll Free)</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.menuRow}
                  onPress={() => {
                    Alert.alert(
                      'ServiceHub Trust & Policies',
                      '100% Aadhaar-verified specialists\nFixed upfront pricing\nEscrow payment release upon Doorstep OTP\nZero doorstep negotiations'
                    );
                  }}
                >
                  <View style={[styles.menuIconCircle, { backgroundColor: Colors.successBg }]}>
                    <Ionicons name="ribbon-outline" size={18} color={Colors.success} />
                  </View>
                  <View style={styles.menuTextContainer}>
                    <Text style={styles.menuTitle}>Service Guarantee & Terms</Text>
                    <Text style={styles.menuSubtitle}>30-Day rework warranty & damage coverage</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
                </TouchableOpacity>
              </View>

              {/* Sign Out Card */}
              <TouchableOpacity
                style={styles.signOutButton}
                onPress={handleLogout}
                activeOpacity={0.8}
              >
                <Ionicons name="log-out-outline" size={18} color={Colors.danger} style={{ marginRight: 8 }} />
                <Text style={styles.signOutText}>Sign Out of ServiceHub</Text>
              </TouchableOpacity>

              <Text style={styles.versionFooter}>
                ServiceHub Mobile v1.0.0 (Expo SDK 57) • Enterprise Secure
              </Text>
            </ScrollView>
          )}
        </View>

        {/* Production-Grade Bottom Navigation Bar */}
        <View style={styles.bottomBar}>
          <TouchableOpacity
            style={styles.tabButton}
            onPress={() => setCurrentTab('HOME')}
            activeOpacity={0.75}
          >
            <View style={[styles.tabIconWrapper, currentTab === 'HOME' && styles.tabIconWrapperActive]}>
              <Ionicons
                name={currentTab === 'HOME' ? (isProvider ? 'briefcase' : 'home') : (isProvider ? 'briefcase-outline' : 'home-outline')}
                size={22}
                color={currentTab === 'HOME' ? Colors.primary : Colors.textMuted}
              />
            </View>
            <Text style={[styles.tabLabel, currentTab === 'HOME' && styles.activeTabLabel]}>
              {isProvider ? 'Jobs' : 'Explore'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabButton}
            onPress={() => {
              if (!user) {
                setCurrentTab('ACCOUNT');
              } else {
                setCurrentTab('BOOKINGS');
              }
            }}
            activeOpacity={0.75}
          >
            <View style={[styles.tabIconWrapper, currentTab === 'BOOKINGS' && styles.tabIconWrapperActive]}>
              <Ionicons
                name={currentTab === 'BOOKINGS' ? 'calendar' : 'calendar-outline'}
                size={22}
                color={currentTab === 'BOOKINGS' ? Colors.primary : Colors.textMuted}
              />
            </View>
            <Text style={[styles.tabLabel, currentTab === 'BOOKINGS' && styles.activeTabLabel]}>
              Bookings
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabButton}
            onPress={() => setCurrentTab('ACCOUNT')}
            activeOpacity={0.75}
          >
            <View style={[styles.tabIconWrapper, currentTab === 'ACCOUNT' && styles.tabIconWrapperActive]}>
              <Ionicons
                name={currentTab === 'ACCOUNT' ? 'person' : 'person-outline'}
                size={22}
                color={currentTab === 'ACCOUNT' ? Colors.primary : Colors.textMuted}
              />
            </View>
            <Text style={[styles.tabLabel, currentTab === 'ACCOUNT' && styles.activeTabLabel]}>
              {user ? 'Profile' : 'Sign In'}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.surface },
  splashLogo: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    ...Shadows.primaryGlow,
  },
  splashTitle: { fontSize: 22, fontWeight: '800', color: Colors.textPrimary, letterSpacing: -0.3 },
  splashSub: { fontSize: 13, color: Colors.textSecondary, marginTop: 4 },

  // Bottom Navigation Bar
  bottomBar: {
    height: 62,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
    ...Shadows.md,
  },
  tabButton: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingVertical: 4,
  },
  tabIconWrapper: {
    width: 36,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
  },
  tabIconWrapperActive: {
    backgroundColor: Colors.primaryLight,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textMuted,
    marginTop: 2,
    letterSpacing: 0.1,
  },
  activeTabLabel: {
    color: Colors.primary,
    fontWeight: '800',
  },

  // Account / Profile Screen
  accountScroll: {
    flex: 1,
    padding: 16,
    backgroundColor: Colors.background,
  },
  profileHeaderCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 16,
    ...Shadows.sm,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 12,
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.primaryBorder,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.primary,
  },
  verifiedIconBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: Colors.surface,
    borderRadius: 10,
    padding: 1,
  },
  userName: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginBottom: 3,
    letterSpacing: -0.3,
  },
  userEmail: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  userPhone: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textMuted,
    marginBottom: 12,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },

  // Stats Card
  statsCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 18,
    alignItems: 'center',
    justifyContent: 'space-around',
    ...Shadows.sm,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: Colors.border,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginTop: 4,
  },
  statSub: {
    fontSize: 10,
    color: Colors.textMuted,
    marginTop: 1,
  },

  // Grouped Menu
  menuSection: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 18,
    ...Shadows.sm,
  },
  menuSectionHeader: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginVertical: 10,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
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
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  menuSubtitle: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },

  // Sign out
  signOutButton: {
    flexDirection: 'row',
    backgroundColor: Colors.dangerBg,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.dangerBorder,
    marginBottom: 16,
  },
  signOutText: {
    color: Colors.danger,
    fontWeight: '700',
    fontSize: 14,
  },
  versionFooter: {
    textAlign: 'center',
    fontSize: 11,
    color: Colors.textMuted,
    marginBottom: 28,
  },
});


import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useNavigation } from './NavigationContext';

// Screens
import { ProviderHomeScreen } from '../screens/provider/ProviderHomeScreen';
import { ProviderJobDetailScreen } from '../screens/provider/ProviderJobDetailScreen';
import { ProviderEarningsScreen } from '../screens/provider/ProviderEarningsScreen';
import { ProviderPerformanceScreen } from '../screens/provider/ProviderPerformanceScreen';
import { ProviderProfileScreen } from '../screens/provider/ProviderProfileScreen';

export const ProviderNavigator: React.FC = () => {
  const { colors } = useTheme();
  const { currentScreen, activeTab, setActiveTab } = useNavigation();

  if (currentScreen === 'JOB_DETAIL') {
    return <ProviderJobDetailScreen />;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Active Tab Screen */}
      <View style={styles.screenContainer}>
        {activeTab === 'JOBS' && <ProviderHomeScreen />}
        {activeTab === 'EARNINGS' && <ProviderEarningsScreen />}
        {activeTab === 'PERFORMANCE' && <ProviderPerformanceScreen />}
        {activeTab === 'PROFILE' && <ProviderProfileScreen />}
      </View>

      {/* Specialist Bottom Navigation Tab Bar */}
      <View style={[styles.bottomBar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => setActiveTab('JOBS')}
          activeOpacity={0.7}
        >
          <View style={[styles.tabIconBox, activeTab === 'JOBS' && { backgroundColor: colors.primaryLight }]}>
            <Ionicons
              name={activeTab === 'JOBS' ? 'briefcase' : 'briefcase-outline'}
              size={20}
              color={activeTab === 'JOBS' ? colors.primary : colors.textMuted}
            />
          </View>
          <Text
            style={[
              styles.tabLabel,
              { color: activeTab === 'JOBS' ? colors.primary : colors.textMuted, fontWeight: activeTab === 'JOBS' ? '800' : '600' },
            ]}
          >
            Jobs
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => setActiveTab('EARNINGS')}
          activeOpacity={0.7}
        >
          <View style={[styles.tabIconBox, activeTab === 'EARNINGS' && { backgroundColor: colors.primaryLight }]}>
            <Ionicons
              name={activeTab === 'EARNINGS' ? 'wallet' : 'wallet-outline'}
              size={20}
              color={activeTab === 'EARNINGS' ? colors.primary : colors.textMuted}
            />
          </View>
          <Text
            style={[
              styles.tabLabel,
              { color: activeTab === 'EARNINGS' ? colors.primary : colors.textMuted, fontWeight: activeTab === 'EARNINGS' ? '800' : '600' },
            ]}
          >
            Earnings
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => setActiveTab('PERFORMANCE')}
          activeOpacity={0.7}
        >
          <View style={[styles.tabIconBox, activeTab === 'PERFORMANCE' && { backgroundColor: colors.primaryLight }]}>
            <Ionicons
              name={activeTab === 'PERFORMANCE' ? 'trending-up' : 'trending-up-outline'}
              size={20}
              color={activeTab === 'PERFORMANCE' ? colors.primary : colors.textMuted}
            />
          </View>
          <Text
            style={[
              styles.tabLabel,
              { color: activeTab === 'PERFORMANCE' ? colors.primary : colors.textMuted, fontWeight: activeTab === 'PERFORMANCE' ? '800' : '600' },
            ]}
          >
            Quality
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => setActiveTab('PROFILE')}
          activeOpacity={0.7}
        >
          <View style={[styles.tabIconBox, activeTab === 'PROFILE' && { backgroundColor: colors.primaryLight }]}>
            <Ionicons
              name={activeTab === 'PROFILE' ? 'person' : 'person-outline'}
              size={20}
              color={activeTab === 'PROFILE' ? colors.primary : colors.textMuted}
            />
          </View>
          <Text
            style={[
              styles.tabLabel,
              { color: activeTab === 'PROFILE' ? colors.primary : colors.textMuted, fontWeight: activeTab === 'PROFILE' ? '800' : '600' },
            ]}
          >
            Profile
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  screenContainer: { flex: 1 },
  bottomBar: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    paddingHorizontal: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  tabIconBox: {
    width: 38,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 10,
    marginTop: 2,
    letterSpacing: 0.1,
  },
});

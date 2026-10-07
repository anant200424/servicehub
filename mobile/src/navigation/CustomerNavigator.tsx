import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useNavigation } from './NavigationContext';

// Screens
import { CustomerHomeScreen } from '../screens/customer/CustomerHomeScreen';
import { CustomerBookingsScreen } from '../screens/customer/CustomerBookingsScreen';
import { CustomerProfileScreen } from '../screens/customer/CustomerProfileScreen';
import { CustomerServiceDetailScreen } from '../screens/customer/CustomerServiceDetailScreen';
import { CustomerBookingFlowScreen } from '../screens/customer/CustomerBookingFlowScreen';
import { CustomerNotificationsScreen } from '../screens/customer/CustomerNotificationsScreen';
import { CustomerSupportScreen } from '../screens/customer/CustomerSupportScreen';
import { NovaChatScreen } from '../screens/nova/NovaChatScreen';

export const CustomerNavigator: React.FC = () => {
  const { colors } = useTheme();
  const { currentScreen, activeTab, setActiveTab } = useNavigation();

  // If inside a stack screen, show the corresponding overlay
  if (currentScreen === 'SERVICE_DETAIL') {
    return <CustomerServiceDetailScreen />;
  }
  if (currentScreen === 'BOOKING_FLOW') {
    return <CustomerBookingFlowScreen />;
  }
  if (currentScreen === 'NOTIFICATIONS') {
    return <CustomerNotificationsScreen />;
  }
  if (currentScreen === 'SUPPORT') {
    return <CustomerSupportScreen />;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Active Tab Screen */}
      <View style={styles.screenContainer}>
        {activeTab === 'EXPLORE' && <CustomerHomeScreen />}
        {activeTab === 'BOOKINGS' && <CustomerBookingsScreen />}
        {activeTab === 'NOVA' && <NovaChatScreen />}
        {activeTab === 'PROFILE' && <CustomerProfileScreen />}
      </View>

      {/* Production Bottom Navigation Tab Bar */}
      <View style={[styles.bottomBar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => setActiveTab('EXPLORE')}
          activeOpacity={0.7}
        >
          <View style={[styles.tabIconBox, activeTab === 'EXPLORE' && { backgroundColor: colors.primaryLight }]}>
            <Ionicons
              name={activeTab === 'EXPLORE' ? 'home' : 'home-outline'}
              size={20}
              color={activeTab === 'EXPLORE' ? colors.primary : colors.textMuted}
            />
          </View>
          <Text
            style={[
              styles.tabLabel,
              { color: activeTab === 'EXPLORE' ? colors.primary : colors.textMuted, fontWeight: activeTab === 'EXPLORE' ? '800' : '600' },
            ]}
          >
            Explore
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => setActiveTab('BOOKINGS')}
          activeOpacity={0.7}
        >
          <View style={[styles.tabIconBox, activeTab === 'BOOKINGS' && { backgroundColor: colors.primaryLight }]}>
            <Ionicons
              name={activeTab === 'BOOKINGS' ? 'calendar' : 'calendar-outline'}
              size={20}
              color={activeTab === 'BOOKINGS' ? colors.primary : colors.textMuted}
            />
          </View>
          <Text
            style={[
              styles.tabLabel,
              { color: activeTab === 'BOOKINGS' ? colors.primary : colors.textMuted, fontWeight: activeTab === 'BOOKINGS' ? '800' : '600' },
            ]}
          >
            Bookings
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => setActiveTab('NOVA')}
          activeOpacity={0.7}
        >
          <View style={[styles.tabIconBox, activeTab === 'NOVA' && { backgroundColor: colors.primaryLight }]}>
            <Ionicons
              name={activeTab === 'NOVA' ? 'sparkles' : 'sparkles-outline'}
              size={20}
              color={activeTab === 'NOVA' ? colors.primary : colors.textMuted}
            />
          </View>
          <Text
            style={[
              styles.tabLabel,
              { color: activeTab === 'NOVA' ? colors.primary : colors.textMuted, fontWeight: activeTab === 'NOVA' ? '800' : '600' },
            ]}
          >
            Nova AI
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

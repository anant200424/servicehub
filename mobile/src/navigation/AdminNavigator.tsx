import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { AdminOpsScreen } from '../screens/admin/AdminOpsScreen';

export const AdminNavigator: React.FC = () => {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AdminOpsScreen />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
});

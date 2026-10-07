import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';

export const AuthNavigator: React.FC = () => {
  const { colors } = useTheme();
  const { refreshProfile } = useAuth();
  const [authView, setAuthView] = useState<'LOGIN' | 'REGISTER'>('LOGIN');

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {authView === 'LOGIN' ? (
        <LoginScreen
          onLoginSuccess={() => refreshProfile()}
          onNavigateToRegister={() => setAuthView('REGISTER')}
        />
      ) : (
        <RegisterScreen
          onRegisterSuccess={() => refreshProfile()}
          onNavigateToLogin={() => setAuthView('LOGIN')}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
});

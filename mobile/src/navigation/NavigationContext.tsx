import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { BackHandler } from 'react-native';

export interface RouteState {
  screen: string;
  params?: any;
}

interface NavigationContextType {
  currentScreen: string;
  params: any;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  navigate: (screen: string, params?: any) => void;
  goBack: () => boolean;
  reset: (screen: string, params?: any) => void;
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

export const NavigationProvider: React.FC<{ children: React.ReactNode; initialScreen?: string }> = ({
  children,
  initialScreen = 'MAIN',
}) => {
  const [history, setHistory] = useState<RouteState[]>([{ screen: initialScreen }]);
  const [activeTab, setActiveTabState] = useState<string>('EXPLORE');

  const currentRoute = history[history.length - 1] || { screen: initialScreen };

  const navigate = useCallback((screen: string, params?: any) => {
    setHistory((prev) => [...prev, { screen, params }]);
  }, []);

  const goBack = useCallback(() => {
    if (history.length > 1) {
      setHistory((prev) => prev.slice(0, -1));
      return true;
    }
    return false;
  }, [history]);

  const reset = useCallback((screen: string, params?: any) => {
    setHistory([{ screen, params }]);
  }, []);

  const setActiveTab = useCallback((tab: string) => {
    setActiveTabState(tab);
    // Reset to MAIN when switching tabs
    setHistory([{ screen: 'MAIN' }]);
  }, []);

  // Handle hardware Android back button
  useEffect(() => {
    const onBackPress = () => {
      if (history.length > 1) {
        goBack();
        return true; // handled
      }
      if (activeTab !== 'EXPLORE' && activeTab !== 'JOBS') {
        setActiveTab('EXPLORE');
        return true; // handled
      }
      return false; // let system handle
    };

    const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => subscription.remove();
  }, [history, goBack, activeTab, setActiveTab]);

  return (
    <NavigationContext.Provider
      value={{
        currentScreen: currentRoute.screen,
        params: currentRoute.params,
        activeTab,
        setActiveTab,
        navigate,
        goBack,
        reset,
      }}
    >
      {children}
    </NavigationContext.Provider>
  );
};

export const useNavigation = (): NavigationContextType => {
  const ctx = useContext(NavigationContext);
  if (!ctx) {
    throw new Error('useNavigation must be used within a NavigationProvider');
  }
  return ctx;
};

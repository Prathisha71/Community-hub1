import React from 'react';
import { Platform } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/context/AuthContext';
import { ThemeProvider, useTheme } from './src/theme/theme';
import { RootNavigator } from './src/navigation/RootNavigator';
import { initDB } from './src/database/db';
import { LoadingScreen, ErrorBoundary } from './src/components';

// PWA Service Worker Registration
if (Platform.OS === 'web' && typeof window !== 'undefined') {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/service-worker.js').then(registration => {
        console.log('SW registered: ', registration);
      }).catch(registrationError => {
        console.log('SW registration failed: ', registrationError);
      });
    });
  }
}

function AppContent() {
  const { isDarkMode } = useTheme();
  
  const navTheme = {
    ...(isDarkMode ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDarkMode ? DarkTheme.colors : DefaultTheme.colors),
      background: isDarkMode ? '#0F172A' : '#F8F9FA',
      card: isDarkMode ? '#1E293B' : '#FFFFFF',
      text: isDarkMode ? '#F8FAFC' : '#343A40',
      border: isDarkMode ? '#334155' : '#DEE2E6',
    }
  };

  return (
    <NavigationContainer key={isDarkMode ? 'dark-theme' : 'light-theme'} theme={navTheme}>
      <RootNavigator />
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
    </NavigationContainer>
  );
}

export default function App() {
  const [dbReady, setDbReady] = React.useState(false);

  React.useEffect(() => {
    initDB().then(() => setDbReady(true)).catch(console.error);
  }, []);

  return (
    <SafeAreaProvider style={{ flex: 1 }}>
      <ErrorBoundary>
        {!dbReady ? (
          <LoadingScreen message="Initializing Database..." />
        ) : (
          <ThemeProvider>
            <AuthProvider>
              <AppContent />
            </AuthProvider>
          </ThemeProvider>
        )}
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}

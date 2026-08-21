import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider, useApp } from '@/context/AppContext';
import { AnimatedSplashOverlay } from '@/components/AnimatedSplashOverlay';
import { QuickToast } from '@/components/QuickToast';
import { AuthModal } from '@/components/AuthModal';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Palette } from '@/constants/theme';

function NavigationStack() {
  const { showAuthModal, setShowAuthModal } = useApp();

  return (
    <ErrorBoundary>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Palette.warmIvory },
          animation: 'slide_from_right',
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)/welcome" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)/login" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)/signup" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)/verification" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)/profile-setup" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)/forgot-password" options={{ headerShown: false }} />
        <Stack.Screen name="class/[id]" options={{ headerShown: false, presentation: 'card' }} />
        <Stack.Screen name="admin/index" options={{ headerShown: false, presentation: 'modal' }} />
      </Stack>

      <AuthModal visible={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </ErrorBoundary>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <StatusBar style="dark" />
        <AnimatedSplashOverlay />
        <NavigationStack />
        <QuickToast />
      </AppProvider>
    </SafeAreaProvider>
  );
}

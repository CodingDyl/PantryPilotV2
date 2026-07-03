import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts, PlayfairDisplay_700Bold } from '@expo-google-fonts/playfair-display';
import { DMSans_400Regular, DMSans_500Medium } from '@expo-google-fonts/dm-sans';
import * as SplashScreen from 'expo-splash-screen';
import { useUserAuthSession } from '@/hooks/useUserAuthSession';
import { SentryService } from '@/lib/observability/SentryService';
import { AnalyticsService } from '@/lib/analytics/AnalyticsService';
import { useToast } from '@/hooks/useToast';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { GlobalErrorBoundary } from '@/components/shared/GlobalErrorBoundary';
import NetworkStatusBanner from '@/components/shared/NetworkStatusBanner';
import ToastNotification from '@/components/shared/ToastNotification';
import '../global.css';

SplashScreen.preventAutoHideAsync();

// Initialise observability and analytics once at module load.
SentryService.init();
AnalyticsService.init();

function useProtectedRoute(
  isLoggedIn: boolean,
  isLoading: boolean,
  hasCompletedOnboarding: boolean,
) {
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inOnboardingGroup = segments[0] === '(onboarding)';
    const inTabsGroup = segments[0] === '(tabs)';
    // Settings sub-screens live in a top-level stack outside (tabs); an onboarded
    // user is allowed to be there, so it must not trigger a bounce back to tabs.
    const inSettingsGroup = segments[0] === 'settings';

    if (!isLoggedIn && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (isLoggedIn && !hasCompletedOnboarding && !inOnboardingGroup) {
      router.replace('/(onboarding)/step-dietary');
    } else if (isLoggedIn && hasCompletedOnboarding && !inTabsGroup && !inSettingsGroup) {
      router.replace('/(tabs)/');
    }
    // All other states are already in the correct group — no redirect needed.
  }, [isLoggedIn, isLoading, hasCompletedOnboarding, segments, router]);
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    PlayfairDisplay_700Bold,
    DMSans_400Regular,
    DMSans_500Medium,
  });

  const { isLoggedIn, isLoading, hasCompletedOnboarding } = useUserAuthSession();
  const { isOnline } = useNetworkStatus();
  const { message, type, hideToast } = useToast();

  useProtectedRoute(isLoggedIn, isLoading || !fontsLoaded, hasCompletedOnboarding);

  useEffect(() => {
    if (fontsLoaded && !isLoading) SplashScreen.hideAsync();
  }, [fontsLoaded, isLoading]);

  if (!fontsLoaded) return null;

  return (
    <GlobalErrorBoundary>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
      <NetworkStatusBanner isOnline={isOnline} />
      <ToastNotification message={message} type={type} onHide={hideToast} />
    </GlobalErrorBoundary>
  );
}

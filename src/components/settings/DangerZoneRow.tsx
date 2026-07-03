import { useState } from 'react';
import { View, Text, Pressable, Alert, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import Icon from '@/components/shared/Icon';
import { AppwriteAuthService } from '@/lib/appwrite/AppwriteAuthService';
import { AnalyticsService } from '@/lib/analytics/AnalyticsService';
import { SentryService } from '@/lib/observability/SentryService';
import { useAuthStore } from '@/store/useAuthStore';
import { colors, fonts, radius, shadow } from '@/constants/Theme';
import type { DangerZoneRowProps } from './DangerZoneRow.types';

export default function DangerZoneRow({ onLogoutSuccess }: DangerZoneRowProps) {
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { setUser, setHasCompletedOnboarding } = useAuthStore();

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          setIsLoggingOut(true);
          try {
            await AppwriteAuthService.logoutUser();
            AnalyticsService.track('logout');
            AnalyticsService.reset();
            SentryService.clearUser();
            setUser(null);
            setHasCompletedOnboarding(false);
            onLogoutSuccess();
            router.replace('/(auth)/login');
          } catch {
            Alert.alert('Error', 'Could not sign out. Please try again.');
          } finally {
            setIsLoggingOut(false);
          }
        },
      },
    ]);
  };

  return (
    <View
      style={{
        backgroundColor: colors.ivory,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        overflow: 'hidden',
        ...shadow.sm,
      }}
    >
      <Pressable
        onPress={isLoggingOut ? undefined : handleLogout}
        disabled={isLoggingOut}
        accessibilityRole="button"
        accessibilityLabel="Log out of your account"
      >
        {({ pressed }) => (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              minHeight: 56,
              paddingVertical: 12,
              paddingHorizontal: 16,
              backgroundColor: pressed ? colors.dangerTint : 'transparent',
            }}
          >
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: radius.pill,
                backgroundColor: colors.dangerTint,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="logout" color={colors.danger} size={17} strokeWidth={1.9} />
            </View>

            <Text
              style={{
                fontFamily: fonts.medium,
                fontSize: 15,
                color: colors.danger,
                marginLeft: 12,
              }}
            >
              {isLoggingOut ? 'Signing out…' : 'Sign Out'}
            </Text>

            <View style={{ flex: 1 }} />

            {isLoggingOut ? <ActivityIndicator color={colors.danger} size="small" /> : null}
          </View>
        )}
      </Pressable>
    </View>
  );
}

import { useState } from 'react';
import { Alert } from 'react-native';
import { router } from 'expo-router';
import { AppwriteAuthService } from '@/lib/appwrite/AppwriteAuthService';
import { useAuthStore } from '@/store/useAuthStore';
import SettingsRow from './SettingsRow';
import type { LogoutButtonProps } from './LogoutButton.types';

export default function LogoutButton({ onLogoutSuccess }: LogoutButtonProps) {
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
            // Clear global auth state before navigating so useProtectedRoute
            // immediately sees isLoggedIn=false.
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
    <SettingsRow
      label={isLoggingOut ? 'Signing out…' : 'Sign Out'}
      onPress={isLoggingOut ? undefined : handleLogout}
      icon="logout"
      isDestructive
    />
  );
}

import { useEffect } from 'react';
import { useAuthStore } from '@/store/useAuthStore';

export function useUserAuthSession() {
  const { user, isLoading, hasCompletedOnboarding, refreshSession } = useAuthStore();

  // Trigger the initial session check once when the root layout mounts.
  useEffect(() => {
    refreshSession();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    user,
    isLoading,
    isLoggedIn: user !== null,
    hasCompletedOnboarding,
    refreshSession,
  };
}

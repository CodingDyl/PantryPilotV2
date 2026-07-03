import { create } from 'zustand';
import type { Models } from 'appwrite';
import { AppwriteAuthService } from '@/lib/appwrite/AppwriteAuthService';
import { AppwritePreferencesService } from '@/lib/appwrite/AppwritePreferencesService';

const SESSION_TIMEOUT_MS = 8000;

interface AuthStore {
  user: Models.User<Models.Preferences> | null;
  isLoading: boolean;
  hasCompletedOnboarding: boolean;
  setUser: (user: Models.User<Models.Preferences> | null) => void;
  setIsLoading: (v: boolean) => void;
  setHasCompletedOnboarding: (v: boolean) => void;
  refreshSession: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  isLoading: true,
  hasCompletedOnboarding: false,

  setUser: (user) => set({ user }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setHasCompletedOnboarding: (hasCompletedOnboarding) => set({ hasCompletedOnboarding }),

  refreshSession: async () => {
    set({ isLoading: true });

    const timeoutId = setTimeout(() => {
      set({ isLoading: false });
    }, SESSION_TIMEOUT_MS);

    try {
      const currentUser = await AppwriteAuthService.getCurrentSession();
      const hasPrefs = currentUser
        ? (await AppwritePreferencesService.getPreferencesByUserId(currentUser.$id)) !== null
        : false;
      set({ user: currentUser, hasCompletedOnboarding: hasPrefs });
    } catch (err) {
      set({ user: null, hasCompletedOnboarding: false });
    } finally {
      clearTimeout(timeoutId);
      set({ isLoading: false });
    }
  },
}));

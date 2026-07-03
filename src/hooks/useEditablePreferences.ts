import { useState, useEffect, useCallback } from 'react';
import { Alert } from 'react-native';
import { useUserAuthSession } from './useUserAuthSession';
import { useWeeklyMenuGeneration } from './useWeeklyMenuGeneration';
import { useUserPreferenceStore } from '@/store/useUserPreferenceStore';
import { AppwritePreferencesService } from '@/lib/appwrite/AppwritePreferencesService';
import { AppwriteMenuService } from '@/lib/appwrite/AppwriteMenuService';
import { AnalyticsService } from '@/lib/analytics/AnalyticsService';
import type { UserPreferences } from '@/types/UserPreferences.types';

interface UseEditablePreferencesResult {
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  savePreferences: () => Promise<UserPreferences | undefined>;
}

/**
 * Orchestrates preference editing:
 *   load saved prefs → hydrate the store (chips/cards render pre-selected) →
 *   save → conditionally prompt to regenerate this week's menu (Decision 1B).
 */
export function useEditablePreferences(): UseEditablePreferencesResult {
  const { user } = useUserAuthSession();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const store = useUserPreferenceStore();
  const { generateMenu } = useWeeklyMenuGeneration();

  // Hydrate the store with saved prefs on mount so the reused onboarding
  // selectors render pre-filled.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!user) return;
      const saved = await AppwritePreferencesService.getPreferencesByUserId(user.$id);
      if (!cancelled && saved) {
        store.setAllPreferences({
          dietaryRestrictions: saved.dietaryRestrictions,
          householdSize: saved.householdSize,
          budgetTier: saved.budgetTier,
        });
      }
      if (!cancelled) setIsLoading(false);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const savePreferences = useCallback(async (): Promise<UserPreferences | undefined> => {
    if (!user || !store.householdSize || !store.budgetTier) return undefined;
    setIsSaving(true);
    setError(null);
    try {
      const saved = await AppwritePreferencesService.savePreferences({
        userId: user.$id,
        dietaryRestrictions: store.dietaryRestrictions,
        householdSize: store.householdSize,
        budgetTier: store.budgetTier,
      });

      AnalyticsService.track('preferences_updated', {
        householdSize: store.householdSize,
        budgetTier: store.budgetTier,
        dietaryCount: store.dietaryRestrictions.length,
      });

      // Decision 1B: only prompt to regenerate if a menu already exists this week.
      const existing = await AppwriteMenuService.fetchCurrentWeekMenu(user.$id);
      if (existing) {
        Alert.alert(
          'Apply to this week?',
          "Your preferences are saved. Regenerate this week's menu to match your new choices? Your current menu will be replaced.",
          [
            { text: 'Keep Current Menu', style: 'cancel' },
            {
              text: 'Regenerate',
              onPress: () => {
                AnalyticsService.track('menu_regenerated_from_preferences', {
                  householdSize: store.householdSize ?? '',
                  budgetTier: store.budgetTier ?? '',
                });
                // forceRegenerate = true overrides the weekly rate-limit for the
                // owner's explicit, preference-driven regeneration.
                void generateMenu(user.$id, true);
              },
            },
          ],
        );
      }

      return saved;
    } catch (err) {
      setError('Could not save your preferences. Please try again.');
      throw err;
    } finally {
      setIsSaving(false);
    }
  }, [user, store, generateMenu]);

  return { isLoading, isSaving, error, savePreferences };
}

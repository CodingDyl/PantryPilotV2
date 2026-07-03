import { useState } from 'react';
import { AppwritePreferencesService } from '@/lib/appwrite/AppwritePreferencesService';
import { useUserPreferenceStore } from '@/store/useUserPreferenceStore';
import type { UserPreferences } from '@/types/UserPreferences.types';
import type { HouseholdSize, BudgetTier } from '@/types/UserPreferences.types';

export function useUserPreferences() {
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const store = useUserPreferenceStore();

  const savePreferences = async (userId: string): Promise<boolean> => {
    if (!store.householdSize || !store.budgetTier) return false;

    setIsSaving(true);
    setError(null);
    try {
      await AppwritePreferencesService.savePreferences({
        userId,
        dietaryRestrictions: store.dietaryRestrictions,
        householdSize: store.householdSize as HouseholdSize,
        budgetTier: store.budgetTier as BudgetTier,
      });
      return true;
    } catch (err: unknown) {
      const appwriteErr = err as { message?: string; code?: number };
      const message = appwriteErr.message ?? 'Something went wrong. Please try again.';
      setError(message);
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  return { savePreferences, isSaving, error };
}

import { create } from 'zustand';
import type { DietaryRestriction, HouseholdSize, BudgetTier } from '@/types/UserPreferences.types';

interface UserPreferenceState {
  dietaryRestrictions: DietaryRestriction[];
  householdSize: HouseholdSize | null;
  budgetTier: BudgetTier | null;
  toggleDietaryRestriction: (value: DietaryRestriction) => void;
  setHouseholdSize: (value: HouseholdSize) => void;
  setBudgetTier: (value: BudgetTier) => void;
  setAllPreferences: (prefs: {
    dietaryRestrictions: DietaryRestriction[];
    householdSize: HouseholdSize;
    budgetTier: BudgetTier;
  }) => void;
  resetPreferences: () => void;
}

export const useUserPreferenceStore = create<UserPreferenceState>((set) => ({
  dietaryRestrictions: [],
  householdSize: null,
  budgetTier: null,

  toggleDietaryRestriction: (value) =>
    set((state) => {
      if (value === 'none') {
        return { dietaryRestrictions: ['none'] };
      }
      const without = state.dietaryRestrictions.filter((r) => r !== 'none' && r !== value);
      if (state.dietaryRestrictions.includes(value)) {
        return { dietaryRestrictions: without };
      }
      return { dietaryRestrictions: [...without, value] };
    }),

  setHouseholdSize: (value) => set({ householdSize: value }),
  setBudgetTier: (value) => set({ budgetTier: value }),

  // Inverse of the onboarding build-up: load existing saved values back INTO the
  // store so edit screens (which read from the store) render pre-selected.
  setAllPreferences: (prefs) =>
    set({
      dietaryRestrictions: prefs.dietaryRestrictions,
      householdSize: prefs.householdSize,
      budgetTier: prefs.budgetTier,
    }),

  resetPreferences: () => set({ dietaryRestrictions: [], householdSize: null, budgetTier: null }),
}));

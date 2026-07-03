import type { DietaryRestriction, HouseholdSize, BudgetTier } from '@/types/UserPreferences.types';

export interface DietaryOption {
  value: DietaryRestriction;
  label: string;
  emoji: string;
}

export interface HouseholdOption {
  value: HouseholdSize;
  label: string;
  description: string;
  emoji: string;
}

export interface BudgetOption {
  value: BudgetTier;
  label: string;
  description: string;
  emoji: string;
}

export const DIETARY_OPTIONS: DietaryOption[] = [
  { value: 'none', label: 'No restrictions', emoji: '🍽️' },
  { value: 'vegetarian', label: 'Vegetarian', emoji: '🥦' },
  { value: 'vegan', label: 'Vegan', emoji: '🌱' },
  { value: 'halaal', label: 'Halaal', emoji: '☪️' },
  { value: 'no_pork', label: 'No Pork', emoji: '🚫' },
  { value: 'dairy_free', label: 'Dairy Free', emoji: '🥛' },
  { value: 'gluten_free', label: 'Gluten Free', emoji: '🌾' },
  { value: 'nut_free', label: 'Nut Free', emoji: '🥜' },
];

export const HOUSEHOLD_OPTIONS: HouseholdOption[] = [
  { value: 'solo', label: 'Just Me', description: '1 person', emoji: '🧑' },
  { value: 'couple', label: 'Couple', description: '2 people', emoji: '👫' },
  { value: 'small_family', label: 'Small Family', description: '3–4 people', emoji: '👨‍👩‍👧' },
  { value: 'large_family', label: 'Large Family', description: '5+ people', emoji: '👨‍👩‍👧‍👦' },
];

export const BUDGET_OPTIONS: BudgetOption[] = [
  {
    value: 'budget',
    label: 'Budget',
    description: 'Under R80 per meal — Checkers/Pick n Pay everyday basics',
    emoji: '💚',
  },
  {
    value: 'mid',
    label: 'Mid-Range',
    description: 'R80–R150 per meal — quality ingredients, balanced variety',
    emoji: '🌿',
  },
  {
    value: 'premium',
    label: 'Premium',
    description: 'R150+ per meal — free-range, organic, specialty cuts',
    emoji: '✨',
  },
];

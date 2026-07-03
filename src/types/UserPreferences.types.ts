export type DietaryRestriction =
  | 'vegetarian'
  | 'vegan'
  | 'halaal'
  | 'no_pork'
  | 'dairy_free'
  | 'gluten_free'
  | 'nut_free'
  | 'none';

export type HouseholdSize = 'solo' | 'couple' | 'small_family' | 'large_family';

export type BudgetTier = 'budget' | 'mid' | 'premium';

export interface UserPreferences {
  $id?: string;
  $createdAt?: string;  // Auto-managed — never set manually
  $updatedAt?: string; 
  userId: string;
  dietaryRestrictions: DietaryRestriction[];
  householdSize: HouseholdSize;
  budgetTier: BudgetTier;
}
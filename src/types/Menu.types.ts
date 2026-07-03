export type DayOfWeek =
  | 'monday' | 'tuesday' | 'wednesday'
  | 'thursday' | 'friday' | 'saturday' | 'sunday';

export interface Meal {
  $id?: string;
  $createdAt?: string;  // Auto-managed — never set manually
  $updatedAt?: string; 
  userId: string;
  weeklyMenuId: string;
  dayOfWeek: DayOfWeek;
  mealName: string;
  description: string;
  ingredients: string[];
  steps: string[];
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  isSwapped: boolean;
}

export interface WeeklyMenu {
  $id?: string;
  $createdAt?: string;  // Auto-managed — never set manually
  $updatedAt?: string; 
  userId: string;
  weekStartDate: string; // YYYY-MM-DD
  meals: string[]; // Meal document IDs
}
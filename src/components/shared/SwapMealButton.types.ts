import type { Meal } from '@/types/Menu.types';

export interface SwapMealButtonProps {
  mealId: string;
  dayOfWeek: string;
  onSwapComplete: (updatedMeal: Meal) => void;
}

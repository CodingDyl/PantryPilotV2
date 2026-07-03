import { create } from 'zustand';
import type { Meal, WeeklyMenu } from '@/types/Menu.types';

interface WeeklyMenuState {
  currentMenu: WeeklyMenu | null;
  meals: Meal[];
  setCurrentMenu: (menu: WeeklyMenu) => void;
  setMeals: (meals: Meal[]) => void;
  swapMealInStore: (mealId: string, updatedMeal: Meal) => void;
  clearMenu: () => void;
}

export const useWeeklyMenuStore = create<WeeklyMenuState>((set) => ({
  currentMenu: null,
  meals: [],
  setCurrentMenu: (menu) => set({ currentMenu: menu }),
  setMeals: (meals) => set({ meals }),
  swapMealInStore: (mealId, updatedMeal) =>
    set((state) => ({
      meals: state.meals.map((m) => (m.$id === mealId ? updatedMeal : m)),
    })),
  clearMenu: () => set({ currentMenu: null, meals: [] }),
}));

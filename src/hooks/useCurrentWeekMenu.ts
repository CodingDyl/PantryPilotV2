import { useState, useEffect, useCallback } from 'react';
import { AppwriteMenuService } from '@/lib/appwrite/AppwriteMenuService';
import { useWeeklyMenuStore } from '@/store/useWeeklyMenuStore';

export function useCurrentWeekMenu(userId: string | undefined) {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const setCurrentMenu = useWeeklyMenuStore((s) => s.setCurrentMenu);
  const setMeals = useWeeklyMenuStore((s) => s.setMeals);
  const meals = useWeeklyMenuStore((s) => s.meals);
  const currentMenu = useWeeklyMenuStore((s) => s.currentMenu);

  const fetchMenu = useCallback(async () => {
    if (!userId) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const result = await AppwriteMenuService.fetchCurrentWeekMenu(userId);
      if (result) {
        setCurrentMenu(result.menu);
        setMeals(result.meals);
      }
    } catch {
      setError('Could not load your menu. Pull down to retry.');
    } finally {
      setIsLoading(false);
    }
  }, [userId, setCurrentMenu, setMeals]);

  useEffect(() => {
    fetchMenu();
  }, [fetchMenu]);

  return { currentMenu, meals, isLoading, error, refetch: fetchMenu };
}

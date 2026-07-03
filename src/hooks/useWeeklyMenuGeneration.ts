import { useState, useCallback } from 'react';
import { AnalyticsService } from '@/lib/analytics/AnalyticsService';
import { AppwritePreferencesService } from '@/lib/appwrite/AppwritePreferencesService';
import { AppwriteMenuService } from '@/lib/appwrite/AppwriteMenuService';
import { ClaudeMenuService } from '@/lib/claude/ClaudeMenuService';
import { useWeeklyMenuStore } from '@/store/useWeeklyMenuStore';

interface UseWeeklyMenuGenerationResult {
  isGenerating: boolean;
  isLoadingExisting: boolean;
  error: string | null;
  generateMenu: (userId: string, forceRegenerate?: boolean) => Promise<void>;
  loadExistingMenu: (userId: string) => Promise<void>;
}

export function useWeeklyMenuGeneration(): UseWeeklyMenuGenerationResult {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoadingExisting, setIsLoadingExisting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const setCurrentMenu = useWeeklyMenuStore((s) => s.setCurrentMenu);
  const setMeals = useWeeklyMenuStore((s) => s.setMeals);

  const loadExistingMenu = useCallback(
    async (userId: string) => {
      setIsLoadingExisting(true);
      setError(null);
      try {
        const existing = await AppwriteMenuService.fetchCurrentWeekMenu(userId);
        if (existing) {
          setCurrentMenu(existing.menu);
          setMeals(existing.meals);
        }
      } catch (err) {
        console.error('[useWeeklyMenuGeneration] loadExistingMenu failed:', err);
        // Silently fail — no existing menu is a normal state
      } finally {
        setIsLoadingExisting(false);
      }
    },
    [setCurrentMenu, setMeals],
  );

  const generateMenu = useCallback(
    async (userId: string, forceRegenerate = false) => {
      console.log('[useWeeklyMenuGeneration] generateMenu started for userId:', userId, {
        forceRegenerate,
      });
      setIsGenerating(true);
      setError(null);
      try {
        console.log('[useWeeklyMenuGeneration] Fetching user preferences...');
        const preferences = await AppwritePreferencesService.getPreferencesByUserId(userId);
        if (!preferences) {
          const msg = 'Could not load your preferences. Please complete onboarding first.';
          console.error('[useWeeklyMenuGeneration] No preferences found for userId:', userId);
          throw new Error(msg);
        }
        console.log('[useWeeklyMenuGeneration] Preferences loaded:', {
          dietaryRestrictions: preferences.dietaryRestrictions,
          householdSize: preferences.householdSize,
          budgetTier: preferences.budgetTier,
        });

        console.log('[useWeeklyMenuGeneration] Calling ClaudeMenuService.generateMenu...');
        await ClaudeMenuService.generateMenu(preferences, forceRegenerate);
        // Function generates with Claude AND saves to Appwrite DB — now fetch it
        console.log('[useWeeklyMenuGeneration] Generation complete. Fetching saved menu from DB...');

        const existing = await AppwriteMenuService.fetchCurrentWeekMenu(userId);
        if (!existing) {
          throw new Error('Menu was generated but could not be loaded. Please try refreshing.');
        }
        console.log('[useWeeklyMenuGeneration] Menu loaded. menuId:', existing.menu.$id, 'mealCount:', existing.meals.length);

        setCurrentMenu(existing.menu);
        setMeals(existing.meals);
        AnalyticsService.track('menu_generated');
        console.log('[useWeeklyMenuGeneration] Store updated — generation complete.');
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : 'Menu generation failed. Please try again.';
        console.error('[useWeeklyMenuGeneration] generateMenu failed:', err);
        AnalyticsService.track('generation_error');
        setError(message);
      } finally {
        setIsGenerating(false);
      }
    },
    [setCurrentMenu, setMeals],
  );

  return { isGenerating, isLoadingExisting, error, generateMenu, loadExistingMenu };
}

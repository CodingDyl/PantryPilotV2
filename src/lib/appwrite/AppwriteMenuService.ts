import { ID } from 'appwrite';
import { AppwriteDatabase } from '@/lib/appwrite/AppwriteClient';
import { CollectionIds, DatabaseId } from '@/lib/appwrite/AppwriteCollectionIds';
import type { WeeklyMenuResponse } from '@/lib/validation/MenuResponseSchema';
import type { WeeklyMenu, Meal } from '@/types/Menu.types';

const DAY_ORDER = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

function getWeekStartDate(): string {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now.setDate(diff));
  return monday.toISOString().split('T')[0]!;
}

export const AppwriteMenuService = {
  async saveGeneratedMenu(
    userId: string,
    menuResponse: WeeklyMenuResponse,
  ): Promise<{ menu: WeeklyMenu; meals: Meal[] }> {
    const weekStartDate = getWeekStartDate();
    const mealIds: string[] = [];
    const savedMeals: Meal[] = [];

    const menuDoc = await AppwriteDatabase.createDocument(
      DatabaseId,
      CollectionIds.WEEKLY_MENUS,
      ID.unique(),
      { userId, weekStartDate, meals: [] },
    );

    const weeklyMenuId = menuDoc.$id;

    for (const meal of menuResponse.meals) {
      const mealDoc = await AppwriteDatabase.createDocument(
        DatabaseId,
        CollectionIds.MEALS,
        ID.unique(),
        {
          userId,
          weeklyMenuId,
          dayOfWeek: meal.dayOfWeek,
          mealName: meal.mealName,
          description: meal.description,
          ingredients: meal.ingredients,
          steps: meal.steps,
          prepTimeMinutes: meal.prepTimeMinutes,
          cookTimeMinutes: meal.cookTimeMinutes,
          servings: meal.servings,
          isSwapped: false,
        },
      );
      mealIds.push(mealDoc.$id);
      savedMeals.push(mealDoc as unknown as Meal);
    }

    const updatedMenu = await AppwriteDatabase.updateDocument(
      DatabaseId,
      CollectionIds.WEEKLY_MENUS,
      weeklyMenuId,
      { meals: mealIds },
    );

    const sorted = [...savedMeals].sort(
      (a, b) => DAY_ORDER.indexOf(a.dayOfWeek) - DAY_ORDER.indexOf(b.dayOfWeek),
    );

    return {
      menu: updatedMenu as unknown as WeeklyMenu,
      meals: sorted,
    };
  },

  async fetchCurrentWeekMenu(userId: string): Promise<{ menu: WeeklyMenu; meals: Meal[] } | null> {
    const { Query } = await import('appwrite');
    const weekStartDate = getWeekStartDate();

    try {
      const result = await AppwriteDatabase.listDocuments(
        DatabaseId,
        CollectionIds.WEEKLY_MENUS,
        [Query.equal('userId', userId), Query.equal('weekStartDate', weekStartDate), Query.limit(1)],
      );

      if (result.total === 0) return null;

      const menu = result.documents[0] as unknown as WeeklyMenu;
      const mealIds = menu.meals as unknown as string[];

      if (mealIds.length === 0) return { menu, meals: [] };

      const mealDocuments = await Promise.all(
        mealIds.map((id) => AppwriteDatabase.getDocument(DatabaseId, CollectionIds.MEALS, id)),
      );

      const sorted = (mealDocuments as unknown as Meal[]).sort(
        (a, b) => DAY_ORDER.indexOf(a.dayOfWeek) - DAY_ORDER.indexOf(b.dayOfWeek),
      );

      return { menu, meals: sorted };
    } catch (err) {
      return null;
    }
  },

  async getCurrentWeekMenu(userId: string): Promise<{ menu: WeeklyMenu; meals: Meal[] } | null> {
    return AppwriteMenuService.fetchCurrentWeekMenu(userId);
  },

  async swapMeal(mealId: string, updatedMealData: Partial<Meal>): Promise<Meal> {
    return AppwriteDatabase.updateDocument(
      DatabaseId,
      CollectionIds.MEALS,
      mealId,
      { ...updatedMealData, isSwapped: true },
    ) as unknown as Promise<Meal>;
  },
};

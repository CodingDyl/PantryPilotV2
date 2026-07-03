import { z } from 'zod';

export const DayOfWeekSchema = z.enum([
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
]);

export const MealSchema = z.object({
  dayOfWeek: DayOfWeekSchema,
  mealName: z.string().min(1).max(100),
  description: z.string().min(1).max(300),
  ingredients: z.array(z.string()).min(1),
  steps: z.array(z.string()).min(1),
  prepTimeMinutes: z.number().int().positive(),
  cookTimeMinutes: z.number().int().nonnegative(),
  servings: z.number().int().positive(),
});

export const WeeklyMenuResponseSchema = z.object({
  meals: z.array(MealSchema).length(7),
});

export type WeeklyMenuResponse = z.infer<typeof WeeklyMenuResponseSchema>;
export type ValidatedMeal = z.infer<typeof MealSchema>;

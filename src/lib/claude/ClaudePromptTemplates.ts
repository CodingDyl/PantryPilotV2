import type { UserPreferences } from '@/types/UserPreferences.types';

const HOUSEHOLD_SIZE_MAP: Record<string, { label: string; servings: number }> = {
  solo: { label: 'one person', servings: 1 },
  couple: { label: 'two people', servings: 2 },
  small_family: { label: 'a family of 3–4 people', servings: 4 },
  large_family: { label: 'a family of 5 or more people', servings: 6 },
};

const BUDGET_MAP: Record<string, string> = {
  budget: 'under R80 per meal total (ingredients only)',
  mid: 'between R80 and R150 per meal total',
  premium: 'R150 or more per meal — quality ingredients encouraged',
};

const DIETARY_MAP: Record<string, string> = {
  vegetarian: 'vegetarian (no meat or fish)',
  vegan: 'vegan (no animal products at all)',
  halaal: 'Halaal (all meat must be Halaal-certified; no pork or alcohol in cooking)',
  no_pork: 'no pork or pork-derived products',
  dairy_free: 'dairy-free (no milk, cheese, butter, cream, or yoghurt)',
  gluten_free: 'gluten-free (no wheat, barley, rye, or products containing gluten)',
  nut_free: 'nut-free (no peanuts, tree nuts, or nut-derived ingredients)',
  none: 'no dietary restrictions',
};

export function buildMenuGenerationPrompt(preferences: UserPreferences): string {
  const household = HOUSEHOLD_SIZE_MAP[preferences.householdSize] ?? {
    label: 'a family',
    servings: 4,
  };
  const budget = BUDGET_MAP[preferences.budgetTier] ?? 'a moderate budget';
  const dietaryList =
    preferences.dietaryRestrictions.length === 0 ||
    preferences.dietaryRestrictions.includes('none')
      ? 'no dietary restrictions'
      : preferences.dietaryRestrictions.map((r) => DIETARY_MAP[r] ?? r).join(', and ');

  return `You are a meal-planning assistant for South African home cooks. Generate a 7-day weekly dinner menu for ${household.label} with the following requirements:

DIETARY REQUIREMENTS: ${dietaryList}
HOUSEHOLD SIZE: ${household.label} (scale all ingredient quantities for ${household.servings} servings)
BUDGET: ${budget}
MEAL TYPE: Dinner only (no breakfast or lunch)

INGREDIENT RULES:
- Use only ingredients readily available at Pick n Pay or Checkers supermarkets in South Africa
- Use South African product names and measurements (grams, ml, cups)
- No exotic or hard-to-find ingredients (no arugula, truffle oil, edamame, quinoa, etc.)
- Staples are fine: rice, pasta, potatoes, chicken, beef, eggs, canned tomatoes, onions, garlic, local spices
- For Halaal menus: all meat must be labelled Halaal; no wine or alcohol in cooking
- For budget menus: prioritise affordable proteins like eggs, canned fish, chicken thighs, lentils, and seasonal vegetables

RESPONSE FORMAT:
Respond with ONLY valid JSON — no markdown, no explanation, no code fences. The JSON must match this exact structure:

{
  "meals": [
    {
      "dayOfWeek": "monday",
      "mealName": "string (max 100 chars)",
      "description": "string (max 300 chars, appetising description)",
      "ingredients": ["quantity + ingredient name", ...],
      "steps": ["step 1", "step 2", ...],
      "prepTimeMinutes": number,
      "cookTimeMinutes": number,
      "servings": ${household.servings}
    },
    ... (7 meals total, one per day: monday through sunday)
  ]
}

QUALITY STANDARDS:
- Each meal must be practical and achievable for a home cook on a weeknight
- Variety across the week: do not repeat the same protein two days in a row
- Include at least one vegetarian meal (even if not vegetarian overall)
- Steps should be clear and numbered naturally
- Ingredient quantities must be precise and realistic for ${household.servings} servings`;
}

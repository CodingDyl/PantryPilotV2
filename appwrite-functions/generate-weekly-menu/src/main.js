import { Client, Databases, Query, ID, Permission, Role } from 'node-appwrite';

const HOUSEHOLD_SERVINGS = {
  solo: 1,
  couple: 2,
  small_family: 4,
  large_family: 6,
};

const BUDGET_MAP = {
  budget: 'under R80 per meal total (ingredients only)',
  mid: 'between R80 and R150 per meal total',
  premium: 'R150 or more per meal — quality ingredients encouraged',
};

const DIETARY_MAP = {
  vegetarian: 'vegetarian (no meat or fish)',
  vegan: 'vegan (no animal products at all)',
  halaal: 'Halaal (all meat must be Halaal-certified; no pork or alcohol in cooking)',
  no_pork: 'no pork or pork-derived products',
  dairy_free: 'dairy-free (no milk, cheese, butter, cream, or yoghurt)',
  gluten_free: 'gluten-free (no wheat, barley, rye, or products containing gluten)',
  nut_free: 'nut-free (no peanuts, tree nuts, or nut-derived ingredients)',
  none: 'no dietary restrictions',
};

function getWeekStartDate() {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now);
  monday.setDate(diff);
  return monday.toISOString().split('T')[0];
}

function buildPrompt(preferences) {
  const householdSize = preferences.householdSize ?? 'small_family';
  const servings = HOUSEHOLD_SERVINGS[householdSize] ?? 4;
  const budget = BUDGET_MAP[preferences.budgetTier] ?? 'a moderate budget';

  const restrictions = Array.isArray(preferences.dietaryRestrictions)
    ? preferences.dietaryRestrictions
    : [];
  const dietaryList =
    restrictions.length === 0 || restrictions.includes('none')
      ? 'no dietary restrictions'
      : restrictions.map((r) => DIETARY_MAP[r] ?? r).join(', and ');

  return `You are a meal-planning assistant for South African home cooks. Generate a 7-day weekly dinner menu for ${servings} servings with the following requirements:

DIETARY REQUIREMENTS: ${dietaryList}
HOUSEHOLD SIZE: ${servings} servings per meal
BUDGET: ${budget}
MEAL TYPE: Dinner only (no breakfast or lunch)

INGREDIENT RULES:
- Use only ingredients readily available at Pick n Pay or Checkers supermarkets in South Africa
- Use South African product names and measurements (grams, ml, cups)
- No exotic or hard-to-find ingredients (no arugula, truffle oil, edamame, quinoa, etc.)
- Staples are fine: rice, pasta, potatoes, chicken, beef, eggs, canned tomatoes, onions, garlic, local spices
- For Halaal menus: all meat must be labelled Halaal; no wine or alcohol in cooking
- For budget menus: prioritise affordable proteins like eggs, canned fish, chicken thighs, lentils, seasonal vegetables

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
      "servings": ${servings}
    },
    ... (7 meals total, one per day: monday through sunday)
  ]
}

QUALITY STANDARDS:
- Each meal must be practical and achievable for a home cook on a weeknight
- Variety across the week: do not repeat the same protein two days in a row
- Include at least one vegetarian meal (even if not vegetarian overall)
- Steps should be clear and numbered naturally
- Ingredient quantities must be precise and realistic for ${servings} servings`;
}

export default async ({ req, res, log, error }) => {
  // 1. Validate authenticated user
  const userId = req.headers['x-appwrite-user-id'];
  if (!userId) {
    return res.json({ error: 'Unauthorized: no user session found.' }, 401);
  }

  // 2. Parse request body
  let preferences;
  let forceRegenerate = false;
  try {
    const body = JSON.parse(req.body || '{}');
    preferences = body.preferences;
    forceRegenerate = body.forceRegenerate === true;
  } catch {
    return res.json({ error: 'Invalid request body.' }, 400);
  }

  if (!preferences) {
    return res.json({ error: 'Missing required field: preferences' }, 400);
  }

  // 3. Appwrite DB client — authenticated via server API key
  const apiKey = process.env.APPWRITE_API_KEY;
  if (!apiKey) {
    error('APPWRITE_API_KEY is not set.');
    return res.json({ error: 'Service configuration error: missing API key.' }, 500);
  }

  const dbClient = new Client()
    .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
    .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
    .setKey(apiKey);

  const db = new Databases(dbClient);
  const databaseId = process.env.DATABASE_ID;
  const weeklyMenusCollection = process.env.COLLECTION_WEEKLY_MENUS;
  const mealsCollection = process.env.COLLECTION_MEALS;
  const weekStartDate = getWeekStartDate();

  log(`userId=${userId} weekStartDate=${weekStartDate} db=${databaseId} menus=${weeklyMenusCollection} meals=${mealsCollection}`);

  // 4. Rate limit: 1 menu per week per user.
  //    forceRegenerate is the authenticated owner's explicit "replace this week's
  //    menu" action (triggered by a preference change) — it bypasses the weekly
  //    cap and deletes the existing menu + its meals so we never leave a
  //    duplicate menu doc for the same week.
  try {
    const existing = await db.listDocuments(
      databaseId,
      weeklyMenusCollection,
      [Query.equal('userId', userId), Query.equal('weekStartDate', weekStartDate)],
    );
    if (existing.total > 0) {
      if (!forceRegenerate) {
        log('Rate limit hit — menu already exists for this week');
        return res.json(
          { error: 'A menu has already been generated for this week. Try again next week.' },
          429,
        );
      }

      log('forceRegenerate — deleting existing menu(s) for this week before regenerating');
      for (const oldMenu of existing.documents) {
        const oldMealIds = Array.isArray(oldMenu.meals) ? oldMenu.meals : [];
        for (const oldMealId of oldMealIds) {
          try {
            await db.deleteDocument(databaseId, mealsCollection, oldMealId);
          } catch (err) {
            error('Failed to delete old meal ' + oldMealId + ' (continuing): ' + err.message);
          }
        }
        try {
          await db.deleteDocument(databaseId, weeklyMenusCollection, oldMenu.$id);
        } catch (err) {
          error('Failed to delete old menu ' + oldMenu.$id + ' (continuing): ' + err.message);
        }
      }
    } else {
      log('Rate limit check passed — no existing menu for this week');
    }
  } catch (err) {
    // Non-fatal: if the query fails (e.g. index missing), log and continue
    error('Rate limit check failed (continuing): ' + err.message);
  }

  // 5. Claude API key check
  const claudeApiKey = process.env.CLAUDE_API_KEY;
  if (!claudeApiKey) {
    error('CLAUDE_API_KEY is not set.');
    return res.json({ error: 'Service configuration error.' }, 500);
  }

  // 6. Call Claude
  const prompt = buildPrompt(preferences);
  log('Calling Claude API...');

  let claudeResponse;
  try {
    claudeResponse = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': claudeApiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 4096,
        messages: [{ role: 'user', content: prompt }],
      }),
    });
  } catch (err) {
    error('Claude API request failed: ' + err.message);
    return res.json({ error: 'Could not reach the AI service. Please try again.' }, 503);
  }

  if (!claudeResponse.ok) {
    const errText = await claudeResponse.text().catch(() => '');
    error(`Claude API error ${claudeResponse.status}: ${errText}`);
    return res.json({ error: `AI service error (${claudeResponse.status}).` }, 502);
  }

  let claudeData;
  try {
    claudeData = await claudeResponse.json();
  } catch {
    return res.json({ error: 'Could not parse AI response.' }, 502);
  }

  const textBlock = claudeData?.content?.[0];
  if (!textBlock || textBlock.type !== 'text') {
    error('Unexpected Claude response: ' + JSON.stringify(claudeData)?.slice(0, 300));
    return res.json({ error: 'Unexpected AI response format.' }, 502);
  }

  log('Claude responded. Parsing menu JSON...');

  // 7. Parse the menu JSON from Claude
  let menuData;
  try {
    const raw = textBlock.text.trim().replace(/^```json\s*/i, '').replace(/\s*```$/i, '');
    menuData = JSON.parse(raw);
  } catch {
    error('Failed to parse Claude JSON: ' + textBlock.text?.slice(0, 300));
    return res.json({ error: 'Menu data could not be parsed.' }, 500);
  }

  if (!menuData?.meals || !Array.isArray(menuData.meals) || menuData.meals.length !== 7) {
    error('Invalid menu structure: ' + JSON.stringify(menuData)?.slice(0, 300));
    return res.json({ error: 'Generated menu had unexpected structure.' }, 500);
  }

  log('Menu parsed — ' + menuData.meals.length + ' meals. Saving to Appwrite DB...');

  // 8. Save weekly_menus document (acting as the authenticated user)
  const userPerms = [
    Permission.read(Role.user(userId)),
    Permission.update(Role.user(userId)),
    Permission.delete(Role.user(userId)),
  ];

  let menuDoc;
  try {
    menuDoc = await db.createDocument(
      databaseId,
      weeklyMenusCollection,
      ID.unique(),
      { userId, weekStartDate, meals: [] },
      userPerms,
    );
    log('weekly_menus doc created: ' + menuDoc.$id);
  } catch (err) {
    error('Failed to create weekly_menus doc: ' + err.message);
    return res.json({ error: 'Failed to save menu: ' + err.message }, 500);
  }

  // 9. Save each meal document
  const mealIds = [];
  for (const meal of menuData.meals) {
    try {
      const mealDoc = await db.createDocument(
        databaseId,
        mealsCollection,
        ID.unique(),
        {
          userId,
          weeklyMenuId: menuDoc.$id,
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
        userPerms,
      );
      mealIds.push(mealDoc.$id);
      log('Meal saved: ' + meal.dayOfWeek + ' — ' + mealDoc.$id);
    } catch (err) {
      error('Failed to save meal (' + meal.dayOfWeek + '): ' + err.message);
      return res.json({ error: 'Failed to save meal ' + meal.dayOfWeek + ': ' + err.message }, 500);
    }
  }

  // 10. Link meal IDs back to the menu
  try {
    await db.updateDocument(databaseId, weeklyMenusCollection, menuDoc.$id, { meals: mealIds });
    log('Menu updated with ' + mealIds.length + ' meal IDs');
  } catch (err) {
    error('Failed to link meals to menu: ' + err.message);
    return res.json({ error: 'Failed to finalise menu: ' + err.message }, 500);
  }

  log(`Done. menuId=${menuDoc.$id} meals=${mealIds.length} userId=${userId}`);
  return res.json({ success: true });
};

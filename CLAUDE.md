@AGENTS.md
@BRAND.md

# Pantry Pilot — Claude.md

## What We're Building
A React Native (Expo) mobile app for South Africans who want to eat healthier. The MVP generates a weekly dinner menu (7 meals) with full recipes, personalised to the user's dietary needs, household size, and budget. No breakfast/lunch in MVP.

## Tech Stack
- **Mobile:** Expo (managed workflow) + Expo Router + TypeScript strict mode
- **Styling:** NativeWind (Tailwind) — no custom StyleSheet unless unavoidable
- **Backend/Auth/DB:** Appwrite Cloud (Frankfurt region)
- **AI:** Claude Haiku 3.5 via Appwrite Function — never called directly from the client
- **State:** Zustand for shared state, useState for local component state only

## File Structure Rules
- Screens → `app/(group)/screen.tsx`
- Components → `src/components/{feature}/ComponentName.tsx` + `.types.ts` + `.constants.ts`
- Services → `src/lib/appwrite/Appwrite{Name}Service.ts`
- Hooks → `src/hooks/use{Name}.ts`
- Stores → `src/store/use{Name}Store.ts`
- Types → `src/types/{Name}.types.ts`
- Route constants → `src/constants/AppRoutes.ts`

## Brand & Design
> Full visual system in `BRAND.md` — always reference it before writing any UI.
- **Fonts:** Playfair Display Bold (headings) / DM Sans (body, labels, buttons)
- **Background:** `#F1EAE2` — never use white
- **Primary:** `#1F4036` (Heritage Green) — buttons, headings, active states
- **Cards/Surfaces:** `colors.ivory` (`#FBF8F3`) for elevated; `colors.sand` (`#E1D8CC`) for recessed
- **Accent (sparingly):** `#CD822D` — food tags, prep time, avatar rings
- **Text:** `#131307`
- Logo is a geometric SVG mark — always rendered via `PantryPilotLogo` component, never an image file
- **Icons:** Always use the `Icon` SVG component — never emoji as icons in navigation or cards

## Appwrite Collections
- `user_preferences` — userId, dietaryRestrictions[], householdSize, budgetTier
- `weekly_menus` — userId, weekStartDate, meals[]
- `meals` — userId, weeklyMenuId, dayOfWeek, mealName, description, ingredients[], steps[], prepTimeMinutes, cookTimeMinutes, servings, isSwapped

System fields `$id`, `$createdAt`, `$updatedAt` are auto-managed — never define or write to them manually.

## MVP Scope (Dinners Only)
**In:** Register/login, onboarding (dietary/household/budget), weekly menu generation, recipe view, swap a meal, persist menu to Appwrite.
**Out:** Breakfast/lunch, shopping lists, grocery store integration, nutrition tracking, social features, subscriptions.

## Security Rules
- `CLAUDE_API_KEY` must never have `EXPO_PUBLIC_` prefix — server-side only
- All Appwrite collections use document-level permissions — users can only read/write their own documents
- Rate-limit menu generation to 1 per week per user at the Appwrite Function level
- Wrap all `AppwriteAccount.get()` calls in try/catch — it throws on no session

## SA-Specific Context
- Ingredients must use items stocked at Pick n Pay and Checkers
- Budget tiers map to: Budget = under R80/meal, Mid = R80–R150, Premium = R150+
- Dietary options include Halaal as a first-class option
- No exotic or hard-to-source ingredients (no arugula, truffle oil, etc.)

## Code Standards
- No `any` types — use `unknown` and narrow, or define a proper interface
- `interface` for object shapes, `type` for unions
- Path aliases: `@/` maps to `src/`, `@app/` maps to `app/`
- `router.replace()` when leaving auth/onboarding — no back-navigation into those flows
- Every async Appwrite call wrapped in try/catch with user-facing error handling

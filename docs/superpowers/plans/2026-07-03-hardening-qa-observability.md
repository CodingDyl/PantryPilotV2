# PP-005 Rev 2 — Hardening, QA & Observability Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Harden the full MVP surface (auth, menu, profile/account), wire Sentry + PostHog, add custom toast + network banner, clean up all console.log calls, and produce a production-ready `app.json` ready for EAS beta builds.

**Architecture:** `SentryService` (observability) and `AnalyticsService` (product telemetry) are separate modules under distinct folders. Toast state lives in a Zustand store (`useToast`); the `ToastNotification` component and `NetworkStatusBanner` each mount **once** in `app/_layout.tsx`. The existing `showToast()` helper is re-wired to call into the Zustand store so every existing call site keeps working without change.

**Tech Stack:** Expo 56, React Native 0.85, TypeScript strict, NativeWind, Zustand 5, Appwrite SDK, `@sentry/react-native`, `posthog-react-native`, `@react-native-community/netinfo`, `expo-file-system`, `expo-application`, `expo-device`, `expo-localization`.

---

## Codebase State (what already exists — read before touching)

| File | Status |
|---|---|
| `src/lib/analytics/AnalyticsService.ts` | **Stub** — has `track()` + type defs but no PostHog, no `init/identify/reset`, only PP-006 events |
| `src/lib/feedback/showToast.ts` | **Primitive** — `ToastAndroid` + `Alert.alert`, callers: `change-password.tsx`, `edit-profile.tsx`, `edit-preferences.tsx` |
| `app/+not-found.tsx` | **Complete** — branded 404 already done, no changes needed |
| `app/_layout.tsx` | **Bare** — fonts + auth guard only, no error boundary / observability |
| `app/(auth)/login.tsx` | **Needs 2 fixes** — network-down case, account-not-found message |
| `app/(auth)/register.tsx` | **Needs 1 fix** — email-already-in-use specific message |
| `app/(tabs)/settings.tsx` / `DangerZoneRow.tsx` | **Needs** — `logout` analytics event |
| `app/(tabs)/meal/[mealId].tsx` | **Needs** — `meal_viewed`, `meal_swapped`, `swap_error` analytics |
| `app/(onboarding)/step-budget.tsx` | **Has** inline error display, `onboarding_completed` analytics missing |
| `src/hooks/useWeeklyMenuGeneration.ts` | **Needs** — `menu_generated`, `generation_error` analytics + timeout message + `console.log` cleanup |
| `src/lib/claude/ClaudeMenuService.ts` | **Needs** — `console.log` cleanup |
| `eas.json` | **Present** — has `preview` profile |
| `app.json` | **Needs** — production config corrections |

---

## Task 1 — Install Dependencies

**Files:** `package.json`, `package-lock.json`

- [ ] **Step 1.1: Install all new packages in one command**

```bash
cd /Users/dylanpetzer/Documents/Business/Virtara/PantryPilot/project/pantry-pilot
npx expo install @sentry/react-native @react-native-community/netinfo
npm install posthog-react-native
npx expo install expo-file-system expo-application expo-device expo-localization
```

Expected: packages install without peer-dep errors. If `posthog-react-native` has a peer conflict with Expo 56, use `--legacy-peer-deps`.

- [ ] **Step 1.2: Verify installs appear in package.json**

```bash
grep -E '"@sentry|posthog|netinfo|expo-file-system|expo-application|expo-device|expo-localization"' package.json
```

Expected: all six packages listed.

- [ ] **Step 1.3: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: install sentry, posthog, netinfo, expo peer deps for PP-005"
```

---

## Task 2 — `SentryService`

**Files:**
- Create: `src/lib/observability/SentryService.ts`

- [ ] **Step 2.1: Create the file**

```typescript
// src/lib/observability/SentryService.ts
import * as Sentry from '@sentry/react-native';

export const SentryService = {
  init(): void {
    Sentry.init({
      dsn: process.env.EXPO_PUBLIC_SENTRY_DSN ?? '',
      environment: process.env.EXPO_PUBLIC_APP_ENV ?? 'development',
      tracesSampleRate: 0.2,
      enableAutoSessionTracking: true,
      beforeSend(event) {
        // Drop request bodies — menu-generation payload contains dietary data (POPIA).
        if (event.request) {
          delete event.request.data;
          delete event.request.cookies;
          delete event.request.headers;
        }
        return event;
      },
    });
  },

  captureException(error: unknown, context?: Record<string, unknown>): void {
    Sentry.captureException(error, context ? { extra: context } : undefined);
  },

  setUser(userId: string): void {
    // NEVER send email/name — id only (POPIA).
    Sentry.setUser({ id: userId });
  },

  clearUser(): void {
    Sentry.setUser(null);
  },
};
```

- [ ] **Step 2.2: Verify TypeScript compiles**

```bash
cd /Users/dylanpetzer/Documents/Business/Virtara/PantryPilot/project/pantry-pilot
npx tsc --noEmit 2>&1 | head -20
```

Expected: no errors on this file (other pre-existing errors are acceptable for now).

- [ ] **Step 2.3: Commit**

```bash
git add src/lib/observability/SentryService.ts
git commit -m "feat: add SentryService with POPIA-safe beforeSend scrubbing"
```

---

## Task 3 — `useToast` Zustand Store

**Files:**
- Create: `src/hooks/useToast.ts`

- [ ] **Step 3.1: Create the file**

```typescript
// src/hooks/useToast.ts
import { create } from 'zustand';

export type ToastType = 'success' | 'error' | 'info';

interface ToastState {
  message: string | null;
  type: ToastType;
  showToast: (message: string, type?: ToastType) => void;
  hideToast: () => void;
}

export const useToast = create<ToastState>((set) => ({
  message: null,
  type: 'info',
  showToast(message, type = 'info') {
    set({ message, type });
    setTimeout(() => set({ message: null }), 3500);
  },
  hideToast() {
    set({ message: null });
  },
}));
```

- [ ] **Step 3.2: Update `src/lib/feedback/showToast.ts` to delegate to the store**

Replace the entire file content with:

```typescript
// src/lib/feedback/showToast.ts
import { useToast } from '@/hooks/useToast';
import type { ToastType } from '@/hooks/useToast';

export function showToast(message: string, type: ToastType = 'info'): void {
  useToast.getState().showToast(message, type);
}
```

All existing callers (`change-password.tsx`, `edit-profile.tsx`, `edit-preferences.tsx`) continue to work without modification. The second argument is optional and defaults to `'info'`.

- [ ] **Step 3.3: Verify TypeScript compiles**

```bash
npx tsc --noEmit 2>&1 | head -20
```

Expected: no new errors.

- [ ] **Step 3.4: Commit**

```bash
git add src/hooks/useToast.ts src/lib/feedback/showToast.ts
git commit -m "feat: replace primitive showToast with Zustand-backed toast store"
```

---

## Task 4 — `ToastNotification` Component

**Files:**
- Create: `src/components/shared/ToastNotification.types.ts`
- Create: `src/components/shared/ToastNotification.tsx`

- [ ] **Step 4.1: Create types file**

```typescript
// src/components/shared/ToastNotification.types.ts
import type { ToastType } from '@/hooks/useToast';

export interface ToastNotificationProps {
  message: string | null;
  type: ToastType;
  onHide: () => void;
}
```

- [ ] **Step 4.2: Create the component**

```typescript
// src/components/shared/ToastNotification.tsx
import React, { useEffect, useRef } from 'react';
import { Animated, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radius } from '@/constants/Theme';
import type { ToastNotificationProps } from './ToastNotification.types';
import type { ToastType } from '@/hooks/useToast';

const BG: Record<ToastType, string> = {
  success: colors.green,
  error: '#915617',
  info: colors.muted,
};

export default function ToastNotification({ message, type, onHide }: ToastNotificationProps) {
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(80)).current;

  useEffect(() => {
    if (message) {
      Animated.timing(translateY, {
        toValue: 0,
        duration: 260,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(translateY, {
        toValue: 80,
        duration: 220,
        useNativeDriver: true,
      }).start();
    }
  }, [message, translateY]);

  if (!message) return null;

  return (
    <Animated.View
      style={{
        position: 'absolute',
        bottom: insets.bottom + 20,
        left: 20,
        right: 20,
        zIndex: 9999,
        transform: [{ translateY }],
      }}
      accessibilityLiveRegion={type === 'error' ? 'assertive' : 'polite'}
      accessibilityRole="alert"
    >
      <View
        style={{
          backgroundColor: BG[type],
          borderRadius: radius.sm,
          paddingHorizontal: 16,
          paddingVertical: 13,
        }}
      >
        <Text
          style={{
            fontFamily: fonts.medium,
            fontSize: 14,
            color: colors.cream,
            lineHeight: 20,
          }}
        >
          {message}
        </Text>
      </View>
    </Animated.View>
  );
}
```

- [ ] **Step 4.3: Verify TypeScript compiles**

```bash
npx tsc --noEmit 2>&1 | head -20
```

Expected: no new errors.

- [ ] **Step 4.4: Commit**

```bash
git add src/components/shared/ToastNotification.tsx src/components/shared/ToastNotification.types.ts
git commit -m "feat: add animated ToastNotification component"
```

---

## Task 5 — `useNetworkStatus` Hook

**Files:**
- Create: `src/hooks/useNetworkStatus.ts`

- [ ] **Step 5.1: Create the hook**

```typescript
// src/hooks/useNetworkStatus.ts
import NetInfo from '@react-native-community/netinfo';
import { useState, useEffect } from 'react';

export function useNetworkStatus(): { isOnline: boolean } {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      setIsOnline(state.isConnected ?? true);
    });
    return unsub;
  }, []);

  return { isOnline };
}
```

- [ ] **Step 5.2: Verify TypeScript compiles**

```bash
npx tsc --noEmit 2>&1 | head -20
```

Expected: no new errors.

- [ ] **Step 5.3: Commit**

```bash
git add src/hooks/useNetworkStatus.ts
git commit -m "feat: add useNetworkStatus hook via NetInfo"
```

---

## Task 6 — `NetworkStatusBanner` Component

**Files:**
- Create: `src/components/shared/NetworkStatusBanner.types.ts`
- Create: `src/components/shared/NetworkStatusBanner.tsx`

- [ ] **Step 6.1: Create types file**

```typescript
// src/components/shared/NetworkStatusBanner.types.ts
export interface NetworkStatusBannerProps {
  isOnline: boolean;
}
```

- [ ] **Step 6.2: Create the component**

```typescript
// src/components/shared/NetworkStatusBanner.tsx
import React, { useEffect, useRef } from 'react';
import { Animated, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts } from '@/constants/Theme';
import type { NetworkStatusBannerProps } from './NetworkStatusBanner.types';

export default function NetworkStatusBanner({ isOnline }: NetworkStatusBannerProps) {
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(-44)).current;

  useEffect(() => {
    Animated.timing(translateY, {
      toValue: isOnline ? -44 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [isOnline, translateY]);

  return (
    <Animated.View
      style={{
        position: 'absolute',
        top: insets.top,
        left: 0,
        right: 0,
        zIndex: 999,
        backgroundColor: '#915617',
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{ translateY }],
      }}
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
    >
      <Text style={{ fontFamily: fonts.medium, fontSize: 13, color: '#F1EAE2' }}>
        No internet connection
      </Text>
    </Animated.View>
  );
}
```

- [ ] **Step 6.3: Verify TypeScript compiles**

```bash
npx tsc --noEmit 2>&1 | head -20
```

Expected: no new errors.

- [ ] **Step 6.4: Commit**

```bash
git add src/components/shared/NetworkStatusBanner.tsx src/components/shared/NetworkStatusBanner.types.ts
git commit -m "feat: add NetworkStatusBanner component with slide-in animation"
```

---

## Task 7 — `GlobalErrorBoundary`

**Files:**
- Create: `src/components/shared/GlobalErrorBoundary.tsx`

- [ ] **Step 7.1: Create the component**

```typescript
// src/components/shared/GlobalErrorBoundary.tsx
import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { SentryService } from '@/lib/observability/SentryService';
import { PantryPilotLogo } from './PantryPilotLogo';
import { colors, fonts, radius } from '@/constants/Theme';

interface State {
  hasError: boolean;
}

export class GlobalErrorBoundary extends React.Component<React.PropsWithChildren, State> {
  constructor(props: React.PropsWithChildren) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    SentryService.captureException(error, {
      componentStack: info.componentStack ?? undefined,
    });
  }

  private handleReset = (): void => {
    this.setState({ hasError: false });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.cream,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 32,
        }}
      >
        <View
          style={{
            width: 80,
            height: 80,
            borderRadius: radius.pill,
            backgroundColor: colors.greenTint,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 24,
          }}
        >
          <PantryPilotLogo size={48} color={colors.green} />
        </View>
        <Text
          style={{
            fontFamily: fonts.heading,
            fontSize: 22,
            color: colors.ink,
            textAlign: 'center',
            marginBottom: 10,
          }}
        >
          Something went wrong
        </Text>
        <Text
          style={{
            fontFamily: fonts.body,
            fontSize: 15,
            color: colors.muted,
            textAlign: 'center',
            lineHeight: 22,
            marginBottom: 32,
          }}
        >
          The app hit an unexpected error. Our team has been notified.
        </Text>
        <Pressable
          onPress={this.handleReset}
          style={({ pressed }: { pressed: boolean }) => ({
            backgroundColor: pressed ? colors.greenDark : colors.green,
            borderRadius: radius.md,
            paddingHorizontal: 28,
            paddingVertical: 14,
          })}
        >
          <Text style={{ fontFamily: fonts.medium, color: colors.cream, fontSize: 15 }}>
            Try Again
          </Text>
        </Pressable>
      </View>
    );
  }
}
```

- [ ] **Step 7.2: Verify TypeScript compiles**

```bash
npx tsc --noEmit 2>&1 | head -20
```

Expected: no new errors.

- [ ] **Step 7.3: Commit**

```bash
git add src/components/shared/GlobalErrorBoundary.tsx
git commit -m "feat: add GlobalErrorBoundary class component wired to SentryService"
```

---

## Task 8 — Update `AnalyticsService`

**Files:**
- Modify: `src/lib/analytics/AnalyticsService.ts`

The file currently has a stub `track()` with `console.log` in dev mode and a no-op body. Replace the entire file:

- [ ] **Step 8.1: Replace the file**

```typescript
// src/lib/analytics/AnalyticsService.ts
import PostHog from 'posthog-react-native';

let client: PostHog | null = null;

export type AnalyticsEvent =
  | 'register_success'
  | 'login_success'
  | 'onboarding_completed'
  | 'menu_generated'
  | 'meal_viewed'
  | 'meal_swapped'
  | 'logout'
  | 'generation_error'
  | 'swap_error'
  | 'preferences_updated'
  | 'profile_name_updated'
  | 'profile_email_updated'
  | 'password_changed'
  | 'menu_regenerated_from_preferences';

export type AnalyticsProperties = Record<string, string | number | boolean>;

export const AnalyticsService = {
  init(): void {
    client = new PostHog(process.env.EXPO_PUBLIC_POSTHOG_API_KEY ?? '', {
      host: 'https://eu.posthog.com', // EU region — POPIA alignment
    });
  },

  identify(userId: string): void {
    // id only — never email/name/password (POPIA)
    client?.identify(userId);
  },

  track(event: AnalyticsEvent, properties?: AnalyticsProperties): void {
    client?.capture(event, properties);
  },

  reset(): void {
    client?.reset();
  },
};
```

- [ ] **Step 8.2: Verify TypeScript compiles — check for breakages at existing call sites**

```bash
npx tsc --noEmit 2>&1 | head -40
```

Call sites using the old `track()` signature pass `(event, properties?)` which still matches. The `AnalyticsEvent` type is narrower now — fix any call sites that pass an event string not in the union (the compiler will flag them).

- [ ] **Step 8.3: Commit**

```bash
git add src/lib/analytics/AnalyticsService.ts
git commit -m "feat: wire PostHog EU into AnalyticsService, add full event set"
```

---

## Task 9 — Wire Everything into `app/_layout.tsx`

**Files:**
- Modify: `app/_layout.tsx`

The current `RootLayout` renders `<StatusBar>` and `<Stack>` inside a fragment. Replace the entire file:

- [ ] **Step 9.1: Replace the file**

```typescript
// app/_layout.tsx
import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import {
  PlayfairDisplay_700Bold,
  useFonts as usePlayfairFonts,
} from '@expo-google-fonts/playfair-display';
import {
  DMSans_400Regular,
  DMSans_500Medium,
  useFonts as useDMSansFonts,
} from '@expo-google-fonts/dm-sans';
import { useUserAuthSession } from '@/hooks/useUserAuthSession';
import { SentryService } from '@/lib/observability/SentryService';
import { AnalyticsService } from '@/lib/analytics/AnalyticsService';
import { useToast } from '@/hooks/useToast';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { GlobalErrorBoundary } from '@/components/shared/GlobalErrorBoundary';
import NetworkStatusBanner from '@/components/shared/NetworkStatusBanner';
import ToastNotification from '@/components/shared/ToastNotification';

SplashScreen.preventAutoHideAsync();

// Initialise observability and analytics once at module load.
SentryService.init();
AnalyticsService.init();

function useProtectedRoute(
  isLoggedIn: boolean | null,
  isLoading: boolean,
  hasCompletedOnboarding: boolean | null,
) {
  useEffect(() => {
    if (isLoading) return;

    if (!isLoggedIn) {
      router.replace('/(auth)/login');
      return;
    }

    if (!hasCompletedOnboarding) {
      router.replace('/(onboarding)/step-dietary');
    }
  }, [isLoggedIn, isLoading, hasCompletedOnboarding]);
}

export default function RootLayout() {
  const [playfairLoaded] = usePlayfairFonts({ PlayfairDisplay_700Bold });
  const [dmSansLoaded] = useDMSansFonts({ DMSans_400Regular, DMSans_500Medium });
  const fontsLoaded = playfairLoaded && dmSansLoaded;

  const { isLoggedIn, isLoading, hasCompletedOnboarding } = useUserAuthSession();
  const { isOnline } = useNetworkStatus();
  const { message, type, hideToast } = useToast();

  useProtectedRoute(isLoggedIn, isLoading || !fontsLoaded, hasCompletedOnboarding);

  useEffect(() => {
    if (fontsLoaded && !isLoading) SplashScreen.hideAsync();
  }, [fontsLoaded, isLoading]);

  if (!fontsLoaded) return null;

  return (
    <GlobalErrorBoundary>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
      <NetworkStatusBanner isOnline={isOnline} />
      <ToastNotification message={message} type={type} onHide={hideToast} />
    </GlobalErrorBoundary>
  );
}
```

**Note on font loading:** The existing `_layout.tsx` imports both font families via a single `useFonts` call. If the existing import structure uses a combined `useFonts` from `expo-font`, keep that pattern instead — the important change is adding the four new wrappers. Check the existing import style before applying.

- [ ] **Step 9.2: Verify TypeScript compiles**

```bash
npx tsc --noEmit 2>&1 | head -40
```

- [ ] **Step 9.3: Confirm Sentry + PostHog init order — Sentry must come first**

The module-level `SentryService.init()` and `AnalyticsService.init()` calls fire when the module is loaded, which is before any component renders. This is intentional — crash reporting should be active before the first render.

- [ ] **Step 9.4: Commit**

```bash
git add app/_layout.tsx
git commit -m "feat: wire GlobalErrorBoundary, NetworkStatusBanner, ToastNotification, Sentry + PostHog init into root layout"
```

---

## Task 10 — Add Missing Analytics Call Sites

These events exist in `AnalyticsEvent` but are not yet called anywhere.

**Files to modify:**
- `app/(auth)/login.tsx`
- `app/(auth)/register.tsx`
- `app/(onboarding)/step-budget.tsx`
- `app/(tabs)/meal/[mealId].tsx`
- `src/hooks/useWeeklyMenuGeneration.ts`
- `src/components/settings/DangerZoneRow.tsx`

### 10a — `login_success` in `LoginScreen`

In `app/(auth)/login.tsx`, find the line `router.replace('/(tabs)/');` inside `handleLogin`'s try block. Insert the analytics call immediately before it:

- [ ] **Step 10a.1: Add the import** at the top of `app/(auth)/login.tsx`:

```typescript
import { AnalyticsService } from '@/lib/analytics/AnalyticsService';
```

- [ ] **Step 10a.2: Add the track call** inside `handleLogin`'s try block, immediately before `router.replace`:

```typescript
await AppwriteAuthService.loginUser({ email: email.trim(), password });
AnalyticsService.track('login_success');
router.replace('/(tabs)/');
```

### 10b — `register_success` in `RegisterScreen`

In `app/(auth)/register.tsx`, find `router.replace('/(onboarding)/step-dietary')` inside `handleRegister`'s try block:

- [ ] **Step 10b.1: Add the import** at the top of `app/(auth)/register.tsx`:

```typescript
import { AnalyticsService } from '@/lib/analytics/AnalyticsService';
```

- [ ] **Step 10b.2: Add the track call** inside `handleRegister`'s try block, immediately before `router.replace`:

```typescript
await AppwriteAuthService.registerUser({ email: email.trim(), password, name: name.trim() });
AnalyticsService.track('register_success');
router.replace('/(onboarding)/step-dietary');
```

### 10c — `onboarding_completed` in `StepBudgetScreen`

In `app/(onboarding)/step-budget.tsx`, find `setHasCompletedOnboarding(true)` inside `handleFinish`:

- [ ] **Step 10c.1: Add the import** at the top of `app/(onboarding)/step-budget.tsx`:

```typescript
import { AnalyticsService } from '@/lib/analytics/AnalyticsService';
```

- [ ] **Step 10c.2: Add the track call** immediately before `setHasCompletedOnboarding(true)`:

```typescript
if (success) {
  AnalyticsService.track('onboarding_completed');
  setHasCompletedOnboarding(true);
  router.replace('/(tabs)/');
}
```

### 10d — `meal_viewed` + `meal_swapped` + `swap_error` in `MealDetailScreen`

In `app/(tabs)/meal/[mealId].tsx`:

- [ ] **Step 10d.1: Add the import** at the top:

```typescript
import { AnalyticsService } from '@/lib/analytics/AnalyticsService';
```

- [ ] **Step 10d.2: Add `meal_viewed` on mount** — after the `const [isSwapping, setIsSwapping] = useState(false);` line, add:

```typescript
useEffect(() => {
  if (meal) {
    AnalyticsService.track('meal_viewed');
  }
}, [meal]);
```

- [ ] **Step 10d.3: Add `meal_swapped` and `swap_error`** in `performSwap`:

```typescript
const performSwap = async () => {
  if (!meal) return;
  setIsSwapping(true);
  try {
    const newMealData = await ClaudeMenuService.swapMeal(meal.dayOfWeek, meal.$id ?? '');
    const updatedMeal = await AppwriteMenuService.swapMeal(meal.$id ?? '', newMealData);
    useWeeklyMenuStore.getState().swapMealInStore(meal.$id ?? '', updatedMeal);
    AnalyticsService.track('meal_swapped');
  } catch {
    AnalyticsService.track('swap_error');
    Alert.alert('Swap failed', "Couldn't swap this meal. Please try again.");
  } finally {
    setIsSwapping(false);
  }
};
```

- [ ] **Step 10d.4: Add `useEffect` to the imports** if not already present in `app/(tabs)/meal/[mealId].tsx`:

Check the existing imports. If `useEffect` is not imported from `react`, add it.

### 10e — `menu_generated` + `generation_error` in `useWeeklyMenuGeneration`

In `src/hooks/useWeeklyMenuGeneration.ts`:

- [ ] **Step 10e.1: The import already exists** — `AnalyticsService` is not currently imported in this file. Add:

```typescript
import { AnalyticsService } from '@/lib/analytics/AnalyticsService';
```

- [ ] **Step 10e.2: Add `menu_generated` tracking** after `setMeals(existing.meals)` in the `generateMenu` callback's try block:

```typescript
setCurrentMenu(existing.menu);
setMeals(existing.meals);
AnalyticsService.track('menu_generated');
```

- [ ] **Step 10e.3: Add `generation_error` tracking** in the catch block, before `setError(message)`:

```typescript
} catch (err: unknown) {
  const message =
    err instanceof Error ? err.message : 'Menu generation failed. Please try again.';
  AnalyticsService.track('generation_error');
  setError(message);
}
```

### 10f — `logout` in `DangerZoneRow`

In `src/components/settings/DangerZoneRow.tsx`:

- [ ] **Step 10f.1: The `AnalyticsService` import doesn't exist** in this file. Add:

```typescript
import { AnalyticsService } from '@/lib/analytics/AnalyticsService';
```

- [ ] **Step 10f.2: Track `logout` and also clear Sentry + Analytics state** in the try block inside `handleLogout`, after `await AppwriteAuthService.logoutUser()`:

```typescript
await AppwriteAuthService.logoutUser();
AnalyticsService.track('logout');
AnalyticsService.reset();
SentryService.clearUser();
setUser(null);
setHasCompletedOnboarding(false);
onLogoutSuccess();
router.replace('/(auth)/login');
```

- [ ] **Step 10f.3: Add `SentryService` import** to `DangerZoneRow.tsx`:

```typescript
import { SentryService } from '@/lib/observability/SentryService';
```

- [ ] **Step 10f.4: Also wire `identify` + `setUser` after login** — in `app/(auth)/login.tsx`, after `AnalyticsService.track('login_success')`, retrieve the user ID and set it. However, the logged-in user object is not directly available here — the store is populated via `useUserAuthSession`. The cleanest approach is to call `AppwriteAuthService.getCurrentSession()` after login:

```typescript
await AppwriteAuthService.loginUser({ email: email.trim(), password });
const session = await AppwriteAuthService.getCurrentSession();
if (session) {
  AnalyticsService.identify(session.$id);
  SentryService.setUser(session.$id);
}
AnalyticsService.track('login_success');
router.replace('/(tabs)/');
```

Add the `SentryService` import to `login.tsx` as well.

- [ ] **Step 10f.5: Verify TypeScript compiles**

```bash
npx tsc --noEmit 2>&1 | head -40
```

- [ ] **Step 10f.6: Commit**

```bash
git add app/(auth)/login.tsx app/(auth)/register.tsx app/(onboarding)/step-budget.tsx
git add "app/(tabs)/meal/[mealId].tsx" src/hooks/useWeeklyMenuGeneration.ts
git add src/components/settings/DangerZoneRow.tsx
git commit -m "feat: add all 14 analytics event call sites + Sentry user lifecycle"
```

---

## Task 11 — Fix Specific Error Messages (Task 5.1 Audit)

### 11a — Login: network-down + account-not-found

In `app/(auth)/login.tsx`, the `handleLogin` catch block currently shows generic messages. Replace it:

- [ ] **Step 11a.1: Update the catch block in `handleLogin`**

Find the catch block starting at `} catch (err: unknown) {` and replace the body:

```typescript
} catch (err: unknown) {
  const appwriteErr = err as { code?: number; type?: string; message?: string };

  if (!appwriteErr.code) {
    // Network error — no HTTP code came back
    setErrors({ general: 'No connection. Check your internet and try again.' });
    return;
  }

  if (appwriteErr.code === 401) {
    if (appwriteErr.type === 'user_not_found' || appwriteErr.message?.toLowerCase().includes('user') ) {
      setErrors({ general: 'No account found with this email.' });
    } else if (appwriteErr.type === 'user_blocked' || appwriteErr.message?.toLowerCase().includes('verif')) {
      setErrors({ general: 'Please verify your email address before signing in. Check your inbox.' });
    } else {
      setErrors({ general: 'Incorrect password.' });
    }
  } else {
    setErrors({ general: 'Login failed. Please try again.' });
  }
}
```

### 11b — Register: email-already-in-use

In `app/(auth)/register.tsx`, the `handleRegister` catch block currently shows the raw error message. Replace it:

- [ ] **Step 11b.1: Update the catch block in `handleRegister`**

```typescript
} catch (err: unknown) {
  const appwriteErr = err as { code?: number; type?: string; message?: string };

  if (!appwriteErr.code) {
    setErrors({ general: 'No connection. Check your internet and try again.' });
    return;
  }

  if (appwriteErr.code === 409 || appwriteErr.type === 'user_already_exists') {
    setErrors({ general: 'An account with this email already exists. Try signing in.' });
  } else {
    setErrors({ general: 'Registration failed. Please try again.' });
  }
}
```

### 11c — Edit Profile: email-already-taken

In `app/settings/edit-profile.tsx`, the `handleConfirmEmail` catch block shows a generic message. Update it:

- [ ] **Step 11c.1: Update the catch block in `handleConfirmEmail`**

```typescript
} catch (err) {
  const appwriteErr = err as { code?: number; type?: string };
  if (isUnauthorized(err)) {
    setModalError('Incorrect password');
  } else if (appwriteErr.code === 409 || appwriteErr.type === 'user_already_exists') {
    setModalError('This email address is already in use by another account.');
  } else {
    setModalError('Could not update email. Please try again.');
  }
}
```

### 11d — Swap double-tap debounce

In `app/(tabs)/meal/[mealId].tsx`, check `handleSwapPress`. The swap icon button already passes `disabled={isSwapping}`, so the double-tap is prevented at the button level. However, the `Alert.alert` can be tapped twice quickly before `setIsSwapping(true)` fires. Add a guard:

- [ ] **Step 11d.1: Add a `isAlertOpen` ref to `MealDetailScreen`**

After `const [isSwapping, setIsSwapping] = useState(false);`, add:

```typescript
const isAlertOpen = useRef(false);
```

- [ ] **Step 11d.2: Update `handleSwapPress` to guard the Alert**

```typescript
const handleSwapPress = () => {
  if (!meal || isAlertOpen.current) return;
  isAlertOpen.current = true;
  const dayLabel = DAY_LABEL_MAP[meal.dayOfWeek] ?? meal.dayOfWeek;
  Alert.alert(
    'Swap this dinner?',
    `We'll replace ${dayLabel}'s meal with something new. Your other dinners won't change.`,
    [
      { text: 'Cancel', style: 'cancel', onPress: () => { isAlertOpen.current = false; } },
      { text: 'Swap It', onPress: () => { isAlertOpen.current = false; performSwap(); } },
    ],
  );
};
```

- [ ] **Step 11d.3: Add `useRef` to the React import** in `[mealId].tsx` if not already present.

- [ ] **Step 11d.4: Verify TypeScript compiles**

```bash
npx tsc --noEmit 2>&1 | head -40
```

- [ ] **Step 11d.5: Commit**

```bash
git add "app/(auth)/login.tsx" "app/(auth)/register.tsx" "app/settings/edit-profile.tsx" "app/(tabs)/meal/[mealId].tsx"
git commit -m "fix: improve error messages for network-down, account-not-found, email-taken; add swap double-tap guard"
```

---

## Task 12 — Clean Up `console.log` and `console.error`

No `console.log` or `console.error` should ship in production. Remove all occurrences in these files:

- [ ] **Step 12.1: Find all console calls in shipped source**

```bash
grep -rn "console\." \
  src/hooks/useWeeklyMenuGeneration.ts \
  src/lib/claude/ClaudeMenuService.ts \
  src/lib/appwrite/ \
  app/ \
  src/hooks/ \
  src/store/ \
  --include="*.ts" --include="*.tsx"
```

- [ ] **Step 12.2: Remove console calls from `src/hooks/useWeeklyMenuGeneration.ts`**

Remove all lines starting with `console.log` and `console.error`. The function still sets `error` state in the catch block and `setIsGenerating(false)` in finally — those remain. The log lines are purely diagnostic.

- [ ] **Step 12.3: Remove console calls from `src/lib/claude/ClaudeMenuService.ts`**

Remove all `console.log` and `console.error` lines. The error-throwing `throw new Error(...)` lines remain.

- [ ] **Step 12.4: Run the grep again to confirm zero console calls remain**

```bash
grep -rn "console\." \
  src/ app/ \
  --include="*.ts" --include="*.tsx" \
  | grep -v "node_modules"
```

Expected: empty output (or only acceptable dev-only blocks — there should be none in this codebase).

- [ ] **Step 12.5: Verify TypeScript compiles**

```bash
npx tsc --noEmit 2>&1 | head -40
```

- [ ] **Step 12.6: Commit**

```bash
git add src/hooks/useWeeklyMenuGeneration.ts src/lib/claude/ClaudeMenuService.ts
git commit -m "chore: remove all console.log/error from shipped source"
```

---

## Task 13 — Update `app.json` for Production

**Files:**
- Modify: `app.json`

Current issues:
- `name` is `"pantry-pilot"` (should be `"Pantry Pilot"`)
- `ios.supportsTablet` is `true` (should be `false`)
- `ios.bundleIdentifier` is `"com.2610dylan.pantry-pilot"` (should be `"com.pantrypilot.app"`)
- `android` block is missing `package`, `versionCode`, `permissions`
- No `splash` config
- No `scheme` for deep linking
- `@sentry/react-native/expo` plugin missing from `plugins`
- `ios.buildNumber` missing

- [ ] **Step 13.1: Replace `app.json`**

```json
{
  "expo": {
    "name": "Pantry Pilot",
    "slug": "pantry-pilot",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "light",
    "scheme": "pantrypilot",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#F1EAE2"
    },
    "ios": {
      "supportsTablet": false,
      "bundleIdentifier": "com.pantrypilot.app",
      "buildNumber": "1",
      "infoPlist": {
        "ITSAppUsesNonExemptEncryption": false
      }
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#F1EAE2"
      },
      "package": "com.pantrypilot.app",
      "versionCode": 1,
      "permissions": ["INTERNET"]
    },
    "web": {
      "favicon": "./assets/favicon.png"
    },
    "plugins": [
      "expo-router",
      "expo-status-bar",
      "expo-font",
      "expo-splash-screen",
      "@sentry/react-native/expo"
    ],
    "extra": {
      "router": {},
      "eas": {
        "projectId": "857e2528-0f93-43d6-9981-56f7a7a7870c"
      }
    }
  }
}
```

**Note on assets:** The ticket spec says `adaptive-icon.png` (singular foreground). The current `app.json` has a three-image adaptive icon (`foregroundImage` + `backgroundImage` + `monochromeImage`). Keep the current asset paths if the asset files exist and you want to preserve the richer icon; otherwise simplify to the spec's single foreground. Run `ls assets/` first to see what exists.

- [ ] **Step 13.2: Check which asset files exist**

```bash
ls /Users/dylanpetzer/Documents/Business/Virtara/PantryPilot/project/pantry-pilot/assets/
```

If `android-icon-foreground.png`, `android-icon-background.png`, `android-icon-monochrome.png` exist, update `app.json` to keep those paths instead of the single `adaptive-icon.png` reference. The simplified version above is the spec minimum.

- [ ] **Step 13.3: Verify `app.json` parses correctly**

```bash
node -e "require('./app.json'); console.log('OK')"
```

Expected: `OK`.

- [ ] **Step 13.4: Commit**

```bash
git add app.json
git commit -m "chore: update app.json for production — bundle IDs, Sentry plugin, splash, scheme"
```

---

## Task 14 — Add Environment Variables to `.env.example`

These env vars are now required for the new services. Add them to `.env.example` so any new dev knows they're needed:

- [ ] **Step 14.1: Check what `.env.example` currently contains**

```bash
cat /Users/dylanpetzer/Documents/Business/Virtara/PantryPilot/project/pantry-pilot/.env.example
```

- [ ] **Step 14.2: Append missing entries if absent**

Add these lines to `.env.example` if not present:

```
# Sentry (EU region DSN — https://sentry.io/settings/<org>/projects/<project>/keys/)
EXPO_PUBLIC_SENTRY_DSN=

# PostHog (EU host)
EXPO_PUBLIC_POSTHOG_API_KEY=

# App environment (development | preview | production)
EXPO_PUBLIC_APP_ENV=development
```

- [ ] **Step 14.3: Commit**

```bash
git add .env.example
git commit -m "chore: document SENTRY_DSN, POSTHOG_API_KEY, APP_ENV in .env.example"
```

---

## Task 15 — Final TypeScript Clean Pass

- [ ] **Step 15.1: Run full TypeScript check**

```bash
npx tsc --noEmit 2>&1
```

Fix any type errors introduced during this work. Common issues to watch for:
- `useEffect` missing from React import in `[mealId].tsx`
- `useRef` missing from React import in `[mealId].tsx`
- `SentryService` import path typo

- [ ] **Step 15.2: Final console.log grep**

```bash
grep -rn "console\." src/ app/ --include="*.ts" --include="*.tsx" | grep -v node_modules
```

Expected: empty.

- [ ] **Step 15.3: Commit if any fixes were needed**

```bash
git add -p
git commit -m "fix: TypeScript clean pass after PP-005 hardening"
```

---

## Task 16 — EAS Build Prep (Manual Verification Steps)

These steps are not automatable — they require external accounts and physical devices. Document them here so nothing is missed.

- [ ] **Step 16.1: Verify EAS CLI is installed and authenticated**

```bash
npx eas --version
npx eas whoami
```

Expected: CLI version printed, logged-in account shown.

- [ ] **Step 16.2: Verify EAS project ID matches**

The `projectId` in `app.json` is `857e2528-0f93-43d6-9981-56f7a7a7870c`. Confirm this matches the EAS dashboard project.

- [ ] **Step 16.3: Set environment secrets in EAS dashboard**

Go to `expo.dev` → project → Secrets. Add:
- `EXPO_PUBLIC_SENTRY_DSN` — the EU-region DSN from sentry.io
- `EXPO_PUBLIC_POSTHOG_API_KEY` — the key from eu.posthog.com
- `EXPO_PUBLIC_APP_ENV` = `preview` (for the preview build profile)
- All existing Appwrite env vars (`EXPO_PUBLIC_APPWRITE_ENDPOINT`, `EXPO_PUBLIC_APPWRITE_PROJECT_ID`, etc.)

- [ ] **Step 16.4: Trigger the preview builds**

```bash
eas build --platform ios --profile preview
eas build --platform android --profile preview
```

Prereq for iOS: Apple Developer account (`$99/yr`) must be active — approval takes 24–48h.

- [ ] **Step 16.5: Submit builds to TestFlight / Play Internal Testing**

```bash
eas submit --platform ios --latest
eas submit --platform android --latest
```

---

## Self-Review Against Spec

### Spec Coverage Check

| Ticket requirement | Task |
|---|---|
| `useNetworkStatus` with NetInfo | Task 5 |
| `NetworkStatusBanner` (once in layout) | Task 6, Task 9 |
| Custom Zustand toast (replace primitive) | Task 3, Task 4 |
| `ToastNotification` (once in layout) | Task 4, Task 9 |
| `SentryService` with EU region, `beforeSend` body scrub | Task 2 |
| `GlobalErrorBoundary` wired to Sentry | Task 7 |
| `AnalyticsService` with PostHog EU | Task 8 |
| All 14 `AnalyticsEvent` types | Task 8 |
| All 14 analytics call sites | Task 10 |
| Zero PII in analytics payloads | Task 10 (no email/password in any `.track()` call) |
| Sentry `setUser(id only)` + `clearUser()` on logout | Task 10f |
| Sentry + PostHog init in `_layout.tsx` | Task 9 |
| `identify` on login, `reset` + `clearUser` on logout | Task 10f |
| Login: network-down toast | Task 11a |
| Login: account-not-found message | Task 11a |
| Register: email-in-use message | Task 11b |
| Edit Profile: email-already-taken message | Task 11c |
| Swap: double-tap guard | Task 11d |
| `console.log` removed from shipped code | Task 12 |
| `app.json` production config | Task 13 |
| `app.json` Sentry plugin | Task 13 |
| `.env.example` updated | Task 14 |
| `eas build/submit` instructions | Task 16 |

### Gaps From Original Ticket Scope

The following ticket items are **manual / business tasks** not represented as code tasks:
- **Task 5.9 Physical-device QA** — checklist provided in the ticket; carry it out on real iOS + Android hardware after Task 15.
- **Task 5.11 Beta recruitment** — recruit 10–20 SA testers via the channels listed in the ticket.
- **Task 5.12 Landing page** — Carrd + Mailchimp, out of scope for code plan.
- **Sentry and PostHog account setup** — create accounts, get EU-region DSN/key, wire them into EAS secrets (Task 16.3).

### Placeholder Scan

No TBDs, no "handle edge cases later", no "similar to above" — each step has exact file paths and complete code.

### Type Consistency Check

- `AnalyticsEvent` defined in Task 8, used in Tasks 10a–f — same type, same import path.
- `SentryService` defined in Task 2, used in Tasks 7, 9, 10f — same import path `@/lib/observability/SentryService`.
- `useToast` defined in Task 3, consumed by `ToastNotification` in Task 4 and `_layout.tsx` in Task 9 — same import path `@/hooks/useToast`.
- `ToastType` exported from `useToast.ts` (Task 3), imported in `showToast.ts` (Task 3) and `ToastNotification.types.ts` (Task 4) — consistent.
- `NetworkStatusBannerProps.isOnline: boolean` (Task 6) matches `useNetworkStatus` return `{ isOnline: boolean }` (Task 5).

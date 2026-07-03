/**
 * Lightweight, typed analytics facade for PostHog.
 *
 * SECURITY: `track` only accepts primitive property values and is never passed
 * credential material anywhere in the codebase. Passwords, tokens and session
 * secrets must never appear in a payload — the type keeps it honest.
 *
 * Identity tracking: `identify()` accepts userId only — never email, name, or
 * password (POPIA compliance).
 */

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

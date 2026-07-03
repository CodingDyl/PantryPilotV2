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

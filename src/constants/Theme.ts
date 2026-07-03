import type { TextStyle, ViewStyle } from 'react-native';

/**
 * Pantry Pilot design tokens.
 *
 * Single source of truth for colours, spacing, radii, elevation and type used
 * across inline styles. Mirrors the palette in tailwind.config.js but adds the
 * warm-ivory elevated surface, tint colours and shadow presets that give the
 * 2026 refresh its depth and hierarchy.
 */

export const colors = {
  // Backgrounds
  cream: '#F1EAE2', // app background — never white
  ivory: '#FBF8F3', // elevated card surface (warm off-white, not white)
  sand: '#E1D8CC', // secondary/recessed surface
  sage: '#D7DDD0', // soft surface / muted fill

  // Brand
  green: '#1F4036', // Heritage Green — primary
  greenDark: '#163027', // pressed / deep
  greenTint: 'rgba(31, 64, 54, 0.08)',
  greenTintStrong: 'rgba(31, 64, 54, 0.14)',

  // Accent
  accent: '#CD822D', // terracotta — highlights, prep time, tags
  accentDark: '#915617',
  accentTint: 'rgba(205, 130, 45, 0.12)',
  accentTintStrong: 'rgba(205, 130, 45, 0.18)',

  // Lines
  border: '#E4DBCC', // hairline on cream/ivory
  borderStrong: '#CEC3B1',

  // Text
  ink: '#131307',
  muted: '#727B64',
  faint: '#A79C88',

  // Feedback
  danger: '#B4442F',
  dangerTint: 'rgba(180, 68, 47, 0.10)',
  onDark: '#F1EAE2', // text/icons on green
  onDarkMuted: '#B9C4B4',
} as const;

export const radius = {
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  pill: 999,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
} as const;

export const fonts = {
  heading: 'PlayfairDisplay_700Bold',
  body: 'DMSans_400Regular',
  medium: 'DMSans_500Medium',
} as const;

/** Soft, warm-tinted elevation presets (iOS shadow + Android elevation). */
export const shadow = {
  none: {} as ViewStyle,
  sm: {
    shadowColor: '#3A2E1C',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 2,
  } as ViewStyle,
  md: {
    shadowColor: '#3A2E1C',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 18,
    elevation: 5,
  } as ViewStyle,
  lg: {
    shadowColor: '#2A1F10',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.14,
    shadowRadius: 28,
    elevation: 10,
  } as ViewStyle,
} as const;

/** Common type styles. Spread and override as needed. */
export const type = {
  display: { fontFamily: fonts.heading, color: colors.green } as TextStyle,
  h1: { fontFamily: fonts.heading, fontSize: 30, lineHeight: 38, color: colors.green } as TextStyle,
  h2: { fontFamily: fonts.heading, fontSize: 22, lineHeight: 30, color: colors.ink } as TextStyle,
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.ink } as TextStyle,
  bodyMuted: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23, color: colors.muted } as TextStyle,
  label: { fontFamily: fonts.medium, fontSize: 13, color: colors.ink } as TextStyle,
  overline: {
    fontFamily: fonts.medium,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.faint,
  } as TextStyle,
} as const;

/**
 * Design tokens for AI Awareness.
 *
 * The palette is intentionally calm and low-contrast in the background while
 * keeping text and actions readable in both light and dark mode.
 */

import { Platform } from 'react-native';

export const Colors = {
  light: {
    background: '#F4F7FC',
    surface: '#FFFFFF',
    surfaceMuted: '#EBF1F9',
    text: '#111827',
    textSecondary: '#5B6779',
    textOnPrimary: '#FFFFFF',
    primary: '#2563EB',
    primaryPressed: '#1D4ED8',
    primarySoft: '#DBEAFE',
    border: '#D8E1EF',
    success: '#157F5B',
    successSoft: '#DCF5EA',
    warning: '#8A5A00',
    warningSoft: '#FFF3D6',
    danger: '#B42318',
    dangerSoft: '#FEE4E2',
    demo: '#8A4B00',
    demoSoft: '#FFF1D6',
    shadow: '#0F172A',
  },
  dark: {
    background: '#0A1120',
    surface: '#121C2E',
    surfaceMuted: '#1A2740',
    text: '#F3F7FD',
    textSecondary: '#A7B4C9',
    textOnPrimary: '#06101F',
    primary: '#7EB0FF',
    primaryPressed: '#A1C6FF',
    primarySoft: '#17345F',
    border: '#263652',
    success: '#68D6AE',
    successSoft: '#0F3A2C',
    warning: '#F5C26B',
    warningSoft: '#3D2B0B',
    danger: '#FF9B91',
    dangerSoft: '#451512',
    demo: '#F5C26B',
    demoSoft: '#3D2B0B',
    shadow: '#000000',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;
export type Theme = (typeof Colors)[keyof typeof Colors];

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 48,
  seven: 64,
} as const;

export const Radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

export const MaxContentWidth = 760;

/** Fallback top padding before the custom web tab bar reports its measured height. */
export const WebTabBarOffset = 84;

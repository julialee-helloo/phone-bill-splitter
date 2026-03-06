/**
 * mobile-1-minimalplayful design tokens
 * Clean white canvas, Bricolage Grotesque + DM Sans,
 * coral accent, rounded corners, colorful badges.
 */

export const colors = {
  // Core backgrounds
  surface: '#FFFFFF',
  surfaceSubtle: '#FFFFFF',
  surfaceMuted: '#F6F7F8',
  border: '#E5E7EB',
  borderSubtle: '#F3F4F6',

  // Text hierarchy
  textPrimary: '#1A1A1A',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',

  // Primary accent — coral
  accent: '#FF6B6B',
  accentHover: '#E85A5A',
  accentMuted: 'rgba(255, 107, 107, 0.12)',

  // Semantic — colorful badge style
  success: '#22C55E',
  successMuted: '#F0FDF4',
  warning: '#FCD34D',
  warningMuted: '#FFFBEB',
  error: '#DC2626',
  errorMuted: 'rgba(220, 38, 38, 0.08)',
  info: '#6366F1',
  infoMuted: '#F0F5FF',

  // Badge semantic (pill style)
  badgeUnpaidBg: '#FFFBEB',
  badgeUnpaidText: '#B45309',
  badgePartialBg: '#F0F5FF',
  badgePartialText: '#6366F1',
  badgePaidBg: '#F0FDF4',
  badgePaidText: '#22C55E',
} as const;

export const spacing = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
} as const;

export const radius = {
  sm: 12,
  md: 16,
  lg: 20,
  xl: 20,
  railActive: 18,
  avatar: 20,
} as const;

export const typography = {
  pageTitle: {
    fontFamily: "'Bricolage Grotesque', sans-serif",
    fontSize: 32,
    fontWeight: 700,
    letterSpacing: 0,
    lineHeight: 1.2,
  },
  metricValue: {
    fontFamily: "'Bricolage Grotesque', sans-serif",
    fontSize: 32,
    fontWeight: 800,
    letterSpacing: 0,
    lineHeight: 1.2,
  },
  sectionTitle: {
    fontFamily: "'Bricolage Grotesque', sans-serif",
    fontSize: 18,
    fontWeight: 700,
    letterSpacing: 0,
    lineHeight: 1.2,
  },
  subtitle: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: 14,
    fontWeight: 400,
    lineHeight: 1.5,
  },
  body: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: 15,
    fontWeight: 400,
    lineHeight: 1.5,
  },
  bodyMedium: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: 15,
    fontWeight: 600,
    lineHeight: 1.4,
  },
  label: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: 13,
    fontWeight: 500,
    letterSpacing: 0,
    lineHeight: 1.4,
  },
  tableHeader: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: 12,
    fontWeight: 700,
    letterSpacing: 0,
    lineHeight: 1.4,
  },
  dataValue: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: 15,
    fontWeight: 500,
    lineHeight: 1.4,
  },
  amount: {
    fontFamily: "'Bricolage Grotesque', sans-serif",
    fontSize: 24,
    fontWeight: 700,
    letterSpacing: 0,
    lineHeight: 1.2,
  },
  amountSmall: {
    fontFamily: "'DM Sans', sans-serif",
    fontSize: 15,
    fontWeight: 600,
    lineHeight: 1.4,
  },
} as const;

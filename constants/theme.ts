import { Platform } from 'react-native';

export const COLORS = {
  // Core backgrounds
  bgPrimary: '#080C1A',
  bgSecondary: '#0F152B',
  bgCard: '#141B36',
  bgCardElevated: '#1B2447',
  bgInput: '#0B1022',

  // Borders
  borderSubtle: 'rgba(139, 92, 246, 0.22)',
  borderActive: 'rgba(56, 189, 248, 0.55)',
  borderMuted: 'rgba(148, 163, 184, 0.16)',

  // Text hierarchy
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  textDim: '#64748B',

  // Brand Accents
  purple: '#8B5CF6',
  purpleDeep: '#6D28D9',
  indigo: '#4F46E5',
  blue: '#3B82F6',
  cyan: '#06B6D4',
  cyanLight: '#38BDF8',
  violet: '#A855F7',

  // Semantic Answer States
  correct: '#10B981',
  correctLight: '#34D399',
  correctBg: 'rgba(16, 185, 129, 0.14)',
  correctBorder: 'rgba(16, 185, 129, 0.55)',

  incorrect: '#F43F5E',
  incorrectLight: '#FB7185',
  incorrectBg: 'rgba(244, 63, 94, 0.14)',
  incorrectBorder: 'rgba(244, 63, 94, 0.55)',

  selected: '#7C3AED',
  selectedLight: '#A78BFA',
  selectedBg: 'rgba(124, 58, 237, 0.20)',
  selectedBorder: 'rgba(139, 92, 246, 0.75)',

  unanswered: '#334155',
  unansweredBg: 'rgba(51, 65, 85, 0.28)',
  unansweredBorder: 'rgba(100, 116, 139, 0.3)',

  // Warning / Caution
  amber: '#F59E0B',
  amberLight: '#FBBF24',
  amberBg: 'rgba(245, 158, 11, 0.14)',
  amberBorder: 'rgba(245, 158, 11, 0.45)',
} as const;

export const GRADIENTS = {
  screenBackground: ['#070A16', '#0D1229', '#130F2E'] as const,
  heroCard: ['#311068', '#1E1B4B', '#0F294A'] as const,
  primaryButton: ['#7C3AED', '#2563EB', '#06B6D4'] as const,
  secondaryButton: ['#1E293B', '#1E1B4B'] as const,
  explanationCard: ['#0F172A', '#131D3B'] as const,
  partA: ['#7C3AED', '#4F46E5'] as const,
  partB: ['#2563EB', '#06B6D4'] as const,
  partC: ['#9333EA', '#EC4899'] as const,
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  pill: 999,
} as const;

export const SHADOWS = {
  card: Platform.select({
    web: {
      boxShadow: '0 12px 32px -8px rgba(3, 7, 18, 0.65), 0 0 0 1px rgba(139, 92, 246, 0.14)',
    },
    default: {
      shadowColor: '#020617',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.45,
      shadowRadius: 16,
      elevation: 8,
    },
  }),
  glowPurple: Platform.select({
    web: {
      boxShadow: '0 10px 28px -6px rgba(124, 58, 237, 0.45)',
    },
    default: {
      shadowColor: '#7C3AED',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.35,
      shadowRadius: 12,
      elevation: 6,
    },
  }),
  glowCyan: Platform.select({
    web: {
      boxShadow: '0 8px 24px -6px rgba(6, 182, 212, 0.35)',
    },
    default: {
      shadowColor: '#06B6D4',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 10,
      elevation: 5,
    },
  }),
} as const;

export interface ThemeColors {
  primary: string;
  primaryHover: string;
  primaryDark: string;
  primaryLight: string;
  primaryBorder: string;
  primaryMuted: string;

  background: string;
  surface: string;
  surfaceSubtle: string;
  surfaceElevated: string;
  card: string;
  cardHover: string;
  divider: string;

  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textLight: string;
  textInverse: string;

  border: string;
  borderLight: string;
  borderFocus: string;

  success: string;
  successBg: string;
  successBorder: string;
  successText: string;

  warning: string;
  warningBg: string;
  warningBorder: string;
  warningText: string;

  danger: string;
  dangerBg: string;
  dangerBorder: string;
  dangerText: string;

  info: string;
  infoBg: string;
  infoBorder: string;
  infoText: string;

  amber: string;
  amberBg: string;
  indigo: string;
  indigoBg: string;

  backdrop: string;
  backdropSubtle: string;
}

export const LightColors: ThemeColors = {
  primary: '#E11D48',
  primaryHover: '#BE123C',
  primaryDark: '#9F1239',
  primaryLight: '#FFF1F2',
  primaryBorder: '#FECDD3',
  primaryMuted: '#FDA4AF',

  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceSubtle: '#F1F5F9',
  surfaceElevated: '#FFFFFF',
  card: '#FFFFFF',
  cardHover: '#F8FAFC',
  divider: '#E2E8F0',

  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  textLight: '#CBD5E1',
  textInverse: '#FFFFFF',

  border: '#E2E8F0',
  borderLight: '#F1F5F9',
  borderFocus: '#E11D48',

  success: '#059669',
  successBg: '#ECFDF5',
  successBorder: '#A7F3D0',
  successText: '#065F46',

  warning: '#D97706',
  warningBg: '#FFFBEB',
  warningBorder: '#FDE68A',
  warningText: '#92400E',

  danger: '#DC2626',
  dangerBg: '#FEF2F2',
  dangerBorder: '#FECACA',
  dangerText: '#991B1B',

  info: '#2563EB',
  infoBg: '#EFF6FF',
  infoBorder: '#BFDBFE',
  infoText: '#1E40AF',

  amber: '#F59E0B',
  amberBg: '#FEF3C7',
  indigo: '#6366F1',
  indigoBg: '#EEF2FF',

  backdrop: 'rgba(15, 23, 42, 0.55)',
  backdropSubtle: 'rgba(15, 23, 42, 0.25)',
};

export const DarkColors: ThemeColors = {
  primary: '#FB7185',
  primaryHover: '#F43F5E',
  primaryDark: '#E11D48',
  primaryLight: 'rgba(244, 63, 94, 0.15)',
  primaryBorder: 'rgba(244, 63, 94, 0.3)',
  primaryMuted: '#FDA4AF',

  background: '#0B1120',
  surface: '#111827',
  surfaceSubtle: '#1E293B',
  surfaceElevated: '#1F2937',
  card: '#111827',
  cardHover: '#1E293B',
  divider: '#1F2937',

  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  textLight: '#64748B',
  textInverse: '#0F172A',

  border: '#1E293B',
  borderLight: '#1F2937',
  borderFocus: '#FB7185',

  success: '#10B981',
  successBg: 'rgba(16, 185, 129, 0.15)',
  successBorder: 'rgba(16, 185, 129, 0.3)',
  successText: '#34D399',

  warning: '#F59E0B',
  warningBg: 'rgba(245, 158, 11, 0.15)',
  warningBorder: 'rgba(245, 158, 11, 0.3)',
  warningText: '#FBBF24',

  danger: '#EF4444',
  dangerBg: 'rgba(239, 68, 68, 0.15)',
  dangerBorder: 'rgba(239, 68, 68, 0.3)',
  dangerText: '#F87171',

  info: '#3B82F6',
  infoBg: 'rgba(59, 130, 246, 0.15)',
  infoBorder: 'rgba(59, 130, 246, 0.3)',
  infoText: '#60A5FA',

  amber: '#F59E0B',
  amberBg: 'rgba(245, 158, 11, 0.15)',
  indigo: '#818CF8',
  indigoBg: 'rgba(99, 102, 241, 0.15)',

  backdrop: 'rgba(0, 0, 0, 0.75)',
  backdropSubtle: 'rgba(0, 0, 0, 0.45)',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const Radius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
};

export const Typography = {
  h1: { fontSize: 24, fontWeight: '800' as const, letterSpacing: -0.5 },
  h2: { fontSize: 20, fontWeight: '700' as const, letterSpacing: -0.3 },
  h3: { fontSize: 16, fontWeight: '700' as const },
  h4: { fontSize: 14, fontWeight: '600' as const },
  bodyLarge: { fontSize: 16, fontWeight: '400' as const, lineHeight: 22 },
  body: { fontSize: 14, fontWeight: '400' as const, lineHeight: 20 },
  bodySmall: { fontSize: 12, fontWeight: '400' as const, lineHeight: 16 },
  caption: { fontSize: 11, fontWeight: '500' as const },
  mono: { fontFamily: 'monospace', fontSize: 12, fontWeight: '600' as const },
};

export const Shadows = {
  sm: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 3,
  },
  lg: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  primaryGlow: {
    shadowColor: '#E11D48',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
};

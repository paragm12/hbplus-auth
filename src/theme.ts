export const colors = {
  bg: '#F6F7FB',
  surface: '#FFFFFF',
  ink: '#0F172A',
  inkSoft: '#475569',
  muted: '#94A3B8',
  border: '#E2E8F0',
  brand: '#0B6E4F',
  brandDark: '#08513A',
  brandSoft: '#E7F4EF',
  danger: '#B42318',
  dangerSoft: '#FEF3F2',
  dangerBorder: '#FECDCA',
  admin: '#6D28D9',
  adminSoft: '#F3E8FF',
} as const;

export const radius = { sm: 8, md: 12, lg: 16, xl: 24, pill: 999 } as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;

export const font = {
  h1: { fontSize: 28, lineHeight: 34, fontWeight: '700' as const, color: colors.ink },
  h2: { fontSize: 20, lineHeight: 26, fontWeight: '700' as const, color: colors.ink },
  h3: { fontSize: 16, lineHeight: 22, fontWeight: '600' as const, color: colors.ink },
  body: { fontSize: 15, lineHeight: 22, color: colors.inkSoft },
  small: { fontSize: 13, lineHeight: 18, color: colors.inkSoft },
  label: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.6, color: colors.muted },
};

export const shadow = {
  shadowColor: '#0F172A',
  shadowOpacity: 0.06,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 6 },
  elevation: 2,
} as const;

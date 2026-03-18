/* ============================================================
   SOS City — theme.js  (Mobile — React Native)
   Colores sincronizados con la web: negro + azul (modo oscuro)
   ============================================================ */

/* ── Colores ── */
export const COLORS = {
  /* Principales — Azul (igual que web) */
  primary:        '#3b82f6',   // azul primario web
  primaryDark:    '#2563eb',   // azul oscuro web
  primaryLight:   '#1e3a5f',   // azul fondo suave (dark)

  /* Acento */
  accent:         '#6366f1',
  accentLight:    '#1e1b4b',

  /* SOS — Rojo */
  sos:            '#dc2626',
  sosDark:        '#b91c1c',
  sosLight:       '#1f0a0a',

  /* Estado */
  success:        '#22c55e',
  successLight:   '#052e16',
  warning:        '#fbbf24',
  warningLight:   '#1a1000',
  error:          '#f87171',
  errorLight:     '#1f0a0a',

  /* Fondos — Negro (igual que web dark) */
  background:     '#0a0e1a',   // --bg-page web dark
  surface:        '#111827',   // --bg-surface web dark
  surfaceAlt:     '#1a2236',   // --bg-elevated web dark
  surfaceHover:   '#1e2a3d',   // --bg-hover web dark
  inputBg:        '#0d1220',   // --bg-input web dark

  /* Bordes */
  border:         '#1e2d45',   // --border-default web dark
  borderHover:    '#2d4060',   // --border-hover web dark
  borderFocus:    '#3b82f6',   // --border-focus web dark

  /* Texto */
  textDark:       '#f0f6ff',   // --text-primary web dark
  textMid:        '#94a3b8',   // --text-secondary web dark
  textLight:      '#4a6080',   // --text-muted web dark
  textHint:       '#2d4060',   // --text-hint web dark
  textWhite:      '#ffffff',

  /* Sidebar / Nav */
  navBg:          '#0d1220',
  navBorder:      '#1a2745',
  navActive:      '#1a2f55',
  navIcon:        '#3b82f6',

  /* Chat */
  bubbleSent:         '#2563eb',   // azul primario oscuro
  bubbleSentText:     '#ffffff',
  bubbleReceived:     '#1a2236',   // superficie elevada
  bubbleReceivedText: '#e2e8f0',
  bubbleBorder:       '#1e2d45',

  /* Tags / Badges */
  tagBlueBg:      '#0a1a2e',
  tagBlueText:    '#60a5fa',
  tagRedBg:       '#1f0a0a',
  tagRedText:     '#f87171',
  tagPurpleBg:    '#1a0d2e',
  tagPurpleText:  '#c4b5fd',
  tagGreenBg:     '#052e16',
  tagGreenText:   '#86efac',
  tagYellowBg:    '#1a1000',
  tagYellowText:  '#fbbf24',
};

/* ── Tipografía ── */
export const FONTS = {
  bold:     { fontWeight: '700' },
  semibold: { fontWeight: '600' },
  medium:   { fontWeight: '500' },
  regular:  { fontWeight: '400' },
};

export const FONT_SIZES = {
  xs:    11,
  sm:    13,
  base:  15,
  lg:    17,
  xl:    20,
  '2xl': 24,
  '3xl': 30,
};

/* ── Espaciados ── */
export const SPACING = {
  xs:    4,
  sm:    8,
  md:    16,
  lg:    24,
  xl:    32,
  '2xl': 48,
};

/* ── Bordes ── */
export const RADIUS = {
  sm:   8,
  md:   12,
  lg:   16,
  xl:   24,
  full: 999,
};

/* ── Sombras ── */
export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
  primary: {
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  sos: {
    shadowColor: '#dc2626',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 8,
    elevation: 8,
  },
};

/* ── Componentes reutilizables ── */
export const COMPONENTS = {
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 2,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    fontSize: FONT_SIZES.base,
    color: COLORS.textDark,
    backgroundColor: COLORS.inputBg,
  },
  inputFocused: {
    borderColor: COLORS.borderFocus,
  },
  btnPrimary: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnSOS: {
    backgroundColor: COLORS.sos,
    width: 64,
    height: 64,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
};

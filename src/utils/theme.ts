// ─── S.O.S City — Design System (Tema Morado/Violeta) ────────────────────────

export const COLORS = {
  // ── Primario — Morado/Violeta
  primary:        '#5C6BC0',
  primaryDark:    '#3949AB',
  primaryLight:   '#E8EAF6',
  primaryMid:     '#7986CB',

  // ── Acento — Violeta saturado (SOS banner, FAB)
  accent:         '#7C4DFF',
  accentDark:     '#651FFF',
  accentLight:    '#EDE7F6',

  // ── SOS — rojo (se mantiene por seguridad/UX)
  sos:            '#E53935',
  sosDark:        '#B71C1C',
  sosLight:       '#FFEBEE',

  // ── Secundario
  secondary:      '#3F51B5',
  secondaryLight: '#C5CAE9',

  // ── Estados
  success:        '#43A047',
  successLight:   '#E8F5E9',
  warning:        '#FB8C00',
  warningLight:   '#FFF3E0',
  danger:         '#E53935',
  dangerLight:    '#FFEBEE',

  // ── Neutros con tinte violáceo (igual al mockup)
  white:          '#FFFFFF',
  background:     '#F4F5FA',
  surface:        '#FFFFFF',
  border:         '#D1D4F0',
  divider:        '#E8EAF6',

  // ── Texto
  textPrimary:    '#1A1D3A',
  textSecondary:  '#6B6F9A',
  textDisabled:   '#B0B3D6',
  textOnPrimary:  '#FFFFFF',

  // ── Tabs
  tabActive:      '#5C6BC0',
  tabInactive:    '#9FA8DA',

  // ── Recordatorios por categoría
  medication:     '#E53935',
  meal:           '#43A047',
  habit:          '#7C4DFF',

  // ── Alias
  primary_red:    '#E53935',   // para el botón SOS únicamente
  purple:         '#7C4DFF',
  purpleLight:    '#EDE7F6',
  teal:           '#00897B',
  tealLight:      '#E0F2F1',
  indigo:         '#3949AB',
  indigoLight:    '#E8EAF6',
};

export const FONTS = {
  regular: 'System',
  medium:  'System',
  bold:    'System',
  sizes: {
    xs:   10,
    sm:   12,
    md:   14,
    base: 16,
    lg:   18,
    xl:   20,
    xxl:  24,
    xxxl: 32,
  },
};

export const SPACING = {
  xs:   4,
  sm:   8,
  md:   12,
  base: 16,
  lg:   20,
  xl:   24,
  xxl:  32,
  xxxl: 48,
};

export const RADIUS = {
  sm:   6,
  md:   10,
  lg:   16,
  xl:   24,
  full: 999,
};

export const SHADOWS = {
  sm: {
    shadowColor: '#3949AB',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.10,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#3949AB',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  lg: {
    shadowColor: '#3949AB',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 8,
  },
  sos: {
    shadowColor: '#E53935',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 12,
  },
  purple: {
    shadowColor: '#7C4DFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.30,
    shadowRadius: 10,
    elevation: 8,
  },
};

/**
 * Swa design tokens.
 *
 * One warm-paper neutral ramp, one botanical accent (leaf green), and three
 * restrained support hues that only carry meaning: dawn gold and dusk
 * lavender mark the morning/evening parts of the day, clay marks stress in
 * data. Nothing else in the chrome gets hue. Everything sits on a 4pt grid.
 */
export const colors = {
  // Paper ramp — backgrounds, surfaces, hairlines, text.
  paper: '#FAF7F0',
  paperSunken: '#F1EDE2',
  surface: '#FFFFFF',
  surfaceTint: '#F6F3EA',
  hairline: '#E7E2D5',
  hairlineSoft: '#EFEAE0',
  ink: '#33302A',
  inkSoft: '#6E695C',
  inkMuted: '#9B9587',

  // Accent — the one botanical green. Marks primary actions and selection.
  leaf: '#5E7D53',
  leafInk: '#3E5738',
  leafSoft: '#EBF1E4',

  // Part-of-day markers (dawn/dusk) — small, meaningful doses only.
  gold: '#D9A13C',
  goldInk: '#7A5A17',
  goldSoft: '#F7EBD3',
  dusk: '#7D6B99',
  duskSoft: '#EFEBF4',

  // Data colors — each means one series (stress, energy, mood, sleep).
  clay: '#B4644A',
  claySoft: '#F6E9E4',
  sky: '#7FA9BC',
  skySoft: '#EAF2F5',

  // Legacy names kept for screens not yet migrated; values follow the ramp.
  cream: '#FAF7F0',
  outerBg: '#EFEAE0',
  sage: '#7C9A72',
  lavender: '#7D6B99',
  peach: '#B4644A',
  white: '#FFFFFF',
  ghost: '#9B9587',
  writingLine: '#DCD6C6',
  cardBorder: '#E7E2D5',

  // Semantic
  error: '#8A3B24',
  errorSoft: '#F6E9E4',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  xxxl: 40,
} as const;

/** Layout: content caps so tablets and large phones keep readable line lengths. */
export const layout = {
  maxContentWidth: 600,
} as const;

/** Nested radii: an inner radius equals the outer radius minus its padding. */
export const radius = {
  sm: 10,
  md: 16,
  lg: 20,
  full: 9999,
} as const;

/** Depth is quiet: one soft neutral shadow for floating layers only. */
export const shadow = {
  soft: {
    shadowColor: '#33302A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 18,
    elevation: 2,
  },
  lift: {
    shadowColor: '#33302A',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius: 28,
    elevation: 6,
  },
} as const;

/**
 * Type scale. Fraunces 600 carries display and titles, Nunito 400/600 the
 * interface. Hierarchy comes from size and color, never from heavy weights.
 */
export const type = {
  display: {
    fontFamily: 'Fraunces_600SemiBold',
    fontSize: 32,
    lineHeight: 40,
    color: colors.ink,
  },
  title: {
    fontFamily: 'Fraunces_600SemiBold',
    fontSize: 24,
    lineHeight: 32,
    color: colors.ink,
  },
  heading: {
    fontFamily: 'Fraunces_600SemiBold',
    fontSize: 20,
    lineHeight: 28,
    color: colors.ink,
  },
  headline: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
  },
  body: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 14,
    lineHeight: 21,
    color: colors.ink,
  },
  bodySoft: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 14,
    lineHeight: 21,
    color: colors.inkSoft,
  },
  label: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 13,
    lineHeight: 18,
    color: colors.ink,
  },
  caption: {
    fontFamily: 'Nunito_400Regular',
    fontSize: 12,
    lineHeight: 17,
    color: colors.inkSoft,
  },
  micro: {
    fontFamily: 'Nunito_600SemiBold',
    fontSize: 11,
    lineHeight: 16,
    color: colors.inkSoft,
  },
  quote: {
    fontFamily: 'Caveat_600SemiBold',
    fontSize: 24,
    lineHeight: 32,
    color: '#7D5A45',
  },
  /** Figures and meta: one number format, aligned in one column. */
  figure: {
    fontFamily: 'Fraunces_600SemiBold',
    fontVariant: ['tabular-nums'] as ('tabular-nums' | 'lining-nums')[],
    color: colors.ink,
  },
  mono: {
    fontFamily: 'Nunito_400Regular',
    fontVariant: ['tabular-nums'] as ('tabular-nums' | 'lining-nums')[],
    color: colors.inkSoft,
  },
} as const;

export const typography = type;

/** Part-of-day meta: icon, quiet surface, and its marker hue. */
export const partMeta = {
  morning: { icon: 'sunny', tint: colors.goldSoft, soft: colors.gold },
  exercise: { icon: 'leaf', tint: colors.leafSoft, soft: colors.leaf },
  evening: { icon: 'moon', tint: colors.duskSoft, soft: colors.dusk },
} as const;

export const sectionColors = {
  mindScience: '#F4F1EB',
  breathing: '#EAF2F5',
  checkin: '#FAF7F0',
  reflection: '#EFEBF4',
  senses: '#FAF7F0',
  challenge: '#EBF1E4',
  evening: '#F7EBD3',
  pausePoint: '#FAF7F0',
  cover: '#FAF7F0',
} as const;

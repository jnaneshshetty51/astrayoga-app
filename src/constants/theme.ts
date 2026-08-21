import { Platform } from 'react-native';

export const Palette = {
  warmIvory: '#FAF7F2',
  ivoryCard: '#FFFFFF',
  softBeige: '#F4EFE6',
  beigeDark: '#EAE4D9',
  mutedSage: '#4A6652',
  sageLight: '#E8F0EA',
  sageDark: '#33493A',
  deepCharcoal: '#1C2421',
  charcoalMuted: '#586660',
  charcoalLight: '#8A9991',
  earthyTerracotta: '#C86D51',
  terracottaLight: '#F9ECE7',
  terracottaDark: '#A85237',
  amberGold: '#D99B26',
  goldLight: '#FDF6E3',
  pureWhite: '#FFFFFF',
  borderSand: '#E6E0D5',
  cardShadow: 'rgba(28, 36, 33, 0.06)',
};

export const Colors = {
  light: {
    text: Palette.deepCharcoal,
    textSecondary: Palette.charcoalMuted,
    textLight: Palette.charcoalLight,
    background: Palette.warmIvory,
    backgroundElement: Palette.softBeige,
    backgroundSelected: Palette.sageLight,
    card: Palette.pureWhite,
    cardBorder: Palette.borderSand,
    primary: Palette.mutedSage,
    primaryText: Palette.pureWhite,
    primaryLight: Palette.sageLight,
    secondary: Palette.softBeige,
    accent: Palette.earthyTerracotta,
    accentLight: Palette.terracottaLight,
    amber: Palette.amberGold,
    danger: '#C0564B',
    success: '#4A7C59',
  },
  dark: {
    text: '#F5F5F0',
    textSecondary: '#A5B5AC',
    textLight: '#7B8C83',
    background: '#141B18',
    backgroundElement: '#1F2925',
    backgroundSelected: '#2A3832',
    card: '#1E2824',
    cardBorder: '#2C3A33',
    primary: '#6B8E76',
    primaryText: '#FFFFFF',
    primaryLight: '#26372C',
    secondary: '#27332D',
    accent: '#E08369',
    accentLight: '#3D2821',
    amber: '#E6B04B',
    danger: '#E57373',
    success: '#66BB6A',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light;

export const Fonts = Platform.select({
  ios: {
    sans: 'System',
    serif: 'Georgia',
    rounded: 'System',
    mono: 'Menlo',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    serif: 'Georgia, Cambria, serif',
    rounded: 'system-ui, sans-serif',
    mono: 'monospace',
  },
});

export const Spacing = {
  half: 4,
  one: 8,
  two: 12,
  three: 16,
  four: 24,
  five: 32,
  six: 48,
} as const;

export const BorderRadius = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  full: 9999,
};

export const Shadows = Platform.select({
  ios: {
    shadowColor: Palette.deepCharcoal,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  android: {
    elevation: 3,
  },
  web: {
    boxShadow: '0 4px 16px rgba(28, 36, 33, 0.07)',
  },
  default: {},
});

export const BottomTabInset = Platform.select({ ios: 60, android: 75 }) ?? 60;
export const MaxContentWidth = 720;


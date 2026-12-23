import { Platform, TextStyle, ViewStyle } from 'react-native';

export const colors = {
  bg: '#F7F9FC',
  primary: '#3457D5',
  text: '#172033',
  muted: '#788397',
  lavender: '#EAEAFF',
  mint: '#DDF5EA',
  surface: '#FFFFFF',
  border: '#E9EDF4',
  alert: '#B4531A',
  alertBg: '#FFF1E6',
  ok: '#2E8B68',
  okText: '#1F6B50',
  orbit: '#C9D2F4',
  overlay: 'rgba(23, 32, 51, 0.4)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  screen: 20,
} as const;

export const radius = {
  card: 20,
  tile: 18,
  control: 14,
  icon: 12,
  input: 12,
  pill: 999,
  sheet: 28,
} as const;

export const layout = {
  hairline: 1,
  touch: 44,
  inputHeight: 46,
  iconTile: 40,
  tabBarHeight: 64,
  fabHeight: 52,
} as const;

const fontFamily = Platform.select({ ios: 'System', android: 'sans-serif', default: undefined });

type TextPreset = Pick<TextStyle, 'fontFamily' | 'fontSize' | 'lineHeight' | 'fontWeight' | 'letterSpacing' | 'color' | 'textTransform'>;

export const typography = {
  display: { fontFamily, fontSize: 34, lineHeight: 40, fontWeight: '700', letterSpacing: -0.5, color: colors.text },
  title: { fontFamily, fontSize: 26, lineHeight: 32, fontWeight: '700', letterSpacing: -0.5, color: colors.text },
  heading: { fontFamily, fontSize: 24, lineHeight: 30, fontWeight: '700', letterSpacing: -0.4, color: colors.text },
  section: { fontFamily, fontSize: 18, lineHeight: 24, fontWeight: '700', color: colors.text },
  headline: { fontFamily, fontSize: 17, lineHeight: 22, fontWeight: '600', color: colors.text },
  body: { fontFamily, fontSize: 15, lineHeight: 21, fontWeight: '400', color: colors.text },
  bodyStrong: { fontFamily, fontSize: 15, lineHeight: 21, fontWeight: '600', color: colors.text },
  caption: { fontFamily, fontSize: 13, lineHeight: 18, fontWeight: '400', color: colors.muted },
  captionStrong: { fontFamily, fontSize: 13, lineHeight: 18, fontWeight: '600', color: colors.muted },
  overline: { fontFamily, fontSize: 11, lineHeight: 14, fontWeight: '600', letterSpacing: 0.8, color: colors.muted, textTransform: 'uppercase' },
  button: { fontFamily, fontSize: 15, lineHeight: 20, fontWeight: '600', color: colors.surface },
  tab: { fontFamily, fontSize: 11, lineHeight: 14, fontWeight: '600' },
} satisfies Record<string, TextPreset>;

/** Standard card surface: white, 20 radius, 1 px hairline border, no shadow. */
export const card: ViewStyle = {
  backgroundColor: colors.surface,
  borderRadius: radius.card,
  borderWidth: layout.hairline,
  borderColor: colors.border,
  padding: spacing.lg,
};

/** Elevation for the floating Quick Add button only. */
export const fabShadow: ViewStyle = {
  shadowColor: colors.primary,
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.35,
  shadowRadius: 24,
  elevation: 8,
};

export type Tone = 'overdue' | 'soon' | 'ok';

export const toneStyles: Record<Tone, { fg: string; bg: string }> = {
  overdue: { fg: colors.alert, bg: colors.alertBg },
  soon: { fg: colors.primary, bg: colors.lavender },
  ok: { fg: colors.ok, bg: colors.mint },
};

export const theme = { colors, spacing, radius, layout, typography, card, fabShadow, toneStyles };
export default theme;

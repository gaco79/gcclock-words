/**
 * Theme colour names offered by Home Assistant's `ui_color` selector. Each maps to the theme's
 * `--<name>-color` custom property, so the clock follows the active theme.
 */
const THEME_COLORS = new Set([
  'primary',
  'accent',
  'red',
  'pink',
  'purple',
  'deep-purple',
  'indigo',
  'blue',
  'light-blue',
  'cyan',
  'teal',
  'green',
  'light-green',
  'lime',
  'yellow',
  'amber',
  'orange',
  'deep-orange',
  'brown',
  'light-grey',
  'grey',
  'dark-grey',
  'blue-grey',
  'black',
  'white',
  'primary-text',
  'secondary-text',
  'disabled',
]);

/** Turns a theme colour name into its CSS variable; anything else (hex, rgb(), var()) is kept. */
export function computeCssColor(color: string): string {
  return THEME_COLORS.has(color) ? `var(--${color}-color)` : color;
}

/** The default muted colour: the theme's text colour, faded. Not stored in the config. */
export const MUTED_DEFAULT = 'faded';

/** How the background words are drawn: a CSS colour at an opacity from 0 to 1. */
export interface MutedStyle {
  color: string;
  opacity: number;
}

const TEXT = 'var(--primary-text-color)';

/**
 * Muted colours offered first for the background words. Each is the theme's text colour or the
 * lit words' colour (`highlight`, a CSS colour) at a low opacity, so it follows the theme. Opacity
 * rather than color-mix() keeps them working in older browsers on wall tablets.
 */
export const MUTED_PRESETS: {
  value: string;
  label: string;
  style: (highlight: string) => MutedStyle;
}[] = [
  { value: MUTED_DEFAULT, label: 'Faded text', style: () => ({ color: TEXT, opacity: 0.1 }) },
  { value: 'faint', label: 'Faint text', style: () => ({ color: TEXT, opacity: 0.05 }) },
  { value: 'soft', label: 'Soft text', style: () => ({ color: TEXT, opacity: 0.25 }) },
  {
    value: 'tinted',
    label: 'Faded text colour',
    style: (highlight) => ({ color: highlight, opacity: 0.15 }),
  },
  { value: 'hidden', label: 'Hidden', style: () => ({ color: TEXT, opacity: 0 }) },
];

/** How to draw a muted colour: a preset, or a theme colour name or any CSS colour at full strength. */
export function computeMutedStyle(color: string, highlight: string): MutedStyle {
  return (
    MUTED_PRESETS.find((p) => p.value === color)?.style(highlight) ?? {
      color: computeCssColor(color),
      opacity: 1,
    }
  );
}

/** A single colour for a picker swatch. Only the editor uses it, so color-mix() is fine here. */
export function mutedSwatch({ color, opacity }: MutedStyle): string {
  return `color-mix(in srgb, ${color} ${Math.round(opacity * 100)}%, transparent)`;
}

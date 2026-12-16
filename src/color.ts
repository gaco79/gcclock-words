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

/** `amount` % of `color`, the rest see-through. */
const fade = (color: string, amount: number): string =>
  `color-mix(in srgb, ${color} ${amount}%, transparent)`;

/** The default muted colour: the theme's text colour, faded. Not stored in the config. */
export const MUTED_DEFAULT = 'faded';

/**
 * Muted colours offered first for the background words. Each is built from the theme's text
 * colour or the lit words' colour (`highlight`, a CSS colour), so it follows the theme.
 */
export const MUTED_PRESETS: { value: string; label: string; css: (highlight: string) => string }[] =
  [
    { value: MUTED_DEFAULT, label: 'Faded text', css: () => fade('var(--primary-text-color)', 10) },
    { value: 'faint', label: 'Faint text', css: () => fade('var(--primary-text-color)', 5) },
    { value: 'soft', label: 'Soft text', css: () => fade('var(--primary-text-color)', 25) },
    { value: 'tinted', label: 'Faded text colour', css: (highlight) => fade(highlight, 15) },
    { value: 'hidden', label: 'Hidden', css: () => 'transparent' },
  ];

/** CSS for a muted colour: a preset, a theme colour name or any CSS colour. */
export function computeMutedColor(color: string, highlight: string): string {
  return MUTED_PRESETS.find((p) => p.value === color)?.css(highlight) ?? computeCssColor(color);
}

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

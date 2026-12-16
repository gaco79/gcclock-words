import { LovelaceCardConfig, ActionConfig } from 'custom-card-helpers';

export interface GcclockWordsCardConfig extends LovelaceCardConfig {
  type: string;
  highlight_text_color?: string;
  show_highlight_glow?: boolean;
  /** Colour of the words not lit: a muted preset, a theme colour name or any CSS colour. */
  muted_text_color?: string;
  /** Opacity of the words not lit, 0–1, when no `muted_text_color` is set. */
  muted_text_brightness?: number;
  language?: string;
  /** IANA time zone name, or `server` for Home Assistant's. Defaults to the browser's. */
  time_zone?: string;
  actions?: {
    tap_action?: ActionConfig;
    hold_action?: ActionConfig;
    double_tap_action?: ActionConfig;
  };
}

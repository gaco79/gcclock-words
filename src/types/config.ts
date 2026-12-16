import { LovelaceCardConfig, ActionConfig } from 'custom-card-helpers';

export interface GcclockWordsCardConfig extends LovelaceCardConfig {
  type: string;
  highlight_text_color?: string;
  show_highlight_glow?: boolean;
  muted_text_brightness?: number;
  language?: string;
  /** IANA time zone name, or `server` for Home Assistant's. Defaults to the browser's. */
  time_zone?: string;
  load_web_font?: boolean;
  actions?: {
    tap_action?: ActionConfig;
    hold_action?: ActionConfig;
    double_tap_action?: ActionConfig;
  };
}

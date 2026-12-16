import { fireEvent, HomeAssistant, LovelaceCardEditor } from 'custom-card-helpers';
import { html, LitElement, TemplateResult } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';

import { GcclockWordsCardConfig } from './types/config';
import { DEFAULT_CONFIG } from './const';
import { LINE_DEFS } from './lang';

/** Dropdown value for 'not set': an empty value would leave the dropdown looking blank. */
const AUTO = 'auto';

/** Language name for a code, such as "German (de)"; just the code if the browser can't name it. */
function languageLabel(code: string): string {
  try {
    const name = new Intl.DisplayNames(['en'], { type: 'language' }).of(code);
    return name && name !== code ? `${name} (${code})` : code;
  } catch {
    return code;
  }
}

/** Language options: Home Assistant's own language when left on auto. */
const LANGUAGE_OPTIONS = [
  { value: AUTO, label: 'Automatic (Home Assistant language)' },
  ...Object.keys(LINE_DEFS).map((value) => ({ value, label: languageLabel(value) })),
];

/** Time zone options: the browser's own unless set; any IANA name can also be typed in. */
const supportedZones: string[] =
  (Intl as unknown as { supportedValuesOf?: (key: string) => string[] }).supportedValuesOf?.(
    'timeZone'
  ) ?? [];

const TIME_ZONE_OPTIONS = [
  { value: AUTO, label: 'Automatic (browser time zone)' },
  { value: 'server', label: 'Home Assistant server time zone' },
  ...(supportedZones.includes('UTC') ? supportedZones : ['UTC', ...supportedZones]).map(
    (value) => ({
      value,
      label: value,
    })
  ),
];

const ACTIONS = ['navigate', 'url', 'perform-action', 'none']; // TODO implement assist

const SCHEMA = [
  {
    name: 'appearance',
    type: 'expandable',
    flatten: true,
    expanded: true,
    title: 'Appearance',
    icon: 'mdi:palette',
    schema: [
      {
        name: 'highlight_text_color',
        selector: { ui_color: { default_color: DEFAULT_CONFIG.highlight_text_color } },
      },
      {
        name: 'show_highlight_glow',
        selector: { boolean: {} },
      },
      {
        name: 'muted_text_brightness',
        selector: {
          number: { min: 0, max: 100, step: 1, mode: 'slider', unit_of_measurement: '%' },
        },
      },
    ],
  },
  {
    name: 'clock',
    type: 'expandable',
    flatten: true,
    expanded: true,
    title: 'Clock',
    icon: 'mdi:clock-outline',
    schema: [
      {
        name: 'language',
        selector: { select: { mode: 'dropdown', options: LANGUAGE_OPTIONS } },
      },
      {
        name: 'time_zone',
        selector: { select: { mode: 'dropdown', custom_value: true, options: TIME_ZONE_OPTIONS } },
      },
    ],
  },
  {
    name: 'actions',
    type: 'expandable',
    title: 'Interactions',
    icon: 'mdi:gesture-tap',
    schema: ['tap_action', 'double_tap_action', 'hold_action'].map((name) => ({
      name,
      selector: { ui_action: { default_action: 'none', actions: ACTIONS } },
    })),
  },
];

const LABELS: Record<string, string> = {
  highlight_text_color: 'Text colour',
  show_highlight_glow: 'Glow around lit words',
  muted_text_brightness: 'Background word brightness',
  language: 'Language',
  time_zone: 'Time zone',
  tap_action: 'Tap action',
  double_tap_action: 'Double tap action',
  hold_action: 'Hold action',
};

const HELPERS: Record<string, string> = {
  highlight_text_color: 'Colour of the words that tell the time. Defaults to your theme colour.',
  muted_text_brightness: 'How visible the other words are. 0% hides them.',
  time_zone: 'Pick from the list or type any IANA name, such as Europe/London.',
};

/** Brightness is stored as 0–1 but edited as a percentage. */
const toPercent = (value: number): number => Math.round(value * 1000) / 10;
const fromPercent = (value: number): number => Math.round(value * 10) / 1000;

@customElement('gcclock-words-editor')
export class GcclockWordsEditor extends LitElement implements LovelaceCardEditor {
  @property({ attribute: false }) public hass?: HomeAssistant;

  @state() private _config?: GcclockWordsCardConfig;

  public setConfig(config: GcclockWordsCardConfig): void {
    this._config = config;
  }

  private _computeLabel = (schema: { name: string }): string => LABELS[schema.name] ?? schema.name;

  private _computeHelper = (schema: { name: string }): string | undefined => HELPERS[schema.name];

  /** The config as the form shows it: defaults filled in, brightness as a percentage. */
  private get _formData(): Record<string, unknown> {
    const config = this._config ?? ({} as GcclockWordsCardConfig);
    return {
      ...config,
      show_highlight_glow: config.show_highlight_glow ?? DEFAULT_CONFIG.show_highlight_glow,
      muted_text_brightness: toPercent(
        config.muted_text_brightness ?? DEFAULT_CONFIG.muted_text_brightness
      ),
      language: config.language || AUTO,
      time_zone: config.time_zone || AUTO,
    };
  }

  protected render(): TemplateResult | void {
    if (!this.hass) {
      return html``;
    }

    return html`
      <ha-form
        .hass=${this.hass}
        .data=${this._formData}
        .schema=${SCHEMA}
        .computeLabel=${this._computeLabel}
        .computeHelper=${this._computeHelper}
        @value-changed=${this._valueChanged}
      ></ha-form>
    `;
  }

  private _valueChanged(ev: CustomEvent): void {
    const original = this._config ?? ({} as GcclockWordsCardConfig);
    const config = { ...ev.detail.value };

    if (typeof config.muted_text_brightness === 'number') {
      config.muted_text_brightness = fromPercent(config.muted_text_brightness);
    }

    // Keep defaults the form filled in out of the YAML unless the user set them.
    for (const key of ['show_highlight_glow', 'muted_text_brightness'] as const) {
      if (!(key in original) && config[key] === DEFAULT_CONFIG[key]) delete config[key];
    }

    // "Automatic" is stored as no language / time zone at all
    if (!config.language || config.language === AUTO) delete config.language;
    if (!config.time_zone || config.time_zone === AUTO) delete config.time_zone;

    fireEvent(this, 'config-changed', { config });
  }
}

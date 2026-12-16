import { fireEvent, HomeAssistant, LovelaceCardEditor } from 'custom-card-helpers';
import { html, LitElement, TemplateResult } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';

import { GcclockWordsCardConfig } from './types/config';
import { computeCssColor, MUTED_DEFAULT, MUTED_PRESETS } from './color';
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

/** The form, with muted swatches drawn from the lit colour (`highlight`, a CSS colour). */
const buildSchema = (highlight: string): unknown[] => [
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
        name: 'muted_text_color',
        selector: {
          ui_color: {
            default_color: MUTED_DEFAULT,
            extra_options: MUTED_PRESETS.map(({ value, label, css }) => ({
              value,
              label,
              display_color: css(highlight),
            })),
          },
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
  muted_text_color: 'Background word colour',
  language: 'Language',
  time_zone: 'Time zone',
  tap_action: 'Tap action',
  double_tap_action: 'Double tap action',
  hold_action: 'Hold action',
};

const HELPERS: Record<string, string> = {
  highlight_text_color: 'Colour of the words that tell the time. Defaults to your theme colour.',
  muted_text_color: 'Colour of the other words. Faded colours keep them in the background.',
  time_zone: 'Pick from the list or type any IANA name, such as Europe/London.',
};

@customElement('gcclock-words-editor')
export class GcclockWordsEditor extends LitElement implements LovelaceCardEditor {
  @property({ attribute: false }) public hass?: HomeAssistant;

  @state() private _config?: GcclockWordsCardConfig;

  public setConfig(config: GcclockWordsCardConfig): void {
    this._config = config;
  }

  private _computeLabel = (schema: { name: string }): string => LABELS[schema.name] ?? schema.name;

  private _computeHelper = (schema: { name: string }): string | undefined => {
    const brightness = this._config?.muted_text_brightness;
    if (
      schema.name === 'muted_text_color' &&
      brightness !== undefined &&
      !this._config?.muted_text_color
    ) {
      return `Using the brightness from your YAML (${Math.round(brightness * 100)}%) until you pick a colour.`;
    }
    return HELPERS[schema.name];
  };

  private _schemaFor?: string;
  private _schema: unknown[] = [];

  /** Rebuilt only when the lit colour changes, so the form isn't redrawn on every edit. */
  private get _currentSchema(): unknown[] {
    const highlight = computeCssColor(
      this._config?.highlight_text_color ?? DEFAULT_CONFIG.highlight_text_color
    );
    if (highlight !== this._schemaFor) {
      this._schemaFor = highlight;
      this._schema = buildSchema(highlight);
    }
    return this._schema;
  }

  /** The config as the form shows it: defaults and "Automatic" filled in. */
  private get _formData(): Record<string, unknown> {
    const config = this._config ?? ({} as GcclockWordsCardConfig);
    return {
      ...config,
      show_highlight_glow: config.show_highlight_glow ?? DEFAULT_CONFIG.show_highlight_glow,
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
        .schema=${this._currentSchema}
        .computeLabel=${this._computeLabel}
        .computeHelper=${this._computeHelper}
        @value-changed=${this._valueChanged}
      ></ha-form>
    `;
  }

  private _valueChanged(ev: CustomEvent): void {
    const original = this._config ?? ({} as GcclockWordsCardConfig);
    const config = { ...ev.detail.value };

    // Keep the default the form filled in out of the YAML unless the user set it.
    if (
      !('show_highlight_glow' in original) &&
      config.show_highlight_glow === DEFAULT_CONFIG.show_highlight_glow
    ) {
      delete config.show_highlight_glow;
    }

    // A muted colour replaces the older brightness setting.
    if (config.muted_text_color && config.muted_text_color !== original.muted_text_color) {
      delete config.muted_text_brightness;
    }

    // "Automatic" is stored as no language / time zone at all
    if (!config.language || config.language === AUTO) delete config.language;
    if (!config.time_zone || config.time_zone === AUTO) delete config.time_zone;

    fireEvent(this, 'config-changed', { config });
  }
}

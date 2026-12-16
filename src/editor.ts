import './color_hex';

import { fireEvent, HomeAssistant, LovelaceCardEditor } from 'custom-card-helpers';
import { html, LitElement, TemplateResult } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';

import { GcclockWordsCardConfig } from './types/config';
import { DEFAULT_CONFIG } from './const';
import { LINE_DEFS } from './lang';

/** Language options: Home Assistant's own language when left on auto. */
const LANGUAGE_OPTIONS = [
  { value: '', label: 'Automatic (Home Assistant language)' },
  ...Object.keys(LINE_DEFS).map((value) => ({ value, label: value })),
];

/** Time zone options: the browser's own unless set; any IANA name can also be typed in. */
const supportedZones: string[] =
  (Intl as unknown as { supportedValuesOf?: (key: string) => string[] }).supportedValuesOf?.(
    'timeZone'
  ) ?? [];

const TIME_ZONE_OPTIONS = [
  { value: '', label: 'Automatic (browser time zone)' },
  { value: 'server', label: 'Home Assistant server time zone' },
  ...(supportedZones.includes('UTC') ? supportedZones : ['UTC', ...supportedZones]).map(
    (value) => ({
      value,
      label: value,
    })
  ),
];

const SCHEMA = [
  {
    name: '',
    type: 'grid',
    schema: [
      {
        name: 'highlight_text_color',
        selector: { color_hex: {} },
        default: DEFAULT_CONFIG.highlight_text_color,
      },
      {
        name: 'show_highlight_glow',
        selector: { boolean: {} },
        default: DEFAULT_CONFIG.show_highlight_glow,
      },
    ],
  },
  {
    name: 'muted_text_brightness',
    selector: {
      number: {
        min: 0,
        max: 1,
        step: 0.01,
      },
    },
    default: DEFAULT_CONFIG.muted_text_brightness,
  },
  {
    name: 'language',
    selector: { select: { mode: 'dropdown', options: LANGUAGE_OPTIONS } },
  },
  {
    name: 'time_zone',
    selector: { select: { mode: 'dropdown', custom_value: true, options: TIME_ZONE_OPTIONS } },
  },
  {
    name: 'load_web_font',
    selector: { boolean: {} },
    default: DEFAULT_CONFIG.load_web_font,
  },
  {
    name: 'actions',
    type: 'expandable',
    title: 'Actions',
    schema: [
      {
        name: 'tap_action',
        selector: {
          ui_action: {
            default_action: 'none',
            actions: ['navigate', 'url', 'perform-action', 'none'], // TODO implement assist
          },
        },
      },
      {
        name: 'double_tap_action',
        selector: {
          ui_action: {
            default_action: 'none',
            actions: ['navigate', 'url', 'perform-action', 'none'],
          },
        },
      },
      {
        name: 'hold_action',
        selector: {
          ui_action: {
            default_action: 'none',
            actions: ['navigate', 'url', 'perform-action', 'none'],
          },
        },
      },
    ],
  },
];

@customElement('gcclock-words-editor')
export class GcclockWordsEditor extends LitElement implements LovelaceCardEditor {
  @property({ attribute: false }) public hass?: HomeAssistant;

  @state() private _config?: GcclockWordsCardConfig;

  public setConfig(config: GcclockWordsCardConfig): void {
    this._config = config;
  }

  private _computeLabel(schema: { name: string }): string {
    switch (schema.name) {
      case 'highlight_text_color':
        return 'Text Colour';
      case 'show_highlight_glow':
        return 'Text Glow?';
      case 'muted_text_brightness':
        return 'Muted Text Brightness';
      case 'language':
        return 'Language';
      case 'time_zone':
        return 'Time Zone';
      case 'load_web_font':
        return 'Load Rubik font from Google Fonts';
      case 'tap_action':
        return 'Tap Action';
      case 'hold_action':
        return 'Hold Action';
      case 'double_tap_action':
        return 'Double Tap Action';
    }

    return schema.name;
  }

  protected render(): TemplateResult | void {
    if (!this.hass) {
      return html``;
    }

    return html`
      <ha-form
        .hass=${this.hass}
        .data=${this._config}
        .schema=${SCHEMA}
        .computeLabel=${this._computeLabel}
        @value-changed=${this._valueChanged}
      ></ha-form>
    `;
  }

  private _valueChanged(ev: CustomEvent): void {
    const config = { ...ev.detail.value };
    // "Automatic" is stored as no language / time zone at all
    if (!config.language) delete config.language;
    if (!config.time_zone) delete config.time_zone;
    fireEvent(this, 'config-changed', { config });
  }
}

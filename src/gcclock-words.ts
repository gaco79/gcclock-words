import './editor';
import { LINE_DEFS, resolveLanguage } from './lang';

import { version } from '../package.json';

import { ActionConfig, fireEvent, HomeAssistant, LovelaceCardEditor } from 'custom-card-helpers';
import { customElement, state } from 'lit/decorators.js';
import { CSSResult, html, LitElement, TemplateResult } from 'lit';

import { DEFAULT_CONFIG } from './const';
import styles from './style';
import { ClockDefinition } from './types/ClockDefinition';
import { GcclockWordsCardConfig } from './types/config';

const roundToFive = (minute: number): number => 5 * Math.round(minute / 5);

@customElement('gcclock-words')
export class GcClockWords extends LitElement {
  public static async getConfigElement(): Promise<LovelaceCardEditor> {
    return document.createElement('gcclock-words-editor');
  }

  // Deliberately not a reactive property: hass updates fire on every entity state change in
  // Home Assistant, and the card only needs to re-render when the displayed time changes.
  private _hass?: HomeAssistant;
  @state() private config!: GcclockWordsCardConfig;

  private currentTime: [number, number] = [-1, -1];
  private timer?: number;

  private _dblClickTimeout?: ReturnType<typeof setTimeout>;
  private _holdTimeout?: ReturnType<typeof setTimeout>;
  private _held = false;
  private readonly _dblClickDuration = 250;
  private readonly _holdDuration = 500;

  // #region Setup

  /**
   * Called when the state of Home Assistant changes (frequent).
   * @param hass The new hass.
   */
  public set hass(hass: HomeAssistant) {
    const previousLanguage = this._hass?.language;
    this._hass = hass;
    // The only part of hass the card renders is the UI language, and only when not configured.
    if (!this.config?.language && hass.language !== previousLanguage) {
      this.requestUpdate();
    }
  }

  public get hass(): HomeAssistant | undefined {
    return this._hass;
  }

  /**
   * Called when the configuration change (rare).
   * @param config The new config.
   */
  public setConfig(config: GcclockWordsCardConfig): void {
    if (!config) {
      throw new Error('Invalid configuration !');
    }

    this.config = {
      ...DEFAULT_CONFIG,
      ...config,
    };

    if (this.config.load_web_font) {
      loadWebFont();
    }

    this.updateData();
  }

  private updateData(): void {
    if (!this.config) return;

    let hour: number;
    let minute: number;
    if (this.config.hour !== undefined && this.config.minute !== undefined) {
      hour = this.config.hour;
      minute = this.config.minute;
    } else {
      const dateTime = new Date();
      hour = dateTime.getHours();
      minute = dateTime.getMinutes();
    }

    // The display depends only on the hour and the minute rounded to 5, so only
    // re-render when one of those changes.
    const [prevHour, prevMinute] = this.currentTime;
    const changed = hour !== prevHour || roundToFive(minute) !== roundToFive(prevMinute);
    this.currentTime = [hour, minute];
    if (changed) {
      this.requestUpdate();
    }
  }

  public connectedCallback(): void {
    super.connectedCallback();
    // Initial update, then tick on each minute boundary
    this.updateData();
    this._scheduleTick();
  }

  /** Re-checks the time just after the next minute starts, rather than polling. */
  private _scheduleTick(): void {
    const msToNextMinute = 60000 - (Date.now() % 60000);
    this.timer = window.setTimeout(() => {
      this.updateData();
      this._scheduleTick();
    }, msToNextMinute + 50);
  }

  public disconnectedCallback(): void {
    super.disconnectedCallback();

    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = undefined;
    }

    this._clearHoldTimer();
    this._clearDblClickTimer();
  }

  // #endregion

  // #region Event Handlers

  private get _actions(): NonNullable<GcclockWordsCardConfig['actions']> {
    return this.config.actions ?? {};
  }

  private _hasAction(config?: ActionConfig): boolean {
    return !!config && config.action !== 'none';
  }

  /** Delegates to Home Assistant's own action handler (all action types, confirmation, etc.). */
  private _fireAction(action: 'tap' | 'hold' | 'double_tap'): void {
    fireEvent(this, 'hass-action', { config: this._actions, action });
  }

  private _onClick(): void {
    // A long press ends in a click; the hold action has already handled it.
    if (this._held) {
      this._held = false;
      return;
    }

    const { tap_action, double_tap_action } = this._actions;

    if (!this._hasAction(double_tap_action)) {
      if (this._hasAction(tap_action)) this._fireAction('tap');
      return;
    }

    if (this._dblClickTimeout) {
      this._clearDblClickTimer();
      this._fireAction('double_tap');
    } else {
      // Might be a single tap or the first half of a double tap: wait for a second one.
      this._dblClickTimeout = setTimeout(() => {
        this._dblClickTimeout = undefined;
        if (this._hasAction(tap_action)) this._fireAction('tap');
      }, this._dblClickDuration);
    }
  }

  private _onPointerDown(): void {
    this._clearHoldTimer();
    this._held = false;
    if (!this._hasAction(this._actions.hold_action)) return;

    this._holdTimeout = setTimeout(() => {
      this._holdTimeout = undefined;
      this._held = true;
      this._fireAction('hold');
    }, this._holdDuration);
  }

  private _clearHoldTimer(): void {
    if (this._holdTimeout) {
      clearTimeout(this._holdTimeout);
      this._holdTimeout = undefined;
    }
  }

  private _clearDblClickTimer(): void {
    if (this._dblClickTimeout) {
      clearTimeout(this._dblClickTimeout);
      this._dblClickTimeout = undefined;
    }
  }

  // #endregion

  // #region Clock functions

  private isHour(hour?: number[], shift?: number): boolean {
    if (hour === undefined) return true;

    const currentHour = this.currentTime[0];
    const shouldShift = shift !== undefined && this.min5 >= shift;
    const adjustedHour = (currentHour + (shouldShift ? 1 : 0)) % 12;

    return hour.includes(adjustedHour);
  }

  private isMinute(minute?: number[]): boolean {
    if (minute === undefined) return true;
    return minute.includes(this.min5 % 60);
  }

  get min5(): number {
    return roundToFive(this.currentTime[1]);
  }

  // #endregion

  // #region output

  /**
   * Rendering
   */
  private renderWords(
    words: Record<string, { h?: number[]; m?: number[]; next_h_from_minute?: number }>
  ): TemplateResult[] {
    return Object.entries(words).map(([word, condition]) => {
      const isActive =
        this.isHour(condition.h, condition.next_h_from_minute) && this.isMinute(condition.m);

      return html`<div class="word ${isActive ? 'active' : ''}">${word}</div>`;
    });
  }

  /** Colours are passed to the stylesheet as CSS custom properties rather than inline styles. */
  private get _cardStyle(): string {
    const color = this.config.highlight_text_color ?? DEFAULT_CONFIG.highlight_text_color;
    const muted = this.config.muted_text_brightness ?? DEFAULT_CONFIG.muted_text_brightness;
    const glow = this.config.show_highlight_glow ? `0 0 10px ${color}` : 'none';
    return `--gcclock-highlight-color: ${color}; --gcclock-muted-opacity: ${muted}; --gcclock-glow: ${glow};`;
  }

  protected render(): TemplateResult {
    if (!this._resolvedLanguage && this.config.language) {
      return html`
        <ha-card class="gcclock-words">
          <div>Language '${this.config.language}' not supported.</div>
          <div>Supported languages: ${Object.keys(LINE_DEFS).join(', ')}</div>
          <div>Please set the correct language in the card configuration.</div>
          <div>
            Consider
            <a href="https://github.com/gaco79/gcclock-words/issues">submitting an issue</a> to
            support your language.
          </div>
        </ha-card>
      `;
    }

    const lineDefs = this._lineDefs;

    return html`
      <style>
        ${lineDefs.styles ?? ''}
      </style>
      <ha-card
        class="gcclock-words"
        style=${this._cardStyle}
        @click=${this._onClick}
        @pointerdown=${this._onPointerDown}
        @pointerup=${this._clearHoldTimer}
        @pointercancel=${this._clearHoldTimer}
        @pointerleave=${this._clearHoldTimer}
      >
        ${lineDefs.lines.map((line) => html`<div class="line">${this.renderWords(line)}</div>`)}
      </ha-card>
    `;
  }

  // #endregion

  // #region Getters

  /** Config language, else the Home Assistant UI language, else the page language. */
  private get _requestedLanguage(): string {
    return this.config.language || this._hass?.language || document.documentElement.lang || 'en-GB';
  }

  private get _resolvedLanguage(): string | undefined {
    return resolveLanguage(this._requestedLanguage);
  }

  static styles: CSSResult = styles;

  public static getStubConfig(): Partial<GcclockWordsCardConfig> {
    return {};
  }

  // The height of your card. Home Assistant uses this to automatically
  // distribute all cards over the available columns (masonry view).
  getCardSize(): number {
    return this.config ? this._lineDefs.lines.length : 7;
  }

  // Sizing hints for the sections view. The clock's height follows its width (the text is sized
  // in container-width units), so a fixed number of rows would overflow or leave a gap and
  // overlap the next tile: let the card fit its content instead.
  getGridOptions(): { columns: number; min_columns: number; rows: 'auto' } {
    return { columns: 12, min_columns: 6, rows: 'auto' };
  }

  private get _lineDefs(): ClockDefinition {
    return LINE_DEFS[this._resolvedLanguage ?? 'en-GB'];
  }

  // #endregion
}

// Add this type declaration to fix TypeScript error re customCard
declare global {
  interface Window {
    customCards: Array<{
      type: string;
      name: string;
      description: string;
    }>;
  }
}

const WEB_FONT_ID = 'gcclock-words-font';

/** Loads the Rubik font from Google Fonts once per page (opt out with `load_web_font: false`). */
function loadWebFont(): void {
  if (document.getElementById(WEB_FONT_ID)) return;
  const link = document.createElement('link');
  link.id = WEB_FONT_ID;
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=Rubik:wght@500';
  document.head.appendChild(link);
}

/* eslint no-console: 0 */
console.info(
  `%c gcclock-words ${version}`,
  'color: white; background-color:rgb(34, 110, 197); font-weight: 700;'
);

// This puts your card into the UI card picker dialog
window.customCards = window.customCards || [];
window.customCards.push({
  type: 'gcclock-words',
  name: 'Time in Words',
  description: 'Clock displaying Time in Words.',
});

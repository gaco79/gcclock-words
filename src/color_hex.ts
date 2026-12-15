/*
Custom HA selector. The default color_rgb selector returns an array for [r,g,b].. I just want hex codes

Almost completely copied from:
https://github.com/home-assistant/frontend/blob/9e81055070da9b3b75513524d61bc3f965eb3fd1/src/components/ha-selector/ha-selector-color-rgb.ts
 */

import { fireEvent, HomeAssistant } from 'custom-card-helpers';
import { css, LitElement, TemplateResult } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { html, literal } from 'lit/static-html.js';

export interface ColorHexSelectorConfig {
  color_hex: object | null;
}

@customElement('ha-selector-color_hex')
export class ColorHexSelector extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;

  @property({ attribute: false }) public selector!: ColorHexSelectorConfig;

  @property() public value?: string;

  @property() public label?: string;

  @property() public helper?: string;

  @property({ type: Boolean, reflect: true }) public disabled = false;

  @property({ type: Boolean }) public required = true;

  protected render(): TemplateResult {
    // Newer Home Assistant frontends replaced ha-textfield with ha-input (`.helper` -> `.hint`).
    const tag = customElements.get('ha-input') ? literal`ha-input` : literal`ha-textfield`;

    return html`
      <${tag}
        type="color"
        helperPersistent
        .value=${this.value || ''}
        .label=${this.label || ''}
        .required=${this.required}
        .hint=${this.helper}
        .helper=${this.helper}
        .disabled=${this.disabled}
        @change=${this._valueChanged}
      ></${tag}>
    `;
  }

  private _valueChanged(ev: Event): void {
    fireEvent(this, 'value-changed', { value: (ev.target as HTMLInputElement).value });
  }

  static styles = css`
    :host {
      display: flex;
      justify-content: flex-end;
      align-items: center;
    }
    ha-textfield,
    ha-input {
      --text-field-padding: 8px;
      min-width: 75px;
      flex-grow: 1;
      margin: 0 4px;
    }
  `;
}

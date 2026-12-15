import { LovelaceCardEditor } from 'custom-card-helpers';

import { ColorHexSelector } from '../color_hex';
import { GcclockWordsCardConfig } from './config';

declare global {
  interface HASSDomEvents {
    'hass-action': {
      config: GcclockWordsCardConfig['actions'];
      action: 'tap' | 'hold' | 'double_tap';
    };
  }

  interface HTMLElementTagNameMap {
    'gcclock-words-editor': LovelaceCardEditor;
    'ha-selector-color_hex': ColorHexSelector;
  }
}

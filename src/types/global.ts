import { LovelaceCardEditor } from 'custom-card-helpers';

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
  }
}

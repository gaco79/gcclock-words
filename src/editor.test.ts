// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { LANGUAGE_OPTIONS } from './editor';

type Editor = HTMLElement & {
  setConfig: (config: unknown) => void;
  _formData: Record<string, unknown>;
  _valueChanged: (ev: CustomEvent) => void;
};

function makeEditor(config: Record<string, unknown>): Editor {
  const editor = document.createElement('gcclock-words-editor') as unknown as Editor;
  editor.setConfig({ type: 'custom:gcclock-words', ...config });
  return editor;
}

/** The config the editor emits when the form reports `value`. */
function emitted(editor: Editor, value: Record<string, unknown>): Record<string, unknown> {
  let config: Record<string, unknown> = {};
  editor.addEventListener('config-changed', (ev) => {
    config = (ev as CustomEvent).detail.config;
  });
  editor._valueChanged(new CustomEvent('value-changed', { detail: { value } }));
  return config;
}

describe('editor', () => {
  it('shows defaults and automatic settings', () => {
    expect(makeEditor({})._formData).toMatchObject({
      show_highlight_glow: true,
      language: 'auto',
      time_zone: 'Automatic (browser time zone)',
    });
  });

  it('drops the old brightness once a muted colour is picked', () => {
    const editor = makeEditor({ muted_text_brightness: 0.3 });
    const config = emitted(editor, { ...editor._formData, muted_text_color: 'faint' });
    expect(config.muted_text_color).toBe('faint');
    expect(config).not.toHaveProperty('muted_text_brightness');
  });

  it('keeps the old brightness while no muted colour is picked', () => {
    const editor = makeEditor({ muted_text_brightness: 0.3 });
    expect(emitted(editor, editor._formData)).toMatchObject({ muted_text_brightness: 0.3 });
  });

  it('leaves untouched defaults and automatic settings out of the config', () => {
    const editor = makeEditor({});
    expect(emitted(editor, editor._formData)).toEqual({ type: 'custom:gcclock-words' });
  });

  it('lists automatic first, then languages in alphabetical order', () => {
    const [first, ...languages] = LANGUAGE_OPTIONS.map((option) => option.label);
    expect(first).toBe('Automatic (Home Assistant language)');
    expect(languages).toEqual([...languages].sort((a, b) => a.localeCompare(b, 'en')));
    expect(languages.length).toBeGreaterThan(1);
  });

  it('keeps defaults the user set themselves', () => {
    const editor = makeEditor({ show_highlight_glow: true });
    expect(emitted(editor, editor._formData)).toMatchObject({ show_highlight_glow: true });
  });
});

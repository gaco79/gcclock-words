// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import './editor';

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
  it('shows defaults, automatic settings and brightness as a percentage', () => {
    expect(makeEditor({})._formData).toMatchObject({
      show_highlight_glow: true,
      muted_text_brightness: 10,
      language: 'auto',
      time_zone: 'auto',
    });
    expect(makeEditor({ muted_text_brightness: 0.07 })._formData.muted_text_brightness).toBe(7);
  });

  it('stores brightness as a fraction', () => {
    const editor = makeEditor({});
    expect(emitted(editor, { ...editor._formData, muted_text_brightness: 25 })).toMatchObject({
      muted_text_brightness: 0.25,
    });
  });

  it('leaves untouched defaults and automatic settings out of the config', () => {
    const editor = makeEditor({});
    expect(emitted(editor, editor._formData)).toEqual({ type: 'custom:gcclock-words' });
  });

  it('keeps defaults the user set themselves', () => {
    const editor = makeEditor({ show_highlight_glow: true, muted_text_brightness: 0.1 });
    expect(emitted(editor, editor._formData)).toMatchObject({
      show_highlight_glow: true,
      muted_text_brightness: 0.1,
    });
  });
});

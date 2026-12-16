import { describe, expect, it } from 'vitest';
import { LINE_DEFS, resolveLanguage } from './lang';

describe('resolveLanguage', () => {
  it('matches supported languages exactly', () => {
    for (const lang of Object.keys(LINE_DEFS)) {
      expect(resolveLanguage(lang)).toBe(lang);
    }
  });

  it('falls back to the base language', () => {
    expect(resolveLanguage('nl-BE')).toBe('nl');
    expect(resolveLanguage('en-US')).toBe('en-GB');
    expect(resolveLanguage('en')).toBe('en-GB');
    expect(resolveLanguage('de_AT')).toBe('de');
    expect(resolveLanguage('FR-ca')).toBe('fr');
    expect(resolveLanguage('es-MX')).toBe('es');
  });

  it('returns undefined for unsupported languages', () => {
    expect(resolveLanguage('xx')).toBeUndefined();
    expect(resolveLanguage('')).toBeUndefined();
  });

  it('ignores prototype keys', () => {
    for (const key of ['constructor', 'toString', '__proto__', 'hasOwnProperty']) {
      expect(resolveLanguage(key)).toBeUndefined();
    }
  });
});

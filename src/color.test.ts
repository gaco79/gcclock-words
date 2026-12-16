import { describe, expect, it } from 'vitest';
import { computeCssColor, computeMutedColor } from './color';

describe('computeCssColor', () => {
  it('maps theme colour names to their CSS variables', () => {
    expect(computeCssColor('primary')).toBe('var(--primary-color)');
    expect(computeCssColor('deep-orange')).toBe('var(--deep-orange-color)');
    expect(computeCssColor('primary-text')).toBe('var(--primary-text-color)');
  });

  it('keeps hex values and other CSS colours as they are', () => {
    expect(computeCssColor('#dd4b4b')).toBe('#dd4b4b');
    expect(computeCssColor('var(--mdc-theme-primary)')).toBe('var(--mdc-theme-primary)');
    expect(computeCssColor('rgb(1, 2, 3)')).toBe('rgb(1, 2, 3)');
  });
});

describe('computeMutedColor', () => {
  it('builds presets from the theme text colour or the lit colour', () => {
    expect(computeMutedColor('faded', '#ff0000')).toBe(
      'color-mix(in srgb, var(--primary-text-color) 10%, transparent)'
    );
    expect(computeMutedColor('tinted', '#ff0000')).toBe(
      'color-mix(in srgb, #ff0000 15%, transparent)'
    );
    expect(computeMutedColor('hidden', '#ff0000')).toBe('transparent');
  });

  it('treats anything else like the text colour', () => {
    expect(computeMutedColor('dark-grey', '#ff0000')).toBe('var(--dark-grey-color)');
    expect(computeMutedColor('#333333', '#ff0000')).toBe('#333333');
  });
});

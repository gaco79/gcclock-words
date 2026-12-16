import { describe, expect, it } from 'vitest';
import { computeCssColor, computeMutedStyle, mutedSwatch } from './color';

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

describe('computeMutedStyle', () => {
  it('draws presets as the theme text colour or the lit colour at a low opacity', () => {
    expect(computeMutedStyle('faded', '#ff0000')).toEqual({
      color: 'var(--primary-text-color)',
      opacity: 0.1,
    });
    expect(computeMutedStyle('tinted', '#ff0000')).toEqual({ color: '#ff0000', opacity: 0.15 });
    expect(computeMutedStyle('hidden', '#ff0000').opacity).toBe(0);
  });

  it('draws anything else at full strength, like the text colour', () => {
    expect(computeMutedStyle('dark-grey', '#ff0000')).toEqual({
      color: 'var(--dark-grey-color)',
      opacity: 1,
    });
    expect(computeMutedStyle('#333333', '#ff0000')).toEqual({ color: '#333333', opacity: 1 });
  });
});

describe('mutedSwatch', () => {
  it('mixes the colour with transparency for the editor swatch', () => {
    expect(mutedSwatch({ color: '#ff0000', opacity: 0.15 })).toBe(
      'color-mix(in srgb, #ff0000 15%, transparent)'
    );
  });
});

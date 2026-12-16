import { describe, expect, it } from 'vitest';
import { computeCssColor } from './color';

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

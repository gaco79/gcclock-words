import latin from './assets/fonts/rubik-latin-500-normal.woff2';
import cyrillic from './assets/fonts/rubik-cyrillic-500-normal.woff2';

// Rubik Medium (SIL Open Font License, see src/assets/fonts/OFL.txt), embedded in the bundle.
const FACES = [
  {
    url: latin,
    unicodeRange:
      'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
  },
  {
    url: cyrillic,
    unicodeRange: 'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116',
  },
];

let registered = false;

/**
 * Registers the bundled Rubik font for the whole page (`@font-face` rules inside a shadow root are
 * not reliably honoured, so the font is added to `document.fonts` instead).
 */
export function registerFont(): void {
  if (registered || typeof FontFace === 'undefined' || !document.fonts) return;
  registered = true;
  for (const { url, unicodeRange } of FACES) {
    const face = new FontFace('Rubik', `url(${url}) format('woff2')`, {
      weight: '500',
      style: 'normal',
      unicodeRange,
    });
    face
      .load()
      .then(() => document.fonts.add(face))
      .catch(() => undefined);
  }
}

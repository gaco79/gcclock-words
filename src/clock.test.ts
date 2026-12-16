import { describe, expect, it } from 'vitest';
import { activeWords, isWordActive, roundToFive, getTimeInZone } from './clock';
import { LINE_DEFS } from './lang';

const minuteSteps = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

const spell = (lang: string, hour: number, minute: number): string =>
  activeWords(LINE_DEFS[lang], hour, minute).flat().join(' ');

interface Spec {
  /** Hour names indexed by hour % 12. */
  hours: string[];
  /** The phrase for an hour name and a rounded minute (0 = on the hour). */
  phrase: (hourName: string, min5: number, hour12: number) => string;
  /** The rounded minute from which the next hour is read. */
  shiftFrom: number;
}

const specs: Record<string, Spec> = {
  'en-GB': {
    hours: [
      'twelve',
      'one',
      'two',
      'three',
      'four',
      'five',
      'six',
      'seven',
      'eight',
      'nine',
      'ten',
      'eleven',
    ],
    shiftFrom: 35,
    phrase: (h, m) => {
      const parts: Record<number, string> = {
        5: 'five past',
        10: 'ten past',
        15: 'quarter past',
        20: 'twenty past',
        25: 'twenty five past',
        30: 'half past',
        35: 'twenty five to',
        40: 'twenty to',
        45: 'quarter to',
        50: 'ten to',
        55: 'five to',
      };
      return m === 0 ? `it's ${h} o'clock` : `it's ${parts[m]} ${h}`;
    },
  },
  nl: {
    hours: [
      'twaalf',
      'een',
      'twee',
      'drie',
      'vier',
      'vijf',
      'zes',
      'zeven',
      'acht',
      'negen',
      'tien',
      'elf',
    ],
    shiftFrom: 20,
    phrase: (h, m) => {
      const parts: Record<number, string> = {
        5: 'vijf over',
        10: 'tien over',
        15: 'kwart over',
        20: 'tien voor half',
        25: 'vijf voor half',
        30: 'half',
        35: 'vijf over half',
        40: 'tien over half',
        45: 'kwart voor',
        50: 'tien voor',
        55: 'vijf voor',
      };
      return m === 0 ? `het is ${h} uur` : `het is ${parts[m]} ${h}`;
    },
  },
  de: {
    hours: [
      'zwölf',
      'eins',
      'zwei',
      'drei',
      'vier',
      'fünf',
      'sechs',
      'sieben',
      'acht',
      'neun',
      'zehn',
      'elf',
    ],
    shiftFrom: 25,
    phrase: (h, m, h12) => {
      const parts: Record<number, string> = {
        5: 'fünf nach',
        10: 'zehn nach',
        15: 'viertel nach',
        20: 'zwanzig nach',
        25: 'fünf vor halb',
        30: 'halb',
        35: 'fünf nach halb',
        40: 'zwanzig vor',
        45: 'viertel vor',
        50: 'zehn vor',
        55: 'fünf vor',
      };
      // "ein uhr" on the hour, but "eins" otherwise.
      return m === 0 ? `es ist ${h12 === 1 ? 'ein' : h} uhr` : `es ist ${parts[m]} ${h}`;
    },
  },
  // "douze heures" stands for both noon and midnight: the grid only sees the hour modulo 12.
  fr: {
    hours: [
      'douze',
      'une',
      'deux',
      'trois',
      'quatre',
      'cinq',
      'six',
      'sept',
      'huit',
      'neuf',
      'dix',
      'onze',
    ],
    shiftFrom: 35,
    phrase: (h, m, h12) => {
      const parts: Record<number, string> = {
        0: '',
        5: ' cinq',
        10: ' dix',
        15: ' et quart',
        20: ' vingt',
        25: ' vingt-cinq',
        30: ' et demie',
        35: ' moins vingt-cinq',
        40: ' moins vingt',
        45: ' moins le quart',
        50: ' moins dix',
        55: ' moins cinq',
      };
      // "une heure", but "deux heures".
      return `il est ${h} ${h12 === 1 ? 'heure' : 'heures'}${parts[m]}`;
    },
  },
  it: {
    hours: [
      'dodici',
      "l'una",
      'due',
      'tre',
      'quattro',
      'cinque',
      'sei',
      'sette',
      'otto',
      'nove',
      'dieci',
      'undici',
    ],
    shiftFrom: 35,
    phrase: (h, m, hour12) => {
      const parts: Record<number, string> = {
        5: 'e cinque',
        10: 'e dieci',
        15: 'e un quarto',
        20: 'e venti',
        25: 'e venti cinque',
        30: 'e mezza',
        35: 'meno venti cinque',
        40: 'meno venti',
        45: 'meno un quarto',
        50: 'meno dieci',
        55: 'meno cinque',
      };
      const hour = hour12 === 1 ? `è ${h}` : `sono le ${h}`;
      return m === 0 ? `${hour} in punto` : `${hour} ${parts[m]}`;
    },
  },
  // "son las doce" stands for both noon and midnight: the grid only sees the hour modulo 12.
  es: {
    hours: [
      'doce',
      'una',
      'dos',
      'tres',
      'cuatro',
      'cinco',
      'seis',
      'siete',
      'ocho',
      'nueve',
      'diez',
      'once',
    ],
    shiftFrom: 35,
    phrase: (h, m, hour12) => {
      const parts: Record<number, string> = {
        0: 'en punto',
        5: 'y cinco',
        10: 'y diez',
        15: 'y cuarto',
        20: 'y veinte',
        25: 'y veinticinco',
        30: 'y media',
        35: 'menos veinticinco',
        40: 'menos veinte',
        45: 'menos cuarto',
        50: 'menos diez',
        55: 'menos cinco',
      };
      // "es la una", but "son las dos".
      return `${hour12 === 1 ? 'es la' : 'son las'} ${h} ${parts[m]}`;
    },
  },
};

describe.each(Object.keys(specs))('%s', (lang) => {
  const spec = specs[lang];

  it('spells every minute of the day', () => {
    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute++) {
        const rounded = roundToFive(minute);
        const hourShown = (hour + (rounded >= spec.shiftFrom ? 1 : 0)) % 12;
        const min5 = rounded % 60;
        const expected = spec.phrase(spec.hours[hourShown], min5, hourShown);
        expect(spell(lang, hour, minute), `${hour}:${String(minute).padStart(2, '0')}`).toBe(
          expected
        );
      }
    }
  });

  it('reads 4:58 as five o-clock', () => {
    const text = spell(lang, 4, 58);
    const five = spec.phrase(spec.hours[5], 0, 5);
    expect(text).toBe(five);
  });

  it('reads midnight and noon identically', () => {
    for (const minute of [0, 20, 40, 58]) {
      expect(spell(lang, 0, minute)).toBe(spell(lang, 12, minute));
    }
    expect(spell(lang, 23, 40)).toBe(spell(lang, 11, 40));
  });

  it('moves to the next hour at the threshold', () => {
    const before = spell(lang, 6, spec.shiftFrom - 3); // rounds down to shiftFrom - 5
    const after = spell(lang, 6, spec.shiftFrom - 2); // rounds up to shiftFrom
    expect(before).toContain(spec.hours[6]);
    expect(after).toContain(spec.hours[7]);
  });

  it('rolls 11:5x over to twelve and 23:5x over to midnight', () => {
    expect(spell(lang, 11, 58)).toBe(spec.phrase(spec.hours[0], 0, 0));
    expect(spell(lang, 23, 58)).toBe(spec.phrase(spec.hours[0], 0, 0));
  });
});

describe('ru', () => {
  // The Russian grid reads the literal time ("four hours forty minutes") and does not move to the
  // next hour after half past, so these expectations pin down its current behaviour.
  const hours = [
    'ДВЕ НАДЦАТЬ ЧАСОВ',
    'ОДИН ЧАС',
    'ДВА ЧАС А',
    'ТРИ ЧАС А',
    'ЧЕТЫРЕ ЧАС А',
    'ПЯТЬ ЧАСОВ',
    'ШЕСТЬ ЧАСОВ',
    'СЕМЬ ЧАСОВ',
    'В О СЕМЬ ЧАСОВ',
    'ДЕ В ЯТЬ ЧАСОВ',
    'ДЕС ЯТЬ ЧАСОВ',
    'ОДИН НАДЦАТЬ ЧАСОВ',
  ];
  const minutes: Record<number, string> = {
    0: '',
    5: 'ПЯТЬ МИНУТ',
    10: 'ЬДЕСЯТ МИНУТ',
    15: 'ПЯТ НА ДЦАТЬ Л МИНУТ',
    20: 'ДВА ДЦАТЬ МИНУТ',
    25: 'ДВА ДЦАТЬ ПЯТЬ МИНУТ',
    30: 'ТРИ ДЦАТЬ МИНУТ',
    35: 'ДЦАТЬ ПЯТЬ МИНУТ',
    40: 'СОРОК МИНУТ',
    45: 'СОРОК ПЯТЬ МИНУТ',
    50: 'ПЯТ ЬДЕСЯТ МИНУТ',
    55: 'ПЯТ ЬДЕСЯТ ПЯТЬ МИНУТ',
  };

  it('spells every minute of the day as hours then minutes', () => {
    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute++) {
        // 58 rounds to 60, which reads as the same hour with no minutes.
        const rounded = roundToFive(minute) % 60;
        const expected = ['СЕИЧАС', hours[hour % 12], minutes[rounded]].filter(Boolean).join(' ');
        expect(spell('ru', hour, minute), `${hour}:${String(minute).padStart(2, '0')}`).toBe(
          expected
        );
      }
    }
  });

  it('does not use next_h_from_minute', () => {
    const lines = LINE_DEFS.ru.lines;
    for (const line of lines) {
      for (const condition of Object.values(line)) {
        expect(condition.next_h_from_minute).toBeUndefined();
      }
    }
    expect(spell('ru', 4, 40)).toBe('СЕИЧАС ЧЕТЫРЕ ЧАС А СОРОК МИНУТ');
  });
});

describe('grid definitions', () => {
  describe.each(Object.keys(LINE_DEFS))('%s', (lang) => {
    const { lines } = LINE_DEFS[lang];

    it('has no empty lines or words', () => {
      expect(lines.length).toBeGreaterThan(0);
      for (const line of lines) {
        const words = Object.keys(line);
        expect(words.length).toBeGreaterThan(0);
        for (const word of words) expect(word.trim()).not.toBe('');
      }
    });

    it('only uses valid hour and minute conditions', () => {
      for (const condition of lines.flatMap((line) => Object.values(line))) {
        for (const h of condition.h ?? []) {
          expect(Number.isInteger(h) && h >= 0 && h <= 11).toBe(true);
        }
        for (const m of condition.m ?? []) {
          expect(Number.isInteger(m) && m >= 0 && m <= 55 && m % 5 === 0).toBe(true);
        }
        if (condition.next_h_from_minute !== undefined) {
          expect(condition.next_h_from_minute).toBeGreaterThan(0);
          expect(condition.next_h_from_minute).toBeLessThanOrEqual(60);
          expect(condition.h).toBeDefined();
        }
      }
    });

    it('lights at least the lead-in word at every time', () => {
      for (let hour = 0; hour < 24; hour += 5) {
        for (const minute of minuteSteps) {
          expect(activeWords(LINE_DEFS[lang], hour, minute).flat().length).toBeGreaterThan(0);
        }
      }
    });
  });
});

describe('isWordActive', () => {
  it('always lights a word with no conditions', () => {
    expect(isWordActive({}, 3, 17)).toBe(true);
  });

  it('applies the hour shift on the rounded minute', () => {
    const word = { h: [5], next_h_from_minute: 31 };
    expect(isWordActive(word, 4, 28)).toBe(false); // rounds to 30, still below 31
    expect(isWordActive(word, 4, 33)).toBe(true); // rounds to 35
  });
});

describe('roundToFive', () => {
  it('rounds to the nearest five', () => {
    expect(roundToFive(0)).toBe(0);
    expect(roundToFive(2)).toBe(0);
    expect(roundToFive(3)).toBe(5);
    expect(roundToFive(58)).toBe(60);
  });
});

describe('getTimeInZone', () => {
  const date = new Date('2026-07-01T23:30:00Z');

  it('converts to the requested zone', () => {
    expect(getTimeInZone(date, 'Europe/London')).toEqual([0, 30]);
    expect(getTimeInZone(date, 'America/New_York')).toEqual([19, 30]);
    expect(getTimeInZone(date, 'Asia/Kolkata')).toEqual([5, 0]);
  });

  it('falls back to local time for an empty or invalid zone', () => {
    const local: [number, number] = [date.getHours(), date.getMinutes()];
    expect(getTimeInZone(date)).toEqual(local);
    expect(getTimeInZone(date, 'Not/AZone')).toEqual(local);
  });
});

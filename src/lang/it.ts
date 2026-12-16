import { ClockDefinition } from '../types/ClockDefinition';

// Reads hour first, then the minutes: "sono le tre e un quarto", "sono le quattro meno dieci".
// One o'clock takes the singular: "è l'una".
export const clockDefinition: ClockDefinition = {
  styles: `
    .gcclock-words .line {
      --base-font-size: 9cqw;
    }
  `,
  lines: [
    {
      'sono le': { h: [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], next_h_from_minute: 31 },
      è: { h: [1], next_h_from_minute: 31 },
      "l'una": { h: [1], next_h_from_minute: 31 },
    },
    {
      due: { h: [2], next_h_from_minute: 31 },
      tre: { h: [3], next_h_from_minute: 31 },
      quattro: { h: [4], next_h_from_minute: 31 },
    },
    {
      cinque: { h: [5], next_h_from_minute: 31 },
      sei: { h: [6], next_h_from_minute: 31 },
      sette: { h: [7], next_h_from_minute: 31 },
    },
    {
      otto: { h: [8], next_h_from_minute: 31 },
      nove: { h: [9], next_h_from_minute: 31 },
      dieci: { h: [10], next_h_from_minute: 31 },
    },
    {
      undici: { h: [11], next_h_from_minute: 31 },
      dodici: { h: [0], next_h_from_minute: 31 },
      e: { m: [5, 10, 15, 20, 25, 30] },
    },
    {
      meno: { m: [35, 40, 45, 50, 55] },
      'un quarto': { m: [15, 45] },
    },
    {
      dieci: { m: [10, 50] },
      venti: { m: [20, 25, 35, 40] },
      cinque: { m: [5, 25, 35, 55] },
    },
    {
      mezza: { m: [30] },
      'in punto': { m: [0] },
    },
  ],
};

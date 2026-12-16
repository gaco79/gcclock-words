import { ClockDefinition } from '../types/ClockDefinition';

// Reads hour first, then the minutes: "son las tres y cuarto", "son las cuatro menos diez",
// "son las cinco en punto". One o'clock takes the singular: "es la una". From twenty-five to on,
// the next hour is read with "menos". Noon and midnight both read "son las doce": the grid only
// sees the hour modulo 12.
const nextHour = 31;
const notOne = [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

export const clockDefinition: ClockDefinition = {
  styles: `
    .gcclock-words .line {
      --base-font-size: 9cqw;
    }
  `,
  lines: [
    {
      'es la': { h: [1], next_h_from_minute: nextHour },
      'son las': { h: notOne, next_h_from_minute: nextHour },
    },
    {
      una: { h: [1], next_h_from_minute: nextHour },
      dos: { h: [2], next_h_from_minute: nextHour },
      tres: { h: [3], next_h_from_minute: nextHour },
    },
    {
      cuatro: { h: [4], next_h_from_minute: nextHour },
      cinco: { h: [5], next_h_from_minute: nextHour },
      seis: { h: [6], next_h_from_minute: nextHour },
    },
    {
      siete: { h: [7], next_h_from_minute: nextHour },
      ocho: { h: [8], next_h_from_minute: nextHour },
      nueve: { h: [9], next_h_from_minute: nextHour },
    },
    {
      diez: { h: [10], next_h_from_minute: nextHour },
      once: { h: [11], next_h_from_minute: nextHour },
      doce: { h: [0], next_h_from_minute: nextHour },
    },
    {
      y: { m: [5, 10, 15, 20, 25, 30] },
      menos: { m: [35, 40, 45, 50, 55] },
      'en punto': { m: [0] },
    },
    {
      cinco: { m: [5, 55] },
      diez: { m: [10, 50] },
      cuarto: { m: [15, 45] },
    },
    {
      veinte: { m: [20, 40] },
      media: { m: [30] },
    },
    {
      veinticinco: { m: [25, 35] },
    },
  ],
};

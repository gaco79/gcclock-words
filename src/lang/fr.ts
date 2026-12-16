import { ClockDefinition } from '../types/ClockDefinition';

// Reads "il est <heure> heure(s) <minutes>", e.g. "il est trois heures vingt-cinq",
// "il est une heure et quart", "il est quatre heures moins le quart". The hour words come before
// "heure(s)", and the minute words after it, so the lit words read in grid order. From the half
// hour on, the next hour is read with "moins". Noon and midnight read "douze heures": the grid only
// sees the hour modulo 12, so it can't tell "midi" from "minuit".
const nextHour = 31;
const notOne = [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

export const clockDefinition: ClockDefinition = {
  styles: `
    .gcclock-words .line {
      --base-font-size: 10cqw;
    }
    .gcclock-words .line .word {
      white-space: nowrap;
    }
  `,
  lines: [
    {
      'il est': {},
      une: { h: [1], next_h_from_minute: nextHour },
      six: { h: [6], next_h_from_minute: nextHour },
      dix: { h: [10], next_h_from_minute: nextHour },
    },
    {
      quatre: { h: [4], next_h_from_minute: nextHour },
      cinq: { h: [5], next_h_from_minute: nextHour },
      sept: { h: [7], next_h_from_minute: nextHour },
    },
    {
      trois: { h: [3], next_h_from_minute: nextHour },
      deux: { h: [2], next_h_from_minute: nextHour },
      huit: { h: [8], next_h_from_minute: nextHour },
    },
    {
      neuf: { h: [9], next_h_from_minute: nextHour },
      onze: { h: [11], next_h_from_minute: nextHour },
      douze: { h: [0], next_h_from_minute: nextHour },
    },
    {
      heure: { h: [1], next_h_from_minute: nextHour },
      heures: { h: notOne, next_h_from_minute: nextHour },
      et: { m: [15, 30] },
    },
    {
      moins: { m: [35, 40, 45, 50, 55] },
      le: { m: [45] },
      dix: { m: [10, 50] },
      cinq: { m: [5, 55] },
    },
    {
      quart: { m: [15, 45] },
      vingt: { m: [20, 40] },
    },
    {
      'vingt-cinq': { m: [25, 35] },
      demie: { m: [30] },
    },
  ],
};

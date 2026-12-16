import { ClockDefinition } from './types/ClockDefinition';

export interface WordCondition {
  h?: number[];
  m?: number[];
  next_h_from_minute?: number;
}

export const roundToFive = (minute: number): number => 5 * Math.round(minute / 5);

/**
 * Whether a word lights up at the given time. `hour` is 0-23, `minute` is 0-59; the minute is
 * rounded to the nearest 5, and the hour moves on once that rounded minute reaches
 * `next_h_from_minute`.
 */
export function isWordActive(condition: WordCondition, hour: number, minute: number): boolean {
  const min5 = roundToFive(minute);
  return (
    isHour(condition.h, condition.next_h_from_minute, hour, min5) && isMinute(condition.m, min5)
  );
}

function isHour(
  hours: number[] | undefined,
  shift: number | undefined,
  hour: number,
  min5: number
) {
  if (hours === undefined) return true;

  const shouldShift = shift !== undefined && min5 >= shift;
  const adjustedHour = (hour + (shouldShift ? 1 : 0)) % 12;

  return hours.includes(adjustedHour);
}

function isMinute(minutes: number[] | undefined, min5: number): boolean {
  if (minutes === undefined) return true;
  return minutes.includes(min5 % 60);
}

/** The words lit at the given time, for each line of the grid (in grid order). */
export function activeWords(definition: ClockDefinition, hour: number, minute: number): string[][] {
  return definition.lines.map((line) =>
    Object.entries(line)
      .filter(([, condition]) => isWordActive(condition, hour, minute))
      .map(([word]) => word)
  );
}

/**
 * Hour (0-23) and minute of `date` in an IANA time zone, e.g. `Europe/London`. An empty or
 * unknown zone falls back to the browser's local time.
 */
export function getTimeInZone(date: Date, timeZone?: string): [number, number] {
  if (timeZone) {
    try {
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone,
        hourCycle: 'h23',
        hour: 'numeric',
        minute: 'numeric',
      }).formatToParts(date);
      const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
      const hour = get('hour');
      const minute = get('minute');
      if (!Number.isNaN(hour) && !Number.isNaN(minute)) return [hour % 24, minute];
    } catch {
      // Invalid time zone name: use local time.
    }
  }
  return [date.getHours(), date.getMinutes()];
}

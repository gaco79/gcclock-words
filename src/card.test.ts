// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GcClockWords } from './gcclock-words';
import './gcclock-words';

type Internals = {
  requestUpdate: () => void;
  _onClick: () => void;
  _onPointerDown: () => void;
};

function makeCard(config: Record<string, unknown> = {}): GcClockWords {
  const card = document.createElement('gcclock-words') as GcClockWords;
  // Keep the tests about the card's logic, not Lit's rendering.
  vi.spyOn(card as unknown as Internals, 'requestUpdate').mockImplementation(() => undefined);
  card.setConfig({
    language: 'en-GB',
    hour: 4,
    minute: 0,
    ...config,
  } as never);
  return card;
}

/** Explicit `requestUpdate()` calls; the `config` state setter also calls it, with arguments. */
const explicitUpdates = (card: GcClockWords): number =>
  (card as unknown as { requestUpdate: ReturnType<typeof vi.fn> }).requestUpdate.mock.calls.filter(
    (args) => args.length === 0
  ).length;

describe('actions', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  function listen(card: GcClockWords) {
    const events: unknown[] = [];
    card.addEventListener('hass-action', (e) => events.push((e as CustomEvent).detail));
    return events;
  }

  it('fires tap immediately when there is no double tap action', () => {
    const actions = { tap_action: { action: 'more-info' } };
    const card = makeCard({ actions });
    const events = listen(card);
    (card as unknown as Internals)._onClick();
    expect(events).toEqual([{ config: actions, action: 'tap' }]);
  });

  it('fires nothing when no action is configured', () => {
    const card = makeCard({ actions: { tap_action: { action: 'none' } } });
    const events = listen(card);
    (card as unknown as Internals)._onClick();
    vi.advanceTimersByTime(1000);
    expect(events).toEqual([]);
  });

  it('waits for a possible second tap, then fires tap', () => {
    const actions = {
      tap_action: { action: 'more-info' },
      double_tap_action: { action: 'toggle' },
    };
    const card = makeCard({ actions });
    const events = listen(card);
    (card as unknown as Internals)._onClick();
    expect(events).toEqual([]);
    vi.advanceTimersByTime(300);
    expect(events).toEqual([{ config: actions, action: 'tap' }]);
  });

  it('fires double_tap (and not tap) for two quick clicks', () => {
    const actions = {
      tap_action: { action: 'more-info' },
      double_tap_action: { action: 'toggle' },
    };
    const card = makeCard({ actions });
    const events = listen(card);
    (card as unknown as Internals)._onClick();
    (card as unknown as Internals)._onClick();
    vi.advanceTimersByTime(1000);
    expect(events).toEqual([{ config: actions, action: 'double_tap' }]);
  });

  it('fires hold after a long press and swallows the click that follows', () => {
    const actions = {
      tap_action: { action: 'more-info' },
      hold_action: { action: 'toggle' },
    };
    const card = makeCard({ actions });
    const events = listen(card);
    (card as unknown as Internals)._onPointerDown();
    vi.advanceTimersByTime(600);
    (card as unknown as Internals)._onClick();
    expect(events).toEqual([{ config: actions, action: 'hold' }]);
  });

  it('does not fire hold when released early (disconnect clears timers)', () => {
    const card = makeCard({ actions: { hold_action: { action: 'toggle' } } });
    const events = listen(card);
    (card as unknown as Internals)._onPointerDown();
    card.disconnectedCallback();
    vi.advanceTimersByTime(1000);
    expect(events).toEqual([]);
  });
});

describe('re-rendering', () => {
  it('only re-renders when the hour or the minute rounded to five changes', () => {
    const card = makeCard({ hour: 4, minute: 0 });
    const spy = (card as unknown as { requestUpdate: ReturnType<typeof vi.fn> }).requestUpdate;
    spy.mockClear();

    card.setConfig({ language: 'en-GB', hour: 4, minute: 1 } as never); // still 0
    card.setConfig({ language: 'en-GB', hour: 4, minute: 2 } as never); // still 0
    expect(explicitUpdates(card)).toBe(0);

    card.setConfig({ language: 'en-GB', hour: 4, minute: 3 } as never); // 5
    expect(explicitUpdates(card)).toBe(1);

    card.setConfig({ language: 'en-GB', hour: 5, minute: 3 } as never); // hour changed
    expect(explicitUpdates(card)).toBe(2);
  });

  it('re-renders when the Home Assistant language changes and none is configured', () => {
    const card = makeCard({ language: undefined });
    const spy = (card as unknown as { requestUpdate: ReturnType<typeof vi.fn> }).requestUpdate;
    spy.mockClear();
    card.hass = { language: 'nl' } as never;
    card.hass = { language: 'nl' } as never;
    expect(explicitUpdates(card)).toBe(1);
    card.hass = { language: 'de' } as never;
    expect(explicitUpdates(card)).toBe(2);
  });

  it('ignores hass updates that do not change the language', () => {
    const card = makeCard();
    const spy = (card as unknown as { requestUpdate: ReturnType<typeof vi.fn> }).requestUpdate;
    spy.mockClear();
    card.hass = { language: 'nl' } as never;
    expect(explicitUpdates(card)).toBe(0);
  });
});

describe('time zone', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-07-01T23:30:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  const time = (card: GcClockWords) => (card as unknown as { currentTime: number[] }).currentTime;

  it('uses the configured IANA time zone', () => {
    const card = makeCard({ hour: undefined, minute: undefined, time_zone: 'Asia/Kolkata' });
    expect(time(card)).toEqual([5, 0]);
  });

  it('uses the Home Assistant server time zone for "server"', () => {
    const card = makeCard({ hour: undefined, minute: undefined, time_zone: 'server' });
    card.hass = { config: { time_zone: 'America/New_York' } } as never;
    (card as unknown as { updateData: () => void }).updateData();
    expect(time(card)).toEqual([19, 30]);
  });
});

describe('server time zone', () => {
  it('updates the time when hass arrives after the config', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-07-01T23:30:00Z'));
    const card = makeCard({ hour: undefined, minute: undefined, time_zone: 'server' });
    card.hass = { config: { time_zone: 'Asia/Kolkata' } } as never;
    expect((card as unknown as { currentTime: number[] }).currentTime).toEqual([5, 0]);
    vi.useRealTimers();
  });
});

describe('card colours', () => {
  const style = (config: Record<string, unknown>): string =>
    (makeCard(config) as unknown as { _cardStyle: string })._cardStyle;

  it('fades the theme text colour by the old brightness when no muted colour is set', () => {
    expect(style({ muted_text_brightness: 0.3 })).toContain('--gcclock-muted-opacity: 0.3;');
    expect(style({})).toContain('--gcclock-muted-color: var(--primary-text-color);');
  });

  it('uses a muted colour when one is set, without color-mix()', () => {
    const css = style({ muted_text_color: 'tinted', highlight_text_color: 'red' });
    expect(css).toContain('--gcclock-muted-color: var(--red-color);');
    expect(css).toContain('--gcclock-muted-opacity: 0.15;');
    expect(css).not.toContain('color-mix');
    expect(style({ muted_text_color: '#333333' })).toContain('--gcclock-muted-opacity: 1;');
  });
});

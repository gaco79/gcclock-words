# Code review findings

Review of `src/` (card, editor, colour selector, language grids, build config). Found by reading the source; items 1-5 were then fixed on branch `fix/card-actions-and-rerenders` (marked **Fixed**).

## Bugs

1. **Hold action never fired** (`src/gcclock-words.ts`). `_startHoldTimer` checked `this.config.hold_action` instead of `this.config.actions.hold_action`, and left a stray `console.log('hold')`. A long press also ended in a `click`, which would have triggered the tap action too. **Fixed:** hold is detected via pointer events, only armed when a hold action is configured, and suppresses the click that follows a long press.
2. **Event listeners were never removed.** `removeEventListener(..., this._onClick.bind(this))` made a new function each time, so nothing was removed. Listeners were only added in `firstUpdated`, so a disconnect/reconnect (e.g. dashboard edit mode) was unreliable. **Fixed:** handlers are bound in the template (`@click`, `@pointerdown`, ...); `firstUpdated` and the manual add/remove code are gone; timers are cleared on disconnect.
3. **Crash on click without actions.** `DEFAULT_CONFIG` has no `actions`, so `this.config.actions.double_tap_action` threw. **Fixed:** `actions` is optional in `GcclockWordsCardConfig` and read through a safe `_actions` getter.
4. **Re-rendered on every Home Assistant state change.** `currentTime` was `@state()` and reassigned a new array on every `updateData()`, `_hass` was a reactive `@property`, and `set hass` called `updateData()`. So the "only if the minute changed" guard did nothing. **Fixed:** `_hass` and `currentTime` are plain fields, `set hass` only stores the value, and `updateData()` re-renders only when the hour or the minute rounded to 5 changes (the old check missed an hour change at the same minute). It also no longer throws if called before `setConfig`.
5. **Hand-rolled action handling** supported only `perform-action`, `url` and `navigate`, so `more-info`, `toggle`, confirmations etc. were ignored. **Fixed:** the card now fires Home Assistant's standard `hass-action` event (checked against the frontend bundle in the dev container, HA 2026.12.2), so every action type works. A single tap is no longer delayed when no double-tap action is configured. The unused `key=` attribute on lines was removed, and `NodeJS.Timeout` was replaced with `ReturnType<typeof setTimeout>`.

## Medium (**Fixed** on `fix/language-style-and-editor`; item 9 is opt-out rather than bundled)

6. **Language styles pile up.** `updateLanguageStyles` pushes a new `CSSStyleSheet` on every `setConfig` and never removes old ones. On the first `setConfig` the `shadowRoot` often does not exist yet, so e.g. Russian styles can be skipped. Render the per-language CSS in a `<style>` tag in the template instead. The `data-lang` attribute is unused.
7. **Language detection.** Uses `document.documentElement.lang` rather than `hass.language`; an empty string slips past `??`; only exact keys match, so `nl-BE` or `de-AT` show the "not supported" page. Fall back to the base language (`nl`).
8. **Possible crash during setup.** `connectedCallback` could call `updateData()` before `config` exists. (Now guarded as part of item 4.)
9. **Google Fonts loaded from a CDN at module load.** Breaks offline installs, contacts Google on every dashboard load, and falls back to `serif`. Bundle the font or make it optional, with a `sans-serif` fallback.
10. **Inline style strings per word.** Prefer CSS custom properties on the host and a `.word.active` class.
11. **Editor cleanup.** `ScopedRegistryHost` is used with no element definitions (dependency does nothing); `SCHEMA` has placeholders (`title: 'expandable'`, `iconPath: 'test'`); the `_highlight_text_color`-style getters are unused; `_computeLabel` falls back to "No Label Text Defined"; no `language` field in the editor.

## Types and tooling (**Fixed** on `chore/tooling-cleanup`)

12. `tsconfig.json` has `strict: true` but `noImplicitAny: false`; `loadCSS(url)` and the editor's `_computeLabel(schema)` are untyped.
13. `@types/node` may not be needed once `NodeJS.Timeout` is gone.
14. `src/color_hex.ts`: selector type misnamed `ColorRGBSelector`; cast to `HTMLTextAreaElement`; the two render branches duplicate markup.
15. `src/style.ts`: empty `@container` block; `line-height` set twice.
16. Missing `getStubConfig()` (card picker preview) and `getGridOptions()` (sections view); `getCardSize()` is a fixed 7; `inlineDynamicImports` in `rollup.config.js` is not needed.
17. The 20 s timer can lag the displayed minute by up to 20 s; scheduling to the next minute boundary would be tidier.

## Biggest gap: no tests

The clock logic is pure and easy to test: iterate all 1,440 minutes per language and assert the lit words spell the right phrase. The Russian grid does not use `next_h_from_minute` at all; check it for times past :30 (e.g. 4:40) to see whether that is intended.

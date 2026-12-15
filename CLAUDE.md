# gcclock-words

Custom Home Assistant Lovelace card that shows the time in words (HACS plugin). TypeScript + Lit, bundled with Rollup into a single file, `dist/gcclock-words.js`.

## Layout

- `src/gcclock-words.ts` – the card (`gcclock-words`); registers itself in `window.customCards`
- `src/editor.ts` – visual config editor, built on `ha-form` with a schema
- `src/color_hex.ts` – custom `ha-selector-color_hex` selector (hex string instead of RGB array)
- `src/lang/*.ts`, `src/lang.ts` – per-language word grids
- `src/const.ts` – `DEFAULT_CONFIG`; `src/types/` – config types
- `dist/` – build output, mounted into the dev Home Assistant container

## Commands

Use **pnpm** locally.

- `pnpm run build` – `check` (ESLint + Prettier) then Rollup
- `pnpm run check` – lint and format check only
- `pnpm run format` – ESLint `--fix` and Prettier `--write`
- `pnpm start` – Rollup watch build to `dist/` (uses `rollup.config.dev.js`)

CI (`.github/workflows/ci.yml`) and the release workflow use `npm install`, not pnpm, so they ignore `pnpm-lock.yaml`.

## Dev environment

`docker compose up` runs Home Assistant (`:stable`) on http://localhost:8123 with `./config` as `/config`, `./configuration.yaml` overlaid, and `./dist` mounted at `/config/www/gcclock-words`. `configuration.yaml` loads the card via `frontend: extra_module_url: /local/gcclock-words/gcclock-words.js`.

- Changes to `extra_module_url` need an HA restart.
- `/local/` files are cached for ~31 days: hard-reload (Ctrl+Shift+R) after a rebuild, and unregister the service worker if the card still looks stale.
- HA `stable` moves fast and its frontend internals change. Example: HA 2026.12 removed `ha-textfield` in favour of `ha-input` (`.hint` instead of `.helper`), which silently blanked the colour field. If an editor field renders blank, check which element the HA frontend uses now. `config/.HA_VERSION` shows the running version.

## Pinned versions and gotchas

- **Keep `typescript` on 5.x.** TypeScript 7 breaks `@rollup/plugin-typescript` (`reading 'ES2015'`) and removes `moduleResolution: node10`. Don't use `pnpm update --latest` on it blindly.
- `eslint` must stay a direct devDependency; pnpm doesn't hoist it.
- npm scripts use double-quoted globs (`\"src/**/*.ts\"`) so they work in Windows `cmd`.
- Lint `src` only. Never lint `dist/`: the minified bundle gives ~150 bogus errors (`eslint.config.js` ignores it). Run `eslint "src/**/*.ts"`, not `eslint . --fix`.
- Prettier uses `endOfLine: auto` because Windows checkouts have CRLF.
- Dev setup is Windows + Git Bash. Use `MSYS_NO_PATHCONV=1` for `docker exec` commands with container paths.

## Release

`pnpm release [version]` runs `check` then `scripts/release.mjs`: with no version, git-cliff picks the next one from conventional commits (`git cliff --bumped-version`). It bumps `package.json`, regenerates `CHANGELOG.md`, commits `chore: release <version>`, creates an annotated tag (no `v` prefix) whose message holds that release's notes, and pushes with `--follow-tags`. `--dry-run` previews the notes; `--no-push` stops before pushing. Needs a clean tree and `git-cliff` on PATH.

Pushing a `*.*.*` tag triggers `.github/workflows/cd.yml`, which builds and creates a draft GitHub release with `dist/gcclock-words.js` attached and the git-cliff notes as the body (marked pre-release only for tags containing `-`). Publish the draft by hand.

`cliff.toml` sets the changelog format; `tag_pattern` only matches stable `X.Y.Z` tags, so betas fold into the next stable entry. Commits are grouped by conventional type (`feat`, `fix`, `chore(deps...)`, ...), anything else lands in "Other", and merge commits are skipped, so use descriptive conventional-style messages (`fix(editor): ...`). `pnpm changelog` regenerates `CHANGELOG.md` without releasing.

## Conventions

- Format with Prettier (`.prettierrc`: single quotes, 100 cols, 2-space indent, es5 trailing commas).
- Verify changes with `pnpm run build`, then check the card and its editor in the dev HA instance.

## Commit messages

Commits feed the changelog and release notes via git-cliff, so use `type(scope): description` (lowercase, imperative, no trailing full stop). The first line becomes the changelog entry; `cliff.toml` `commit_parsers` maps types to sections:

| Type | Section |
| --- | --- |
| `feat` (or `add`) | Features |
| `fix` | Bug Fixes |
| `doc` / `docs` | Documentation |
| `perf` | Performance |
| `refactor` | Refactor |
| `style` | Styling |
| `test` | Testing |
| `chore(deps...)` | Dependencies |
| `chore`, `ci`, `build` | Miscellaneous |
| anything else | Other (avoid) |

Use a scope where it helps (`fix(editor): ...`, `fix(lang/de): ...`). A `feat` bumps the minor version and a breaking change (`feat!:` or a `BREAKING CHANGE:` footer) bumps the major when git-cliff computes the next version; until 1.0.0, keep breaking changes to minor bumps. Merge commits and `chore: release` commits are skipped. Don't hand-edit `CHANGELOG.md`; it is regenerated on release.

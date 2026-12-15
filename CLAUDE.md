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
- `pnpm test` – Vitest unit tests (`src/**/*.test.ts`: clock logic for every language, `resolveLanguage`, card actions); `pnpm test:watch` to watch
- `pnpm run format` – ESLint `--fix` and Prettier `--write`
- `pnpm start` – Rollup watch build to `dist/` (uses `rollup.config.dev.js`)

CI (`ci.yml`) and the release workflow (`cd.yml`) install with pnpm and `--frozen-lockfile`, so commit `pnpm-lock.yaml` with any dependency change.

## Dev environment

`docker compose up` runs Home Assistant (`:stable`) on http://localhost:8123 with `./config` as `/config`, `./configuration.yaml` overlaid, and `./dist` mounted at `/config/www/gcclock-words`. `configuration.yaml` loads the card via `frontend: extra_module_url: /local/gcclock-words/gcclock-words.js`.

- Changes to `extra_module_url` need an HA restart.
- `/local/` files are cached for ~31 days: hard-reload (Ctrl+Shift+R) after a rebuild, and unregister the service worker if the card still looks stale.
- HA `stable` moves fast and its frontend internals change. Example: HA 2026.12 removed `ha-textfield` in favour of `ha-input` (`.hint` instead of `.helper`), which silently blanked the colour field. If an editor field renders blank, check which element the HA frontend uses now. `config/.HA_VERSION` shows the running version.

## Pinned versions and gotchas

- **Keep `typescript` on 5.x.** TypeScript 7 breaks `@rollup/plugin-typescript` (`reading 'ES2015'`). Don't use `pnpm update --latest` on it blindly.
- `eslint` must stay a direct devDependency; pnpm doesn't hoist it.
- npm scripts use double-quoted globs (`\"src/**/*.ts\"`) so they work in Windows `cmd`.
- Lint `src` only. Never lint `dist/`: the minified bundle gives ~150 bogus errors (`eslint.config.js` ignores it). Run `eslint "src/**/*.ts"`, not `eslint . --fix`.
- Prettier uses `endOfLine: auto` because Windows checkouts have CRLF.
- Dev setup is Windows + Git Bash. Use `MSYS_NO_PATHCONV=1` for `docker exec` commands with container paths.

## Git and PRs

- Never commit to `main`. Every change starts on a new branch off the latest `main`: `feat/*`, `fix/*` or `chore/*`.
- Commit in small logical steps, using the message format in "Commit messages" below.
- Open a PR for each branch with `gh pr create`, scoped to one change. The body must contain `Closes #<issue>` when the work resolves a tracked issue.
- Keep `README.md` accurate before merge. If code and docs disagree and it isn't clear which is right, ask the user.

## Merging and releasing

Ask for confirmation before merging. After the user gives the go-ahead, in this order:

1. Run `/code-review`. Fix what it finds.
2. Run `pnpm test` and `pnpm run build` (lint, format check and bundle). Check the card and editor in the dev HA instance if the change touches them.
3. Run `pnpm release` on the PR's branch (never on `main`; no separate release branch or PR). It picks the version from the Conventional Commits since the last stable tag (`git cliff --bumped-version`; pass a version to override), bumps `package.json`, regenerates `CHANGELOG.md`, commits `chore: release <version>`, and creates an annotated tag (no `v` prefix) whose message holds that release's notes. Skip this step for a PR with no user-facing change (docs/chore only) if git-cliff reports no bump. Use `--dry-run` to preview the notes.
4. Push with `git push --follow-tags`. `pnpm release` already does this unless you pass `--no-push`. The tag triggers `.github/workflows/cd.yml`, which builds and creates a **draft** GitHub release with `dist/gcclock-words.js` and the git-cliff notes (marked pre-release only for tags containing `-`).
5. Merge with a merge commit, never squash or rebase, which would orphan the tag.
6. Delete the local and remote branches.
7. Publish the draft release on GitHub by hand. HACS serves published releases, so never publish one without the user's go-ahead.

Needs a clean tree and `git-cliff` on PATH. Never push a tag you don't mean to release; to test the workflow use a throwaway tag below every real version (e.g. `0.0.0-test`), then delete the draft release and tag (`gh release delete <tag> --cleanup-tag --yes`).

`cliff.toml` sets the changelog format; `tag_pattern` only matches stable `X.Y.Z` tags, so betas fold into the next stable entry. `pnpm changelog` regenerates `CHANGELOG.md` without releasing.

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

Use a scope where it helps (`fix(editor): ...`, `fix(lang/de): ...`). A `feat` bumps the minor version and a breaking change (`feat!:` or a `BREAKING CHANGE:` footer) bumps the major when git-cliff computes the next version; until 1.0.0, keep breaking changes to minor bumps. Merge commits and `chore: release` commits are skipped. Commits without a recognised type are skipped or land in "Other". Don't hand-edit `CHANGELOG.md`; it is regenerated on release.

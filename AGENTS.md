# AGENTS.md

This repository is a standalone Node/TypeScript ESM CLI package. It generates new Next.js, Astro, and Vite apps with shadcn, quality tooling, docs, hooks, and optional tests.

## Quality Gate

Run this before claiming implementation complete:

```bash
cmd /c npm run check
```

`npm run check` performs typechecking, test execution, and build. If it cannot run, report the exact command and error.

CI mirrors this: `.github/workflows/ci.yml` runs the required `check` job (`npm run check`) on Ubuntu, the unit suite (`npm test`) on Windows and macOS, and the quick E2E tier (dry-run scenarios) on Ubuntu and Windows for every push/PR. `.github/workflows/e2e.yml` runs the full scenario matrix (one parallel job per real scenario, generated from `scripts/cli-e2e.mjs --list` — never hardcode scenario names in workflows) nightly against upstream `@latest` tools, on manual dispatch, and on every PR whose diff touches `src/`, `scripts/`, `package.json`, `package-lock.json`, or the workflow itself. `.github/workflows/e2e-retry.yml` re-runs the failed jobs of an E2E nightly or pull request run once, because most failures are runner shortages or registry incidents. A pull request run of `E2E` or `CI` in which no failed job ever got a runner is re-run up to twice. A `CI` job that ran and failed is never retried: a unit test that passes on a second try is a flaky test to fix. A nightly whose retry also fails (or cannot start) opens one GitHub issue per outage; later failures comment on it, and the first green nightly closes it. The issue lists the failed jobs and says which ones never got a runner. The decisions live in `scripts/e2e-run-rules.mjs`.

That relevance check is the `changes` job, not a `paths:` trigger filter: the workflow must report on every PR so its summary check can be required. Scenario jobs are named dynamically by the matrix and therefore cannot be required by name — the fixed-name **`e2e-ok`** job stands in for all of them. It passes only when each dependency result is `success` or legitimately `skipped`; any other result (`failure`, `cancelled`, `abandoned`, or an unknown future result) fails closed, so an unexpected result can never pass as green.

The matrix comes from `scripts/cli-e2e.mjs --list-matrix`, which emits real scenarios already expanded to one entry per runner; `--list` stays the flat human view. Runner selection is scenario metadata (`execution.os` in `scripts/e2e/scenarios.mjs`), never workflow knowledge — the scenario job reads `runs-on` from the matrix and pins no runner family of its own. Every real scenario runs on Ubuntu; `npm-default-unit` and `astro-npm-ssg-unit` also run on Windows and macOS, because most of the harness's platform-specific machinery (executable resolution, `.cmd` shims, junctions) is unreachable from dry-run scenarios. Both cross-platform representatives use npm on purpose: the pnpm toolchain forwarder is the least-proven part of the harness and earns multi-OS coverage as its own step.

The pnpm version is scenario metadata too (`execution.pnpm`). Most pnpm scenarios run pnpm 10; `pnpm-b2-e2e` and `astro-pnpm-ssr-cloudflare` run the version in `toolchain.pnpm`, because pnpm 11 changed behavior the scaffold depends on (undecided build scripts are fatal, `create-next-app` writes its own `allowBuilds`, new releases wait 24 hours). Renovate holds npm pins for a day for the same reason: a younger pin cannot be installed there.

On Windows, the harness keeps pnpm's per-run cacheDir under a short root (`RUNNER_TEMP`, or the OS temp dir locally) because `pnpm dlx` nests packages deep under `dlx/<hash>/...`. Past MAX_PATH (260), Node's ESM loader cannot read a package's `package.json` and falls back to syntax detection; that made @shadcn/registry 0.1.0/0.1.1's empty chunk crash the Windows pnpm scenario with `ERR_REQUIRE_CYCLE_MODULE` ([shadcn-ui/ui#12147](https://github.com/shadcn-ui/ui/issues/12147)). Do not move this cache back under the work dir.

`npm run test:pack` (`scripts/pack-smoke.mjs`) is the only test that exercises the artifact users install rather than the local `dist/` bundle: it packs the package, installs the tarball into a throwaway project, and drives the installed CLI. It runs on ubuntu and windows in CI because the executable shim npm links is platform-specific. Run it after touching `files`, `bin`, `prepack`, or the tsup output layout — `src/cli.ts` resolves `../package.json` from the bundle, so `dist/index.js` must stay exactly one directory below the package root.

Required checks on `main`: `check`, `unit (windows-latest)`, `unit (macos-latest)`, `changeset-guard`, `pack-smoke (ubuntu-latest)`, `pack-smoke (windows-latest)`, `e2e-quick (ubuntu-latest)`, `e2e-quick (windows-latest)`, and `e2e-ok`.

## Development Rules

- Source code lives in `src/`.
- Framework-specific scaffolding and conventions belong behind `FrameworkAdapter` in `src/frameworks/`; add each new framework to the typed registry. See [ADR-0003](docs/adr/0003-framework-adapters.md).
- Optional behavior belongs in typed feature modules under `src/features/`; see [ADR-0007](docs/adr/0007-feature-modules.md).
- Tests live in `tests/` and should cover functional changes.
- `dist/` is generated by `npm run build` (tsup, single bundled `dist/index.js`); do not edit it manually.
- Package behavior should remain testable through the `Executor` abstraction so dry-runs do not execute real commands or write files.
- Preserve support for `npm`, `pnpm`, and `bun` unless a change explicitly narrows scope.
- Keep generated project docs generic; do not hardcode Cost Console or other project-specific language.
- `src/cli-metadata.ts` is the single source of truth for CLI options and scenarios. When you add or change a flag, update it there — `--help`, `info --json`, `llms.txt`, the README table, and `skills/purrfold/SKILL.md` all mirror it.
- `src/versions.json` is the single source of truth for the dependency versions pinned into generated apps. `src/installers/config-model.ts`, the E2E harness/scenarios, and the tests all read from it — never hardcode a generated-app version anywhere else. Renovate bumps these pins automatically (custom regex manager in `renovate.json`); manual bumps must run the CLI E2E suite (`npm run test:e2e:cli`). Pin bumps change generated-app behavior, so they need a changeset **in the same pull request** — the `changeset-guard` check enforces this and blocks the merge otherwise. It skips the changesets release branch, which consumes changesets rather than adding them. The rule lives in `scripts/changeset-rules.mjs`.
- `nodeMinimums` in the same file lists frameworks that need a newer Node than `engines` in `package.json`. purrfold stops before scaffolding on an older one, and the E2E harness fails when an entry stops matching the framework's own `engines`. See [ADR-0009](docs/adr/0009-node-floor-22-22.md).
- The same file's `actions`, `thirdPartyActions`, and `toolchain` keys pin what generated workflows reference. `actions` holds GitHub-owned actions on version tags; `thirdPartyActions` holds everyone else's at a commit SHA with the version alongside, the same split `tests/workflow-pinning.test.ts` enforces on this repository's own workflows. `toolchain.pnpm` must stay an exact `x.y.z`: it is the fallback for a generated app's `packageManager` field, which rejects ranges. Never inline an action ref in `src/templates/files.ts`: an inlined ref is invisible to Renovate, and every app scaffolded before the next major bump keeps running a deprecated runner. That is exactly how generated pipelines ended up warning about node20. `tests/workflows.test.ts` and the E2E harness both fail if a generated workflow references an action that is not registered in `versions.json`, or pins a third-party action to anything other than a SHA plus version comment.
- Generated CI is opt-in behind `--ci`. `src/installers/ci.ts` is the sole writer of `.github/workflows/` — do not emit workflow files from any other installer.

## Releases

Versioning and `CHANGELOG.md` are managed with Changesets, and publishing is automated. The only manual step for a user-facing change is:

```bash
npm run changeset
```

From there `.github/workflows/release.yml` takes over on every push to `main`. With changesets pending it opens or updates a `chore: release` version pull request; merging that pull request publishes the new version and creates the tag.

Publishing uses npm **trusted publishing** (OIDC) with provenance. There is no `NPM_TOKEN`: the workflow's `id-token: write` permission lets npm exchange a short-lived GitHub identity for publish rights and attach an attestation linking the tarball to the workflow run. The trusted publisher is registered on npmjs.com against the workflow **filename**, so renaming `release.yml` breaks publishing until npm is updated to match.

The release job installs a pinned npm major rather than the runner's bundled 10.x (too old for OIDC) or `npm@latest` (floats, and npm 12 changed the `npm pack --json` payload shape mid-flight). Raise that pin deliberately, and run `npm run test:pack` under the new major first — CI and the release job intentionally run different npm versions, which is how packaging differences between them get caught.

`changeset:version` runs `changeset version` **and then** `npm install --package-lock-only --ignore-scripts`. Both halves are load-bearing: `changeset version` bumps `package.json` but never touches `package-lock.json`, so the version commit used to leave the lockfile recording the previous version. `npm ci` does not fail on that — it only rejects dependency mismatches, not a stale `version` field — so the drift accumulated silently across releases. Do not split the two commands apart; the `--package-lock-only` install writes no `node_modules` and, with the lockfile already satisfying every range, changes nothing but the version fields. `tests/package-json.test.ts` asserts the two files agree.

Do not hand-edit `CHANGELOG.md`, bump `version` manually, or run `npm run changeset:version` locally — the release workflow owns all three.

Two repository settings this workflow depends on, neither of which lives in a file. If either is off, the release fails in a way the repository cannot explain on its own:

- **Actions → General → "Allow GitHub Actions to create and approve pull requests"** must be enabled, or `changesets/action` cannot open the version pull request.
- Workflow runs on that pull request need a maintainer to press **"Approve and run workflows"**, because GitHub gates workflows on bot-authored pull requests. That is a deliberate human checkpoint before publishing, not a defect to engineer around — the alternative is a long-lived token, which is exactly what trusted publishing removed.

**Emergency local publish.** Only when the workflow itself is broken and a release cannot wait: `npm run changeset:version`, commit, then `npm run release`. This produces no provenance, so prefer fixing the workflow. Two frictions are intentional and should not be filed away: `main` requires pull requests with no bypass actors, so the version commit still needs a pull request; and npm publishing access disallows bypass-2FA tokens, so the publish prompts for 2FA.

**Rules note.** Branch rules govern merges into `main`; tag creation is governed by separate tag rulesets, and none exist today. If tag protection is ever added and blocks the release workflow, allow the workflow or the version-tag pattern specifically — never widen the `main` branch rules to work around it.

## Agent-facing docs

purrfold is meant to be driven by agents. `llms.txt` (shipped in the package) and
`skills/purrfold/SKILL.md` (Claude Code skill) document the install command and an
intent→command table. Keep both in sync with `src/cli-metadata.ts`.

## Skills

- Architecture Decision Records: `.agents/skills/architecture-decision-records/SKILL.md`
- `.agents/skills` is the source of truth for project skills.
- `.claude/skills` is a symlink or junction for Claude compatibility only.

## Documentation

- `README.md` explains what the package does and how to use/test it.
- `CLAUDE.md` must stay as a pointer to `AGENTS.md`.

# purrfold 🐱

[![CI](https://github.com/C3SC0-V4113/Scaffold/actions/workflows/ci.yml/badge.svg)](https://github.com/C3SC0-V4113/Scaffold/actions/workflows/ci.yml)
[![E2E](https://github.com/C3SC0-V4113/Scaffold/actions/workflows/e2e.yml/badge.svg)](https://github.com/C3SC0-V4113/Scaffold/actions/workflows/e2e.yml)
[![npm](https://img.shields.io/npm/v/purrfold)](https://www.npmjs.com/package/purrfold)
[![license](https://img.shields.io/npm/l/purrfold)](LICENSE)

`purrfold` creates a new Next.js, Astro, Vite, or React Router framework app and applies a production-oriented quality baseline: shadcn setup, strict ESLint with `@shadcn/lint` design system rules, Prettier, Husky, React Doctor, React Scan, agent docs, Claude compatibility, and optional testing/commit tooling.

```bash
npx purrfold@latest my-app
```

V1 supports new projects created with `create-next-app@latest`, `create-astro@latest`, `create-vite@latest`, or `create-react-router@latest`. It does not retrofit existing apps.

### Node version

The CLI runs on Node 22.22.2 or newer within Node 22, 24.15.0 or newer within Node 24, and Node 26 or newer. Each framework also sets its own minimum:

- Next.js: 20.9
- Vite: 20.19 or 22.12
- React Router: 22.22.0
- Astro: 22.23.4 (purrfold stops before creating files on an older Node)

The latest Node 22 or 24 release covers all of them and includes current security fixes.

## What It Generates

- Next.js App Router project with TypeScript, Tailwind, ESLint, and `@/*` alias.
- Vite React project with TypeScript, Tailwind CSS v4, ESLint, and `@/*` alias.
- React Router framework-mode project with SSR or static prerendering, TypeScript, Tailwind CSS v4, and the `~/*` alias.
- shadcn initialized through the official `shadcn init` flow.
- `@shadcn/lint` in the ESLint config, blocking restyled components, raw colors, arbitrary values, inline styles, dynamic and unknown classes; the generated `DESIGN.md` explains each rule.
- Quality scripts for linting, formatting, typechecking, React Doctor, React Scan, and final checks.
- Optional Vitest + React Testing Library.
- Optional Playwright E2E testing.
- Optional commitlint + Husky commit-msg hook.
- Optional GitHub Actions workflows: `.github/workflows/quality.yml`, plus `playwright.yml` when E2E is enabled.
- Optional Motion for React plus the `motion-framer` agent skill.
- Optional TanStack Query with React Query Devtools and the `tanstack-query` agent skill.
- Generic `README.md`, `DESIGN.md`, `AGENTS.md`, `CLAUDE.md`, `.agents/skills`, and Claude hooks in generated apps.
- Agent skills downloaded with `npx skills add` into `.agents/skills`, including purrfold's own skills (published from [`skills/`](./skills), such as the component-boundary skill that reserves the shadcn `ui` path for registry primitives) and React Doctor's official skill. A generated `skills.sh` retries any download that failed.

## Usage

```bash
purrfold <target-dir> [options]
```

Options:

- `--pm npm|pnpm|bun`: choose the package manager.
- `--framework next|astro|vite|react-router`: choose the framework. Defaults to Next.js.
- `--router none|react-router-data|react-router-declarative`: choose Vite routing. Vite defaults to React Router data mode; Next.js, Astro, and React Router framework mode own their routing and accept only `none`.
- `--ssr` / `--no-ssr`: choose SSR for Astro or React Router framework mode. Astro defaults to static output; React Router defaults to SSR and prerenders `/` when disabled.
- `--adapter node|vercel|netlify|cloudflare`: choose the Astro SSR adapter when SSR is enabled. Defaults to cloudflare.
- `--unit` / `--no-unit`: include or skip Vitest + React Testing Library.
- `--e2e` / `--no-e2e`: include or skip Playwright.
- `--commitlint` / `--no-commitlint`: include or skip commitlint.
- `--ci` / `--no-ci`: include or skip GitHub Actions workflows. Defaults to off. Writes `.github/workflows/quality.yml`, and `playwright.yml` as well when `--e2e` is on.
- `--motion`: install `motion@12.42.2` and the `motion-framer` agent skill. Opt-in only; `--yes` does not enable it.
- `--query`: install TanStack Query, development-only React Query Devtools, and the `tanstack-query` agent skill. Opt-in only; `--yes` does not enable it.
- `--yes`: use non-interactive defaults.
- `--dry-run`: print operations without writing files or installing packages.
- `--skip-install`: generate quality files without installing additional quality dependencies.
- `--shadcn-args <args...>`: forward extra arguments to `shadcn init`, including `--preset <id>`.
- `--mcp` / `--no-mcp`: optionally install shadcn MCP for Claude, Codex, and OpenCode. Defaults to off.
- `--icons <lucide|phosphor|tabler>`: icon library for the home-page cat. Defaults to shadcn's choice (or lucide). If shadcn is configured with an unsupported icon library, purrfold normalizes it to lucide.

Dry-run examples:

```bash
npm run dev -- my-app --pm npm --unit --e2e --commitlint --dry-run
npm run dev -- my-app --pm pnpm --no-unit --e2e --no-commitlint --dry-run
npm run dev -- my-app --pm bun --unit --no-e2e --commitlint --dry-run
```

## For AI agents

purrfold is designed to be driven by coding agents (Claude Code, Codex, opencode).
An agent can discover the full option schema at runtime:

```bash
npx purrfold@latest info --json
```

Machine-readable guidance also lives in [`llms.txt`](./llms.txt), and a Claude
Code skill is available in [`skills/purrfold/SKILL.md`](./skills/purrfold/SKILL.md).

Map a user's intent to the right command:

| The user wants… | Run |
| --- | --- |
| Defaults (unit tests, no e2e/commitlint) | `npx purrfold@latest my-app --yes` |
| Scaffold Astro instead of Next.js | `npx purrfold@latest my-app --framework astro --yes` |
| Scaffold a Vite React app | `npx purrfold@latest my-app --framework vite --yes` |
| Scaffold a React Router framework app | `npx purrfold@latest my-app --framework react-router --yes` |
| Scaffold Vite with declarative React Router | `npx purrfold@latest my-app --framework vite --router react-router-declarative --yes` |
| Scaffold Vite without a router | `npx purrfold@latest my-app --framework vite --router none --yes` |
| Scaffold Astro SSR with the Cloudflare adapter | `npx purrfold@latest my-app --framework astro --ssr --adapter cloudflare --yes` |
| No testing at all | `npx purrfold@latest my-app --no-unit --no-e2e --yes` |
| Full setup (unit + e2e + commitlint) | `npx purrfold@latest my-app --unit --e2e --commitlint --yes` |
| A specific package manager | `npx purrfold@latest my-app --pm pnpm --yes` |
| Motion for React | `npx purrfold@latest my-app --motion --yes` |
| TanStack Query | `npx purrfold@latest my-app --query --yes` |
| A specific icon library for the cat | `npx purrfold@latest my-app --icons phosphor --yes` |
| shadcn MCP for Claude/Codex/OpenCode | `npx purrfold@latest my-app --mcp --yes` |
| A shadcn preset | `npx purrfold@latest my-app --shadcn-args --preset b3REw8vwo --yes` |
| Preview without writing | `npx purrfold@latest my-app --yes --dry-run` |

Always pass `--yes` when running non-interactively so purrfold does not block on prompts.

### Install the Claude Code skill

```bash
npx skills@latest add github:C3SC0-V4113/Scaffold --skill purrfold --copy --yes
```

Or copy `skills/purrfold/SKILL.md` into your `.claude/skills/` (project) or
`~/.claude/skills/` (global) directory.

## Local Development

```bash
npm install
npm run check
```

`npm run check` runs typecheck, tests, and the `tsup` build.

### CLI E2E tests

Heavy CLI E2E tests live outside `npm run check` so the normal gate stays fast
and deterministic.

```bash
npm run test:e2e:cli:quick
npm run test:e2e:cli:astro
npm run test:e2e:cli -- --work-dir E:\Repositorios\smoke --keep
npm run test:e2e:cli:heavy
```

The quick suite builds the local CLI and verifies dry-run command generation,
including shadcn MCP commands and preset forwarding. The default suite
(`test:e2e:cli`) generates real Next.js, Astro, and Vite apps for the supported package
managers, checks generated files, and runs each generated app's package-manager
`run check`. React Router scenarios also build generated SSR/SSG apps and run the Chromium home/404 smoke tests. `test:e2e:cli:astro` isolates the Astro SSG, Playwright, and SSR
adapter matrix.

Default temporary workspaces are deleted after every run, including failures.
Pass `--keep` explicitly when a preserved workspace is needed for debugging;
an explicit `--work-dir` is never removed automatically.

Extra-heavy scenarios (`heavy: true`) are excluded from the default suite
because they are network-bound, slow, and timing-fragile. Run them on demand
with `npm run test:e2e:cli:heavy`, or target one with
`npm run test:e2e:cli -- --scenario external-shadcn-interactive`. Today this
covers `external-shadcn-interactive`, a full no-`--yes` generation that drives
create-next-app and the external shadcn CLI through their own interactive
prompts.

TTY-driven prompt coverage runs through a `node-pty` adapter. `node-pty` is a
dev dependency and ships a native addon, so it must compile on the host (Windows
needs the standard Node build toolchain). When it is installed, the TTY
scenarios run; when it is missing they skip gracefully and never affect
`npm run check`. Pass `--require-tty` to turn a missing-`node-pty` skip into a
hard failure (the `heavy` command sets it, since these scenarios require a PTY).
On a timeout the adapter force-kills the PTY child's process tree
(`taskkill /T /F` on Windows) so a stuck interactive run fails the scenario
instead of wedging the whole suite.

### Smoke matrix

`npm run smoke` builds the CLI and generates real apps across package managers,
shadcn presets, testing, and commitlint combinations; each generated app
uses the same scenario definitions as the CLI E2E suite and self-tests via its
own `check`. It is heavy and network-bound, so run it
manually before a release:

```bash
npm run smoke
npm run smoke -- --work-dir E:\Repositorios\smoke --keep
```

## Packed artifact test

Every other tier runs the local `dist/` bundle. This one runs the tarball users
install:

```bash
npm run test:pack
```

It packs the package, asserts the tarball still contains `dist/index.js`,
`README.md`, `llms.txt`, and `package.json`, installs it into a throwaway
project, and drives the installed CLI through `--version`, `info --json`, and a
dry-run generation. Run it after touching `files`, `bin`, `prepack`, or the
build output — `src/cli.ts` resolves `../package.json` relative to the bundle,
so `dist/index.js` must stay exactly one directory below the package root.

CI runs it on ubuntu and windows, because the executable shim npm links is
platform-specific.

## Releases

Versioning and the changelog are managed with
[Changesets](https://github.com/changesets/changesets), and publishing is
automated. After a change, describe it and pick the bump type:

```bash
npm run changeset
```

Commit that file with your work. From there
[`.github/workflows/release.yml`](.github/workflows/release.yml) runs on every
push to `main`:

- With changesets pending, it opens or updates a `chore: release` pull request
  that applies the bumps and writes `CHANGELOG.md`.
- Merging that pull request publishes to npm and creates the release tag.

Publishing uses npm [trusted publishing](https://docs.npmjs.com/trusted-publishers)
over OIDC, so no npm token exists in this repository, and every release carries
a provenance attestation linking the published tarball to the workflow run and
commit that produced it.

Do not run `npm run changeset:version` locally or edit `CHANGELOG.md` by hand —
the workflow owns both.

The package is built with `tsup` into a single `dist/index.js`.

## Agent Setup

Project agent guidance lives in `AGENTS.md`. Claude Code loads `CLAUDE.md`, which points to `AGENTS.md`. Skills live in `.agents/skills`; `.claude/skills` is only a compatibility bridge.

# purrfold

## 0.13.1

### Patch Changes

- c6dc7d3: Update the dependency pins for generated apps: Vite 8.4.6, @vitejs/plugin-react 6.4.0, TanStack Query, Devtools, and its ESLint plugin 5.109.0, typescript-eslint 8.78.0, @vitest/eslint-plugin 1.6.29, eslint-plugin-react-you-might-not-need-an-effect 1.4.1, Lucide 1.96.0, Tabler Icons 3.63.0, and the pnpm fallback 12.31.0.

## 0.13.0

### Minor Changes

- 5a23e7d: Pin `@astrojs/cloudflare` 15 in generated Astro apps that use the Cloudflare adapter, up from 14. The adapter now writes the built Worker to `.cloudflare/`, so generated apps keep that folder out of Git, ESLint, Prettier, and React Doctor; without this, `check` failed after a build. Version 15 reads `cloudflare.config.ts` instead of a Wrangler file and deploys with `cf` instead of `wrangler`.
- 19f380c: Require Node `^22.22.2 || ^24.15.0 || >=26.0.0` and update the prompts to `@inquirer/prompts` 10. Node 22 stays supported from 22.22.2. Choosing Astro on a Node older than 22.23.4, which Astro itself refuses to run on, now stops with a clear message before any file is created.

### Patch Changes

- d8c9fa6: Update the dependency pins for generated apps: React Router 8.5.5, eslint-config-next 16.5.3, eslint-config-prettier 10.2.0, Prettier 3.10.3, lint-staged 17.7.1, jsdom 31.3.0, Playwright 1.66.1, Node types 26.6.12, eslint-plugin-playwright 2.12.3, lucide-react 1.94.0, Tabler icons 3.61.0, Astro 7.5.3 and its Node 11.2.2, Vercel 12.0.3, Netlify 8.3.0, and Cloudflare 14.4.11 adapters, TanStack Query 5.108.9, typescript-eslint 8.77.0, Motion 15.0.3, Vite 8.4.5, and the pnpm fallback 12.30.1.

## 0.12.0

### Minor Changes

- 08263cd: Pin `@astrojs/vercel` 12 in generated Astro apps that use the Vercel adapter, up from 11. The generated adapter config is unchanged; with 12, Vercel functions built on Node 26 now default to the nodejs26.x runtime, and Node 20 builds emit a deprecation warning.
- 3219dc9: Pin Motion for React 15 in generated apps, up from 14. Projects generated with `--motion` now install the new major. The generated motion wrapper needs no changes: Motion 15 now renders its `opacity: 0` initial state as `0.001` on mount, which looks the same, and the SVG and lazy-loaded layout/drag changes do not apply to it.

### Patch Changes

- 8f378a6: Generated CI workflows now pin actions/setup-node v7.2.0.
- 84c04af: Update the dependency pins for generated apps: React Router 8.5.3, eslint-config-next 16.5.1, eslint-config-prettier 10.1.9, eslint-import-resolver-typescript 4.4.6, eslint-plugin-react-you-might-not-need-an-effect 1.4.0, Prettier 3.10.2, lint-staged 17.7.0, Vitest 5.1.2, Playwright 1.65.2, Node types 26.6.11, Commitlint 21.3.0, lucide-react 1.88.0, Tabler icons 3.56.0, Astro 7.4.14 and its Node 11.1.15 and Cloudflare 14.4.10 adapters, TanStack Query 5.108.6, typescript-eslint 8.75.0, Vite 8.4.1, the React plugin 6.3.1, and the pnpm fallback 12.26.0.

## 0.11.7

### Patch Changes

- 48b54e9: Update the dependency pins for generated apps: React Router 8.5.2, eslint-plugin-react-you-might-not-need-an-effect 1.3.1, lint-staged 17.6.2, Vitest 5.1.1, eslint-plugin-testing-library 7.16.3, lucide-react 1.78.0, Astro 7.4.13 and its Node and Cloudflare adapters, TanStack Query 5.108.4, typescript-eslint 8.74.0, and the pnpm fallback 12.23.0.

## 0.11.6

### Patch Changes

- 9d312f5: Update the dependency pins for generated apps: Astro 7.4.12 and its Node, Vercel, Netlify and Cloudflare adapters, TanStack Query 5.108, typescript-eslint 8.73, Playwright 1.65.1, Prettier 3.10.1, jsdom 31.0.1, lint-staged 17.6.1, react-doctor and eslint-plugin-react-doctor 0.9.23, eslint-plugin-react-refresh 0.5.8, Motion 14.14, lucide-react 1.74, @tabler/icons-react 3.52, and the pnpm fallback 12.21.0.

## 0.11.5

### Patch Changes

- 1ca5b24: Generated Astro apps no longer install `@emnapi/runtime` as a dev dependency. `@astrojs/astro2tsx` 0.1.4 now declares it itself (withastro/compiler-rs#214), so `astro check` loads `@astrojs/check` and typechecks without the workaround. Existing apps can remove `@emnapi/runtime` from their `devDependencies`.
- 824c968: Update the dependency pins for generated apps: Astro 7.4.11 and its Node, Vercel, Netlify and Cloudflare adapters, Vite 8.3.8 (7.3.8 for Next unit tests), `@vitejs/plugin-react` 6.3, Vitest 5.1, Tailwind CSS 4.3.5, Playwright 1.65, Prettier 3.10, eslint-config-next 16.4.6, typescript-eslint 8.72.2, TanStack Query 5.107.1, Motion 14.12, lucide-react 1.72, @tabler/icons-react 3.51, @shadcn/lint 0.2.5, eslint-plugin-playwright 2.12.2, eslint-plugin-react-you-might-not-need-an-effect 1.2, and the pnpm fallback 12.18.0.
- 9cd3cfb: Update the `pnpm/action-setup` action pinned into generated CI workflows (`--ci`) to v6.1.1.

## 0.11.4

### Patch Changes

- ee0fb06: Generated Astro apps no longer run `astro check` twice in `check`; `doctor` and `doctor:ci` now run only `react-doctor` because `typecheck` already runs `astro check`, while `doctor:staged` still type-checks staged Astro files before each commit.
- 8f6bd00: Generated Astro apps now install `@emnapi/runtime` as a dev dependency so `astro check` can load `@astrojs/check` and actually typecheck with both npm and pnpm. Previously the typecheck was silently skipped, and on Astro 7.4.6+ `astro check` failed outright. This is a temporary workaround for withastro/compiler-rs#214, and existing apps can drop the dependency once `@astrojs/astro2tsx` declares it.
- e291bd1: Generated apps with unit tests now install jsdom 31 for Vitest's DOM environment.

## 0.11.3

### Patch Changes

- cdbb2d6: Astro Playwright webServer uses `--host` and `--ignore-lock`; pnpm and bun no longer receive a literal `--`.
- d66e69d: Update the dependency pins for generated apps: Astro 7.4.4, React Doctor and its ESLint plugin 0.9.22, TanStack Query 5.105.1, Motion 14.9, lucide-react 1.66, eslint-plugin-react-you-might-not-need-an-effect 1.1, and @types/node 26.6.6.
- 80ea4ca: Generated Claude Code hooks are now cross-platform Node scripts.

## 0.11.2

### Patch Changes

- 71394eb: Update the dependency pins for generated apps: Astro 7.4.2 and its adapters (node, vercel, cloudflare, check), React Router 8.5.1, Vite 8.3.5, TanStack Query 5.105, Motion 14.7, typescript-eslint 8.72, lucide-react, Tabler icons, eslint-config-next, @vitest/eslint-plugin, prettier-plugin-astro, and the pnpm fallback 12.15.0.

## 0.11.1

### Patch Changes

- a4476cb: Pin TypeScript 6 in generated Vite apps. `create-vite` now scaffolds TypeScript 7, which typescript-eslint does not support yet, so linting failed in every new Vite app.

## 0.11.0

### Minor Changes

- f672f84: Add opt-in TanStack Query scaffolding with target-aware providers, ESLint rules, and an agent skill.

### Patch Changes

- 3d750e2: Update the dependency pins for generated apps: Astro 7.4, the Astro adapters, React Doctor 0.9.18, Vitest 5.0.5, TanStack Query 5.104.4, Motion 14.3, typescript-eslint, Playwright, commitlint, jsdom, lucide-react, eslint-config-next, and the pnpm fallback 12.14.0.

## 0.10.0

### Minor Changes

- b2c3103: Add React Router framework mode with SSR and static prerendering options.

## 0.9.0

### Minor Changes

- a261a1d: Add React Router data and declarative modes to Vite scaffolds, with a plain SPA option.
- 58c078f: Add `--framework vite` for scaffolding React apps with Vite.

### Patch Changes

- 7e7561f: Update the `@vitejs/plugin-react` pin for Astro apps to v6, matching what `@astrojs/react` requires.

## 0.8.3

### Patch Changes

- b691bf9: Update the GitHub Actions pinned into generated CI workflows (`--ci`): `actions/setup-node` v7.1.0 and `actions/upload-artifact` v7.0.2.
- c4061cc: Update the dependency versions pinned into generated apps.
  
  - Next.js apps: `eslint-config-next` 16.4.0.
  - Astro apps: `astro` 7.3.8, `@astrojs/node` 11.1.7, `@astrojs/vercel` 11.0.13, `@astrojs/netlify` 8.2.9, `@astrojs/cloudflare` 14.3.4, and `prettier-plugin-astro` 1.1.1.
  - Shared tooling: `@shadcn/lint` 0.2.1, `prettier` 3.9.10, `vite` 7.3.7, `@playwright/test` 1.64.0, and `@types/node` 26.6.5.
  - UI libraries: `lucide-react` 1.55.0 and `motion` 14.1.0.
  - The `packageManager` fallback for pnpm apps is now `pnpm@12.11.2`.

## 0.8.2

### Patch Changes

- 1d69901: Update the dependency versions pinned into generated apps.
  
  - Next.js apps: `eslint-config-next` 16.3.8.
  - Shared tooling: `typescript-eslint` 8.71.1, `vitest` 5.0.3, `jsdom` 30.1.2, `@types/node` 26.6.4, `lint-staged` 17.6.0, `react-doctor` / `eslint-plugin-react-doctor` 0.9.17, and `eslint-plugin-playwright` 2.12.1.
  - UI libraries: `lucide-react` 1.52.0, `@tabler/icons-react` 3.49.0, and `motion` 13.5.1.
  - The `packageManager` fallback for pnpm apps is now `pnpm@12.9.1`.
- 3d0df68: Update `motion` in generated apps to 14.0.0. The release only removes internal APIs; the public `motion/react` APIs the generated components use are unchanged.

## 0.8.1

### Patch Changes

- ee220dd: Update the dependency versions pinned into generated apps.
  
  - Next.js apps: `eslint-config-next` 16.3.6.
  - Astro apps: `astro` 7.3.5, `@astrojs/node` 11.1.6, `@astrojs/vercel` 11.0.11, `@astrojs/netlify` 8.2.6, `@astrojs/cloudflare` 14.3.3, and `prettier-plugin-astro` 1.1.0.
  - Shared tooling: `@shadcn/lint` 0.2.0, `typescript-eslint` 8.70.1, `prettier` 3.9.9, `vitest` 5.0.1, `jsdom` 30.1.1, `@types/node` 26.6.2, and `@commitlint/cli` / `@commitlint/config-conventional` 21.2.3. `@shadcn/lint` 0.2.0 adds Vue and Svelte support; the rules purrfold configures are unchanged.
  - UI libraries: `lucide-react` 1.48.0, `@tabler/icons-react` 3.48.0, and `motion` 13.4.3.
  - The `packageManager` fallback for pnpm apps is now `pnpm@12.6.0`.
- b892e41: Install purrfold's own agent skills and React Doctor's official skill from their published sources instead of writing them from templates.
  
  Generated apps previously received `project-architecture`, `shadcn-component-boundaries`, `project-min-evaluation`, `decision-doc-sync`, and `react-doctor` as `SKILL.md` files rendered by purrfold. They are now fetched with `npx skills add` alongside the other agent skills: the four purrfold-owned skills from `C3SC0-V4113/Scaffold` in one command, and React Doctor's skill from `millionco/react-doctor`. Both commands are listed in the generated `skills.sh`, so a failed download can be retried with `sh skills.sh`; as before, a download failure is reported but never fails the scaffold.
  
  purrfold now creates `.agents/skills` explicitly before linking `.claude/skills` to it, so the link has a target even when every download fails. React Doctor's dependencies, configuration, `doctor` script, hooks, and quality gates are unchanged.

## 0.8.0

### Minor Changes

- a7ee218: Add `@shadcn/lint` to generated Next.js and Astro apps, with all six rules enabled as errors.
  
  `DESIGN.md` asked for semantic tokens and shadcn variants, but nothing checked it: an agent could restyle a `Button` through `className`, reach for `bg-pink-500` or `p-[13px]`, and still pass `check`. The plugin turns those guardrails into lint errors whose messages explain the fix using the app's own components, variants, and theme, and point back to `DESIGN.md`. `no-restyle` and `no-arbitrary-values` allow layout classes, so pages can still place components. Every rule is an error rather than a warning because generated apps lint with `--max-warnings 0`, where the two are equivalent.
  
  The registry-managed `ui` directory stays out of lint as before, and `.astro` files are not covered because the plugin supports JavaScript and TypeScript sources only.

### Patch Changes

- 5545cf9: Point the generated `DESIGN.md` at the stylesheet each framework actually creates.
  
  Astro apps were told to use semantic tokens from `app/globals.css`, a Next.js path that does not exist in an Astro project; their Tailwind entry is `src/styles/global.css`. `DESIGN.md` is now rendered per framework, and the stylesheet mapping lives in one helper shared with the Motion installer instead of being repeated in each.
- 6533c69: Keep agent tooling state and test reports out of lint, format, React Doctor, and `astro check` in generated apps.
  
  Each tool reads its own ignore file, and none of them follows git's full rules. Prettier 3 reads only the root `.gitignore` and `.prettierignore`, so it walked Claude Code worktrees, the `.codegraph` index, and `.atl` scratch files and failed `format:check`. React Doctor scanned the minified trace viewer inside `playwright-report`, and `astro check`, whose tsconfig includes `**/*`, type-checked the same report. ESLint flagged the wrangler-generated `worker-configuration.d.ts` in Astro apps on the Cloudflare adapter.
  
  Generated apps now list these paths in `.gitignore`, `.prettierignore`, the ESLint global ignores, `doctor.config.json`, and the Astro tsconfig `exclude`, from one shared list. `.gitignore` also covers the per-developer `.claude/settings.local.json`, and `.prettierignore` covers `CLAUDE.md`, which Windows checks out as a text file without a trailing newline when it is a symlink.

## 0.7.7

### Patch Changes

- a40caa3: Update the dependency versions pinned into generated apps. Notably, `react-doctor` and `eslint-plugin-react-doctor` move to `0.9.14`, which retires 33 low-value rule IDs and makes 26 cleanup, migration, performance, and security-review rules opt-in, so default scans in a freshly generated app report fewer recommendations. Retired IDs stay registered as compatibility entries, so the rule overrides purrfold writes into the generated ESLint config still load. `motion` moves to `13.3.0`, `lucide-react` to `1.46.0`, `eslint-plugin-playwright` to `2.12.0`, and the fallback `packageManager` pnpm — written only when purrfold cannot probe the installed pnpm — to `12.4.1`. The remaining pins are patch releases.

## 0.7.6

### Patch Changes

- 24692e2: Install `vite` explicitly in generated Next apps that have unit tests, pinned to the 7 line.
  
  Until now nothing declared Vite: it arrived because `vitest@4` listed it under `dependencies`. Vitest 5 moves it to a peer dependency, and generated apps install with `npm install --legacy-peer-deps` (added in 0.7.2 to get past the npm 10 resolver after `shadcn init`), which does not install peers. A Next app on Vitest 5 would therefore fail its own `npm run check` with `Cannot find package 'vite'`.
  
  The 7 line is the only major both Vitest and the pinned `@vitejs/plugin-react@5.1.x` accept — plugin-react gains Vite 8 support in 5.2, which the Next line deliberately does not take. That constraint is now enforced by a Renovate rule instead of being rediscovered later.
  
  Astro apps are untouched: `astro` depends on Vite directly, so declaring it again would pin a second, narrower range against the one Astro already resolved.
- 918bdf1: Update generated-app dependency pins to their latest non-major releases.
  
  Worth naming in this batch: `astro` moves to `7.3.2` with `@astrojs/vercel` 11.0.10 and `@astrojs/cloudflare` 14.3.1; `react-doctor` and `eslint-plugin-react-doctor` move to `0.9.13` together, which is the only way they work; `lucide-react` picks up five minors of icons (1.38.0 to 1.43.0); `motion` reaches 13.2.0 and `@playwright/test` 1.63.0. `@types/node`, `lint-staged` and `typescript-eslint` follow their own lines, and the fallback `packageManager` pnpm moves to 11.26.0.
- 411fe28: Update the fallback `packageManager` pnpm version to `12.3.4`.
  
  The scope is narrower than the major suggests: purrfold prefers the pnpm it can actually probe, so this value is only written when `pnpm --version` cannot be read — in practice, dry runs. A developer on pnpm 11 still gets `pnpm@11.x` in their generated `package.json`. The E2E matrix runs pnpm 10 via `pnpm/action-setup` and therefore does not exercise pnpm 12 itself; what it verifies is that the generated `packageManager` field stays a valid exact version.
- 4700653: Update the `pnpm/action-setup` pin that generated CI workflows reference.
  
  It lands in `.github/workflows/` of every app scaffolded with `--ci`, so apps generated from here on run the current action instead of keeping a stale one forever. The SHA moves together with its version comment, as `tests/workflow-pinning.test.ts` requires.
- 79d8838: Update `prettier-plugin-astro` to its first stable major in generated Astro apps.
  
  It only changes how Prettier formats `.astro` files, so the blast radius is the generated project's `format` script and the `--check` inside its own quality gate. Every Astro E2E scenario passes on it, including the three that run the generated app's `npm run check`.
- aaa6f58: Update `vitest` to v5 in generated apps with unit tests.
  
  Vitest 5 stopped shipping `vite` as a direct dependency, which is why this bump needed `vite` declared explicitly first: generated apps install with `--legacy-peer-deps`, and npm does not install peers under that flag.

## 0.7.5

### Patch Changes

- 2cd0ca9: Update generated-app dependency and toolchain pins to their latest compatible non-major releases.

## 0.7.4

### Patch Changes

- 73a9ebb: Make a freshly generated project pass its own `npm run check`.
  
  The scaffold already ran `lint:fix` and `format` as its last step, but a failing `shadcn mcp init` aborted the whole run before reaching them, shipping a project that failed its own quality gate. Wiring an MCP client is a convenience around a third-party CLI that hits the network and the app works without it, so a failure now warns and the run continues.
  
  Two template defects the aborted tail had been masking are fixed at the source: the Astro hero emitted its internal import before the external one with no blank line, violating the `import/order` rule the generated ESLint config itself enables, and `@types/canvas-confetti` was left behind when the starter's `canvas-confetti` dependency was removed, leaving a type package with no runtime package and no usage. `lint:fix` now also runs for Next projects, not only Astro.
- fa5120c: Fix the Astro SSR + Cloudflare scaffold aborting on pnpm 11.
  
  `workerd` is now pre-approved in `allowBuilds` before `@astrojs/cloudflare` is ever resolved, and the build policy rewrites the `set this to true or false` placeholder pnpm 11 writes for an undecided build script instead of mistaking it for a decided entry. A deliberate `false` is preserved, and build scripts purrfold was not asked to approve are still left undecided rather than silently auto-approving an unvetted postinstall.
  
  The supply-chain hardening also moved to the end of the run. `minimumReleaseAge: 1440` used to land mid-scaffold, so every later `pnpm add` / `pnpm dlx` re-resolved under a 24-hour release floor and one freshly published transitive dependency could take down the rest of the run. Generated pnpm apps now also set `verifyDepsBeforeRun: false`: these policies are applied to a tree that was already resolved without them, and pnpm 11 otherwise re-validates the lockfile before *every* `pnpm run`, failing the app's own `lint`, `format` and `check` whenever any of its hundreds of packages is under a day old. Enforcement is unchanged — `pnpm install` still rejects a lockfile the policies refuse.
- 92f222f: Load React Scan before React in generated Astro apps.
  
  The Astro layout injected it with `defer`, which postpones the script past React and guaranteed `[React Scan] Failed to load. Must import React Scan before React runs.` on every dev page load of a freshly generated project. The tag now carries neither `defer` nor `async`.
  
  The script URL also pins the `react-scan` version registered in `src/versions.json` instead of tracking whatever unpkg serves as latest, which is what produced the outdated `react-grab` warning alongside the error.

## 0.7.3

### Patch Changes

- 061e448: Scope the Astro Motion wrapper ESLint override to `src/components/common/motion-main.tsx` so generated Astro projects with Motion lint cleanly under `eslint-plugin-react-doctor@0.9.12` without relaxing `--max-warnings 0`.
- 27795d1: Fix generated Next.js ESLint configuration compatibility with React Doctor 0.9.12.
- 3aeeb84: Update the dependency versions pinned into generated apps. Notably, `react-doctor` and `eslint-plugin-react-doctor` move to `0.9.12`, which the scoped App Router and Motion wrapper ESLint overrides already account for; `astro` moves to `7.2.8` with its adapters, and the fallback `packageManager` pnpm moves to `11.24.0`.

## 0.7.2

### Patch Changes

- 33b5e8e: Use legacy peer dependency resolution for npm package additions after shadcn initialization to avoid npm 10 resolver crashes.

## 0.7.1

### Patch Changes

- dd80ff1: Let purrfold control Astro dependency installation to avoid create-astro's fixed install timeout.
- 9be1f46: Update generated-app dependency and toolchain pins to their latest compatible non-major releases.

## 0.7.0

### Minor Changes

- bb4360e: Make generated CI/CD pipelines optional behind `--ci`, and modernize them.

  **Behavior change:** `.github/workflows/` is no longer generated by default.
  `quality.yml` used to be written unconditionally — it was the CLI's only ungated
  side effect on `.github/`. Pass `--ci` to get it back; `playwright.yml` still
  requires `--e2e` on top of `--ci`. Existing generated apps are untouched.

  The emitted workflows were also rebuilt around what real purrfold-generated
  projects had to hand-fix:

  - Action refs now come from `src/versions.json` instead of being inlined in the
    template, and Renovate has custom managers over them. Inlined refs are why
    generated pipelines rotted: nothing watched them, so every app kept running
    `actions/checkout@v4` and `actions/setup-node@v4` on the deprecated node20
    runner. Both are now on v7.
  - Third-party actions (`pnpm/action-setup`, `oven-sh/setup-bun`) are pinned to a
    commit SHA with the version in a trailing comment; GitHub-owned `actions/*`
    stay on tags. A tag can be repointed by its owner after any review, a SHA
    cannot. This mirrors the rule purrfold applies to its own workflows, so
    generated apps no longer get a weaker supply-chain posture than the tool that
    made them.
  - `push` is scoped to `main`. The previous `'**'` filter ran the job twice for
    every push to a branch with an open PR, with byte-identical results.
  - Added `concurrency` with `cancel-in-progress`, job `timeout-minutes`, and
    workflow-level `permissions: contents: read`.
  - `playwright.yml` runs chromium only, caches browser binaries keyed by the
    installed `@playwright/test` version, and drops report retention from 30 days
    to 7. The full firefox/webkit matrix stays on the local `test:e2e` script.
  - Generated pnpm projects now get a `packageManager` field pinned to the exact
    pnpm that produced the lockfile, and the workflow's pnpm setup step drops its
    `version:` input and reads that field instead. This replaces `version: latest`,
    which let a pnpm major land in CI without a commit to point at when it broke.
    npm and bun are unaffected: npm ships with Node and bun is not
    corepack-managed, so neither has the local/CI drift this solves.

### Patch Changes

- 52c935d: Recover Astro scaffolds when `create-astro` writes the React integration into
  `astro.config.mjs` without installing `@astrojs/react`.

  purrfold already re-ran `astro add react --yes` whenever the integration was
  missing, but that cannot repair this particular half-applied state: `astro add`
  has to load the config in order to edit it, and the config imports the package
  that was never installed, so astro exits with `Cannot find module
'@astrojs/react'` before doing any work — the tool meant to repair the damage is
  blocked by the damage.

  Nothing needs rewriting there: `create-astro` already put `react()` where it
  belongs, so purrfold now installs the missing dependency on its own, which
  completes the integration. Every other broken state still goes through
  `astro add`, and a failed install falls through to it rather than aborting the
  scaffold, so this path can only add a chance to recover.

- 13eeba5: Ignore the Cloudflare adapter's local state in generated apps.

  `--adapter cloudflare` is not just supported, it is the **default** adapter when
  `--ssr` is enabled — so purrfold installs `@astrojs/cloudflare` and then left
  every artifact that adapter produces untracked but visible. Generated Cloudflare
  apps now also ignore:

  - `.wrangler/` — local adapter state
  - `.dev.vars` — **Cloudflare secrets**, which is the one that mattered
  - `worker-configuration.d.ts` — regenerable `wrangler types` output

  The entries are gated on `ssr && astroAdapter === 'cloudflare'`, because purrfold
  ignores what purrfold creates. Next.js apps, Astro without SSR, and the
  `node`/`vercel`/`netlify` adapters are unchanged. Existing generated apps are
  untouched.

  No matching `doctor.config.json` change: react-doctor already hardcodes
  `.wrangler` in its own `IGNORED_DIRECTORIES` set, so adding it there would be a
  no-op. Its `.gitignore` reader only feeds the dead-code rules, not the file
  walker — two separate mechanisms.

- 593a96c: Tell agents to run the generated skills script as `sh skills.sh`, not
  `./skills.sh`.

  The generated `AGENTS.md` and the `project-architecture` skill both said to
  `rerun ./skills.sh` when workflow skills are missing. That command fails with
  _permission denied_ on Linux and macOS: `installSkills` writes the file through
  `Executor.writeFile`, which passes no `mode`, so git records it as `100644` and a
  fresh clone has no executable bit. The installer's own failure message already
  recommended `sh skills.sh` — the docs simply disagreed with it.

  The script itself is unchanged, and still ships at the project root as the
  retry path for a scaffold whose external skill fetches failed.

## 0.6.1

### Patch Changes

- edaffa9: Close generation with a summary naming any external agent skills that could not be installed, instead of a per-failure warning that scrolls away behind installer output.

## 0.6.0

### Minor Changes

- 26da2b0: Pin Motion for React 13 in generated apps, up from 12. Projects generated with `--motion` now install the new major.

## 0.5.1

### Patch Changes

- 747584f: Publish releases through npm trusted publishing with provenance, so every published tarball carries a verifiable attestation linking it to the workflow run and commit that produced it.

## 0.5.0

### Minor Changes

- 9d00676: Initialize every generated app as a consistent, commit-free Git repository on `main`, and upgrade React Doctor to 0.9.4 so Astro React files receive full project analysis without blanket dependency suppression.

### Patch Changes

- 16933b9: Update the dependency versions pinned into generated apps: `eslint-config-next` 16.3.0, `lint-staged` 17.3.0, `typescript-eslint` 8.66.0, `astro` 7.1.6, `@astrojs/cloudflare` 14.1.7, `@playwright/test` 1.62.1, `@vitest/eslint-plugin` 1.6.26, `jsdom` 30.0.1, and `lucide-react` 1.28.0.

## 0.4.5

### Patch Changes

- 363a831: Preserve Astro starter documentation while adding Purrfold quality and agent guidance, with regression coverage for generated Astro and Next.js docs.

## 0.4.4

### Patch Changes

- Update generated app dependency pins, including the jsdom 30 test environment and the latest compatible framework tooling.

## 0.4.3

### Patch Changes

- Update generated app dependency pins and use dynamic viewport heights in the framework templates.

## 0.4.2

### Patch Changes

- 46f311a: Fix three quality-gate bugs in generated apps. commitlint config is now written as `commitlint.config.mjs` with ESM syntax and a named default export: the previous CommonJS `commitlint.config.js` crashed the commit-msg hook in Astro apps (whose package.json sets `"type": "module"`), and an anonymous default export would trip eslint-config-next's `import/no-anonymous-default-export` under `--max-warnings 0`. husky is now activated explicitly after installing dev dependencies: package managers do not run the `prepare` script on targeted installs (`npm install -D pkg`, `pnpm add`), so generated hooks existed on disk but never ran, letting commits bypass the quality gate until a manual `npm run prepare`. And purrfold now guarantees a git repository before activating hooks: create-next-app/create-astro roll back their `git init` when the initial commit fails (no git identity configured — fresh machines, CI), which silently produced apps with no repo and no hooks. The E2E harness verifies all of this functionally (commitlint lints a real message; `git config core.hooksPath` points at .husky).

## 0.4.1

### Patch Changes

- 16f92e4: Verify the Astro React integration after create-astro and recover automatically. create-astro's `--add react` step can fail while still exiting 0 (it prints "Failed to add integrations" and finishes the scaffold), which produced generated apps whose React components could not typecheck. purrfold now checks that `@astrojs/react` landed in package.json and `react()` in astro.config.mjs, runs `astro add react --yes` itself when missing, and fails with a clear message instead of shipping a broken app if recovery is impossible.

## 0.4.0

### Minor Changes

- c6d94d0: Generate a project-local component architecture skill for Next.js and Astro that reserves the shadcn UI directory for registry-managed primitives and routes product-owned components to common or feature folders.
- 5375632: Add opt-in Motion for React installation with the `--motion` flag, including the `motion-framer` agent skill and generated project guidance.

## 0.3.0

### Minor Changes

- Raise the minimum supported Node.js version to 22.13.0 so the package contract matches the current Commander and Inquirer dependency floors.

  This drops support for older Node.js releases and is included in the next pre-1.0 minor release.

- Add Astro as a first-class scaffold target while preserving Next.js as the default.

  The CLI now supports framework selection, Astro-specific shadcn setup, quality tooling, unit and Playwright templates, generated documentation, and agent skill guidance.

- Add optional Astro SSR generation with Node, Vercel, Netlify, and Cloudflare adapters.

  Astro remains static-first, while `--ssr` and `--adapter` enable an explicit server deployment target.

### Patch Changes

- Preserve existing Astro configuration when enabling SSR adapters and fail clearly when an unsupported config shape is encountered.
- Fix Astro SSG and SSR generation across npm and pnpm, and add an isolated Astro CLI E2E matrix with automatic temporary-workspace cleanup.

## 0.2.6

### Patch Changes

- Clarify generated guidance to describe the installed Next.js workflow skills as Purrfold-supported skills from `vercel/next.js`.

## 0.2.5

### Patch Changes

- Clarify generated agent guidance so Next.js docs, Next-generated rules, and Purrfold-installed workflow skills are referenced as separate sources.

## 0.2.4

### Patch Changes

- Replace the removed `next-best-practices` skill with current Next.js workflow skills and generated guidance that points agents to bundled Next.js docs.

## 0.2.3

### Patch Changes

- Fix generated `vitest.config.mts` import ordering so generated apps pass ESLint `import/order` during `npm run check`.

## 0.2.2

### Patch Changes

- Pin the generated Vitest stack to a Next.js-guide-compatible Vite 7 setup (`@vitejs/plugin-react` 5, `vite`, and `vite-tsconfig-paths`) and run optional shadcn MCP setup after quality dependencies so npm avoids the Babel peer-resolution conflict seen with plugin-react 6 and shadcn presets.

## 0.2.1

### Patch Changes

- c7e9850: Add a dedicated CLI E2E harness with shared smoke scenarios, quick dry-run coverage, real npm/pnpm/bun app checks, and TTY-gated interactive scenario definitions.
- 57ea1c6: Add `--icons <lucide|phosphor|tabler>` for the generated home-page cat icon.

  purrfold now detects the icon library configured by shadcn, keeps it when
  supported, otherwise normalizes to lucide. It also ensures exactly the selected
  icon package is installed so the generated app does not keep unused icon
  dependencies.

- 57ea1c6: Add optional shadcn MCP setup and document shadcn preset compatibility.

  - Add `--mcp / --no-mcp`; `--yes` keeps MCP disabled unless `--mcp` is explicit.
  - When enabled, purrfold initializes shadcn MCP for Claude, Codex, and OpenCode
    using the selected package manager.
  - Document Codex TOML guidance and official shadcn preset forwarding through
    `--shadcn-args --preset <id>`.
  - Expand the release smoke matrix to cover package managers, shadcn presets,
    testing, and commitlint combinations.

- 57ea1c6: Fix generated apps that failed their own `check`.

  - Stop re-registering the `import` ESLint plugin because `eslint-config-next`
    already provides it, avoiding `Cannot redefine plugin "import"` under pnpm.
  - Ignore vendored `components/ui/**` shadcn primitives in ESLint so radix/cva
    imports no longer fail `import/order`; the files remain type-checked and
    formatted.
  - Merge React Doctor's pnpm hardening settings into `pnpm-workspace.yaml`
    without dropping existing keys.

- 6d2e581: Pin the dev dependencies purrfold installs into generated apps to known-good
  versions (`DEPENDENCY_VERSIONS` in `src/installers/config-model.ts`). Previously
  the tooling was installed by bare name, so `bun add` resolved to the absolute
  latest and escaped create-next-app's existing ranges — pulling in ESLint 10,
  which removed `context.getFilename()` and crashed `eslint-plugin-react`, so
  `eslint .` failed only under bun. Installs now use explicit `name@version`
  specifiers, keeping npm, pnpm, and bun on the same versions. ESLint stays on v9
  until `eslint-plugin-react` supports v10. create-next-app and shadcn remain on
  `@latest` by design.

## 0.2.0

### Minor Changes

- Ship a green-out-of-the-box scaffold and make purrfold agent-friendly.

  - Generated apps now pass their own quality gate with no manual fixes: clean
    `app/layout.tsx` / `app/page.tsx` templates (react-scan via `next/script`,
    neutral metadata, lucide usage, a real `<h1>`), a shadcn-aware ESLint override,
    ordered config imports, `doctor.config.json`, a single-line `.prettierignore`,
    a relative `.claude/skills` link, and a `.gitattributes`.
  - The generator self-tests: it runs `prettier --write` and the project's own
    `check` after generation and fails if the scaffold is not green.
  - React Doctor scripts use the non-deprecated `--blocking` flag and run
    non-interactively (`--yes`).
  - New `info` command with `--json` for machine-readable option discovery,
    `--version`, `--help` examples, an `llms.txt`, and a Claude Code skill so
    agents can scaffold with the right flags (e.g. "without testing").
  - Tooling: build with `tsup`, releases managed with Changesets.

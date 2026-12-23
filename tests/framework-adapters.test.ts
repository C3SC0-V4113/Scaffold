import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { frameworkAdapters, frameworkRegistry, getFrameworkAdapter } from '../src/frameworks/registry.js';
import { reactRouterAdapter } from '../src/frameworks/react-router/index.js';
import { assertFrameworkNodeVersion, resolveServerAdapter, validateFrameworkOptions } from '../src/frameworks/validate.js';
import { DryRunExecutor } from '../src/executor.js';
import { playwrightConfig, renderPlaywrightConfig } from '../src/templates/files.js';
import type { CreateOptions, Framework } from '../src/types.js';

describe('framework adapter registry', () => {
  it('registers an adapter for every framework', () => {
    const frameworks: Framework[] = ['next', 'astro', 'vite', 'react-router'];
    expect(Object.keys(frameworkAdapters).sort()).toEqual([...frameworks].sort());
    expect(frameworkRegistry.map((adapter) => adapter.id).sort()).toEqual([...frameworks].sort());
  });

  it('returns the registered adapter', () => {
    expect(getFrameworkAdapter('next')).toBe(frameworkAdapters.next);
    expect(getFrameworkAdapter('astro')).toBe(frameworkAdapters.astro);
    expect(getFrameworkAdapter('vite')).toBe(frameworkAdapters.vite);
    expect(getFrameworkAdapter('react-router')).toBe(frameworkAdapters['react-router']);
  });
});

describe('framework Node minimum', () => {
  const { astro, next } = frameworkAdapters;

  it.each(['22.22.2', '22.23.3', '20.19.0'])('stops Astro on Node %s', (version) => {
    expect(() => assertFrameworkNodeVersion(astro, version)).toThrow(
      `Astro needs Node 22.23.4 or newer, and this is Node ${version}.`,
    );
  });

  it.each(['22.23.4', '22.24.0', '24.15.0', '26.0.0-nightly'])('accepts Astro on Node %s', (version) => {
    expect(() => assertFrameworkNodeVersion(astro, version)).not.toThrow();
  });

  it('leaves frameworks without their own minimum to the engines range', () => {
    expect(() => assertFrameworkNodeVersion(next, '22.22.2')).not.toThrow();
  });
});

describe('framework Playwright config', () => {
  it('renders framework-specific npm server commands', () => {
    expect(renderPlaywrightConfig('npm', frameworkAdapters.next.playwrightServer)).toBe(
      playwrightConfig,
    );
    expect(renderPlaywrightConfig('npm', frameworkAdapters.astro.playwrightServer)).toBe(
      playwrightConfig.replace(
        'npm run dev -- --hostname 127.0.0.1 --port 3000',
        'npm run dev -- --ignore-lock --host 127.0.0.1 --port 3000',
      ),
    );
    expect(renderPlaywrightConfig('npm', frameworkAdapters.vite.playwrightServer)).toBe(
      playwrightConfig.replace(
        'npm run dev -- --hostname 127.0.0.1 --port 3000',
        'npm run dev -- --host 127.0.0.1 --port 3000',
      ),
    );
    expect(playwrightConfig).not.toContain('PURRFOLD_E2E_SERVER_COMMAND');
  });

  it.each(['next', 'astro', 'vite', 'react-router'] as const)(
    'omits the npm argument separator for %s with pnpm and bun',
    (framework) => {
      for (const packageManager of ['pnpm', 'bun']) {
        const config = renderPlaywrightConfig(
          packageManager,
          frameworkAdapters[framework].playwrightServer,
        );
        expect(config).toContain(`${packageManager} run dev `);
        expect(config).not.toContain(`${packageManager} run dev -- `);
      }
    },
  );

  it('passes Astro dev flags through npm and pnpm correctly', () => {
    expect(renderPlaywrightConfig('pnpm', frameworkAdapters.astro.playwrightServer)).toContain(
      'pnpm run dev --ignore-lock --host 127.0.0.1 --port 3000',
    );
    expect(renderPlaywrightConfig('npm', frameworkAdapters.astro.playwrightServer)).toContain(
      'npm run dev -- --ignore-lock --host 127.0.0.1 --port 3000',
    );
  });
});

describe('React Router starter cleanup', () => {
  it('removes the upstream Docker files', async () => {
    const executor = new DryRunExecutor();
    const options: CreateOptions = {
      targetDir: 'my-app',
      framework: 'react-router',
      router: 'none',
      packageManager: 'npm',
      ssr: true,
      unit: false,
      e2e: false,
      commitlint: false,
      ci: false,
      motion: false,
      query: false,
      yes: true,
      dryRun: true,
      skipInstall: false,
      shadcnArgs: [],
      mcp: false,
    };
    await reactRouterAdapter.writeAppShell('my-app', executor, 'lucide', options);

    expect(executor.operations).toContain(`remove ${path.join('my-app', 'Dockerfile')}`);
    expect(executor.operations).toContain(`remove ${path.join('my-app', '.dockerignore')}`);
  });
});

describe('framework capability validation', () => {
  it('preserves the SSR and adapter validation message', () => {
    expect(() => validateFrameworkOptions(frameworkAdapters.next, 'npm', { ssr: true })).toThrowError(
      new Error('--ssr and --adapter are only available when --framework astro or react-router is selected.')
    );
  });

  it('preserves the combined SSR and adapter error for frameworks without rendering', () => {
    expect(() => validateFrameworkOptions(frameworkAdapters.next, 'npm', { adapter: 'node' })).toThrow(
      '--ssr and --adapter are only available when --framework astro or react-router is selected.',
    );
  });

  it('preserves the Astro package manager validation message', () => {
    expect(() => validateFrameworkOptions(frameworkAdapters.astro, 'bun', {})).toThrowError(
      new Error('Astro scaffolding is not available with bun yet. Use npm or pnpm.')
    );
  });

  it('uses adapter capabilities in package manager validation', () => {
    const npmOnlyAdapter = {
      ...frameworkAdapters.astro,
      capabilities: { ...frameworkAdapters.astro.capabilities, packageManagers: ['npm'] as const },
    };
    expect(() => validateFrameworkOptions(npmOnlyAdapter, 'pnpm', {})).toThrowError(
      new Error('Astro scaffolding is not available with pnpm yet. Use npm.')
    );
  });

  it('uses the adapter label in server adapter validation', () => {
    expect(() => resolveServerAdapter(frameworkAdapters.astro, 'invalid')).toThrowError(
      new Error('Unsupported Astro adapter "invalid". Use node, vercel, netlify, cloudflare.')
    );
  });

  it('accepts supported framework and package manager combinations', () => {
    expect(() => validateFrameworkOptions(frameworkAdapters.next, 'bun', {})).not.toThrow();
    expect(() => validateFrameworkOptions(frameworkAdapters.astro, 'pnpm', { ssr: true })).not.toThrow();
    expect(() => validateFrameworkOptions(frameworkAdapters['react-router'], 'npm', { ssr: false })).not.toThrow();
    expect(() => validateFrameworkOptions(frameworkAdapters['react-router'], 'npm', { adapter: 'node' })).toThrow(
      '--adapter is only available when --framework astro is selected.',
    );
  });
});

import type { AstroServerAdapter, PackageManager } from '../types.js';
import { routerChoices, type RouterChoice } from '../routers.js';
import { frameworkRegistry } from './registry.js';
import type { FrameworkAdapter } from './types.js';

function formatChoices(values: readonly string[]) {
  if (values.length < 2) return values[0] ?? '';
  if (values.length === 2) return `${values[0]} or ${values[1]}`;
  return `${values.slice(0, -1).join(', ')}, or ${values.at(-1)}`;
}

/** Stops before anything is written: Astro's own commands refuse an older Node. */
export function assertFrameworkNodeVersion(
  adapter: Pick<FrameworkAdapter, 'label' | 'minimumNode'>,
  nodeVersion = process.versions.node,
) {
  if (adapter.minimumNode === undefined) return;

  const current = nodeVersion.split('.').map((part) => Number.parseInt(part, 10));
  const minimum = adapter.minimumNode.split('.').map(Number);
  const index = minimum.findIndex((part, position) => part !== current[position]);
  if (index === -1 || current[index] > minimum[index]) return;

  throw new Error(
    `${adapter.label} needs Node ${adapter.minimumNode} or newer, and this is Node ${nodeVersion}. Install the latest Node 22 or 24, or choose another framework.`,
  );
}

export function validateFrameworkOptions(
  adapter: FrameworkAdapter,
  packageManager: PackageManager,
  flags: { ssr?: boolean; adapter?: string; router?: string },
) {
  if (
    flags.router !== undefined &&
    !routerChoices.includes(flags.router as RouterChoice)
  ) {
    throw new Error(
      `Unsupported router "${flags.router}". Use ${formatChoices(routerChoices)}.`,
    );
  }
  if (
    flags.router !== undefined &&
    flags.router !== 'none' &&
    !adapter.capabilities.routers.includes(flags.router as RouterChoice)
  ) {
    const frameworks = frameworkRegistry
      .filter((item) =>
        item.capabilities.routers.includes(flags.router as RouterChoice),
      )
      .map((item) => item.id);
    throw new Error(
      `--router is only available when --framework ${formatChoices(frameworks)} is selected.`,
    );
  }
  if (
    !adapter.capabilities.rendering?.ssr &&
    (flags.ssr !== undefined || flags.adapter !== undefined)
  ) {
    const frameworks = frameworkRegistry
      .filter((item) => item.capabilities.rendering?.ssr)
      .map((item) => item.id);
    throw new Error(
      `--ssr and --adapter are only available when --framework ${formatChoices(frameworks)} is selected.`,
    );
  }
  if (
    adapter.capabilities.rendering?.ssr &&
    flags.adapter !== undefined &&
    (adapter.capabilities.rendering.adapters?.length ?? 0) === 0
  ) {
    const frameworks = frameworkRegistry
      .filter(
        (item) => (item.capabilities.rendering?.adapters?.length ?? 0) > 0,
      )
      .map((item) => item.id);
    throw new Error(
      `--adapter is only available when --framework ${formatChoices(frameworks)} is selected.`,
    );
  }
  if (!adapter.capabilities.packageManagers.includes(packageManager)) {
    throw new Error(
      `${adapter.label} scaffolding is not available with ${packageManager} yet. Use ${formatChoices(adapter.capabilities.packageManagers)}.`,
    );
  }
}

export function resolveServerAdapter(
  adapter: FrameworkAdapter,
  value?: string,
) {
  if (value === undefined) return undefined;
  const allowed = adapter.capabilities.rendering?.adapters ?? [];
  if (!allowed.includes(value as AstroServerAdapter)) {
    throw new Error(
      `Unsupported ${adapter.label} adapter "${value}". Use ${allowed.join(', ')}.`,
    );
  }
  return value as AstroServerAdapter;
}

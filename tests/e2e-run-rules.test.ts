import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

// @ts-expect-error -- plain .mjs script without type declarations
import { buildReport, decideRetry, describeFailures } from '../scripts/e2e-run-rules.mjs';

const NO_RUNNER = 'The job was not acquired by Runner of type hosted even after multiple attempts';
const base = { runUrl: 'https://example.test/run', today: '2026-12-21', ongoing: false };

describe('decideRetry', () => {
  it('retries the first failed nightly, once', () => {
    expect(decideRetry({ event: 'schedule', attempt: 1, conclusion: 'failure' }).retry).toBe(true);
    expect(decideRetry({ event: 'schedule', attempt: 2, conclusion: 'failure' }).retry).toBe(false);
  });

  it('ignores runs that did not fail or were started by hand', () => {
    expect(decideRetry({ event: 'schedule', attempt: 1, conclusion: 'success' }).retry).toBe(false);
    expect(decideRetry({ event: 'schedule', attempt: 1, conclusion: 'cancelled' }).retry).toBe(false);
    expect(decideRetry({ event: 'workflow_dispatch', attempt: 1, conclusion: 'failure' }).retry).toBe(false);
  });

  it('retries a pull request only while the commit is still its head', () => {
    const run = { event: 'pull_request', attempt: 1, conclusion: 'failure', headSha: 'aaa' };
    expect(decideRetry({ ...run, openPullHeads: ['aaa', 'bbb'] }).retry).toBe(true);
    expect(decideRetry({ ...run, openPullHeads: ['bbb'] }).retry).toBe(false);
  });
});

describe('nightly report', () => {
  it('lists failed jobs without the summary job or unfinished ones', () => {
    const failures = describeFailures([
      { name: 'ok', conclusion: 'success' },
      { name: 'off', conclusion: 'skipped' },
      { name: 'e2e-ok', conclusion: 'failure' },
      { name: 'nightly failure report', conclusion: null },
      { name: 'mac', conclusion: 'cancelled', annotations: [NO_RUNNER] },
      { name: 'vite', conclusion: 'failure', annotations: ['Process completed with exit code 1.'] },
    ]);
    expect(failures).toEqual([
      { name: 'mac', conclusion: 'cancelled', noRunner: true },
      { name: 'vite', conclusion: 'failure', noRunner: false },
    ]);
  });

  it('separates a runner shortage from a job that ran and failed', () => {
    const mac = { name: 'mac', conclusion: 'cancelled', noRunner: true };
    const vite = { name: 'vite', conclusion: 'failure', noRunner: false };

    expect(buildReport({ ...base, failures: [mac] })).toContain('no scenario failed');
    const mixed = buildReport({ ...base, failures: [mac, vite], ongoing: true });
    expect(mixed).toContain('Still failing on 2026-12-21.');
    expect(mixed).toContain('ran and failed');
    expect(mixed).toContain('- `mac`: no runner assigned');
    expect(mixed).toContain('- `vite`: failure');
  });

  it('still reports when no failed job could be read', () => {
    expect(buildReport({ ...base, failures: [] })).toContain('could not be identified');
  });
});

describe('E2E retry workflow', () => {
  const read = (file: string) => readFileSync(path.join(process.cwd(), '.github', 'workflows', file), 'utf8');

  it('follows the E2E workflow by name and never checks out pull request code', () => {
    const retry = read('e2e-retry.yml');
    expect(read('e2e.yml')).toMatch(/^name: E2E$/m);
    expect(retry).toContain('workflows: [E2E]');
    expect(retry).not.toMatch(/^\s+ref:/m);
  });

  it('leaves the first failed nightly attempt to the retry', () => {
    expect(read('e2e.yml')).toContain('github.run_attempt > 1 && (needs.scenario.result');
  });
});

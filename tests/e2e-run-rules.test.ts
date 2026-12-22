import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

// @ts-expect-error -- plain .mjs script without type declarations
import { buildReport, decideRetry, describeFailures } from '../scripts/e2e-run-rules.mjs';

const NO_RUNNER = 'The job was not acquired by Runner of type hosted even after multiple attempts';
const base = { runUrl: 'https://example.test/run', today: '2026-12-21', ongoing: false };

describe('decideRetry', () => {
  it('retries the first failed nightly, once', () => {
    const nightly = { workflow: 'E2E', event: 'schedule', conclusion: 'failure', failures: [{ noRunner: true }] };
    expect(decideRetry({ ...nightly, attempt: 1 }).retry).toBe(true);
    expect(decideRetry({ ...nightly, attempt: 2 }).retry).toBe(false);
  });

  it('ignores runs that did not fail or were started by hand', () => {
    expect(decideRetry({ event: 'schedule', attempt: 1, conclusion: 'success' }).retry).toBe(false);
    expect(decideRetry({ event: 'schedule', attempt: 1, conclusion: 'cancelled' }).retry).toBe(false);
    expect(decideRetry({ event: 'workflow_dispatch', attempt: 1, conclusion: 'failure' }).retry).toBe(false);
  });

  it('retries a pull request only while the commit is still its head', () => {
    const run = { workflow: 'E2E', event: 'pull_request', attempt: 1, conclusion: 'failure', headSha: 'aaa' };
    expect(decideRetry({ ...run, openPullHeads: ['aaa', 'bbb'] }).retry).toBe(true);
    expect(decideRetry({ ...run, openPullHeads: ['bbb'] }).retry).toBe(false);
  });

  describe('on a pull request', () => {
    const run = { event: 'pull_request', conclusion: 'failure', headSha: 'aaa', openPullHeads: ['aaa'] };
    const starved = [{ noRunner: true }, { noRunner: true }];
    const mixed = [{ noRunner: true }, { noRunner: false }];

    it.each(['E2E', 'CI'])('retries %s twice when no failed job got a runner', (workflow) => {
      const retry = (attempt: number) => decideRetry({ ...run, workflow, attempt, failures: starved }).retry;
      expect([retry(1), retry(2), retry(3)]).toEqual([true, true, false]);
    });

    it('retries a real E2E failure once', () => {
      const retry = (attempt: number) => decideRetry({ ...run, workflow: 'E2E', attempt, failures: mixed }).retry;
      expect([retry(1), retry(2)]).toEqual([true, false]);
    });

    it('never retries CI when a job ran and failed, or the cause is unknown', () => {
      expect(decideRetry({ ...run, workflow: 'CI', attempt: 1, failures: mixed }).retry).toBe(false);
      expect(decideRetry({ ...run, workflow: 'CI', attempt: 1, failures: [] }).retry).toBe(false);
    });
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

describe('retry workflow', () => {
  const read = (file: string) => readFileSync(path.join(process.cwd(), '.github', 'workflows', file), 'utf8');

  it('follows both workflows by name and never checks out pull request code', () => {
    const retry = read('e2e-retry.yml');
    expect(read('e2e.yml')).toMatch(/^name: E2E$/m);
    expect(read('ci.yml')).toMatch(/^name: CI$/m);
    expect(retry).toContain('workflows: [E2E, CI]');
    expect(retry).toContain('run_attempt < 3');
    expect(retry).not.toMatch(/^\s+ref:/m);
  });

  it('leaves the first failed nightly attempt to the retry', () => {
    expect(read('e2e.yml')).toContain('github.run_attempt > 1 && (needs.scenario.result');
  });
});

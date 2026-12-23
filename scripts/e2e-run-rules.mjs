// Decides what a finished E2E or CI run deserves: a retry, an issue, or nothing.
//
// Why retries exist: between 2026-11-30 and 2026-12-21 ten nightlies failed and
// no purrfold bug was found behind them. Six were macOS jobs GitHub never
// assigned a runner to; the rest were registry, network or npm install failures.
// All of them opened or fed an issue blaming "upstream drift".
//
// Kept separate from the runner (scripts/e2e-run.mjs) so it is unit-testable,
// following the split between changeset-rules.mjs and changeset-guard.mjs.

/** One automatic retry. A second failure is a signal, not noise. */
export const MAX_ATTEMPTS = 2;

/**
 * A pull request run whose failed jobs never got a runner executed nothing, so
 * retrying it hides nothing. On 2026-12-22 one needed three attempts.
 */
export const MAX_NO_RUNNER_ATTEMPTS = 3;

/** The only workflow whose real failures are retried: it depends on upstream tools. */
const E2E_WORKFLOW = 'E2E';

/** Annotation GitHub leaves on a job that no hosted runner ever picked up. */
const NO_RUNNER = /not acquired by Runner/i;

/** Summary jobs mirror the failure of another job, so listing them is noise. */
const SUMMARY_JOBS = new Set(['e2e-ok']);

/**
 * CI is deterministic: a unit test that fails and then passes is a flaky test,
 * and retrying it would hide that. So CI is retried only for missing runners.
 *
 * @param {{ workflow?: string, failures?: { noRunner: boolean }[], event?: string, attempt?: number, conclusion?: string, headSha?: string, openPullHeads?: string[] }} run
 * @returns {{ retry: boolean, reason: string }}
 */
export function decideRetry({ workflow, failures = [], event, attempt = 1, conclusion, headSha, openPullHeads = [] } = {}) {
  if (conclusion !== 'failure') return { retry: false, reason: `run concluded ${conclusion}` };
  if (event === 'schedule' && workflow === E2E_WORKFLOW) {
    return attempt < MAX_ATTEMPTS
      ? { retry: true, reason: 'first failed nightly attempt' }
      : { retry: false, reason: `attempt ${attempt} already was the retry` };
  }
  if (event !== 'pull_request') return { retry: false, reason: `${event} runs are not retried` };

  const noRunner = failures.length > 0 && failures.every((failure) => failure.noRunner);
  if (!noRunner && workflow !== E2E_WORKFLOW) {
    return { retry: false, reason: `a ${workflow} job ran and failed, or its cause could not be read` };
  }
  if (attempt >= (noRunner ? MAX_NO_RUNNER_ATTEMPTS : MAX_ATTEMPTS)) {
    return { retry: false, reason: `no retries left after attempt ${attempt}` };
  }

  // Both workflows cancel in-progress runs of the same ref. Re-running a superseded commit
  // would therefore cancel the run of the commit that replaced it.
  return openPullHeads.includes(headSha)
    ? { retry: true, reason: noRunner ? 'no failed job got a runner' : 'first failed attempt on the current pull request head' }
    : { retry: false, reason: 'the commit is no longer the head of an open pull request' };
}

/**
 * @param {{ name: string, conclusion: string | null, annotations?: string[] }[]} jobs
 */
export function describeFailures(jobs) {
  return jobs
    .filter(({ name, conclusion }) => conclusion && !['success', 'skipped'].includes(conclusion) && !SUMMARY_JOBS.has(name))
    .map(({ name, conclusion, annotations = [] }) => ({
      name,
      conclusion,
      noRunner: annotations.some((message) => NO_RUNNER.test(message)),
    }));
}

/**
 * @param {{ failures: { name: string, noRunner: boolean, conclusion: string | null }[], runUrl: string, today: string, ongoing: boolean, note?: string }} input
 */
export function buildReport({ failures, runUrl, today, ongoing, note }) {
  const real = failures.filter((failure) => !failure.noRunner);
  let cause = 'The failed jobs could not be identified; check the run.';
  if (failures.length > 0 && real.length === 0) {
    cause = 'GitHub never assigned a runner to these jobs, so no scenario failed.';
  } else if (real.length > 0) {
    cause = 'At least one job ran and failed: read its log. Upstream drift, a registry or network incident, and a purrfold bug are all possible.';
  }

  return [
    ongoing ? `Still failing on ${today}.` : 'The nightly CLI E2E run failed.',
    ...(note ? [note] : []),
    cause,
    ...(failures.length > 0
      ? [failures.map(({ name, noRunner, conclusion }) => `- \`${name}\`: ${noRunner ? 'no runner assigned' : conclusion}`).join('\n')]
      : []),
    `Run: ${runUrl}`,
  ].join('\n\n');
}

#!/usr/bin/env node
// Acts on a finished E2E or CI run through the `gh` CLI. The decisions live in
// scripts/e2e-run-rules.mjs so they can be unit-tested.
//
// Every command writes to GitHub: do not run it locally against a real run.
//
// Usage:
//   node scripts/e2e-run.mjs retry      (.github/workflows/e2e-retry.yml)
//   node scripts/e2e-run.mjs report     (nightly-report job in e2e.yml)
//   node scripts/e2e-run.mjs recovered  (nightly-report job in e2e.yml)
//
// Needs GH_TOKEN, GITHUB_REPOSITORY, GITHUB_SERVER_URL and RUN_ID.

import { execFileSync } from 'node:child_process';

import { buildReport, decideRetry, describeFailures } from './e2e-run-rules.mjs';

const { GITHUB_REPOSITORY: repo, GITHUB_SERVER_URL: server = 'https://github.com', RUN_ID: runId } = process.env;
if (!repo || !runId) throw new Error('GITHUB_REPOSITORY and RUN_ID are required.');

const runUrl = `${server}/${repo}/actions/runs/${runId}`;
const today = new Date().toISOString().slice(0, 10);

const gh = (...args) => execFileSync('gh', args, { encoding: 'utf8' }).trim();
const api = (path) => JSON.parse(gh('api', path));
/** One compact JSON value per line, across every page. */
const apiLines = (path, jq) =>
  gh('api', '--paginate', path, '--jq', `${jq} | tojson`)
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line));

function openIssue() {
  return gh(
    'issue', 'list', '--repo', repo, '--state', 'open',
    '--search', 'in:title "Nightly E2E failure"',
    '--json', 'number', '--jq', '.[0].number // empty'
  );
}

function collectFailures() {
  // The report must go out even when the details cannot be read.
  try {
    const jobs = apiLines(
      `repos/${repo}/actions/runs/${runId}/jobs?filter=latest&per_page=100`,
      '.jobs[] | {id, name, conclusion}'
    );
    const failed = new Set(describeFailures(jobs).map((failure) => failure.name));
    return describeFailures(
      jobs
        .filter((job) => failed.has(job.name))
        .map((job) => ({
          ...job,
          annotations: api(`repos/${repo}/check-runs/${job.id}/annotations`).map(({ message }) => message),
        }))
    );
  } catch (error) {
    console.error(`Could not read the failed jobs: ${error.message}`);
    return [];
  }
}

function report(note) {
  const existing = openIssue();
  const body = buildReport({ failures: collectFailures(), runUrl, today, ongoing: Boolean(existing), note });
  if (existing) gh('issue', 'comment', existing, '--repo', repo, '--body', body);
  else gh('issue', 'create', '--repo', repo, '--title', `Nightly E2E failure (${today})`, '--body', body);
}

function recovered() {
  const existing = openIssue();
  if (!existing) return;
  gh('issue', 'comment', existing, '--repo', repo, '--body', `Recovered on ${today}. Run: ${runUrl}`);
  gh('issue', 'close', existing, '--repo', repo);
}

function retry() {
  const run = api(`repos/${repo}/actions/runs/${runId}`);
  const openPullHeads =
    run.event === 'pull_request'
      ? apiLines(`repos/${repo}/pulls?state=open&per_page=100`, '.[] | .head.sha')
      : [];
  const decision = decideRetry({
    workflow: run.name,
    failures: run.conclusion === 'failure' ? collectFailures() : [],
    event: run.event,
    attempt: run.run_attempt,
    conclusion: run.conclusion,
    headSha: run.head_sha,
    openPullHeads,
  });
  console.log(`${decision.retry ? 'Retrying' : 'Not retrying'}: ${decision.reason}.`);
  if (!decision.retry) return;

  try {
    gh('run', 'rerun', runId, '--failed', '--repo', repo);
  } catch (error) {
    // Nobody else reports a first attempt, so a retry that never starts must.
    if (run.event === 'schedule') report('The automatic retry could not be started.');
    throw error;
  }
}

const commands = { retry, report: () => report(), recovered };
const command = commands[process.argv[2]];
if (!command) throw new Error(`Usage: e2e-run.mjs ${Object.keys(commands).join('|')}`);
command();

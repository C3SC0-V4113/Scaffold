# ADR-0009: Raise the Node floor within Node 22

**Status**: Accepted
**Date**: 2026-12-22
**Supersedes**: [ADR-0001](0001-node-engine-floor.md)

## Context

`@inquirer/prompts` 9 and later need Node `^22.22.2 || ^24.15.0 || >=26.0.0`. Staying on 8.x kept Node 22.13.0 supported, but only on paper: `lint-staged`, installed in every generated app, already needs 22.22.1. Node 22.13.0 is from January 2025 and misses later security releases.

Astro needs 22.23.4, above any floor the CLI itself has a reason to set.

## Decision

Set `engines.node` to `^22.22.2 || ^24.15.0 || >=26.0.0`, the range of the strictest runtime dependency. Node 22 stays supported.

A framework that needs a newer Node declares it in `nodeMinimums` in `src/versions.json`. purrfold checks it as soon as the framework is known and stops before writing files.

## Consequences

**Good**: the published range is true for the CLI and its dependencies, and Astro users on an older Node get a clear message instead of a broken app.

**Bad**: Node 22.13 to 22.22.1, 24.0 to 24.14, and the end-of-life 23 and 25 lines now get an engine warning.

**Mitigation**: the `node-floor` CI job installs the packed CLI on exactly 22.22.2 with strict engines, so a dependency that raises its minimum fails there. The E2E harness fails when `nodeMinimums` no longer matches the framework.

---
'purrfold': minor
---

Pin Motion for React 15 in generated apps, up from 14. Projects generated with `--motion` now install the new major. The generated motion wrapper needs no changes: Motion 15 now renders its `opacity: 0` initial state as `0.001` on mount, which looks the same, and the SVG and lazy-loaded layout/drag changes do not apply to it.

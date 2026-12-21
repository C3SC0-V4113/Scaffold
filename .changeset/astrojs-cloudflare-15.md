---
'purrfold': minor
---

Pin `@astrojs/cloudflare` 15 in generated Astro apps that use the Cloudflare adapter, up from 14. The adapter now writes the built Worker to `.cloudflare/`, so generated apps keep that folder out of Git, ESLint, Prettier, and React Doctor; without this, `check` failed after a build. Version 15 reads `cloudflare.config.ts` instead of a Wrangler file and deploys with `cf` instead of `wrangler`.

This Astro site hosts the studio homepage and project index at popcornnn.xyz.

- Run `pnpm verify` to build, preview and check every plate in headless Chrome for Testing. Inspect contact sheets and the JSON report under `/tmp/popcornnn-site-verify/`.
- Reproduce a plate with `?plate=02&freeze=1` or use its ID. Freeze covers animation clocks, Three.js idle loops and CSS transitions.
- Check English and Chinese on desktop and mobile for overflow, WebGL errors and missing assets.
- Cloudflare Pages builds `main` with `pnpm build` and serves `dist/`.

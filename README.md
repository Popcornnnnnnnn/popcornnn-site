# Popcornnn — Personal Studio

**English** · [简体中文](README.zh-CN.md)

Personal studio homepage and public project index for **Weizhi Wang** (`@Popcornnnnnnnn`) at [popcornnn.xyz](https://popcornnn.xyz).

Built with Astro 5, Tailwind CSS v4, and self-hosted variable typography (`Fraunces`, `Inter`, `JetBrains Mono`), pairing a static project catalog with a live browser fetch from [`https://brief.popcornnn.xyz/feed.json`](https://brief.popcornnn.xyz/feed.json).

## Local Development

```sh
pnpm install
pnpm dev
```

Build production output:

```sh
pnpm build
```

## Verify

Run the automated plate verification harness across EN (`/`) and ZH (`/zh/`) on desktop (`1440×900`) and mobile (`390×844`):

```sh
pnpm verify
```

It builds the site, serves `dist/` via `astro preview` on a free local port, visits every plate with `?plate=NN&freeze=1` in headless Chrome for Testing, asserts zero console/page errors, zero same-origin asset failures, zero horizontal overflow, and healthy WebGL contexts, and writes screenshots, contact sheets, and a JSON report to `/tmp/popcornnn-site-verify/<timestamp>/`.

Optional URL query parameters (no effect when omitted):
- `?plate=NN` (or `?plate=<id>`, e.g. `?plate=02` / `?plate=phone3d`) jumps directly to that plate.
- `?freeze=1` freezes animation clocks, Three.js idle loops, and CSS animations/transitions for deterministic screenshots.

## Deployment (Cloudflare Pages)

- **Production branch:** `main`
- **Build command:** `pnpm build`
- **Build output directory:** `dist`
- **Environment variables:** `NODE_VERSION=22`, `PNPM_VERSION=12`, `SITE_URL=https://popcornnn.xyz`

## License

MIT — see [LICENSE](LICENSE).

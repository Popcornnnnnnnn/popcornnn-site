# Popcornnn — 个人工作室

[English](README.md) · **简体中文**

**Weizhi Wang**（`@Popcornnnnnnnn`）的个人工作室主页与公开项目索引，站点地址：[popcornnn.xyz](https://popcornnn.xyz)。

基于 Astro 5、Tailwind CSS v4 与本地托管的可变字体（`Fraunces`、`Inter`、`JetBrains Mono`）构建，将静态项目目录与浏览器实时拉取的 [`https://brief.popcornnn.xyz/feed.json`](https://brief.popcornnn.xyz/feed.json) 结合展示。

## 本地开发

```sh
pnpm install
pnpm dev
```

构建生产环境产物：

```sh
pnpm build
```

## Verify

在桌面端（`1440×900`）与移动端（`390×844`）自动校验英文（`/`）与中文（`/zh/`）全部展板：

```sh
pnpm verify
```

脚本会先执行 `pnpm build`，在随机空闲端口启动本地 `astro preview`，通过无头 Chrome for Testing 依次访问每块展板的 `?plate=NN&freeze=1`，校验零控制台/页面报错、零同源资源（GLB / 图片 / 字体）失败、零横向溢出及 WebGL 上下文健康，并将单板截图、拼图总览与 JSON 报告输出到 `/tmp/popcornnn-site-verify/<timestamp>/`。

可选页面调试参数（缺省时无任何影响）：
- `?plate=NN`（或 `?plate=<id>`，如 `?plate=02` / `?plate=phone3d`）：直接定位到对应展板。
- `?freeze=1`：冻结动画时钟、Three.js 空闲循环与 CSS 动画/过渡，便于确定性截图比对。

## 部署（Cloudflare Pages）

- **生产分支：** `main`
- **构建命令：** `pnpm build`
- **输出目录：** `dist`
- **环境变量：** `NODE_VERSION=22`、`PNPM_VERSION=12`、`SITE_URL=https://popcornnn.xyz`

## 许可证

MIT — 详见 [LICENSE](LICENSE)。

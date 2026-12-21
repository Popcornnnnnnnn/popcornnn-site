#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

SKIP_BUILD=0
PASS_ARGS=()
for arg in "$@"; do
  if [[ "$arg" == "--skip-build" ]]; then
    SKIP_BUILD=1
  else
    PASS_ARGS+=("$arg")
  fi
done

STAMP="$(date +%Y%m%d-%H%M%S)"
OUT_DIR="/tmp/popcornnn-site-verify/${STAMP}"
if [[ -e "$OUT_DIR" ]]; then
  OUT_DIR="${OUT_DIR}-$$"
fi
mkdir -p "$OUT_DIR"

if [[ "$SKIP_BUILD" -eq 0 ]]; then
  echo "==> Building production bundle (pnpm build)..."
  pnpm build
fi

PORT="$(node -e "
const net = require('node:net');
const s = net.createServer();
s.listen(0, '127.0.0.1', () => {
  console.log(s.address().port);
  s.close();
});
")"

PREVIEW_LOG="${OUT_DIR}/astro-preview.log"
PREVIEW_PID=""

cleanup() {
  if [[ -n "$PREVIEW_PID" ]]; then
    pkill -TERM -P "$PREVIEW_PID" 2>/dev/null || true
    kill "$PREVIEW_PID" 2>/dev/null || true
    wait "$PREVIEW_PID" 2>/dev/null || true
  fi
}
trap cleanup EXIT INT TERM

echo "==> Starting astro preview on http://127.0.0.1:${PORT} ..."
"$ROOT_DIR/node_modules/.bin/astro" preview --host 127.0.0.1 --port "$PORT" >"$PREVIEW_LOG" 2>&1 &
PREVIEW_PID=$!

READY=0
for _ in $(seq 1 75); do
  if ! kill -0 "$PREVIEW_PID" 2>/dev/null; then
    echo "astro preview exited unexpectedly. Log:" >&2
    cat "$PREVIEW_LOG" >&2
    exit 1
  fi
  if curl -sf "http://127.0.0.1:${PORT}/" >/dev/null 2>&1; then
    READY=1
    break
  fi
  sleep 0.2
done

if [[ "$READY" -ne 1 ]]; then
  echo "Timed out waiting for astro preview on port ${PORT}. Log:" >&2
  cat "$PREVIEW_LOG" >&2
  exit 1
fi

echo "==> Running headless plate verification (output: ${OUT_DIR})..."
if [[ "${#PASS_ARGS[@]}" -gt 0 ]]; then
  node "$ROOT_DIR/scripts/verify-plates.mjs" \
    --base-url "http://127.0.0.1:${PORT}" \
    --out-dir "$OUT_DIR" \
    "${PASS_ARGS[@]}"
else
  node "$ROOT_DIR/scripts/verify-plates.mjs" \
    --base-url "http://127.0.0.1:${PORT}" \
    --out-dir "$OUT_DIR"
fi

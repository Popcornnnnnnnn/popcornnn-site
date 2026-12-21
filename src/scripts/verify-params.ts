/**
 * Client-side deep-state URL parameters for deterministic verification.
 * Zero effect when query parameters are absent.
 * - `?plate=NN` (1-based index, e.g. `01`..`11`, or `data-plate-id` slug)
 * - `?freeze=1` (freezes rAF clocks, Three.js animation loops, and CSS animations/transitions)
 */

let cachedFreeze: boolean | null = null;

function readSearchParams(): URLSearchParams | null {
  if (typeof window === 'undefined' || !window.location.search) return null;
  return new URLSearchParams(window.location.search);
}

export function isAnimationFrozen(): boolean {
  if (cachedFreeze !== null) return cachedFreeze;
  const params = readSearchParams();
  cachedFreeze = params?.get('freeze') === '1';
  return cachedFreeze;
}

export function applyVerifyFreezeClass(): boolean {
  const frozen = isAnimationFrozen();
  if (frozen && typeof document !== 'undefined') {
    document.documentElement.classList.add('verify-freeze');
    document.documentElement.dataset.verifyFreeze = '1';
  }
  return frozen;
}

export function resolveRequestedPlateIndex(plates: readonly HTMLElement[]): number | null {
  const raw = readSearchParams()?.get('plate')?.trim();
  if (!raw || !plates.length) return null;

  if (/^\d+$/.test(raw)) {
    const oneBased = Number.parseInt(raw, 10);
    if (oneBased >= 1 && oneBased <= plates.length) {
      return oneBased - 1;
    }
    return null;
  }

  const slug = raw.toLowerCase();
  const idx = plates.findIndex((p) => (p.dataset.plateId || '').toLowerCase() === slug);
  return idx >= 0 ? idx : null;
}

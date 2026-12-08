// Shared high-frequency scroll state read directly inside R3F useFrame loops
// without causing React tree re-renders on every animation frame.

export const scrollState = {
  /** Normalized full-page scroll progress [0..1] */
  progress: 0,
  /** Smoothed scroll velocity */
  velocity: 0,
  /** Pointer normalized coordinates [-1..1] for subtle parallax */
  pointerX: 0,
  pointerY: 0,
  /** Current active chapter index 0..5 */
  activeChapter: 0,
};

type ChapterListener = (chapterIndex: number) => void;
const listeners = new Set<ChapterListener>();

export function setActiveChapter(index: number) {
  if (scrollState.activeChapter !== index) {
    scrollState.activeChapter = index;
    listeners.forEach((cb) => cb(index));
  }
}

export function subscribeChapter(cb: ChapterListener): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

/** Smooth clamp helper */
export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

/** Remap value from [inMin, inMax] -> [0, 1] smoothly */
export function rangeProgress(value: number, inMin: number, inMax: number): number {
  return clamp01((value - inMin) / (inMax - inMin));
}

/** Hermite smoothstep interpolation */
export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

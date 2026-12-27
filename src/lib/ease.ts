/** Exact cubic-bezier(x1, y1, x2, y2) easing evaluator for GSAP. */
export function createCubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const sampleX = (t: number) =>
    3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
  const sampleY = (t: number) =>
    3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;

  return (progress: number) => {
    if (progress <= 0) return 0;
    if (progress >= 1) return 1;
    let low = 0;
    let high = 1;
    let mid = progress;
    for (let i = 0; i < 12; i++) {
      mid = (low + high) * 0.5;
      if (sampleX(mid) < progress) {
        low = mid;
      } else {
        high = mid;
      }
    }
    return sampleY(mid);
  };
}

export const EASE_SMOOTH = createCubicBezier(0.32, 0.72, 0, 1);

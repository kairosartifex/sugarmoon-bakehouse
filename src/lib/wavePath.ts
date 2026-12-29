export interface WavePoint {
  x: number;
  y: number;
}

export const BASE_ORGANIC_POINTS: WavePoint[] = [
  { x: 0, y: 155 },
  { x: 75, y: 58 },
  { x: 165, y: 185 },
  { x: 255, y: 74 },
  { x: 315, y: 82 },
  { x: 375, y: 16 },
  { x: 465, y: 204 },
  { x: 560, y: 52 },
  { x: 645, y: 144 },
  { x: 745, y: 142 },
  { x: 825, y: 54 },
  { x: 920, y: 146 },
  { x: 995, y: 76 },
  { x: 1090, y: 174 },
  { x: 1245, y: 72 },
  { x: 1375, y: 182 },
];

/** Builds a C1-continuous, 2x-tiled organic wave path for seamless scroll scrubbing. */
export function buildOrganicWavePath(
  points: WavePoint[] = BASE_ORGANIC_POINTS,
  periodWidth = 1440,
  height = 220,
  invert = false
) {
  const n = points.length;
  const mapped = points.map((p) => ({
    x: p.x,
    y: invert ? height - p.y : p.y,
  }));

  const extended: WavePoint[] = [];
  for (let rep = 0; rep < 2; rep++) {
    for (let i = 0; i < n; i++) {
      extended.push({
        x: mapped[i].x + rep * periodWidth,
        y: mapped[i].y,
      });
    }
  }
  extended.push({ x: periodWidth * 2, y: mapped[0].y });

  const totalPts = extended.length;
  const clampY = (y: number) => Math.max(2, Math.min(height - 2, y));

  const getTangent = (idx: number) => {
    const prev =
      idx === 0
        ? { x: mapped[n - 1].x - periodWidth, y: mapped[n - 1].y }
        : extended[idx - 1];
    const next =
      idx === totalPts - 1
        ? { x: periodWidth * 2 + mapped[1].x, y: mapped[1].y }
        : extended[idx + 1];
    return {
      x: (next.x - prev.x) / 6,
      y: (next.y - prev.y) / 6,
    };
  };

  const segments: string[] = [`M${extended[0].x},${extended[0].y}`];
  for (let i = 0; i < totalPts - 1; i++) {
    const p0 = extended[i];
    const p1 = extended[i + 1];
    const t0 = getTangent(i);
    const t1 = getTangent(i + 1);
    const c1x = (p0.x + t0.x).toFixed(1);
    const c1y = clampY(p0.y + t0.y).toFixed(1);
    const c2x = (p1.x - t1.x).toFixed(1);
    const c2y = clampY(p1.y - t1.y).toFixed(1);
    segments.push(`C${c1x},${c1y} ${c2x},${c2y} ${p1.x},${p1.y}`);
  }

  segments.push(`L${periodWidth * 2},${height + 2} L0,${height + 2} Z`);
  return segments.join(" ");
}

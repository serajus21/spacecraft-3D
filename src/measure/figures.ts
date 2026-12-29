export interface Smoothness {
  /** Pictures per second, on average. */
  average: number;
  /** Pictures per second at the pace of the slowest twentieth of the pictures: how bad the stutter is. */
  slowest: number;
}

/** Works out smoothness from the gaps between pictures, in milliseconds. */
export function smoothness(gaps: readonly number[]): Smoothness {
  if (gaps.length === 0) return { average: 0, slowest: 0 };
  const total = gaps.reduce((sum, gap) => sum + gap, 0);
  const sorted = [...gaps].sort((a, b) => b - a);
  const worst = sorted.slice(0, Math.max(1, Math.round(gaps.length / 20)));
  return {
    average: (1000 * gaps.length) / total,
    slowest: (1000 * worst.length) / worst.reduce((sum, gap) => sum + gap, 0),
  };
}

/** The middle value, which a few odd ones cannot disturb. */
export function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const low = sorted[Math.floor((sorted.length - 1) / 2)];
  const high = sorted[Math.ceil((sorted.length - 1) / 2)];
  return low === undefined || high === undefined ? 0 : (low + high) / 2;
}

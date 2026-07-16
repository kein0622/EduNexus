/**
 * Gini coefficient of a distribution of values (speaking times).
 * 0 = perfectly equal participation, → 1 = one person dominates.
 *
 * Uses the mean-absolute-difference definition:
 *   G = Σ_i Σ_j |x_i - x_j| / (2 n² μ)
 */
export function gini(values: number[]): number {
  const xs = values.filter((v) => v >= 0);
  const n = xs.length;
  if (n === 0) return 0;
  const sum = xs.reduce((a, b) => a + b, 0);
  if (sum === 0) return 0; // nobody has spoken yet → treat as equal
  let absDiff = 0;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      absDiff += Math.abs(xs[i] - xs[j]);
    }
  }
  return absDiff / (2 * n * n * (sum / n));
}

/** Index of the participant who has spoken the least (the one to nudge). */
export function quietestIndex(values: number[]): number {
  let idx = 0;
  for (let i = 1; i < values.length; i++) {
    if (values[i] < values[idx]) idx = i;
  }
  return idx;
}

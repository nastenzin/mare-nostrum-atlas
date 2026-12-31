// SPDX-License-Identifier: GPL-3.0-only
// Adapted 2026-12-27 from irisfeng/global-timeline-map/js/timeaxis.js @ eaf58a0.
// Astronomical years, new bounds, era labels supplied by the UI, ESM export.
/* Non-linear time axis: the deep past is compressed, recent centuries get more room.
   u(year) maps [-2999, 1913] onto [0, 1]; the chronicle shows a zoomable window [u0, u1] of it. */


  const MIN = -2999;
  const MAX = 1913;
  // [year, relative width of the segment that ends at this year]
  const KNOTS = [[MIN, 0], [-999, 1.25], [-499, 0.75], [1, 1.25], [500, 1.05], [1000, 1.05], [1500, 1.15], [1800, 1.1], [MAX, 0.95]];
  const total = KNOTS.reduce((s, k) => s + k[1], 0);
  const cum = [];
  let acc = 0;
  for (const k of KNOTS) { acc += k[1]; cum.push(acc / total); }

  function u(y) {
    y = Math.max(MIN, Math.min(MAX, y));
    for (let i = 1; i < KNOTS.length; i++) {
      if (y <= KNOTS[i][0]) {
        const [y0] = KNOTS[i - 1];
        const t = (y - y0) / (KNOTS[i][0] - y0);
        return cum[i - 1] + t * (cum[i] - cum[i - 1]);
      }
    }
    return 1;
  }
  function inv(v) {
    v = Math.max(0, Math.min(1, v));
    for (let i = 1; i < cum.length; i++) {
      if (v <= cum[i]) {
        const t = (v - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
        return KNOTS[i - 1][0] + t * (KNOTS[i][0] - KNOTS[i - 1][0]);
      }
    }
    return MAX;
  }
  /* Years per unit of u near y — used to pick tick spacing, playback speed and event windows. */
  function density(y) {
    const a = inv(Math.max(0, u(y) - 0.002));
    const b = inv(Math.min(1, u(y) + 0.002));
    return (b - a) / 0.004;
  }
  function clampYear(y) {
    y = Math.round(Math.max(MIN, Math.min(MAX, y)));
    return y === 0 ? 0 : y; // Normalize Math.round(-epsilon) to positive zero.
  }

export { MIN, MAX, u, inv, density, clampYear };

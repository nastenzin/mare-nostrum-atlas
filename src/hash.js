// SPDX-License-Identifier: GPL-3.0-only
// irisfeng/global-timeline-map/js/data.js @ eaf58a0. Extracted 2026-12-27.
  /* Stable small hash for colour jitter */
  function hash(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

export { hash };

/**
 * Pure screen-geometry math (spec.md §4 — formulas & data sources).
 * No rounding happens in this module — every function returns full float
 * precision. Rounding for DISPLAY ONLY happens via `roundHalfUp2`, applied by
 * callers (UI, comparison table, tests) at the point of presentation, per the
 * binding rounding rule in spec §4: "compute in full float precision; round
 * only for display to 2 decimal places, half-up."
 *
 * Formula citations (spec §4):
 * - C4.1/C4.2 width/height: Wikipedia "Display size" + Pythagorean theorem.
 * - C4.3 area: elementary Euclidean geometry (rectangle area = base × height).
 * - C4.4 PPI: Wikipedia "Pixel density" §"Calculation of monitor PPI".
 * - C4.5 unit conversion: 1 inch = exactly 2.54 cm (international yard-and-
 *   pound agreement, 1959; NIST Handbook 44 / SP 811).
 */

/** 1 inch = exactly 2.54 cm (definitional constant, spec §4 C4.5). */
export const IN_TO_CM = 2.54;
/** 1 sq in = exactly 2.54² = 6.4516 sq cm. */
export const IN2_TO_CM2 = IN_TO_CM * IN_TO_CM;

/** Convert inches to centimetres (C4.5). */
export function inToCm(inches: number): number {
  return inches * IN_TO_CM;
}

/** Convert centimetres to inches (C4.5). */
export function cmToIn(cm: number): number {
  return cm / IN_TO_CM;
}

/** Convert square inches to square centimetres (C4.5). */
export function sqInToSqCm(sqIn: number): number {
  return sqIn * IN2_TO_CM2;
}

/** Convert square centimetres to square inches (C4.5). */
export function sqCmToSqIn(sqCm: number): number {
  return sqCm / IN2_TO_CM2;
}

export interface Dimensions {
  widthIn: number;
  heightIn: number;
  widthCm: number;
  heightCm: number;
  areaSqIn: number;
  areaSqCm: number;
}

/**
 * dimensionsFromDiagonal — C4.1 (width), C4.2 (height), C4.3 (area), C4.5 (cm).
 *
 * `width = d·w/√(w²+h²)`, `height = d·h/√(w²+h²)`, `area = width·height`.
 *
 * @param diagonal diagonal length, in inches (caller normalises unit first)
 * @param ratioW aspect-ratio horizontal parts (must be > 0)
 * @param ratioH aspect-ratio vertical parts (must be > 0)
 */
export function dimensionsFromDiagonal(
  diagonal: number,
  ratioW: number,
  ratioH: number,
): Dimensions {
  const hyp = Math.sqrt(ratioW * ratioW + ratioH * ratioH);
  const widthIn = (diagonal * ratioW) / hyp;
  const heightIn = (diagonal * ratioH) / hyp;
  const areaSqIn = widthIn * heightIn;
  return {
    widthIn,
    heightIn,
    widthCm: inToCm(widthIn),
    heightCm: inToCm(heightIn),
    areaSqIn,
    areaSqCm: sqInToSqCm(areaSqIn),
  };
}

/**
 * ppi — C4.4. Pixel density given resolution and diagonal (in inches).
 * `PPI = √(pxW² + pxH²) / d`
 */
export function ppi(pxW: number, pxH: number, diagonalIn: number): number {
  return Math.sqrt(pxW * pxW + pxH * pxH) / diagonalIn;
}

/**
 * Round for DISPLAY ONLY — half-up (round-half-away-from-zero) to 2 decimal
 * places, per spec §4's binding rounding rule. Never call this inside math —
 * only at the point of rendering a number to the user or asserting a §10
 * acceptance pair.
 */
export function roundHalfUp2(value: number): number {
  if (!Number.isFinite(value)) return value;
  const sign = value < 0 ? -1 : 1;
  // Proportional epsilon: a bare `+ Number.EPSILON` is a no-op for values
  // whose ULP exceeds EPSILON (≳100, e.g. cm² areas in the thousands), which
  // would let an exact x.xx5 tie round DOWN, violating the spec §4 half-up
  // rule. Scaling by (1 + EPSILON) keeps the nudge magnitude-relative.
  return (sign * Math.round(Math.abs(value) * 100 * (1 + Number.EPSILON))) / 100;
}

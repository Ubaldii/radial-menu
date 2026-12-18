/**
 * Wheel geometry for an SVG viewBox of 360×360.
 * Kept identical to every other implementation (checked by `npm test`).
 */
export const VIEWBOX = 360;
export const CX = 180;
export const CY = 180;
export const R_INNER = 90;
export const R_OUTER = 165;
const GAP_DEG = 2;

export type Point = [number, number];

function round(v: number): number {
  return +v.toFixed(3);
}

export function polar(r: number, deg: number): Point {
  const a = (deg * Math.PI) / 180;
  return [round(CX + r * Math.cos(a)), round(CY + r * Math.sin(a))];
}

export interface Geometry {
  /** Path of slice `i` (annulus sector, with a small gap on both sides). */
  slice(i: number): string;
  /** Path of the outer arc that highlights slice `i`. */
  arc(i: number): string;
  /** Centre point of slice `i`, where its icon and tooltip sit. */
  center(i: number): Point;
}

/** Slice 0 is centred at the top; the others follow clockwise. */
export function createGeometry(n: number): Geometry {
  const sliceDeg = 360 / n;
  const start = -90 - sliceDeg / 2;
  return {
    slice(i) {
      const a1 = start + i * sliceDeg + GAP_DEG / 2;
      const a2 = start + (i + 1) * sliceDeg - GAP_DEG / 2;
      const large = a2 - a1 > 180 ? 1 : 0;
      const p1 = polar(R_INNER, a1), p2 = polar(R_OUTER, a1);
      const p3 = polar(R_OUTER, a2), p4 = polar(R_INNER, a2);
      return `M${p1}L${p2}A${R_OUTER} ${R_OUTER} 0 ${large} 1 ${p3}` +
             `L${p4}A${R_INNER} ${R_INNER} 0 ${large} 0 ${p1}Z`;
    },
    arc(i) {
      const r = R_OUTER + 6;
      const a1 = start + i * sliceDeg + GAP_DEG / 2 + 1;
      const a2 = start + (i + 1) * sliceDeg - GAP_DEG / 2 - 1;
      const large = a2 - a1 > 180 ? 1 : 0;
      return `M${polar(r, a1)}A${r} ${r} 0 ${large} 1 ${polar(r, a2)}`;
    },
    center(i) {
      return polar((R_INNER + R_OUTER) / 2, start + (i + 0.5) * sliceDeg);
    },
  };
}

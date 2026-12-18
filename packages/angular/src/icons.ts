/**
 * Built-in icons as data (24×24 viewBox, stroked), rendered as real SVG
 * elements: no innerHTML involved.
 */
export type IconShape =
  | { tag: 'path'; d: string }
  | { tag: 'rect'; x: number; y: number; width: number; height: number; rx?: number }
  | { tag: 'circle'; cx: number; cy: number; r: number };

const p = (d: string): IconShape => ({ tag: 'path', d });
const rect = (x: number, y: number, width: number, height: number, rx?: number): IconShape =>
  rx === undefined ? { tag: 'rect', x, y, width, height } : { tag: 'rect', x, y, width, height, rx };
const circle = (cx: number, cy: number, r: number): IconShape => ({ tag: 'circle', cx, cy, r });

export const ICONS = {
  home: [p('M3 11 12 4l9 7'), p('M5 10v10h14V10'), p('M10 20v-6h4v6')],
  grid: [rect(3, 3, 7, 7, 1), rect(14, 3, 7, 7, 1), rect(3, 14, 7, 7, 1), rect(14, 14, 7, 7, 1)],
  cube: [p('M12 3 21 8v8l-9 5-9-5V8z'), p('M3 8l9 5 9-5'), p('M12 13v8')],
  image: [rect(3, 4, 18, 16, 2), circle(9, 10, 2), p('M21 16l-5-5-9 9')],
  user: [circle(12, 8, 4), p('M4 21c0-4 4-7 8-7s8 3 8 7')],
  gear: [circle(12, 12, 3), p('M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1')],
  help: [circle(12, 12, 9), p('M9.5 9a2.5 2.5 0 0 1 5 0c0 1.5-2.5 2-2.5 3.5'), p('M12 17h.01')],
  mail: [rect(3, 5, 18, 14, 2), p('m3 7 9 6 9-6')],
  chart: [p('M4 20V10M10 20V4M16 20v-7M22 20H2')],
  search: [circle(11, 11, 7), p('m20 20-3.5-3.5')],
} satisfies Record<string, IconShape[]>;

export type BuiltInIcon = keyof typeof ICONS;

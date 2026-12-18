export type RadialMenuVariant = 'glass' | 'neon' | 'liquid';

export interface RadialMenuSection {
  /** Unique id, used by activeId / setActive. */
  id: string;
  /** Text for the tooltip and the screen-reader label. */
  label: string;
  /** Default navigation target (used when onNavigate is not given). */
  url?: string;
  /** Built-in icon name (see RadialMenu.icons) or raw SVG markup for a 24×24 viewBox. */
  icon?: string;
}

export interface RadialMenuOptions {
  /** 3 to 8 sections; the first one sits at the top, then clockwise. */
  sections: RadialMenuSection[];
  /** Section lit up even when the wheel is closed. */
  activeId?: string;
  /** Text inside the centre button. Default: "MENU". */
  fabLabel?: string;
  /** Default: "glass". */
  variant?: RadialMenuVariant;
  /** "fixed" (bottom-centre of the viewport, default) or "static" (in the page flow). */
  position?: 'fixed' | 'static';
  /** Main colour of the slices: any CSS colour (HEX, RGBA, …). Default: the variant's. */
  sliceColor?: string;
  /** Slice colour under the mouse or keyboard focus. Default: the variant's. */
  hoverColor?: string;
  /** Colour of the centre button. Default: the variant's. */
  fabColor?: string;
  /** Called after a slice is chosen. Default: window.location.href = section.url. */
  onNavigate?: (section: RadialMenuSection, index: number) => void;
  /** Called when the wheel opens or closes. */
  onToggle?: (open: boolean) => void;
}

export interface RadialMenuInstance {
  open(): void;
  close(): void;
  toggle(): void;
  isOpen(): boolean;
  setActive(id: string): void;
  getActive(): RadialMenuSection;
  setVariant(variant: RadialMenuVariant): void;
  setLabel(text: string): void;
  /** null or '' goes back to the variant's colour. */
  setColors(colors: Pick<RadialMenuOptions, 'sliceColor' | 'hoverColor' | 'fabColor'>): void;
  destroy(): void;
}

declare const RadialMenu: {
  mount(target: string | Element, options: RadialMenuOptions): RadialMenuInstance;
  /** Wheel geometry for n slices (SVG viewBox 360×360). */
  geometry(n: number): {
    slice(i: number): string;
    arc(i: number): string;
    center(i: number): [number, number];
  };
  icons: Record<string, string>;
  variants: RadialMenuVariant[];
  version: string;
};

export default RadialMenu;
export as namespace RadialMenu;

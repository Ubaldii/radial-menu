import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react';
import { createGeometry, CX, CY, R_OUTER, VIEWBOX } from './geometry';
import { ICONS, type IconShape } from './icons';

export type RadialMenuVariant = 'glass' | 'neon' | 'liquid';

export interface RadialMenuSection {
  /** Unique id, used by `activeId`. */
  id: string;
  /** Text for the tooltip and the screen-reader label. */
  label: string;
  /** Default navigation target, used when `onNavigate` is not given. */
  url?: string;
  /** A built-in icon name, or your own SVG elements for a 24×24 viewBox. */
  icon?: string | ReactNode;
}

export interface RadialMenuProps {
  /** 3 to 8 sections. The first sits at the top, the rest follow clockwise. */
  sections: RadialMenuSection[];
  /** Controlled active section. Leave it out to let the menu track it. */
  activeId?: string;
  /** Initial active section when `activeId` is not controlled. */
  defaultActiveId?: string;
  /** Content of the centre button. Default: "MENU". */
  fabLabel?: ReactNode;
  /** Default: "glass". */
  variant?: RadialMenuVariant;
  /** "fixed" (bottom centre of the viewport, default) or "static" (page flow). */
  position?: 'fixed' | 'static';
  /** Main colour of the slices: any CSS colour (HEX, RGBA, …). Default: the variant's. */
  sliceColor?: string;
  /** Slice colour under the mouse or keyboard focus. Default: the variant's. */
  hoverColor?: string;
  /** Colour of the centre button. Default: the variant's. */
  fabColor?: string;
  /** Called after a slice is chosen. Default: go to `section.url`. */
  onNavigate?: (section: RadialMenuSection, index: number) => void;
  /** Called when the wheel opens or closes. */
  onToggle?: (open: boolean) => void;
  className?: string;
  style?: CSSProperties;
}

export interface RadialMenuHandle {
  open(): void;
  close(): void;
  toggle(): void;
  isOpen(): boolean;
}

const VARIANTS: RadialMenuVariant[] = ['glass', 'neon', 'liquid'];
const SELECT_DELAY = 120;

function IconShapes({ shapes }: { shapes: IconShape[] }) {
  return (
    <>
      {shapes.map((s, k) => {
        switch (s.tag) {
          case 'path': return <path key={k} d={s.d} />;
          case 'rect': return <rect key={k} x={s.x} y={s.y} width={s.width} height={s.height} rx={s.rx} />;
          case 'circle': return <circle key={k} cx={s.cx} cy={s.cy} r={s.r} />;
        }
      })}
    </>
  );
}

function renderIcon(icon: RadialMenuSection['icon']): ReactNode {
  if (icon == null || icon === '') return null;
  if (typeof icon === 'string') {
    const shapes = (ICONS as Record<string, IconShape[] | undefined>)[icon];
    return shapes ? <IconShapes shapes={shapes} /> : null;
  }
  return icon;
}

export const RadialMenu = forwardRef<RadialMenuHandle, RadialMenuProps>(function RadialMenu(
  {
    sections,
    activeId,
    defaultActiveId,
    fabLabel = 'MENU',
    variant = 'glass',
    position = 'fixed',
    sliceColor,
    hoverColor,
    fabColor,
    onNavigate,
    onToggle,
    className,
    style,
  },
  ref,
) {
  if (sections.length < 3 || sections.length > 8) {
    throw new Error('[RadialMenu] sections must contain 3 to 8 items');
  }

  // useId() returns ":r0:", which is not safe inside url(#…)
  const id = 'rm' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const geo = useMemo(() => createGeometry(sections.length), [sections.length]);

  const [isOpen, setOpen] = useState(false);
  const [innerActive, setInnerActive] = useState(defaultActiveId);
  // The tooltip keeps its last text and position while it fades out.
  const [tip, setTip] = useState({ idx: 0, left: 0, top: 0, show: false });
  const hideTip = useCallback(() => setTip((t) => (t.show ? { ...t, show: false } : t)), []);

  const rootRef = useRef<HTMLDivElement>(null);
  const wheelRef = useRef<HTMLDivElement>(null);
  const fabRef = useRef<HTMLButtonElement>(null);
  const sliceRefs = useRef<(SVGPathElement | null)[]>([]);
  const selectTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const currentId = activeId ?? innerActive;
  const activeIdx = Math.max(0, sections.findIndex((s) => s.id === currentId));
  const safeVariant = VARIANTS.includes(variant) ? variant : 'glass';

  // Keep the latest callbacks without re-binding listeners.
  const navigateRef = useRef(onNavigate);
  const toggleRef = useRef(onToggle);
  navigateRef.current = onNavigate;
  toggleRef.current = onToggle;

  const setOpenState = useCallback((next: boolean, returnFocus = false) => {
    setOpen(next);
    if (!next) {
      hideTip();
      if (returnFocus) fabRef.current?.focus();
    }
  }, [hideTip]);

  // Report open/close changes (not the initial state).
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    toggleRef.current?.(isOpen);
  }, [isOpen]);

  const open = useCallback(() => setOpenState(true), [setOpenState]);
  const close = useCallback((returnFocus = false) => setOpenState(false, returnFocus), [setOpenState]);

  useImperativeHandle(ref, () => ({
    open,
    close: () => close(),
    toggle: () => setOpenState(!isOpen),
    isOpen: () => isOpen,
  }), [open, close, setOpenState, isOpen]);

  useEffect(() => () => clearTimeout(selectTimer.current), []);

  // Outside click and Escape, only while the wheel is open.
  useEffect(() => {
    if (!isOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) close();
    };
    const onDocKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close(true);
    };
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onDocKey);
    return () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onDocKey);
    };
  }, [isOpen, close]);

  const select = (idx: number) => {
    const section = sections[idx];
    if (activeId === undefined) setInnerActive(section.id);
    clearTimeout(selectTimer.current);
    selectTimer.current = setTimeout(() => {
      close();
      if (navigateRef.current) navigateRef.current(section, idx);
      else if (section.url) window.location.assign(section.url);
    }, SELECT_DELAY);
  };

  const showTip = (idx: number) => {
    const width = wheelRef.current?.getBoundingClientRect().width ?? VIEWBOX;
    const scale = width / VIEWBOX;
    const [x, y] = geo.center(idx);
    setTip({ idx, left: x * scale, top: y * scale - 34 * scale, show: true });
  };

  const focusSlice = (idx: number) => {
    sliceRefs.current[idx]?.focus();
    showTip(idx);
  };

  const onFabKey = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      open();
      sliceRefs.current[activeIdx]?.focus();
    }
  };

  const onSliceKey = (e: ReactKeyboardEvent<SVGPathElement>, i: number) => {
    const n = sections.length;
    let next: number;
    switch (e.key) {
      case 'ArrowRight': case 'ArrowDown': next = (i + 1) % n; break;
      case 'ArrowLeft': case 'ArrowUp': next = (i - 1 + n) % n; break;
      case 'Home': next = 0; break;
      case 'End': next = n - 1; break;
      case 'Enter': case ' ':
        e.preventDefault();
        select(i);
        fabRef.current?.focus();
        return;
      case 'Tab': close(); return;
      default: return;
    }
    e.preventDefault();
    focusSlice(next);
  };

  const rootClass = [
    'rm-root',
    `rm-${safeVariant}`,
    position === 'static' && 'rm-static',
    isOpen && 'is-open',
    className,
  ].filter(Boolean).join(' ');

  // Quick colours are CSS custom properties read by radial-menu.css.
  const rootStyle = {
    ...(sliceColor && { '--rm-color-slice': sliceColor }),
    ...(hoverColor && { '--rm-color-hover': hoverColor }),
    ...(fabColor && { '--rm-color-fab': fabColor }),
    ...style,
  } as CSSProperties;

  const slicesStyle = {
    '--rm-edge': `url(#${id}-edge)`,
    '--rm-active-fill': `url(#${id}-active)`,
  } as CSSProperties;

  return (
    <div ref={rootRef} className={rootClass} style={rootStyle}>
      <div ref={wheelRef} className="rm-wheel">
        <div className="rm-frost" aria-hidden="true" />
        <svg
          id={`${id}-menu`}
          viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}
          role="menu"
          aria-hidden={!isOpen}
        >
          <defs>
            <linearGradient id={`${id}-edge`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" style={{ stopColor: 'var(--rm-edge-1)' }} />
              <stop offset="100%" style={{ stopColor: 'var(--rm-edge-2)' }} />
            </linearGradient>
            <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" style={{ stopColor: 'var(--rm-rim-1)' }} />
              <stop offset="50%" style={{ stopColor: 'var(--rm-rim-2)' }} />
              <stop offset="100%" style={{ stopColor: 'var(--rm-rim-3)' }} />
            </linearGradient>
            <linearGradient id={`${id}-active`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" style={{ stopColor: 'var(--rm-active-1)' }} />
              <stop offset="100%" style={{ stopColor: 'var(--rm-active-2)' }} />
            </linearGradient>
          </defs>
          <circle className="rm-ring" cx={CX} cy={CY} r={R_OUTER + 6} stroke={`url(#${id}-rim)`} />
          <g className="rm-slices" style={slicesStyle}>
            {sections.map((s, i) => (
              <path
                key={s.id}
                ref={(el) => { sliceRefs.current[i] = el; }}
                className={'rm-slice' + (i === activeIdx ? ' is-active' : '')}
                style={{ '--rm-i': i } as CSSProperties}
                role="menuitem"
                tabIndex={-1}
                aria-label={s.label}
                aria-current={i === activeIdx ? 'page' : undefined}
                d={geo.slice(i)}
                onClick={() => select(i)}
                onMouseEnter={() => isOpen && showTip(i)}
                onMouseLeave={hideTip}
                onKeyDown={(e) => onSliceKey(e, i)}
              />
            ))}
          </g>
          <path className="rm-arc" d={geo.arc(activeIdx)} />
          <g className="rm-icons" aria-hidden="true">
            {sections.map((s, i) => {
              const icon = renderIcon(s.icon);
              if (!icon) return null;
              const [x, y] = geo.center(i);
              return (
                <g
                  key={s.id}
                  className={'rm-icon' + (i === activeIdx ? ' is-active' : '')}
                  transform={`translate(${x - 12} ${y - 12})`}
                >
                  <g className="rm-icon-inner" fill="none" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
                    {icon}
                  </g>
                </g>
              );
            })}
          </g>
        </svg>
      </div>
      <button
        ref={fabRef}
        className="rm-fab"
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={`${id}-menu`}
        onClick={(e) => { e.stopPropagation(); setOpenState(!isOpen); }}
        onKeyDown={onFabKey}
      >
        <span className="rm-fab-label">{fabLabel}</span>
      </button>
      <div
        className={'rm-tooltip' + (tip.show ? ' is-show' : '')}
        role="presentation"
        style={{ left: tip.left, top: tip.top }}
      >
        {sections[tip.idx]?.label}
      </div>
    </div>
  );
});

export default RadialMenu;

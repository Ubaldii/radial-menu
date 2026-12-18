import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  ViewEncapsulation,
  computed,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { CX, CY, R_OUTER, VIEWBOX, createGeometry } from './geometry';
import { ICONS, type IconShape } from './icons';

export type RadialMenuVariant = 'glass' | 'neon' | 'liquid';

export interface RadialMenuSection {
  /** Unique id, used by `activeId`. */
  id: string;
  /** Text for the tooltip and the screen-reader label. */
  label: string;
  /** Navigation target, passed back to you in the `navigate` event. */
  url?: string;
  /** A built-in icon name, or your own shapes for a 24×24 viewBox. */
  icon?: string | IconShape[];
}

export interface RadialMenuNavigateEvent {
  section: RadialMenuSection;
  index: number;
}

const VARIANTS: RadialMenuVariant[] = ['glass', 'neon', 'liquid'];
const SELECT_DELAY = 120;
let nextId = 0;

/**
 * Radial navigation menu as a native Angular standalone component (17.3+).
 *
 * ```html
 * <radial-menu variant="neon" fabLabel="HOME"
 *   [sections]="sections" [(activeId)]="active"
 *   (navigate)="router.navigateByUrl($event.section.url!)" />
 * ```
 *
 * The component never changes the page location itself: navigation is up to
 * your `(navigate)` handler, so it plays well with the Angular router.
 */
@Component({
  selector: 'radial-menu',
  standalone: true,
  templateUrl: './radial-menu.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // The stylesheet is global (radial-menu.css), shared with every other implementation.
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'rm-root',
    '[class.rm-glass]': 'safeVariant() === "glass"',
    '[class.rm-neon]': 'safeVariant() === "neon"',
    '[class.rm-liquid]': 'safeVariant() === "liquid"',
    '[class.rm-static]': 'position() === "static"',
    '[class.is-open]': 'isOpen()',
    '[style.--rm-color-slice]': 'sliceColor() || null',
    '[style.--rm-color-hover]': 'hoverColor() || null',
    '[style.--rm-color-fab]': 'fabColor() || null',
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'onEscape()',
  },
})
export class RadialMenuComponent implements OnDestroy {
  /** 3 to 8 sections. The first sits at the top, the rest follow clockwise. */
  readonly sections = input.required<RadialMenuSection[]>();
  /** Active section. Supports two-way binding: `[(activeId)]`. */
  readonly activeId = model<string | undefined>(undefined);
  /** Text in the centre button. */
  readonly fabLabel = input('MENU');
  readonly variant = input<RadialMenuVariant>('glass');
  /** "fixed" (bottom centre of the viewport, default) or "static" (page flow). */
  readonly position = input<'fixed' | 'static'>('fixed');
  /** Main colour of the slices: any CSS colour (HEX, RGBA, …). Default: the variant's. */
  readonly sliceColor = input<string | null | undefined>(undefined);
  /** Slice colour under the mouse or keyboard focus. Default: the variant's. */
  readonly hoverColor = input<string | null | undefined>(undefined);
  /** Colour of the centre button. Default: the variant's. */
  readonly fabColor = input<string | null | undefined>(undefined);

  /** Emitted after a slice is chosen. */
  readonly navigate = output<RadialMenuNavigateEvent>();
  /** Emitted when the wheel opens (`true`) or closes (`false`). */
  readonly toggled = output<boolean>();

  protected readonly id = `rm-ng${++nextId}`;
  protected readonly viewBox = `0 0 ${VIEWBOX} ${VIEWBOX}`;
  protected readonly cx = CX;
  protected readonly cy = CY;
  protected readonly ringRadius = R_OUTER + 6;

  protected readonly isOpen = signal(false);
  protected readonly tip = signal({ idx: 0, left: 0, top: 0, show: false });

  protected readonly safeVariant = computed(() =>
    VARIANTS.includes(this.variant()) ? this.variant() : 'glass');

  protected readonly geometry = computed(() => {
    const n = this.sections().length;
    if (n < 3 || n > 8) throw new Error('[RadialMenu] sections must contain 3 to 8 items');
    return createGeometry(n);
  });

  protected readonly activeIndex = computed(() =>
    Math.max(0, this.sections().findIndex((s) => s.id === this.activeId())));

  /** Everything the template needs per slice, computed once per change. */
  protected readonly slices = computed(() => {
    const geo = this.geometry();
    return this.sections().map((section, i) => {
      const [x, y] = geo.center(i);
      return {
        section,
        path: geo.slice(i),
        iconTransform: `translate(${x - 12} ${y - 12})`,
        shapes: this.iconShapes(section.icon),
      };
    });
  });

  protected readonly arcPath = computed(() => this.geometry().arc(this.activeIndex()));

  protected readonly tipLabel = computed(() => this.sections()[this.tip().idx]?.label ?? '');

  private readonly host = viewChild.required<ElementRef<HTMLElement>>('wheel');
  private readonly fab = viewChild.required<ElementRef<HTMLButtonElement>>('fab');
  private readonly sliceEls = viewChildren<ElementRef<SVGPathElement>>('slice');
  private readonly element: ElementRef<HTMLElement> = inject(ElementRef);
  private selectTimer?: ReturnType<typeof setTimeout>;

  ngOnDestroy(): void {
    clearTimeout(this.selectTimer);
  }

  /* ---------- public API (use with a template reference or viewChild) ---------- */

  open(): void {
    this.setOpen(true);
  }

  close(returnFocus = false): void {
    this.setOpen(false);
    if (returnFocus) this.fab().nativeElement.focus();
  }

  toggle(): void {
    this.setOpen(!this.isOpen());
  }

  /* ---------- template handlers ---------- */

  protected onFabClick(event: MouseEvent): void {
    event.stopPropagation();
    this.toggle();
  }

  protected onFabKey(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.open();
      this.sliceEls()[this.activeIndex()]?.nativeElement.focus();
    }
  }

  protected onSliceKey(event: KeyboardEvent, i: number): void {
    const n = this.sections().length;
    let next: number;
    switch (event.key) {
      case 'ArrowRight': case 'ArrowDown': next = (i + 1) % n; break;
      case 'ArrowLeft': case 'ArrowUp': next = (i - 1 + n) % n; break;
      case 'Home': next = 0; break;
      case 'End': next = n - 1; break;
      case 'Enter': case ' ':
        event.preventDefault();
        this.select(i);
        this.fab().nativeElement.focus();
        return;
      case 'Tab': this.close(); return;
      default: return;
    }
    event.preventDefault();
    this.sliceEls()[next]?.nativeElement.focus();
    this.showTip(next);
  }

  protected select(i: number): void {
    const section = this.sections()[i];
    this.activeId.set(section.id);
    clearTimeout(this.selectTimer);
    this.selectTimer = setTimeout(() => {
      this.close();
      this.navigate.emit({ section, index: i });
    }, SELECT_DELAY);
  }

  protected showTip(i: number): void {
    if (!this.isOpen()) return;
    const width = this.host().nativeElement.getBoundingClientRect().width || VIEWBOX;
    const scale = width / VIEWBOX;
    const [x, y] = this.geometry().center(i);
    this.tip.set({ idx: i, left: x * scale, top: y * scale - 34 * scale, show: true });
  }

  protected hideTip(): void {
    this.tip.update((t) => (t.show ? { ...t, show: false } : t));
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (this.isOpen() && !this.element.nativeElement.contains(event.target as Node)) this.close();
  }

  protected onEscape(): void {
    if (this.isOpen()) this.close(true);
  }

  /* ---------- internals ---------- */

  private setOpen(open: boolean): void {
    if (this.isOpen() === open) return;
    this.isOpen.set(open);
    if (!open) this.hideTip();
    this.toggled.emit(open);
  }

  private iconShapes(icon: RadialMenuSection['icon']): IconShape[] {
    if (!icon) return [];
    if (Array.isArray(icon)) return icon;
    return (ICONS as Record<string, IconShape[] | undefined>)[icon] ?? [];
  }
}

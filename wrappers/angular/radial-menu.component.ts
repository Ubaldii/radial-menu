/**
 * Angular wrapper for RadialMenu (standalone component, Angular 15+).
 *
 * angular.json → "styles": ["node_modules/<pkg>/src/radial-menu.css"]
 *   (or copy src/radial-menu.css into your global styles)
 *
 *   <app-radial-menu
 *     variant="neon"
 *     fabLabel="HOME"
 *     [sections]="sections"
 *     [activeId]="current"
 *     (navigate)="go($event.section)">
 *   </app-radial-menu>
 */
import {
  AfterViewInit, Component, ElementRef, EventEmitter, Input, NgZone,
  OnChanges, OnDestroy, Output, SimpleChanges, ViewChild, ViewEncapsulation,
} from '@angular/core';
// @ts-ignore — UMD build, typed by radial-menu.d.ts
import RadialMenuCore from '../../src/radial-menu.js';
import type {
  RadialMenuInstance, RadialMenuSection, RadialMenuVariant,
} from '../../src/radial-menu';

@Component({
  selector: 'app-radial-menu',
  standalone: true,
  template: `<div #host></div>`,
  encapsulation: ViewEncapsulation.None,
})
export class RadialMenuComponent implements AfterViewInit, OnChanges, OnDestroy {
  @ViewChild('host', { static: true }) host!: ElementRef<HTMLDivElement>;

  @Input({ required: true }) sections: RadialMenuSection[] = [];
  @Input() activeId?: string;
  @Input() fabLabel = 'MENU';
  @Input() variant: RadialMenuVariant = 'glass';
  @Input() position: 'fixed' | 'static' = 'fixed';

  @Output() navigate = new EventEmitter<{ section: RadialMenuSection; index: number }>();
  @Output() toggled = new EventEmitter<boolean>();

  private inst?: RadialMenuInstance;

  constructor(private zone: NgZone) {}

  ngAfterViewInit(): void { this.mount(); }

  ngOnChanges(ch: SimpleChanges): void {
    if (!this.inst) return;
    if (ch['sections'] || ch['position']) { this.mount(); return; }
    if (ch['activeId'] && this.activeId) this.inst.setActive(this.activeId);
    if (ch['variant']) this.inst.setVariant(this.variant);
    if (ch['fabLabel']) this.inst.setLabel(this.fabLabel);
  }

  ngOnDestroy(): void { this.inst?.destroy(); }

  open(): void { this.inst?.open(); }
  close(): void { this.inst?.close(); }
  toggle(): void { this.inst?.toggle(); }

  private mount(): void {
    this.inst?.destroy();
    // DOM listeners run outside Angular; outputs re-enter the zone
    this.inst = this.zone.runOutsideAngular(() =>
      RadialMenuCore.mount(this.host.nativeElement, {
        sections: this.sections,
        activeId: this.activeId,
        fabLabel: this.fabLabel,
        variant: this.variant,
        position: this.position,
        onNavigate: (section: RadialMenuSection, index: number) =>
          this.zone.run(() => this.navigate.emit({ section, index })),
        onToggle: (open: boolean) => this.zone.run(() => this.toggled.emit(open)),
      }),
    );
  }
}

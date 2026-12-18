import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import {
  RadialMenuComponent,
  type RadialMenuNavigateEvent,
  type RadialMenuSection,
  type RadialMenuVariant,
} from '@ubaldii/ngx-radial-menu';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RadialMenuComponent, RouterOutlet],
  template: `
    <h1>Angular</h1>
    <p>Active: <b data-testid="active">{{ active }}</b></p>
    @for (v of variants; track v) {
      <button (click)="variant = v" [disabled]="v === variant">{{ v }}</button>
    }
    <router-outlet />

    <radial-menu
      [variant]="variant"
      fabLabel="HOME"
      hoverColor="rgba(255, 60, 172, .35)"
      [sections]="sections"
      [(activeId)]="active"
      (navigate)="go($event)" />
  `,
})
export class AppComponent {
  private readonly router = inject(Router);

  readonly variants: RadialMenuVariant[] = ['glass', 'neon', 'liquid'];
  variant: RadialMenuVariant = 'neon';
  active = 'home';

  readonly sections: RadialMenuSection[] = [
    { id: 'home', label: 'Home', icon: 'home', url: '/' },
    { id: 'catalog', label: 'Catalog', icon: 'cube', url: '/catalog' },
    { id: 'gallery', label: 'Gallery', icon: 'image', url: '/gallery' },
    { id: 'profile', label: 'Profile', icon: 'user', url: '/profile' },
    { id: 'settings', label: 'Settings', icon: 'gear', url: '/settings' },
    // a custom icon is a list of shapes for a 24×24 viewBox
    { id: 'help', label: 'Help', url: '/help', icon: [{ tag: 'circle', cx: 12, cy: 12, r: 9 }, { tag: 'path', d: 'M12 8v5M12 16h.01' }] },
  ];

  go({ section }: RadialMenuNavigateEvent): void {
    if (section.url) this.router.navigateByUrl(section.url);
  }
}

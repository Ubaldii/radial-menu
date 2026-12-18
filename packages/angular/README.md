# RadialMenu — Angular

A native Angular standalone component (Angular 17.3+): signal inputs, an SVG template with the built-in control flow, OnPush change detection. Nothing goes through `innerHTML`.

1. Add the stylesheet to `angular.json`:

   ```json
   "styles": ["src/styles.css", "node_modules/@ubaldii/ngx-radial-menu/radial-menu.css"]
   ```

2. Use the component:

   ```ts
   import { Component, inject } from '@angular/core';
   import { Router } from '@angular/router';
   import { RadialMenuComponent, type RadialMenuSection } from '@ubaldii/ngx-radial-menu';

   @Component({
     selector: 'app-root',
     standalone: true,
     imports: [RadialMenuComponent],
     template: `
       <radial-menu variant="liquid" fabLabel="HOME"
         [sections]="sections" [(activeId)]="active"
         (navigate)="router.navigateByUrl($event.section.url!)" />
     `,
   })
   export class AppComponent {
     readonly router = inject(Router);
     active = 'home';
     sections: RadialMenuSection[] = [
       { id: 'home', label: 'Home', icon: 'home', url: '/' },
       { id: 'catalog', label: 'Catalog', icon: 'cube', url: '/catalog' },
       { id: 'help', label: 'Help', url: '/help',
         icon: [{ tag: 'circle', cx: 12, cy: 12, r: 9 }, { tag: 'path', d: 'M12 8v5M12 16h.01' }] },
     ];
   }
   ```

The component never changes the page location itself: navigation is up to your `(navigate)` handler, so it works with the Angular router.

## API

| Input / output | Type | Default | |
|---|---|---|---|
| `sections` (required) | `RadialMenuSection[]` | — | 3 to 8 items. `icon` is a built-in name or a list of shapes (`path`, `rect`, `circle`) for a 24×24 viewBox |
| `activeId` (model) | `string` | first section | supports `[(activeId)]` |
| `fabLabel` | `string` | `'MENU'` | |
| `variant` | `'glass' \| 'neon' \| 'liquid'` | `'glass'` | |
| `position` | `'fixed' \| 'static'` | `'fixed'` | |
| `sliceColor` | `string` | variant's | main colour of the slices, any CSS colour (HEX, RGBA, …) |
| `hoverColor` | `string` | variant's | slice colour under the mouse or keyboard focus |
| `fabColor` | `string` | variant's | colour of the centre button |
| `(navigate)` | `{ section, index }` | | after a slice is chosen |
| `(toggled)` | `boolean` | | when the wheel opens or closes |

Methods, through a template reference or `viewChild`: `open()`, `close()`, `toggle()`.

Build the package with `npm run build` (ng-packagr).

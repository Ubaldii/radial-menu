# Angular example

1. Copy `wrappers/angular/radial-menu.component.ts` into your app (e.g. `src/app/radial-menu/`)
   and fix the two import paths so they point at `src/radial-menu.js` and `src/radial-menu.d.ts`.
2. Add the stylesheet to `angular.json`:

   ```json
   "styles": ["src/styles.css", "src/vendor/radial-menu.css"]
   ```

3. Use it in a standalone component:

   ```ts
   import { Component } from '@angular/core';
   import { Router } from '@angular/router';
   import { RadialMenuComponent } from './radial-menu/radial-menu.component';

   @Component({
     selector: 'app-root',
     standalone: true,
     imports: [RadialMenuComponent],
     template: `
       <router-outlet />
       <app-radial-menu
         variant="liquid"
         fabLabel="HOME"
         [sections]="sections"
         [activeId]="active"
         (navigate)="go($event.section)" />
     `,
   })
   export class AppComponent {
     active = 'home';
     sections = [
       { id: 'home',     label: 'Home',     icon: 'home',  url: '/' },
       { id: 'catalog',  label: 'Catalog',  icon: 'cube',  url: '/catalog' },
       { id: 'gallery',  label: 'Gallery',  icon: 'image', url: '/gallery' },
       { id: 'profile',  label: 'Profile',  icon: 'user',  url: '/profile' },
       { id: 'settings', label: 'Settings', icon: 'gear',  url: '/settings' },
       { id: 'help',     label: 'Help',     icon: 'help',  url: '/help' },
     ];
     constructor(private router: Router) {}
     go(s: { id: string; url?: string }) {
       this.active = s.id;
       if (s.url) this.router.navigateByUrl(s.url);
     }
   }
   ```

The Angular wrapper never changes `window.location` itself: navigation is always up to your `(navigate)` handler, so it works with the Angular router.

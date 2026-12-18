import { Component, inject } from '@angular/core';
import { ActivatedRoute, Routes } from '@angular/router';

@Component({
  standalone: true,
  template: `<p>Page: <b data-testid="page">{{ route.snapshot.url.join('/') || 'home' }}</b></p>`,
})
class PageComponent {
  readonly route = inject(ActivatedRoute);
}

export const routes: Routes = [
  { path: '', component: PageComponent },
  { path: '**', component: PageComponent },
];

# RadialMenu

A radial navigation menu drawn in SVG, with three ready-made looks. It is written natively for each platform: no implementation wraps another one, and they all share a single stylesheet.

| Platform | Folder | Package |
|---|---|---|
| Vanilla JavaScript | [`packages/vanilla`](packages/vanilla) | `@ubaldii/radial-menu` |
| jQuery plugin | [`packages/jquery`](packages/jquery) | `@ubaldii/jquery-radial-menu` |
| React component | [`packages/react`](packages/react) | `@ubaldii/radial-menu-react` |
| Angular component | [`packages/angular`](packages/angular) | `@ubaldii/ngx-radial-menu` |
| ASP.NET Core tag helper | [`packages/aspnet-core`](packages/aspnet-core) | `Ubaldii.RadialMenu.AspNetCore` (NuGet) |

| Variant | Value | Look |
|---|---|---|
| Dark Glass | `glass` | dark translucent slices with a gold accent |
| Neon | `neon` | gaming HUD in neon teal |
| Liquid Glass | `liquid` | frosted glass that blurs whatever is behind it |

**[Live demo](https://Ubaldii.github.io/radial-menu/)**

## Features

Every implementation behaves the same way:

- 3 to 8 slices. The first slice sits at the top and the rest follow clockwise.
- The active section stays lit (slice plus outer arc) even when the wheel is closed.
- Opening is animated with a 30 ms stagger per slice and respects `prefers-reduced-motion`.
- Keyboard: <kbd>↓</kbd> on the button opens the wheel, the arrow keys move between slices, <kbd>Enter</kbd> selects and <kbd>Esc</kbd> closes.
- ARIA: `aria-expanded` on the button and `role="menu"`/`menuitem` on the slices.
- Several menus can share a page, because each instance gets unique SVG ids.
- Ten built-in icons: `home`, `grid`, `cube`, `image`, `user`, `gear`, `help`, `mail`, `chart`, `search`.
- Three colour options (slices, hover, centre button) take any HEX or RGBA colour on top of the variant.
- Theming works through CSS custom properties, so you never need to edit the library.

## Quick start

### Vanilla JavaScript

```html
<link rel="stylesheet" href="radial-menu.css">
<div id="radial-menu"></div>
<script src="radial-menu.js"></script>
<script>
  RadialMenu.mount('#radial-menu', {
    variant: 'liquid',
    fabLabel: 'HOME',
    activeId: 'home',
    sections: [
      { id: 'home',    label: 'Home',    icon: 'home', url: '/' },
      { id: 'catalog', label: 'Catalog', icon: 'cube', url: '/catalog' },
      { id: 'profile', label: 'Profile', icon: 'user', url: '/profile' },
      { id: 'help',    label: 'Help',    icon: 'help', url: '/help' }
    ]
  });
</script>
```

### jQuery

```js
$('#menu').radialMenu({ variant: 'neon', sections })
  .on('rm:navigate', (e, section) => { e.preventDefault(); /* your routing */ });
```

### React

```tsx
import { RadialMenu } from '@ubaldii/radial-menu-react';
import '@ubaldii/radial-menu-react/radial-menu.css';

<RadialMenu variant="liquid" fabLabel="HOME" sections={sections}
            activeId={current} onNavigate={(s) => navigate(s.url!)} />
```

### Angular

```ts
import { RadialMenuComponent } from '@ubaldii/ngx-radial-menu';
```
```html
<radial-menu variant="neon" fabLabel="HOME" [sections]="sections"
             [(activeId)]="active" (navigate)="router.navigateByUrl($event.section.url!)" />
```

### ASP.NET Core MVC / Razor Pages

```cshtml
@addTagHelper *, RadialMenu.AspNetCore

<link rel="stylesheet" href="~/_content/RadialMenu.AspNetCore/radial-menu.css" />
<radial-menu variant="Glass" fab-label="HOME">
    <radial-menu-section id="home"    label="Home"    icon="home" asp-controller="Home"    asp-action="Index" />
    <radial-menu-section id="catalog" label="Catalog" icon="cube" asp-controller="Catalog" asp-action="Index" />
    <radial-menu-section id="help"    label="Help"    icon="help" href="/help" />
</radial-menu>
<script src="~/_content/RadialMenu.AspNetCore/radial-menu.js"></script>
```

Each package's README has the full options and API.

By default the menu is fixed at the bottom centre of the viewport. Use the `static` position to place it in the normal page flow.

## Colours

Pick a variant as a starting point, then change the three main colours with any CSS colour (HEX, RGBA, …). Each one you leave out keeps the variant's colour.

| Colour | Vanilla / jQuery / React / Angular | ASP.NET Core | CSS property |
|---|---|---|---|
| Slices | `sliceColor` | `slice-color` | `--rm-color-slice` |
| Slice under the mouse | `hoverColor` | `hover-color` | `--rm-color-hover` |
| Centre button | `fabColor` | `fab-color` | `--rm-color-fab` |

```js
RadialMenu.mount('#radial-menu', {
  variant: 'glass', sections,
  sliceColor: '#1f2937', hoverColor: 'rgba(37, 99, 235, .8)', fabColor: '#0f172a'
});
```

The demo has a card with colour pickers to try them.

## Theming

Every colour and size is a custom property on `.rm-root`. To override one, set it on your own selector:

```css
#radial-menu {
  --rm-size: 420px;
  --rm-fab-size: 132px;
  --rm-fab-font: 18px;
  --rm-bottom: 32px;
}
#radial-menu.rm-neon { --rm-neon: #ff3cac; }      /* pink neon */
#radial-menu.rm-glass { --rm-arc: #60a5fa; }      /* blue accent */
```

Liquid Glass relies on `backdrop-filter`, so it looks best over a colourful or busy background. Over a flat colour it reads as a plain translucent wheel.

## Project layout

```
styles/radial-menu.css     the stylesheet: the only copy to edit
packages/
  vanilla/                 radial-menu.js (UMD) + TypeScript types
  jquery/                  jquery.radial-menu.js (needs only jQuery)
  react/                   function component in TSX
  angular/                 standalone component with signals
  aspnet-core/             Razor class library: tag helpers + behaviour script
examples/                  vanilla.html · jquery.html · react/ · angular/ · aspnet-core/
demo/                      GitHub Pages demo
scripts/                   sync-css.mjs · check.mjs
```

## Development

```bash
npm install
npm test            # checks that every implementation draws the same wheel
npm run sync:css    # copy styles/radial-menu.css into every package after editing it
npm run build       # build the React and Angular packages
```

`npm test` compares the geometry (3 to 8 slices) and the icons of all five implementations, character for character, and checks that the stylesheet copies are up to date. The ASP.NET Core part runs when the .NET 8 SDK is installed.

### Running the examples

```bash
npx serve .                                   # demo/, examples/vanilla.html, examples/jquery.html
cd examples/react && npm install && npm run dev
cd examples/angular && npm install && npm start
cd examples/aspnet-core && dotnet run
```

## Browser support

Current versions of Chrome, Edge, Firefox and Safari. Liquid Glass needs `backdrop-filter`, which Firefox has supported since version 103.

## License

[MIT](LICENSE)

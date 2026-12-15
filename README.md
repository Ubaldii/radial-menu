# RadialMenu

A radial navigation menu built with SVG, CSS and vanilla JavaScript. It has no dependencies and comes with three ready-made looks. Wrappers for **jQuery**, **React** and **Angular** are included.

| Variant | `variant` | Look |
|---|---|---|
| Dark Glass | `'glass'` | dark translucent slices with a gold accent |
| Neon | `'neon'` | gaming HUD in neon teal |
| Liquid Glass | `'liquid'` | frosted glass that blurs whatever is behind it |

**[Live demo](https://YOUR-USER.github.io/radial-menu/)**

## Features

- 3 to 8 slices. The first slice sits at the top and the rest follow clockwise.
- The active section stays lit (slice plus outer arc) even when the wheel is closed.
- Opening is animated with a 30 ms stagger per slice and respects `prefers-reduced-motion`.
- Keyboard: <kbd>↓</kbd> on the button opens the wheel, the arrow keys move between slices, <kbd>Enter</kbd> selects and <kbd>Esc</kbd> closes.
- ARIA: `aria-expanded` on the button and `role="menu"`/`menuitem` on the slices.
- Several menus can share a page, because each instance gets unique SVG ids.
- Theming works through CSS custom properties, so you never need to edit the library.

## Quick start

```html
<link rel="stylesheet" href="src/radial-menu.css">
<div id="radial-menu"></div>
<script src="src/radial-menu.js"></script>
<script>
  const menu = RadialMenu.mount('#radial-menu', {
    variant: 'liquid',
    fabLabel: 'HOME',
    activeId: 'home',
    sections: [
      { id: 'home',     label: 'Home',     icon: 'home',  url: '/' },
      { id: 'catalog',  label: 'Catalog',  icon: 'cube',  url: '/catalog' },
      { id: 'gallery',  label: 'Gallery',  icon: 'image', url: '/gallery' },
      { id: 'profile',  label: 'Profile',  icon: 'user',  url: '/profile' },
      { id: 'settings', label: 'Settings', icon: 'gear',  url: '/settings' },
      { id: 'help',     label: 'Help',     icon: 'help',  url: '/help' }
    ]
  });
</script>
```

By default the menu is fixed at the bottom centre of the viewport. Pass `position: 'static'` to place it in the normal page flow.

## Options

| Option | Type | Default | |
|---|---|---|---|
| `sections` | `{ id, label, url?, icon? }[]` | — | 3 to 8 items. `icon` is a built-in name or raw SVG markup for a 24×24 viewBox |
| `activeId` | `string` | first section | section lit when the wheel is closed |
| `fabLabel` | `string` | `'MENU'` | text in the centre button |
| `variant` | `'glass' \| 'neon' \| 'liquid'` | `'glass'` | |
| `position` | `'fixed' \| 'static'` | `'fixed'` | |
| `onNavigate` | `(section, index) => void` | goes to `section.url` | |
| `onToggle` | `(open) => void` | — | |

Built-in icons: `home`, `grid`, `cube`, `image`, `user`, `gear`, `help`, `mail`, `chart` and `search`. The list is also available as `RadialMenu.icons`.

## Instance API

```js
menu.open(); menu.close(); menu.toggle(); menu.isOpen();
menu.setActive('profile'); menu.getActive();
menu.setVariant('neon'); menu.setLabel('HOME');
menu.destroy();
```

## Framework wrappers

### jQuery: `wrappers/jquery/jquery.radial-menu.js`

```js
$('#menu').radialMenu({ variant: 'neon', sections })
  .on('rm:navigate', (e, section) => { e.preventDefault(); /* your routing */ });

$('#menu').radialMenu('setActive', 'profile');
$('#menu').radialMenu('destroy');
```

It also fires `rm:open` and `rm:close` events.

### React: `wrappers/react/RadialMenu.jsx`

```jsx
import RadialMenu from './RadialMenu';
import 'radial-menu/src/radial-menu.css';

<RadialMenu variant="liquid" fabLabel="HOME" sections={sections}
            activeId={current} onNavigate={(s) => navigate(s.url)} />
```

### Angular: `wrappers/angular/radial-menu.component.ts`

```html
<app-radial-menu variant="neon" fabLabel="HOME"
  [sections]="sections" [activeId]="active"
  (navigate)="go($event.section)" />
```

See [`examples/angular.md`](examples/angular.md) for the full setup.

### ASP.NET Core MVC

A Razor partial that sets the active slice from the current controller is in [`examples/aspnet-mvc/_RadialMenu.cshtml`](examples/aspnet-mvc/_RadialMenu.cshtml).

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
src/            core library (radial-menu.js, radial-menu.css, radial-menu.d.ts)
wrappers/       jquery/ · react/ · angular/
examples/       vanilla.html · jquery.html · react.html · angular.md · aspnet-mvc/
demo/           GitHub Pages demo
```

## Running the examples locally

```bash
npx serve .        # or: python3 -m http.server
# then open http://localhost:3000/demo/
```

## Browser support

The library works in current versions of Chrome, Edge, Firefox and Safari. Liquid Glass needs `backdrop-filter`, which Firefox has supported since version 103.

## License

[MIT](LICENSE)

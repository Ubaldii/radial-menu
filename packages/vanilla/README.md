# RadialMenu — vanilla JavaScript

Zero dependencies. Works as a `<script>` tag (global `RadialMenu`), with CommonJS or with AMD.

```html
<link rel="stylesheet" href="radial-menu.css">
<div id="radial-menu"></div>
<script src="radial-menu.js"></script>
<script>
  const menu = RadialMenu.mount('#radial-menu', { sections, variant: 'glass', fabLabel: 'HOME' });
</script>
```

## Options

| Option | Type | Default | |
|---|---|---|---|
| `sections` | `{ id, label, url?, icon? }[]` | — | 3 to 8 items. `icon` is a built-in name or raw SVG markup for a 24×24 viewBox (trusted markup only) |
| `activeId` | `string` | first section | section lit when the wheel is closed |
| `fabLabel` | `string` | `'MENU'` | text in the centre button |
| `variant` | `'glass' \| 'neon' \| 'liquid'` | `'glass'` | |
| `position` | `'fixed' \| 'static'` | `'fixed'` | |
| `sliceColor` | `string` | variant's | main colour of the slices, any CSS colour (HEX, RGBA, …) |
| `hoverColor` | `string` | variant's | slice colour under the mouse or keyboard focus |
| `fabColor` | `string` | variant's | colour of the centre button |
| `onNavigate` | `(section, index) => void` | goes to `section.url` | |
| `onToggle` | `(open) => void` | — | |

## Instance API

```js
menu.open(); menu.close(); menu.toggle(); menu.isOpen();
menu.setActive('profile'); menu.getActive();
menu.setVariant('neon'); menu.setLabel('HOME');
menu.setColors({ hoverColor: '#2563eb' });   // null or '' goes back to the variant's colour
menu.destroy();
```

`RadialMenu.icons` lists the built-in icons and `RadialMenu.variants` the variants.

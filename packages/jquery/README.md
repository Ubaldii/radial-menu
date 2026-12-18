# RadialMenu — jQuery plugin

A native jQuery plugin: it builds the SVG with jQuery and needs nothing else (jQuery 3.4 or later).

```html
<link rel="stylesheet" href="radial-menu.css">
<script src="jquery.min.js"></script>
<script src="jquery.radial-menu.js"></script>
<script>
  $('#menu').radialMenu({ sections, variant: 'neon', fabLabel: 'HOME', activeId: 'home' });
</script>
```

Options are the same as the vanilla version (`sections`, `activeId`, `fabLabel`, `variant`, `position`, `sliceColor`, `hoverColor`, `fabColor`, `onNavigate`, `onToggle`). Defaults live in `$.fn.radialMenu.defaults`.

## Methods

```js
$('#menu').radialMenu('open' | 'close' | 'toggle' | 'destroy');
$('#menu').radialMenu('isOpen');                 // → boolean
$('#menu').radialMenu('setActive', 'profile');
$('#menu').radialMenu('getActive');              // → section
$('#menu').radialMenu('setVariant', 'liquid');
$('#menu').radialMenu('setLabel', 'HOME');
$('#menu').radialMenu('setColors', { sliceColor: '#1f2937', hoverColor: '#2563eb', fabColor: '#0f172a' });
$('#menu').radialMenu('option', 'sections', newSections);  // re-renders
```

## Events

```js
$('#menu')
  .on('rm:navigate', (e, section, index) => {
    e.preventDefault();          // skip the default navigation to section.url
  })
  .on('rm:open rm:close', (e) => { /* ... */ });
```

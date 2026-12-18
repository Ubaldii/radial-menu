# RadialMenu — React

A native React function component (React 18+), written in TypeScript. It renders the SVG itself: no DOM wrapper, no `innerHTML`.

```tsx
import { useState } from 'react';
import { RadialMenu, type RadialMenuSection } from '@ubaldii/radial-menu-react';
import '@ubaldii/radial-menu-react/radial-menu.css';

const sections: RadialMenuSection[] = [
  { id: 'home', label: 'Home', icon: 'home', url: '/' },
  { id: 'catalog', label: 'Catalog', icon: 'cube', url: '/catalog' },
  { id: 'star', label: 'Favourites', icon: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" /> },
];

export function Nav() {
  const [active, setActive] = useState('home');
  return <RadialMenu sections={sections} activeId={active} variant="liquid"
                     onNavigate={(s) => setActive(s.id)} />;
}
```

## Props

| Prop | Type | Default | |
|---|---|---|---|
| `sections` | `RadialMenuSection[]` | — | 3 to 8 items. `icon` is a built-in name or your own JSX for a 24×24 viewBox |
| `activeId` | `string` | — | controlled active section |
| `defaultActiveId` | `string` | first section | initial active section when `activeId` is not controlled |
| `fabLabel` | `ReactNode` | `'MENU'` | |
| `variant` | `'glass' \| 'neon' \| 'liquid'` | `'glass'` | |
| `position` | `'fixed' \| 'static'` | `'fixed'` | |
| `sliceColor` | `string` | variant's | main colour of the slices, any CSS colour (HEX, RGBA, …) |
| `hoverColor` | `string` | variant's | slice colour under the mouse or keyboard focus |
| `fabColor` | `string` | variant's | colour of the centre button |
| `onNavigate` | `(section, index) => void` | goes to `section.url` | |
| `onToggle` | `(open) => void` | — | |
| `className`, `style` | | | applied to the root |

## Ref

```tsx
const menu = useRef<RadialMenuHandle>(null);
<RadialMenu ref={menu} ... />
menu.current?.open(); menu.current?.close(); menu.current?.toggle(); menu.current?.isOpen();
```

import { StrictMode, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { RadialMenu, type RadialMenuHandle, type RadialMenuSection, type RadialMenuVariant } from '@ubaldii/radial-menu-react';
import '@ubaldii/radial-menu-react/radial-menu.css';

const sections: RadialMenuSection[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'catalog', label: 'Catalog', icon: 'cube' },
  { id: 'gallery', label: 'Gallery', icon: 'image' },
  { id: 'profile', label: 'Profile', icon: 'user' },
  { id: 'settings', label: 'Settings', icon: 'gear' },
  // a custom icon is plain JSX for a 24×24 viewBox
  { id: 'star', label: 'Favourites', icon: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" /> },
];

function App() {
  const [active, setActive] = useState('home');
  const [variant, setVariant] = useState<RadialMenuVariant>('liquid');
  const menu = useRef<RadialMenuHandle>(null);

  return (
    <>
      <h1>React</h1>
      <p>Active: <b data-testid="active">{active}</b></p>
      {(['glass', 'neon', 'liquid'] as const).map((v) => (
        <button key={v} className="v" onClick={() => setVariant(v)} disabled={v === variant}>{v}</button>
      ))}
      <button className="v" onClick={(e) => { e.stopPropagation(); menu.current?.toggle(); }}>toggle from outside</button>

      <RadialMenu
        ref={menu}
        sections={sections}
        activeId={active}
        variant={variant}
        fabLabel="HOME"
        onNavigate={(s) => setActive(s.id)}
        hoverColor={variant === "glass" ? "#2563eb" : undefined}
      />
    </>
  );
}

createRoot(document.getElementById('app')!).render(<StrictMode><App /></StrictMode>);

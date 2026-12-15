/**
 * React wrapper for RadialMenu (React 17+).
 *
 *   import RadialMenu from './RadialMenu';
 *   import '../../src/radial-menu.css';
 *
 *   <RadialMenu
 *     variant="liquid"
 *     fabLabel="HOME"
 *     activeId={current}
 *     sections={sections}
 *     onNavigate={(s) => navigate(s.url)}
 *   />
 */
import { useEffect, useRef } from 'react';
import RadialMenuCore from '../../src/radial-menu.js';

export default function RadialMenu({
  sections,
  activeId,
  fabLabel = 'MENU',
  variant = 'glass',
  position = 'fixed',
  onNavigate,
  onToggle,
  className,
  style,
}) {
  const hostRef = useRef(null);
  const instRef = useRef(null);
  // keep the latest callbacks without re-mounting
  const navRef = useRef(onNavigate);
  const toggleRef = useRef(onToggle);
  navRef.current = onNavigate;
  toggleRef.current = onToggle;

  // (re)mount when the structure changes
  const sectionsKey = JSON.stringify(sections);
  useEffect(() => {
    const inst = RadialMenuCore.mount(hostRef.current, {
      sections,
      activeId,
      fabLabel,
      variant,
      position,
      onNavigate: (s, i) => {
        if (navRef.current) navRef.current(s, i);
        else if (s.url) window.location.href = s.url;
      },
      onToggle: (open) => toggleRef.current && toggleRef.current(open),
    });
    instRef.current = inst;
    return () => inst.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sectionsKey, position]);

  useEffect(() => { if (activeId) instRef.current?.setActive(activeId); }, [activeId]);
  useEffect(() => { instRef.current?.setVariant(variant); }, [variant]);
  useEffect(() => { instRef.current?.setLabel(fabLabel); }, [fabLabel]);

  return <div ref={hostRef} className={className} style={style} />;
}

# Changelog

## 0.2.0

- Each platform now has its own native implementation in `packages/`, instead of wrappers around the vanilla script:
  - **jQuery**: a real jQuery plugin that needs only jQuery (no `radial-menu.js`). New `option` method.
  - **React**: a TSX function component that renders the SVG itself, with hooks, `forwardRef` (`open`/`close`/`toggle`) and controlled or uncontrolled `activeId`. Custom icons are JSX.
  - **Angular**: a standalone component with signal inputs, `[(activeId)]` two-way binding, an SVG template and OnPush. Custom icons are shape lists, so nothing goes through `innerHTML`.
  - **ASP.NET Core**: a Razor class library with `<radial-menu>` and `<radial-menu-section>` tag helpers. The menu is rendered on the server, every slice is a real link, and the active slice follows the current controller.
- New colour options on every platform: `sliceColor`, `hoverColor` and `fabColor` (`slice-color`, `hover-color`, `fab-color` in ASP.NET Core), any CSS colour. Unset colours keep the variant's. Vanilla and jQuery also get `setColors()`.
- One stylesheet (`styles/radial-menu.css`) shared by every package, kept in sync by `npm run sync:css`.
- `npm test` checks that all five implementations draw the same geometry and icons.
- Fixed: hover colours were delayed by the opening stagger (up to 210 ms on the last slice).
- Breaking: files moved from `src/` and `wrappers/` to `packages/`. The Angular selector is now `radial-menu`.

## 0.1.0

- First release: Dark Glass, Neon and Liquid Glass variants.
- 3 to 8 slices, built-in icons, keyboard support and ARIA roles.
- Wrappers for jQuery, React and Angular, plus an ASP.NET Core MVC partial.

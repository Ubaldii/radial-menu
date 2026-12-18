# RadialMenu — ASP.NET Core

A Razor class library for ASP.NET Core 8 MVC and Razor Pages. The menu is rendered **on the server** by a tag helper (geometry computed in C#), every slice is a real `<a href>`, and a small script adds opening, tooltips and keyboard support. Without JavaScript the links still work.

## Setup

1. Reference the library (project reference, or the NuGet package `Ubaldii.RadialMenu.AspNetCore` once published).
2. In `_ViewImports.cshtml`:

   ```cshtml
   @addTagHelper *, RadialMenu.AspNetCore
   ```

3. In `_Layout.cshtml`:

   ```cshtml
   <link rel="stylesheet" href="~/_content/RadialMenu.AspNetCore/radial-menu.css" asp-append-version="true" />
   ...
   <radial-menu variant="Glass" fab-label="HOME">
       <radial-menu-section id="home"     label="Home"     icon="home" asp-controller="Home"     asp-action="Index" />
       <radial-menu-section id="catalog"  label="Catalog"  icon="cube" asp-controller="Catalog"  asp-action="Index" />
       <radial-menu-section id="settings" label="Settings" icon="gear" asp-page="/Settings" />
       <radial-menu-section id="help"     label="Help"     icon="help" href="/help" />
   </radial-menu>
   <script src="~/_content/RadialMenu.AspNetCore/radial-menu.js" asp-append-version="true"></script>
   ```

The slice whose `asp-controller` matches the current request is lit automatically. Set `active-id` to choose it yourself.

## `<radial-menu>`

| Attribute | Type | Default | |
|---|---|---|---|
| `variant` | `Glass` \| `Neon` \| `Liquid` | `Glass` | |
| `position` | `Fixed` \| `Static` | `Fixed` | |
| `fab-label` | `string` | `MENU` | |
| `active-id` | `string` | current controller, else first | |
| `sections` | `IEnumerable<RadialMenuSection>` | — | sections built in code, instead of (or before) child tags |
| `slice-color` | `string` | variant's | main colour of the slices, any CSS colour (HEX, RGBA, …) |
| `hover-color` | `string` | variant's | slice colour under the mouse or keyboard focus |
| `fab-color` | `string` | variant's | colour of the centre button |
| `id` | `string` | generated | |

## `<radial-menu-section>`

`id`, `label`, `icon` (built-in name or trusted raw SVG markup), and the link: `href`, or `asp-controller` / `asp-action` / `asp-area` / `asp-page`.

## Script

`radial-menu.js` initialises every `[data-radial-menu]` element. For markup added later, call `RadialMenu.init(element)`. Events on the menu root: `rm:open`, `rm:close`, and a cancelable `rm:navigate` (`detail = { id, label, url, index }`): call `preventDefault()` to navigate yourself (htmx, Turbo, …).

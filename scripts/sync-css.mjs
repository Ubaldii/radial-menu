// Copies styles/radial-menu.css (the only file to edit) into every package.
// Run `npm run sync:css` after changing the stylesheet; `npm test` fails while a copy is stale.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export const SOURCE = join(root, 'styles/radial-menu.css');
export const TARGETS = [
  'packages/vanilla/radial-menu.css',
  'packages/jquery/radial-menu.css',
  'packages/react/radial-menu.css',
  'packages/angular/radial-menu.css',
  'packages/aspnet-core/RadialMenu.AspNetCore/wwwroot/radial-menu.css',
].map((p) => join(root, p));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const css = readFileSync(SOURCE, 'utf8');
  for (const target of TARGETS) {
    writeFileSync(target, css);
    console.log('synced', target.slice(root.length + 1));
  }
}

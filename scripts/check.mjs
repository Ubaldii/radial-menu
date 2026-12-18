// Checks that every implementation draws exactly the same wheel:
//   - the stylesheet copies match styles/radial-menu.css
//   - slice/arc/centre geometry for 3 to 8 sections matches, character for character
//   - the built-in icons match
// Run with `npm test`. The ASP.NET Core part runs only when the dotnet SDK is installed.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';
import { SOURCE, TARGETS } from './sync-css.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
let failures = 0;
const fail = (msg) => { failures++; console.error('  ✗ ' + msg); };
const ok = (msg) => console.log('  ✓ ' + msg);

/* ---------- stylesheet copies ---------- */
console.log('Stylesheet');
const css = readFileSync(SOURCE, 'utf8');
for (const t of TARGETS) {
  const rel = t.slice(root.length + 1);
  readFileSync(t, 'utf8') === css ? ok(rel) : fail(`${rel} is stale: run npm run sync:css`);
}

/* ---------- load every implementation ---------- */
const vanilla = require(join(root, 'packages/vanilla/radial-menu.js'));

const fakeJQuery = { fn: {} };
vm.runInNewContext(readFileSync(join(root, 'packages/jquery/jquery.radial-menu.js'), 'utf8'),
  { window: { jQuery: fakeJQuery }, document: {} });
const jq = fakeJQuery.fn.radialMenu;

const tsImpl = async (pkg) => ({
  geo: await import(pathToFileURL(join(root, `packages/${pkg}/src/geometry.ts`))),
  icons: (await import(pathToFileURL(join(root, `packages/${pkg}/src/icons.ts`)))).ICONS,
});
const react = await tsImpl('react');
const angular = await tsImpl('angular');

const shapeToMarkup = (s) => {
  const { tag, ...attrs } = s;
  return `<${tag} ${Object.entries(attrs).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`;
};

function dumpJs(create) {
  const out = {};
  for (let n = 3; n <= 8; n++) {
    const g = create(n);
    out[n] = Array.from({ length: n }, (_, i) => {
      const c = g.center(i);
      return { slice: g.slice(i), arc: g.arc(i), center: String(c), iconTranslate: `${c[0] - 12} ${c[1] - 12}` };
    });
  }
  return out;
}

const reference = { geometry: dumpJs(vanilla.geometry), icons: vanilla.icons };
const impls = {
  jquery: { geometry: dumpJs(jq.geometry), icons: jq.icons },
  react: {
    geometry: dumpJs(react.geo.createGeometry),
    icons: Object.fromEntries(Object.entries(react.icons).map(([k, v]) => [k, v.map(shapeToMarkup).join('')])),
  },
  angular: {
    geometry: dumpJs(angular.geo.createGeometry),
    icons: Object.fromEntries(Object.entries(angular.icons).map(([k, v]) => [k, v.map(shapeToMarkup).join('')])),
  },
};

let dotnet = null;
try { execFileSync('dotnet', ['--version'], { stdio: 'ignore' }); dotnet = true; } catch { /* not installed */ }
if (dotnet) {
  const json = execFileSync('dotnet', ['run', '--project', join(root, 'packages/aspnet-core/tools/GeometryDump')],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
  impls['aspnet-core'] = JSON.parse(json.trim().split('\n').pop());
}

/* ---------- compare with the vanilla implementation ---------- */
for (const [name, impl] of Object.entries(impls)) {
  console.log(`\n${name} vs vanilla`);
  let geoDiff = 0;
  for (let n = 3; n <= 8; n++) {
    reference.geometry[n].forEach((ref, i) => {
      for (const key of Object.keys(ref)) {
        const got = impl.geometry[n][i][key];
        if (got !== ref[key]) { geoDiff++; fail(`n=${n} slice ${i} ${key}: ${got} ≠ ${ref[key]}`); }
      }
    });
  }
  if (!geoDiff) ok('geometry for 3–8 sections');
  const names = Object.keys(reference.icons);
  const iconDiff = names.filter((k) => impl.icons[k] !== reference.icons[k]);
  const extra = Object.keys(impl.icons).filter((k) => !(k in reference.icons));
  if (iconDiff.length || extra.length) fail(`icons differ: ${[...iconDiff, ...extra].join(', ')}`);
  else ok(`${names.length} icons`);
}
if (!dotnet) console.log('\n(dotnet SDK not found: ASP.NET Core check skipped)');

console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed');
process.exit(failures ? 1 : 0);

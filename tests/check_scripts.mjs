// Syntax-checks every inline <script> in index.html, then runs each course data block
// (D335X, C949X) and checks that the app and drill runner are wired to the same data.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
let bad = 0;
scripts.forEach((src, i) => {
  try { new vm.Script(src, { filename: `inline-script-${i}.js` }); }
  catch (e) { bad++; console.error(`script ${i}: ${e.message}`); }
});
const all = scripts.join('\n');
const counts = [];
for (const code of ['D335', 'C949']) {
  const data = scripts.find(s => s.includes(`/*${code}-DATA-START*/`));
  if (!data) { bad++; console.error(`${code} data block missing`); continue; }
  const ctx = vm.createContext({});
  vm.runInContext(data + `;globalThis.__x=${code}X;`, ctx);
  const X = ctx.__x;
  for (const k of ['map', 'mc', 'drills']) if (!Array.isArray(X[k]) || !X[k].length) { bad++; console.error(`${code}X.${k} empty`); }
  for (const s of [`COURSES.${code}.bank.push(...${code}X.mc)`, `COURSES.${code}.drills=${code}X.drills`, `COURSES.${code}.map=${code}X.map`, `${code}:{mixed:`]) {
    if (!all.includes(s)) { bad++; console.error(`app scripts missing: ${s}`); }
  }
  counts.push(`${code}X: ${X.mc.length} questions, ${X.drills.length} drills`);
}
for (const s of ['function drawDrills()', 'const CFOCUS=', '/*SR-START*/']) {
  if (!all.includes(s)) { bad++; console.error(`app scripts missing: ${s}`); }
}
console.log(`${scripts.length} inline scripts parsed; ${counts.join('; ')}`);
if (bad) process.exit(1);

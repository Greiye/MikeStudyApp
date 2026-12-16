// Syntax-checks every inline <script> in index.html, then runs the D335 data block
// and checks that the in-browser drill runner is wired to the same data.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
let bad = 0;
scripts.forEach((src, i) => {
  try { new vm.Script(src, { filename: `inline-script-${i}.js` }); }
  catch (e) { bad++; console.error(`script ${i}: ${e.message}`); }
});
const data = scripts.find(s => s.includes('/*D335-DATA-START*/'));
if (!data) { console.error('D335 data block missing'); process.exit(1); }
const ctx = vm.createContext({});
vm.runInContext(data + ';globalThis.__x=D335X;', ctx);
const X = ctx.__x;
const need = ['map', 'mc', 'drills'];
for (const k of need) if (!Array.isArray(X[k]) || !X[k].length) { bad++; console.error(`D335X.${k} empty`); }
const all = scripts.join('\n');
for (const s of ['COURSES.D335.bank.push(...D335X.mc)', 'COURSES.D335.drills=D335X.drills', 'function drawDrills()', 'const CFOCUS=']) {
  if (!all.includes(s)) { bad++; console.error(`app scripts missing: ${s}`); }
}
console.log(`${scripts.length} inline scripts parsed; D335X: ${X.mc.length} questions, ${X.drills.length} drills`);
if (bad) process.exit(1);

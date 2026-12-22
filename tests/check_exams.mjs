// Checks the weighted sets (A+ week 1 baseline, A+ Core 2, D335 and C949 practice exams):
// every draw has the right count per domain, no repeats, and the per-domain score adds up.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
let bad = 0; const err = s => { bad++; console.error(s); };
const grab = (re, name) => { const m = html.match(re); if (!m) { console.error(`${name} not found`); process.exit(1); } return m[0]; };
const between = (a, b) => grab(new RegExp(a.replace(/[*/]/g, '\\$&') + '[\\s\\S]*?' + b.replace(/[*/]/g, '\\$&')), a);
const src = [
  between('/*D335-DATA-START*/', '/*D335-DATA-END*/'),
  between('/*C949-DATA-START*/', '/*C949-DATA-END*/'),
  'var COURSES={D335:{bank:D335X.mc.slice()},C949:{bank:C949X.mc.slice()}};',
  between('/*APLUS-START*/', '/*APLUS-END*/'),
  grab(/const shuf=.*;/, 'shuf'), grab(/const hid=.*;/, 'hid'), grab(/const cleanQ=.*;/, 'cleanQ'),
  'var DECKCFG={};', grab(/function cfgOf\(code\)\{.*\}/, 'cfgOf'), grab(/function getBank\(code\)\{.*\}/, 'getBank'),
  grab(/function bankSet\(code\)\{.*\}/, 'bankSet'),
  grab(/const STOCK_RE=.*;/, 'STOCK_RE'), grab(/const CFOCUS=[\s\S]*?\}\}\};/, 'CFOCUS'), 'Object.assign(CFOCUS,APFOCUS);',
  grab(/function mixOf\(\)\{.*\}/, 'mixOf'), grab(/function mixScores\(F,Q,state\)\{.*\}/, 'mixScores'),
  'var course, focus; globalThis.T={PLAN:APLAN,CFOCUS,COURSES,bankSet,mixOf,mixScores,set:(c,f)=>{course=c;focus=c&&f}};',
].join('\n');
const ctx = vm.createContext({ Math, JSON, String, Array, Object });
vm.runInContext(src.replace(/^const (\w+)=/gm, 'var $1='), ctx);
const { CFOCUS, COURSES, bankSet, mixOf, mixScores, set } = ctx.T;
const want = { APLUS1: ['base', 30], APLUS2: ['exam', 30], D335: ['exam', 30], C949: ['exam', 40] };
const out = [];
for (const [code, [key, total]] of Object.entries(want)) {
  const F = CFOCUS[code] && CFOCUS[code][key];
  if (!F || !Array.isArray(F.mix)) { err(`${code}.${key} has no mix groups`); continue; }
  const sum = F.mix.reduce((a, g) => a + g.n, 0);
  if (sum !== total) err(`${code}.${key} groups add up to ${sum}, not ${total}`);
  const topics = new Set(COURSES[code].bank.map(q => q[0]));
  const seen = new Set();
  for (const g of F.mix) {
    for (const t of g.t) { if (seen.has(t)) err(`${code}.${key} topic ${t} in two groups`); seen.add(t); }
    const have = COURSES[code].bank.filter(q => g.t.includes(q[0])).length;
    if (have < g.n * 2) err(`${code}.${key} group "${g.label}" has ${have} questions for ${g.n} per set (want at least 2x)`);
  }
  for (const t of topics) if (!seen.has(t)) err(`${code}.${key} leaves out topic ${t}`);
  set(code, key);
  if (mixOf() !== F) err(`${code}.${key} not picked up by mixOf()`);
  for (let r = 0; r < 200; r++) {
    const Q = bankSet(code);
    if (Q.length !== total) { err(`${code}.${key} draw has ${Q.length} questions`); break; }
    if (new Set(Q.map(q => q.id)).size !== Q.length) { err(`${code}.${key} draw repeats a question`); break; }
    for (const g of F.mix) {
      const n = Q.filter(q => g.t.includes(q.t)).length;
      if (n !== g.n) { err(`${code}.${key} draw has ${n} from "${g.label}", want ${g.n}`); r = 1e9; break; }
    }
    const state = Q.map((q, i) => ({ pick: i % 2 ? q.a : -1 }));
    const sc = mixScores(F, Q, state);
    if (sc.reduce((a, x) => a + x.n, 0) !== total || sc.reduce((a, x) => a + x.k, 0) !== Q.filter((_, i) => i % 2).length) { err(`${code}.${key} domain scores don't add up`); break; }
    if (sc.filter(x => x.weak).length < 1) { err(`${code}.${key} no weakest domain marked`); break; }
  }
  out.push(`${code} ${key}: ${total} questions in ${F.mix.length} groups`);
}
set('D335', 'mixed'); if (mixOf()) err('mixed focus treated as a weighted set');
set('C955', 'mixed'); if (mixOf()) err('C955 treated as a weighted set');
if (!html.includes('+mixHtml()+')) err('results screen does not show domain scores');
if (!html.includes('if(mixOf())return base;')) err('spaced review is mixed into weighted sets');
for (const w of ctx.T.PLAN.filter(p => /practice exam/i.test(p.t))) if (!(CFOCUS[w.c][w.f] || {}).mix) err(`plan week ${w.w} promises practice exams but opens ${w.c}.${w.f}`);
if (bad) { console.error(`${bad} problem(s)`); process.exit(1); }
console.log(out.join('; '));

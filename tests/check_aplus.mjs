// Checks the A+ decks (APLUS1, APLUS2), their plan-week topic menus, the 18-week plan and the interview deck (INTV) in index.html.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const m = html.match(/\/\*APLUS-START\*\/([\s\S]*?)\/\*APLUS-END\*\//);
let bad = 0; const err = s => { bad++; console.error(s); };
if (!m) { console.error('APLUS block missing'); process.exit(1); }
const ctx = vm.createContext({ COURSES: {} });
vm.runInContext(m[1] + ';globalThis.__p=APLAN;globalThis.__f=APFOCUS;', ctx);
const { COURSES, __p: PLAN, __f: FOC } = ctx;
for (const s of ['Object.assign(CFOCUS,APFOCUS)', 'function aplanHtml()', '+aplanHtml()', 'data-aweek', 'a.dataset.focus',
  'data-course="APLUS1"', 'data-course="APLUS2"']) if (!html.includes(s)) err(`missing: ${s}`);
const counts = [];
for (const code of ['APLUS1', 'APLUS2']) {
  const C = COURSES[code], F = FOC[code];
  if (!C || !C.gen || !Array.isArray(C.bank) || !C.bank.length) { err(`${code} deck missing`); continue; }
  if (!F || !F.mixed) { err(`${code} focus menu missing`); continue; }
  const topics = new Set(Object.values(F).filter(f => !f.mix).flatMap(f => f.t || []));  // plan weeks only; the weighted baseline lists every topic
  const used = new Set();
  C.bank.forEach((q, i) => {
    const tag = `${code}[${i}]`;
    if (!Array.isArray(q) || q.length !== 5) return err(`${tag} not 5 fields`);
    const [t, s, c, w, e] = q;
    if (![t, s, c, e].every(x => typeof x === 'string' && x.trim())) err(`${tag} empty field`);
    if (!Array.isArray(w) || w.length !== 3 || new Set(w).size !== 3) err(`${tag} needs 3 distinct wrong answers`);
    else if (w.includes(c)) err(`${tag} correct answer also listed as wrong`);
    if (!topics.has(t)) err(`${tag} topic ${t} is in no plan week`);
    used.add(t);
    const n = html.split(JSON.stringify(s).slice(1, -1)).length - 1;
    if (n !== 1) err(`${tag} stem appears ${n} times in index.html: ${s.slice(0, 60)}`);
  });
  for (const t of topics) if (!used.has(t)) err(`${code} topic ${t} has no questions`);
  for (const [k, f] of Object.entries(F)) if (k !== 'mixed' && !(f.t || []).length) err(`${code}.${k} has no topics`);
  counts.push(`${code}: ${C.bank.length} questions, ${Object.keys(F).length - 1} plan weeks`);
}
const mi = html.match(/\/\*INTV-START\*\/([\s\S]*?)\/\*INTV-END\*\//);
if (!mi) err('INTV block missing');
else {
  const c2 = vm.createContext({ COURSES: {} });
  vm.runInContext(mi[1], c2);
  const B = (c2.COURSES.INTV || {}).bank || [];
  if (!B.length || !c2.COURSES.INTV.gen) err('INTV deck missing');
  if (!html.includes('data-course="INTV"')) err('INTV sidebar link missing');
  B.forEach((q, i) => {
    const [t, s, c, w, e] = q;
    if (q.length !== 5 || ![t, s, c, e].every(x => typeof x === 'string' && x.trim())) err(`INTV[${i}] malformed`);
    if (!Array.isArray(w) || w.length !== 3 || new Set(w).size !== 3 || w.includes(c)) err(`INTV[${i}] wrong answers`);
    const n = html.split(JSON.stringify(s).slice(1, -1)).length - 1;
    if (n !== 1) err(`INTV[${i}] stem appears ${n} times`);
  });
  counts.push(`INTV: ${B.length} questions`);
}
if (PLAN.length !== 18) err(`plan has ${PLAN.length} weeks`);
PLAN.forEach((p, i) => {
  if (p.w !== i + 1) err(`plan week ${i + 1} numbered ${p.w}`);
  if (!COURSES[p.c] || !FOC[p.c] || !FOC[p.c][p.f]) err(`plan week ${p.w} points to ${p.c}/${p.f}`);
  if (i && (new Date(p.d) - new Date(PLAN[i - 1].d)) !== 7 * 864e5) err(`plan week ${p.w} isn't 7 days after week ${p.w - 1}`);
  if (!p.t || !p.lab) err(`plan week ${p.w} missing text`);
});
console.log(`${counts.join('; ')}; plan ${PLAN.length} weeks from ${PLAN[0] && PLAN[0].d}`);
if (bad) process.exit(1);

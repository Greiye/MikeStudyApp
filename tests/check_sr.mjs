// Unit tests for the spaced-repetition block (SR) in index.html, plus checks that the app is wired to it.
// Run: node tests/check_sr.mjs
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const m = html.match(/<script>\/\*SR-START\*\/([\s\S]*?)\/\*SR-END\*\/<\/script>/);
if (!m) { console.error('SR block missing from index.html'); process.exit(1); }
const ctx = vm.createContext({});
vm.runInContext(m[1] + ';globalThis.SR=SR;', ctx);
const SR = ctx.SR;
const DAY = SR.DAY, MIN = 6e4;
let n = 0;
const test = (name, fn) => { try { fn(); n++; } catch (e) { console.error(`FAIL ${name}\n  ${e.message}`); process.exitCode = 1; } };
const plain = x => JSON.parse(JSON.stringify(x));
const Q = (s, extra = {}) => ({ t: 'Stacks', s, o: ['a', 'b', 'c', 'd'], a: 2, e: 'why', ...extra });
const T0 = Date.UTC(2026, 11, 16, 18, 0, 0);

test('a miss creates a box-1 card that is due now', () => {
  const st = SR.empty();
  const r = SR.grade(st, 'C949', Q('push/pop'), false, T0);
  assert.equal(r.ev, 'new');
  assert.equal(r.card.box, 1);
  assert.equal(r.card.due, T0);
  assert.equal(r.card.q.c, 'c');
  assert.deepEqual(plain(r.card.q.w), ['a', 'b', 'd']);
  assert.equal(SR.due(st, 'C949', T0).length, 1);
});

test('a right answer on a question never missed adds nothing', () => {
  const st = SR.empty();
  assert.equal(SR.grade(st, 'C949', Q('x'), true, T0), null);
  assert.equal(Object.keys(st.cards).length, 0);
});

test('right answers walk the boxes 1 -> 5 with 1/3/7/16-day gaps, then retire the card', () => {
  const st = SR.empty(), q = Q('walk');
  SR.grade(st, 'C949', q, false, T0);
  let t = T0 + 11 * MIN;
  const gaps = [1, 3, 7, 16];
  for (let b = 2; b <= 5; b++) {
    const r = SR.grade(st, 'C949', q, true, t);
    assert.equal(r.ev, 'up');
    assert.equal(r.card.box, b);
    assert.equal(r.card.due, t + gaps[b - 2] * DAY);
    assert.equal(SR.due(st, 'C949', t).length, 0, 'not due right after moving up');
    t = r.card.due;
  }
  const r = SR.grade(st, 'C949', q, true, t);
  assert.equal(r.ev, 'done');
  assert.equal(Object.keys(st.cards).length, 0);
});

test('a miss from any box sends the card back to box 1, due now', () => {
  const st = SR.empty(), q = Q('back');
  SR.grade(st, 'C949', q, false, T0);
  SR.grade(st, 'C949', q, true, T0 + 11 * MIN);
  SR.grade(st, 'C949', q, true, T0 + 2 * DAY);
  const r = SR.grade(st, 'C949', q, false, T0 + 3 * DAY);
  assert.equal(r.ev, 'reset');
  assert.equal(r.card.box, 1);
  assert.equal(r.card.miss, 2);
  assert.equal(r.card.due, T0 + 3 * DAY);
});

test('a right answer within 10 minutes of the miss, or before the card is due, does not promote it', () => {
  const st = SR.empty(), q = Q('redo');
  SR.grade(st, 'C949', q, false, T0);
  assert.equal(SR.grade(st, 'C949', q, true, T0 + 2 * MIN).ev, 'early');
  assert.equal(st.cards[SR.keyOf('C949', q)].box, 1);
  SR.grade(st, 'C949', q, true, T0 + 11 * MIN);
  assert.equal(SR.grade(st, 'C949', q, true, T0 + 12 * MIN).ev, 'early', 'box 2 is not due for a day');
  assert.equal(st.cards[SR.keyOf('C949', q)].box, 2);
});

test('cards are kept per course, and bank questions are keyed by id so edits keep their history', () => {
  const st = SR.empty();
  SR.grade(st, 'C949', Q('same stem'), false, T0);
  SR.grade(st, 'D335', Q('same stem'), false, T0);
  assert.equal(SR.due(st, 'C949', T0).length, 1);
  assert.equal(SR.due(st, 'D335', T0).length, 1);
  SR.grade(st, 'C949', Q('old wording', { id: 'b123' }), false, T0);
  SR.grade(st, 'C949', Q('new wording', { id: 'b123' }), false, T0 + 1);
  const c = st.cards['C949:b123'];
  assert.equal(c.miss, 2);
  assert.equal(c.q.s, 'new wording');
  assert.equal(SR.toQ(c).id, 'b123');
});

test('due cards come lowest box first, then most overdue', () => {
  const st = SR.empty();
  SR.grade(st, 'C949', Q('late'), false, T0);
  SR.grade(st, 'C949', Q('box2'), false, T0);
  SR.grade(st, 'C949', Q('box2'), true, T0 + 11 * MIN);
  SR.grade(st, 'C949', Q('early'), false, T0 + 5 * MIN);
  const order = SR.due(st, 'C949', T0 + 2 * DAY).map(c => c.q.s);
  assert.deepEqual(plain(order), ['late', 'early', 'box2']);
});

test('toQ rebuilds a question with the right answer at the right index', () => {
  const st = SR.empty();
  SR.grade(st, 'C955', { t: 'Two-way table', s: 'P(A|B)?', s2: 'Use the table.', tbl: [['', 'Pass'], ['Tutored', '12']], o: ['.2', '.4', '.6', '.8'], a: 1, e: 'divide' }, false, T0);
  const c = Object.values(st.cards)[0];
  assert.equal(typeof c.q.tbl, 'string', 'tables are stored as JSON text (the account database has no nested arrays)');
  for (let i = 0; i < 20; i++) {
    const q = SR.toQ(c, Math.random);
    assert.equal(q.o[q.a], '.4');
    assert.equal(q.o.length, 4);
    assert.deepEqual(plain(q.tbl), [['', 'Pass'], ['Tutored', '12']]);
    assert.equal(q.sr, 1);
  }
});

test('mix puts due cards up front, keeps the set length and never repeats a stem', () => {
  const st = SR.empty();
  ['r1', 'r2', 'r3', 'b0'].forEach(s => SR.grade(st, 'C949', Q(s), false, T0));
  const base = ['b0', 'b1', 'b2', 'b3', 'b4', 'b5'].map(s => Q(s));
  const out = SR.mix(st, 'C949', base, T0, 2);
  assert.equal(out.length, 6);
  assert.deepEqual(plain(out.slice(0, 2).map(q => q.sr)), [1, 1]);
  assert.equal(new Set(out.map(q => q.s)).size, 6);
  const none = SR.mix(SR.empty(), 'C949', base, T0, 5);
  assert.equal(none, base);
  assert.equal(SR.mix(st, 'C949', base, T0, 0), base);
});

test('reviewSet returns only due cards, up to n', () => {
  const st = SR.empty();
  ['a', 'b', 'c'].forEach(s => SR.grade(st, 'C949', Q(s), false, T0));
  SR.grade(st, 'C949', Q('c'), true, T0 + 11 * MIN);
  assert.equal(SR.reviewSet(st, 'C949', T0 + 12 * MIN, 15).length, 2);
  assert.equal(SR.reviewSet(st, 'C949', T0 + 12 * MIN, 1).length, 1);
});

test('stats counts cards per box and what is due', () => {
  const st = SR.empty();
  ['a', 'b'].forEach(s => SR.grade(st, 'C949', Q(s), false, T0));
  SR.grade(st, 'C949', Q('b'), true, T0 + 11 * MIN);
  const s = SR.stats(st, 'C949', T0 + 12 * MIN);
  assert.equal(s.total, 2);
  assert.equal(s.due, 1);
  assert.deepEqual(plain(s.byBox), [1, 1, 0, 0, 0]);
  assert.equal(s.next, T0 + 11 * MIN + DAY);
});

test('dump/load round-trips, and load drops junk without throwing', () => {
  const st = SR.empty();
  SR.grade(st, 'C949', Q('keep'), false, T0);
  const back = SR.load(JSON.stringify(SR.dump(st)));
  assert.deepEqual(plain(back), plain(st));
  assert.ok(Array.isArray(SR.dump(st).cards));
  for (const junk of [null, '', '{', 42, [], { cards: 'x' }, { cards: [null, 1, { k: 'a' }, { k: 'C949:x', c: 'C949', q: { s: 's', c: 'c', w: [] } }] }]) {
    const s = SR.load(junk);
    assert.equal(Object.keys(s.cards).length, 0, JSON.stringify(junk));
  }
  const odd = SR.load({ cards: [{ k: 'C949:y', c: 'C949', box: 99, q: { s: 's', c: 'c', w: ['d'] } }] });
  assert.equal(odd.cards['C949:y'].box, SR.MAXBOX);
});

test('the store is capped, dropping the best-known cards first', () => {
  const st = SR.empty();
  for (let i = 0; i < SR.CAP + 5; i++) SR.grade(st, 'C949', Q('q' + i), false, T0 + i);
  assert.equal(Object.keys(st.cards).length, SR.CAP);
  assert.ok(st.cards[SR.keyOf('C949', Q('q' + (SR.CAP + 4)))], 'newest miss kept');
});

test('newer() keeps whichever copy changed last', () => {
  const a = { u: 5 }, b = { u: 9 };
  assert.equal(SR.newer(a, b), b);
  assert.equal(SR.newer(b, a), b);
  assert.equal(SR.newer(a, {}), a);
});

// --- wiring in the app
const all = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x => x[1]).join('\n');
for (const s of ["localStorage.setItem('sr_v1'", "DB.doc('custom/sr')", 'SR.mix(SRS,course,', 'SR.reviewSet(SRS,course,', 'srGrade(i)', 'id="srGo"']) {
  if (!html.includes(s) && !all.includes(s)) { console.error(`app not wired: missing ${s}`); process.exitCode = 1; }
}
console.log(`${n} spaced-repetition tests passed`);

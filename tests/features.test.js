const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./load.js');

const sample = (id, course, picks) => ({
  id, start: 1000 + Number(id), end: 2000 + Number(id), startISO: '', endISO: '', durationSec: 1,
  correct: picks.filter((p, i) => p === [1, 1, 1][i] ).length, total: picks.length, pct: 0, missed: {},
  course, focus: 'mixed', focusLabel: course,
  qs: picks.map((p, i) => ({ t: 'Topic', s: `Q${i}`, s2: '', tbl: '', o: ['a', 'b', 'c'], a: 1, pick: p, checked: true, e: 'why', bk: false })),
});

test('practice missed builds a set from only the missed questions', () => {
  const app = loadApp();
  app.run(`HROWS={'5':${JSON.stringify(sample('5', 'D280', [1, 0, 1, 2]))}}`);
  app.run(`practiceMissed('5')`);
  assert.equal(app.get('course'), 'D280');
  assert.equal(app.get('Q.length'), 2);
  assert.equal(JSON.stringify(app.get('Q.map(q=>q.s)')), JSON.stringify(['Q1', 'Q3']));
  assert.equal(app.get('state.every(s=>!s.checked&&s.pick===null)'), true);
});

test('practice missed does nothing when nothing was missed', () => {
  const app = loadApp();
  app.run(`course='C955'; Q=makeSet(); state=Q.map(()=>({pick:null,checked:false}));`);
  app.run(`HROWS={'6':${JSON.stringify(sample('6', 'D280', [1, 1]))}}`);
  const before = app.get('Q.map(q=>q.s)');
  app.run(`practiceMissed('6')`);
  assert.deepEqual(app.get('Q.map(q=>q.s)'), before);
  assert.equal(app.get('course'), 'C955');
});

test('backup import merges new results and skips duplicates', async () => {
  const app = loadApp();
  app.run(`localStorage.setItem('c955hist', JSON.stringify([${JSON.stringify(sample('1', 'C955', [1]))}]))`);
  const backup = { app: 'mikestudyapp', version: 1, results: [sample('1', 'C955', [1]), sample('2', 'D280', [0])], deckCfg: { D280: { n: 10 } }, degreeOv: { C949: 'P' } };
  // reload is stubbed by the window stub; swallow the timer
  app.run(`location.reload=()=>{}`);
  await app.run(`backupImport({text:async()=>${JSON.stringify(JSON.stringify(backup))}})`);
  await new Promise(r => setTimeout(r, 0));
  const hist = JSON.parse(app.get(`localStorage.getItem('c955hist')`));
  assert.deepEqual(hist.map(e => e.id).sort(), ['1', '2']);
  assert.equal(app.get(`DECKCFG.D280.n`), 10);
});

test('backup import rejects files that are not study app backups', async () => {
  const app = loadApp();
  app.run(`bkNote=t=>{globalThis.__note=t}`);
  await app.run(`backupImport({text:async()=>'{"hello":1}'})`);
  assert.equal(app.get('globalThis.__note'), 'That file is not a Study App backup.');
});

test('practice missed escapes HTML from an imported backup', () => {
  const app = loadApp();
  const t = sample('7', 'C955', [0]);
  t.qs[0].s = '<img src=x onerror=alert(1)> <code>P(A)</code>';
  app.run(`HROWS={'7':${JSON.stringify(t)}}; practiceMissed('7')`);
  assert.equal(app.get('QH(Q[0],Q[0].s)'), '&lt;img src=x onerror=alert(1)&gt; <code>P(A)</code>');
});

test('a missed lab comes back in spaced review as a lab', () => {
  const app = loadApp();
  app.run(`course='LAB';Q=bankSet('LAB').slice(0,1);state=[{pick:1,checked:true}];srGrade(0);var back=SR.reviewSet(SR.load(JSON.stringify(SR.dump(SRS))),'LAB',Date.now(),5)`);
  assert.equal(app.get('back.length===1&&back[0].lab===Q[0].lab&&back[0].id===Q[0].id&&back[0].a===0'), true);
});

test('practising a miss updates the same review card, and stays escaped', () => {
  const app = loadApp();
  app.run(`course='D326';Q=bankSet('D326').slice(0,1);state=[{pick:9,checked:true}];srGrade(0);HROWS={'1':{id:'1',course:'D326',qs:qLite()}};practiceMissed('1');state=[{pick:9,checked:true}];srGrade(0)`);
  assert.equal(app.get('Object.keys(SRS.cards).length'), 1);
  app.run(`course='C955';Q=[{t:'T',s:'<img src=x>',o:['a','b'],a:0,e:'',safe:true}];state=[{pick:1,checked:true}];srGrade(0);var b=SR.reviewSet(SRS,'C955',Date.now(),5)[0]`);
  assert.equal(app.get('QH(b,b.s)'), '&lt;img src=x&gt;');
});

test('backup import merges review cards, drills and plan weeks', async () => {
  const app = loadApp();
  app.run(`location.reload=()=>{};localStorage.setItem('aplan_done','[1]');localStorage.setItem('drills_v1','{"ok":{"a":true}}')`);
  const card = { k: 'D280:b1', c: 'D280', box: 2, due: 5, last: 9, q: { t: 'T', s: 'S', c: 'x', w: ['y'], e: '', bk: true } };
  await app.run(`backupImport({text:async()=>${JSON.stringify(JSON.stringify({ app: 'mikestudyapp', results: [], review: { cards: [card] }, drills: { ok: { b: true } }, aplan: [2, 'x'] }))}})`);
  assert.equal(app.get(`SRS.cards['D280:b1'].box`), 2);
  assert.equal(app.get(`localStorage.getItem('aplan_done')`), '[1,2]');
  assert.equal(app.get(`localStorage.getItem('drills_v1')`), '{"ok":{"b":true,"a":true},"code":{},"cur":{}}');
});

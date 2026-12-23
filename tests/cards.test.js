// A+ week 1 mobile devices set: the flashcards cover every bullet of Core 1 domain 1.0, the quiz draws evenly by objective,
// and the flashcard pile works.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./load.js');

// CompTIA A+ 220-1201 V15 exam objectives, document version 4.0, domain 1.0
const OBJECTIVES = {
  1.1: ['Battery', 'Keyboard/keys', 'RAM', 'HDD/SSD', 'Wireless cards', 'Biometrics', 'Near-field scanner features',
    'Wi-Fi antenna connector/placement', 'Camera/webcam', 'Microphone'],
  1.2: ['USB/USB-C/microUSB/miniUSB', 'Lightning', 'NFC', 'Bluetooth', 'Tethering/hotspot', 'Stylus', 'Headsets, speakers, webcam',
    'Docking station', 'Port replicator', 'Trackpad/drawing pad/track points'],
  1.3: ['3G/4G/5G', 'Wi-Fi and hotspot', 'SIM/eSIM', 'Bluetooth', 'Location services', 'MDM', 'MDM: corporate and BYOD',
    'MDM: corporate applications', 'Synchronization: data caps', 'Synchronization: mail, calendar, contacts', 'Synchronization: cloud storage'],
};
const json = (a, x) => JSON.parse(a.get(`JSON.stringify(${x})`));

test('flashcards cover every mobile devices objective bullet, and nothing else', () => {
  const cards = json(loadApp(), "APCARDS['APLUS1.w1'].cards");
  for (const c of cards) assert.ok(c.length === 4 && c.every(x => typeof x === 'string' && x.trim()), c[2]);
  assert.equal(new Set(cards.map(c => c[2])).size, cards.length);
  const want = Object.entries(OBJECTIVES).flatMap(([o, b]) => b.map(x => `${o} ${x}`)).sort();
  assert.deepEqual([...new Set(cards.map(c => `${c[0]} ${c[1]}`))].sort(), want);
});

test('the week 1 quiz is 12 questions, 4 per objective, and week 1 links to it', () => {
  const a = loadApp();
  a.run("course='APLUS1';focus='w1quiz'");
  for (let r = 0; r < 50; r++) {
    const n = {};
    const q = json(a, "bankSet('APLUS1')");
    q.forEach(x => { n[x.t] = (n[x.t] || 0) + 1 });
    assert.deepEqual(Object.values(n), [4, 4, 4]);
    assert.equal(new Set(q.map(x => x.id)).size, 12);
  }
  for (const g of json(a, 'CFOCUS.APLUS1.w1quiz.mix')) assert.ok(json(a, "getBank('APLUS1')").filter(q => g.t.includes(q.t)).length >= 8, g.label);
  const w1 = json(a, 'APLAN[0]');
  assert.deepEqual(json(a, `APCARDS['${w1.k}'].quiz`), [w1.c, w1.q]);
  const row = a.get('aplanHtml()');
  assert.ok(row.includes('data-cards="APLUS1.w1"') && row.includes('data-focus="w1quiz"'));
  assert.equal(row.split('data-cards=').length, 2);
});

test('a missed card goes to the back of the pile until you get it', () => {
  const a = loadApp();
  a.run("fcNew('APLUS1.w1',[3,4,5]);var first=FC.pile[0];fcGrade(true)");
  assert.equal(a.get('FC.pile.length'), 3); // not flipped yet, so nothing is graded
  a.run('FC.up=true;fcGrade(false)');
  assert.equal(a.get('FC.pile.length===3&&FC.pile[2]===first&&FC.miss[0]===first&&!FC.up'), true);
  a.run('while(FC.pile.length){FC.up=true;fcGrade(true)}');
  assert.deepEqual(json(a, '[FC.miss.length,FC.n]'), [1, 3]);
});

test('a saved pile resumes, and a damaged one is dropped', () => {
  const a = loadApp();
  a.run("fcNew('APLUS1.w1')");
  assert.equal(a.get("fcClean(JSON.parse(localStorage.getItem('cards_v1'))).pile.length===APCARDS['APLUS1.w1'].cards.length"), true);
  for (const bad of ['null', "{k:'nope',n:1,pile:[],miss:[]}", "{k:'APLUS1.w1',n:1,pile:[999],miss:[]}", "{k:'APLUS1.w1',pile:[0],miss:[]}"])
    assert.equal(a.get(`fcClean(${bad})`), null, bad);
});

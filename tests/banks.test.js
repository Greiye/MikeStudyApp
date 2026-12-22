const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./load.js');

const app = loadApp();
const codes = app.get('Object.keys(COURSES)');
const banked = codes.filter(k => app.get(`!!COURSES['${k}'].bank`));

test('every course has a bank or is a generated course', () => {
  for (const k of codes) {
    const gen = k === 'C955' || app.get(`!!COURSES['${k}'].gen`);
    assert.ok(gen || banked.includes(k), `${k} has neither bank nor gen flag`);
  }
});

for (const k of banked) {
  test(`bank ${k} is well-formed`, () => {
    const bank = app.get(`COURSES['${k}'].bank`);
    const stems = new Set();
    bank.forEach(([t, s, c, w, e, lab], i) => {
      const where = `${k}[${i}]`;
      assert.ok(t && typeof t === 'string', `${where} topic missing`);
      assert.ok(s && typeof s === 'string', `${where} stem missing`);
      assert.ok(c && typeof c === 'string', `${where} correct answer missing`);
      assert.ok(Array.isArray(w) && w.length >= 1 && w.length <= 3, `${where} needs 1 to 3 wrong answers`);
      assert.ok(w.every(x => typeof x === 'string' && x.trim() && x !== c), `${where} wrong answer empty or equal to correct`);
      assert.equal(new Set([c, ...w]).size, w.length + 1, `${where} duplicate options`);
      assert.ok(e && typeof e === 'string', `${where} explanation missing`);
      if (lab) assert.ok(app.get(`!!LABS['${lab}']`), `${where} unknown lab ${lab}`);
      assert.ok(!stems.has(s), `${where} duplicate stem`);
      stems.add(s);
    });
  });

  test(`bank ${k} sets build with valid answers`, () => {
    for (let n = 0; n < 5; n++) {
      const set = app.get(`bankSet('${k}')`);
      assert.ok(set.length > 0, 'empty set');
      for (const q of set) {
        assert.ok(q.o.length >= 2 && q.o.length <= 4, `option count ${q.o.length}`);
        assert.equal(new Set(q.o).size, q.o.length, 'duplicate option in set');
        assert.ok(q.a >= 0 && q.a < q.o.length, 'answer index out of range');
      }
    }
  });
}

test('generated C955 set has 15 questions with valid answers', () => {
  app.run(`course='C955'`);
  for (let n = 0; n < 30; n++) {
    const set = app.get('makeSet()');
    assert.equal(set.length, 15);
    for (const q of set) {
      assert.ok(q.a >= 0 && q.a < q.o.length, 'answer index out of range');
      assert.equal(new Set(q.o).size, q.o.length, 'duplicate option');
    }
  }
});

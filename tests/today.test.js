const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./load.js');

const app = loadApp();
const mark = (typed, c, w = ['zzz'], s = 'Name it.') =>
  app.get(`tyMark(${JSON.stringify(typed)},{s:${JSON.stringify(s)},o:${JSON.stringify([c, ...w])},a:0,bk:1})`);

test('typed answers: case, punctuation, articles and small typos are forgiven', () => {
  assert.equal(mark('having', 'HAVING', ['WHERE']), 'ok');
  assert.equal(mark('btree', 'B-tree', ['Hash']), 'ok');
  assert.equal(mark('priority queue', 'A priority queue (heap)', ['A stack']), 'ok');
  assert.equal(mark('job', 'Work / job', ['House']), 'ok');
  assert.equal(mark('simularity', 'Similarity', ['Proximity']), 'ok');
  assert.equal(mark("float( '7.5' )", "`float('7.5')`", ["`int('7.5')`"]), 'ok');
  assert.equal(mark('o(n)', 'O(n), because every item shifts', ['O(1)']), 'ok');
  assert.equal(mark("['B','C']", "['B', 'C']"), 'ok');
});

test('typed answers: a wrong option or a different number is wrong', () => {
  assert.equal(mark('where', 'HAVING', ['WHERE']), 'no');
  assert.equal(mark('o(n)', 'O(n²)', ['O(n)']), 'no');
  assert.equal(mark('-1', '1', ['2']), 'no');
  assert.equal(mark('75', '7.5', ['8']), 'no');
  assert.equal(mark('  ', 'HAVING'), 'no');
  assert.equal(mark('true', 'True', ['true']), 'no');
});

test('typed answers: anything unclear is left to you, never passed silently', () => {
  assert.equal(mark('symmetric', 'Asymmetric', ['Hashing']), 'ask');
  assert.equal(mark('15', '1 5', ['5 5']), 'ask');
  assert.equal(mark('http', 'HTTP (80)', ['HTTP (443)']), 'ask');
  assert.equal(mark('i', 'i++', ['++i']), 'ask');
  assert.equal(mark('slower writes', 'Slower writes and more storage', ['Lost rows']), 'ask');
  assert.equal(mark('が', 'か', ['さ']), 'ask');
});

test('every bank answer passes as typed, and no wrong option ever does', () => {
  const bad = app.get(`JSON.stringify(Object.keys(COURSES).flatMap(k=>getBank(k)).filter(q=>!q.lab).filter(q=>{
    const x={s:q.s,o:[q.c,...q.w],a:0,bk:1};return tyMark(q.c,x)!=='ok'||q.w.some(w=>tyMark(w,x)==='ok')}).map(q=>q.s))`);
  assert.deepEqual(JSON.parse(bad), []);
});

test('questions that need their options, and labs, are not typed', () => {
  const can = (s, extra = {}) => app.get(`tyCan(${JSON.stringify({ s, o: ['a', 'b', 'c'], a: 0, bk: 1, ...extra })})`);
  assert.equal(can('Which clause filters groups?'), true);
  assert.equal(can('Which of these sorts is stable?'), false);
  assert.equal(can('Which is a precise version of it?'), false);
  assert.equal(can('Wire it.', { lab: 'x' }), false);
  assert.equal(can('Generated', { bk: 0 }), false);
  assert.equal(can('True or false?', { o: ['a', 'b'] }), false);
});

test("today's set leads with due misses from every class, then the plan and the open class", () => {
  const a = loadApp(), now = Date.UTC(2026, 11, 30, 18);
  a.run(`course='D326';TD=tdClean(null);const miss=(k,i,t)=>{const b=getBank(k)[i];SR.grade(SRS,k,{id:b.id,t:b.t,s:b.s,o:[b.c,...b.w],a:0,bk:1},false,t)};
    miss('D279',0,${now}-864e5);miss('LAB',0,1);SRS.cards['LAB:'+getBank('LAB')[0].id].q.lab=getBank('LAB')[0].lab;miss('D427',0,${now}-1000);
    var set=tdSet(${now},5)`);
  assert.deepEqual(JSON.parse(a.get('JSON.stringify(set.map(q=>q.crs))')), ['LAB', 'D279', 'APLUS1', 'D326', 'APLUS1']);
  assert.equal(a.get('!!LABS[set[0].lab]'), true);
  assert.equal(a.get(`tdDue(${now}).length`), 2, 'a miss from seconds ago is not served straight back');
  assert.equal(a.get(`APFOCUS.APLUS1.w2.t.includes(set[2].t)`), true);
});

test("today's set never repeats a question, and works for every open class", () => {
  const a = loadApp();
  const bad = a.get(`JSON.stringify(Object.keys(COURSES).filter(k=>{course=k;focus='mixed';const s=tdSet(Date.now(),5);
    return s.length!==5||new Set(s.map(q=>q.crs+q.s+(q.s2||''))).size!==5||s.some(q=>!q.o||q.a<0||!COURSES[q.crs])}))`);
  assert.deepEqual(JSON.parse(bad), []);
});

test('answers update the card for the class the question came from, and leave the open set alone', () => {
  const a = loadApp();
  a.run(`course='C955';var before=JSON.stringify(Q);TD=tdClean(null);TD.day=tdDay();TD.qs=[{...tdQ('D326',getBank('D326')[20])}];TD.st=[{pick:-1,checked:true}];tdGrade(0)`);
  assert.equal(a.get(`Object.values(SRS.cards)[0].c`), 'D326');
  assert.equal(a.get('JSON.stringify(Q)===before'), true);
  assert.equal(a.get('TD.n'), 1);
});

test('a damaged or old saved session is dropped safely', () => {
  for (const x of ['"x"', '{"qs":[1],"st":[{}]}', '{"qs":[{"s":"a"}],"st":[]}', 'null']) assert.equal(app.get(`tdClean(${x}).qs.length`), 0);
  assert.equal(app.get(`tdClean({day:'2020-01-01',n:4,qs:[],st:[],seen:['a']}).n`), 0);
});

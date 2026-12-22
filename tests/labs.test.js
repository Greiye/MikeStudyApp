const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./load.js');

const app = loadApp();
const grade = (id, work) => app.get(`labGrade(${JSON.stringify(id)}, ${JSON.stringify(work)})`);
const board = body => `void setup() { pinMode(BULB, OUTPUT); }\n${body}`;

for (const id of app.get('Object.keys(LABS)')) {
  test(`lab ${id}: the reference solution passes and the starting point fails`, () => {
    assert.equal(grade(id, app.get(`LABS.${id}.sol`)), '');
    assert.notEqual(grade(id, app.get(`labStart('${id}')`)), '');
  });
}

test('every lab is used by a question', () => {
  const used = new Set(app.get('COURSES.LAB.bank.map(r=>r[5])'));
  for (const id of app.get('Object.keys(LABS)')) assert.ok(used.has(id), id);
});

test('wiring mistakes are caught', () => {
  assert.match(grade('w_basic', 'B+~B-'), /shorted/);
  assert.match(grade('w_basic', 'B+~L1a,L1b~B-'), /should be off/);
  assert.match(grade('w_basic', 'B+~S1a,S1b~B-,B+~L1a,L1b~B-'), /should be off|shorted/);
  assert.match(grade('w_par', 'B+~S1a,S1b~L1a,L1b~L2a,L2b~B-'), /dim/);
  assert.match(grade('w_led', 'B+~S1a,S1b~D1a,D1k~B-'), /burns out/);
  assert.match(grade('w_led', 'B+~S1a,S1b~R1a,R1b~D1k,D1a~B-'), /which way round/);
  assert.match(grade('w_stair', 'B+~S1c,S1x~S2x,S2c~L1b,L1a~B-'), /stays/);
  assert.notEqual(grade('w_basic', 'nope~x,<b>~B+'), '');
});

test('other correct wirings pass', () => {
  assert.equal(grade('w_basic', 'B+~L1b,L1a~S1b,S1a~B-'), '');
  assert.equal(grade('w_stair', 'B+~S1c,S1x~S2y,S1y~S2x,S2c~L1b,L1a~B-'), '');
  assert.equal(grade('w_led', 'B+~D1a,D1k~R1a,R1b~S1a,S1b~B-'), '');
});

test('LED current is about 15 mA through 470 ohms', () => {
  const ma = app.get(`labSolve(LABS.w_led, labWires(LABS.w_led, LABS.w_led.sol), {S1:true}).led.D1`);
  assert.ok(ma > 14 && ma < 15, String(ma));
});

test('code mistakes are caught', () => {
  assert.match(grade('c_follow', 'void loop() { digitalWrite(BULB, digitalRead(SWITCH)); }'), /pinMode/);
  assert.match(grade('c_pullup', 'void setup() { pinMode(BUTTON, INPUT); pinMode(BULB, OUTPUT); }\nvoid loop() { digitalWrite(BULB, !digitalRead(BUTTON)); }'), /bulb is/);
  assert.match(grade('c_toggle', 'bool on = false;\n' + board('void loop() { if (digitalRead(BUTTON)) on = !on; digitalWrite(BULB, on); }')), /bulb is/);
  assert.match(grade('c_timer', 'unsigned long t = 0;\n' + board('void loop() { if (digitalRead(BUTTON)) t = millis(); digitalWrite(BULB, millis() - t < 3000); }')), /Before any press/);
  assert.match(grade('c_blink', board('void loop() { digitalWrite(BULB, (millis() / 300) % 2); }')), /300 ms/);
});

test('other correct programs pass', () => {
  assert.equal(grade('c_blink', board('void loop() { digitalWrite(BULB, (millis() / 500) % 2); }')), '');
  assert.equal(grade('c_follow', 'const int led = 13; // pin\n' + board('void show(void) { if (digitalRead(2) == HIGH) { digitalWrite(led, HIGH); } else digitalWrite(led, LOW); }\nvoid loop() { show(); }')), '');
  assert.equal(grade('c_toggle', board('void loop() { static bool on = false; static int was = 0; int b = digitalRead(BUTTON); if (b && !was) on = !on; was = b; digitalWrite(BULB, on ? HIGH : LOW); }')), '');
});

test('bad code gets a line number and can never hang', () => {
  assert.match(grade('c_follow', 'void loop() {\n  digitalWrite(BULB, HIGH)\n}'), /Line 2: expected ";"/);
  assert.match(grade('c_follow', 'void loop() { nope = 1; }'), /isn't declared/);
  assert.match(grade('c_follow', 'void loop() { while (1) {} }'), /already repeats/);
  assert.match(grade('c_follow', 'void loop() { delay(500); }'), /millis/);
  assert.match(grade('c_follow', 'void f() { f(); f(); }\nvoid loop() { f(); }'), /keeps calling itself|too long/);
  assert.match(grade('c_follow', 'void loop() { HIGH = 0; }'), /constant/);
  assert.match(grade('c_follow', 'void loop() { constructor(); }'), /no function called/);
  assert.match(grade('c_follow', 'void loop() {'), /missing/);
  assert.match(grade('c_follow', ''), /no loop/);
  assert.match(grade('c_follow', 'void loop() { int x = 1 / 0; }'), /zero/);
});

test('a lab keeps its id and work through save and practice missed', () => {
  const a = loadApp();
  a.run(`course='LAB';Q=bankSet('LAB');state=Q.map(()=>({pick:1,checked:true,lab:'w'}));HROWS={'9':{id:'9',course:'LAB',qs:qLite()}}`);
  assert.equal(a.get(`HROWS['9'].qs.every(q=>q.lab&&q.work==='w')`), true);
  a.run(`practiceMissed('9')`);
  assert.equal(a.get('Q.length===12&&Q.every(q=>LABS[q.lab])'), true);
});

// A+ flashcard decks (week 1 mobile devices, weeks 2 and 3 networking): the cards cover every bullet of Core 1 domains
// 1.0 and 2.0, each quiz draws evenly by objective, and the flashcard pile works.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./load.js');

// CompTIA A+ 220-1201 V15 exam objectives, document version 4.0, domains 1.0 and 2.0
const OBJECTIVES = {
  'APLUS1.w1': {
    1.1: ['Battery', 'Keyboard/keys', 'RAM', 'HDD/SSD', 'Wireless cards', 'Biometrics', 'Near-field scanner features',
      'Wi-Fi antenna connector/placement', 'Camera/webcam', 'Microphone'],
    1.2: ['USB/USB-C/microUSB/miniUSB', 'Lightning', 'NFC', 'Bluetooth', 'Tethering/hotspot', 'Stylus', 'Headsets, speakers, webcam',
      'Docking station', 'Port replicator', 'Trackpad/drawing pad/track points'],
    1.3: ['3G/4G/5G', 'Wi-Fi and hotspot', 'SIM/eSIM', 'Bluetooth', 'Location services', 'MDM', 'MDM: corporate and BYOD',
      'MDM: corporate applications', 'Synchronization: data caps', 'Synchronization: mail, calendar, contacts', 'Synchronization: cloud storage'],
  },
  'APLUS1.w2': {
    2.1: ['TCP vs. UDP', '20-21 FTP', '22 SSH', '23 Telnet', '25 SMTP', '53 DNS', '67/68 DHCP', '80 HTTP', '110 POP3',
      '137-139 NetBIOS', '143 IMAP', '389 LDAP', '443 HTTPS', '445 SMB', '3389 RDP'],
    2.2: ['Frequencies', 'Channels: regulations', 'Channels: selection', 'Channels: widths', 'Bands',
      'Bluetooth', '802.11 standards', 'NFC', 'RFID'],
  },
  'APLUS1.w3': {
    2.3: ['DNS and DHCP servers', 'File and print servers', 'Mail and web servers', 'Syslog', 'AAA', 'Database servers', 'NTP',
      'Spam gateways and UTM', 'Load balancers', 'Proxy servers', 'Legacy systems, SCADA', 'IoT devices'],
    2.4: ['DNS: A and AAAA', 'DNS: CNAME', 'DNS: MX', 'DNS: TXT', 'SPF, DKIM and DMARC', 'DHCP: leases',
      'DHCP: reservations', 'DHCP: scope, exclusions', 'VLAN', 'VPN'],
    2.5: ['Routers', 'Switches', 'Access points', 'Patch panel', 'Firewall', 'PoE: injector, switch',
      'PoE: standards', 'Cable modem, DSL and ONT', 'NIC and MAC address'],
    2.6: ['IPv4: private addresses', 'IPv4: public addresses', 'IPv6', 'APIPA', 'Static and dynamic', 'Subnet mask', 'Gateway'],
    2.7: ['Satellite', 'Fiber', 'Cable', 'DSL', 'Cellular', 'WISP', 'LAN and WLAN', 'WAN and MAN', 'PAN and SAN'],
    2.8: ['Crimper', 'Cable stripper', 'Wi-Fi analyzer', 'Toner probe', 'Punchdown tool', 'Cable tester', 'Loopback plug', 'Network tap'],
  },
};
const json = (a, x) => JSON.parse(a.get(`JSON.stringify(${x})`));

const QUIZ = { 'APLUS1.w1': [3, 4], 'APLUS1.w2': [2, 6], 'APLUS1.w3': [6, 3] }; // objectives, questions per objective

test('every deck has its objectives listed here', () => {
  assert.deepEqual(json(loadApp(), 'Object.keys(APCARDS)'), Object.keys(OBJECTIVES));
});

for (const [deck, objectives] of Object.entries(OBJECTIVES)) test(`${deck} flashcards cover every objective bullet, and nothing else`, () => {
  const cards = json(loadApp(), `APCARDS['${deck}'].cards`);
  for (const c of cards) assert.ok(c.length === 4 && c.every(x => typeof x === 'string' && x.trim()), c[2]);
  assert.equal(new Set(cards.map(c => c[2])).size, cards.length);
  const want = Object.entries(objectives).flatMap(([o, b]) => b.map(x => `${o} ${x}`)).sort();
  assert.deepEqual([...new Set(cards.map(c => `${c[0]} ${c[1]}`))].sort(), want);
});

for (const [deck, [groups, each]] of Object.entries(QUIZ)) test(`the ${deck} quiz draws ${each} per objective, and its plan week links to it`, () => {
  const a = loadApp();
  const [, f] = json(a, `APCARDS['${deck}'].quiz`);
  a.run(`course='APLUS1';focus='${f}'`);
  for (let r = 0; r < 50; r++) {
    const n = {};
    const q = json(a, "bankSet('APLUS1')");
    q.forEach(x => { n[x.t] = (n[x.t] || 0) + 1 });
    assert.deepEqual(Object.values(n), Array(groups).fill(each));
    assert.equal(new Set(q.map(x => x.id)).size, groups * each);
  }
  for (const g of json(a, `CFOCUS.APLUS1.${f}.mix`)) assert.ok(json(a, "getBank('APLUS1')").filter(q => g.t.includes(q.t)).length >= 2 * each, g.label);
  const weeks = json(a, 'APLAN').filter(w => w.k === deck);
  assert.deepEqual(weeks.map(w => [w.c, w.q]), [['APLUS1', f]]);
  assert.equal(json(a, `CFOCUS.APLUS1.${f}.k`), deck);
  const row = a.get('aplanHtml()');
  assert.equal(row.split(`data-cards="${deck}"`).length, 2);
  assert.ok(row.includes(`data-focus="${f}"`));
});

test('each deck keeps its own pile when you switch', () => {
  const a = loadApp();
  a.run("fcOpen('APLUS1.w1');FC.up=true;fcGrade(true);var w1=JSON.stringify(FC.pile);fcOpen('APLUS1.w2');FC.up=true;fcGrade(false)");
  assert.equal(a.get("FC.k+' '+FC.pile.length+' '+FC.miss.length"), 'APLUS1.w2 27 1');
  a.run("fcOpen('APLUS1.w1')");
  assert.equal(a.get("FC.k==='APLUS1.w1'&&JSON.stringify(FC.pile)===w1"), true);
  assert.equal(a.get("JSON.parse(localStorage.getItem('cards_v1')).k"), 'APLUS1.w1');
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

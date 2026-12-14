// Loads the app's main inline script into a Node VM with a DOM stub,
// so the question banks and generators can be tested without a browser.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

function stub() {
  const fn = function () {};
  const p = new Proxy(fn, {
    get: (t, k) => (k === 'then' ? undefined : k === Symbol.toPrimitive ? () => '' : p),
    set: () => true,
    apply: () => p,
    construct: () => p,
  });
  return p;
}

function loadApp() {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  const store = {};
  const ctx = {
    console, Math, JSON, Date, Set, Map, Array, Object, String, Number, RegExp, Error, Symbol, Promise,
    setTimeout: () => 0, clearTimeout: () => {}, setInterval: () => 0, clearInterval: () => {},
    requestAnimationFrame: () => 0, cancelAnimationFrame: () => {},
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v) }, removeItem: k => { delete store[k] } },
    location: { hash: '', href: 'http://x/' }, history: { replaceState() {} },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    addEventListener() {}, removeEventListener() {}, scrollTo() {},
    devicePixelRatio: 1, innerWidth: 1000, innerHeight: 800, navigator: {},
    document: stub(), window: null,
  };
  ctx.window = ctx;
  ctx.document = stub();
  vm.createContext(ctx);
  try { vm.runInContext(script, ctx); } catch (e) { /* DOM-only failures after data is defined are tolerated */ }
  return {
    get: expr => vm.runInContext(expr, ctx),
    run: code => vm.runInContext(code, ctx),
  };
}

module.exports = { loadApp };

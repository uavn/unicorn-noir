#!/usr/bin/env node
/** Збирає test/smoke.js вебпаком і крутить його в мок-DOM (без браузера) */
const { execSync } = require('child_process');
const fs = require('fs'), vm = require('vm'), os = require('os'), path = require('path');

const out = fs.mkdtempSync(path.join(os.tmpdir(), 'j13-'));
execSync(`npx webpack --mode development --devtool false --entry ./test/smoke.js --output-path ${out} --output-filename t.js`, { stdio: 'inherit' });

// об'єкт, у якого будь-яке поле — знову такий самий об'єкт, і його можна викликати
const anyObj = () => new Proxy(function () {}, {
  get: (t, k) => (k === Symbol.toPrimitive || k === 'valueOf' ? () => 0
    : k === 'then' ? undefined : (t[k] || (t[k] = anyObj()))),
  set: () => true,
  apply: () => anyObj(),
  construct: () => anyObj(),
});

const canvas = () => ({ width: 0, height: 0, getContext: () => new Proxy({}, {
  get: (t, k) => t[k] || (t[k] = () => {}), set: (t, k, v) => ((t[k] = v), true) }) });
const g = {
  document: { getElementById: canvas, createElement: canvas },
  innerWidth: 800, innerHeight: 600, requestAnimationFrame: () => {},
  setTimeout: () => 0, clearTimeout: () => {},
  AudioContext: function () { return anyObj(); },
  Math, console, Set, Array, Object, JSON,
};
g.window = g;
vm.createContext(g);
let fails = 0;
g.console = { log: (s) => { if (String(s).startsWith('FAIL')) fails++; console.log(s); } };
vm.runInContext(fs.readFileSync(path.join(out, 't.js'), 'utf8'), g);
fs.rmSync(out, { recursive: true, force: true });
process.exit(fails ? 1 : 0);

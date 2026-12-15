/* Ropework Crossing Trainer - MIT (c) 2026 ipusiron. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const scripts = ['js/knot-core.js', 'js/freehand-core.js', 'js/knots.js', 'js/messages.js', 'js/i18n.js', 'js/diagram.js', 'js/tube.js'];
const names = ['KnotCore', 'FreehandCore', 'KnotData', 'KnotMessages', 'KnotI18n', 'KnotDiagram', 'KnotTube'];
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const marks = /試作|プロトタイプ|proto(?!type)|渚|本人|作者|判断\d|9章の|段階\d|第\d版|決定\d|抜け\d|試し描き|下調べ|feasibility|Codex|[CD]:[\\/]|tmp\/|scratchpad|ipusiron-work/i;

function files(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) return entry.name === '.git' ? [] : files(file);
    return entry.isFile() ? [file] : [];
  });
}

test('Classic scripts expose only the seven agreed namespaces', () => {
  const context = vm.createContext({});
  scripts.forEach(file => vm.runInContext(read(file), context, { filename: file }));
  assert.deepEqual(Object.keys(context).sort(), names.slice().sort());
  assert.equal(context.KnotData.get('bowline').id, 'bowline');
});

test('Runtime scripts avoid HTML interpretation, inline styling, network and unsafe evaluation', () => {
  const forbidden = /innerHTML|outerHTML|insertAdjacentHTML|document\.write|\b\w+\.style\b|\bfetch\s*\(|Math\.random/;
  const execution = /\beval\s*\(|new\s+Function|sessionStorage|indexedDB|document\.cookie/;
  for (const file of ['theme-init.js', ...scripts, 'app.js']) {
    assert.doesNotMatch(read(file), forbidden, file);
    assert.doesNotMatch(read(file), execution, file);
    assert.match(read(file), /Ropework Crossing Trainer - MIT/);
  }
});

test('Tracked source candidates contain no private working labels or local paths', () => {
  for (const file of files(root)) {
    if (!/\.(js|css|html|json|yml|md)$/.test(file) && !['LICENSE', '.gitattributes'].includes(path.basename(file))) continue;
    const content = fs.readFileSync(file, 'utf8');
    content.split(/\r?\n/).forEach((line, index) => {
      if (file === __filename && line.startsWith('const marks = ')) return;
      assert.doesNotMatch(line, marks, `${path.relative(root, file)}:${index + 1}`);
    });
  }
});

test('Help pauses continuous playback and preserves its opener through section changes', () => {
  const app = read('app.js');
  const start = app.indexOf('  let helpOpener');
  const source = app.slice(start, app.indexOf('  function render()', start));
  const events = {};
  const focus = [];
  const button = id => ({ focus: () => focus.push(id), addEventListener: (name, fn) => { events[name] = fn; } });
  const heading = { ...button('heading'), getBoundingClientRect: () => ({ top: 0 }) };
  const context = vm.createContext({
    helpButton: button('header'), helpHeading: heading, helpProse: { scrollTop: 0, getBoundingClientRect: () => ({ top: 0 }) },
    help: { ...button('dialog'), open: false, showModal() { this.open = true; } },
    document: { getElementById: () => heading },
    playingThrough: () => true, pause: () => focus.push('pause')
  });
  vm.runInContext('let tabAfterHelp = null; ' + source, context);
  const diagram = button('diagram');
  context.openHelp('help-diagram', diagram);
  context.openHelp('help-tabs');
  context.help.open = false;
  events.close();
  assert.deepEqual(focus, ['pause', 'heading', 'heading', 'diagram']);
  focus.length = 0;
  context.playingThrough = () => false;
  events.click();
  context.help.open = false;
  events.close();
  assert.deepEqual(focus, ['heading', 'header']);
  assert.match(app, /extraPanels\.openHelp\('help-diagram', link\)/);
});

test('The package is dependency-free and executes the local Node test runner', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.name, 'ropework-crossing-trainer');
  assert.equal(pkg.scripts.test, 'node --test "test/**/*.test.js"');
  assert.equal(pkg.dependencies, undefined);
  assert.equal(pkg.devDependencies, undefined);
  assert.match(read('.github/workflows/test.yml'), /node-version: '22'/);
  assert.match(read('.github/workflows/test.yml'), /npm test/);
});

test('The document uses local classic scripts in order and the strict policy', () => {
  const html = read('index.html');
  const loaded = Array.from(html.matchAll(/<script src="([^"]+)"([^>]*)><\/script>/g));
  assert.deepEqual(loaded.map(match => match[1]), ['theme-init.js', ...scripts, 'app.js']);
  assert.ok(loaded.slice(1).every(match => /\bdefer\b/.test(match[2])));
  assert.ok(loaded.every(match => !/type="module"/.test(match[2])));
  const policy = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; "
    + "base-uri 'none'; form-action 'none'; frame-src 'none'; object-src 'none'; connect-src 'none'";
  assert.ok(html.includes(`content="${policy}"`));
  assert.doesNotMatch(html, /\sstyle=|\son\w+=|<script[^>]*>[^<]+<\/script>/);
  for (const tab of ['steps', 'compare', 'freehand', 'reference']) {
    assert.ok(html.includes(`id="${tab}" role="tab" aria-controls="panel-${tab}"`));
    assert.ok(html.includes(`id="panel-${tab}" role="tabpanel" aria-labelledby="${tab}"`));
  }
  assert.match(html, /target="_blank" rel="noopener noreferrer"/);
});

test('The document carries OGP: the README description, the public address and the screenshot', () => {
  const html = read('index.html');
  const meta = (attr, name) => (html.match(new RegExp(`<meta ${attr}="${name}" content="([^"]*)">`)) || [])[1];
  const description = read('README.md').match(/^description_ja: "([^"]*)"$/m)[1];
  const base = 'https://ipusiron.github.io/ropework-crossing-trainer/';
  assert.equal(meta('property', 'og:title'), 'Ropework Crossing Trainer');
  assert.equal(meta('property', 'og:description'), description);
  assert.equal(meta('property', 'og:url'), base);
  assert.equal(meta('property', 'og:image'), base + 'assets/screenshot.png');
  assert.equal(meta('name', 'twitter:card'), 'summary_large_image');
  const png = fs.readFileSync(path.join(root, 'assets', 'screenshot.png'));
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200, 630]);
});

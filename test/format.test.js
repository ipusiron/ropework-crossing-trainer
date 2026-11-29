/* Ropework Crossing Trainer - MIT (c) 2026 ipusiron. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');

function files(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() && entry.name !== '.git' ? files(file) : entry.isFile() ? [file] : [];
  });
}

test('Source files keep readable line lengths and separate statements', () => {
  const source = files(root).filter(file => /\.(js|css|html)$/.test(file));
  assert.ok(source.length >= 10);
  for (const file of source) {
    const name = path.relative(root, file), lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
    const limit = name.endsWith('.html') ? 300 : name === path.join('js', 'messages.js') ? 170 : 160;
    assert.ok(lines.every(line => line.length <= limit), `${name}: longest line ${Math.max(...lines.map(line => line.length))}`);
    assert.ok(lines.length >= 8, `${name}: source should not be compressed into a few lines`);
    assert.ok(lines.every(line => !/[ \t]+$/.test(line)), `${name}: trailing whitespace`);
  }
});

/* Ropework Crossing Trainer - MIT (c) 2026 ipusiron. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const M = require('../js/messages.js');
const root = path.join(__dirname, '..');

// English is written in American spelling: on screen, in the help, the reference cards,
// the README, and in the comments and names of the code.
const BRITISH = new RegExp('\\b(?:(?:kilo|centi|milli)?metres?|litres?|greys?)\\b'
  + '|\\b\\w*(?:colour|centre|fibre|licence|theatre|favour|behaviour|neighbour|honour'
  + '|harbour|practis|catalogue|programme|travell|cancell|modell|signall'
  + '|(?:organis|recognis|realis|normalis|emphasis|summaris|minimis|maximis|analys)(?:e|ed|es|ing|ation)\\b'
  + '|whilst|amongst|towards|upwards|downwards|learnt|spelt)\\w*', 'i');
const FILES = ['index.html', 'app.js', 'style.css', 'README.en.md', 'js/diagram.js', 'js/freehand-core.js', 'js/i18n.js',
  'js/knot-core.js', 'js/knots.js', 'js/messages.js', 'js/tube.js', 'theme-init.js'];
// Addresses and the ids of two crossings in the data are names, not English prose.
const NOT_PROSE = /https?:\/\/\S+|'\/[^']*'|"(?:first|second)-centre"/g;

test('英文は米国式の綴りで書き、英国式の綴りを使わない', () => {
  const found = [];
  for (const file of FILES) {
    fs.readFileSync(path.join(root, file), 'utf8').split(/\r?\n/).forEach((line, index) => {
      const match = line.replace(NOT_PROSE, '').match(BRITISH);
      if (match) found.push(`${file}:${index + 1}: ${match[0]}`);
    });
  }
  assert.deepEqual(found, []);
  // Every English string of the dictionary, read as data, follows the same rule.
  const english = JSON.stringify(M.en);
  assert.doesNotMatch(english.replace(NOT_PROSE, ''), BRITISH);
  // The words this tool used to spell the British way now read the American way.
  for (const word of ['Paint in three colors', 'Three-coloring', 'practice tying', 'practicing to tie', 'fiber ropes']) {
    assert.ok(english.includes(word), word);
  }
});

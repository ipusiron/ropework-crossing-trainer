/* Ropework Crossing Trainer - MIT (c) 2026 ipusiron. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const css = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');
function luminance(hex) {
  const values = hex.match(/[0-9a-f]{2}/gi).map(value => {
    const n = parseInt(value, 16) / 255;
    return n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4;
  });
  return .2126 * values[0] + .7152 * values[1] + .0722 * values[2];
}
function ratio(a, b) {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
}
function tokens(theme) {
  const root = theme === 'light' ? /:root\s*\{([^}]+)\}/g : /:root\[data-theme="dark"\]\s*\{([^}]+)\}/g;
  const result = {};
  for (const match of css.matchAll(root)) {
    for (const color of match[1].matchAll(/(--[\w-]+):\s*(#[0-9a-f]{6})/gi)) result[color[1]] = color[2];
  }
  return result;
}
for (const theme of ['light', 'dark']) test(`${theme}: text, controls and crossing outlines remain distinguishable`, () => {
  const values = tokens(theme);
  for (const foreground of ['--ink', '--muted', '--accent', '--warning']) {
    for (const background of ['--panel', '--bg']) {
      assert.ok(ratio(values[foreground], values[background]) >= 4.5, `${foreground}/${background}`);
    }
  }
  for (const foreground of ['--line', '--focus']) {
    assert.ok(ratio(values[foreground], values['--panel']) >= 3, foreground);
  }
  // Tabs: text on the unselected fills, and the selected tab's outline and
  // accent edge against the page.
  for (const foreground of ['--ink', '--muted']) {
    for (const background of ['--tab-idle', '--tab-hover']) {
      assert.ok(ratio(values[foreground], values[background]) >= 4.5, `${foreground}/${background}`);
    }
  }
  for (const edge of ['--line', '--accent']) assert.ok(ratio(values[edge], values['--bg']) >= 3, `${edge}/--bg`);
  assert.ok(ratio(values['--accent'], values['--tab-idle']) >= 3, '--accent/--tab-idle');
  for (const rope of ['--rope-standing', '--rope-working']) {
    assert.ok(ratio(values['--rope-outline'], values[rope]) >= 3, `outline/${rope}`);
  }
  // Reference figures: the dots and the stripes stand apart from the rope
  // they sit on, in the figures' own blue and in the step-diagram colours of
  // the term tiles and the orange rope of card 29.
  assert.ok(ratio(values['--ref-dot'], values['--ref-rope']) >= 3, '--ref-dot/--ref-rope');
  assert.ok(ratio(values['--ref-stripe'], values['--ref-rope']) >= 3, '--ref-stripe/--ref-rope');
  for (const rope of ['--rope-standing', '--rope-working']) {
    assert.ok(ratio(values['--ref-dot-deep'], values[rope]) >= 3, `--ref-dot-deep/${rope}`);
    assert.ok(ratio(values['--ref-stripe'], values[rope]) >= 3, `--ref-stripe/${rope}`);
  }
  // Card 6 and 13 colour the letters A and B like their ropes.
  for (const letter of ['--accent', '--focus']) {
    assert.ok(ratio(values[letter], values['--panel']) >= 4.5, `${letter}/--panel (rope letters)`);
  }
});

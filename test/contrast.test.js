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
  // they sit on, in the figures' own blue and in the step-diagram colors of
  // the term tiles and the orange rope of card 29.
  assert.ok(ratio(values['--ref-dot'], values['--ref-rope']) >= 3, '--ref-dot/--ref-rope');
  assert.ok(ratio(values['--ref-stripe'], values['--ref-rope']) >= 3, '--ref-stripe/--ref-rope');
  for (const rope of ['--rope-standing', '--rope-working']) {
    assert.ok(ratio(values['--ref-dot-deep'], values[rope]) >= 3, `--ref-dot-deep/${rope}`);
    assert.ok(ratio(values['--ref-stripe'], values[rope]) >= 3, `--ref-stripe/${rope}`);
  }
  // Card 6 and 13 color the letters A and B like their ropes.
  for (const letter of ['--accent', '--focus']) {
    assert.ok(ratio(values[letter], values['--panel']) >= 4.5, `${letter}/--panel (rope letters)`);
  }
});

// Card 35's three braid strands. Colors are compared in CIELAB, as seen with
// normal color vision and as simulated for protanopia, deuteranopia and
// tritanopia (Machado, Oliveira and Fernandes 2009, severity 1).
const STRANDS = ['--rope-standing', '--rope-working', '--ref-strand-3'];
const VISION = {
  normal: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
  tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.303900]]
};
function linear(hex) {
  return hex.match(/[0-9a-f]{2}/gi).map(value => {
    const n = parseInt(value, 16) / 255;
    return n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4;
  });
}
function lab(hex, vision) {
  const rgb = VISION[vision].map(row => Math.min(1, Math.max(0, row.reduce((sum, k, i) => sum + k * linear(hex)[i], 0))));
  const f = t => t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116;
  const x = f((.4124 * rgb[0] + .3576 * rgb[1] + .1805 * rgb[2]) / .95047);
  const y = f(.2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2]);
  const z = f((.0193 * rgb[0] + .1192 * rgb[1] + .9505 * rgb[2]) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
for (const theme of ['light', 'dark']) test(`${theme}: card 35's three strand colors stand out from the figure and from each other`, () => {
  const values = tokens(theme);
  const colors = STRANDS.map(name => values[name]);
  colors.forEach((color, index) => assert.ok(ratio(color, values['--panel']) >= 3, `${STRANDS[index]}/--panel`));
  for (const vision of Object.keys(VISION)) {
    for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) {
      const difference = Math.hypot(...lab(colors[a], vision).map((v, i) => v - lab(colors[b], vision)[i]));
      assert.ok(difference >= 30, `${vision}: ${STRANDS[a]}/${STRANDS[b]} ΔE ${difference.toFixed(1)}`);
    }
  }
  // The Freehand paint: three colors of its own, each 3:1 against the frame
  // and apart from one another for every kind of vision above.
  const paint = ['--paint-1', '--paint-2', '--paint-3'];
  paint.forEach(name => assert.ok(ratio(values[name], values['--panel']) >= 3, `${name}/--panel`));
  for (const vision of Object.keys(VISION)) {
    for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) {
      const difference = Math.hypot(...lab(values[paint[a]], vision).map((v, i) => v - lab(values[paint[b]], vision)[i]));
      assert.ok(difference >= 30, `${vision}: ${paint[a]}/${paint[b]} ΔE ${difference.toFixed(1)}`);
    }
  }
  // The third color also differs in lightness, so it holds without hue.
  for (const other of [0, 1]) {
    const lightness = Math.abs(lab(colors[2], 'normal')[0] - lab(colors[other], 'normal')[0]);
    assert.ok(lightness >= 15, `${STRANDS[other]}/--ref-strand-3 ΔL ${lightness.toFixed(1)}`);
  }
});

test('暗い表示でも、「上」と「下」の札の地の色は見分けられる差を持ち、札の字は読める', () => {
  const dark = tokens('dark'), light = tokens('light');
  assert.ok(ratio(dark['--tile-over'], dark['--panel']) >= 1.8, 'dark --tile-over/--panel');
  assert.ok(ratio(light['--tile-over'], light['--panel']) >= 1.15, 'light --tile-over/--panel');
  for (const values of [dark, light]) {
    for (const foreground of ['--ink', '--muted']) assert.ok(ratio(values[foreground], values['--tile-over']) >= 4.5, foreground);
  }
  assert.match(css, /\.sequence-tile\[data-over="true"\] \{ background: var\(--tile-over\); \}/);
});

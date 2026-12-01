/* Ropework Crossing Trainer - MIT (c) 2026 ipusiron. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const M = require('../js/messages.js');
const C = require('../js/knot-core.js');
const D = require('../js/knots.js');
const app = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
const words = (lang, key) => [].concat(M.t(key, {}, lang)).join('\n');

// The lines of one step, put together the way the Steps tab does.
function stepLines(id, step, lang) {
  const knot = D.get(id), loose = knot.steps.length - 2;
  const overs = { bowline: [1, 3, 5, 6], reef: [1, 3, 4, 6], handcuff: [1, 2, 3, 4, 5, 6] }[id];
  const full = C.build(knot, { position: loose });
  const items = knot.steps[step].passes.map(pass => {
    const number = full.crossings.find(c => c.id === pass.crossing).number;
    return { pass, number, over: overs.includes(number) };
  });
  return M.crossingLines(items, lang);
}

test('同じ文になる隣り合った交点は、手順の文で1行にまとめる', () => {
  assert.deepEqual(stepLines('handcuff', 3, 'ja').lines, ['交点3・4：右の輪が、左の輪の上を通る']);
  assert.deepEqual(stepLines('handcuff', 3, 'en').lines, ['Crossings 3 and 4: the right loop passes over the left loop']);
  assert.deepEqual(stepLines('handcuff', 3, 'ja').of, [0, 0]);
  assert.deepEqual(stepLines('handcuff', 4, 'ja').lines, ['交点5・6：左の輪から引き出すロープが、右の輪のふちの上を通る',
    '交点7・8：右の輪から引き出すロープが、左の輪のふちの下をくぐる']);
  // Lines that differ stay one per crossing.
  for (const lang of M.LANGS) for (const id of D.knotIds) {
    D.get(id).steps.forEach((step, index) => {
      const { lines, of } = stepLines(id, index, lang);
      assert.equal(of.length, step.passes.length);
      assert.equal(new Set(lines).size, lines.length, `${id} ${index}`);
      lines.forEach(line => assert.doesNotMatch(line, /\{|\}|undefined/));
    });
  }
  assert.equal(stepLines('bowline', 2, 'ja').lines.length, 2);
});

test('開いた直後の案内とヘルプは、締める前の形と、その手順の番号を同じ言い方で書く', () => {
  const steps = { guideInitial: ['bowline', 'もやい結び'], reefGuideInitial: ['reef', '本結び'],
    handcuffGuideInitial: ['handcuff', 'ハンドカフノット'] };
  const help = M.ja.helpStepsBody[0];
  for (const [key, [id, name]] of Object.entries(steps)) {
    const n = D.get(id).steps.length - 2;
    assert.match(M.ja[key], new RegExp(`締める前の${name}（手順${n}）を表示しています。$`));
    assert.match(M.en[key], new RegExp(`in its open form before tightening \\(step ${n}\\)\\.$`));
    assert.match(help, new RegExp(`${name}は手順${n}`));
    assert.doesNotMatch(M.ja[key], /できあがり/);
  }
  assert.match(help, /^初めは、締める前の形/);
});

test('手順の「前へ」は英語でPrevious、見る側の「裏」はBackで、語を分ける', () => {
  assert.equal(M.en.previous, 'Previous');
  assert.equal(M.en.viewBack, 'Back');
  assert.ok(M.en.statusTight.some(line => line.includes('“Previous”')));
  assert.ok(M.en.helpStepsBody.some(line => line.includes('“Previous” to go back')));
  assert.ok(M.en.helpBody.some(line => line.includes('“Back” under “View”')));
});

test('動いている途中の「次へ」は動きを飛ばして次へ進み、「続けて再生」を「止める」に変えない', () => {
  const next = app.match(/function nextStep\(\) \{[^]*?\n {2}\}/)[0];
  assert.match(next, /if \(animation && performance\.now\(\) >= animation\.began && position < animation\.to\) position = animation\.to;/);
  assert.match(app, /const playingThrough = \(\) => playing && through;/);
  assert.match(app, /words\(playLabel, playingThrough\(\) \? 'stop' : 'play'\)/);
  assert.match(M.ja.helpStepsBody.join(''), /動いている途中で「次へ」を押すと、その手順の動きを飛ばして/);
});

test('図の高さの半分以上が画面の外のときだけ、押した結果の図を見える位置へ戻し、動きを減らす設定では動かさない', () => {
  const reveal = app.match(/function reveal\(node\) \{[^]*?\n {2}\}/)[0];
  assert.match(reveal, /const shown = Math\.min\(rect\.bottom, innerHeight\) - Math\.max\(rect\.top, 0\);/);
  assert.match(reveal, /shown \* 2 > Math\.min\(rect\.height, innerHeight\)\) return;/);
  assert.match(reveal, /block: 'nearest', behavior: reduced\.matches \? 'instant' : 'smooth'/);
  // Tiles and pick numbers, the view buttons, the display switches and the Freehand steps and paint.
  assert.ok((app.match(/revealStage\(tab\)/g) || []).length >= 7);
  assert.equal((app.match(/ctx\.reveal\(stageWrap\)/g) || []).length, 3);
});

test('見比べるの冒頭に違いを書き、ハンドカフノットを選べない理由をボタンの近くに出す', () => {
  assert.match(app, /shape === 'cowboy' \? \['compareCowboyDiff', 'compareAlias', 'compareNumbers'\]/);
  assert.match(words('ja', 'compareCowboyDiff'), /余りが大きなループの外側/);
  assert.match(words('ja', 'compareCowboyDiff'), /どの交点も上下は同じで、結ぶときに交点ができる順が違います/);
  assert.match(words('ja', 'compareReversedDiff'), /交点1の上下が逆/);
  assert.match(words('ja', 'compareReversedDiff'), /実物のひもでは確かめていません。/);
  assert.match(M.ja.compareChoiceNote, /^ハンドカフノットには見比べる形がないので/);
  // The help says at which widths the two diagrams are switched, stacked or set side by side.
  const css = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');
  assert.match(css, /@media \(max-width: 359px\) \{[^}]*[^]*?\.compare-local-tabs \{ display: flex; \}/);
  assert.ok(M.ja.helpCompareBody.some(line => line.startsWith('小さめのスマホを縦に持ったくらいの狭い画面では、図の上のボタンで')));
  assert.ok(M.ja.helpCompareBody.some(line => /ふつうのスマホを縦に持った画面では2つの図を縦に、スマホを横にした画面やタブレット・パソコンでは横に/.test(line)));
  // The help names the screen by how it is held, not by its width in pixels.
  for (const lang of ['ja', 'en']) assert.ok(M[lang].helpCompareBody.every(line => !/\d+ ?px/.test(line)));
});

test('行列式・三色彩色・消した交点の順を、カード12と「くわしく」で小さな例とともに説明する', () => {
  const card = M.ja.ref12Body.flatMap(block => block.sentences);
  assert.ok(card.length <= 14, String(card.length));
  assert.ok(card.some(line => /上を通る部分に2、下で切れた2つの部分に−1/.test(line)));
  assert.ok(card.some(line => /2×2−\(−1\)×\(−1\)＝3です。$/.test(line)));
  // The determinant is told as steps, never by the determinant of what is left.
  assert.ok(card.every(line => !/残りの行列式|行列式を求め/.test(line)));
  assert.ok(card.some(line => /図のa・b・cの3つです。$/.test(line)));
  assert.ok(card.some(line => /左上と右下を掛けた数から、右上と左下を掛けた数を引く/.test(line)));
  assert.match(app, /if \(number === 12\) \{ checkFlow\(group\); pieces\(group\); \}/);
  assert.match(M.ja.detailsLead1, /止め結びの形では3、ほどける形では1/);
  assert.match(M.ja.detailsLead2, /カード12/);
  assert.match(M.ja.detailsStepsMeaning, /2つの動かし方で消せた交点を、消した順に並べたもの$/);
  assert.match(M.ja.detailsTricolorMeaning, /3色のうち少なくとも2色を使い、どの交点でも、集まる3つの部分が全部同じ色か全部違う色/);
  assert.match(app, /\['detailsNone'\], \['detailsStepsMeaning'\]/);
});

test('言葉の意味と、書き方のねじれを直した文', () => {
  // The lock of the handcuff knot is said once in plain words.
  assert.ok(M.ja.handcuffStep5Body.some(line => /「錠」は、締めた輪がゆるまないように止めておく仕組み/.test(line)));
  // The numbers of the knot book are named as its numbers.
  assert.match(M.ja.compareAlias[0], /結びに付けた通し番号では#1034½/);
  assert.match(M.ja.handcuffFeaturesNote[0], /結びに付けた通し番号では#1140/);
  // Storing out of direct sunlight.
  const store = [...M.ja.ref17Body, ...M.ja.ref18Body].flatMap(block => block.sentences).join('');
  assert.doesNotMatch(store, /避けてしまう/);
  assert.equal((store.match(/直射日光を避けて保管する/g) || []).length, 2);
  // The key part of the bowline is named by its crossings, not by a knot name.
  assert.match(M.ja.bowlineFeatures.at(-1).items.at(-1), /交点1〜7/);
  // The note on safety closes the section about the knot.
  assert.match(app, /if \(name === 'cautions'\) closing = notes;/);
  // The view from above is named as a slant, and the limit of the tilt says which way.
  assert.equal(M.ja.viewAboveHint, '斜め上から');
  assert.match(M.ja.disabledTiltAbove, /斜め上から見下ろす角度は、60度まで/);
  // The thief knot is told in the names the steps use.
  assert.ok(M.ja.reefLookThief.includes('違うのは、端Aの余りと元が入れ替わっている所です。'));
  // The Haneda line on loaded ropes sits under tension, not under slipped.
  const terms = Object.fromEntries(M.ja.ref3Body.filter(block => block.type === 'term').map(block => [block.term, block.sentences]));
  assert.ok(!terms['引き解け（slipped）'].some(line => /羽根田治/.test(line)));
  assert.ok(terms['張力（テンション）'].some(line => /羽根田治.*（P42）。$/.test(line)));
  // The card numbers are explained without the README alone as the reason.
  assert.ok(M.ja.helpReferenceBody.some(line => /ジャンルごとに並べているので、番号は1から順にはならず/.test(line)));
  // The numbers inside the diagram cannot be pressed, and the help says how to choose a crossing.
  assert.ok(M.ja.helpRotateBody.includes('図の中の番号は押せないので、交点は札か「交点を選ぶ」の番号で選びます。'));
  // The legend of the tiles, for every knot.
  assert.equal((app.match(/'tileLegend'\]/g) || []).length, 3);
  // Card 17 shows only the photos it has.
  assert.doesNotMatch(app, /準備中|photoPending/);
});

test('札で交点を選んでいるあいだは、その手順でできた交点の丸い枠を薄くする', () => {
  const diagram = fs.readFileSync(path.join(__dirname, '..', 'js', 'diagram.js'), 'utf8');
  const css = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');
  assert.match(app, /guidesFaint: !compare && !!state\.picked,/);
  assert.match(diagram, /guides\.classList\.toggle\('is-faint', !!options\.guidesFaint\);/);
  assert.match(css, /\.stopped-guides\.is-faint \{ opacity: \.3; \}/);
});

test('幅900px未満では、手順の番号と交点の行を、取っておいた高さの下端に寄せて図のすぐ上に置く', () => {
  const css = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');
  assert.match(css, /@media \(width < 900px\) \{ \.step-info > \.step-info-content \{ align-self: end; \} \}/);
});

test('カード9の8通りの表は、回りだけ逆＝カウボーイ、3つとも逆＝標準の裏、ひねりと通しが逆＝カウボーイの裏と名付ける', () => {
  assert.match(app, /\['手順どおり', '手順どおり', '逆', 'カウボーイ', 'cowboy', 'A'\]/);
  assert.match(app, /\['逆', '逆', '手順どおり', 'カウボーイの裏', 'cowboy \(mirror\)', 'A'\]/);
  assert.match(app, /\['逆', '逆', '逆', '標準の裏', 'standard \(mirror\)', 'A'\]/);
  // The legend gives the path a short name and tells its two ways apart.
  assert.match(app, /'回り：手順3と4で、動端が固定端のまわりを回る通り方（交点4と5）。手順＝下をくぐってから上を通る、逆＝上を通ってから下をくぐる'/);
  const body = M.ja.ref9Body.flatMap(block => block.sentences);
  assert.equal(body.filter(line => line.includes('下をくぐり、上を通る')).length, 0);
  assert.ok(body.some(line => line.includes('手順どおり（固定端の下をくぐってから上を通る）と、逆（上を通ってから下をくぐる）')));
  assert.ok(M.ja.ref9Body.flatMap(block => block.sentences).every(line => !line.includes('固定端の回り方')));
});

test('カード12の図は、a・b・cの字から部分へ引き出し線を引き、3つの交点に上を通る部分の順で1・2・3を付ける', () => {
  const pieces = app.match(/function pieces\(parent\) \{[^]*?\n {2}\}/)[0];
  assert.equal((pieces.match(/leader\(drawing, /g) || []).length, 3);
  assert.match(pieces, /\[\[1, 87, 106, [^\]]+\], \[2, 133, 176, [^\]]+\], \[3, 171, 103, [^\]]+\]\]/);
  const body = M.ja.ref12Body.map(block => (block.sentences || []).join('')).join('');
  assert.match(body, /交点ごとに1行（図の1・2・3）、部分ごとに1列（図のa・b・c）/);
});

test('カウボーイ・ボーラインと見比べるときは、2つの図の余りの先を、違いの印と同じ丸で囲む', () => {
  const diagram = fs.readFileSync(path.join(__dirname, '..', 'js', 'diagram.js'), 'utf8');
  assert.match(app, /if \(compare && knot\.id === 'bowline' && \(shape === 'cowboy' \|\| variant === 'cowboy'\)\) \{/);
  assert.match(app, /guides\.push\(\{ x: tail\.x, y: tail\.y, r: 20, differs: true \}\);/);
  assert.match(diagram, /attribute\(item\.ring, 'class', value\.differs \? 'difference-ring' : 'picked-ring'\);/);
  // The ring carries "Tail position differs" in the color of the differences, its line ends on
  // the ring, and the ring counts as rope for the other labels and lines.
  assert.equal(M.ja.tailDiffersLabel, '余りの位置が違う');
  assert.equal(M.en.tailDiffersLabel, 'Tail position differs');
  assert.equal((app.match(/key: 'tailDiffersLabel', anchor: tail, ring: 20 \}/g) || []).length, 2);
  assert.match(diagram, /attribute\(item\.text, 'class', ring \? 'figure-label difference-label' : 'figure-label'\);/);
  assert.match(diagram, /inset: ring \? note\.ring : note\.inset,\n\s+extra: ring \|\| undefined, ownsExtra: !!ring,/);
});

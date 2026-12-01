'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const F = require('../js/freehand-core.js');
const crossed = [[100, 100], [300, 300], [100, 300], [300, 100]];

test('点列は枠内に収め、不正な値と連続する同じ点を除く', () => {
  const input = [[-2, 900], [0, 600], [NaN, 1], { x: 800, y: -3 }, [Infinity, 4]];
  assert.deepEqual(F.normalizePoints(input), [[0, 600], [800, 0]]);
  assert.equal(input[0][0], -2);
});

test('画面の距離を座標へ直す。倍率は正の有限値だけ使う', () => {
  assert.equal(F.pxToUnit(22, 0.5), 44);
  assert.equal(F.pxToUnit(8, 0.25), 32);
  assert.throws(() => F.pxToUnit(4, 0), RangeError);
  assert.deepEqual(F.normalizePoints([[0, 0], [1, 0], [5, 0]], { minDistancePx: 1, scale: 0.5 }), [[0, 0], [5, 0]]);
});

test('交点を位置と通過順で求め、初めはあとから描いた側が上になる', () => {
  const [c] = F.findCrossings(crossed);
  assert.equal(F.findCrossings(crossed).length, 1);
  assert.equal(c.x, 200);
  assert.equal(c.y, 200);
  assert.equal(c.number, 1);
  assert.equal(c.a.u, 0.5);
  assert.equal(c.b.u, 2.5);
  assert.equal(c.over, 'b');
  assert.ok(Math.abs(c.a.length - Math.sqrt(20000)) < 1e-8);
});

test('点の上を通る交差は一度だけ数え、触れるだけの角は数えない', () => {
  const vertex = [[100, 100], [200, 200], [300, 300], [100, 300], [200, 200], [300, 100]];
  assert.equal(F.findCrossings(vertex).length, 1);
  const touching = [[100, 200], [300, 200], [300, 300], [200, 200], [100, 300]];
  assert.equal(F.findCrossings(touching).length, 0);
});

test('端で触れる線、隣接する区間、重なる平行な区間は交点にしない', () => {
  for (const points of [[], [[1, 1]], [[0, 0], [100, 100], [200, 0]],
    [[100, 100], [300, 100], [200, 100]], [[0, 0], [100, 100], [0, 100], [50, 50]]]) {
    assert.equal(F.findCrossings(points).length, 0);
  }
});

test('交点番号は初めて出会う順で付き、上下切替で位置と番号は変わらない', () => {
  const points = [[100, 100], [700, 100], [700, 300], [200, 300], [200, 50], [500, 50], [500, 400]];
  const before = F.findCrossings(points);
  assert.ok(before.length >= 2);
  assert.deepEqual(before.map(c => c.number), before.map((_, i) => i + 1));
  assert.ok(before.every((c, i) => i === 0 || before[i - 1].a.u <= c.a.u));
  const flips = F.toggleCrossing({}, before[0].id);
  const after = F.findCrossings(points, flips);
  assert.equal(after[0].over, 'a');
  assert.deepEqual(after.map(c => [c.id, c.x, c.y, c.number]), before.map(c => [c.id, c.x, c.y, c.number]));
  assert.deepEqual(F.toggleCrossing(flips, before[0].id), {});
});

test('半径の境目を拾い、同じ距離の交点は一覧から選ぶためnullを返す', () => {
  const cs = [{ id: 'a', x: 100, y: 100 }, { id: 'b', x: 144, y: 100 }];
  assert.equal(F.nearestCrossing(cs, [78, 100], 22).id, 'a');
  assert.equal(F.nearestCrossing(cs, [77.9, 100], 22), null);
  assert.equal(F.nearestCrossing(cs, [122, 100], 22), null);
});

test('描き足しで既存の交点の上下を保つ', () => {
  const first = F.appendStroke(F.createState(), crossed);
  const flipped = F.flipCrossing(first, first.crossings[0].id);
  const extended = F.appendStroke(flipped, [[310, 90], [350, 50]]);
  assert.deepEqual(extended.points.slice(0, crossed.length), crossed);
  assert.equal(extended.crossings[0].over, 'a');
  assert.equal(first.crossings[0].over, 'b');
});

test('短い描き足しを取り消す。閾値は画面の15pxから換算する', () => {
  const state = F.appendStroke(F.createState(), [[10, 10], [100, 10]]);
  assert.equal(F.appendStroke(state, [[129, 10]], { scale: 0.5 }).notice, 'short-stroke');
  assert.equal(F.appendStroke(state, [[130, 10]], { scale: 0.5 }).points.length, 3);
  assert.equal(state.history.length, 1);
});

test('全部消したあとも戻せる。切替と描線を順に取り消せる', () => {
  const first = F.appendStroke(F.createState(), crossed);
  const flipped = F.flipCrossing(first, first.crossings[0].id);
  const empty = F.clear(flipped);
  assert.equal(empty.points.length, 0);
  const restored = F.undo(empty);
  assert.deepEqual(restored.points, crossed);
  assert.equal(restored.crossings[0].over, 'a');
  assert.equal(F.undo(restored).crossings[0].over, 'b');
  assert.equal(F.undo(F.undo(restored)).points.length, 0);
});

test('履歴は50操作までで、古いstateを変更しない', () => {
  let state = F.appendStroke(F.createState(), crossed);
  for (let i = 0; i < 70; i += 1) state = F.flipCrossing(state, state.crossings[0].id);
  assert.equal(state.history.length, 50);
  assert.equal(F.undo(F.createState()).history.length, 0);
});

test('点は2000個までに制限する', () => {
  const points = Array.from({ length: 2100 }, (_, i) => [i / 3, 100]);
  const state = F.appendStroke(F.createState(), points);
  assert.equal(state.points.length, 2000);
  assert.equal(state.notice, 'point-limit');
});

test('交点60個を超える描き足しはその回を取り消す', () => {
  const base = F.appendStroke(F.createState(), [[100, 100], [700, 100]]);
  const zigzag = Array.from({ length: 150 }, (_, i) => [100 + i * 4, i % 2 ? 150 : 50]);
  const rejected = F.appendStroke(base, zigzag);
  assert.equal(rejected.notice, 'crossing-limit');
  assert.deepEqual(rejected.points, base.points);
  assert.equal(rejected.history.length, base.history.length);
});

test('ブラウザーの通常スクリプトとしてFreehandCoreだけを公開する', () => {
  const context = vm.createContext({});
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/freehand-core.js'), 'utf8'), context);
  assert.deepEqual(Object.keys(context), ['FreehandCore']);
  assert.equal(context.FreehandCore.classify, undefined);
});

test('判定の順：線が短い、交点がない、重ねただけ、端が囲まれている、数えられない', () => {
  assert.equal(F.analyze([[0, 0], [20, 0]]).order, '0a');
  assert.deepEqual([F.analyze([[0, 0], [300, 0]]).order, F.analyze([[0, 0], [300, 0]]).verdict], ['0b', 'untied']);
  assert.deepEqual([F.analyze(crossed).order, F.analyze(crossed).layering], ['2', 'later']);
  // The end stops inside the square that the line closes in.
  const boxed = [[50, 300], [600, 300], [600, 100], [300, 100], [300, 500], [450, 500], [450, 200]];
  const layered = F.analyze(boxed);
  assert.deepEqual([layered.order, layered.verdict, layered.enclosed, layered.determinant], ['2', 'untied', 'end', null]);
  const swapped = F.analyze(boxed, F.toggleCrossing({}, F.findCrossings(boxed)[0].id));
  assert.deepEqual([swapped.order, swapped.verdict, swapped.enclosed, swapped.tricolor], ['3', 'unknown', 'end', null]);
  // Three lines through one point cannot be counted.
  const triple = [[100, 100], [500, 500], [500, 100], [100, 500], [300, 50], [300, 550]];
  const trouble = F.analyze(triple);
  assert.deepEqual([trouble.order, trouble.verdict], ['1', 'unknown']);
  assert.ok(trouble.trouble.length >= 1);
});

test('例：止め結びは行列式3で三色彩色でき、8の字結びは行列式5、ほどける絡まりは2つの動かし方で交点がなくなる', () => {
  const overhand = F.example('overhand'), eight = F.example('figure-eight'), tangle = F.example('tangle');
  const a = F.analyze(overhand.points, overhand.flips);
  assert.deepEqual([a.order, a.verdict, a.crossings, a.determinant, a.tricolor, a.name], ['5', 'knot', 3, 3, true, 'trefoil']);
  const b = F.analyze(eight.points, eight.flips);
  assert.deepEqual([b.order, b.verdict, b.crossings, b.determinant, b.tricolor, b.name], ['5', 'knot', 4, 5, false, 'figure-eight']);
  const c = F.analyze(tangle.points, tangle.flips);
  assert.deepEqual([c.order, c.verdict, c.remaining], ['4', 'untied', 0]);
  assert.deepEqual(c.moves.map(move => [move.type, move.crossings]), [['pull', [1, 2]], ['twist', [3]]]);
  // The tangle is the overhand knot with one crossing swapped.
  assert.deepEqual(tangle.points, overhand.points);
  const ids = new Set([...Object.keys(tangle.flips), ...Object.keys(overhand.flips)]);
  assert.equal([...ids].filter(id => Boolean(tangle.flips[id]) !== Boolean(overhand.flips[id])).length, 1);
  assert.equal(F.example('bowline'), null);
});

// Every combination of over and under on the two knotted examples.
function variants() {
  const out = [];
  for (const name of ['overhand', 'figure-eight']) {
    const { points } = F.example(name), crossings = F.findCrossings(points);
    for (let mask = 0; mask < 2 ** crossings.length; mask++) {
      const flips = {};
      crossings.forEach((item, index) => { if (mask & (1 << index)) flips[item.id] = true; });
      out.push({ name, points, flips });
    }
  }
  return out;
}

test('1手ずつ見る：各手の交点と区間は、計算部の消した順と同じで、その時点でとなり合う通り道を指す', () => {
  let shown = 0;
  for (const { points, flips } of [F.example('tangle'), ...variants()]) {
    const result = F.analyze(points, flips), steps = F.stepsOf(result);
    if (!['4', '6'].includes(result.order)) {
      assert.deepEqual(steps, []);
      continue;
    }
    assert.equal(steps, result.moves);
    if (!steps.length) continue;
    shown += 1;
    const crossings = F.findCrossings(points, flips);
    let rest = F.passesOf(crossings);
    steps.forEach(move => {
      const passes = rest.filter(pass => move.ids.includes(pass.id));
      assert.equal(passes.length, move.type === 'twist' ? 2 : 4);
      assert.deepEqual(move.crossings, move.ids.map(id => crossings.find(item => item.id === id).number).sort((x, y) => x - y));
      move.spans.forEach(([from, to]) => {
        assert.ok(from < to);
        // Both ends are passes of the move; nothing still on the line lies between them.
        assert.ok([from, to].every(length => passes.some(pass => pass.length === length)));
        assert.ok(!rest.some(pass => pass.length > from && pass.length < to));
      });
      if (move.type === 'pull') {
        const overs = move.spans.map(([from]) => passes.find(pass => pass.length === from).over);
        assert.notEqual(overs[0], overs[1]);
      }
      rest = rest.filter(pass => !move.ids.includes(pass.id));
    });
    if (result.order === '4') assert.equal(rest.length, 0);
  }
  assert.ok(shown >= 4, `steps shown for ${shown} shapes`);
});

function arcColour(colouring, length) {
  return colouring.arcs.find(arc => arc.spans.some(([from, to]) => length > from && length < to)).colour;
}

test('三色で塗る：どの交点でも3つの区間が同じ色か全部違う色で、3色を使い、同じ線ではいつも同じ塗り方になる', () => {
  for (const { points, flips } of [F.example('overhand'), ...variants()]) {
    const result = F.analyze(points, flips), colouring = F.colouring(points, flips);
    assert.equal(colouring !== null, result.tricolor === true);
    if (!colouring) continue;
    assert.deepEqual(F.colouring(points, flips), colouring);
    assert.deepEqual(new Set(colouring.arcs.map(arc => arc.colour)), new Set([0, 1, 2]));
    for (const item of F.findCrossings(points, flips)) {
      const under = item[item.under].length, over = item[item.over].length;
      const set = new Set([arcColour(colouring, over), arcColour(colouring, under - 1e-6), arcColour(colouring, under + 1e-6)]);
      assert.notEqual(set.size, 2, item.id);
    }
  }
  const eight = F.example('figure-eight');
  assert.equal(F.colouring(eight.points, eight.flips), null);
  assert.equal(F.analyze(eight.points, eight.flips).tricolor, false);
});

test('三色で塗る色は、塗り専用の変数を使い、図の下の見本も同じ色にする', () => {
  const css = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');
  for (const n of [1, 2, 3]) {
    assert.match(css, new RegExp(`\\.freehand-paint-${n} \\{ stroke: var\\(--paint-${n}\\); \\}`));
    assert.match(css, new RegExp(`\\.freehand-swatch-${n} \\{ background: var\\(--paint-${n}\\); \\}`));
  }
});

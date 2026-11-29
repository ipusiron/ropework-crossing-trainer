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

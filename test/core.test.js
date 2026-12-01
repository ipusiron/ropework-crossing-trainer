/* Ropework Crossing Trainer - MIT (c) 2026 ipusiron. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../js/knot-core.js');
const Data = require('../js/knots.js');
const knot = Data.get('bowline');
const expected = 'OUUOOUUOUOUOOU';
const standard = Core.build(knot);
const close = (a, b, tolerance = 1e-7) => assert.ok(Math.abs(a - b) <= tolerance, `${a} differs from ${b}`);

function segmentDistance(a, b, c, d) {
  const sub = (p, q) => [p.x - q.x, p.y - q.y, p.z - q.z];
  const dot = (p, q) => p.reduce((sum, v, i) => sum + v * q[i], 0);
  const u = sub(b, a), v = sub(d, c), w = sub(a, c);
  const aa = dot(u, u), bb = dot(u, v), cc = dot(v, v), dd = dot(u, w), ee = dot(v, w), det = aa * cc - bb * bb;
  const bound = value => Math.max(0, Math.min(1, value));
  let s = det > 1e-12 ? bound((bb * ee - cc * dd) / det) : 0;
  let t = bound((bb * s + ee) / cc);
  s = bound((bb * t - dd) / aa); t = bound((bb * s + ee) / cc);
  return Math.hypot(...w.map((value, i) => value + s * u[i] - t * v[i]));
}

function physical(frame) {
  const p = frame.points, width = frame.ropeWidth;
  let minimum = Infinity, outside = Infinity, radius = Infinity;
  for (let i = 0; i < p.length - 1; i++) {
    for (let j = i + 2; j < p.length - 1; j++) {
      if (p[j].len - p[i + 1].len < 2 * width) continue;
      const d = segmentDistance(p[i], p[i + 1], p[j], p[j + 1]);
      minimum = Math.min(minimum, d);
      const crossing = frame.crossings.some(c => Math.abs(p[i].len - c.a.len) < 2 * width
        && Math.abs(p[j].len - c.b.len) < 2 * width);
      if (!crossing) outside = Math.min(outside, d);
    }
  }
  for (let i = 1; i < p.length - 1; i++) {
    const a = Core.distance(p[i - 1], p[i]), b = Core.distance(p[i], p[i + 1]), c = Core.distance(p[i - 1], p[i + 1]);
    const s = (a + b + c) / 2, area = Math.sqrt(Math.max(0, s * (s - a) * (s - b) * (s - c)));
    if (area) radius = Math.min(radius, a * b * c / (4 * area));
  }
  const boundary = p.filter(q => q.u >= 14 && q.u <= 22);
  const area = Math.abs(boundary.reduce((sum, q, i) => {
    const r = boundary[(i + 1) % boundary.length]; return sum + q.x * r.y - q.y * r.x;
  }, 0) / 2);
  const hidden = frame.crossings.map(c => [c.under.len - width / (2 * c.sin), c.under.len + width / (2 * c.sin)])
    .sort((a, b) => a[0] - b[0]);
  const fragments = [];
  let end = hidden.length ? hidden[0][1] : 0;
  hidden.slice(1).forEach(range => {
    if (range[0] > end && range[0] - end < width) fragments.push(range[0] - end);
    end = Math.max(end, range[1]);
  });
  return { minimum, outside, radius, area, fragments };
}

test('All poses and variants preserve their control point count and roles', () => {
  assert.ok(Core.validate(knot));
  Object.values(knot.ropes[0].poses).forEach(pose => assert.equal(pose.length, 37));
  Data.shapeIds.forEach(shape => assert.equal(Core.build(knot, { shape }).lines[0].controls.length, 37));
  const invalid = JSON.parse(JSON.stringify(knot));
  invalid.ropes[0].kind = 'unknown'; assert.throws(() => Core.validate(invalid));
  invalid.ropes[0].kind = 'object'; invalid.props[0].shape = 'unknown'; assert.throws(() => Core.validate(invalid));
});

test('Seven named crossings give the complete traversal and six stopping counts', () => {
  assert.equal(standard.crossings.length, 7); assert.equal(standard.sequence, expected);
  assert.deepEqual(standard.crossings.map(c => c.number).sort(), [1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual(standard.sequences.main.map(v => v.number), [4, 5, 1, 7, 2, 3, 6, 1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(position => Core.build(knot, { position }).crossings.length), [0, 1, 3, 4, 7, 7]);
});

test('Both alternatives have the required differences and working end traversal', () => {
  assert.deepEqual(Core.compareCrossings(standard, standard), { differs: [], missing: [] });
  assert.deepEqual(Core.compareCrossings(standard, Core.build(knot, { shape: 'reversed-loop' })), { differs: [1], missing: [] });
  const cowboy = Core.build(knot, { shape: 'cowboy' });
  assert.deepEqual(Core.compareCrossings(standard, cowboy), { differs: [], missing: [] });
  const visits = cowboy.sequences.main.filter(v => v.u >= 21);
  assert.deepEqual(visits.map(v => v.number), [7, 6, 5, 4, 3, 2]);
  assert.equal(visits.map(v => v.mark).join(''), 'UOOUOU');
});

test('The bowline faces the way most sources draw it, and each crossing keeps its over and under', () => {
  // The rope down from the small loop goes round the left; the working end
  // comes up on the right. These x values are the mirror (350 - x) of the
  // figure as first drawn: standing part 226, left of the main loop 288,
  // working end rising 112, tail tip 192 (cowboy 112).
  const firstDrawn = { 1: 226, 16: 288, 20: 112 };
  for (const shape of Data.shapeIds) {
    const frame = Core.build(knot, { shape }), at = u => Core.atU(frame.points, u);
    const loop = frame.points.filter(p => p.u >= 3.5 && p.u <= 12.5);
    const center = loop.reduce((sum, p) => sum + p.x, 0) / loop.length;
    const rising = frame.points.filter(p => p.u >= 19 && p.u <= 21), down = frame.points.filter(p => p.u >= 14 && p.u <= 17);
    assert.ok(rising.every(p => p.x > center), `${shape}: working end rises on the right`);
    assert.ok(down.every(p => p.x < center), `${shape}: rope from the small loop goes down on the left`);
    for (const [u, x] of Object.entries(firstDrawn)) close(at(Number(u)).x, 350 - x);
    close(frame.points.at(-1).x, 350 - (shape === 'cowboy' ? 112 : 192));
    close(frame.props[0].at[0], 350 - 215);
  }
  // The steps keep the same order of over and under, and the front of the
  // turned figure (drawn from z) puts the same pass on top at each crossing.
  const overs = { standard: [1.26, 30.63, 12.67, 6.49, 7.48, 24.37, 32.83], cowboy: [1.26, 26.36, 12.67, 6.73, 7.5, 32.63, 24.46],
    'reversed-loop': [1.26, 30.63, 3.81, 6.49, 7.48, 24.37, 32.83] };
  for (const shape of Data.shapeIds) {
    const front = Core.projectFrame(Core.build(knot, { shape }));
    const numbers = [4, 5, 1, 7, 2, 3, 6];
    numbers.forEach((number, index) => close(front.crossings.find(c => c.number === number).over.u, overs[shape][index], .01));
  }
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(position => Core.build(knot, { position }).sequence),
    ['', 'UO', 'UOUOUO', 'OUOUOUOU', 'OUUOOUUOUOUOOU', 'OUUOOUUOUOUOOU']);
});

test('The tying order of each form is read from the data', () => {
  assert.deepEqual(Core.tyingOrder(standard), [1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual(Core.tyingOrder(Core.build(knot, { shape: 'cowboy' })), [1, 7, 6, 5, 4, 3, 2]);
  assert.deepEqual(Core.tyingOrder(Core.build(knot, { shape: 'reversed-loop' })), [1, 2, 3, 4, 5, 6, 7]);
  // Each step of the standard bowline adds its own crossings in this order.
  const added = [1, 2, 3, 4].map(position => Core.tyingOrder(Core.build(knot, { position })));
  assert.deepEqual(added, [[1], [1, 2, 3], [1, 2, 3, 4], [1, 2, 3, 4, 5, 6, 7]]);
  // The cowboy's working end meets 7 first and 2 last, as its traversal shows.
  const cowboy = Core.build(knot, { shape: 'cowboy' });
  assert.deepEqual(cowboy.sequences.main.filter(v => v.u >= 21).map(v => v.number), Core.tyingOrder(cowboy).slice(1));
});

test('A horizontal mirror with its horizontal reflection undone has no crossing differences', () => {
  assert.deepEqual(Core.compareCrossings(standard, Core.mirror(Core.mirror(standard))), { differs: [], missing: [] });
});

test('A back view with its horizontal reflection undone differs at seven crossings', () => {
  assert.deepEqual(Core.compareCrossings(standard, Core.mirror(Core.back(standard))), { differs: [1, 2, 3, 4, 5, 6, 7], missing: [] });
});

test('Every interpolated crossing has one unique identity', () => {
  for (let i = 0; i <= 1000; i++) {
    const frame = Core.build(knot, { position: i / 200 });
    assert.equal(new Set(frame.crossings.map(c => c.id)).size, frame.crossings.length, `position ${i / 200}`);
  }
});

test('Step passes identify the actual upper rope part', () => {
  knot.steps.forEach((step, position) => {
    const frame = Core.build(knot, { position });
    step.passes.forEach(pass => {
      const crossing = frame.crossings.find(c => c.id === pass.crossing);
      assert.equal(crossing.over.rope, pass.over.rope);
      assert.equal(crossing.over.part, pass.over.part);
    });
  });
});

test('The forming loop reaches two widths within 0.08 and then has a readable crossing', () => {
  let first = null, reached = null;
  for (let i = 0; i <= 200; i++) {
    const position = i / 200, frame = Core.build(knot, { position }), crossings = frame.formingCrossings;
    assert.ok(crossings.length <= 1);
    if (!crossings.length) continue;
    if (first === null) first = position;
    const c = crossings[0];
    if (c.reach >= 28 && reached === null) reached = position;
    if (reached === null) assert.equal(frame.crossings.length, 0);
    else { assert.ok(c.sin >= 0.5, `sin ${c.sin} at ${position}`); assert.ok(c.gap >= 0.4, `gap ${c.gap} at ${position}`); }
  }
  assert.ok(first !== null && reached !== null); assert.ok(reached - first <= 0.08, `${first} to ${reached}`);
});

test('Color boundaries remain two rope widths away from crossings', () => {
  for (const shape of Data.shapeIds) {
    const frame = Core.build(knot, { shape }), boundary = Core.atU(frame.points, 18);
    frame.crossings.forEach(c => assert.ok(Math.hypot(boundary.x - c.x, boundary.y - c.y) >= 28));
  }
});

test('The approaching working tip has the upper or lower relation of its upcoming crossing', () => {
  for (let i = 201; i < 800; i++) {
    const position = i / 200, frame = Core.build(knot, { position }), tip = frame.points.at(-1);
    const target = Core.build(knot, { position: Math.ceil(position) });
    target.crossings.filter(c => c.b.u > tip.u).forEach(c => {
      if (Math.hypot(tip.x - c.x, tip.y - c.y) >= 9) return;
      const other = Core.atU(frame.points, c.a.u), workingOver = c.over.u === c.b.u;
      assert.equal(tip.z > other.z, workingOver, `position ${position}, crossing ${c.number}`);
      assert.ok(Math.abs(tip.z - other.z) > 0.001);
    });
  }
});

test('T1 display heights at every completed loose crossing', () => {
  for (const shape of Data.shapeIds) for (const spread of [false, true]) {
    const frame = Core.build(knot, { shape, spread });
    frame.crossings.forEach(c => {
      assert.ok(c.over.z > 0); assert.ok(c.under.z < 0);
      close(c.gap, frame.ropeWidth * (spread ? 5 : 1));
    });
  }
});

test('T2 nonadjacent strands outside crossing neighborhoods do not overlap', () => {
  for (const shape of Data.shapeIds) for (const spread of [false, true]) {
    const frame = Core.build(knot, { shape, spread });
    assert.ok(physical(frame).outside >= frame.ropeWidth);
  }
});

test('T3 unfinished crossings remain at zero height', () => {
  for (const position of [1, 2, 3]) {
    const frame = Core.build(knot, { position });
    standard.crossings.filter(c => !frame.crossings.some(d => d.id === c.id)).forEach(c => {
      [c.a, c.b].filter(p => p.u <= frame.points.at(-1).u).forEach(p => close(Core.atU(frame.points, p.u).z, 0));
    });
  }
});

test('T4 and T5 front positions agree and back positions and depths reverse', () => {
  const front = Core.projectFrame(standard), back = Core.projectFrame(standard, { turn: 180, tilt: 0 });
  front.points.forEach((p, i) => { close(p.x, standard.points[i].x); close(p.y, standard.points[i].y); });
  back.points.forEach((p, i) => { close(p.x + standard.points[i].x, 350); close(p.depth, -standard.points[i].z); });
  assert.equal(Core.sequences(back.lines, back.crossings).main.map(v => v.mark).join(''), 'UOOUUOOUOUOUUO');
});

test('T6 projected segment order agrees with depth at every sampled overlap', () => {
  const cases = [0, 1, 2, 3, 4, 5].map(position => ({ position, shape: 'standard' }))
    .concat([{ position: 4, shape: 'cowboy' }, { position: 4, shape: 'reversed-loop' }]);
  for (const item of cases) for (const spread of [false, true]) for (const subdivisions of [12, 8, 6, 4]) {
    if (item.position === 5 && spread) continue;
    const base = Core.build(knot, { ...item, spread, subdivisions });
    for (let turn = 0; turn < 360; turn += 15) for (const tilt of [-60, -30, 0, 30, 60]) {
      if (Core.nearSide({ turn, tilt })) continue;
      const frame = Core.projectFrame(base, { turn, tilt }), ordered = Core.sortSegments(frame);
      const ids = new Map(ordered.map((part, index) => [part.id, index]));
      for (let i = 0; i < ordered.length; i++) for (let j = i + 1; j < ordered.length; j++) {
        const a = ordered[i], b = ordered[j], hit = Core.segmentHit(a.a, a.b, b.a, b.b);
        if (!hit) continue;
        const za = a.a.depth + (a.b.depth - a.a.depth) * hit.t;
        const zb = b.a.depth + (b.b.depth - b.a.depth) * hit.v;
        assert.ok(za <= zb + 1e-7, `${item.shape} ${item.position} ${turn} ${tilt} ${ids.get(a.id)} ${ids.get(b.id)}`);
      }
    }
  }
});

test('Crossings and traversal work with two ropes and a reserved object kind', () => {
  const points = list => list.map((p, i) => ({ x: p[0], y: p[1], z: p[2], u: i, len: i * 10 }));
  const lines = [{ id: 'a', kind: 'rope', points: points([[0, 5, 1], [20, 5, 1]]) },
    { id: 'b', kind: 'object', points: points([[5, 0, 0], [5, 10, 0], [15, 10, 2], [15, 0, 2]]) }];
  const catalog = [{ id: 'first', number: 1, a: { rope: 'a', u: [0, 0.5] }, b: { rope: 'b', u: [0, 1] } },
    { id: 'second', number: 2, a: { rope: 'a', u: [0.5, 1] }, b: { rope: 'b', u: [2, 3] } }];
  const crossings = Core.findCrossings(lines, catalog), visits = Core.sequences(lines, crossings);
  assert.equal(crossings.length, 2); assert.equal(visits.a.map(v => v.mark).join(''), 'OU');
  assert.equal(visits.b.map(v => v.mark).join(''), 'UO');
  assert.throws(() => Core.findCrossings(lines, []));
  assert.throws(() => Core.findCrossings(lines, [catalog[0], catalog[0], catalog[1]]));
});

test('T7 angle ranges and release-only snapping', () => {
  assert.deepEqual(Core.normalizeAngles({ turn: -15, tilt: 90 }), { turn: 345, tilt: 60 });
  assert.deepEqual(Core.normalizeAngles({ turn: 735, tilt: -90 }), { turn: 15, tilt: -60 });
  assert.deepEqual(Core.snapAngles({ turn: 5, tilt: 5 }), { turn: 5, tilt: 5 });
  assert.deepEqual(Core.snapAngles({ turn: 354, tilt: -6 }, true), { turn: 0, tilt: 0 });
  assert.deepEqual(Core.snapAngles({ turn: 186, tilt: 6 }, true), { turn: 180, tilt: 0 });
  assert.deepEqual(Core.snapAngles({ turn: 7, tilt: 0 }, true), { turn: 7, tilt: 0 });
});

test('T8 and T9 viewing regions and the signs of projection', () => {
  assert.equal(Core.classifyView({ turn: 0, tilt: 0 }), 'front');
  assert.equal(Core.classifyView({ turn: 180, tilt: 0 }), 'back');
  assert.equal(Core.classifyView({ turn: 0, tilt: 0 }, true), 'angled');
  assert.equal(Core.classifyView({ turn: 5, tilt: 0 }), 'angled');
  for (const turn of [60, 120]) assert.equal(Core.classifyView({ turn, tilt: 30 }), 'right');
  for (const turn of [59.99, 120.01]) assert.equal(Core.classifyView({ turn, tilt: 30 }), 'angled');
  for (const turn of [240, 300]) assert.equal(Core.classifyView({ turn, tilt: -30 }), 'left');
  assert.equal(Core.classifyView({ turn: 30, tilt: 45 }), 'above');
  assert.equal(Core.classifyView({ turn: 30.01, tilt: 45 }), 'angled');
  assert.equal(Core.classifyView({ turn: 0, tilt: 44.99 }), 'angled');
  assert.equal(Core.classifyView({ turn: 330, tilt: -45 }), 'below');
  for (const turn of [75, 105, 255, 285]) assert.equal(Core.nearSide({ turn }), true);
  assert.ok(Core.project({ x: 175, y: 241, z: 7 }, { turn: 90 }).x < 175);
  assert.ok(Core.project({ x: 175, y: 241, z: 7 }, { tilt: 60 }).y > 241);
});

test('T10 labels clear crossing midpoints, each other and the post', () => {
  for (const shape of Data.shapeIds) for (let turn = 0; turn < 360; turn += 15) for (const tilt of [-60, -30, 0, 30, 60]) {
    const frame = Core.projectFrame(Core.build(knot, { shape }), { turn, tilt });
    const labels = Core.labelPositions(frame, { post: true });
    labels.forEach((label, i) => {
      assert.ok(Math.hypot(label.x - label.anchor.x, label.y - label.anchor.y) >= 28 - 1e-8);
      labels.slice(i + 1).forEach(other => assert.ok(Math.hypot(label.x - other.x, label.y - other.y) >= label.r + other.r));
      frame.props.forEach(post => {
        const dx = post.b.x - post.a.x, dy = post.b.y - post.a.y, den = dx * dx + dy * dy;
        const t = den ? Math.max(0, Math.min(1, ((label.x - post.a.x) * dx + (label.y - post.a.y) * dy) / den)) : 0;
        assert.ok(Math.hypot(label.x - post.a.x - t * dx, label.y - post.a.y - t * dy) >= post.radius + label.r);
      });
    });
  }
});

test('T11 highlighting ends at neighboring crossings or eight widths', () => {
  standard.crossings.forEach(c => {
    const ranges = Core.highlightRanges(standard, c.id); assert.equal(ranges.length, 2);
    ranges.forEach((range, i) => {
      const p = i ? c.b : c.a, visits = standard.sequences.main;
      const index = visits.findIndex(v => v.crossing === c.id && Math.abs(v.u - p.u) < 1e-8);
      close(range.from, index ? visits[index - 1].len : Math.max(0, p.len - 112));
      close(range.to, index < visits.length - 1 ? visits[index + 1].len : Math.min(standard.points.at(-1).len, p.len + 112));
    });
  });
});

test('T12 tightened shape meets contact, bend, area and visible length limits', () => {
  const frame = Core.build(knot, { position: 5 }), m = physical(frame), errors = [];
  if (frame.crossings.length !== 7 || frame.sequence !== expected) errors.push('crossing traversal');
  if (m.minimum < 13.2 || m.minimum > 15.4) errors.push(`minimum ${m.minimum}`);
  frame.crossings.forEach(c => { if (c.gap < 13.3 || c.gap > 15.4) errors.push(`crossing ${c.number} gap ${c.gap}`); });
  if (m.radius < 7) errors.push(`radius ${m.radius}`);
  if (m.area < physical(standard).area * 0.9) errors.push(`area ${m.area}`);
  if (m.fragments.length) errors.push(`fragments ${m.fragments.join(',')}`);
  assert.deepEqual(errors, []);
  for (let i = 0; i <= 10; i++) assert.equal(Core.build(knot, { position: 4 + i / 10 }).sequence, expected);
});

test('T12 every tightening frame preserves order and physical separation', () => {
  for (let i = 0; i <= 20; i++) {
    const position = 4 + i / 20, frame = Core.build(knot, { position }), measured = physical(frame);
    assert.equal(frame.sequence, expected);
    assert.ok(measured.minimum >= 13.2, `minimum ${measured.minimum} at ${position}`);
    assert.ok(measured.radius >= 7, `radius ${measured.radius} at ${position}`);
    assert.deepEqual(measured.fragments, []);
  }
  const a = Core.build(knot, { position: 4 }), b = Core.build(knot, { position: 4.00001 });
  a.points.forEach((p, i) => assert.ok(Core.distance(p, b.points[i]) < 0.001));
});

test('T13 the post remains outside the rope and contacts the distal loop', () => {
  let minimum = Infinity;
  for (let i = 0; i <= 100; i++) {
    const frame = Core.build(knot, { position: i / 20 }), post = frame.props[0];
    const a = { x: post.at[0], y: post.at[1], z: -84 }, b = { ...a, z: 84 };
    for (let j = 0; j < frame.points.length - 1; j++) {
      minimum = Math.min(minimum, segmentDistance(frame.points[j], frame.points[j + 1], a, b));
    }
  }
  assert.ok(minimum >= 21, `post clearance ${minimum}`);
  const tight = Core.build(knot, { position: 5 }), post = tight.props[0];
  const far = tight.points.filter(p => p.u >= 16 && p.u <= 20);
  const contact = Math.min(...far.map(p => Math.hypot(p.x - post.at[0], p.y - post.at[1])));
  assert.ok(contact >= 21 && contact <= 24.15, `post contact ${contact}`);
});

test('T14 tube vertices lie exactly one radius from each centerline point', () => {
  const mesh = Core.tubeMesh(standard.points), n = standard.points.length;
  assert.equal(mesh.positions.length, n * 12 * 3); assert.equal(mesh.indices.length, (n - 1) * 12 * 6);
  for (let i = 0; i < n; i++) for (let j = 0; j < 12; j++) {
    const k = (i * 12 + j) * 3, p = standard.points[i];
    close(Math.hypot(mesh.positions[k] - p.x, mesh.positions[k + 1] - p.y, mesh.positions[k + 2] - p.z), 7, 0.0001);
  }
});

test('URL fields validate independently and use the first occurrence', () => {
  ['', '?knot=missing', '?step=', '?step=6', '?step=-1', '?step=1.5', '?step=04'].forEach(search => {
    assert.equal(Core.readUrl(search).step, 4); assert.equal(Core.readUrl(search).knot, 'bowline');
  });
  assert.equal(Core.readUrl('?step=2&step=3').step, 2);
  assert.equal(Core.readUrl('?knot=missing&step=1').step, 1);
  assert.equal(Core.readUrl('?step=1&vs=reversed-loop').vs, 'reversed-loop');
});

function exactClosest(a, b, c, d) {
  const sub = (p, q) => [p.x - q.x, p.y - q.y, p.z - q.z];
  const dot = (p, q) => p.reduce((sum, value, i) => sum + value * q[i], 0);
  const bound = value => Math.max(0, Math.min(1, value));
  const u = sub(b, a), v = sub(d, c), w = sub(a, c);
  const aa = dot(u, u), bb = dot(u, v), cc = dot(v, v), dd = dot(u, w), ee = dot(v, w), det = aa * cc - bb * bb;
  const pairs = [[0, bound(ee / cc)], [1, bound((ee + bb) / cc)], [bound(-dd / aa), 0], [bound((bb - dd) / aa), 1]];
  if (det > 1e-12) {
    const s = (bb * ee - cc * dd) / det, t = (aa * ee - bb * dd) / det;
    if (s >= 0 && s <= 1 && t >= 0 && t <= 1) pairs.push([s, t]);
  }
  let best = { distance: Infinity };
  pairs.forEach(([s, t]) => {
    const distance = Math.hypot(...w.map((value, i) => value + s * u[i] - t * v[i]));
    if (distance < best.distance) best = { distance, s, t };
  });
  return best;
}

function knotBounds(frame) {
  const first = frame.crossings.find(c => c.number === 4), last = frame.crossings.find(c => c.number === 1);
  const ranges = [[first.a.u, last.a.u], [4, 14], [22, 35]];
  const points = frame.points.filter(p => ranges.some(([a, b]) => p.u >= a && p.u <= b))
    .concat(ranges.flatMap(range => range.map(u => Core.atU(frame.points, u))));
  const minX = Math.min(...points.map(p => p.x)) - frame.radius, minY = Math.min(...points.map(p => p.y)) - frame.radius;
  const maxX = Math.max(...points.map(p => p.x)) + frame.radius, maxY = Math.max(...points.map(p => p.y)) + frame.radius;
  return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY };
}

test('The tightened knot boundary is at most sixty percent in both dimensions', () => {
  const tight = Core.build(knot, { position: 5 }), looseBox = knotBounds(standard), tightBox = knotBounds(tight);
  for (const frame of [standard, tight]) {
    const box = knotBounds(frame);
    frame.crossings.forEach(c => {
      assert.ok(c.x >= box.minX && c.x <= box.maxX && c.y >= box.minY && c.y <= box.maxY);
    });
  }
  assert.ok(tightBox.width <= looseBox.width * 0.6, `width ${tightBox.width} / ${looseBox.width}`);
  assert.ok(tightBox.height <= looseBox.height * 0.6, `height ${tightBox.height} / ${looseBox.height}`);
});

test('The small loop leaves no empty interval wider than one rope width', () => {
  const frame = Core.build(knot, { position: 5 }), byNumber = number => frame.crossings.find(c => c.number === number);
  const upper = Math.max(byNumber(3).y, byNumber(6).y), lower = Math.min(byNumber(2).y, byNumber(7).y);
  const loop = byNumber(1);
  const cut = (from, to, y) => {
    const points = frame.points.filter(p => p.u >= from && p.u <= to), hits = [];
    points.slice(0, -1).forEach((p, i) => {
      const q = points[i + 1];
      if ((p.y < y) === (q.y < y) || p.y === q.y) return;
      hits.push(p.x + (q.x - p.x) * (y - p.y) / (q.y - p.y));
    });
    return hits;
  };
  for (const fraction of [0.25, 0.5, 0.75]) {
    const y = upper + (lower - upper) * fraction;
    const rim = cut(loop.a.u, loop.b.u, y).sort((a, b) => a - b);
    const inner = cut(22, 25, y).concat(cut(32, 35, y)).sort((a, b) => a - b);
    assert.equal(rim.length, 2); assert.equal(inner.length, 2);
    assert.ok(inner[0] > rim[0] && inner[1] < rim[1]);
    const xs = [rim[0], ...inner, rim[1]];
    xs.slice(1).forEach((x, i) => {
      const empty = Math.max(0, x - xs[i] - frame.ropeWidth);
      assert.ok(empty <= frame.ropeWidth, `empty interval ${empty} at fraction ${fraction}`);
    });
  }
});

test('The small loop has at least six separate contacts within one to one point two widths', () => {
  const frame = Core.build(knot, { position: 5 }), p = frame.points, width = frame.ropeWidth, candidates = [];
  const inLoop = u => (u >= 3.5 && u <= 13) || (u >= 22 && u <= 25) || (u >= 32 && u <= 35);
  for (let i = 0; i < p.length - 1; i++) for (let j = i + 2; j < p.length - 1; j++) {
    if (p[j].len - p[i + 1].len < 2 * width) continue;
    if (!inLoop(p[i].u) || !inLoop(p[j].u)) continue;
    const q = exactClosest(p[i], p[i + 1], p[j], p[j + 1]);
    if (q.distance < width || q.distance > width * 1.2) continue;
    const a = p[i].len + q.s * (p[i + 1].len - p[i].len), b = p[j].len + q.t * (p[j + 1].len - p[j].len);
    candidates.push({ distance: q.distance, a, b });
  }
  const separate = [];
  candidates.sort((a, b) => a.distance - b.distance).forEach(c => {
    if (!separate.some(d => Math.abs(c.a - d.a) < width && Math.abs(c.b - d.b) < width)) separate.push(c);
  });
  assert.ok(separate.length >= 6, `${separate.length} contacts`);
});

test('Both sides of the collar remain within one to one point two widths of the standing line', () => {
  const frame = Core.build(knot, { position: 5 }), standing = frame.points.filter(p => p.u <= 5);
  for (const u of [26, 29]) {
    const p = Core.atU(frame.points, u), q = { ...p, z: p.z + 1e-9 };
    const distance = Math.min(...standing.slice(0, -1).map((a, i) => exactClosest(p, q, a, standing[i + 1]).distance));
    assert.ok(distance >= frame.ropeWidth && distance <= frame.ropeWidth * 1.2, `collar ${u}: ${distance}`);
  }
});

test('Twenty one tightening frames preserve crossing identity and exact segment clearance', () => {
  const visits = standard.sequences.main.map(p => p.number);
  for (let i = 0; i <= 20; i++) {
    const position = 4 + i / 20, frame = Core.build(knot, { position }), p = frame.points;
    assert.equal(frame.crossings.length, 7); assert.equal(frame.sequence, expected);
    assert.deepEqual(frame.sequences.main.map(v => v.number), visits);
    let minimum = Infinity;
    for (let a = 0; a < p.length - 1; a++) for (let b = a + 2; b < p.length - 1; b++) {
      if (p[b].len - p[a + 1].len < 2 * frame.ropeWidth) continue;
      minimum = Math.min(minimum, exactClosest(p[a], p[a + 1], p[b], p[b + 1]).distance);
    }
    assert.ok(minimum >= 13.2, `minimum ${minimum} at ${position}`);
  }
});

test('The tightened centerline keeps a bend radius of at least 6.5 with forty eight subdivisions', () => {
  const frame = Core.build(knot, { position: 5, subdivisions: 48 }), points = frame.points;
  let minimum = Infinity;
  for (let i = 1; i < points.length - 1; i++) {
    const a = Core.distance(points[i - 1], points[i]), b = Core.distance(points[i], points[i + 1]);
    const c = Core.distance(points[i - 1], points[i + 1]), s = (a + b + c) / 2;
    const area = Math.sqrt(Math.max(0, s * (s - a) * (s - b) * (s - c)));
    if (area) minimum = Math.min(minimum, a * b * c / (4 * area));
  }
  assert.ok(minimum >= 6.5, `bend radius ${minimum}`);
});

// The determinant of a closed curve, from the coloring matrix: each crossing
// gives 2 to the arc passing over and -1 to the two arcs that end under it.
function determinant(points) {
  const crossings = Core.findCrossings(points), n = crossings.length;
  const unders = crossings.map(c => c.under.u).sort((a, b) => a - b);
  const arcOf = u => (unders.filter(value => value <= u + 1e-9).length - 1 + n) % n;
  const rows = crossings.map(c => {
    const row = Array(n).fill(0), k = unders.indexOf(c.under.u);
    row[k] -= 1; row[(k - 1 + n) % n] -= 1; row[arcOf(c.over.u)] += 2;
    return row.slice(0, n - 1);
  }).slice(0, n - 1);
  let value = 1;
  for (let i = 0; i < rows.length; i++) {
    let pivot = i;
    for (let j = i; j < rows.length; j++) if (Math.abs(rows[j][i]) > Math.abs(rows[pivot][i])) pivot = j;
    if (Math.abs(rows[pivot][i]) < 1e-12) return 0;
    if (pivot !== i) [rows[pivot], rows[i]] = [rows[i], rows[pivot]];
    value *= rows[i][i];
    for (let j = i + 1; j < rows.length; j++) {
      const factor = rows[j][i] / rows[i][i];
      for (let l = i; l < rows.length; l++) rows[j][l] -= factor * rows[i][l];
    }
  }
  return { crossings: n, determinant: Math.round(Math.abs(value)) };
}

test('組みひものカードの2つの図は、どちらも交点4つ・行列式5で、表の8の字結び目（4₁）と合う', () => {
  const figure = Core.braidFigure();
  assert.deepEqual(figure.word, [1, -2, 1, -2]);
  assert.deepEqual(determinant(figure.braid), { crossings: 4, determinant: 5 });
  assert.deepEqual(determinant(figure.knot), { crossings: 4, determinant: 5 });
  // The same reading gives 3 for the trefoil, as in card 11's table.
  const trefoil = Core.braidClosure([1, 1, 1], { x: [40, 80], top: 60, row: 40,
    arcs: [{ reach: 200, depth: 40 }, { reach: 160, depth: 20 }] });
  assert.deepEqual(determinant(trefoil), { crossings: 3, determinant: 3 });
  // Along the braid every strand passes over and under in turn.
  const crossings = Core.findCrossings(figure.braid);
  const passes = crossings.flatMap(c => [[c.over.u, 'over'], [c.under.u, 'under']]).sort((a, b) => a[0] - b[0]);
  passes.forEach((pass, index) => assert.notEqual(pass[1], passes[(index + 1) % passes.length][1]));
  // The four crossings are one above another in the drawing, in the order σ1 σ2⁻¹ σ1 σ2⁻¹.
  const rows = crossings.slice().sort((a, b) => a.y - b.y);
  assert.deepEqual(rows.map(c => Math.round(c.x)), [64, 104, 64, 104]);
  // The drawing colors the strands by the top end each pass leaves from:
  // the number changes only at a top end, and the closed curve is one loop
  // through all three.
  const braid = figure.braid;
  const changes = braid.filter((p, i) => i + 1 < braid.length && p.strand !== braid[i + 1].strand);
  assert.equal(changes.length, 2);
  assert.ok(changes.every(p => p.y === 96 && [44, 84, 124].includes(p.x)), 'color changes at the top ends');
  assert.deepEqual([braid[0].x, braid[0].y, braid.at(-1).x, braid.at(-1).y], [44, 96, 44, 96]);
  assert.deepEqual(Array.from(new Set(braid.map(p => p.strand))), [0, 1, 2]);
});

test('組みひものカードの8の字結び目は、4つの交点のどの2つも、ロープの太さの3倍以上離れている', () => {
  // The rope is drawn as wide as the outline stroke of `.ref-rope`.
  const css = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'style.css'), 'utf8');
  const thickness = Number(css.match(/\.ref-rope\s*\{[^}]*stroke-width:\s*([\d.]+)/)[1]);
  const crossings = Core.findCrossings(Core.braidFigure().knot);
  assert.equal(crossings.length, 4);
  for (let i = 0; i < crossings.length; i++) {
    for (let j = i + 1; j < crossings.length; j++) {
      const gap = Math.hypot(crossings[i].x - crossings[j].x, crossings[i].y - crossings[j].y);
      assert.ok(gap >= thickness * 3, `crossings ${i} and ${j} are ${gap.toFixed(1)} apart`);
    }
  }
});

test('a compared shape can give each rope its own parts', () => {
  const copy = JSON.parse(JSON.stringify(knot));
  const shape = copy.shapes[0], rope = copy.ropes[0];
  const swapped = rope.parts.map(part => ({ ...part, role: part.role === 'working' ? 'standing' : 'working' }));
  shape.ropeParts = { [rope.id]: swapped };
  const frame = Core.build(copy, { shape: shape.id });
  const line = frame.lines.find(item => item.id === rope.id);
  assert.deepEqual(line.parts, swapped);
  const plain = Core.build(knot, { shape: shape.id }).lines.find(item => item.id === rope.id);
  assert.notDeepEqual(plain.parts, swapped);
});

// Card 9: reversing the twist (crossing 1), the pass through the small loop
// (crossings 2, 3, 6 and 7) and the path round the standing part (4 and 5)
// all at once gives the mirror of the standard bowline: the crossings meet
// in the same order with every over and under and every handedness swapped.
test('T9 reversing all three choices of the bowline gives the mirror of the standard form', () => {
  const frame = Core.build(knot, { position: 4 });
  const sign = {};
  frame.crossings.forEach(c => {
    const [over, under] = c.a.z > c.b.z ? [c.a, c.b] : [c.b, c.a];
    sign[c.number] = Math.sign(over.dx * under.dy - over.dy * under.dx);
  });
  const code = flips => frame.sequences.main.map(p => {
    const flipped = flips.includes(p.number);
    return String(p.number) + (p.over !== flipped ? 'O' : 'U') + String(sign[p.number] * (flipped ? -1 : 1));
  }).join(' ');
  const mirror = code(frame.crossings.map(c => c.number));
  assert.equal(code([1, 2, 3, 6, 7, 4, 5]), mirror);
  for (const partial of [[1], [2, 3, 6, 7], [4, 5], [1, 4, 5], [2, 3, 6, 7, 4, 5]]) assert.notEqual(code(partial), mirror);
});

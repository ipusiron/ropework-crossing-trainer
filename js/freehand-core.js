/* Ropework Crossing Trainer - MIT (c) 2026 ipusiron. */
(function (root, make) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = make();
  else root.FreehandCore = make();
}(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';

  const WIDTH = 800;
  const HEIGHT = 600;
  const POINT_LIMIT = 2000;
  const CROSSING_LIMIT = 60;
  const HISTORY_LIMIT = 50;
  const EPSILON = 1e-8;
  const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
  const subtract = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const clamp = (n, low, high) => Math.max(low, Math.min(high, n));

  function pxToUnit(pixels, scale = 1) {
    if (!Number.isFinite(pixels) || !Number.isFinite(scale) || scale <= 0) {
      throw new RangeError('A finite size and a positive scale are required.');
    }
    return pixels / scale;
  }

  function normalizePoints(input, options = {}) {
    const width = options.width ?? WIDTH;
    const height = options.height ?? HEIGHT;
    const limit = options.maxPoints ?? POINT_LIMIT;
    const minimum = pxToUnit(options.minDistancePx ?? 0, options.scale ?? 1);
    const result = [];
    for (const value of input || []) {
      const x = Array.isArray(value) ? value[0] : value && value.x;
      const y = Array.isArray(value) ? value[1] : value && value.y;
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      const point = [clamp(x, 0, width), clamp(y, 0, height)];
      const last = result[result.length - 1];
      if (last && distance(last, point) <= Math.max(EPSILON, minimum)) continue;
      if (result.length >= limit) break;
      result.push(point);
    }
    return result;
  }

  function lengths(points) {
    const out = [0];
    for (let i = 1; i < points.length; i += 1) out.push(out[i - 1] + distance(points[i - 1], points[i]));
    return out;
  }

  function pathLength(points) {
    if (points.length < 2) return 0;
    return lengths(points).at(-1);
  }

  function pointAt(points, u) {
    const i = Math.min(points.length - 2, Math.floor(u));
    const t = u - i;
    return [points[i][0] + (points[i + 1][0] - points[i][0]) * t,
      points[i][1] + (points[i + 1][1] - points[i][1]) * t];
  }

  // The four rays must alternate. A corner that only touches another line is not a crossing.
  function passesThrough(points, a, b, center) {
    const rays = [];
    for (const [branch, u] of [[0, a], [1, b]]) {
      const delta = Math.min(1e-5, u / 2, (points.length - 1 - u) / 2);
      for (const side of [-1, 1]) {
        const p = pointAt(points, u + side * delta);
        rays.push({ branch, angle: Math.atan2(p[1] - center[1], p[0] - center[0]) });
      }
    }
    rays.sort((x, y) => x.angle - y.angle);
    return rays.every((ray, i) => {
      const next = rays[(i + 1) % rays.length];
      const gap = (next.angle - ray.angle + Math.PI * 2) % (Math.PI * 2);
      return ray.branch !== next.branch && gap > EPSILON;
    });
  }

  function findCrossings(input, flips = {}) {
    const points = normalizePoints(input);
    const traveled = lengths(points);
    const found = [];
    for (let i = 0; i < points.length - 1; i += 1) {
      const a = points[i], b = points[i + 1], ab = subtract(b, a);
      for (let j = i + 2; j < points.length - 1; j += 1) {
        const c = points[j], d = points[j + 1], cd = subtract(d, c);
        if (Math.max(a[0], b[0]) < Math.min(c[0], d[0]) || Math.min(a[0], b[0]) > Math.max(c[0], d[0])) continue;
        if (Math.max(a[1], b[1]) < Math.min(c[1], d[1]) || Math.min(a[1], b[1]) > Math.max(c[1], d[1])) continue;
        const divisor = cross(ab, cd);
        if (Math.abs(divisor) < EPSILON) continue;
        const ac = subtract(c, a), t = cross(ac, cd) / divisor, s = cross(ac, ab) / divisor;
        if (t < -EPSILON || t > 1 + EPSILON || s < -EPSILON || s > 1 + EPSILON) continue;
        const u = i + clamp(t, 0, 1), v = j + clamp(s, 0, 1);
        if (u <= EPSILON || v >= points.length - 1 - EPSILON || v - u <= EPSILON) continue;
        if (found.some(item => Math.abs(item.a.u - u) < EPSILON && Math.abs(item.b.u - v) < EPSILON)) continue;
        const position = pointAt(points, u);
        if (!passesThrough(points, u, v, position)) continue;
        const first = Math.floor(u + EPSILON), second = Math.floor(v + EPSILON);
        const id = `c${first}:${second}`;
        const over = flips[id] ? 'a' : 'b';
        found.push({ id, number: 0, x: position[0], y: position[1], over, under: over === 'a' ? 'b' : 'a',
          a: { segment: first, t: u - first, u, length: traveled[i] + clamp(t, 0, 1) * distance(a, b) },
          b: { segment: second, t: v - second, u: v, length: traveled[j] + clamp(s, 0, 1) * distance(c, d) } });
      }
    }
    found.sort((a, b) => a.a.u - b.a.u || a.b.u - b.b.u);
    return found.map((item, index) => ({ ...item, number: index + 1 }));
  }

  function toggleCrossing(flips, id) {
    const next = { ...flips };
    if (next[id]) delete next[id];
    else next[id] = true;
    return next;
  }

  function nearestCrossing(crossings, point, radius) {
    const ordered = crossings.map(item => ({ item, d: distance([item.x, item.y], point) }))
      .filter(item => item.d <= radius + EPSILON).sort((a, b) => a.d - b.d);
    if (!ordered.length || (ordered[1] && Math.abs(ordered[0].d - ordered[1].d) < EPSILON)) return null;
    return ordered[0].item;
  }

  function snapshot(state) {
    return { points: state.points.map(point => point.slice()), flips: { ...state.flips } };
  }

  function createState() {
    return { points: [], flips: {}, crossings: [], history: [], notice: null };
  }

  function commit(state, points, flips, notice = null) {
    return { points, flips, crossings: findCrossings(points, flips), notice,
      history: [...state.history, snapshot(state)].slice(-HISTORY_LIMIT) };
  }

  function appendStroke(state, input, options = {}) {
    const incoming = normalizePoints(input, { ...options, maxPoints: POINT_LIMIT + 1 });
    if (!incoming.length) return state;
    const joined = state.points.length ? [state.points.at(-1), ...incoming] : incoming;
    if (state.points.length && pathLength(joined) < pxToUnit(options.minStrokePx ?? 15, options.scale ?? 1)) {
      return { ...state, notice: 'short-stroke' };
    }
    const candidates = normalizePoints([...state.points, ...incoming], { ...options, maxPoints: POINT_LIMIT + 1 });
    const points = candidates.slice(0, POINT_LIMIT);
    const crossings = findCrossings(points, state.flips);
    if (crossings.length > CROSSING_LIMIT) return { ...state, notice: 'crossing-limit' };
    if (points.length === state.points.length) return { ...state, notice: 'point-limit' };
    return commit(state, points, { ...state.flips }, candidates.length > POINT_LIMIT ? 'point-limit' : null);
  }

  function flipCrossing(state, id) {
    if (!state.crossings.some(item => item.id === id)) return state;
    return commit(state, state.points.map(point => point.slice()), toggleCrossing(state.flips, id));
  }

  function clear(state) {
    if (!state.points.length) return state;
    return commit(state, [], {});
  }

  function undo(state) {
    if (!state.history.length) return state;
    const previous = state.history.at(-1);
    return { points: previous.points.map(point => point.slice()), flips: { ...previous.flips },
      crossings: findCrossings(previous.points, previous.flips), history: state.history.slice(0, -1), notice: null };
  }

  // The passes along the line, in drawing order. Each crossing is passed twice:
  // first by the earlier stroke (a), then by the later one (b).
  function passesOf(crossings) {
    return crossings.flatMap(item => ['a', 'b'].map(pass => ({ id: item.id, number: item.number,
      over: item.over === pass, length: item[pass].length, u: item[pass].u })))
      .sort((x, y) => x.u - y.u);
  }

  // Lines too close to tell apart (step 1 of the check): two crossings nearer
  // than 6 px, a crossing at too shallow an angle, or two parts of the line
  // that run within 4 px of each other for 10 px or more away from a crossing.
  function troubleSpots(points, crossings, scale = 1) {
    const px = value => pxToUnit(value, scale), spots = [];
    crossings.forEach((item, index) => {
      crossings.slice(index + 1).forEach(other => {
        if (distance([item.x, item.y], [other.x, other.y]) < px(6)) spots.push({ x: (item.x + other.x) / 2, y: (item.y + other.y) / 2 });
      });
      const a = subtract(points[item.a.segment + 1], points[item.a.segment]);
      const b = subtract(points[item.b.segment + 1], points[item.b.segment]);
      if (Math.abs(cross(a, b)) / (Math.hypot(...a) * Math.hypot(...b)) < 0.2) spots.push({ x: item.x, y: item.y });
    });
    const traveled = lengths(points), total = traveled.at(-1), step = px(2), samples = [];
    for (let length = 0, i = 1; length <= total; length += step) {
      while (i < points.length - 1 && traveled[i] < length) i += 1;
      const span = traveled[i] - traveled[i - 1] || 1, t = clamp((length - traveled[i - 1]) / span, 0, 1);
      const p = [points[i - 1][0] + (points[i][0] - points[i - 1][0]) * t, points[i - 1][1] + (points[i][1] - points[i - 1][1]) * t];
      if (crossings.every(item => distance(p, [item.x, item.y]) > px(24))) samples.push({ p, length });
    }
    const size = px(4), grid = new Map(), key = (x, y) => `${x},${y}`;
    samples.forEach((sample, index) => {
      const k = key(Math.floor(sample.p[0] / size), Math.floor(sample.p[1] / size));
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push(index);
    });
    let run = 0;
    samples.forEach((sample, index) => {
      const gx = Math.floor(sample.p[0] / size), gy = Math.floor(sample.p[1] / size);
      let close = false;
      for (let dx = -1; dx <= 1 && !close; dx += 1) {
        for (let dy = -1; dy <= 1 && !close; dy += 1) {
          close = (grid.get(key(gx + dx, gy + dy)) || []).some(other => Math.abs(samples[other].length - sample.length) >= px(30)
            && distance(samples[other].p, sample.p) < size);
        }
      }
      const previous = samples[index - 1];
      run = close ? (previous && sample.length - previous.length <= step * 1.5 ? run + 1 : 1) : 0;
      if (run * step >= px(10) && run * step < px(10) + step) spots.push({ x: sample.p[0], y: sample.p[1] });
    });
    return spots;
  }

  // Whether each end lies in a region closed in by the line (step 3). The
  // line is marked on a grid of one unit, the open space is filled from the
  // edge of the frame, and a point just beyond each end is looked up.
  function enclosedEnds(points) {
    const width = WIDTH + 2, height = HEIGHT + 2, wall = new Uint8Array(width * height);
    const at = (x, y) => (Math.floor(y) + 1) * width + Math.floor(x) + 1;
    for (let i = 1; i < points.length; i += 1) {
      const a = points[i - 1], b = points[i], count = Math.max(1, Math.ceil(distance(a, b) * 4));
      for (let k = 0; k <= count; k += 1) {
        const x = a[0] + (b[0] - a[0]) * k / count, y = a[1] + (b[1] - a[1]) * k / count;
        if (x >= 0 && y >= 0 && x < WIDTH && y < HEIGHT) wall[at(x, y)] = 1;
      }
    }
    const open = new Uint8Array(width * height), queue = new Int32Array(width * height);
    let head = 0, tail = 0;
    const push = index => { if (!wall[index] && !open[index]) { open[index] = 1; queue[tail++] = index; } };
    for (let x = 0; x < width; x += 1) { push(x); push((height - 1) * width + x); }
    for (let y = 0; y < height; y += 1) { push(y * width); push(y * width + width - 1); }
    while (head < tail) {
      const index = queue[head++], x = index % width;
      if (x > 0) push(index - 1);
      if (x < width - 1) push(index + 1);
      if (index >= width) push(index - width);
      if (index < width * (height - 1)) push(index + width);
    }
    const outside = (tip, from) => {
      const size = distance(tip, from) || 1, dx = (tip[0] - from[0]) / size, dy = (tip[1] - from[1]) / size;
      for (const reach of [3, 5, 8]) {
        const x = tip[0] + dx * reach, y = tip[1] + dy * reach;
        if (x < 0 || y < 0 || x >= WIDTH || y >= HEIGHT) return true;
        if (!wall[at(x, y)]) return Boolean(open[at(x, y)]);
      }
      return true;
    };
    const back = (index, step) => {
      let j = index + step;
      while (j > 0 && j < points.length - 1 && distance(points[j], points[index]) < 2) j += step;
      return points[clamp(j, 0, points.length - 1)];
    };
    return { start: !outside(points[0], back(0, 1)), end: !outside(points.at(-1), back(points.length - 1, -1)) };
  }

  // Remove crossings with the two moves (step 4), always taking the first
  // place in drawing order: a twist (the same crossing twice in a row), then
  // two strands that pass the same two crossings one after the other, one
  // strand over both. Each move keeps the stretches of line it acts on.
  function reduce(passes) {
    let rest = passes.slice();
    const moves = [];
    for (;;) {
      let move = null;
      for (let k = 0; k + 1 < rest.length && !move; k += 1) {
        if (rest[k].id === rest[k + 1].id) {
          move = { type: 'twist', crossings: [rest[k].number], ids: [rest[k].id], spans: [[rest[k].length, rest[k + 1].length]] };
        }
      }
      for (let k = 0; k + 1 < rest.length && !move; k += 1) {
        const x = rest[k], y = rest[k + 1];
        if (x.id === y.id || x.over !== y.over) continue;
        for (let m = 0; m + 1 < rest.length && !move; m += 1) {
          if (Math.abs(m - k) < 2) continue;
          const pair = [rest[m].id, rest[m + 1].id];
          if (pair.includes(x.id) && pair.includes(y.id)) {
            const numbers = [x.number, y.number].sort((p, q) => p - q);
            move = { type: 'pull', crossings: numbers, ids: [x.id, y.id],
              spans: [[x.length, y.length], [rest[m].length, rest[m + 1].length]].sort((p, q) => p[0] - q[0]) };
          }
        }
      }
      if (!move) return { moves, rest };
      rest = rest.filter(pass => !move.ids.includes(pass.id));
      moves.push(move);
    }
  }

  // The colouring matrix of the line with its ends joined far away. Arc j
  // leaves the j-th pass under and runs to the next one; the arc through the
  // ends wraps round. Each crossing gives 2 x (arc over) - (two arcs under).
  function colouringMatrix(passes) {
    const unders = passes.map((pass, index) => pass.over ? -1 : index).filter(index => index >= 0);
    const n = unders.length, ids = unders.map(index => passes[index].id);
    const arcAt = index => {
      let arc = n - 1;
      unders.forEach((under, j) => { if (under < index) arc = j; });
      return arc;
    };
    const matrix = ids.map(() => new Array(n).fill(0));
    unders.forEach((under, j) => {
      const row = matrix[j], overIndex = passes.findIndex(pass => pass.id === passes[under].id && pass.over);
      row[j] -= 1;
      row[(j + n - 1) % n] -= 1;
      row[arcAt(overIndex)] += 2;
    });
    return { matrix, unders };
  }

  // Exact determinant by fraction-free elimination (Bareiss) in BigInt.
  function determinantOf(passes) {
    const { matrix } = colouringMatrix(passes), n = matrix.length - 1;
    if (n <= 0) return 1;
    const a = matrix.slice(0, n).map(row => row.slice(0, n).map(BigInt));
    let previous = 1n, sign = 1n;
    for (let k = 0; k < n - 1; k += 1) {
      if (a[k][k] === 0n) {
        const swap = a.findIndex((row, i) => i > k && row[k] !== 0n);
        if (swap < 0) return 0;
        [a[k], a[swap]] = [a[swap], a[k]];
        sign = -sign;
      }
      for (let i = k + 1; i < n; i += 1) {
        for (let j = k + 1; j < n; j += 1) a[i][j] = (a[i][j] * a[k][k] - a[i][k] * a[k][j]) / previous;
      }
      previous = a[k][k];
    }
    const value = sign * a[n - 1][n - 1];
    return Number(value < 0n ? -value : value);
  }

  // A colouring of the drawn line in three colours, or null. The arcs are
  // those of the line as drawn. Of all the colourings, the first in a fixed
  // count over the free arcs that is not one colour throughout is taken, and
  // renamed so that colours appear as 0, 1, 2 from the start of the line.
  function threeColouring(crossings) {
    const passes = passesOf(crossings);
    const { matrix, unders } = colouringMatrix(passes), n = matrix.length;
    if (n < 2) return null;
    const rows = matrix.map(row => row.map(value => ((value % 3) + 3) % 3)), pivots = [];
    let r = 0;
    for (let c = 0; c < n && r < n; c += 1) {
      const found = rows.findIndex((row, i) => i >= r && row[c] !== 0);
      if (found < 0) continue;
      [rows[r], rows[found]] = [rows[found], rows[r]];
      const inverse = rows[r][c];
      rows[r] = rows[r].map(value => (value * inverse) % 3);
      rows.forEach((row, i) => {
        if (i !== r && row[c]) { const f = row[c]; rows[i] = row.map((value, j) => ((value - f * rows[r][j]) % 3 + 3) % 3); }
      });
      pivots.push(c);
      r += 1;
    }
    const free = Array.from({ length: n }, (_, c) => c).filter(c => !pivots.includes(c));
    const limit = 3 ** Math.min(free.length, 10);
    for (let count = 1; count < limit; count += 1) {
      const colours = new Array(n).fill(0);
      free.forEach((c, i) => { colours[c] = Math.floor(count / 3 ** i) % 3; });
      pivots.forEach((c, i) => {
        colours[c] = (3 - rows[i].reduce((sum, value, j) => j === c ? sum : sum + value * colours[j], 0) % 3) % 3;
      });
      if (colours.every(value => value === colours[0])) continue;
      // The arc through the start of the line is the last one, as it wraps round.
      const order = [n - 1, ...Array.from({ length: n - 1 }, (_, j) => j)], names = new Map();
      order.forEach(j => { if (!names.has(colours[j])) names.set(colours[j], names.size); });
      const arcs = unders.map((under, j) => {
        const from = passes[under].length, to = j + 1 < n ? passes[unders[j + 1]].length : null;
        return { colour: names.get(colours[j]), spans: to === null ? [[from, Infinity], [0, passes[unders[0]].length]] : [[from, to]] };
      });
      return { arcs };
    }
    return null;
  }

  // The whole check, in the order of the specification: 0a, 0b, 1, 2, 3, 4, 5, 6, 7.
  function analyze(input, flips = {}, options = {}) {
    const points = normalizePoints(input), scale = options.scale ?? 1;
    if (points.length < 2 || pathLength(points) < pxToUnit(40, scale)) return { order: '0a', verdict: 'none' };
    const crossings = findCrossings(points, flips);
    const result = { crossings: crossings.length, moves: [], remaining: crossings.length, determinant: null,
      tricolor: null, name: null, layering: null, enclosed: null, trouble: [] };
    if (!crossings.length) return { ...result, order: '0b', verdict: 'untied' };
    const trouble = troubleSpots(points, crossings, scale);
    if (trouble.length) return { ...result, order: '1', verdict: 'unknown', trouble };
    const passes = passesOf(crossings);
    const layering = crossings.every(item => item.over === 'b') ? 'later' : crossings.every(item => item.over === 'a') ? 'earlier' : null;
    const ends = enclosedEnds(points), enclosed = ends.end ? 'end' : ends.start ? 'start' : null;
    const { moves, rest } = reduce(passes);
    const numbers = enclosed ? {} : (() => {
      const determinant = determinantOf(rest), remaining = rest.length / 2;
      const name = determinant === 3 && remaining <= 7 ? 'trefoil' : determinant === 5 && remaining === 4 ? 'figure-eight' : null;
      return { determinant, tricolor: determinant % 3 === 0, name };
    })();
    const base = { ...result, moves, remaining: rest.length / 2, layering, enclosed, ...numbers };
    if (layering) return { ...base, order: '2', verdict: 'untied' };
    if (enclosed) return { ...base, order: '3', verdict: 'unknown' };
    if (!rest.length) return { ...base, order: '4', verdict: 'untied' };
    if (base.determinant !== 1) return { ...base, order: '5', verdict: 'knot' };
    return base.remaining <= 9 ? { ...base, order: '6', verdict: 'untied' } : { ...base, order: '7', verdict: 'unknown' };
  }

  // The steps to show one at a time: only when the line comes undone by the
  // two moves (4) or after some of them (6), and from the same moves.
  function stepsOf(result) {
    return result && ['4', '6'].includes(result.order) ? result.moves : [];
  }

  // The examples, drawn to fill the frame. Over and under alternate along
  // the line; the tangle is the overhand knot with one crossing swapped so
  // that the two moves remove every crossing.
  function openCurve(closed, cut, out, gap, reach) {
    const n = closed.length, start = (cut + gap) % n, line = [];
    for (let k = 0; k <= n - 2 * gap; k += 1) line.push(closed[(start + k) % n]);
    const first = line[0], last = line.at(-1);
    const side = [-out[1], out[0]];
    const sign = (first[0] - last[0]) * side[0] + (first[1] - last[1]) * side[1] > 0 ? 1 : -1;
    const tail = (p, s) => [p[0] + out[0] * reach + side[0] * s * reach * .35, p[1] + out[1] * reach + side[1] * s * reach * .35];
    return [tail(first, sign), ...line, tail(last, -sign)];
  }
  function alternate(points) {
    const crossings = findCrossings(points), flips = {};
    passesOf(crossings).forEach((pass, index) => {
      const crossing = crossings.find(item => item.id === pass.id);
      const firstPass = pass.u === crossing.a.u;
      if (index % 2 === 0 && firstPass) flips[pass.id] = true;
    });
    return flips;
  }
  const EXAMPLES = (() => {
    const trefoil = [];
    for (let i = 0; i < 360; i += 1) {
      const t = 2 * Math.PI * (i + .5) / 360;
      trefoil.push([400 + 74 * (Math.sin(t) + 2 * Math.sin(2 * t)), 380 + 74 * (Math.cos(t) - 2 * Math.cos(2 * t))]);
    }
    // The top of the curve (t = pi) is on the outside; the ends leave upwards.
    const overhand = normalizePoints(openCurve(trefoil, 180, [0, -1], 14, 60));
    const eight = [];
    for (let i = 0; i < 480; i += 1) {
      const t = 2 * Math.PI * (i + .5) / 480;
      eight.push([370 + 13 * (8 * Math.cos(t) + 2.5 * Math.cos(2 * t) + 9.5 * Math.cos(3 * t) + 2.5 * Math.cos(4 * t) - 5),
        300 + 13 * (7.5 * Math.sin(t) - 3 * Math.sin(2 * t) + 9.5 * Math.sin(3 * t) + .5 * Math.sin(4 * t))]);
    }
    const right = eight.reduce((best, p, i) => p[0] > eight[best][0] ? i : best, 0);
    const figureEight = normalizePoints(openCurve(eight, right, [1, 0], 12, 110));
    const overhandFlips = alternate(overhand);
    const tangleFlips = findCrossings(overhand, overhandFlips).map(item => toggleCrossing(overhandFlips, item.id))
      .find(flips => analyze(overhand, flips).order === '4');
    return { overhand: { points: overhand, flips: overhandFlips },
      'figure-eight': { points: figureEight, flips: alternate(figureEight) },
      tangle: { points: overhand, flips: tangleFlips } };
  })();
  function example(name) {
    const item = EXAMPLES[name];
    return item ? { points: item.points.map(point => point.slice()), flips: { ...item.flips } } : null;
  }
  function loadExample(state, name) {
    const item = example(name);
    return item ? commit(state, item.points, item.flips) : state;
  }
  function colouring(points, flips = {}) {
    return threeColouring(findCrossings(points, flips));
  }

  return { WIDTH, HEIGHT, POINT_LIMIT, CROSSING_LIMIT, HISTORY_LIMIT, pxToUnit, normalizePoints,
    pathLength, findCrossings, toggleCrossing, nearestCrossing, createState, appendStroke, flipCrossing, clear, undo,
    passesOf, reduce, determinantOf, analyze, stepsOf, colouring, example, loadExample, EXAMPLE_NAMES: Object.keys(EXAMPLES) };
}));

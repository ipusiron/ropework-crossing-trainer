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

  return { WIDTH, HEIGHT, POINT_LIMIT, CROSSING_LIMIT, HISTORY_LIMIT, pxToUnit, normalizePoints,
    pathLength, findCrossings, toggleCrossing, nearestCrossing, createState, appendStroke, flipCrossing, clear, undo };
}));

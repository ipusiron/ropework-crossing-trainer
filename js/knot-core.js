/* Ropework Crossing Trainer - MIT (c) 2026 ipusiron. */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.KnotCore = factory();
}(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  const EPS = 1e-8;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => t * t * t * (t * (t * 6 - 15) + 10);
  const ease = t => t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, (a.z || 0) - (b.z || 0));

  function pointAt(controls, u) {
    const i = clamp(Math.floor(u), 0, controls.length - 2), t = u - i;
    const p = [controls[Math.max(0, i - 1)], controls[i], controls[i + 1], controls[Math.min(i + 2, controls.length - 1)]];
    const cr = k => 0.5 * (2 * p[1][k] + (-p[0][k] + p[2][k]) * t
      + (2 * p[0][k] - 5 * p[1][k] + 4 * p[2][k] - p[3][k]) * t * t
      + (-p[0][k] + 3 * p[1][k] - 3 * p[2][k] + p[3][k]) * t * t * t);
    return { x: cr(0), y: cr(1), z: lerp(p[1][2] || 0, p[2][2] || 0, smooth(t)), u };
  }

  function sample(controls, from = 0, to = controls.length - 1, subdivisions = 12, parts = []) {
    const points = [], count = Math.ceil((to - from) * subdivisions);
    for (let i = 0; i <= count; i++) {
      const u = Math.min(to, from + i / subdivisions), p = pointAt(controls, u);
      p.len = i ? points[i - 1].len + Math.hypot(p.x - points[i - 1].x, p.y - points[i - 1].y) : 0;
      p.role = parts.reduce((role, part) => part.from <= u ? part.role : role, 'standing');
      p.part = parts.reduce((id, part) => part.from <= u ? part.id : id, undefined);
      points.push(p);
    }
    return points;
  }

  function interpolatePoint(a, b, t) {
    const result = { ...a };
    ['x', 'y', 'z', 'depth', 'u', 'len'].forEach(key => {
      if (Number.isFinite(a[key]) && Number.isFinite(b[key])) result[key] = lerp(a[key], b[key], t);
    });
    return result;
  }

  function atLength(points, len) {
    if (len <= points[0].len) return { ...points[0] };
    for (let i = 1; i < points.length; i++) {
      if (len <= points[i].len) {
        return interpolatePoint(points[i - 1], points[i], (len - points[i - 1].len) / (points[i].len - points[i - 1].len));
      }
    }
    return { ...points[points.length - 1] };
  }

  function atU(points, u) {
    if (u <= points[0].u) return { ...points[0] };
    for (let i = 1; i < points.length; i++) {
      if (u <= points[i].u) return interpolatePoint(points[i - 1], points[i], (u - points[i - 1].u) / (points[i].u - points[i - 1].u));
    }
    return { ...points[points.length - 1] };
  }

  function segmentHit(a, b, c, d) {
    if (Math.max(a.x, b.x) < Math.min(c.x, d.x) || Math.max(c.x, d.x) < Math.min(a.x, b.x)
      || Math.max(a.y, b.y) < Math.min(c.y, d.y) || Math.max(c.y, d.y) < Math.min(a.y, b.y)) return null;
    const ax = b.x - a.x, ay = b.y - a.y, bx = d.x - c.x, by = d.y - c.y;
    const den = ax * by - ay * bx;
    if (Math.abs(den) < EPS) return null;
    const dx = c.x - a.x, dy = c.y - a.y;
    const t = (dx * by - dy * bx) / den, v = (dx * ay - dy * ax) / den;
    if (t < 0 || t >= 1 || v < 0 || v >= 1) return null;
    return { t, v, sin: Math.abs(den) / (Math.hypot(ax, ay) * Math.hypot(bx, by)) };
  }

  function findCrossings(input, catalog) {
    const lines = input.length && 'points' in input[0] ? input : [{ id: 'main', points: input }];
    const found = [];
    lines.forEach((line, li) => {
      for (let lj = li; lj < lines.length; lj++) {
        const other = lines[lj], a = line.points, b = other.points;
        for (let i = 0; i < a.length - 1; i++) {
          for (let j = li === lj ? i + 2 : 0; j < b.length - 1; j++) {
            if (li === lj && b[j].u - a[i].u < 0.25) continue;
            const hit = segmentHit(a[i], a[i + 1], b[j], b[j + 1]);
            if (!hit) continue;
            const one = { ...interpolatePoint(a[i], a[i + 1], hit.t), rope: line.id,
              dx: a[i + 1].x - a[i].x, dy: a[i + 1].y - a[i].y };
            const two = { ...interpolatePoint(b[j], b[j + 1], hit.v), rope: other.id,
              dx: b[j + 1].x - b[j].x, dy: b[j + 1].y - b[j].y };
            const z1 = one.depth === undefined ? one.z : one.depth;
            const z2 = two.depth === undefined ? two.z : two.depth;
            found.push({ x: one.x, y: one.y, a: one, b: two, over: z1 >= z2 ? one : two,
              under: z1 >= z2 ? two : one, sin: hit.sin, gap: Math.abs(z1 - z2) });
          }
        }
      }
    });
    if (catalog) {
      const used = new Set();
      const inRange = (p, range) => p.rope === range.rope && p.u >= range.u[0] - EPS && p.u <= range.u[1] + EPS;
      found.forEach(c => {
        const matches = catalog.filter(d => (inRange(c.a, d.a) && inRange(c.b, d.b)) || (inRange(c.a, d.b) && inRange(c.b, d.a)));
        if (matches.length !== 1) throw new Error('Unmatched or ambiguous crossing');
        const entry = matches[0];
        if (used.has(entry.id)) throw new Error('Duplicate crossing: ' + entry.id);
        used.add(entry.id);
        Object.assign(c, { id: entry.id, number: entry.number, sameAs: entry.sameAs || entry.id,
          labelAt: entry.labelAt, sideView: entry.sideView });
      });
    }
    return found;
  }

  function sequences(lines, crossings) {
    const result = Object.fromEntries(lines.map(line => [line.id, []]));
    crossings.forEach(c => [c.over, c.under].forEach(p => result[p.rope].push({ crossing: c.id, number: c.number,
      u: p.u, len: p.len, over: p === c.over, mark: p === c.over ? 'O' : 'U' })));
    Object.values(result).forEach(value => value.sort((a, b) => a.u - b.u));
    return result;
  }

  function validate(knot) {
    if (!knot || !Array.isArray(knot.ropes) || !knot.ropes.length) throw new Error('Missing ropes');
    knot.ropes.forEach(rope => {
      if (!['rope', 'object'].includes(rope.kind)) throw new Error('Unknown rope kind');
      const sizes = Object.values(rope.poses).map(pose => pose.length);
      if (new Set(sizes).size !== 1 || sizes[0] < 2) throw new Error('Unequal pose lengths');
      Object.values(rope.poses).flat().forEach(point => {
        if (point.length !== 3 || !point.every(Number.isFinite)) throw new Error('Invalid control point');
      });
    });
    (knot.props || []).forEach(prop => { if (prop.shape !== 'post') throw new Error('Unknown prop shape'); });
    if (new Set(knot.crossings.map(c => c.id)).size !== knot.crossings.length) throw new Error('Duplicate crossing id');
    return true;
  }

  function displayHeights(lines, crossings, width, spread, pending = []) {
    return lines.map(line => {
      const anchors = [];
      crossings.forEach(c => [c.over, c.under].forEach(p => {
        if (p.rope === line.id) anchors.push({ len: p.len, z: (p === c.over ? 1 : -1) * width * spread / 2 });
      }));
      pending.forEach(c => [c.over, c.under].forEach(p => {
        if (p.rope === line.id) anchors.push({ len: p.len,
          z: (p === c.over ? 1 : -1) * width * spread * c.weight / 2 });
      }));
      anchors.sort((a, b) => a.len - b.len);
      const height = len => {
        if (!anchors.length) return 0;
        let next = anchors.findIndex(a => a.len >= len);
        if (next === -1) next = anchors.length;
        const before = anchors[next - 1], after = anchors[next];
        if (!before || !after) {
          const a = before || after, d = Math.abs(len - a.len);
          return a.z * (1 - smooth(clamp((d - width) / (3 * width), 0, 1)));
        }
        if (before.z === after.z) return before.z;
        const start = before.len + Math.min(width, (after.len - before.len) / 3);
        const end = after.len - Math.min(width, (after.len - before.len) / 3);
        return lerp(before.z, after.z, smooth(clamp((len - start) / (end - start), 0, 1)));
      };
      return { ...line, points: line.points.map(p => ({ ...p, dataZ: p.z, z: height(p.len) })) };
    });
  }

  function poseFor(rope, step, progress) {
    const frames = step.frames, time = ease(progress);
    let next = frames.findIndex(frame => frame.at >= time);
    if (next < 1) next = 1;
    const a = frames[next - 1], b = frames[next], t = clamp((time - a.at) / (b.at - a.at), 0, 1);
    const pa = a.show[rope.id], pb = b.show[rope.id];
    if (!pa || !pb) throw new Error('Missing rope frame');
    const controls = rope.poses[pa.pose].map((p, i) => p.map((v, j) => lerp(v, rope.poses[pb.pose][i][j], t)));
    return { controls, from: lerp(pa.from, pb.from, t), to: lerp(pa.to, pb.to, t) };
  }

  function build(knot, options = {}) {
    validate(knot);
    // The last step tightens the knot; the step before it ends in the complete loose form.
    const last = knot.steps.length - 1, loose = last - 1;
    const position = clamp(Number.isFinite(options.position) ? options.position : loose, 0, last);
    const shape = options.shape || 'standard', stepIndex = Math.ceil(position);
    if (shape !== 'standard' && position !== loose) throw new Error('This shape has only its complete loose form');
    const variant = (knot.shapes || []).find(s => s.id === shape);
    if (shape !== 'standard' && !variant) throw new Error('Unknown shape');
    const progress = position === 0 ? 0 : position % 1 || 1, width = knot.ropeWidth || 14;
    const subdivisions = options.subdivisions || 12, step = knot.steps[stepIndex];
    let lines = knot.ropes.map(rope => {
      const pose = poseFor(rope, step, progress);
      (variant ? variant.patch : []).filter(patch => patch.rope === rope.id).forEach(patch => {
        if (patch.to - patch.from + 1 !== patch.points.length) throw new Error('Invalid patch length');
        patch.points.forEach((point, i) => { pose.controls[patch.from + i] = point.slice(); });
      });
      // 見比べる形は、ロープごとに別の parts を持てる（泥棒結びは片方のロープの元と先が入れ替わる）
      let parts = (variant && variant.ropeParts && variant.ropeParts[rope.id]) || (variant && variant.parts) || rope.parts;
      if (position === 0 && rope.readyStill) {
        pose.controls = rope.readyStill.points;
        pose.from = 0; pose.to = pose.controls.length - 1; parts = rope.readyStill.parts;
      }
      return { id: rope.id, kind: rope.kind, parts, controls: pose.controls,
        points: sample(pose.controls, pose.from, pose.to, subdivisions, parts) };
    });
    const catalog = variant && variant.crossings ? variant.crossings : knot.crossings;
    const raw = findCrossings(lines, catalog);
    const forming = raw.map(c => {
      const line = lines.find(line => line.id === c.a.rope);
      const reach = c.a.rope === c.b.rope ? Math.max(...line.points.filter(p => p.u >= c.a.u && p.u <= c.b.u)
        .map(p => Math.hypot(p.x - c.x, p.y - c.y))) : Infinity;
      return { ...c, reach, visible: !(position < 1 && reach < 2 * width) };
    });
    const visible = forming.filter(c => c.visible);
    if (position <= loose) {
      let pending = [];
      if (position >= 1 && shape === 'standard') {
        const full = lines.map(line => ({ ...line,
          points: sample(line.controls, 0, line.controls.length - 1, subdivisions, line.parts) }));
        const upcoming = findCrossings(full, catalog).filter(c => !raw.some(d => d.id === c.id));
        pending = upcoming.map(c => {
          const later = c.a.u > c.b.u ? c.a : c.b;
          const line = lines.find(line => line.id === later.rope), tip = line.points.at(-1);
          const start = step.frames[0].show[later.rope].to;
          const startLength = atU(full.find(line => line.id === later.rope).points, start).len;
          const span = Math.min(3 * width, later.len - startLength);
          const advancing = progress < 1 && step.passes.some(pass => pass.crossing === c.id);
          const weight = advancing && span > 0 ? smooth(clamp(1 - (later.len - tip.len) / span, 0, 1)) : 0;
          return { ...c, weight };
        });
      }
      lines = displayHeights(lines, visible, width, options.spread ? 5 : 1, pending);
    } else {
      const firstAt = step.frames[1].at, time = ease(progress);
      if (time < firstAt) {
        const base = build(knot, { position: loose, subdivisions }), fraction = time / firstAt;
        lines = lines.map(line => {
          const baseline = base.lines.find(other => other.id === line.id).points;
          return { ...line, points: line.points.map(p => ({ ...p, z: lerp(atU(baseline, p.u).z, p.z, fraction) })) };
        });
      }
    }
    const crossings = findCrossings(lines, catalog).filter(c => visible.some(d => d.id === c.id));
    const seq = sequences(lines, crossings);
    const main = lines.find(line => line.id === 'main') || lines[0];
    // A prop may wait for a later step (the handcuff knot's posts go through its loops in step 5).
    const props = (knot.props || []).filter(prop => !(prop.fromStep > stepIndex));
    return { id: knot.id, shape, position, step: stepIndex, progress, viewBox: knot.viewBox.slice(), ropeWidth: width,
      radius: width / 2, lines, points: main.points, crossings, rawCrossings: raw, formingCrossings: forming, sequences: seq,
      sequence: seq[main.id].map(p => p.mark).join(''), props, tightened: position === last,
      spread: Boolean(options.spread && position <= loose), subdivisions, last };
  }

  function normalizeAngles({ turn = 0, tilt = 0 } = {}) {
    return { turn: ((turn % 360) + 360) % 360, tilt: clamp(tilt, -60, 60) };
  }

  function snapAngles(angles, released = false) {
    const a = normalizeAngles(angles);
    if (!released || Math.abs(a.tilt) > 6) return a;
    if (Math.min(a.turn, 360 - a.turn) <= 6) return { turn: 0, tilt: 0 };
    if (Math.abs(a.turn - 180) <= 6) return { turn: 180, tilt: 0 };
    return a;
  }

  function classifyView(angles, dragging = false) {
    const { turn, tilt } = normalizeAngles(angles), front = Math.min(turn, 360 - turn);
    if (!dragging && tilt === 0 && turn === 0) return 'front';
    if (!dragging && tilt === 0 && turn === 180) return 'back';
    if (Math.abs(tilt) <= 30 && turn >= 60 && turn <= 120) return 'right';
    if (Math.abs(tilt) <= 30 && turn >= 240 && turn <= 300) return 'left';
    if (front <= 30 && tilt >= 45) return 'above';
    if (front <= 30 && tilt <= -45) return 'below';
    return 'angled';
  }

  function nearSide(angles) {
    const { turn } = normalizeAngles(angles);
    return (turn >= 75 && turn <= 105) || (turn >= 255 && turn <= 285);
  }

  function project(point, angles = {}, center = { x: 175, y: 241 }) {
    const { turn, tilt } = normalizeAngles(angles), yaw = turn * Math.PI / 180, pitch = tilt * Math.PI / 180;
    const x = point.x - center.x, y = point.y - center.y, z = point.z || 0;
    const rotatedX = x * Math.cos(yaw) - z * Math.sin(yaw), rotatedZ = x * Math.sin(yaw) + z * Math.cos(yaw);
    return { ...point, x: center.x + rotatedX, y: center.y + y * Math.cos(pitch) + rotatedZ * Math.sin(pitch),
      depth: rotatedZ * Math.cos(pitch) - y * Math.sin(pitch) };
  }

  function projectFrame(frame, angles = {}) {
    const center = { x: frame.viewBox[0] + frame.viewBox[2] / 2, y: frame.viewBox[1] + frame.viewBox[3] / 2 };
    const lines = frame.lines.map(line => ({ ...line, points: line.points.map(p => project(p, angles, center)) }));
    const crossings = frame.crossings.map(c => {
      const a = project(c.a, angles, center), b = project(c.b, angles, center);
      return { ...c, a, b, over: a.depth >= b.depth ? a : b, under: a.depth >= b.depth ? b : a,
        x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    });
    const props = frame.props.map(p => ({ ...p, a: project({ x: p.at[0], y: p.at[1], z: -p.length / 2 }, angles, center),
      b: project({ x: p.at[0], y: p.at[1], z: p.length / 2 }, angles, center) }));
    return { ...frame, lines, points: lines[0].points, crossings, props, angles: normalizeAngles(angles), center };
  }

  function compareCrossings(first, second) {
    const a = first.crossings || first, b = second.crossings || second, differs = [], missing = [];
    const map = new Map(b.map(c => [c.sameAs || c.id, c]));
    a.forEach(c => {
      const d = map.get(c.sameAs || c.id);
      if (!d) { missing.push(c.id); return; }
      const angle = p => Math.atan2(p.dy, p.dx) * 180 / Math.PI;
      const delta = Math.abs(((angle(c.over) - angle(d.over)) % 180 + 180) % 180);
      const difference = Math.min(delta, 180 - delta);
      if (difference >= 60) differs.push(c.number);
      else if (difference > 30) throw new Error('Ambiguous crossing direction');
      map.delete(c.sameAs || c.id);
    });
    map.forEach(c => missing.push(c.id));
    return { differs: differs.sort((x, y) => x - y), missing };
  }

  function transformFrame(frame, reverseDepth) {
    const centerX = frame.viewBox[0] + frame.viewBox[2] / 2;
    const transform = p => ({ ...p, x: 2 * centerX - p.x, z: reverseDepth ? -p.z : p.z, dx: -p.dx });
    const lines = frame.lines.map(line => ({ ...line, points: line.points.map(transform) }));
    const crossings = frame.crossings.map(c => {
      const a = transform(c.a), b = transform(c.b);
      return { ...c, x: 2 * centerX - c.x, a, b, over: a.z >= b.z ? a : b, under: a.z >= b.z ? b : a };
    });
    return { ...frame, lines, points: lines[0].points, crossings, sequences: sequences(lines, crossings) };
  }

  // The numbers in the order the crossings form while tying: the rope is laid
  // from the standing part to the tip of the working end, and a crossing
  // forms when the rope reaches the later of its two passes.
  function tyingOrder(frame) {
    const formed = c => Math.max(c.a.u, c.b.u);
    return frame.crossings.slice().sort((a, b) => formed(a) - formed(b)).map(c => c.number);
  }

  function highlightRanges(frame, id) {
    const picked = frame.crossings.find(c => c.id === id || c.number === id);
    if (!picked) return [];
    return [picked.a, picked.b].map(p => {
      const line = frame.lines.find(l => l.id === p.rope), visits = frame.sequences[p.rope];
      const index = visits.findIndex(v => v.crossing === picked.id && Math.abs(v.u - p.u) < EPS);
      return { rope: p.rope, from: index > 0 ? visits[index - 1].len : Math.max(0, p.len - 8 * frame.ropeWidth),
        to: index < visits.length - 1 ? visits[index + 1].len : Math.min(line.points.at(-1).len, p.len + 8 * frame.ropeWidth) };
    });
  }

  function labelPositions(frame, options = {}) {
    // A small figure may ask for circles a little larger than the rope, to
    // hold 10 px text; the circles are spaced by the size actually drawn.
    const r = options.radius || frame.ropeWidth * 0.8, placed = [];
    // Every rope counts, so a circle keeps clear of both ends of a square knot.
    const rope = frame.lines ? frame.lines.flatMap(line => line.points) : frame.points;
    frame.crossings.slice().sort((a, b) => a.number - b.number).forEach(c => {
      let best = null;
      for (let ring = 0; ring < 8 && !best; ring++) {
        const radius = frame.ropeWidth * 2 + ring * (2 * r + 2);
        for (let i = 0; i < 24; i++) {
          const a = i * Math.PI / 12, p = { x: c.x + radius * Math.cos(a), y: c.y + radius * Math.sin(a) };
          if (placed.some(q => Math.hypot(q.x - p.x, q.y - p.y) < 2 * r + 2)) continue;
          if (options.post && frame.props.some(q => pointSegmentDistance(p, q.a, q.b) < q.radius + r + 2)) continue;
          let score = Infinity;
          for (const q of rope) {
            score = Math.min(score, (p.x - q.x) ** 2 + (p.y - q.y) ** 2);
            if (best && score <= best.score) break;
          }
          if (!best || score > best.score) best = { ...p, score };
        }
      }
      if (!best) throw new Error('No label position');
      placed.push({ id: c.id, number: c.number, x: best.x, y: best.y, r, anchor: { x: c.x, y: c.y } });
    });
    return placed;
  }

  function pointSegmentDistance(p, a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, den = dx * dx + dy * dy;
    const t = den ? clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / den, 0, 1) : 0;
    return Math.hypot(p.x - lerp(a.x, b.x, t), p.y - lerp(a.y, b.y, t));
  }

  function sortSegments(frame) {
    const segments = [];
    frame.lines.forEach(line => line.points.slice(0, -1).forEach((a, i) => {
      const b = line.points[i + 1];
      segments.push({ a, b, rope: line.id, role: a.role, u0: a.u, u1: b.u,
        depth: ((a.depth || 0) + (b.depth || 0)) / 2, id: segments.length });
    }));
    const edges = segments.map(() => new Set()), incoming = segments.map(() => 0);
    for (let i = 0; i < segments.length; i++) {
      for (let j = i + 1; j < segments.length; j++) {
        const a = segments[i], b = segments[j], hit = segmentHit(a.a, a.b, b.a, b.b);
        if (!hit) continue;
        const da = lerp(a.a.depth, a.b.depth, hit.t), db = lerp(b.a.depth, b.b.depth, hit.v);
        const lo = da <= db ? i : j, hi = da <= db ? j : i;
        if (!edges[lo].has(hi)) { edges[lo].add(hi); incoming[hi]++; }
      }
    }
    const ready = [], result = [];
    const before = (a, b) => a.depth < b.depth || (a.depth === b.depth && a.id < b.id);
    const push = item => {
      let i = ready.length; ready.push(item);
      while (i > 0) {
        const parent = (i - 1) >> 1;
        if (!before(ready[i], ready[parent])) break;
        [ready[i], ready[parent]] = [ready[parent], ready[i]]; i = parent;
      }
    };
    const pop = () => {
      const item = ready[0], last = ready.pop();
      if (ready.length) {
        ready[0] = last;
        let i = 0;
        while (i * 2 + 1 < ready.length) {
          let child = i * 2 + 1;
          if (child + 1 < ready.length && before(ready[child + 1], ready[child])) child++;
          if (!before(ready[child], ready[i])) break;
          [ready[i], ready[child]] = [ready[child], ready[i]]; i = child;
        }
      }
      return item;
    };
    segments.filter(s => !incoming[s.id]).forEach(push);
    while (ready.length) {
      const item = pop(); result.push(item);
      edges[item.id].forEach(id => { if (--incoming[id] === 0) push(segments[id]); });
    }
    if (result.length !== segments.length) throw new Error('Cyclic segment order');
    return result;
  }

  function tubeMesh(points, { radius = 7, sides = 12 } = {}) {
    const positions = [], normals = [], uv = [], lengths = [], roles = [], indices = [];
    const unit = v => { const n = Math.hypot(...v); return v.map(x => x / n); };
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    let previous = [0, 0, 1];
    points.forEach((p, i) => {
      const a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)];
      const tangent = unit([b.x - a.x, b.y - a.y, b.z - a.z]);
      let binormal = cross(tangent, previous);
      if (Math.hypot(...binormal) < EPS) binormal = cross(tangent, [0, 1, 0]);
      binormal = unit(binormal);
      const normal = unit(cross(binormal, tangent)); previous = normal;
      for (let j = 0; j < sides; j++) {
        const angle = j * 2 * Math.PI / sides;
        const n = normal.map((v, k) => v * Math.cos(angle) + binormal[k] * Math.sin(angle));
        positions.push(p.x + radius * n[0], p.y + radius * n[1], p.z + radius * n[2]);
        normals.push(...n); uv.push(p.u, j / sides); lengths.push(p.len); roles.push(p.role === 'working' ? 1 : 0);
        if (i < points.length - 1) {
          const a0 = i * sides + j, a1 = i * sides + (j + 1) % sides, b0 = a0 + sides, b1 = a1 + sides;
          indices.push(a0, a1, b0, a1, b1, b0);
        }
      }
    });
    return { positions: new Float32Array(positions), normals: new Float32Array(normals), uv: new Float32Array(uv),
      lengths: new Float32Array(lengths), roles: new Float32Array(roles), indices: new Uint16Array(indices) };
  }

  // Closed curves for the braid card. Each point carries a height z, so
  // findCrossings reads which strand passes over; the tests count the
  // crossings and work out the determinant from these same points.
  function measureClosed(points, steps) {
    points.forEach((p, i) => {
      p.u = i / steps;
      p.len = i ? points[i - 1].len + Math.hypot(p.x - points[i - 1].x, p.y - points[i - 1].y) : 0;
    });
    return points;
  }

  // A braid on strands standing at x[0], x[1], ... read from the top. A word
  // entry i (or -i) crosses the strands in places i and i + 1. For i the
  // strand moving right passes over, for -i the strand moving left. The top
  // and bottom ends in each place are joined by an arc round the right side
  // (arcs[place] gives how far right and how far beyond the ends it runs).
  // An odd number of steps per row keeps each crossing off the sample points,
  // where it would be found twice. Each strand first runs straight down for
  // `lead`. Every point carries `strand`, the top end its pass left from, so
  // a pass keeps that number through its arc back up to the next top end.
  function braidClosure(word, { x, top, row, arcs, lead = 0, steps = 11 }) {
    const begin = top + lead, bottom = begin + row * word.length, middle = (top + bottom) / 2, points = [];
    const bezier = (a, b, c, d, t) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;
    let place = 0, strand = 0;
    const add = (px, py, pz) => {
      const last = points[points.length - 1];
      if (!last || Math.hypot(last.x - px, last.y - py) > EPS) points.push({ x: px, y: py, z: pz, strand });
    };
    do {
      strand = place;
      add(x[place], top, 0);
      add(x[place], begin, 0);
      word.forEach((entry, index) => {
        const left = Math.abs(entry) - 1, y = begin + index * row;
        let to = place, height = 0;
        if (place === left) { to = left + 1; height = entry > 0 ? 1 : -1; }
        else if (place === left + 1) { to = left; height = entry > 0 ? -1 : 1; }
        for (let k = 0; k <= steps; k++) {
          const t = k / steps;
          add(bezier(x[place], x[place], x[to], x[to], t), y + row * t, height * Math.sin(Math.PI * t));
        }
        place = to;
      });
      const { reach, depth } = arcs[place], start = x[place];
      for (let k = 1; k <= steps * 3; k++) {
        const t = k / (steps * 3);
        add(bezier(start, start, reach, reach, t), bezier(bottom, bottom + depth, bottom + depth, middle, t), 0);
      }
      for (let k = 1; k <= steps * 3; k++) {
        const t = k / (steps * 3);
        add(bezier(reach, reach, start, start, t), bezier(middle, top - depth, top - depth, top, t), 0);
      }
    } while (place !== 0);
    return measureClosed(points, steps);
  }

  // The figure-eight knot, with the heights Trautwein gives. The plane curve
  // is widened from his so the four crossings stand far apart and all are
  // close to square, and the strands keep clear of each other between them.
  // The curve spans x and y from -17.5 to 17.5 and -16 to 16 before scaling.
  function figureEightCurve({ cx, cy, scale, count = 480 }) {
    const points = [];
    for (let i = 0; i <= count; i++) {
      const t = 2 * Math.PI * i / count;
      const x = 8 * Math.cos(t) + 2.5 * Math.cos(2 * t) + 9.5 * Math.cos(3 * t) + 2.5 * Math.cos(4 * t) - 5;
      const y = 7.5 * Math.sin(t) - 3 * Math.sin(2 * t) + 9.5 * Math.sin(3 * t) + .5 * Math.sin(4 * t);
      const z = 4 * Math.sin(3 * t) * Math.sin(2.5 * t) + 4 * Math.sin(4 * t) - 2 * Math.sin(6 * t);
      points.push({ x: cx + scale * x, y: cy + scale * y, z });
    }
    return measureClosed(points, 12);
  }

  // The two curves of the braid card, in the figure's own units: three strands
  // with σ1 σ2⁻¹ twice and their closure, and the figure-eight knot below.
  // The straight lead at the top leaves room for the strand numbers.
  function braidFigure() {
    return {
      word: [1, -2, 1, -2],
      braid: braidClosure([1, -2, 1, -2], { x: [44, 84, 124], top: 96, row: 40, lead: 30,
        arcs: [{ reach: 236, depth: 62 }, { reach: 204, depth: 42 }, { reach: 172, depth: 22 }] }),
      knot: figureEightCurve({ cx: 130, cy: 502, scale: 6 })
    };
  }

  // A crossing where one rope closes a loop on itself is just forming while
  // that loop is still short. Its number stays hidden until the loop is
  // 4.5 rope widths long, the size at which the first loop of the handcuff
  // knot shows its number in step 1, so every new loop follows one rule.
  const YOUNG_LOOP = 4.5;
  function youngLoop(crossing, ropeWidth) {
    return crossing.a.rope === crossing.b.rope && Math.abs(crossing.a.len - crossing.b.len) < ropeWidth * YOUNG_LOOP;
  }

  // Each knot has its own last step and its own forms to compare. The open
  // form before tightening is the default step; the bowline needs no `knot`.
  // The handcuff knot has no forms to compare, so its `vs` is null.
  const URL_FORMS = Object.freeze({ bowline: { last: 5, vs: ['cowboy', 'reversed-loop'] },
    reef: { last: 3, vs: ['granny', 'thief'] }, handcuff: { last: 6, vs: [] } });
  function readUrl(search) {
    const params = new URLSearchParams(search), step = params.get('step'), vs = params.get('vs');
    const knot = Object.hasOwn(URL_FORMS, params.get('knot')) ? params.get('knot') : 'bowline', form = URL_FORMS[knot];
    const valid = /^\d$/.test(step || '') && Number(step) <= form.last;
    return { knot, step: valid ? Number(step) : form.last - 1, vs: form.vs.includes(vs) ? vs : form.vs[0] || null };
  }
  // The query for a knot: other fields stay, and the bowline drops `knot`.
  function writeKnot(search, knot) {
    const params = new URLSearchParams(search);
    params.delete('step'); params.delete('vs');
    if (knot === 'bowline') params.delete('knot'); else params.set('knot', knot);
    const query = params.toString();
    return query ? '?' + query : '';
  }

  return Object.freeze({ build, validate, sample, pointAt, atU, atLength, findCrossings, segmentHit, sequences, displayHeights,
    project, projectFrame, compareCrossings, mirror: frame => transformFrame(frame, false), back: frame => transformFrame(frame, true),
    normalizeAngles, snapAngles, classifyView, nearSide, sortSegments, labelPositions, highlightRanges, tyingOrder, tubeMesh, readUrl,
    writeKnot, distance, youngLoop,
    braidClosure, figureEightCurve, braidFigure });
}));

/* Ropework Crossing Trainer - MIT (c) 2026 ipusiron. */
/* Reusable illustration paths and annotations shared by both display styles. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./knot-core.js'), root);
  else root.KnotDiagram = factory(root.KnotCore, root);
}(typeof globalThis !== 'undefined' ? globalThis : this, function (Core, root) {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const number = value => Number(value).toFixed(2);
  const point = value => number(value.x) + ' ' + number(value.y);
  const path = values => values.map((value, index) => (index ? 'L' : 'M') + point(value)).join('');
  function attribute(element, key, value) {
    const text = String(value);
    if (element.getAttribute(key) !== text) element.setAttribute(key, text);
  }
  function element(name, className, parent) {
    const node = parent.ownerDocument.createElementNS(NS, name);
    if (className) node.setAttribute('class', className);
    parent.appendChild(node);
    return node;
  }
  function show(node, visible) { attribute(node, 'display', visible ? 'inline' : 'none'); }
  function circle(node, x, y, radius) {
    attribute(node, 'cx', number(x));
    attribute(node, 'cy', number(y));
    attribute(node, 'r', number(radius));
  }
  function textAt(node, x, y, text, size) {
    attribute(node, 'x', number(x));
    attribute(node, 'y', number(y));
    attribute(node, 'font-size', number(size));
    if (node.textContent !== text) node.textContent = text;
  }
  function triangle(tip, previous, size) {
    const dx = tip.x - previous.x;
    const dy = tip.y - previous.y;
    const length = Math.hypot(dx, dy) || 1;
    const x = dx / length;
    const y = dy / length;
    return [tip, { x: tip.x - x * size - y * size * .45, y: tip.y - y * size + x * size * .45 },
      { x: tip.x - x * size + y * size * .45, y: tip.y - y * size - x * size * .45 }];
  }

  function overlaps(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  }
  function segmentHits(a, b, rect, padding) {
    const left = rect.x - padding, right = rect.x + rect.width + padding;
    const top = rect.y - padding, bottom = rect.y + rect.height + padding;
    if (Math.max(a.x, b.x) < left || Math.min(a.x, b.x) > right
      || Math.max(a.y, b.y) < top || Math.min(a.y, b.y) > bottom) return false;
    let low = 0, high = 1;
    const dx = b.x - a.x, dy = b.y - a.y;
    for (const [p, q] of [[-dx, a.x - left], [dx, right - a.x], [-dy, a.y - top], [dy, bottom - a.y]]) {
      if (Math.abs(p) < 1e-10) { if (q < 0) return false; }
      else if (p < 0) low = Math.max(low, q / p);
      else high = Math.min(high, q / p);
      if (low > high) return false;
    }
    return true;
  }
  function pointSegment(p, a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, size = dx * dx + dy * dy;
    const t = size ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / size)) : 0;
    return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
  }
  function segmentDistance(a, b, c, d) {
    const cross = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
    if (cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0) return 0;
    return Math.min(pointSegment(a, c, d), pointSegment(b, c, d), pointSegment(c, a, b), pointSegment(d, a, b));
  }
  function rectangleEdge(rect, target) {
    const center = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
    const dx = target.x - center.x, dy = target.y - center.y;
    const ratio = Math.min(rect.width / 2 / (Math.abs(dx) || 1e-10), rect.height / 2 / (Math.abs(dy) || 1e-10));
    return { x: center.x + dx * Math.min(1, ratio), y: center.y + dy * Math.min(1, ratio) };
  }

  function pointAt(points, length) {
    let index = 0;
    while (index < points.length - 2 && points[index + 1].len < length) index++;
    const a = points[index], b = points[index + 1];
    const mix = Math.max(0, Math.min(1, (length - a.len) / (b.len - a.len || 1)));
    return { x: a.x + (b.x - a.x) * mix, y: a.y + (b.y - a.y) * mix,
      len: length, role: mix < .5 ? a.role : b.role, part: mix < .5 ? a.part : b.part, dx: b.x - a.x, dy: b.y - a.y };
  }
  function flatRuns(frame, scale) {
    const result = [];
    frame.lines.forEach(line => {
      const points = line.points;
      const cuts = frame.crossings.flatMap(crossing => {
        const under = crossing.a.depth < crossing.b.depth ? crossing.a : crossing.b;
        if (under.rope !== line.id) return [];
        const half = (frame.radius + 1.5 / scale) / Math.max(.2, crossing.sin);
        return [[under.len - half, under.len + half]];
      });
      const ends = [points[0].len, points.at(-1).len];
      cuts.forEach(cut => ends.push(...cut));
      for (let index = 1; index < points.length; index++) {
        if (points[index].role !== points[index - 1].role) ends.push((points[index].len + points[index - 1].len) / 2);
      }
      const stops = Array.from(new Set(ends.filter(value => value >= points[0].len && value <= points.at(-1).len))).sort((a, b) => a - b);
      for (let index = 1; index < stops.length; index++) {
        const start = stops[index - 1], end = stops[index], mid = (start + end) / 2;
        if (end - start < .01 || cuts.some(cut => mid > cut[0] && mid < cut[1])) continue;
        const part = [pointAt(points, start), ...points.filter(p => p.len > start && p.len < end), pointAt(points, end)];
        const middle = pointAt(points, mid), role = middle.role;
        // A working part is striped unless its part asks for dots (end B of the square knot).
        const dots = role === 'working' && (line.parts || []).some(part => part.id === middle.part && part.pattern === 'dots');
        let stripes = '';
        if (dots) for (let at = Math.ceil(start / 14) * 14; at <= end; at += 14) {
          const p = pointAt(points, at);
          stripes += 'M' + point(p) + 'h0.01';
        }
        else if (role === 'working') for (let at = Math.ceil(start / 20) * 20; at <= end; at += 20) {
          const p = pointAt(points, at), length = Math.hypot(p.dx, p.dy) || 1;
          const radius = Math.max(0, frame.radius - 1.5 / scale);
          stripes += path([{ x: p.x - p.dy / length * radius, y: p.y + p.dx / length * radius },
            { x: p.x + p.dy / length * radius, y: p.y - p.dx / length * radius }]);
        }
        result.push({ d: path(part), role, stripes, dots });
      }
    });
    return result;
  }

  function create(host, hooks) {
    const callbacks = hooks || {};
    host.classList.add('knot-stage');
    function makeCanvas() {
      const node = host.ownerDocument.createElement('canvas');
      node.className = 'knot-canvas';
      node.setAttribute('aria-hidden', 'true');
      node.hidden = true;
      return node;
    }
    let canvas = makeCanvas();
    host.appendChild(canvas);
    const svg = element('svg', 'knot-svg', host);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    const scene = element('g', 'rope-scene', svg);
    const marks = element('g', 'figure-marks', svg);
    const guides = element('g', 'stopped-guides', marks);
    const guideNodes = [];
    const annotation = element('g', 'figure-annotations', svg);
    const twistCue = element('g', 'twist-cue', annotation);
    const twistLine = element('path', 'label-line', twistCue);
    const twistArrow = element('polygon', 'view-arrow', twistCue);
    let tube = null;
    let last = null, lastFrame = null, lastSettings = null, cachedFrame = null, cachedKey = '';
    const posts = [];
    const segments = [];
    const badges = [];
    const rings = [];
    const notes = [];
    const textWidths = new Map();
    let cachedNotes = null;
    const tipNodes = [{ arrow: element('polygon', 'tip-arrow', marks),
      line: element('path', 'label-line', annotation), text: element('text', 'figure-label', annotation) }];
    const viewerLine = element('path', 'label-line viewer-line', annotation);
    const viewerArrow = element('polygon', 'view-arrow', annotation);
    const viewerText = element('text', 'figure-label', annotation);

    function segmentAt(index) {
      if (segments[index]) return segments[index];
      const group = element('g', 'rope-piece', scene);
      const halo = element('path', 'rope-halo', group);
      const edge = element('path', 'rope-edge', group);
      const color = element('path', 'rope-color', group);
      const stripe = element('path', 'rope-stripe', group);
      const shine = element('path', 'rope-shine', group);
      const value = { group, halo, edge, color, shine, stripe };
      segments.push(value);
      return value;
    }
    function badgeAt(index) {
      if (badges[index]) return badges[index];
      const group = element('g', 'crossing-number', annotation);
      const leaders = element('path', 'number-line', group);
      const disc = element('circle', 'number-circle', group);
      const text = element('text', 'number-text', group);
      badges.push({ group, leaders, disc, text });
      return badges[index];
    }
    function ringAt(index) {
      if (rings[index]) return rings[index];
      const group = element('g', 'crossing-mark', marks);
      const outer = element('circle', 'picked-ring', group);
      const inner = element('circle', 'difference-ring', group);
      const text = element('text', 'figure-label difference-label', group);
      const line = element('path', 'label-line', group);
      rings.push({ group, outer, inner, text, line });
      return rings[index];
    }
    function noteAt(index) {
      if (notes[index]) return notes[index];
      const group = element('g', 'figure-note', annotation);
      const line = element('path', 'label-line', group);
      const text = element('text', 'figure-label', group);
      notes.push({ group, line, text });
      return notes[index];
    }

    function layoutText(node, text, font, maximum) {
      const measure = value => {
        const key = font + ':' + value;
        if (!textWidths.has(key)) {
          textAt(node, 0, 0, value, font);
          textWidths.set(key, node.getComputedTextLength());
          if (textWidths.size > 1000) textWidths.delete(textWidths.keys().next().value);
        }
        return textWidths.get(key);
      };
      const japanese = /[\u3000-\u9fff]/.test(text);
      const chunks = japanese && root.KnotI18n ? root.KnotI18n.phrases(text).flatMap(phrase => {
        const word = root.KnotI18n.WHOLE_WORDS.findLast(value => phrase.startsWith(value) && value.length < phrase.length);
        return word && word.length < phrase.length ? [word, phrase.slice(word.length)] : [phrase];
      }) : text.split(/\s+/);
      const lines = [];
      let current = '';
      chunks.forEach(chunk => {
        const joined = current + (current && !japanese ? ' ' : '') + chunk;
        if (current && measure(joined) > maximum) { lines.push(current); current = chunk; }
        else current = joined;
      });
      if (current) lines.push(current);
      return { lines, width: Math.max(...lines.map(measure), 0), height: font * (1 + (lines.length - 1) * 1.3) };
    }

    function placeNotes(jobs, projected, visibleLabels, options, box, scale, pieces = []) {
      const hint = host.parentElement.querySelector('.rotate-hint');
      const hintVisible = !!hint && !hint.hidden;
      const key = JSON.stringify([box, scale, options.turn, options.tilt, options.post, hintVisible, !!options.dragging,
        visibleLabels.map(label => [label.x, label.y, label.r]),
        jobs.map(job => [job.key, job.text, job.at, job.anchor])]);
      if (cachedNotes && cachedNotes.frame === lastFrame && cachedNotes.key === key) {
        jobs.forEach((job, index) => {
          job.placed = cachedNotes.positions[index];
          if (cachedNotes.hidden[index]) { show(job.node, false); if (job.line) show(job.line, false); }
        });
        return;
      }
      const font = 12 / scale, margin = 4 / scale, clearance = 3 / scale;
      // Labels keep 8 px from the rope's edge. A leader stays 2 px outside every
      // rope except for its last 6 px, and ends just inside the edge of the rope
      // (or post) it names instead of at the center line.
      const half = lastFrame.ropeWidth / 2;
      const lineGap = half + 2.5 / scale, exempt = 6 / scale;
      const leaderEnd = (job, from) => {
        const inset = job.inset ?? half - 1.5 / scale;
        const size = Math.hypot(from.x - job.anchor.x, from.y - job.anchor.y) || 1;
        return { x: job.anchor.x + (from.x - job.anchor.x) / size * inset,
          y: job.anchor.y + (from.y - job.anchor.y) / size * inset };
      };
      const leaderHits = (job, rect, rope) => {
        if (!job.line || !job.anchor) return false;
        const from = rectangleEdge(rect, job.anchor), end = leaderEnd(job, from);
        const size = Math.hypot(from.x - end.x, from.y - end.y);
        if (size <= exempt) return false;
        const stop = { x: end.x + (from.x - end.x) / size * exempt, y: end.y + (from.y - end.y) / size * exempt };
        const left = Math.min(from.x, stop.x) - lineGap, right = Math.max(from.x, stop.x) + lineGap;
        const top = Math.min(from.y, stop.y) - lineGap, bottom = Math.max(from.y, stop.y) + lineGap;
        return rope.some(([a, b]) => Math.max(a.x, b.x) >= left && Math.min(a.x, b.x) <= right
          && Math.max(a.y, b.y) >= top && Math.min(a.y, b.y) <= bottom && segmentDistance(from, stop, a, b) < lineGap);
      };
      const obstacles = visibleLabels.map(label => ({ x: label.x - label.r - clearance,
        y: label.y - label.r - clearance, width: 2 * (label.r + clearance), height: 2 * (label.r + clearance) }));
      // A job may add a piece to the rope, as the tip arrow does. In the front
      // and back views, where the tip is not named, the whole arrowhead counts
      // for the leaders.
      const rope = projected.lines.flatMap(line => line.points.slice(1).map((b, index) => [line.points[index], b]))
        .concat(pieces, jobs.flatMap(job => job.extra || []));
      // A leader that names the tip of the working end ends at the arrowhead's
      // base, so for that leader the arrowhead does not count.
      const bare = rope.filter(segment => !pieces.includes(segment));
      const namesTip = anchor => pieces.some(([tip]) => anchor && Math.hypot(anchor.x - tip.x, anchor.y - tip.y) < 1e-6);
      if (options.post) (projected.props || []).forEach(prop => {
        const source = lastFrame.props.find(value => value.id === prop.id);
        const at = Core.project({ x: source.at[0], y: source.at[1], z: 0 }, options);
        obstacles.push({ x: at.x - source.radius - clearance, y: at.y - source.radius - clearance,
          width: 2 * (source.radius + clearance), height: 2 * (source.radius + clearance) });
      });
      // Labels may use the whole stage, including the bands beside the viewBox
      // that `meet` leaves empty.
      const frame = host.getBoundingClientRect();
      const spareX = (frame.width - box[2] * scale) / 2 / scale, spareY = (frame.height - box[3] * scale) / 2 / scale;
      const bounds = { left: box[0] - spareX + margin, top: box[1] - spareY + margin,
        right: box[0] + box[2] + spareX - margin, bottom: box[1] + box[3] + spareY - margin };
      if (hintVisible) {
        // Keep clear of the rotate hint itself rather than the whole top strip.
        const note = hint.getBoundingClientRect();
        obstacles.push({ x: box[0] - spareX + (note.left - frame.left) / scale - margin,
          y: box[1] - spareY + (note.top - frame.top) / scale - margin,
          width: note.width / scale + 2 * margin, height: note.height / scale + 2 * margin });
      }
      // Fixed marks beside the figure (the viewer arrow) are kept clear by every label.
      jobs.forEach(job => (job.avoid || []).forEach(rect => obstacles.push(rect)));
      const placed = [];
      jobs.forEach(job => {
        const text = String(job.text || '');
        attribute(job.node, 'data-label-key', job.key || '');
        if (job.line) attribute(job.line, 'data-label-key', job.key || '');
        let best = null;
        const layouts = new Set(), entries = [];
        const distance = at => Math.hypot(at.x - job.at.x, at.y - job.at.y) * .35
          + Math.hypot(at.x - (job.anchor || job.at).x, at.y - (job.anchor || job.at).y) * .65;
        // A label on a turned figure, drawn by WebGL, also keeps clear of the
        // light rim round the rope and of the full height of its letters, and
        // its line keeps clear of the number circles.
        const rim = job.turned ? 2 / scale : 0;
        const circleHit = (rect, anchor) => {
          const from = rectangleEdge(rect, anchor), end = leaderEnd({ ...job, anchor }, from);
          return visibleLabels.some(label => pointSegment(label, from, end) < label.r + clearance);
        };
        // A leader never runs through a label placed before it.
        const placedHit = (rect, anchor) => {
          const from = rectangleEdge(rect, anchor), end = leaderEnd({ ...job, anchor }, from);
          return placed.some(other => segmentHits(from, end, other, clearance));
        };
        const tryAt = (at, entry) => {
          const { layout, size, font, gap, width, height, above, pad } = entry;
          const rect = { x: at.x - width / 2, y: at.y - height / 2 - above, width, height: height + above };
          let collisions = obstacles.reduce((n, obstacle) => n + Number(overlaps(rect, obstacle)), 0);
          const text = { x: rect.x + margin, y: rect.y + rect.height - height + margin - pad,
            width: width - 2 * margin, height: height - 2 * margin + 2 * pad };
          // The arrowhead counts for leaders only; labels keep their places beside it.
          // A label on a ring of its own may come close to that ring, but not over it.
          const ownRing = job.ownsExtra ? new Set(job.extra) : null;
          for (const segment of bare) {
            const [a, b] = segment;
            if (ownRing && ownRing.has(segment)) {
              if (segmentHits(a, b, rect, clearance)) { collisions++; break; }
            } else if (segmentHits(a, b, text, gap) || segmentHits(a, b, rect, projected.radius + clearance + rim)) { collisions++; break; }
          }
          // A label may name any of several points on the same part; take the
          // first one its leader reaches without crossing a rope.
          let anchor = job.anchor, crossesLabel = 0;
          // A turned label that already collides is not drawn, so its line need not be tried.
          if (job.line && job.anchor && !(job.turned && collisions)) {
            const own = job.ownsExtra ? segment => !job.extra.includes(segment) : () => true;
            const clear = (job.anchors || [job.anchor]).filter(value => !leaderHits({ ...job, anchor: value }, rect,
              (namesTip(value) ? bare : rope).filter(own)) && !(job.turned && circleHit(rect, value)));
            // A line over an earlier label is taken only when no other place is
            // clear, and before a place too near the rope.
            anchor = clear.find(value => !placedHit(rect, value));
            if (!anchor && clear.length) { anchor = clear[0]; crossesLabel = 1; }
            if (!anchor) { anchor = job.anchor; collisions++; }
          }
          const score = collisions * 100000 + crossesLabel * 50000 + at.distance + (layout.lines.length - 1) * (job.linePenalty || 10) / scale
            + (size < 12 ? 50 / scale : 0);
          if (!best || score < best.score) best = { at, rect, layout, score, collisions, font, anchor,
            clean: !collisions && !crossesLabel };
          return !collisions && !crossesLabel;
        };
        const grid = (entry, stepX, stepY) => {
          const { width, height, above } = entry, candidates = [];
          for (let y = bounds.top + height / 2 + above; y <= bounds.bottom - height / 2; y += stepY) {
            for (let x = bounds.left + width / 2; x <= bounds.right - width / 2; x += stepX) candidates.push({ x, y });
            candidates.push({ x: bounds.right - width / 2, y });
          }
          for (let x = bounds.left + width / 2; x <= bounds.right - width / 2; x += stepX) {
            candidates.push({ x, y: bounds.bottom - height / 2 });
          }
          return candidates;
        };
        const sorted = candidates => {
          candidates.forEach(at => { at.distance = distance(at); });
          return candidates.sort((a, b) => a.distance - b.distance);
        };
        // A shorter wording is tried only when the full one has no clear place.
        for (const value of job.short && job.short !== text ? [text, job.short] : [text]) {
          if (best && best.clean) break;
          entries.length = 0;
          // Only when no clear place exists at 12 px, try again at 10.5 px.
          for (const size of [12, 10.5]) for (const maxPixels of [150, 108, 78, 56]) {
            if (size < 12 && best && best.clean) break;
            const font = size / scale, gap = half + 8 / scale + font * .2 + rim;
            const layout = layoutText(job.node, value, font, maxPixels / scale);
            const layoutKey = JSON.stringify([size, layout]);
            if (layouts.has(layoutKey)) continue;
            layouts.add(layoutKey);
            const width = layout.width + 2 * margin, height = layout.height + 2 * margin;
            const above = job.key === 'labelTwist' ? 43 / scale : 0;
            const entry = { layout, size, font, gap, width, height, above, pad: job.turned ? font * .4 : 0 };
            entries.push(entry);
            const clamp = at => ({ x: Math.max(bounds.left + width / 2, Math.min(bounds.right - width / 2, at.x)),
              y: Math.max(bounds.top + height / 2 + above, Math.min(bounds.bottom - height / 2, at.y)) });
            for (const at of sorted([clamp(job.at), ...grid(entry, 24 / scale, 18 / scale)])) if (tryAt(at, entry)) break;
          }
          // On a turned figure the rope may close round the tip, leaving only a
          // small clear space. Look for it on a finer grid (not while dragging).
          if (job.turned && best && best.collisions && !options.dragging) {
            for (const entry of entries) {
              if (entry.size < 12 && !best.collisions) break;
              const reach = 150 / scale, anchor = job.anchor || job.at;
              const near = grid(entry, 6 / scale, 6 / scale).filter(at => Math.hypot(at.x - anchor.x, at.y - anchor.y) <= reach);
              for (const at of sorted(near)) if (tryAt(at, entry)) break;
            }
          }
        }
        // A turned label with no clear place is left out, not drawn over the rope.
        job.hidden = !!job.turned && (!best || best.collisions > 0);
        if (job.hidden) { show(job.node, false); if (job.line) show(job.line, false); }
        if (!best) return;
        const { at, rect, layout, font, anchor } = best;
        job.node.replaceChildren(...layout.lines.map((line, index) => {
          const span = job.node.ownerDocument.createElementNS(NS, 'tspan');
          span.textContent = line;
          span.setAttribute('x', number(at.x));
          span.setAttribute('y', number(at.y + (index - (layout.lines.length - 1) / 2) * font * 1.3));
          return span;
        }));
        attribute(job.node, 'font-size', number(font));
        attribute(job.node, 'data-label-collisions', best.collisions);
        attribute(job.node, 'data-label-lines', layout.lines.length);
        attribute(job.node, 'x', number(at.x));
        attribute(job.node, 'y', number(at.y));
        if (job.line) {
          const from = anchor && rectangleEdge(rect, anchor);
          attribute(job.line, 'd', anchor ? path([from, leaderEnd({ ...job, anchor }, from)]) : '');
        }
        job.placed = at;
        if (!job.hidden) { obstacles.push(rect); placed.push(rect); }
      });
      cachedNotes = { frame: lastFrame, key, positions: jobs.map(job => job.placed), hidden: jobs.map(job => !!job.hidden) };
    }

    function drawGuides(options, frame, plain, scale) {
      show(guides, plain);
      // While a crossing is picked, the rings of the step fade so that its mark stands apart.
      guides.classList.toggle('is-faint', !!options.guidesFaint);
      if (!plain) return;
      const values = (options.guides || []).concat(options.arrows || []);
      values.forEach((value, index) => {
        if (!guideNodes[index]) {
          const group = element('g', '', guides);
          guideNodes.push({ group, line: element('path', 'guide-path', group),
            ring: element('circle', 'picked-ring', group), arrow: element('polygon', 'view-arrow', group),
            text: element('text', 'figure-label', group) });
        }
        const item = guideNodes[index];
        show(item.group, true);
        const project = p => Core.project(Array.isArray(p) ? { x: p[0], y: p[1], z: p[2] || 0 } : p, options);
        show(item.ring, Number.isFinite(value.r));
        const at = project(value);
        if (Number.isFinite(value.r)) circle(item.ring, at.x, at.y, value.r);
        attribute(item.ring, 'class', value.differs ? 'difference-ring' : 'picked-ring');
        let line = value.points ? path(value.points.map(project)) : '';
        const arrow = value.from && value.to;
        show(item.arrow, !!arrow);
        if (arrow) {
          const from = project(value.from), to = project(value.to);
          const points = triangle(to, from, 8 / scale);
          const base = { x: (points[1].x + points[2].x) / 2, y: (points[1].y + points[2].y) / 2 };
          line = path([from, base]);
          attribute(item.arrow, 'points', points.map(point).join(' '));
          textAt(item.text, to.x, to.y - 14 / scale, value.text || options.texts[value.key] || '', 12 / scale);
        }
        show(item.text, !!arrow && !!(value.text || value.key));
        attribute(item.line, 'class', arrow ? 'label-line' : 'guide-path');
        attribute(item.line, 'd', line);
      });
      guideNodes.slice(values.length).forEach(item => show(item.group, false));
    }

    function drawIllustration(frame, projected, options, scale) {
      const key = [options.turn, options.post, scale].join(':');
      if (cachedFrame === frame && cachedKey === key) return [];
      const values = flatRuns(projected, scale);
      values.forEach((value, index) => {
        const item = segmentAt(index);
        show(item.group, true);
        show(item.halo, false);
        [item.edge, item.color, item.shine].forEach(node => attribute(node, 'd', value.d));
        attribute(item.edge, 'class', 'flat-edge');
        attribute(item.color, 'class', 'flat-color ' + value.role);
        attribute(item.edge, 'stroke-width', number(frame.ropeWidth));
        attribute(item.color, 'stroke-width', number(Math.max(1, frame.ropeWidth - 3 / scale)));
        attribute(item.shine, 'stroke-width', number(Math.max(1 / scale, frame.ropeWidth * .12)));
        attribute(item.stripe, 'd', value.stripes);
        attribute(item.stripe, 'class', value.dots ? 'rope-stripe rope-dots' : 'rope-stripe');
        attribute(item.stripe, 'stroke-width', number(value.dots ? frame.ropeWidth * .4 : 1.3 / scale));
      });
      segments.slice(values.length).forEach(item => show(item.group, false));
      const props = options.post ? frame.props || [] : [];
      props.forEach((prop, index) => {
        if (!posts[index]) posts.push(element('circle', 'flat-post', scene));
        const at = Core.project({ x: prop.at[0], y: prop.at[1], z: 0 }, options, projected.center);
        circle(posts[index], at.x, at.y, prop.radius);
        attribute(posts[index], 'stroke-width', number(1.5 / scale));
        show(posts[index], true);
      });
      posts.slice(props.length).forEach(node => show(node, false));
      cachedFrame = frame;
      cachedKey = key;
      return [];
    }

    function render(frame, settings) {
      lastFrame = frame;
      lastSettings = settings;
      const options = Object.assign({ turn: 0, tilt: 0, draw: 'illust', numbers: true, post: false, texts: {} }, settings);
      const requestedDraw = options.draw;
      const available = tube.available;
      if (!available) {
        const turn = ((options.turn % 360) + 360) % 360;
        options.turn = turn > 90 && turn < 270 ? 180 : 0;
        options.tilt = 0;
        options.draw = 'illust';
        options.dragging = false;
      }
      const rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return { available, webgl: false, draw: options.draw, skipped: true, labels: [] };
      const box = options.viewBox || frame.viewBox;
      attribute(svg, 'viewBox', box.join(' '));
      const scale = Math.min(rect.width / box[2], rect.height / box[3]);
      const projected = Core.projectFrame(frame, options);
      const view = Core.classifyView(options, options.dragging);
      options.view = typeof view === 'string' ? view : view.view || view.name;
      const turn = ((options.turn % 360) + 360) % 360;
      const exactPlane = (turn < .00001 || Math.abs(turn - 180) < .00001) && Math.abs(options.tilt) < .00001;
      const plain = exactPlane && !options.dragging;
      const webgl = available && (options.draw === 'real' || !plain);
      const realistic = webgl && options.draw === 'real';
      canvas.hidden = !webgl;
      show(scene, !webgl);
      const ordered = webgl ? tube.render(frame, options) : drawIllustration(frame, projected, options, scale);
      drawGuides(options, frame, plain && !frame.tightened, scale);
      const font = 12 / scale;
      const flatNumbers = plain && !webgl;
      // The numbers stay at 10 px or more on screen, turned or not, so all of
      // them show at every width. In a small turned figure the circles grow
      // just enough to hold that text.
      const badgeFont = Math.max(10 / scale, frame.ropeWidth * .85);
      const radius = flatNumbers ? frame.ropeWidth * .8 : Math.max(frame.ropeWidth * .8, badgeFont * .7);
      const labels = frame.tightened ? [] : Core.labelPositions(projected, { radius, post: options.post });
      // A loop that has only just formed shows its number once it has grown.
      const young = new Set(frame.crossings.filter(c => Core.youngLoop(c, frame.ropeWidth)).map(c => c.id));
      const visibleLabels = labels.filter(label => !young.has(label.id)).filter(label => options.numbers
        || (!flatNumbers && (String(options.picked) === String(label.id) || options.picked === label.number)));
      visibleLabels.forEach((label, index) => {
        const item = badgeAt(index);
        const crossing = projected.crossings.find(value => value.id === label.id || value.number === label.number);
        const picked = String(options.picked) === String(label.id) || options.picked === label.number;
        show(item.group, true);
        attribute(item.group, 'data-crossing', label.id);
        circle(item.disc, label.x, label.y, radius);
        attribute(item.disc, 'class', 'number-circle' + (picked ? ' picked' : ''));
        attribute(item.text, 'class', 'number-text' + (picked ? ' picked' : ''));
        textAt(item.text, label.x, label.y, String(label.number), badgeFont);
        const a = crossing.a || crossing.over;
        const b = crossing.b || crossing.under;
        attribute(item.leaders, 'd', path([label, a]) + path([label, b]));
      });
      badges.slice(visibleLabels.length).forEach(item => show(item.group, false));
      const labelJobs = [];
      let ringCount = 0;
      const differing = [];
      if (!frame.tightened && plain) projected.crossings.forEach(crossing => {
        const picked = String(options.picked) === String(crossing.id) || options.picked === crossing.number;
        const differs = options.view === 'front' && (options.differences || []).includes(crossing.id);
        if ((!picked || webgl) && !differs) return;
        const ring = ringAt(ringCount++);
        show(ring.group, true);
        attribute(ring.outer, 'class', differs ? 'difference-ring' : 'picked-ring');
        circle(ring.outer, crossing.x, crossing.y, frame.ropeWidth * 1.2);
        circle(ring.inner, crossing.x, crossing.y, frame.ropeWidth * 1.55);
        show(ring.inner, differs);
        show(ring.text, differs);
        show(ring.line, differs);
        if (differs) differing.push({ ring, crossing });
      });
      rings.slice(ringCount).forEach(item => show(item.group, false));
      if (differing.length === 1) {
        const { ring, crossing } = differing[0];
        labelJobs.push({ node: ring.text, line: ring.line, key: 'differsLabel',
          at: { x: crossing.x, y: crossing.y - frame.ropeWidth * 2.1 }, anchor: crossing,
          text: options.texts.differsLabel || '' });
      } else if (differing.length > 1) {
        // Several crossings close together share one label. Its line ends on the
        // dashed ring of whichever crossing it reaches without crossing a rope.
        const rope = projected.lines.flatMap(line => line.points), radius = frame.ropeWidth * 1.55;
        const anchors = differing.flatMap(({ crossing }) => Array.from({ length: 16 }, (_, i) => ({
          x: crossing.x + radius * Math.cos(i * Math.PI / 8), y: crossing.y + radius * Math.sin(i * Math.PI / 8) })))
          .filter(at => rope.every(p => Math.hypot(p.x - at.x, p.y - at.y) >= frame.ropeWidth / 2 + 4 / scale));
        const top = differing.reduce((best, item) => item.crossing.y < best.crossing.y ? item : best);
        differing.forEach(({ ring }) => { if (ring !== top.ring) { show(ring.text, false); show(ring.line, false); } });
        labelJobs.push({ node: top.ring.text, line: top.ring.line, key: 'differsLabel', inset: 0,
          at: { x: top.crossing.x, y: top.crossing.y - frame.ropeWidth * 3 }, anchor: anchors[0] || top.crossing, anchors,
          text: options.texts.differsLabel || '' });
      }
      // Every free end of a working part ends in an arrowhead: the bowline has
      // one, the square knot two (and the thief knot's end A starts with one).
      const tips = [];
      projected.lines.forEach(line => {
        const points = line.points, n = points.length;
        if (points[n - 1].role === 'working') tips.push({ rope: line.id, tip: points[n - 1], previous: points[Math.max(0, n - 3)] });
        if (points[0].role === 'working') tips.push({ rope: line.id, tip: points[0], previous: points[Math.min(n - 1, 2)], start: true });
      });
      const showTip = !plain, pieces = [];
      tips.forEach((value, index) => {
        if (!tipNodes[index]) tipNodes.push({ arrow: element('polygon', 'tip-arrow', marks),
          line: element('path', 'label-line', annotation), text: element('text', 'figure-label', annotation) });
        const { tip, previous } = value, nodes = tipNodes[index];
        const tipLength = Math.hypot(tip.x - previous.x, tip.y - previous.y) || 1;
        const arrowTip = { x: tip.x + (tip.x - previous.x) / tipLength * frame.ropeWidth * 1.2,
          y: tip.y + (tip.y - previous.y) / tipLength * frame.ropeWidth * 1.2 };
        show(nodes.arrow, true);
        attribute(nodes.arrow, 'points', triangle(arrowTip, tip, frame.ropeWidth * 1.2).map(point).join(' '));
        show(nodes.line, showTip);
        show(nodes.text, showTip);
        pieces.push([tip, arrowTip]);
        // The line points at the tip of the arrow, and the arrow's broad half
        // counts as rope, so neither the line nor the label runs over it.
        // A rope with a working part at each end (the handcuff knot) names its first end with "rope:start".
        const texts = options.tipTexts || {}, named = (value.start && texts[value.rope + ':start']) || texts[value.rope] || {};
        if (showTip) labelJobs.push({ node: nodes.text, line: nodes.line, key: 'labelTip', turned: true,
          at: { x: arrowTip.x + 60 / scale, y: arrowTip.y + 22 / scale }, anchor: arrowTip, inset: 0,
          extra: [[tip, { x: (tip.x + arrowTip.x) / 2, y: (tip.y + arrowTip.y) / 2 }]],
          text: named.text || options.texts.labelTip || '', short: named.short || options.texts.labelTipShort || '' });
      });
      tipNodes.slice(tips.length).forEach(nodes => [nodes.arrow, nodes.line, nodes.text].forEach(node => show(node, false)));
      const side = options.view === 'right' || options.view === 'left';
      [viewerLine, viewerArrow, viewerText].forEach(node => show(node, side));
      if (side) {
        const left = options.view === 'right';
        const target = { x: box[0] + (left ? 12 / scale : box[2] - 12 / scale), y: box[1] + box[3] - font * 2.2 };
        const start = { x: target.x + (left ? 50 : -50) / scale, y: target.y };
        const trianglePoints = triangle(target, start, 8 / scale);
        const base = { x: (trianglePoints[1].x + trianglePoints[2].x) / 2, y: target.y };
        attribute(viewerLine, 'd', path([start, base]));
        attribute(viewerArrow, 'points', trianglePoints.map(point).join(' '));
        // The arrow stays where it is drawn, so the label keeps clear of it.
        const pad = 4 / scale, head = 8 / scale;
        const arrowBox = { x: Math.min(target.x, start.x) - pad, y: target.y - head - pad,
          width: Math.abs(start.x - target.x) + 2 * pad, height: 2 * (head + pad) };
        // The label sits above the arrow, on the viewer's side, and keeps to as few
        // lines as it can, so its words break where the phrase does.
        labelJobs.push({ node: viewerText, key: 'labelFrontViewer', avoid: [arrowBox], linePenalty: 60,
          at: { x: left ? box[0] + 70 / scale : box[0] + box[2] - 70 / scale, y: target.y - font * 2.4 },
          text: options.texts.labelFrontViewer || '' });
      }
      const displayNotes = [];
      if (plain) (options.annotations || []).forEach(note => displayNotes.push(note));
      // The handcuff knot's posts sit inside its loops, where a label has no room; its step text names them.
      if (plain && options.post && options.postLabels !== false) (projected.props || []).forEach(prop => {
        const source = frame.props.find(value => value.id === prop.id);
        const anchor = Core.project({ x: source.at[0], y: source.at[1], z: 0 }, options);
        displayNotes.push({ x: anchor.x + source.radius + font * 1.5, y: anchor.y, anchor,
          inset: source.radius - 1.5 / scale, key: 'labelPost', text: options.texts.labelPost || '' });
      });
      let twist = null;
      displayNotes.forEach((note, index) => {
        const item = noteAt(index);
        show(item.group, true);
        const at = note.world ? Core.project(note, options) : note;
        const anchor = note.anchor && note.world ? Core.project(note.anchor, options) : note.anchor;
        const anchors = note.anchors && (note.world ? note.anchors.map(value => Core.project(value, options)) : note.anchors);
        attribute(item.group, 'data-label-key', note.key || '');
        // A note on a dashed ring (the tail beside the cowboy bowline) is set in the color of
        // the differences, like "Over and under differ"; its line ends on the ring, and the ring
        // counts as rope for every other label and line.
        const ring = Number.isFinite(note.ring) && anchor ? Array.from({ length: 24 }, (_, i) => [i, i + 1].map(k => ({
          x: anchor.x + note.ring * Math.cos(k * Math.PI / 12), y: anchor.y + note.ring * Math.sin(k * Math.PI / 12) }))) : null;
        attribute(item.text, 'class', ring ? 'figure-label difference-label' : 'figure-label');
        labelJobs.push({ node: item.text, line: item.line, key: note.key, at, anchor, anchors, inset: ring ? note.ring : note.inset,
          extra: ring || undefined, ownsExtra: !!ring, linePenalty: ring ? 40 : undefined, text: note.text || options.texts[note.key] || '' });
      });
      notes.slice(displayNotes.length).forEach(item => show(item.group, false));
      placeNotes(labelJobs, projected, visibleLabels, options, box, scale, showTip || frame.tightened ? [] : pieces);
      twist = labelJobs.find(job => job.key === 'labelTwist')?.placed;
      const showTwist = !!twist && flatNumbers && turn < .00001 && frame.position === 1;
      show(twistCue, showTwist);
      if (showTwist) {
        // The small loop turns counterclockwise on the screen, from the top
        // round the left, so the arrow does too and ends pointing up on the right.
        const radius = 14 / scale, head = 7 / scale;
        const center = { x: twist.x, y: twist.y - 25 / scale };
        const angle = 2 * Math.asin(head / (2 * radius));
        const start = { x: center.x, y: center.y - radius };
        const base = { x: center.x + radius * Math.cos(angle), y: center.y + radius * Math.sin(angle) };
        const tip = { x: center.x + radius, y: center.y };
        attribute(twistLine, 'd', 'M' + point(start) + 'A' + number(radius) + ' ' + number(radius)
          + ' 0 1 0 ' + point(base));
        attribute(twistArrow, 'points', triangle(tip, base, head).map(point).join(' '));
      }
      last = { projected, labels: visibleLabels, scale, view: options.view, realistic, ordered,
        available, webgl, draw: options.draw, requestedDraw, turn: options.turn, tilt: options.tilt };
      return last;
    }
    function destroy() {
      if (tube) tube.destroy();
      canvas.remove();
      svg.remove();
    }
    const tubeHooks = {
      onLost() { if (lastFrame) render(lastFrame, lastSettings); },
      onRestored() {
        if (lastFrame) render(lastFrame, lastSettings);
        if (callbacks.onRestored) callbacks.onRestored();
      },
      onUnavailable(error) {
        if (lastFrame) render(lastFrame, lastSettings);
        if (callbacks.onUnavailable) callbacks.onUnavailable(error);
      }
    };
    tube = root.KnotTube.create(canvas, tubeHooks);
    // A lost context cannot be asked for again on the same canvas, so trying
    // again starts from a new one.
    function retry() {
      tube.destroy();
      const fresh = makeCanvas();
      canvas.replaceWith(fresh);
      canvas = fresh;
      tube = root.KnotTube.create(canvas, tubeHooks);
      if (lastFrame) render(lastFrame, lastSettings);
      return tube.available;
    }
    return Object.freeze({ render, destroy, retry, get available() { return tube.available; } });
  }
  return Object.freeze({ create });
}));

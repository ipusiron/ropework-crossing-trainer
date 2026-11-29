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
  function show(node, visible) { attribute(node, 'visibility', visible ? 'visible' : 'hidden'); }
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

  function ribbonNormals(lines) {
    const values = new Map();
    lines.forEach(line => {
      const points = line.points;
      const normals = points.map((p, index) => {
        const a = points[Math.max(0, index - 1)];
        const b = points[Math.min(points.length - 1, index + 1)];
        const unit = (x, y) => {
          const length = Math.hypot(x, y) || 1;
          return { x: -y / length, y: x / length };
        };
        const before = index ? unit(p.x - a.x, p.y - a.y) : unit(b.x - p.x, b.y - p.y);
        const after = index < points.length - 1 ? unit(b.x - p.x, b.y - p.y) : before;
        const denominator = Math.max(.5, 1 + before.x * after.x + before.y * after.y);
        return { x: (before.x + after.x) / denominator, y: (before.y + after.y) / denominator, u: p.u };
      });
      values.set(line.id, normals);
    });
    return (rope, p) => {
      const normals = values.get(rope);
      let index = Math.max(0, Math.min(normals.length - 2, Math.floor(p.u * (normals.length - 1) / normals.at(-1).u)));
      while (index > 0 && normals[index].u > p.u) index--;
      while (index < normals.length - 2 && normals[index + 1].u < p.u) index++;
      const a = normals[index], b = normals[index + 1];
      const mix = Math.max(0, Math.min(1, (p.u - a.u) / (b.u - a.u || 1)));
      return { x: a.x + (b.x - a.x) * mix, y: a.y + (b.y - a.y) * mix };
    };
  }

  function paintLayers(ordered, width) {
    const cells = new Map();
    const size = width * 3;
    const result = [];
    ordered.forEach(segment => {
      const pad = width * (segment.role === 'post' ? 1.3 : .8);
      const box = [Math.min(segment.a.x, segment.b.x) - pad, Math.min(segment.a.y, segment.b.y) - pad,
        Math.max(segment.a.x, segment.b.x) + pad, Math.max(segment.a.y, segment.b.y) + pad];
      const keys = [];
      for (let x = Math.floor(box[0] / size); x <= Math.floor(box[2] / size); x++) {
        for (let y = Math.floor(box[1] / size); y <= Math.floor(box[3] / size); y++) keys.push(x + ':' + y);
      }
      const seen = new Set();
      let layer = 0;
      keys.forEach(key => (cells.get(key) || []).forEach(prior => {
        if (seen.has(prior)) return;
        seen.add(prior);
        if (segment.rope === prior.segment.rope && Math.abs(segment.a.len - prior.segment.a.len) < width * 3) return;
        if (box[0] > prior.box[2] || box[2] < prior.box[0] || box[1] > prior.box[3] || box[3] < prior.box[1]) return;
        layer = Math.max(layer, prior.layer + 1);
      }));
      const value = { segment, box, layer };
      result.push(value);
      keys.forEach(key => {
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push(value);
      });
    });
    return result;
  }

  function omittedSegments(segments, width) {
    const cuts = segments.map(() => []);
    for (let first = 0; first < segments.length; first++) {
      const a = segments[first];
      const ax = a.b.x - a.a.x;
      const ay = a.b.y - a.a.y;
      for (let second = first + 1; second < segments.length; second++) {
        const b = segments[second];
        if (a.rope === b.rope && Math.abs(a.a.len - b.a.len) < width * 3) continue;
        if (Math.max(a.a.x, a.b.x) < Math.min(b.a.x, b.b.x) || Math.min(a.a.x, a.b.x) > Math.max(b.a.x, b.b.x)) continue;
        if (Math.max(a.a.y, a.b.y) < Math.min(b.a.y, b.b.y) || Math.min(a.a.y, a.b.y) > Math.max(b.a.y, b.b.y)) continue;
        const bx = b.b.x - b.a.x;
        const by = b.b.y - b.a.y;
        const determinant = ax * by - ay * bx;
        if (Math.abs(determinant) < .001) continue;
        const dx = b.a.x - a.a.x;
        const dy = b.a.y - a.a.y;
        const t = (dx * by - dy * bx) / determinant;
        const u = (dx * ay - dy * ax) / determinant;
        if (t < 0 || t > 1 || u < 0 || u > 1) continue;
        const za = a.a.depth + t * (a.b.depth - a.a.depth);
        const zb = b.a.depth + u * (b.b.depth - b.a.depth);
        const far = za < zb ? a : b;
        const at = za < zb ? t : u;
        const sin = Math.abs(determinant) / (Math.hypot(ax, ay) * Math.hypot(bx, by) || 1);
        const span = (width / 2 + 2) / Math.max(.2, sin);
        const center = far.a.len + at * (far.b.len - far.a.len);
        segments.forEach((segment, index) => {
          if (segment.rope === far.rope && Math.abs(segment.a.len - center) < span + width * 2) cuts[index].push([center - span, center + span]);
        });
      }
    }
    const result = [];
    segments.forEach((segment, index) => {
      let spans = [[segment.a.len, segment.b.len]];
      cuts[index].forEach(cut => {
        spans = spans.flatMap(([start, end]) => {
          if (end <= cut[0] || start >= cut[1]) return [[start, end]];
          return [[start, Math.min(end, cut[0])], [Math.max(start, cut[1]), end]].filter(pair => pair[1] - pair[0] > .1);
        });
      });
      const at = length => {
        const mix = (length - segment.a.len) / (segment.b.len - segment.a.len || 1);
        const value = Object.assign({}, segment.a, { len: length });
        ['x', 'y', 'depth', 'u'].forEach(key => { value[key] = segment.a[key] + mix * (segment.b[key] - segment.a[key]); });
        return value;
      };
      spans.forEach(([start, end]) => result.push(Object.assign({}, segment, { a: at(start), b: at(end) })));
    });
    return result;
  }

  function create(host, hooks) {
    const callbacks = hooks || {};
    host.classList.add('knot-stage');
    const canvas = host.ownerDocument.createElement('canvas');
    canvas.className = 'knot-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.hidden = true;
    host.appendChild(canvas);
    const svg = element('svg', 'knot-svg', host);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    const scene = element('g', 'rope-scene', svg);
    const marks = element('g', 'figure-marks', svg);
    const annotation = element('g', 'figure-annotations', svg);
    let tube = null;
    let last = null;
    const segments = [];
    const badges = [];
    const rings = [];
    const notes = [];
    const tipArrow = element('polygon', 'tip-arrow', marks);
    const tipLine = element('path', 'label-line', annotation);
    const tipText = element('text', 'figure-label', annotation);
    const viewerLine = element('path', 'label-line', annotation);
    const viewerArrow = element('polygon', 'view-arrow', annotation);
    const viewerText = element('text', 'figure-label', annotation);

    function segmentAt(index) {
      if (segments[index]) return segments[index];
      const group = element('g', 'rope-piece', scene);
      const halo = element('path', 'rope-halo', group);
      const edge = element('path', 'rope-edge', group);
      const color = element('path', 'rope-color', group);
      const shine = element('path', 'rope-shine', group);
      const stripe = element('path', 'rope-stripe', group);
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
      rings.push({ group, outer, inner, text });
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

    function drawIllustration(frame, projected, options, scale) {
      const ranges = options.picked && !['front', 'back'].includes(options.view) ? Core.highlightRanges(frame, options.picked) : [];
      const width = frame.ropeWidth;
      const stroke = 1.5 / scale;
      const props = [];
      if (options.post) (frame.props || []).forEach(prop => {
        const half = prop.length / 2;
        const samples = 24;
        const points = [];
        const ends = [-half, half].map(z => Core.project({ x: prop.at[0], y: prop.at[1], z }, options, projected.center));
        if (Math.hypot(ends[0].x - ends[1].x, ends[0].y - ends[1].y) < .01) {
          const cap = ends[0].depth > ends[1].depth ? ends[0] : ends[1];
          const pair = [-1, 1].map((side, index) => Object.assign({}, cap,
            { x: cap.x + side * prop.radius, role: 'post', len: index * prop.radius * 2, u: index }));
          props.push({ id: prop.id, points: pair, width: prop.radius * 2, cap, radius: prop.radius });
          return;
        }
        for (let index = 0; index <= samples; index++) {
          points.push(Core.project({ x: prop.at[0], y: prop.at[1], z: -half + prop.length * index / samples,
            role: 'post', len: prop.length * index / samples, u: index / samples }, options, projected.center));
        }
        props.push({ id: prop.id, points, width: prop.radius * 2 });
      });
      const sorted = Core.sortSegments(Object.assign({}, projected, { lines: projected.lines.concat(props) }));
      const ordered = options.gapMethod === 'omit' ? omittedSegments(sorted, frame.ropeWidth) : sorted;
      const normalAt = ribbonNormals(projected.lines.concat(props));
      const groups = new Map();
      paintLayers(ordered, width).forEach(({ segment, layer }) => {
        const post = segment.role === 'post';
        const active = !ranges.length || ranges.some(range => range.rope === segment.rope
          && Math.max(segment.a.len, segment.b.len) >= range.from && Math.min(segment.a.len, segment.b.len) <= range.to);
        const key = layer + ':' + segment.role + ':' + active;
        if (!groups.has(key)) groups.set(key, { layer, role: segment.role, post, active, rails: '', fill: '', shine: '', stripes: '', segments: [] });
        const group = groups.get(key);
        group.segments.push(segment);
        const prop = post ? props.find(value => value.id === segment.rope) : null;
        if (prop && prop.cap) {
          const x = prop.cap.x, y = prop.cap.y, r = prop.radius;
          const circlePath = 'M' + number(x - r) + ' ' + number(y) + 'a' + number(r) + ' ' + number(r)
            + ' 0 1 0 ' + number(r * 2) + ' 0a' + number(r) + ' ' + number(r) + ' 0 1 0 ' + number(-r * 2) + ' 0Z';
          group.rails += circlePath;
          group.fill += circlePath;
          return;
        }
        const length2 = Math.hypot(segment.b.x - segment.a.x, segment.b.y - segment.a.y) || 1;
        const extension = 1 / scale;
        const ex = (segment.b.x - segment.a.x) / length2 * extension;
        const ey = (segment.b.y - segment.a.y) / length2 * extension;
        const diameter = post ? props.find(prop => prop.id === segment.rope).width : width;
        const a = { x: segment.a.x - ex, y: segment.a.y - ey };
        const b = { x: segment.b.x + ex, y: segment.b.y + ey };
        const na = normalAt(segment.rope, segment.a), nb = normalAt(segment.rope, segment.b);
        const offset = (p, n, direction) => ({ x: p.x + n.x * diameter * direction / 2, y: p.y + n.y * diameter * direction / 2 });
        const left = [offset(a, na, 1), offset(b, nb, 1)];
        const right = [offset(a, na, -1), offset(b, nb, -1)];
        group.rails += path(left) + path(right);
        group.fill += path([left[0], left[1], right[1], right[0]]) + 'Z';
        group.shine += path([a, b]);
        const dx = segment.b.x - segment.a.x;
        const dy = segment.b.y - segment.a.y;
        const length = Math.hypot(dx, dy) || 1;
        let stripeData = '';
        if (!post && segment.role === 'working') {
          const start = Math.min(segment.a.len, segment.b.len);
          const end = Math.max(segment.a.len, segment.b.len);
          for (let at = Math.ceil(start / 20) * 20; at < end; at += 20) {
            const mix = (at - segment.a.len) / (segment.b.len - segment.a.len || 1);
            const x = segment.a.x + dx * mix;
            const y = segment.a.y + dy * mix;
            stripeData += path([{ x: x - dy / length * width * .44, y: y + dx / length * width * .44 },
              { x: x + dy / length * width * .44, y: y - dx / length * width * .44 }]);
          }
        }
        group.stripes += stripeData;
      });
      const painted = Array.from(groups.values()).sort((a, b) => a.layer - b.layer);
      painted.forEach((group, index) => {
        const item = segmentAt(index);
        show(item.group, true);
        attribute(item.group, 'class', 'rope-piece' + (group.active || group.post ? '' : ' rope-muted'));
        attribute(item.group, 'data-rope', group.role);
        attribute(item.halo, 'd', group.rails);
        attribute(item.edge, 'd', group.rails);
        attribute(item.color, 'd', group.fill);
        attribute(item.shine, 'd', group.shine);
        attribute(item.stripe, 'd', group.stripes);
        attribute(item.halo, 'stroke-width', number(stroke * 4));
        show(item.halo, !group.post && options.gapMethod !== 'omit');
        attribute(item.edge, 'class', group.post ? 'post-edge' : 'rope-edge');
        attribute(item.edge, 'stroke-width', number(stroke * 2));
        attribute(item.color, 'class', group.post ? 'post-color' : 'rope-color ' + group.role);
        attribute(item.color, 'stroke-width', '0');
        attribute(item.shine, 'stroke-width', number(group.post ? 0 : Math.max(1 / scale, width * .12)));
        attribute(item.stripe, 'stroke-width', number(1.3 / scale));
      });
      segments.slice(painted.length).forEach(item => show(item.group, false));
      ordered.groups = painted;
      return ordered;
    }

    function render(frame, settings) {
      const options = Object.assign({ turn: 0, tilt: 0, draw: 'illust', numbers: true, post: false, texts: {} }, settings);
      const rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      const box = options.viewBox || frame.viewBox;
      attribute(svg, 'viewBox', box.join(' '));
      const scale = Math.min(rect.width / box[2], rect.height / box[3]);
      const projected = Core.projectFrame(frame, options);
      const view = Core.classifyView(options, options.dragging);
      options.view = typeof view === 'string' ? view : view.view || view.name;
      let realistic = options.draw === 'real';
      if (realistic && !tube) tube = root.KnotTube.create(canvas, { onUnavailable: callbacks.onUnavailable });
      if (realistic && !tube.available) realistic = false;
      canvas.hidden = !realistic;
      show(scene, !realistic);
      const ordered = realistic ? tube.render(frame, options) : drawIllustration(frame, projected, options, scale);
      const plain = options.view === 'front' || options.view === 'back';
      const font = 12 / scale;
      const badgeFont = frame.ropeWidth * .85;
      const radius = frame.ropeWidth * .8;
      const labels = frame.tightened ? [] : Core.labelPositions(projected, { radius, post: options.post });
      const visibleLabels = labels.filter(label => (options.numbers && badgeFont * scale >= 10)
        || String(options.picked) === String(label.id) || options.picked === label.number);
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
      let ringCount = 0;
      if (!frame.tightened && plain) projected.crossings.forEach(crossing => {
        const picked = String(options.picked) === String(crossing.id) || options.picked === crossing.number;
        const differs = options.view === 'front' && (options.differences || []).includes(crossing.id);
        if ((!picked || realistic) && !differs) return;
        const ring = ringAt(ringCount++);
        show(ring.group, true);
        attribute(ring.outer, 'class', differs ? 'difference-ring' : 'picked-ring');
        circle(ring.outer, crossing.x, crossing.y, frame.ropeWidth * 1.2);
        circle(ring.inner, crossing.x, crossing.y, frame.ropeWidth * 1.55);
        show(ring.inner, differs);
        show(ring.text, differs);
        textAt(ring.text, crossing.x, crossing.y - frame.ropeWidth * 2.1, options.texts.differsLabel || '', font);
      });
      rings.slice(ringCount).forEach(item => show(item.group, false));
      const points = projected.points;
      const tip = points[points.length - 1];
      const previous = points[Math.max(0, points.length - 3)];
      const tipLength = Math.hypot(tip.x - previous.x, tip.y - previous.y) || 1;
      const arrowTip = { x: tip.x + (tip.x - previous.x) / tipLength * frame.ropeWidth * 1.2,
        y: tip.y + (tip.y - previous.y) / tipLength * frame.ropeWidth * 1.2 };
      attribute(tipArrow, 'points', triangle(arrowTip, tip, frame.ropeWidth * 1.2).map(point).join(' '));
      const maxWidth = Math.max(font * 5, (options.texts.labelTip || '').length * font * .62);
      const candidates = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([x, y]) => ({
        x: Math.max(box[0] + maxWidth / 2 + 4, Math.min(box[0] + box[2] - maxWidth / 2 - 4, tip.x + x * (maxWidth / 2 + 20))),
        y: Math.max(box[1] + font, Math.min(box[1] + box[3] - font, tip.y + y * (font * 1.8)))
      }));
      candidates.sort((a, b) => {
        const clearance = candidate => Math.min(...visibleLabels.map(label => Math.hypot(candidate.x - label.x, candidate.y - label.y)), 1000);
        return clearance(b) - clearance(a);
      });
      const location = candidates[0];
      const showTip = !plain;
      show(tipLine, showTip);
      show(tipText, showTip);
      attribute(tipLine, 'd', path([tip, location]));
      textAt(tipText, location.x, location.y, options.texts.labelTip || '', font);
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
        textAt(viewerText, box[0] + box[2] / 2, box[1] + box[3] - font, options.texts.labelFrontViewer || '', font);
      }
      const displayNotes = [];
      if (plain) (options.annotations || []).forEach(note => displayNotes.push(note));
      if (plain && options.post) (projected.props || []).forEach(prop => {
        const source = frame.props.find(value => value.id === prop.id);
        const anchor = Core.project({ x: source.at[0], y: source.at[1], z: 0 }, options);
        displayNotes.push({ x: anchor.x, y: anchor.y + source.radius + font, text: options.texts.labelPost || '' });
      });
      displayNotes.forEach((note, index) => {
        const item = noteAt(index);
        show(item.group, true);
        const at = note.world ? Core.project(note, options) : note;
        textAt(item.text, at.x, at.y, note.text || options.texts[note.key] || '', font);
        attribute(item.line, 'd', note.anchor ? path([at, note.anchor]) : '');
      });
      notes.slice(displayNotes.length).forEach(item => show(item.group, false));
      last = { projected, labels: visibleLabels, scale, view: options.view, realistic, ordered };
      return last;
    }
    function destroy() {
      if (tube) tube.destroy();
      canvas.remove();
      svg.remove();
    }
    return Object.freeze({ render, destroy, get available() { return !tube || tube.available; } });
  }
  return Object.freeze({ create });
}));

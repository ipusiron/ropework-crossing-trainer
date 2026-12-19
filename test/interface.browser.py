# Ropework Crossing Trainer - MIT (c) 2026 ipusiron.
import argparse
import base64
import copy
import hashlib
import json
from pathlib import Path
from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
NAMES = ['FreehandCore', 'KnotCore', 'KnotData', 'KnotDiagram', 'KnotI18n', 'KnotMessages', 'KnotTube']
TERM_CHECK = r"""() => {
  // Verify card 1 term tiles: labels do not geometrically cross rope strokes,
  // and each leader has valid start/end anchors aligned with the label text
  // and its rope dot.
  const issues = [];
  const rows = [...document.querySelectorAll('.reference-term-row')];
  if (!rows.length) return {rows:0, issues};
  const STROKE_BUFFER = 5;              // shrink so stroke halos and font-ascent differences don't trigger false positives

  const LEADER_START_TOLERANCE = 3;     // leader must start right at the label edge
  const DOT_TOLERANCE = 3;              // leader tip to dot center
  function shrink(rect, px) {
    return {left: rect.left + px, right: rect.right - px, top: rect.top + px, bottom: rect.bottom - px};
  }
  function pathHitsRect(path, rect, samples) {
    if (!path.getTotalLength) return false;
    const total = path.getTotalLength(); if (!total) return false;
    const ctm = path.getScreenCTM(); if (!ctm) return false;
    for (let i = 0; i <= samples; i++) {
      const point = path.getPointAtLength(total * i / samples);
      const screen = point.matrixTransform(ctm);
      if (screen.x >= rect.left && screen.x <= rect.right
        && screen.y >= rect.top && screen.y <= rect.bottom) return true;
    }
    return false;
  }
  function pathEnds(path) {
    const d = path.getAttribute('d') || '';
    const nums = [...d.matchAll(/-?\d+(?:\.\d+)?/g)].map(m => +m[0]);
    if (nums.length < 4) return null;
    const ctm = path.getScreenCTM(); if (!ctm) return null;
    const svg = path.ownerSVGElement;
    const start = svg.createSVGPoint(), end = svg.createSVGPoint();
    start.x = nums[0]; start.y = nums[1];
    end.x = nums[nums.length - 2]; end.y = nums[nums.length - 1];
    return {start: start.matrixTransform(ctm), end: end.matrixTransform(ctm)};
  }
  function distanceToRect(point, rect) {
    const dx = Math.max(rect.left - point.x, 0, point.x - rect.right);
    const dy = Math.max(rect.top - point.y, 0, point.y - rect.bottom);
    return Math.hypot(dx, dy);
  }
  for (const row of rows) {
    const term = row.dataset.term || '?';
    const svg = row.querySelector('svg[data-diagram]');
    if (!svg) { issues.push({term, type: 'no-svg'}); continue; }
    const labels = [...svg.querySelectorAll('.ref-label')];
    const leaders = [...svg.querySelectorAll('[data-anchor-leader]')];
    const dots = [...svg.querySelectorAll('[data-anchor-dot]')];
    const ropes = [...svg.querySelectorAll('.flat-color, .tip-arrow')];
    if (!labels.length) { issues.push({term, type: 'no-label'}); continue; }
    // Labels must not cross through a rope-stroke sample.
    for (const label of labels) {
      const probe = shrink(label.getBoundingClientRect(), STROKE_BUFFER);
      if (probe.right <= probe.left || probe.bottom <= probe.top) continue;
      for (const rope of ropes) {
        if (pathHitsRect(rope, probe, 120)) {
          issues.push({term, type: 'label-crosses-rope', label: label.textContent});
          break;
        }
      }
      for (const lead of leaders) {
        if (pathHitsRect(lead, probe, 60)) {
          issues.push({term, type: 'label-crosses-leader', label: label.textContent});
          break;
        }
      }
    }
    // Each leader with data-anchor-leader starts near a label text box and
    // ends on top of a data-anchor-dot (the rope point it labels).
    for (const lead of leaders) {
      const ends = pathEnds(lead); if (!ends) { issues.push({term, type: 'leader-no-ends'}); continue; }
      const startDistance = Math.min(...labels.map(label =>
        distanceToRect(ends.start, label.getBoundingClientRect())));
      if (startDistance > LEADER_START_TOLERANCE) {
        issues.push({term, type: 'leader-start-off-label', distance: Math.round(startDistance)});
      }
      const nearDot = dots.some(dot => {
        const r = dot.getBoundingClientRect();
        const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
        return Math.hypot(ends.end.x - cx, ends.end.y - cy) <= DOT_TOLERANCE + (r.right - r.left) / 2;
      });
      if (!nearDot) issues.push({term, type: 'leader-end-off-dot'});
    }
  }
  return {rows: rows.length, issues};
}"""

ROPE_CLEAR = r"""() => {
  // Leaders and brackets keep clear of every rope (faded ones included), and
  // every label box keeps at least LABEL_GAP from every rope. Distances are in
  // the figure's own SVG units and are measured from the rope's outer edge
  // (center line minus half the stroke width).
  const LEADER_STEP = 2;            // sample a leader every 2 units
  const LEADER_CLEAR = 2;           // leader points stay this far outside the rope edge
  const LEADER_END_EXEMPT = 6;      // only the last 6 units before the dot may touch the rope
  const LABEL_GAP = 8;              // label boxes stay this far from the rope edge
  const SHAPE_GAP = 2;              // label boxes do not touch other drawn lines (hull, mast, frames)
  const issues = [];
  const figures = [...document.querySelectorAll('#panel-reference .reference-figure svg, #panel-reference .reference-term-figure svg')];
  const round = value => Math.round(value * 10) / 10;
  function toRoot(svg, node) {
    const root = svg.getScreenCTM(), own = node.getScreenCTM();
    if (!root || !own) return null;
    return root.inverse().multiply(own);
  }
  function apply(matrix, x, y) {
    return {x: matrix.a * x + matrix.c * y + matrix.e, y: matrix.b * x + matrix.d * y + matrix.f};
  }
  function samples(svg, node, step) {
    const matrix = toRoot(svg, node); if (!matrix || !node.getTotalLength) return [];
    const scale = Math.sqrt(Math.abs(matrix.a * matrix.d - matrix.b * matrix.c)) || 1;
    const total = node.getTotalLength(); if (!total) return [];
    const count = Math.max(2, Math.ceil(total * scale / step));
    const points = [];
    for (let i = 0; i <= count; i++) {
      const p = node.getPointAtLength(total * i / count);
      points.push(apply(matrix, p.x, p.y));
    }
    const width = parseFloat(getComputedStyle(node).strokeWidth) || 0;
    const nonScaling = getComputedStyle(node).vectorEffect === 'non-scaling-stroke';
    return {points, half: (nonScaling ? width : width * scale) / 2, node};
  }
  function boxOf(svg, node) {
    const matrix = toRoot(svg, node), box = node.getBBox();
    const corners = [[box.x, box.y], [box.x + box.width, box.y], [box.x, box.y + box.height],
      [box.x + box.width, box.y + box.height]].map(([x, y]) => apply(matrix, x, y));
    return {left: Math.min(...corners.map(c => c.x)), right: Math.max(...corners.map(c => c.x)),
      top: Math.min(...corners.map(c => c.y)), bottom: Math.max(...corners.map(c => c.y))};
  }
  function toRect(point, rect) {
    const dx = Math.max(rect.left - point.x, 0, point.x - rect.right);
    const dy = Math.max(rect.top - point.y, 0, point.y - rect.bottom);
    return Math.hypot(dx, dy);
  }
  function title(svg) {
    return svg.querySelector('title')?.textContent || '?';
  }
  for (const svg of figures) {
    if (!svg.getScreenCTM() || !svg.getBoundingClientRect().width) continue;
    const name = title(svg);
    const ropes = [...svg.querySelectorAll('.ref-rope, .ref-dashed, .flat-edge, .tip-arrow, .ref-bowline polygon')]
      .map(node => samples(svg, node, 1)).filter(rope => rope.points && rope.points.length);
    const shapes = [...svg.querySelectorAll('.ref-shape, .ref-block, .ref-sail, .ref-paper, .ref-stripe')]
      .filter(node => !node.closest('.ref-bowline'))
      .map(node => samples(svg, node, 1)).filter(shape => shape.points && shape.points.length);
    const edge = point => Math.min(...ropes.map(rope =>
      Math.min(...rope.points.map(q => Math.hypot(point.x - q.x, point.y - q.y))) - rope.half));
    for (const line of svg.querySelectorAll('[data-anchor-leader], [data-bracket], [data-bracket-link]')) {
      const run = samples(svg, line, LEADER_STEP);
      if (!run.points || !run.points.length) continue;
      const end = run.points.at(-1);
      let worst = Infinity, at = null;
      for (const point of run.points) {
        if (line.hasAttribute('data-anchor-leader') && Math.hypot(point.x - end.x, point.y - end.y) <= LEADER_END_EXEMPT) continue;
        const gap = edge(point);
        if (gap < worst) { worst = gap; at = point; }
      }
      if (worst < LEADER_CLEAR) {
        issues.push({figure: name, type: 'leader-crosses-rope', gap: round(worst), at: [round(at.x), round(at.y)]});
      }
      if (line.hasAttribute('data-anchor-leader')) {
        // The dot must sit on the thing it names: on a rope, or inside a filled shape.
        const onRope = edge(end) <= 0;
        const svgPoint = svg.createSVGPoint();
        const inside = [...svg.querySelectorAll('.ref-sail, .ref-block, .tip-arrow, .ref-bowline polygon')].some(node => {
          if (!node.isPointInFill) return false;
          const local = toRoot(svg, node).inverse();
          const p = apply(local, end.x, end.y);
          svgPoint.x = p.x; svgPoint.y = p.y;
          return node.isPointInFill(svgPoint);
        });
        if (!onRope && !inside) issues.push({figure: name, type: 'leader-end-off-target', gap: round(edge(end)),
          at: [round(end.x), round(end.y)]});
      }
    }
    for (const label of svg.querySelectorAll('.ref-label')) {
      if (!label.textContent.trim()) continue;
      const rect = boxOf(svg, label);
      let worst = Infinity;
      for (const rope of ropes) {
        for (const q of rope.points) worst = Math.min(worst, toRect(q, rect) - rope.half);
      }
      if (worst < LABEL_GAP) issues.push({figure: name, type: 'label-near-rope', label: label.textContent, gap: round(worst)});
      if (label.classList.contains('ref-letter')) continue;
      let near = Infinity;
      for (const shape of shapes) {
        for (const q of shape.points) near = Math.min(near, toRect(q, rect) - shape.half);
      }
      if (near < SHAPE_GAP) issues.push({figure: name, type: 'label-touches-shape', label: label.textContent, gap: round(near)});
    }
  }
  return {figures: figures.length, issues};
}"""

# The steps and compare diagrams follow the same rule: label lines stay 2 px
# clear of every rope except for their last 6 px, and labels keep 8 px from
# the rope's edge. Measured in screen pixels on the visible stage.
STEPS_CLEAR = r"""(scope) => {
  const out = [];
  for (const svg of document.querySelectorAll(scope + ' svg')) {
    if (!svg.getScreenCTM() || !svg.getBoundingClientRect().width || !svg.checkVisibility()) continue;
    const shown = n => n.checkVisibility() && !n.closest('[display="none"]');
    const ropes = [...svg.querySelectorAll('.flat-edge')].filter(n => shown(n) && n.getAttribute('d'));
    if (!ropes.length) continue;
    const root = svg.getScreenCTM().inverse();
    const sample = (node, step) => {
      const m = root.multiply(node.getScreenCTM()), total = node.getTotalLength();
      const count = Math.max(2, Math.ceil(total / step)), pts = [];
      for (let i = 0; i <= count; i++) { const p = node.getPointAtLength(total * i / count).matrixTransform(m); pts.push(p); }
      return pts;
    };
    const ropePts = ropes.map(n => ({pts: sample(n, .5), half: parseFloat(n.getAttribute('stroke-width')) / 2}));
    const edge = p => Math.min(...ropePts.map(r => Math.min(...r.pts.map(q => Math.hypot(p.x - q.x, p.y - q.y))) - r.half));
    const unit = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width; // px per unit
    for (const line of svg.querySelectorAll('.label-line')) {
      if (!shown(line) || !line.getAttribute('d')) continue;
      const pts = sample(line, 2 / unit), end = pts.at(-1);
      let worst = Infinity;
      for (const p of pts) {
        if (Math.hypot(p.x - end.x, p.y - end.y) * unit <= 6) continue;
        worst = Math.min(worst, edge(p) * unit);
      }
      if (worst < 2) out.push({type: 'label-line', key: line.dataset.labelKey || line.parentNode.getAttribute('class'), gap: Math.round(worst * 10) / 10});
    }
    for (const text of svg.querySelectorAll('.figure-label')) {
      if (!shown(text) || !text.textContent.trim()) continue;
      const b = text.getBBox(), m = root.multiply(text.getScreenCTM());
      const c = [[b.x, b.y], [b.x + b.width, b.y + b.height]].map(([x, y]) => new DOMPoint(x, y).matrixTransform(m));
      const rect = {l: Math.min(c[0].x, c[1].x), r: Math.max(c[0].x, c[1].x), t: Math.min(c[0].y, c[1].y), b: Math.max(c[0].y, c[1].y)};
      let worst = Infinity;
      for (const r of ropePts) for (const q of r.pts) {
        const dx = Math.max(rect.l - q.x, 0, q.x - rect.r), dy = Math.max(rect.t - q.y, 0, q.y - rect.b);
        worst = Math.min(worst, (Math.hypot(dx, dy) - r.half) * unit);
      }
      if (worst < 8) out.push({type: 'label', text: text.textContent, gap: Math.round(worst * 10) / 10});
    }
  }
  return out;
}"""

# Card 9 draws the small loop twice, as in the steps and twisted the other
# way. For each, read from the knot data which pass of the loop crossing lies
# underneath, and which pass the drawing leaves a gap in.
TWIST_MATCH = r"""() => {
  const result = {};
  for (const group of document.querySelectorAll('#card-9 .ref-twist')) {
    const shape = group.dataset.shape;
    const frame = KnotCore.build(KnotData.get('bowline'), {position: 4, shape});
    const cross = frame.crossings.find(value => value.id === 'loop-cross');
    const pass = len => len === Math.min(cross.a.len, cross.b.len) ? 'earlier' : 'later';
    const runs = [...group.querySelectorAll('[data-from]')].map(node => [+node.dataset.from, +node.dataset.to]);
    const drawn = len => runs.some(([from, to]) => len >= from && len <= to);
    const gapped = [cross.a.len, cross.b.len].filter(len => !drawn(len)).map(pass);
    result[shape] = {dataUnder: pass(cross.under.len), drawnUnder: gapped.length === 1 ? gapped[0] : gapped};
  }
  return result;
}"""

TABLE_FIT = r"""() => {
  // FIGURE_FIT only looks at SVG figures, so it never saw an HTML table cut
  // off by its frame. Here: headings stay on one line, and a table may be
  // wider than its frame only when the card itself is too narrow for it; then
  // the frame must scroll sideways and take keyboard focus.
  const issues = [];
  const tables = [...document.querySelectorAll('#panel-reference table')].filter(table => table.checkVisibility());
  for (const table of tables) {
    for (const cell of table.querySelectorAll('th')) {
      // Measure the text itself: an inline box around it can span two lines.
      const texts = [], walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const range = document.createRange(); range.selectNodeContents(node); texts.push(...range.getClientRects());
      }
      // A line runs across in horizontal text and down in vertical text.
      const vertical = getComputedStyle(cell).writingMode.startsWith('vertical');
      // Boxes on one line share a center across the line; a wrapped line's
      // center sits at least half a line away.
      const spans = texts.filter(r => r.width > .1)
        .map(r => vertical ? [(r.left + r.right) / 2, r.width] : [(r.top + r.bottom) / 2, r.height]).sort((x, y) => x[0] - y[0]);
      const lines = spans.reduce((count, span, index) => count
        + (index && span[0] - spans[index - 1][0] > Math.min(span[1], spans[index - 1][1]) / 2 ? 1 : 0), 1);
      if (spans.length && lines > 1) issues.push({type: 'heading-wraps', text: cell.textContent});
    }
    const frame = table.parentElement, card = table.closest('.card-body');
    const box = table.getBoundingClientRect(), inner = frame.getBoundingClientRect();
    if (table.scrollWidth > frame.clientWidth + 1 || box.right > inner.right + 1) {
      const style = getComputedStyle(frame);
      if (!/auto|scroll/.test(style.overflowX) || frame.tabIndex < 0) {
        issues.push({type: 'clipped-without-scroll', table: Math.round(box.width), frame: Math.round(inner.width)});
      }
      const room = card.getBoundingClientRect().width - parseFloat(getComputedStyle(card).paddingLeft)
        - parseFloat(getComputedStyle(card).paddingRight);
      if (box.width + 24 <= room) issues.push({type: 'clipped-but-fits-card', table: Math.round(box.width), card: Math.round(room)});
    }
  }
  return {tables: tables.length, issues};
}"""

FIGURE_FIT = r"""() => {
  // Verify that the content of each reference figure SVG fits inside its viewBox.
  // Any element whose bbox extends beyond the viewBox by more than 1 px would
  // be clipped on screen; return those as issues.
  const issues = [];
  for (const svg of document.querySelectorAll('.reference-figure svg[viewBox]')) {
    const vb = svg.getAttribute('viewBox').trim().split(/\s+|,/).map(Number);
    if (vb.length !== 4 || vb.some(v => Number.isNaN(v))) continue;
    const [vx, vy, vw, vh] = vb;
    let bbox;
    try { bbox = svg.getBBox(); } catch (error) { continue; }
    if (!bbox || !bbox.width) continue;
    const tol = 1;
    if (bbox.x < vx - tol || bbox.y < vy - tol
      || bbox.x + bbox.width > vx + vw + tol
      || bbox.y + bbox.height > vy + vh + tol) {
      issues.push({ title: svg.querySelector('title')?.textContent || '?',
        viewBox: vb,
        bbox: [Math.round(bbox.x * 10) / 10, Math.round(bbox.y * 10) / 10,
          Math.round(bbox.width * 10) / 10, Math.round(bbox.height * 10) / 10] });
    }
  }
  return { figures: document.querySelectorAll('.reference-figure svg[viewBox]').length, issues };
}"""

# Card 35 draws the braid and, below it, the figure-eight knot. The knot must
# not shrink to a small sketch beside the braid: on screen it is at least 0.8
# times as wide.
BRAID_KNOT_WIDTH = r"""() => {
  const groups = [...document.querySelectorAll('#card-35 .reference-figure svg g.ref-closed')];
  const widths = groups.map(group => Math.round(group.getBoundingClientRect().width * 10) / 10);
  return {groups: groups.length, braid: widths[0], knot: widths[1], wide: widths.length === 2 && widths[1] >= widths[0] * .8};
}"""

MEASURE = r"""() => {
  const issues = {overflow: [], targets: [], words: [], protectedWords: [], sentences: [], placeholders: [], languageLeaks: []};
  const visible = node => node.checkVisibility() && node.getBoundingClientRect().width > 0;
  if (document.documentElement.scrollWidth > innerWidth) issues.overflow.push({type:'document'});
  for (const node of document.querySelectorAll('button,summary,a,.sentence,.ph,h1,h2,h3,h4,p,label,legend')) {
    if (!visible(node)) continue;
    const rect = node.getBoundingClientRect();
    if (rect.left < -.5 || rect.right > innerWidth + .5) {
      issues.overflow.push({id:node.id,text:node.textContent,x:rect.x,right:rect.right});
    }
    if (node.matches('button,summary,a') && (rect.width < 43.9 || rect.height < 43.9)) {
      issues.targets.push({id:node.id,text:node.textContent,width:rect.width,height:rect.height});
    }
    if (node.matches('.ph')) {
      const range = document.createRange(); range.selectNodeContents(node);
      const rectangles = [...range.getClientRects()].filter(r => r.width > .1);
      if (rectangles.length && Math.max(...rectangles.map(r=>r.top))-Math.min(...rectangles.map(r=>r.top)) > 1) {
        issues.words.push(node.textContent);
      }
    }
    if (node.matches('.sentence,p') && /\{[^}]+\}/.test(node.textContent)) issues.placeholders.push(node.textContent);
  }
  // Each part of a photo credit stays on one line: a wrapped inline box has two rectangles.
  for (const part of document.querySelectorAll('.credit-part')) {
    if (visible(part) && part.getClientRects().length > 1) issues.words.push(part.textContent);
  }
  for (const sentence of document.querySelectorAll('.sentence')) {
    if (!visible(sentence)) continue;
    const next = sentence.nextElementSibling;
    if (next && next.matches('.sentence') && visible(next)) {
      const a = sentence.getBoundingClientRect(), b = next.getBoundingClientRect();
      if (b.top < a.bottom - 1) issues.sentences.push([sentence.textContent,next.textContent]);
    }
  }
  for (const node of document.querySelectorAll('button,summary,a,.sentence,p,h1,h2,h3,h4,label,legend')) {
    if (!visible(node)) continue;
    if (document.documentElement.lang==='en' && !node.closest('#language') && /[ぁ-んァ-ヶ一-龯]/.test(node.textContent)) {
      issues.languageLeaks.push({id:node.id,text:node.textContent});
    }
    const text=node.textContent,parts=[],walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
    let current,offset=0;
    while ((current=walker.nextNode())) { parts.push({node:current,offset}); offset+=current.length; }
    const topAt=index=>{
      const part=parts.find(p=>index>=p.offset && index<p.offset+p.node.length);
      const range=document.createRange();
      range.setStart(part.node,index-part.offset);range.setEnd(part.node,index-part.offset+1);
      return [...range.getClientRects()].filter(r=>r.width>.1).at(-1)?.top;
    };
    for (const word of [...KnotI18n.WHOLE_WORDS,'フリーハンド']) {
      for (let at=text.indexOf(word);at>=0;at=text.indexOf(word,at+word.length)) {
        const tops=Array.from(word,(_,i)=>topAt(at+i)).filter(top=>top!==undefined);
        if (tops.length && Math.max(...tops)-Math.min(...tops)>1) issues.protectedWords.push({word,text});
      }
    }
    for (const part of parts) {
      for (const match of part.node.textContent.matchAll(/[A-Za-z]+(?:['’][A-Za-z]+)*/g)) {
        const tops=Array.from(match[0],(_,i)=>topAt(part.offset+match.index+i)).filter(top=>top!==undefined);
        if (tops.length && Math.max(...tops)-Math.min(...tops)>1) {
          issues.protectedWords.push({word:match[0],text,language:'Latin'});
        }
      }
    }
  }
  return issues;
}"""


report_layouts = []


def source_hashes():
    paths=[ROOT/'index.html',ROOT/'app.js',ROOT/'style.css',ROOT/'theme-init.js',*sorted((ROOT/'js').glob('*.js'))]
    return {str(path.relative_to(ROOT)).replace('\\', '/'): hashlib.sha256(path.read_bytes()).hexdigest()
            for path in paths}


def counts(page):
    return page.locator('#freehand-stage').evaluate('(n)=>({points:+n.dataset.points,crossings:+n.dataset.crossings})')


def mouse_stroke(page, points):
    page.locator('#freehand-stage').scroll_into_view_if_needed()
    box = page.locator('#freehand-stage').bounding_box()
    def locate(point):
        return box['x'] + point[0] * box['width'] / 800, box['y'] + point[1] * box['height'] / 600
    page.mouse.move(*locate(points[0]))
    page.mouse.down()
    for point in points[1:]:
        page.mouse.move(*locate(point), steps=8)
    page.mouse.up()
    page.wait_for_timeout(30)


def wait_help_closed(page):
    for _ in range(50):
        if page.evaluate("!document.querySelector('#help-dialog').open && document.activeElement.id === 'help'"):
            return True
        page.wait_for_timeout(20)
    return False


def run(args):
    args.output.mkdir(parents=True, exist_ok=False)
    report = {'hashesBefore':source_hashes(), 'checks':[], 'layouts':report_layouts, 'engines':[], 'errors':[], 'external':[]}
    def check(name, actual, expected=True):
        report['checks'].append({'name':name,'pass':actual == expected,
                                 'actual':copy.deepcopy(actual),'expected':copy.deepcopy(expected)})
    def stable_click(page, selector, name):
        node = page.locator(selector)
        node.scroll_into_view_if_needed()
        before = page.evaluate('scrollY')
        node.click()
        page.wait_for_timeout(40)
        after = page.evaluate('scrollY')
        check(name + '/scroll', abs(after-before) <= 1)
        return after-before
    with sync_playwright() as p:
        for engine in args.browsers.split(','):
            browser = None
            try:
                browser = getattr(p, engine).launch(channel='chrome') if engine == 'chromium' else getattr(p, engine).launch()
                probe = browser.new_page()
                probe.close()
            except Exception as error:
                report['engines'].append({'name':engine,'unavailable':str(error)})
                if browser: browser.close()
                continue
            report['engines'].append({'name':engine,'version':browser.version})
            for width in [int(value) for value in args.widths.split(',')]:
                height = 568 if width < 360 else 844 if width < 900 else 1000
                for lang in ['ja','en']:
                    for theme in ['light','dark']:
                        key = f'{engine}/{width}/{lang}/{theme}'
                        page = browser.new_page(viewport={'width':width,'height':height},locale=lang,color_scheme=theme,
                                                reduced_motion='reduce')
                        errors, external = [], []
                        page.on('pageerror', lambda error: errors.append({'type':'pageerror','text':str(error)}))
                        page.on('console', lambda msg: errors.append({'type':msg.type,'text':msg.text})
                                if msg.type in ['error','warning'] else None)
                        page.route('**/*', lambda route: (external.append(route.request.url),route.abort())
                                   if route.request.url.startswith(('http:','https:')) else route.continue_())
                        page.goto((ROOT / 'index.html').as_uri() + '?lang=' + lang)
                        page.wait_for_timeout(100)
                        check(key + '/language',page.locator('html').get_attribute('lang'),lang)
                        check(key + '/theme',page.locator('html').get_attribute('data-theme'),theme)
                        check(key + '/namespaces',page.evaluate("Object.keys(window).filter(k=>/^(Knot|Freehand)[A-Z]/.test(k)).sort()"),NAMES)
                        check(key + '/helpers stay private',page.evaluate("['setupPanels','words','el','button'].every(k=>!Object.hasOwn(window,k))"))
                        for tab in ['steps','compare','freehand','reference']:
                            stable_click(page,'#'+tab,key+'/'+tab)
                            if tab == 'reference': stable_click(page,'#ref-open-all',key+'/reference-all')
                            issues = page.evaluate(MEASURE)
                            report['layouts'].append({'case':key+'/'+tab,'issues':issues})
                            check(key+'/'+tab+'/layout',all(not value for value in issues.values()))
                            if tab == 'reference':
                                tables = page.evaluate(TABLE_FIT)
                                report['layouts'].append({'case':key+'/table-fit','issues':tables})
                                check(key+'/table-fit/tables',tables['tables']>=1)
                                check(key+'/table-fit/issues',tables['issues'],[])
                            if tab == 'reference' and width in (320, 390, 1280):
                                sizes = page.evaluate(BRAID_KNOT_WIDTH)
                                report['layouts'].append({'case':key+'/braid-knot-width','issues':sizes})
                                check(key+'/braid-knot-width',{'groups':sizes['groups'],'wide':sizes['wide']},
                                      {'groups':2,'wide':True})
                            if tab == 'reference' and width in (390, 1280):
                                # Card 1 is already open via ref-open-all; measure its term tiles.
                                term = page.evaluate(TERM_CHECK)
                                report['layouts'].append({'case':key+'/term-tiles','issues':term})
                                check(key+'/term/rows',term['rows'],8)
                                check(key+'/term/issues',term['issues'],[])
                                clear = page.evaluate(ROPE_CLEAR)
                                report['layouts'].append({'case':key+'/rope-clear','issues':clear})
                                # 23 drawn figures (card 38 has two) and the 8 term tiles of card 1. Cards 2, 3, 18
                                # and 19 show photos and cards 4 and 10 are text only, so their
                                # drawings are no longer counted.
                                check(key+'/rope-clear/figures',clear['figures'],36)
                                check(key+'/rope-clear/issues',clear['issues'],[])
                                # Every photo loads from the local folder and carries its credit line.
                                page.evaluate("document.querySelectorAll('#panel-reference img').forEach(i => i.loading = 'eager')")
                                # Poll from here: wait_for_function would evaluate a string, which the page's CSP forbids.
                                for _ in range(200):
                                    if page.evaluate("[...document.querySelectorAll('#panel-reference img')].every(i => i.complete)"):
                                        break
                                    page.wait_for_timeout(50)
                                photos = page.evaluate("""[...document.querySelectorAll('#panel-reference .reference-photo img')]
                                  .map(i => ({src: i.getAttribute('src'), loaded: i.naturalWidth > 0, alt: !!i.alt,
                                    credit: !!i.closest('figure').querySelector('.reference-photo-credit a[href*="wikimedia.org"]')}))""")
                                check(key+'/photos/count',len(photos),13)
                                check(key+'/photos/loaded',[p for p in photos if not (p['loaded'] and p['alt'] and p['credit'])],[])
                                # The pass under the crossing in the steps is the earlier one; the
                                # reversed twist puts the later one under. The drawing must agree.
                                check(key+'/twist-match',page.evaluate(TWIST_MATCH),
                                      {'standard':{'dataUnder':'earlier','drawnUnder':'earlier'},
                                       'reversed-loop':{'dataUnder':'later','drawnUnder':'later'}})
                                figures = page.evaluate(FIGURE_FIT)
                                report['layouts'].append({'case':key+'/figure-fit','issues':figures})
                                check(key+'/figure-fit/issues',figures['issues'],[])
                        if width in (390, 1280):
                            page.locator('#steps').click()
                            if page.locator('#step-first').is_enabled(): page.locator('#step-first').click()
                            for step in range(12):
                                check(key+f'/steps-clear/{step}',page.evaluate(STEPS_CLEAR,'#panel-steps'),[])
                                if page.locator('#step-next').is_disabled(): break
                                page.locator('#step-next').click()
                                page.wait_for_timeout(60)
                            page.locator('#compare').click()
                            page.wait_for_timeout(100)
                            check(key+'/compare-clear',page.evaluate(STEPS_CLEAR,'#panel-compare'),[])
                            # The other form shows the order its crossings form in when tied, read from the data.
                            check(key+'/compare-order',page.evaluate("""() => {
                              const node = document.querySelector('#panel-compare .compare-order:not([hidden])');
                              return node && [node.dataset.order, node.getBoundingClientRect().height > 0];
                            }"""),['1,7,6,5,4,3,2',True])
                            page.locator('#reference').click()
                        if width in (320, 390, 1280):
                            check_reef(page,key,check)
                            page.locator('#reference').click()
                            check_handcuff(page,key,check)
                            page.locator('#reference').click()
                            check_viewer_arrow(page,key,check)
                            page.locator('#reference').click()
                        if width in (320, 390, 600, 900, 1280):
                            check_numbers_turned(page,key,check)
                            check_labels_turned(page,key,check)
                            page.locator('#reference').click()
                        if width in (320, 390, 900, 1280):
                            check_freehand(page,key,check,stable_click)
                        if width in (900, 1280):
                            check_pick_heights(page,key,check)
                            page.locator('#reference').click()
                        stable_click(page,'#help',key+'/help')
                        # The top of the help names what sets the tool apart, before the contents.
                        check(key+'/help/unique',page.evaluate("""() => {
                          const top = document.querySelector('#help-dialog .help-top');
                          return [top.querySelectorAll('.help-unique li').length,
                            !!(top.compareDocumentPosition(document.querySelector('#help-dialog .help-toc')) & 4)];
                        }"""),[4,True])
                        issues = page.evaluate(MEASURE)
                        report['layouts'].append({'case':key+'/help','issues':issues})
                        check(key+'/help/layout',all(not value for value in issues.values()))
                        page.keyboard.press('Escape')
                        check(key+'/help/escape focus',wait_help_closed(page))
                        page.locator('#help').click()
                        page.locator('#help-close').click()
                        check(key+'/help/close focus',wait_help_closed(page))
                        for action in ['language','theme']:
                            control=page.locator('#'+action).element_handle()
                            for repeat in range(2):
                                stable_click(page,'#'+action,key+'/'+action+str(repeat))
                                check(key+'/'+action+str(repeat)+'/control retained',control.evaluate('(node)=>node.isConnected'))
                            check(key+'/'+action+'/card state retained',page.locator('.study-card[open]').count(),27)
                        check(key+'/console',errors,[])
                        check(key+'/external requests',external,[])
                        report['errors'].extend({'case':key,**error} for error in errors)
                        report['external'].extend({'case':key,'url':url} for url in external)
                        if width == 320 and lang == 'ja' and theme == 'light':
                            exercise(page,key,check,stable_click)
                            check(key+'/interaction console',errors,[])
                            before_shots = len(errors)
                            page.locator('#freehand').click()
                            page.screenshot(path=str(args.output / f'{engine}-320-freehand.png'),full_page=True,caret='initial')
                            page.locator('#reference').click()
                            page.locator('#ref-close-all').click()
                            page.locator('#genre-a > summary').click()
                            page.locator('#card-1 > summary').click()
                            page.screenshot(path=str(args.output / f'{engine}-320-reference.png'),full_page=True,caret='initial')
                            report.setdefault('screenshotMessages',[]).append({'case':key,'messages':errors[before_shots:]})
                        elif width == 390 and lang == 'en' and theme == 'dark':
                            before_shots=len(errors)
                            page.locator('#ref-close-all').click()
                            page.locator('#genre-a > summary').click()
                            page.locator('#card-1 > summary').click()
                            page.locator('#card-1 > summary').scroll_into_view_if_needed()
                            page.screenshot(path=str(args.output/f'{engine}-390-en-dark-card.png'),caret='initial')
                            page.locator('#help').click()
                            page.screenshot(path=str(args.output/f'{engine}-390-en-dark-help.png'),caret='initial')
                            report.setdefault('screenshotMessages',[]).append({'case':key,'messages':errors[before_shots:]})
                        page.close()
            check_motion(browser,engine,check)
            check_freehand_resize(browser,engine,check)
            browser.close()
    report['hashesAfter'] = source_hashes()
    report['sourceChangedDuringRun'] = report['hashesBefore'] != report['hashesAfter']
    report['passed'] = sum(item['pass'] for item in report['checks'])
    report['total'] = len(report['checks'])
    (args.output / 'results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    print(json.dumps({'passed':report['passed'],'total':report['total'],'sourceChanged':report['sourceChangedDuringRun'],
                      'unavailable':[item for item in report['engines'] if 'unavailable' in item],
                      'failures':[item for item in report['checks'] if not item['pass']]},ensure_ascii=False))
    return int(report['passed'] != report['total'])


# On wide screens the compare figures span two rows beside "Pick a crossing"
# and the view controls. Rotating changes how many lines the controls' text
# takes; the number buttons must keep their height all the same.
PICK_HEIGHTS = r"""() => [...document.querySelectorAll('#panel-compare .pick-row button')]
  .map(node => Math.round(node.getBoundingClientRect().height * 10) / 10)"""


# With "Crossing numbers" on, a turned or tilted figure still shows all seven
# number circles, whatever the width: each is displayed, visible, of non-zero
# size, inside the figure, and its number is readable (10 px or more).
NUMBERS_SHOWN = r"""(scope) => [...document.querySelectorAll(scope + ' .knot-stage')]
  .filter(stage => stage.checkVisibility() && stage.getBoundingClientRect().width > 0)
  .map(stage => {
    const box = stage.getBoundingClientRect();
    const shown = [...stage.querySelectorAll('.crossing-number')].filter(group => {
      const disc = group.querySelector('.number-circle'), text = group.querySelector('.number-text');
      const r = disc.getBoundingClientRect(), t = text.getBoundingClientRect();
      const style = getComputedStyle(group);
      return group.checkVisibility({visibilityProperty: true, opacityProperty: true}) && style.display !== 'none'
        && style.visibility !== 'hidden' && r.width > 0 && r.height > 0 && t.width > 0
        && r.left >= box.left - 1 && r.right <= box.right + 1 && r.top >= box.top - 1 && r.bottom <= box.bottom + 1
        && parseFloat(text.getAttribute('font-size') || getComputedStyle(text).fontSize) * stage.querySelector('svg').getScreenCTM().a >= 9.99;
    });
    return {numbers: stage.dataset.numbers, crossings: +stage.dataset.crossings, shown: shown.map(g => g.textContent).sort()};
  })"""


def check_numbers_turned(page,key,check):
    for tab in ['compare','steps']:
        page.locator('#'+tab).click()
        page.wait_for_timeout(100)
        panel = f'#panel-{tab} '
        # The tightened last step shows no numbers by design (the toggle is
        # disabled there), and an earlier check may have left the steps there.
        for _ in range(6):
            if tab != 'steps' or page.locator('#panel-steps .knot-stage').first.get_attribute('data-numbers') == 'on': break
            page.locator('#step-previous').click()
            page.wait_for_timeout(60)
        page.locator(panel + '[data-preset="front"]').click()
        page.wait_for_timeout(400)
        for moves in [['turnLeft'],['turnRight','turnRight'],['turnLeft','tiltUp'],['tiltDown','tiltDown']]:
            for name in moves:
                page.locator(panel + f'[data-turn="{name}"]').click()
                page.wait_for_timeout(60)
            stages = page.evaluate(NUMBERS_SHOWN,'#panel-'+tab)
            # The compare figures and the steps figure at its first view both have seven crossings.
            expected = [{'numbers':'on','crossings':7,'shown':[str(n) for n in range(1,8)]} for _ in stages]
            check(key+f'/numbers-turned/{tab}/'+'-'.join(moves),{'count':len(stages)>0,'stages':stages},
                  {'count':True,'stages':expected})
        page.locator(panel + '[data-preset="front"]').click()
        page.wait_for_timeout(400)


# A turned figure is drawn by WebGL, so STEPS_CLEAR (which reads the SVG rope)
# does not see it. Here the labels, their lines and the number circles are
# read from the page, then hidden while the stage is shot, and the shot shows
# the rope (outline and the tip arrow included) as every pixel unlike the
# background. The same rule as STEPS_CLEAR holds: a label keeps 8 px from the
# rope, its line 2 px except for its last 6 px, and neither touches a number
# circle (2 px). Measured in CSS pixels.
TURNED_GEOMETRY = r"""(scope) => [...document.querySelectorAll(scope + ' .knot-stage')]
  .filter(stage => stage.checkVisibility() && stage.getBoundingClientRect().width > 0)
  .map(stage => {
    const box = stage.getBoundingClientRect(), svg = stage.querySelector('svg');
    const shown = node => node.checkVisibility() && !node.closest('[display="none"]');
    const local = rect => ({l: rect.left - box.left, t: rect.top - box.top, r: rect.right - box.left, b: rect.bottom - box.top});
    const labels = [...stage.querySelectorAll('.figure-label')].filter(text => shown(text) && text.textContent.trim())
      .map(text => ({key: text.getAttribute('data-label-key') || '', text: text.textContent, rect: local(text.getBoundingClientRect())}));
    const lines = [...stage.querySelectorAll('.label-line[data-label-key]')].filter(line => shown(line) && line.getAttribute('d'))
      .map(line => {
        const m = line.getScreenCTM(), total = line.getTotalLength(), unit = m.a || 1, points = [];
        const count = Math.max(2, Math.ceil(total * unit));
        for (let i = 0; i <= count; i++) {
          const p = line.getPointAtLength(total * i / count).matrixTransform(m);
          points.push([p.x - box.left, p.y - box.top]);
        }
        return {key: line.getAttribute('data-label-key'), points};
      });
    const circles = [...stage.querySelectorAll('.crossing-number')].filter(shown).map(group => {
      const r = group.querySelector('.number-circle').getBoundingClientRect();
      return {x: (r.left + r.right) / 2 - box.left, y: (r.top + r.bottom) / 2 - box.top, r: r.width / 2 + 1};
    });
    return {turned: !stage.querySelector('canvas').hidden, labels, lines, circles};
  })"""

TURNED_INK = r"""async ({png, stage}) => {
  const bytes = Uint8Array.from(atob(png), c => c.charCodeAt(0));
  const bitmap = await createImageBitmap(new Blob([bytes], {type: 'image/png'}));
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height), context = canvas.getContext('2d');
  context.drawImage(bitmap, 0, 0);
  const {data, width, height} = context.getImageData(0, 0, bitmap.width, bitmap.height);
  // The background is the commonest color; ink is anything clearly unlike it.
  const counts = new Map();
  for (let i = 0; i < data.length; i += 4) {
    const k = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2];
    counts.set(k, (counts.get(k) || 0) + 1);
  }
  const bg = [...counts].sort((a, b) => b[1] - a[1])[0][0], br = bg >> 16, bgg = (bg >> 8) & 255, bb = bg & 255;
  const ink = (x, y) => {
    const i = (y * width + x) * 4;
    return Math.abs(data[i] - br) + Math.abs(data[i + 1] - bgg) + Math.abs(data[i + 2] - bb) > 48;
  };
  // Distance from a box to the nearest ink pixel, looked for up to `reach` away.
  const near = (rect, reach) => {
    let best = Infinity;
    for (let y = Math.max(1, Math.floor(rect.t - reach)); y <= Math.min(height - 2, Math.ceil(rect.b + reach)); y++) {
      for (let x = Math.max(1, Math.floor(rect.l - reach)); x <= Math.min(width - 2, Math.ceil(rect.r + reach)); x++) {
        if (!ink(x, y)) continue;
        const dx = Math.max(rect.l - (x + 1), 0, x - rect.r), dy = Math.max(rect.t - (y + 1), 0, y - rect.b);
        best = Math.min(best, Math.hypot(dx, dy));
      }
    }
    return best;
  };
  const toCircle = (rect, c) => Math.hypot(Math.max(rect.l - c.x, 0, c.x - rect.r), Math.max(rect.t - c.y, 0, c.y - rect.b)) - c.r;
  const round = value => Math.round(value * 10) / 10;
  const out = [];
  for (const label of stage.labels) {
    const rope = near(label.rect, 8);
    if (rope < 8) out.push({type: 'label-near-rope', key: label.key, text: label.text, gap: round(rope)});
    for (const c of stage.circles) {
      const gap = toCircle(label.rect, c);
      if (gap < 2) out.push({type: 'label-touches-number', key: label.key, text: label.text, gap: round(gap)});
    }
  }
  for (const line of stage.lines) {
    const end = line.points.at(-1);
    let rope = Infinity, circle = Infinity;
    for (const [x, y] of line.points) {
      if (Math.hypot(x - end[0], y - end[1]) <= 6) continue;
      rope = Math.min(rope, near({l: x, t: y, r: x, b: y}, 2));
      for (const c of stage.circles) circle = Math.min(circle, Math.hypot(x - c.x, y - c.y) - c.r);
    }
    if (rope < 2) out.push({type: 'line-near-rope', key: line.key, gap: round(rope)});
    if (circle < 2) out.push({type: 'line-touches-number', key: line.key, gap: round(circle)});
  }
  return out;
}"""


def turned_clear(page,scope,reader):
    stages = page.evaluate(TURNED_GEOMETRY,scope)
    issues = []
    nodes = page.locator(scope + ' .knot-stage')
    visible = [index for index in range(nodes.count()) if nodes.nth(index).is_visible()]
    hide = """({scope, on}) => document.querySelectorAll(scope + ' .figure-annotations, ' + scope + ' .stage-guidance')
      .forEach(node => { node.style.visibility = on ? 'hidden' : ''; })"""
    page.evaluate(hide,{'scope':scope,'on':True})
    try:
        for stage,index in zip(stages,visible):
            if not stage['turned']: continue
            png = nodes.nth(index).screenshot(scale='css',animations='disabled',caret='hide')
            issues += reader.evaluate(TURNED_INK,{'png':base64.b64encode(png).decode('ascii'),'stage':stage})
    finally:
        page.evaluate(hide,{'scope':scope,'on':False})
    return {'turned':sum(1 for stage in stages if stage['turned']),'issues':issues}


def check_labels_turned(page,key,check):
    # The pixels are read on a blank page of its own, away from the app's CSP.
    reader = page.context.browser.new_page()
    try:
        for tab in ['compare','steps']:
            page.locator('#'+tab).click()
            page.wait_for_timeout(100)
            panel = f'#panel-{tab} '
            page.locator(panel + '[data-preset="front"]').click()
            page.wait_for_timeout(400)
            for moves in [['turnLeft'],['turnRight','turnRight'],['turnLeft','tiltUp'],['tiltDown','tiltDown']]:
                for name in moves:
                    page.locator(panel + f'[data-turn="{name}"]').click()
                    page.wait_for_timeout(60)
                result = turned_clear(page,'#panel-'+tab,reader)
                check(key+f'/labels-turned/{tab}/'+'-'.join(moves),{'turned':result['turned']>0,'issues':result['issues']},
                      {'turned':True,'issues':[]})
            page.locator(panel + '[data-preset="front"]').click()
            page.wait_for_timeout(400)
    finally:
        reader.close()


# The knot row under the tabs switches the Steps and Compare tabs to the
# square knot and back. The square knot has six crossings, made 0, 3, 6, 6
# over its four steps; its granny knot differs at crossings 4 to 6 and its
# thief knot at none. Labels keep clear of the ropes, front and turned.
def check_reef(page,key,check):
    reader = page.context.browser.new_page()
    try:
        page.locator('#freehand').click()
        check(key+'/reef/row hidden on freehand',page.locator('#knot-choice').is_visible(),False)
        page.locator('#steps').click()
        page.wait_for_timeout(60)
        check(key+'/reef/row',[page.locator('#knot-choice').is_visible(),page.locator('#knot-choice button').count(),
              page.locator('#knot-choice [data-knot="bowline"]').get_attribute('aria-pressed')],[True,3,'true'])
        page.locator('#knot-choice [data-knot="reef"]').click()
        page.wait_for_timeout(120)
        check(key+'/reef/address',page.evaluate("new URLSearchParams(location.search).get('knot')"),'reef')
        check(key+'/reef/pressed',page.locator('#knot-choice [data-knot="reef"]').get_attribute('aria-pressed'),'true')
        stage = page.locator('#panel-steps .knot-stage').first
        check(key+'/reef/open form',[stage.get_attribute('data-knot'),stage.get_attribute('data-crossings'),
              page.locator('#panel-steps .sequence-tile:visible').count()],['reef','6',12])
        page.locator('#step-first').click()
        page.wait_for_timeout(60)
        counts = []
        for step in range(6):
            counts.append(int(stage.get_attribute('data-crossings')))
            check(key+f'/reef/steps-clear/{step}',page.evaluate(STEPS_CLEAR,'#panel-steps'),[])
            issues = page.evaluate(MEASURE)
            report_layouts.append({'case':key+f'/reef/steps/{step}','issues':issues})
            check(key+f'/reef/steps/{step}/layout',all(not value for value in issues.values()))
            if page.locator('#step-next').get_attribute('aria-disabled') == 'true': break
            page.locator('#step-next').click()
            page.wait_for_timeout(60)
        check(key+'/reef/step counts',counts,[0,3,6,6])
        page.locator('#step-previous').click()
        page.wait_for_timeout(60)
        page.locator('#compare').click()
        page.wait_for_timeout(100)
        check(key+'/reef/compare picks',page.locator('#panel-compare .pick-row button').count(),6)
        for shape, differs in [('granny','1'),('thief','0')]:
            page.locator(f'#panel-compare [data-variant="{shape}"]').click()
            page.wait_for_timeout(120)
            other = page.locator('#panel-compare .compare-figure').nth(1)
            check(key+f'/reef/{shape}',[other.get_attribute('data-shape'),other.get_attribute('data-differs'),
                  page.locator('#panel-compare .compare-order').nth(1).is_hidden()],[shape,differs,True])
            check(key+f'/reef/{shape}/compare-clear',page.evaluate(STEPS_CLEAR,'#panel-compare'),[])
            # Beside the thief knot only: its legend and the related tool, opened in a new tab.
            related = page.evaluate("""() => {
              const box = document.querySelector('#panel-compare .compare-related');
              const links = [...box.querySelectorAll('a')].map(a => [a.getAttribute('href'), a.target, a.rel, a.textContent.replace(/\\u00a0/g, ' ')]);
              const about = document.querySelector('#panel-compare .compare-about').textContent;
              return {shown: box.checkVisibility(), links, legend: /#1207/.test(about), abok1405: /#1405/.test(about)};
            }""")
            lang = page.evaluate('document.documentElement.lang')
            seal = ['https://ipusiron.github.io/seal-tamper-lab/','_blank','noopener noreferrer',
                    'Day061 Seal Tamper Lab（封印シールによる開封の検知を学ぶツール）' if lang == 'ja'
                    else 'Day061 Seal Tamper Lab (a tool for learning how tamper-evident seals reveal opening)']
            check(key+f'/reef/{shape}/related',related,
                  {'shown':True,'links':[seal],'legend':True,'abok1405':False} if shape == 'thief'
                  else {'shown':False,'links':[],'legend':False,'abok1405':True})
            issues = page.evaluate(MEASURE)
            report_layouts.append({'case':key+f'/reef/{shape}','issues':issues})
            check(key+f'/reef/{shape}/layout',all(not value for value in issues.values()))
            panel = '#panel-compare '
            for name in ['turnLeft','tiltUp']:
                page.locator(panel + f'[data-turn="{name}"]').click()
                page.wait_for_timeout(60)
            stages = page.evaluate(NUMBERS_SHOWN,'#panel-compare')
            check(key+f'/reef/{shape}/numbers-turned',stages,
                  [{'numbers':'on','crossings':6,'shown':[str(n) for n in range(1,7)]} for _ in stages])
            result = turned_clear(page,'#panel-compare',reader)
            check(key+f'/reef/{shape}/labels-turned',{'turned':result['turned']>0,'issues':result['issues']},
                  {'turned':True,'issues':[]})
            page.locator(panel + '[data-preset="front"]').click()
            page.wait_for_timeout(400)
        page.locator('#steps').click()
        page.wait_for_timeout(60)
        for name in ['turnLeft','tiltDown']:
            page.locator(f'#panel-steps [data-turn="{name}"]').click()
            page.wait_for_timeout(60)
        result = turned_clear(page,'#panel-steps',reader)
        check(key+'/reef/steps/labels-turned',{'turned':result['turned']>0,'issues':result['issues']},
              {'turned':True,'issues':[]})
        page.locator('#panel-steps [data-preset="front"]').click()
        page.wait_for_timeout(400)
        page.locator('#knot-choice [data-knot="bowline"]').click()
        page.wait_for_timeout(120)
        check(key+'/reef/back to bowline',[page.evaluate("new URLSearchParams(location.search).has('knot')"),
              stage.get_attribute('data-knot'),stage.get_attribute('data-crossings'),stage.get_attribute('data-sequence')],
              [False,'bowline','7','OUUOOUUOUOUOOU'])
    finally:
        reader.close()


# The handcuff knot, tied on two posts: a caution always above its steps,
# crossings made 0, 1, 2, 4, 8, 8, 8 over its six steps, the posts shown from
# step 5, and no forms to compare. Choosing another knot puts the earlier
# post setting back.
def check_handcuff(page,key,check):
    reader = page.context.browser.new_page()
    try:
        page.locator('#steps').click()
        page.wait_for_timeout(60)
        post = page.locator('#panel-steps [data-switch="post"]')
        before = post.get_attribute('aria-checked')
        page.locator('#knot-choice [data-knot="handcuff"]').click()
        page.wait_for_timeout(120)
        check(key+'/handcuff/address',page.evaluate("new URLSearchParams(location.search).get('knot')"),'handcuff')
        check(key+'/handcuff/pressed',page.locator('#knot-choice [data-knot="handcuff"]').get_attribute('aria-pressed'),'true')
        check(key+'/handcuff/post on',post.get_attribute('aria-checked'),'true')
        stage = page.locator('#panel-steps .knot-stage').first
        check(key+'/handcuff/open form',[stage.get_attribute('data-knot'),stage.get_attribute('data-crossings'),
              stage.get_attribute('data-sequence'),page.locator('#panel-steps .sequence-tile:visible').count()],
              ['handcuff','8','OUOOUOOUOUUOUUOU',16])
        caution = """() => { const box = document.getElementById('knot-caution'), tools = document.querySelector('.step-tools');
          const a = box.getBoundingClientRect(), b = tools.getBoundingClientRect();
          return [!box.hidden && a.height > 0, [box.querySelectorAll(':scope > div > p').length, !box.querySelector('.knot-caution-note').hidden], a.bottom <= b.top + 0.5]; }"""
        page.locator('#step-first').click()
        page.wait_for_timeout(60)
        counts, posts = [], []
        for step in range(8):
            counts.append(int(stage.get_attribute('data-crossings')))
            posts.append(page.locator('#panel-steps .flat-post:visible').count())
            check(key+f'/handcuff/caution/{step}',page.evaluate(caution),[True,[4,True],True])
            check(key+f'/handcuff/steps-clear/{step}',page.evaluate(STEPS_CLEAR,'#panel-steps'),[])
            issues = page.evaluate(MEASURE)
            report_layouts.append({'case':key+f'/handcuff/steps/{step}','issues':issues})
            check(key+f'/handcuff/steps/{step}/layout',all(not value for value in issues.values()))
            if page.locator('#step-next').get_attribute('aria-disabled') == 'true': break
            page.locator('#step-next').click()
            page.wait_for_timeout(60)
        check(key+'/handcuff/step counts',counts,[0,1,2,4,8,8,8])
        check(key+'/handcuff/posts by step',posts,[0,0,0,0,0,2,2])
        page.locator('#step-previous').click()
        page.wait_for_timeout(60)
        # A tile picks its crossing, and the side view turns to it.
        page.locator('#panel-steps .sequence-tile[data-crossing="3"]').first.click()
        page.wait_for_timeout(60)
        check(key+'/handcuff/picked',stage.get_attribute('data-picked'),'3')
        page.locator('#panel-steps [data-action="side"]').click()
        page.wait_for_timeout(700)
        check(key+'/handcuff/side view',[stage.get_attribute('data-turn'),stage.get_attribute('data-spread')],['90','on'])
        check(key+'/handcuff/side-clear',page.evaluate(STEPS_CLEAR,'#panel-steps'),[])
        page.locator('#panel-steps [data-action="clear"]').click()
        page.locator('#panel-steps [data-preset="front"]').click()
        page.wait_for_timeout(500)
        for name in ['turnLeft','tiltDown']:
            page.locator(f'#panel-steps [data-turn="{name}"]').click()
            page.wait_for_timeout(60)
        stages = page.evaluate(NUMBERS_SHOWN,'#panel-steps')
        check(key+'/handcuff/numbers-turned',stages,
              [{'numbers':'on','crossings':8,'shown':[str(n) for n in range(1,9)]} for _ in stages])
        result = turned_clear(page,'#panel-steps',reader)
        check(key+'/handcuff/labels-turned',{'turned':result['turned']>0,'issues':result['issues']},
              {'turned':True,'issues':[]})
        page.locator('#panel-steps [data-preset="front"]').click()
        page.wait_for_timeout(400)
        # Compare has nothing for this knot: only its note shows, and the knot cannot be chosen there.
        page.locator('#compare').click()
        page.wait_for_timeout(100)
        check(key+'/handcuff/compare',[page.locator('#compare-empty').is_visible(),
              page.locator('#panel-compare .compare-figures').is_visible(),
              page.locator('#knot-choice [data-knot="handcuff"]').get_attribute('aria-disabled')],[True,False,'true'])
        check(key+'/handcuff/compare-clear',page.evaluate(STEPS_CLEAR,'#panel-compare'),[])
        page.locator('#steps').click()
        page.wait_for_timeout(60)
        check(key+'/handcuff/steps again',[stage.get_attribute('data-knot'),
              page.locator('#knot-choice [data-knot="handcuff"]').get_attribute('aria-disabled')],['handcuff','false'])
        page.locator('#knot-choice [data-knot="bowline"]').click()
        page.wait_for_timeout(120)
        check(key+'/handcuff/back to bowline',[page.evaluate("new URLSearchParams(location.search).has('knot')"),
              stage.get_attribute('data-knot'),post.get_attribute('aria-checked'),page.locator('#knot-caution').is_visible()],
              [False,'bowline',before,False])
    finally:
        reader.close()


# Seen from the right, the arrow at the bottom points to where a viewer at the
# front stands. Its words never lie on the arrow's line or head, for any knot.
VIEWER_CLEAR = r"""() => {
  const stage = document.querySelector('#panel-steps .knot-stage');
  const shown = node => node && node.getAttribute('display') !== 'none' && node.getBoundingClientRect().width > 0;
  // The stage holds more than one drawing; take the marks that are displayed.
  const pick = selector => [...stage.querySelectorAll(selector)].find(shown);
  const line = pick('.viewer-line'), head = pick('.view-arrow'), text = pick('text[data-label-key="labelFrontViewer"]');
  if (!shown(line) || !shown(head) || !shown(text)) return 'not shown';
  const t = text.getBoundingClientRect();
  return [line, head].filter(node => { const r = node.getBoundingClientRect();
    return r.right > t.left && r.left < t.right && r.bottom > t.top - .5 && r.top < t.bottom + .5; })
    .map(node => node.getAttribute('class'));
}"""


def check_viewer_arrow(page,key,check):
    page.locator('#steps').click()
    page.wait_for_timeout(60)
    for knot in ['bowline','reef','handcuff']:
        page.locator(f'#knot-choice [data-knot="{knot}"]').click()
        page.wait_for_timeout(120)
        page.locator('#panel-steps [data-preset="right"]').click()
        page.wait_for_timeout(500)
        check(key+f'/viewer-arrow/{knot}',page.evaluate(VIEWER_CLEAR),[])
        # From above, a turned figure names the ends as the front figure does.
        page.locator('#panel-steps [data-preset="above"]').click()
        page.wait_for_timeout(500)
        names = page.evaluate("""() => [...document.querySelectorAll('#panel-steps .knot-stage [data-label-key="labelTip"]')]
          .filter(node => node.checkVisibility() && node.getBoundingClientRect().width > 0).map(node => node.textContent)""")
        check(key+f'/above-names/{knot}',[name for name in names if name in ('先端','Tip')],[])
        page.locator('#panel-steps [data-preset="front"]').click()
        page.wait_for_timeout(400)
        # The side chosen before the last step stays chosen there.
        for _ in range(8):
            if page.locator('#step-next').get_attribute('aria-disabled') == 'true': break
            page.locator('#step-next').click()
            page.wait_for_timeout(80)
        stage = page.locator('#panel-steps .knot-stage').first
        check(key+f'/last-step-view/{knot}',[stage.get_attribute('data-view'),
              page.locator('#panel-steps .view-badge').text_content()],
              ['front','いま：正面' if page.evaluate('document.documentElement.lang') == 'ja' else 'Now: Front'])
        page.locator('#step-first').click()
        page.wait_for_timeout(120)
    page.locator('#knot-choice [data-knot="bowline"]').click()
    page.wait_for_timeout(120)


def check_pick_heights(page,key,check):
    page.locator('#compare').click()
    page.wait_for_timeout(100)
    panel = '#panel-compare '
    page.locator(panel + '[data-preset="front"]').click()
    page.wait_for_timeout(400)
    start = page.evaluate(PICK_HEIGHTS)
    check(key+'/pick-heights/count',len(start),7)
    check(key+'/pick-heights/even',max(start)-min(start) <= 1)
    seen = []
    def record(name):
        page.wait_for_timeout(60)
        now = page.evaluate(PICK_HEIGHTS)
        seen.append({'after':name,'heights':now})
        return now
    for name in ['turnLeft','turnLeft','tiltUp','turnRight','tiltDown','tiltDown','turnRight','turnRight']:
        page.locator(panel + f'[data-turn="{name}"]').click()
        record(name)
    stage = page.locator('#panel-compare .compare-figure .knot-stage').first
    stage.scroll_into_view_if_needed()
    box = stage.bounding_box()
    for dx, dy in [(120,0),(-200,0),(0,60),(60,-90),(-40,40)]:
        cx, cy = box['x']+box['width']/2, box['y']+box['height']/2
        page.mouse.move(cx,cy)
        page.mouse.down()
        page.mouse.move(cx+dx,cy+dy,steps=10)
        record(f'drag {dx},{dy} (held)')
        page.mouse.up()
        record(f'drag {dx},{dy}')
    for view in ['back','right','above','front']:
        page.locator(panel + f'[data-preset="{view}"]').click()
        page.wait_for_timeout(400)
        record('view '+view)
    moved = [item for item in seen if any(abs(a-b) > 1 for a, b in zip(item['heights'],start))]
    check(key+'/pick-heights/steady',{'start':start,'moved':moved},{'start':start,'moved':[]})
    # The steps tab has the same kind of grid, with the controls on the
    # figure's side; the step text, tiles and safety note must not stretch.
    page.locator('#steps').click()
    page.wait_for_timeout(100)
    sizes = """() => [...document.querySelectorAll('.step-layout > :not(.figure-column), .sequence-tile')]
      .map(node => Math.round(node.getBoundingClientRect().height * 10) / 10)"""
    steps_start = page.evaluate(sizes)
    steps_moved = []
    for name in ['turnLeft','tiltUp','turnRight','tiltDown','turnRight']:
        page.locator('#panel-steps ' + f'[data-turn="{name}"]').click()
        page.wait_for_timeout(60)
        now = page.evaluate(sizes)
        if any(abs(a-b) > 1 for a, b in zip(now,steps_start)): steps_moved.append({'after':name,'heights':now})
    for view in ['back','right','above','front']:
        page.locator('#panel-steps ' + f'[data-preset="{view}"]').click()
        page.wait_for_timeout(400)
        now = page.evaluate(sizes)
        if any(abs(a-b) > 1 for a, b in zip(now,steps_start)): steps_moved.append({'after':'view '+view,'heights':now})
    check(key+'/steps-heights/steady',steps_moved,[])


# The freehand drawing: the "End" label keeps clear of the rope (its box does
# not come within half the rope's width of the center line), and the marks of
# the move shown (rings and stretches) stay inside the frame.
FREEHAND_CLEAR = r"""() => {
  const stage = document.querySelector('#freehand-stage'), out = [];
  const rope = stage.querySelector('.freehand-rope'), label = stage.querySelector('.freehand-end-label');
  if (rope && label) {
    const box = label.getBBox(), half = parseFloat(rope.getAttribute('stroke-width')) / 2, total = rope.getTotalLength();
    for (let i = 0; i <= 600; i++) {
      const p = rope.getPointAtLength(total * i / 600);
      const dx = Math.max(box.x - p.x, 0, p.x - box.x - box.width), dy = Math.max(box.y - p.y, 0, p.y - box.y - box.height);
      if (Math.hypot(dx, dy) < half) { out.push({type: 'end-label-on-rope', at: [Math.round(p.x), Math.round(p.y)]}); break; }
    }
  }
  const frame = stage.getBoundingClientRect();
  for (const node of stage.querySelectorAll('.freehand-step-ring, .freehand-step-span')) {
    const r = node.getBoundingClientRect();
    if (r.left < frame.left - 1 || r.right > frame.right + 1 || r.top < frame.top - 1 || r.bottom > frame.bottom + 1) {
      out.push({type: 'mark-outside', cls: node.getAttribute('class')});
    }
  }
  return out;
}"""


# Freehand layout: from 900 px the check sits right of the frame with level top
# edges, below 900 it comes after the frame and before the crossings; the
# buttons sit close above the frame, keep 8 px apart, are 44 px tall and never
# overlap.
FREEHAND_LAYOUT = r"""() => {
  const box = s => document.querySelector(s).getBoundingClientRect();
  const bar = box('.freehand-bar'), frame = box('.freehand-frame'), check = box('#freehand-check');
  const verdict = box('#freehand-verdict'), list = box('.freehand-crossing-block');
  const out = {wide: innerWidth >= 900, barGap: Math.round(frame.top - bar.bottom), issues: []};
  if (out.wide) {
    if (check.left < frame.right) out.issues.push('check not right of frame');
    if (Math.abs(check.top - frame.top) > 4) out.issues.push(`tops ${check.top} ${frame.top}`);
  } else {
    if (verdict.top < frame.bottom) out.issues.push('verdict above frame bottom');
    if (verdict.bottom > list.top) out.issues.push('verdict below crossings');
  }
  const buttons = [...document.querySelectorAll('#panel-freehand button')].filter(n => n.checkVisibility())
    .map(n => ({id: n.id || n.textContent, r: n.getBoundingClientRect()}));
  for (const b of buttons) if (b.r.height < 43.9) out.issues.push(`short ${b.id} ${b.r.height}`);
  for (let i = 0; i < buttons.length; i++) for (let j = i + 1; j < buttons.length; j++) {
    const a = buttons[i].r, b = buttons[j].r;
    const rows = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top), cols = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    if (rows > 0 && cols > 0) out.issues.push(`overlap ${buttons[i].id} ${buttons[j].id}`);
    else if (rows > 0 && -cols < 7.5) out.issues.push(`side gap ${buttons[i].id} ${buttons[j].id} ${-cols}`);
    else if (cols > 0 && -rows < 7.5) out.issues.push(`row gap ${buttons[i].id} ${buttons[j].id} ${-rows}`);
  }
  const label = box('.freehand-examples-label'), first = box('.freehand-example');
  if (Math.abs((label.top + label.bottom) / 2 - (first.top + first.bottom) / 2) > 2) out.issues.push('examples label off center');
  return out;
}"""

# Inside "Details" the words keep 12 px from the frame's left and right edges.
DETAILS_INSET = r"""() => {
  const details = document.querySelector('#freehand-details').getBoundingClientRect();
  return [...document.querySelectorAll('#freehand-details-text > :not([hidden])')].map(n => n.getBoundingClientRect())
    .filter(r => r.width > 0).map(r => [Math.round(r.left - details.left), Math.round(details.right - r.right)])
    .filter(([left, right]) => left < 12 || right < 12);
}"""

# The three paint colors against the frame, and against one another.
PAINT_COLORS = r"""() => {
  const rgb = value => value.match(/[\d.]+/g).slice(0, 3).map(Number);
  const lum = c => { const v = c.map(x => { x /= 255; return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; });
    return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const back = rgb(getComputedStyle(document.querySelector('.freehand-frame')).backgroundColor);
  const colors = [1, 2, 3].map(n => rgb(getComputedStyle(document.querySelector('.freehand-paint-' + n)).stroke));
  const apart = [];
  for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) apart.push(Math.hypot(...colors[a].map((v, i) => v - colors[b][i])));
  return {contrast: colors.map(c => Math.round(ratio(c, back) * 100) / 100), minApart: Math.round(Math.min(...apart)),
    swatches: document.querySelector('#freehand-swatches').checkVisibility()};
}"""

# Lines that the tool cannot decide, in the frame's 800 x 600 units.
CANNOT_DECIDE = {
    'trouble': ([(100,300),(700,300),(700,280),(100,320)], False,
                ['reason1a','reason1Why','reason1b'], 'freehand-trouble'),
    'end': ([(720,200),(180,200),(180,480),(620,480),(620,120),(400,120),(400,300)], True,
            ['reason3End1','reason3Mark','reason3Why','reason3End3'], 'freehand-enclosed'),
    'start': ([(400,300),(400,120),(620,120),(620,480),(180,480),(180,200),(720,200)], True,
              ['reason3Start1','reason3Mark','reason3Why','reason3Start2'], 'freehand-enclosed'),
}


# More than half of the figure's height is on the screen (the same rule as reveal() in app.js).
FIGURE_IN_VIEW = """(selector) => { const r = document.querySelector(selector).getBoundingClientRect();
  return (Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) * 2 > Math.min(r.height, innerHeight); }"""


def frame_click(page,selector,name,check):
    # A Freehand button that changes the drawing does not move the page while more than
    # half of the frame shows; when half or more is off the screen, it brings it back into view.
    page.locator(selector).scroll_into_view_if_needed()
    shown, before = page.evaluate(FIGURE_IN_VIEW,'.freehand-frame'), page.evaluate('scrollY')
    page.locator(selector).click()
    page.wait_for_timeout(60)
    check(name+'/scroll',page.evaluate('scrollY') == before if shown else page.evaluate(FIGURE_IN_VIEW,'.freehand-frame'))


def check_freehand_resize(browser,engine,check):
    # The check reads the line at the size it is drawn: two crossings 10 units
    # apart are far enough apart in a wide frame, but too close in a 320px one.
    # When the frame changes size, the verdict follows the circles in the drawing.
    key = engine + '/freehand resize'
    page = browser.new_page(viewport={'width':1280,'height':900},locale='ja')
    page.goto((ROOT/'index.html').as_uri()+'?lang=ja')
    page.locator('#freehand').click()
    mouse_stroke(page,[(100,100),(400,100),(400,300),(200,300),(200,50),(210,50),(210,350)])
    read = """() => [document.querySelector('#freehand-verdict').dataset.verdict,
      document.querySelectorAll('#freehand-stage .freehand-trouble').length > 0]"""
    check(key+'/wide',page.evaluate(read),['untied',False])
    page.set_viewport_size({'width':320,'height':900})
    page.wait_for_timeout(300)
    check(key+'/narrow',page.evaluate(read),['unknown',True])
    page.set_viewport_size({'width':1280,'height':900})
    page.wait_for_timeout(300)
    check(key+'/wide again',page.evaluate(read),['untied',False])
    page.close()


def check_motion(browser,engine,check):
    # With motion on: "Next" pressed while the rope moves finishes that move and goes on,
    # and "Play through" stays as it is. A button that changes a figure with half or more
    # of it off the screen brings it back into view; a figure mostly in view stays where it is.
    key = engine + '/motion'
    page = browser.new_page(viewport={'width':390,'height':844},locale='ja',reduced_motion='no-preference')
    errors = []
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.on('console',lambda msg:errors.append(msg.text) if msg.type == 'error' else None)
    page.goto((ROOT/'index.html').as_uri()+'?lang=ja')
    page.wait_for_timeout(300)
    stage = page.locator('#panel-steps .knot-stage')
    page.locator('#step-first').click()
    page.wait_for_timeout(100)
    page.locator('#step-next').click()
    page.wait_for_timeout(250)
    moving = float(stage.get_attribute('data-position'))
    check(key+'/next moves',0 < moving < 1,True)
    check(key+'/play label kept',page.locator('#step-play .action-label').inner_text(),'続けて再生')
    page.locator('#step-next').click()
    page.wait_for_timeout(100)
    check(key+'/second next goes on',[stage.get_attribute('data-step'),float(stage.get_attribute('data-position')) > 1],['2',True])
    for _ in range(60):
        if stage.get_attribute('data-position') == '2': break
        page.wait_for_timeout(100)
    check(key+'/settles at step 2',stage.get_attribute('data-position'),'2')
    shell = '#panel-steps .stage-shell'
    tile = page.locator('#panel-steps .sequence-tile').first
    page.evaluate("()=>window.scrollTo(0,document.querySelector('#panel-steps .sequence-tile').getBoundingClientRect().top+scrollY-20)")
    page.wait_for_timeout(100)
    check(key+'/figure off screen before tile',page.evaluate(FIGURE_IN_VIEW,shell),False)
    tile.click()
    page.wait_for_timeout(900)
    check(key+'/tile brings figure back',page.evaluate(FIGURE_IN_VIEW,shell),True)
    # Two thirds in view: no scroll.
    top = page.evaluate("(s)=>{const r=document.querySelector(s).getBoundingClientRect();return r.top+scrollY+r.height/3;}",shell)
    page.evaluate('(y)=>window.scrollTo(0,y)',top)
    page.wait_for_timeout(100)
    before = page.evaluate('scrollY')
    page.locator('#panel-steps [data-preset="back"]').click()
    page.wait_for_timeout(700)
    check(key+'/mostly visible figure stays',page.evaluate('scrollY'),before)
    # Only the bottom 120 px in view (less than half): the figure comes back.
    top = page.evaluate("(s)=>document.querySelector(s).getBoundingClientRect().bottom+scrollY-120",shell)
    page.evaluate('(y)=>window.scrollTo(0,y)',top)
    page.wait_for_timeout(100)
    shown = page.evaluate(FIGURE_IN_VIEW,shell)
    page.locator('#panel-steps [data-preset="front"]').click()
    page.wait_for_timeout(900)
    check(key+'/half hidden figure comes back',[shown,page.evaluate(FIGURE_IN_VIEW,shell)],[False,True])
    page.locator('#freehand').click()
    page.locator('[data-example="tangle"]').click()
    page.wait_for_timeout(200)
    page.evaluate("()=>window.scrollTo(0,document.querySelector('#freehand-step-next').getBoundingClientRect().top+scrollY-20)")
    page.wait_for_timeout(100)
    hidden = not page.evaluate(FIGURE_IN_VIEW,'.freehand-frame')
    page.locator('#freehand-step-next').click()
    page.wait_for_timeout(900)
    check(key+'/freehand step brings frame back',[hidden,page.evaluate(FIGURE_IN_VIEW,'.freehand-frame')],[True,True])
    check(key+'/console',errors,[])
    page.close()


def check_freehand(page,key,check,stable_click):
    page.locator('#freehand').click()
    page.wait_for_timeout(60)
    layout = page.evaluate(FREEHAND_LAYOUT)
    check(key+'/freehand layout empty',{'issues':layout['issues'],'barGap':layout['barGap'] <= 32},{'issues':[],'barGap':True})
    stable_click(page,'[data-example="tangle"]',key+'/example tangle')
    page.wait_for_timeout(60)
    check(key+'/tangle verdict',page.locator('#freehand-verdict').get_attribute('data-verdict'),'untied')
    check(key+'/tangle steps',page.locator('#freehand-steps').is_visible())
    check(key+'/tangle marks',page.evaluate("document.querySelectorAll('#freehand-stage .freehand-step-ring').length"),2)
    check(key+'/tangle clear/1',page.evaluate(FREEHAND_CLEAR),[])
    frame_click(page,'#freehand-step-next',key+'/step next',check)
    page.wait_for_timeout(60)
    check(key+'/last step marks',page.evaluate("""[document.querySelectorAll('#freehand-stage .freehand-step-ring').length,
      document.querySelectorAll('#freehand-stage .freehand-number.is-faded').length]"""),[1,2])
    check(key+'/tangle clear/2',page.evaluate(FREEHAND_CLEAR),[])
    check(key+'/next disabled at end',page.locator('#freehand-step-next').get_attribute('aria-disabled'),'true')
    for selector in ['#freehand-step-previous','#freehand-step-next']:
        box = page.locator(selector).bounding_box()
        check(key+'/height '+selector,box['height']>=43.9)
    stable_click(page,'[data-example="tangle"]',key+'/example again')
    check(key+'/example resets steps',page.locator('#freehand-step-count').text_content().startswith(('いま1','Move 1')))
    layout = page.evaluate(FREEHAND_LAYOUT)
    check(key+'/freehand layout tangle',{'issues':layout['issues'],'barGap':layout['barGap'] <= 32},{'issues':[],'barGap':True})
    stable_click(page,'[data-example="overhand"]',key+'/example overhand')
    check(key+'/no steps for a knot',page.locator('#freehand-steps').is_visible(),False)
    # "Paint in three colors" is in view without opening "Details".
    check(key+'/paint outside details',[page.locator('#freehand-details').get_attribute('open'),
        page.locator('#freehand-paint').is_visible()],[None,True])
    frame_click(page,'#freehand-paint',key+'/paint',check)
    page.wait_for_timeout(60)
    check(key+'/paint pressed',page.locator('#freehand-paint').get_attribute('aria-pressed'),'true')
    check(key+'/paint colors',page.evaluate("[...new Set([...document.querySelectorAll('#freehand-stage .freehand-paint')].map(n => getComputedStyle(n).stroke))].length"),3)
    colors = page.evaluate(PAINT_COLORS)
    check(key+'/paint contrast',{'contrast':all(value >= 3 for value in colors['contrast']),'apart':colors['minApart'] >= 60,
        'swatches':colors['swatches']},{'contrast':True,'apart':True,'swatches':True})
    check(key+'/paint clear',page.evaluate(FREEHAND_CLEAR),[])
    check(key+'/paint height',page.locator('#freehand-paint').bounding_box()['height']>=43.9)
    layout = page.evaluate(FREEHAND_LAYOUT)
    check(key+'/freehand layout painted',{'issues':layout['issues'],'barGap':layout['barGap'] <= 32},{'issues':[],'barGap':True})
    stable_click(page,'#freehand-details > summary',key+'/details open')
    check(key+'/details inset',page.evaluate(DETAILS_INSET),[])
    check(key+'/details list',page.locator('#freehand-details-text > ul > li').count(),5)
    page.locator('#freehand-details > summary').click()
    stable_click(page,'[data-example="figure-eight"]',key+'/example eight')
    check(key+'/eight no paint',[page.locator('#freehand-paint').is_visible(),
        page.evaluate("document.querySelectorAll('#freehand-stage .freehand-paint').length")],[False,0])
    issues = page.evaluate(MEASURE)
    check(key+'/freehand check layout',all(not value for value in issues.values()))
    # Each line the tool cannot decide: what happened, why, what to do, and the
    # circle in the drawing.
    lang = page.locator('html').get_attribute('lang')
    for name, (points, swap, keys, mark) in CANNOT_DECIDE.items():
        page.locator('#freehand-clear').click()
        page.locator('#freehand-stage').scroll_into_view_if_needed()
        before = page.evaluate('scrollY')
        mouse_stroke(page,points)
        # Drawing and the check that follows leave the page where it was.
        check(key+'/cannot decide '+name+'/scroll',abs(page.evaluate('scrollY')-before) <= 1)
        if swap:
            page.locator('.freehand-swap').first.click()
            page.wait_for_timeout(40)
        expected = page.evaluate("([keys, lang]) => keys.map(k => KnotMessages.t(k, {}, lang))",[keys,lang])
        shown = page.evaluate("[...document.querySelectorAll('#freehand-reason .sentence')].map(n => n.textContent)")
        check(key+'/cannot decide '+name,{'verdict':page.locator('#freehand-verdict').get_attribute('data-verdict'),
            'reason':shown,'mark':page.locator('#freehand-stage .'+mark).count() >= 1},
            {'verdict':'unknown','reason':expected,'mark':True})
    page.locator('#freehand-clear').click()
    page.locator('#reference').click()


def exercise(page,key,check,stable_click):
    page.locator('#freehand').click()
    check(key+'/empty',counts(page),{'points':0,'crossings':0})
    mouse_stroke(page,[(100,150),(700,450),(700,150),(100,450)])
    check(key+'/draw crossing',counts(page)['crossings'],1)
    check(key+'/later over',page.locator('.freehand-crossing-row').get_attribute('data-over'),'b')
    original = counts(page)['points']
    swap = page.locator('.freehand-swap')
    swap.scroll_into_view_if_needed()
    swap.focus()
    identity = swap.element_handle()
    before = page.evaluate('scrollY')
    shown = page.evaluate(FIGURE_IN_VIEW,'.freehand-frame')
    page.keyboard.press('Enter')
    check(key+'/keyboard swap',page.locator('.freehand-crossing-row').get_attribute('data-over'),'a')
    check(key+'/swap focus',identity.evaluate('(node)=>document.activeElement===node'))
    # The frame stays put while more than half of it shows; otherwise it comes back into view.
    check(key+'/swap scroll',page.evaluate('scrollY') == before if shown else page.evaluate(FIGURE_IN_VIEW,'.freehand-frame'))
    page.locator('#language').dispatch_event('click')
    check(key+'/language row focus',identity.evaluate('(node)=>node.isConnected && document.activeElement===node'))
    check(key+'/language points',counts(page)['points'],original)
    page.locator('#language').dispatch_event('click')
    page.locator('#freehand-undo').click()
    check(key+'/undo swap',page.locator('.freehand-crossing-row').get_attribute('data-over'),'b')
    mouse_stroke(page,[(100,450),(100,470)])
    check(key+'/short append ignored',counts(page)['points'],original)
    mouse_stroke(page,[(100,450),(180,500),(250,550)])
    check(key+'/append',counts(page)['points']>original)
    page.locator('#freehand-clear').click()
    check(key+'/clear',counts(page),{'points':0,'crossings':0})
    page.locator('#freehand-undo').click()
    check(key+'/undo clear',counts(page)['points']>original)
    page.locator('#freehand-clear').click()
    page.locator('#freehand-stage').scroll_into_view_if_needed()
    box = page.locator('#freehand-stage').bounding_box()
    page.mouse.move(box['x']+30,box['y']+30)
    page.mouse.down()
    page.mouse.move(box['x']+100,box['y']+80,steps=8)
    page.locator('#reference').dispatch_event('click')
    page.mouse.up()
    page.locator('#freehand').click()
    check(key+'/tab cancels unfinished stroke',counts(page)['points'],0)
    mouse_stroke(page,[(100,150),(700,450),(700,150),(100,450)])
    stable_click(page,'#reference',key+'/reference after draw')
    page.locator('#ref-close-all').click()
    check(key+'/all close',page.locator('.genre[open],.study-card[open]').count(),0)
    stable_click(page,'#genre-a > summary',key+'/genre open')
    stable_click(page,'#card-1 > summary',key+'/card open')
    card = page.locator('#card-1').element_handle()
    page.locator('#language').click()
    check(key+'/language retains card',card.evaluate('(node)=>node.isConnected && node.open'))
    page.locator('#language').click()
    check(key+'/no card close button',page.locator('.card-close').count(),0)
    # Card bodies include compare-jump buttons on cards 8 and 9; genres themselves have no action buttons.
    check(key+'/no section action buttons',page.locator('.genre > summary button, .genre > .genre-content > div > button').count(),0)
    check(key+'/compare jump buttons',page.locator('.card-jump-button').count(),2)
    stable_click(page,'#card-1 > summary',key+'/card close')
    check(key+'/card closed',page.locator('#card-1').evaluate('(node)=>node.open'),False)
    check(key+'/card close focus',page.evaluate("document.activeElement===document.querySelector('#card-1 > summary')"))
    page.keyboard.press('Space')
    check(key+'/keyboard card open',page.locator('#card-1').evaluate('(node)=>node.open'))
    page.locator('#genre-a > summary').click()
    page.locator('#genre-a > summary').click()
    check(key+'/genre retains card',page.locator('#card-1').evaluate('(node)=>node.open'))
    stable_click(page,'#genre-a > summary',key+'/genre close')
    check(key+'/genre close focus',page.evaluate("document.activeElement===document.querySelector('#genre-a > summary')"))
    check(key+'/genre closed',page.locator('#genre-a').evaluate('(node)=>node.open'),False)
    check(key+'/genre close hides card',page.locator('#card-1 > summary').evaluate('(node)=>node.checkVisibility({visibilityProperty:true})'),False)
    page.keyboard.press('Enter')
    check(key+'/keyboard genre open',page.locator('#genre-a').evaluate('(node)=>node.open'))
    check(key+'/genre open retains card',page.locator('#card-1').evaluate('(node)=>node.open'))
    check(key+'/reference counts',page.evaluate("[document.querySelectorAll('.genre').length,document.querySelectorAll('.study-card').length]"),[7,27])


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--output',type=Path,required=True)
    parser.add_argument('--browsers',default='chromium,firefox,webkit')
    parser.add_argument('--widths',default='320,390,1280,359,360,599,600,900')
    raise SystemExit(run(parser.parse_args()))

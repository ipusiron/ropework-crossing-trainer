# Ropework Crossing Trainer - MIT (c) 2026 ipusiron.
import argparse
import copy
import hashlib
import json
from pathlib import Path
from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
NAMES = ['FreehandCore', 'KnotCore', 'KnotData', 'KnotDiagram', 'KnotI18n', 'KnotMessages', 'KnotTube']
TERM_CHECK = r"""() => {
  // Verify card 1 term tiles: labels do not geometrically cross rope strokes,
  // bracket extents match the highlighted range, and each leader has valid
  // start/end anchors aligned with the label text and its rope dot.
  const issues = [];
  const rows = [...document.querySelectorAll('.reference-term-row')];
  if (!rows.length) return {rows:0, issues};
  const STROKE_BUFFER = 5;              // shrink so stroke halos and font-ascent differences don't trigger false positives

  const LEADER_START_TOLERANCE = 3;     // leader must start right at the label edge
  const DOT_TOLERANCE = 3;              // leader tip to dot centre
  const BRACKET_SLACK = 0.25;           // allow stroke/pad on top of range bbox
  const LEADER_CROSS_ROPE_PAD = 6;      // distance beyond endpoints exempt from the rope-cross check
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
    const bracketShapes = [...svg.querySelectorAll('[data-bracket]')];
    const bracketLinks = [...svg.querySelectorAll('[data-bracket-link]')];
    const dots = [...svg.querySelectorAll('[data-anchor-dot]')];
    const ropes = [...svg.querySelectorAll('.flat-color, .tip-arrow')];
    const highlightRopes = [...svg.querySelectorAll('.reference-term-highlight .flat-color')];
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
      for (const lead of [...leaders, ...bracketLinks]) {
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
    // Bracket's long side should track the highlighted range along the SAME axis
    // (both widths or both heights) within BRACKET_SLACK. The bracket's short
    // side is a fixed arm length and is not a span claim, so skip it.
    for (const shape of bracketShapes) {
      const br = shape.getBoundingClientRect();
      if (!highlightRopes.length) continue;
      let hx1 = Infinity, hx2 = -Infinity, hy1 = Infinity, hy2 = -Infinity;
      for (const rope of highlightRopes) {
        const rr = rope.getBoundingClientRect();
        hx1 = Math.min(hx1, rr.left); hx2 = Math.max(hx2, rr.right);
        hy1 = Math.min(hy1, rr.top); hy2 = Math.max(hy2, rr.bottom);
      }
      const bw = br.right - br.left, bh = br.bottom - br.top;
      const hw = hx2 - hx1, hh = hy2 - hy1;
      const horizontal = bw >= bh;
      const longB = horizontal ? bw : bh, longH = horizontal ? hw : hh;
      if (longH > 0 && Math.abs(longB - longH) / longH > BRACKET_SLACK) {
        issues.push({term, type: 'bracket-span-mismatch',
          bracket: Math.round(longB), highlight: Math.round(longH)});
      }
    }
  }
  return {rows: rows.length, issues};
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
    report = {'hashesBefore':source_hashes(), 'checks':[], 'layouts':[], 'engines':[], 'errors':[], 'external':[]}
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
                            if tab == 'reference' and width in (390, 1280):
                                # Card 1 is already open via ref-open-all; measure its term tiles.
                                term = page.evaluate(TERM_CHECK)
                                report['layouts'].append({'case':key+'/term-tiles','issues':term})
                                check(key+'/term/rows',term['rows'],8)
                                check(key+'/term/issues',term['issues'],[])
                                figures = page.evaluate(FIGURE_FIT)
                                report['layouts'].append({'case':key+'/figure-fit','issues':figures})
                                check(key+'/figure-fit/issues',figures['issues'],[])
                        stable_click(page,'#help',key+'/help')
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
                            check(key+'/'+action+'/card state retained',page.locator('.study-card[open]').count(),21)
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
    page.keyboard.press('Enter')
    check(key+'/keyboard swap',page.locator('.freehand-crossing-row').get_attribute('data-over'),'a')
    check(key+'/swap focus',identity.evaluate('(node)=>document.activeElement===node'))
    check(key+'/swap scroll',page.evaluate('scrollY'),before)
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
    check(key+'/reference counts',page.evaluate("[document.querySelectorAll('.genre').length,document.querySelectorAll('.study-card').length]"),[7,21])


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--output',type=Path,required=True)
    parser.add_argument('--browsers',default='chromium,firefox,webkit')
    parser.add_argument('--widths',default='320,390,1280,359,360,599,600,900')
    raise SystemExit(run(parser.parse_args()))

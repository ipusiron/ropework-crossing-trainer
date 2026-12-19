/* Ropework Crossing Trainer - MIT (c) 2026 ipusiron. */
// Controls share display choices while keeping independent viewing state per tab.
(function () {
  'use strict';
  const C = KnotCore, D = KnotData, M = KnotMessages, I = KnotI18n, F = FreehandCore;
  const url = C.readUrl(location.search), params = new URLSearchParams(location.search);
  let knot = D.get(url.knot);
  // What each knot shows on the page besides its data: message keys, the
  // forms to compare, how the tiles are grouped, and the stretch each step
  // moves along (rope, from u, to u) for the dashed path.
  const KNOT_UI = {
    bowline: { name: 'knotBowline', standard: 'knotStandard', ready: 'ready', stepNumber: 'stepNumber',
      guide: 'guideInitial', shapes: ['cowboy', 'reversed-loop'], shapeKeys: { cowboy: 'shapeCowboy', 'reversed-loop': 'shapeReversed' },
      compareAbout: shape => shape === 'cowboy' ? ['compareCowboyDiff', 'compareAlias', 'compareNumbers']
        : ['compareReversedDiff', 'compareNumbers'], order: true, hold: true, overs: [1, 3, 5, 6],
      post: 'labelPost', statusPost: 'statusPost',
      reading: ['sequenceRead1', 'sequenceRead2', 'sequenceRead3', 'sequenceRead4', 'tileLegend'],
      groups: [{ rope: 'main', key: 'standingGroup', size: 8, to: 22 },
        { rope: 'main', key: 'workingGroup', size: 6, from: 22, divider: 'mainLoopDivider' }],
      ranges: [[], [['main', 4, 14]], [['main', 22, 25]], [['main', 25, 29]], [['main', 29, 36]], []] },
    reef: { name: 'knotReef', standard: 'knotReef', ready: 'reefReady', stepNumber: 'reefStepNumber',
      guide: 'reefGuideInitial', shapes: ['granny', 'thief'], shapeKeys: { granny: 'shapeGranny', thief: 'shapeThief' },
      compareAbout: shape => shape === 'thief' ? ['reefLookThief', 'reefCompareNumbers', 'reefThiefLegend']
        : ['reefLookGranny', 'reefCompareNumbers'],
      // The legend of the thief knot leads on to the tool on tamper-evident seals.
      related: shape => shape === 'thief' ? [['relatedSeal', 'https://ipusiron.github.io/seal-tamper-lab/']] : [],
      order: false, hold: false, overs: [1, 3, 4, 6], post: 'labelParcel', statusPost: 'statusParcel',
      reading: ['reefRead1', 'sequenceRead2', 'reefRead3', 'tileLegend'],
      groups: [{ rope: 'a', key: 'reefGroupA', size: 6 }, { rope: 'b', key: 'reefGroupB', size: 6 }],
      ranges: [[], [['a', 7.45, 13.6], ['b', 7.45, 13.6]], [['a', 13.6, 24], ['b', 13.6, 24]], []] },
    // Tied in the middle of one rope and put on two posts; nothing to compare it with.
    handcuff: { name: 'knotHandcuff', standard: 'knotHandcuff', ready: 'handcuffReady', stepNumber: 'handcuffStepNumber',
      guide: 'handcuffGuideInitial', shapes: [], shapeKeys: {}, compareAbout: () => [], order: false, hold: false,
      overs: [1, 2, 3, 4, 5, 6], post: 'labelPost', statusPost: 'statusPosts', postOn: true, caution: 'handcuffCaution', cautionNote: 'handcuffCautionNote',
      reading: ['handcuffRead1', 'sequenceRead2', 'sequenceRead3', 'tileLegend'],
      groups: [{ rope: 'main', key: 'handcuffGroupLeft', size: 8, to: 22 },
        { rope: 'main', key: 'handcuffGroupRight', size: 8, from: 22 }],
      ranges: [[], [['main', 3, 21]], [['main', 23, 41]], [['main', 4, 15], ['main', 30, 40]],
        [['main', 5, 14], ['main', 31, 39]], [], []] }
  };
  const ui = () => KNOT_UI[knot.id];
  const lastStep = () => knot.steps.length - 1, looseStep = () => knot.steps.length - 2;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const touch = matchMedia('(pointer: coarse)').matches;
  const ids = ['steps', 'compare', 'freehand', 'reference'];
  const bindings = new Map(), stages = [], frameCache = new Map();
  let panelHeights = null;
  let lang, active = 'steps', position = url.step, pristine = url.step === looseStep(), playing = false, stopped = false;
  let draw = 'illust', post = false, numbers = true, available = true, variant = url.vs, localFigure = 0;
  // The handcuff knot is tied on its posts, so they are shown with it; the
  // earlier choice comes back when another knot is chosen.
  let postElsewhere = false;
  if (ui().postOn) post = true;
  let hintSeen = false, animation = null, frameRequest = 0, turnAnimation = 0, playRequest = 0, through = false;
  const strands = params.get('strand') !== '0', looseEnd = params.get('tight') === 'loose';
  const states = { steps: freshView(), compare: freshView() };
  const viewGroups = {};
  const text = (node, value) => {
    if (node.textContent !== String(value)) I.setText(node, value);
  };
  function words(node, key, values = {}) {
    bindings.set(node, { key, values });
    text(node, M.t(key, values, lang));
    return node;
  }
  function el(tag, className, parent) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (parent) parent.append(node);
    return node;
  }
  function svg(tag, attrs = {}, parent) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
    if (parent) parent.append(node);
    return node;
  }
  function button(parent, key, onClick, values = {}) {
    const node = el('button', '', parent);
    node.type = 'button';
    words(node, key, values);
    node.addEventListener('click', event => {
      if (node.getAttribute('aria-disabled') !== 'true') onClick(event);
    });
    return node;
  }
  function paragraphs(host, sentences) {
    const signature = sentences.join('\n');
    if (host.dataset.sentences === signature) return;
    host.dataset.sentences = signature;
    host.replaceChildren();
    sentences.forEach(sentence => text(el('p', '', host), sentence));
  }
  // A bulleted list, each item one line, with a second level under some of
  // them, and sentences after the list.
  function bulletList(host, items, notes) {
    const signature = JSON.stringify([items, notes]);
    if (host.dataset.sentences === signature) return;
    host.dataset.sentences = signature;
    host.replaceChildren();
    const list = el('ul', 'about-list', host);
    items.forEach(item => {
      const row = el('li', '', list);
      text(el('span', '', row), typeof item === 'string' ? item : item.text);
      if (item.items) {
        const inner = el('ul', '', row);
        item.items.forEach(child => text(el('li', '', inner), child));
      }
    });
    notes.forEach(sentence => text(el('p', 'about-note', host), sentence));
  }
  function disable(node, value) { node.setAttribute('aria-disabled', String(Boolean(value))); }
  function actionIcon(node, kind, key, after = false) {
    bindings.delete(node);
    node.replaceChildren();
    node.classList.add('action-button');
    const label = words(el('span', 'action-label', node), key);
    const mark = svg('svg', { viewBox: '0 0 24 24', class: 'action-icon', 'aria-hidden': 'true' }, node);
    const paths = { first: 'M4 5h3v14H4z M19 5L8 12l11 7z', previous: 'M18 4L6 12l12 8z',
      next: 'M6 4l12 8-12 8z', play: 'M6 4l12 8-12 8z', stop: 'M5 4h5v16H5z M14 4h5v16h-5z' };
    svg('path', { d: paths[kind], fill: 'currentColor' }, mark);
    if (!after) node.prepend(mark);
    return { label, mark };
  }
  function freshView() { return { turn: 0, tilt: 0, spread: false, picked: null, notice: '', dragging: false }; }
  const disclosureSpace = el('div', 'disclosure-space', document.body);
  disclosureSpace.setAttribute('aria-hidden', 'true');
  disclosureSpace.hidden = true;
  let changingDisclosure = false;
  function releaseDisclosureSpace() {
    if (changingDisclosure || disclosureSpace.hidden) return;
    const contentEnd = disclosureSpace.getBoundingClientRect().top + scrollY;
    if (scrollY + innerHeight <= contentEnd + 1) disclosureSpace.hidden = true;
  }
  function keepDisclosurePosition(change) {
    const top = scrollY, left = scrollX;
    changingDisclosure = true;
    // A bottom disclosure can shorten the document below the current viewport.
    // Retain room only until the reader scrolls back into the remaining content.
    disclosureSpace.hidden = false;
    change();
    const contentEnd = disclosureSpace.getBoundingClientRect().top + scrollY;
    if (top + innerHeight <= contentEnd + 1) disclosureSpace.hidden = true;
    window.scrollTo({ top, left, behavior: 'instant' });
    changingDisclosure = false;
  }
  window.addEventListener('scroll', releaseDisclosureSpace, { passive: true });
  window.addEventListener('resize', releaseDisclosureSpace);
  function frameAt(at, shape = 'standard', spread = false) {
    const key = `${knot.id}:${at}:${shape}:${spread}`;
    if (!frameCache.has(key)) {
      if (frameCache.size > 30) frameCache.clear();
      frameCache.set(key, C.build(knot, { position: at, shape, spread, subdivisions: 12 }));
    }
    return frameCache.get(key);
  }
  function requestRender() {
    if (!frameRequest) frameRequest = requestAnimationFrame(() => { frameRequest = 0; render(); });
  }
  function viewKey(view) { return `view${view[0].toUpperCase()}${view.slice(1)}`; }
  function currentStep() { return Math.min(lastStep(), Math.ceil(position - 1e-8)); }
  function tight() { return active === 'steps' && position >= lastStep(); }
  function setAngles(tab, angles, dragged = false) {
    Object.assign(states[tab], C.normalizeAngles(angles), { dragging: dragged });
    hintSeen = true;
    if (['front', 'back'].includes(C.classifyView(states[tab], dragged))) states[tab].spread = false;
    requestRender();
  }
  function turnTo(tab, target, separate = false) {
    cancelAnimationFrame(turnAnimation);
    const state = states[tab], start = { turn: state.turn, tilt: state.tilt };
    const end = C.normalizeAngles(target);
    if (!available && ![0, 180].includes(end.turn)) return;
    if (separate && !tight()) state.spread = true;
    if (reduced.matches || !available) { setAngles(tab, end); return; }
    const delta = ((end.turn - start.turn + 540) % 360) - 180, began = performance.now();
    const tick = now => {
      if (!available) { turnAnimation = 0; return; }
      const fraction = Math.min(1, (now - began) / 450), ease = fraction * fraction * (3 - 2 * fraction);
      setAngles(tab, { turn: start.turn + delta * ease, tilt: start.tilt + (end.tilt - start.tilt) * ease }, fraction < 1);
      if (fraction < 1) turnAnimation = requestAnimationFrame(tick);
      else { turnAnimation = 0; setAngles(tab, end); }
    };
    turnAnimation = requestAnimationFrame(tick);
  }
  function clearPick(tab) { states[tab].picked = null; requestRender(); }
  // A button under the figure changes the figure. When half or more of the
  // figure's height is off the screen, it is brought back just into view; a
  // figure with at least half of it in view stays where it is.
  function reveal(node) {
    const rect = node.getBoundingClientRect();
    const shown = Math.min(rect.bottom, innerHeight) - Math.max(rect.top, 0);
    if (!rect.height || shown * 2 > Math.min(rect.height, innerHeight)) return;
    node.scrollIntoView({ block: 'nearest', behavior: reduced.matches ? 'instant' : 'smooth' });
  }
  function revealStage(tab) { reveal(tab === 'steps' ? stepStage.host.parentElement : figures); }
  function pick(tab, n) {
    if (tight()) return;
    if (tab === 'steps') pause();
    states[tab].picked = states[tab].picked === n ? null : n;
    requestRender();
    revealStage(tab);
  }
  function stage(parent, tab, shapeIndex) {
    const shell = el('div', 'stage-shell', parent);
    const guidance = el('div', 'stage-guidance', shell);
    const link = words(el('a', 'diagram-help', guidance), 'helpDiagram');
    link.href = '#help-diagram';
    link.setAttribute('aria-haspopup', 'dialog');
    link.setAttribute('aria-controls', 'help-dialog');
    link.addEventListener('click', event => { event.preventDefault(); extraPanels.openHelp('help-diagram', link); });
    const host = el('div', 'knot-stage', shell);
    host.tabIndex = 0;
    host.setAttribute('role', 'img');
    const hint = el('span', 'rotate-hint', guidance);
    const renderer = KnotDiagram.create(host, {
      words: (key, values) => M.t(key, values || {}, lang),
      onUnavailable: () => {
        available = false;
        cancelAnimationFrame(turnAnimation);
        turnAnimation = 0;
        stages.forEach(item => item.cancel());
        Object.values(states).forEach(state => Object.assign(state, {
          turn: state.turn > 90 && state.turn < 270 ? 180 : 0, tilt: 0, spread: false, dragging: false
        }));
        requestRender();
      },
      onRestored: () => {
        available = stages.every(item => item.renderer.available);
        requestRender();
      }
    });
    const item = { host, hint, renderer, tab, shapeIndex };
    stages.push(item);
    wireStage(item);
    return item;
  }
  function wireStage(item) {
    const { host, tab } = item;
    let pointer = null, blocked = new Set();
    const finish = (rollback, snap) => {
      if (!pointer) return;
      const old = pointer;
      pointer = null;
      if (host.hasPointerCapture(old.id)) host.releasePointerCapture(old.id);
      const state = states[tab];
      if (rollback) Object.assign(state, old.angles);
      if (snap) Object.assign(state, C.snapAngles(state, true));
      state.dragging = false;
      host.classList.remove('is-dragging');
      requestRender();
    };
    host.addEventListener('pointerdown', event => {
      blocked.add(event.pointerId);
      if (pointer && event.pointerId !== pointer.id) { finish(true, false); return; }
      if (!available || blocked.size > 1 || !event.isPrimary || event.button !== 0) return;
      cancelAnimationFrame(turnAnimation);
      turnAnimation = 0;
      pointer = { id: event.pointerId, x: event.clientX, y: event.clientY,
        angles: { turn: states[tab].turn, tilt: states[tab].tilt }, started: false, type: event.pointerType };
      if (event.pointerType === 'mouse') {
        event.preventDefault();
        host.focus({ preventScroll: true });
        host.setPointerCapture(event.pointerId);
      }
    });
    host.addEventListener('pointermove', event => {
      if (!pointer || pointer.id !== event.pointerId) return;
      const dx = event.clientX - pointer.x, dy = event.clientY - pointer.y;
      if (!pointer.started) {
        const threshold = pointer.type === 'mouse' ? 4 : 10;
        if (Math.hypot(dx, dy) < threshold) return;
        if (pointer.type !== 'mouse' && Math.abs(dy) > Math.abs(dx)) { finish(true, false); return; }
        pointer.started = true;
        host.setPointerCapture(event.pointerId);
        host.classList.add('is-dragging');
      }
      if (event.cancelable) event.preventDefault();
      setAngles(tab, { turn: pointer.angles.turn - dx * .55, tilt: pointer.angles.tilt + dy * .4 }, true);
    });
    host.addEventListener('pointerup', event => { blocked.delete(event.pointerId); finish(false, true); });
    host.addEventListener('pointercancel', event => { blocked.delete(event.pointerId); finish(true, false); });
    host.addEventListener('lostpointercapture', () => { if (pointer) finish(true, false); });
    host.addEventListener('keydown', event => {
      const state = states[tab], distance = event.shiftKey ? 5 : 15;
      if (event.key === 'Escape') { event.preventDefault(); clearPick(tab); return; }
      if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault(); turnTo(tab, { turn: event.key === 'Home' ? 0 : 180, tilt: 0 }); return;
      }
      if (!available || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
      event.preventDefault();
      cancelAnimationFrame(turnAnimation);
      const next = { turn: state.turn, tilt: state.tilt };
      if (event.key === 'ArrowLeft') next.turn += distance;
      if (event.key === 'ArrowRight') next.turn -= distance;
      if (event.key === 'ArrowUp') next.tilt -= distance;
      if (event.key === 'ArrowDown') next.tilt += distance;
      setAngles(tab, next);
    });
    item.cancel = () => { blocked.clear(); finish(true, false); };
  }
  function icon(parent, type) {
    const root = svg('svg', { viewBox: '0 0 40 28', 'aria-hidden': 'true', class: 'preset-icon' }, parent);
    svg('ellipse', { cx: 20, cy: 13, rx: type === 'right' ? 4 : 11, ry: type === 'above' ? 4 : 8,
      fill: 'none', stroke: 'currentColor', 'stroke-width': 2 }, root);
    const points = type === 'back' ? '17,1 23,1 20,6' : type === 'right' ? '39,10 39,16 34,13'
      : type === 'above' ? '16,25 22,25 19,20' : '17,27 23,27 20,22';
    svg('polygon', { points, fill: 'currentColor' }, root);
  }
  function controls(parent, tab) {
    const root = el('section', 'view-controls', parent), heading = el('div', 'view-head', root);
    words(el('strong', '', heading), 'viewTitle');
    const badge = el('span', 'view-badge', heading), presets = el('div', 'presets', root);
    const specs = [
      ['front', 0, 0, 'viewFrontLabel', 'viewFrontHint'], ['back', 180, 0, 'viewBackLabel', 'viewBackHint'],
      ['right', 90, 0, 'viewRightLabel', 'viewRightHint'], ['above', 0, 60, 'viewAboveLabel', 'viewAboveHint']
    ];
    const buttons = specs.map(([view, turn, tilt, key, hint]) => {
      const node = button(presets, key, () => { turnTo(tab, { turn, tilt }); revealStage(tab); });
      bindings.delete(node);
      node.replaceChildren();
      node.className = 'preset';
      node.dataset.preset = view;
      icon(node, view);
      words(el('span', 'preset-title', node), viewKey(view));
      words(el('span', 'preset-hint', node), hint);
      return { node, view, key, turn, tilt };
    });
    words(el('h3', 'turn-title', root), 'turnTitle');
    const turnRow = el('div', 'turn-row', root), turnButtons = el('div', 'turn-buttons', turnRow);
    const arrows = [['←', 'turnLeft', 15, 0], ['→', 'turnRight', -15, 0],
      ['↑', 'tiltUp', 0, -15], ['↓', 'tiltDown', 0, 15]].map(([symbol, key, turn, tilt]) => {
      const node = button(turnButtons, key, () => {
        const state = states[tab];
        cancelAnimationFrame(turnAnimation);
        setAngles(tab, { turn: state.turn + turn, tilt: state.tilt + tilt });
        revealStage(tab);
      });
      bindings.delete(node);
      node.replaceChildren();
      el('span', 'turn-symbol', node).textContent = symbol;
      words(el('span', 'turn-label', node), key);
      node.dataset.turn = key;
      return { node, key, tilt };
    });
    const spread = button(turnRow, 'spread', () => { states[tab].spread = !states[tab].spread; requestRender(); revealStage(tab); });
    spread.className = 'spread-button';
    spread.dataset.action = 'spread';
    const turnReason = el('div', 'control-reason turn-reason', root);
    turnReason.id = `${tab}-turn-reason`;
    spread.setAttribute('aria-describedby', turnReason.id);
    [...buttons, ...arrows].forEach(({ node }) => node.setAttribute('aria-describedby', turnReason.id));
    const retry = button(root, 'retryRotation', () => {
      stages.forEach(item => item.renderer.retry());
      available = stages.every(item => item.renderer.available);
      requestRender();
    });
    retry.className = 'retry-button';
    retry.dataset.action = 'retry';
    retry.hidden = true;
    const display = el('div', 'display-box', root);
    words(el('h3', 'display-title', display), 'displayTitle');
    const switches = el('div', 'switches', display);
    const toggles = ['draw', 'post', 'numbers'].map(name => {
      const key = name === 'draw' ? 'drawLabel' : `${name}Label`;
      const node = button(switches, key, () => {
        if (name === 'draw') { draw = draw === 'illust' ? 'real' : 'illust'; states[tab].notice = draw; }
        if (name === 'post') { post = !post; states[tab].notice = post ? 'post' : ''; }
        if (name === 'numbers') { numbers = !numbers; states[tab].notice = numbers ? '' : 'hidden'; }
        requestRender();
        revealStage(tab);
      });
      bindings.delete(node);
      node.replaceChildren();
      node.className = 'switch';
      node.setAttribute('role', 'switch');
      node.dataset.switch = name;
      const label = el('span', '', node);
      words(label, name === 'draw' ? 'drawTitle' : key);
      if (name === 'draw') words(el('span', '', node), 'drawIllust');
      el('span', 'switch-track', node).setAttribute('aria-hidden', 'true');
      if (name === 'draw') words(el('span', '', node), 'drawReal');
      return { node, name, label };
    });
    const numberReason = el('p', 'control-reason number-reason', display);
    numberReason.id = `${tab}-number-reason`;
    toggles[2].node.setAttribute('aria-describedby', numberReason.id);
    toggles[0].node.setAttribute('aria-describedby', turnReason.id);
    const status = el('div', 'view-status', root);
    status.setAttribute('aria-live', 'polite');
    status.setAttribute('aria-atomic', 'true');
    const picked = el('div', 'highlight-tools is-empty', root);
    const side = button(picked, 'sideView', () => {
      const crossing = frameAt(tab === 'steps' ? position : looseStep()).crossings.find(c => c.number === states[tab].picked);
      if (crossing) turnTo(tab, crossing.sideView, true);
      revealStage(tab);
    });
    side.dataset.action = 'side';
    button(picked, 'clearHighlight', () => { clearPick(tab); revealStage(tab); }).dataset.action = 'clear';
    const group = { root, badge, buttons, arrows, spread, toggles, status, picked, side, turnReason, retry, numberReason,
      statusText: '' };
    viewGroups[tab] = group;
    return group;
  }
  const stepsPanel = document.getElementById('panel-steps');
  // One row of knots under the tabs, shared by the Steps and Compare tabs.
  const choice = el('div', 'knot-choice');
  choice.id = 'knot-choice';
  choice.setAttribute('role', 'group');
  document.getElementById('tabs').after(choice);
  const choiceLabel = words(el('span', 'small-label', choice), 'knotLabel');
  choiceLabel.id = 'knot-choice-label';
  choice.setAttribute('aria-labelledby', choiceLabel.id);
  const knotButtons = D.knotIds.map(id => {
    const node = button(choice, KNOT_UI[id].name, () => setKnot(id));
    node.dataset.knot = id;
    return node;
  });
  // A knot may carry a caution that stays above its steps (the handcuff knot has no lock).
  const caution = el('div', 'knot-caution', stepsPanel);
  caution.id = 'knot-caution';
  caution.setAttribute('role', 'note');
  const cautionText = el('div', '', caution);
  // A word of the caution is said in plain words right under it, in smaller type.
  const cautionNote = el('p', 'knot-caution-note', caution);
  const about = el('details', 'knot-about', stepsPanel);
  about.id = 'knot-about';
  const aboutSummary = el('summary', '', about);
  words(el('span', '', aboutSummary), 'aboutKnot');
  words(el('span', 'knot-about-line', aboutSummary), 'knotAboutLine');
  const aboutBody = el('div', 'knot-about-body', about);
  const aboutSections = ['features', 'cautions', 'uses'].map(name => {
    const section = el('section', '', aboutBody);
    words(el('h3', '', section), `about${name[0].toUpperCase()}${name.slice(1)}`);
    return { name, body: el('div', 'panel-prose', section) };
  });
  // The note on safety that comes with the cautions closes the section, after the uses.
  const aboutEnd = el('div', 'panel-prose about-end', aboutBody);
  const referenceLink = words(el('a', 'about-reference', aboutBody), 'aboutReference');
  referenceLink.href = '#panel-reference';
  referenceLink.addEventListener('click', event => {
    event.preventDefault();
    selectTab('reference');
    const genre = document.getElementById(`genre-${knot.about.genre}`);
    genre.open = true;
    // A knot may point at one card in its section; that card opens too.
    const card = knot.about.card && document.getElementById(`card-${knot.about.card}`);
    if (card) card.open = true;
    const summary = (card || genre).querySelector('summary');
    summary.focus({ preventScroll: true });
    summary.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  });
  const tools = el('div', 'step-tools', stepsPanel);
  const first = button(tools, 'first', () => changeStep(0));
  first.id = 'step-first';
  const previous = button(tools, 'previous', () => changeStep(Math.max(0, Math.ceil(position - 1e-8) - 1)));
  previous.id = 'step-previous';
  const next = button(tools, 'next', () => nextStep());
  next.id = 'step-next';
  // "Play through" turns into "Stop" only while playing through, not for the move of one "Next".
  const playingThrough = () => playing && through;
  const play = button(tools, 'play', () => playingThrough() ? pause() : startPlaying());
  play.id = 'step-play';
  actionIcon(first, 'first', 'first');
  actionIcon(previous, 'previous', 'previous');
  actionIcon(next, 'next', 'next', true);
  const playLabel = actionIcon(play, 'play', 'play').label;
  const stepReason = el('div', 'control-reason step-reason', stepsPanel);
  stepReason.id = 'step-reason';
  [first, previous, next, play].forEach(node => node.setAttribute('aria-describedby', stepReason.id));
  const guide = el('div', 'start-guide', stepsPanel), initialGuide = el('p', '', guide);
  guide.prepend(stepReason);
  words(initialGuide, ui().guide);
  // Shown with the first view only; at the last step, "Start" is named in the step text.
  const startGuide = words(el('p', '', guide), 'guideStart');
  const stepLayout = el('div', 'step-layout', stepsPanel), info = el('div', 'step-info', stepLayout);
  info.setAttribute('aria-live', 'polite');
  info.setAttribute('aria-atomic', 'true');
  const infoContent = el('div', 'step-info-content', info);
  // The longer text of the step sits under the tiles; a link beside the step
  // number goes there, and a link above that text comes back.
  const stepHead = el('div', 'step-head', infoContent), stepTitle = el('h2', '', stepHead);
  stepTitle.id = 'step-title';
  stepTitle.tabIndex = -1;
  const bodyLink = words(el('a', 'step-body-link', stepHead), 'stepBodyLink');
  bodyLink.href = '#step-body';
  const crossingCopy = el('div', 'crossing-copy', infoContent);
  // Hidden copies of every step's lines keep the room for the tallest one.
  let infoMeasures = [];
  function buildMeasures() {
    infoMeasures.forEach(measure => { forget(measure.block); measure.block.remove(); });
    infoMeasures = knot.steps.map(() => {
      const block = el('div', 'step-info-measure', info);
      block.setAttribute('aria-hidden', 'true');
      const head = el('div', 'step-head', block), title = el('h2', '', head);
      words(el('span', 'step-body-link', head), 'stepBodyLink');
      return { block, title, copy: el('div', 'crossing-copy-measure', block) };
    });
  }
  // Drops the bindings of nodes that are about to be removed.
  function forget(host) {
    bindings.delete(host);
    host.querySelectorAll('*').forEach(node => bindings.delete(node));
  }
  buildMeasures();
  const column = el('div', 'figure-column', stepLayout);
  const stepStage = stage(column, 'steps', 0);
  controls(column, 'steps');
  const sequence = el('section', 'sequence', stepLayout);
  words(el('h2', '', sequence), 'sequenceTitle');
  const sequenceHint = words(el('p', 'sequence-hint', sequence), 'sequenceHint');
  sequenceHint.id = 'sequence-hint';
  const emptySequence = el('div', 'sequence-empty', sequence);
  words(el('p', '', emptySequence), 'sequenceEmpty');
  words(el('p', '', emptySequence), 'sequenceStarts');
  const groups = el('div', 'sequence-groups', sequence), tileButtons = [];
  const reading = el('div', 'sequence-reading', sequence);
  // The tiles follow each rope of the knot: the bowline's one rope in two
  // groups on either side of the main loop, or the two ends of a square knot.
  function buildTiles() {
    forget(groups);
    forget(reading);
    groups.replaceChildren();
    reading.replaceChildren();
    tileButtons.length = 0;
    ui().groups.forEach((group, groupIndex) => {
      if (group.divider) words(el('p', 'loop-divider', groups), group.divider);
      words(el('p', 'sequence-label', groups), group.key);
      const holder = el('ol', 'sequence-tiles', groups);
      for (let index = 0; index < group.size; index++) {
        const item = el('li', '', holder);
        const node = button(item, 'over', () => pick('steps', Number(node.dataset.crossing)));
        bindings.delete(node);
        node.replaceChildren();
        node.className = 'sequence-tile';
        const number = el('span', 'tile-number', node), word = el('span', 'tile-word', node);
        node.addEventListener('keydown', event => {
          if (event.key === 'Escape') { clearPick('steps'); event.preventDefault(); }
        });
        tileButtons.push({ node, item, number, word, group: groupIndex, index });
      }
    });
    ui().reading.forEach(key => words(el('p', '', reading), key));
  }
  buildTiles();
  const stepBodyBox = el('div', 'step-body', stepLayout), safety = el('div', 'safety', stepLayout);
  stepBodyBox.id = 'step-body';
  const bodyBack = words(el('a', 'step-body-back', stepBodyBox), 'stepBodyBack');
  bodyBack.href = '#step-title';
  const stepBody = el('div', 'step-body-text', stepBodyBox);
  stepBody.setAttribute('aria-live', 'polite');
  // Each link moves to the other place without a jump in reduced motion, and
  // puts the keyboard focus there.
  function jumpTo(target, focus) {
    target.scrollIntoView({ block: 'start', behavior: reduced.matches ? 'instant' : 'smooth' });
    focus.focus({ preventScroll: true });
  }
  bodyLink.addEventListener('click', event => { event.preventDefault(); jumpTo(stepBodyBox, bodyBack); });
  bodyBack.addEventListener('click', event => { event.preventDefault(); jumpTo(info, stepTitle); });
  [1, 2, 3].forEach(n => words(el('p', '', safety), `safety${n}`));
  stepsPanel.append(about);
  const comparePanel = document.getElementById('panel-compare');
  // A knot without forms to compare (the handcuff knot) shows only this note in Compare.
  const compareEmpty = el('div', 'compare-empty panel-prose', comparePanel);
  compareEmpty.id = 'compare-empty';
  const compareChoice = el('div', 'compare-choice', comparePanel);
  // Right under the row of knots, why a knot cannot be chosen in Compare.
  const choiceNote = words(el('p', 'knot-choice-note', compareChoice), 'compareChoiceNote');
  choiceNote.id = 'knot-choice-note';
  words(el('p', 'small-label', compareChoice), 'compareChoice');
  const compareChoices = el('div', 'choices', compareChoice);
  let variantButtons = [];
  function buildVariants() {
    forget(compareChoices);
    compareChoices.replaceChildren();
    variantButtons = ui().shapes.map(shape => {
      const node = button(compareChoices, ui().shapeKeys[shape], () => { variant = shape; requestRender(); });
      node.dataset.variant = shape;
      return node;
    });
  }
  buildVariants();
  // What the numbers on the other form mean, and the cowboy bowline's other name.
  const compareAbout = el('div', 'compare-about panel-prose', compareChoice);
  // Other tools on the same theme, written like the related tools on the cards.
  const compareRelated = el('div', 'card-sources card-related compare-related', compareChoice);
  words(el('p', 'related-title', compareRelated), 'relatedTitle');
  const compareRelatedLinks = el('div', '', compareRelated);
  const localTabs = el('div', 'compare-local-tabs', comparePanel);
  const localButtons = [ui().standard, 'compareOther'].map((key, index) => {
    const node = button(localTabs, key, () => { localFigure = index; requestRender(); });
    node.dataset.figure = index;
    return node;
  });
  const figures = el('div', 'compare-figures', comparePanel);
  const compareFigures = [0, 1].map(index => {
    const parent = el('div', 'compare-figure', figures), title = el('h2', 'figure-title', parent);
    const item = stage(parent, 'compare', index);
    // Under the other form, the order its crossings form in when it is tied.
    const order = el('p', 'compare-order', parent);
    order.hidden = !index;
    return { parent, title, stage: item, order };
  });
  const pickRow = el('div', 'pick-row', comparePanel);
  words(el('span', 'small-label', pickRow), 'pickTitle');
  let pickButtons = [];
  function buildPicks() {
    pickButtons.forEach(node => node.remove());
    pickButtons = Array.from({ length: knot.crossings.length }, (_, i) => {
      const node = button(pickRow, 'pickLabel', () => pick('compare', i + 1), { n: i + 1 });
      bindings.delete(node);
      node.textContent = String(i + 1);
      node.dataset.crossing = i + 1;
      node.addEventListener('keydown', event => {
        if (event.key === 'Escape') { clearPick('compare'); event.preventDefault(); }
      });
      return node;
    });
  }
  buildPicks();
  controls(comparePanel, 'compare');
  function pause() {
    playing = false;
    animation = null;
    cancelAnimationFrame(playRequest);
    playRequest = 0;
    requestRender();
  }
  function changeStep(value) {
    pause();
    position = value;
    pristine = false;
    stopped = true;
    states.steps.picked = null;
    states.steps.spread = false;
    requestRender();
  }
  function startPlaying() {
    // A move started by "Next" carries on into playing through.
    if (playing && animation && !through) { through = true; requestRender(); return; }
    if (pristine || position >= lastStep()) position = 0;
    pristine = false;
    stopped = false;
    playing = true;
    through = true;
    states.steps.picked = null;
    states.steps.spread = false;
    animation = { from: position, to: Math.min(lastStep(), Math.floor(position) + 1), began: performance.now() + 800 };
    requestRender();
    playRequest = requestAnimationFrame(playTick);
  }
  // Pressed while the rope is moving, "Next" finishes that move at once and
  // goes on to the following step, so every press counts as one step.
  function nextStep() {
    if (animation && performance.now() >= animation.began && position < animation.to) position = animation.to;
    pause();
    pristine = false;
    states.steps.picked = null;
    states.steps.spread = false;
    if (position >= lastStep()) { changeStep(lastStep()); return; }
    const to = Math.min(lastStep(), Math.floor(position + 1e-8) + 1);
    if (reduced.matches) { changeStep(to); return; }
    stopped = false;
    playing = true;
    through = false;
    animation = { from: position, to, began: performance.now() };
    playRequest = requestAnimationFrame(playTick);
    requestRender();
  }
  function playTick(now) {
    if (!playing || !animation) return;
    const a = animation, end = frameAt(a.to), start = frameAt(a.from);
    const growth = Math.abs(end.points[end.points.length - 1].len - start.points[start.points.length - 1].len);
    const duration = Math.max(1200, Math.min(2400, 1200 + growth * 2));
    if (now >= a.began) {
      if (reduced.matches) position = a.to;
      else position = a.from + (a.to - a.from) * Math.min(1, (now - a.began) / duration);
      requestRender();
      if (position >= a.to) {
        if (a.to === lastStep() || !through) { playing = false; animation = null; stopped = true; requestRender(); return; }
        animation = { from: a.to, to: a.to + 1, began: now + (reduced.matches ? 2500 : 800) };
      }
    }
    playRequest = requestAnimationFrame(playTick);
  }
  // The free ends of the working parts: one for the bowline, two for a square knot.
  function freeTips(frame) {
    return frame.lines.flatMap(line => {
      const points = line.points, ends = [];
      if (points.at(-1).role === 'working') ends.push({ rope: line.id, point: points.at(-1) });
      if (points[0].role === 'working') ends.push({ rope: line.id, point: points[0] });
      return ends;
    });
  }
  function reefNotes(frame, compare) {
    const tips = freeTips(frame), line = id => frame.lines.find(item => item.id === id).points;
    // In Compare, each figure names its two tails, so the thief knot shows them on opposite corners.
    if (compare) return tips.map(({ point }) => ({ x: point.x + (point.x < 175 ? -40 : 40), y: point.y + 30,
      key: 'roleTail', anchor: point }));
    if (currentStep() >= lastStep()) return [];
    const names = tips.map(({ rope, point }) => ({ x: point.x + (rope === 'a' ? 30 : -30), y: point.y - 40,
      key: rope === 'a' ? 'labelEndA' : 'labelEndB', anchor: point }));
    // The standing parts run down to the parcel; name them where they leave the knot.
    // Any point along the straight run will do; the label picks one its line can reach.
    const roots = id => [2.6, 2.2, 3, 1.8].map(u => C.atU(line(id), u));
    return names.concat({ x: 230, y: 430, key: 'labelRootA', anchor: roots('a')[0], anchors: roots('a') },
      { x: 120, y: 430, key: 'labelRootB', anchor: roots('b')[0], anchors: roots('b') });
  }
  // The handcuff knot names its two loops; the arrowheads name its two ends.
  function handcuffNotes(frame) {
    const step = currentStep();
    if (step === 0 || step >= lastStep()) return [];
    const at = u => C.atU(frame.points, u), notes = [];
    if (step <= 3) {
      notes.push({ x: 30, y: 60, key: 'labelLeftLoop', anchor: at(18), anchors: [18, 17, 19, 16].map(at) });
      if (step >= 2) notes.push({ x: 320, y: 60, key: 'labelRightLoop', anchor: at(27), anchors: [27, 26, 28, 25].map(at) });
      return notes;
    }
    return [{ x: 40, y: 60, key: 'labelLeftLoop', anchor: at(35), anchors: [35, 34, 36, 33].map(at) },
      { x: 310, y: 60, key: 'labelRightLoop', anchor: at(10), anchors: [10, 11, 9, 12].map(at) }];
  }
  function annotations(frame, compare, shape) {
    if (knot.id === 'reef') return reefNotes(frame, compare);
    if (knot.id === 'handcuff') return handcuffNotes(frame);
    const at = u => frame.points.find(point => point.u >= u) || frame.points[frame.points.length - 1];
    const tail = frame.points[frame.points.length - 1];
    // Any point along the main loop will do; the label picks one its leader can reach.
    const loop = [21, 19, 17, 16, 15, 20, 22].map(at);
    if (compare && shape === 'cowboy') return [
      { x: 90, y: 315, key: 'roleMainLoop', anchor: loop[0], anchors: loop },
      { x: 238, y: 315, key: 'tailDiffersLabel', anchor: tail, ring: 20 }
    ];
    if (compare && variant === 'cowboy') return [
      { x: 238, y: 315, key: 'roleMainLoop', anchor: loop[0], anchors: loop },
      { x: 90, y: 315, key: 'tailDiffersLabel', anchor: tail, ring: 20 }
    ];
    if (compare) return [{ x: 235, y: 310, key: 'partToLoop', anchor: at(16) },
      { x: 130, y: 65, key: 'partPulling', anchor: at(2) }];
    const step = currentStep();
    // Name the free ends (the top of the standing part, the tip of the working
    // end) so each leader reaches its rope without crossing another strand.
    const names = [{ x: 57, y: 58, key: 'partStanding', anchor: at(1.1) }];
    if (step < 5) names.push({ x: 286, y: 337, key: 'partWorking', anchor: tail });
    // Step 0 draws the short still rope, whose bottom bend (u 8) becomes the main loop.
    if (step === 0) return names.concat({ x: 175, y: 390, key: 'labelFutureLoop', anchor: at(8) });
    if (step === 1) return names.concat({ x: 240, y: 185, key: 'labelTwist', anchor: frame.crossings[0] },
      { x: 90, y: 333, key: 'partToLoop', anchor: at(16) }, { x: 90, y: 100, key: 'partPulling', anchor: at(2) });
    if (step === 4) return names.concat({ x: 165, y: 360, key: 'labelInside', anchor: { x: 165, y: 360, z: 0 } },
      { x: 32, y: 360, key: 'labelOutside', anchor: { x: 32, y: 360, z: 0 } });
    if (step === 5) {
      if (position >= 5 && !looseEnd) return [];
      const [upper, lower] = holdPoints(frame);
      return [{ x: upper.x - 48, y: upper.y, key: 'labelHold', anchor: upper },
        { x: lower.x + 48, y: lower.y + 30, key: 'labelHold', anchor: lower },
        { x: upper.x - 42, y: upper.y - 70, key: 'labelPull', anchor: { x: upper.x, y: upper.y - 75, z: upper.z } }];
    }
    return names;
  }
  function holdPoints(frame) {
    const at = u => frame.points.find(p => p.u >= u);
    const upper = at(2), loop = at(22), tail = at(35.7);
    return [upper, { x: (loop.x + tail.x) / 2, y: (loop.y + tail.y) / 2, z: 0,
      r: Math.max(20, Math.hypot(loop.x - tail.x, loop.y - tail.y) / 2 + 10) }];
  }
  function renderStage(item, frame) {
    const state = states[item.tab], compare = item.tab === 'compare', shape = frame.shape;
    const view = C.classifyView(state, state.dragging), actualDraw = available ? draw : 'illust';
    const ended = !compare && position >= lastStep();
    const guides = !compare && stopped && !playing && !ended && !pristine
      ? frame.crossings.filter(c => knot.steps[currentStep()].passes.some(p => p.crossing === c.id))
        .map(c => ({ x: c.x, y: c.y, r: 18 })) : [];
    if (guides.length) {
      ui().ranges[currentStep()].forEach(([rope, from, to]) => {
        let points = [];
        frame.lines.find(line => line.id === rope).points.filter(p => p.u >= from && p.u <= to).forEach(p => {
          const gap = frame.crossings.some(c => c.under.rope === rope && Math.abs(c.under.len - p.len) < c.gap / 2);
          if (gap) { if (points.length > 1) guides.push({ points }); points = []; }
          else points.push(p);
        });
        if (points.length > 1) guides.push({ points });
      });
    }
    // Beside the cowboy bowline, the tail of each form is ringed in the color of
    // the differences: it is where the two forms part (inside or outside the main loop).
    if (compare && knot.id === 'bowline' && (shape === 'cowboy' || variant === 'cowboy')) {
      const tail = frame.points[frame.points.length - 1];
      guides.push({ x: tail.x, y: tail.y, r: 20, differs: true });
    }
    const arrows = [];
    if (!compare && ui().hold && currentStep() === lastStep() && (!ended || looseEnd)) {
      const [upper, lower] = holdPoints(frame);
      guides.push({ ...upper, r: 15 }, lower);
      arrows.push({ from: [upper.x, upper.y - 20], to: [upper.x, upper.y - 75] });
    }
    const differs = compare ? compareDiffers() : [];
    const opts = { ...state, draw: actualDraw, post, postLabels: !ui().postOn, numbers: numbers && !ended, compare, strands,
      guidesFaint: !compare && !!state.picked,
      differences: frame.crossings.filter(c => differs.includes(c.number)).map(c => c.id),
      tipTexts: knot.id === 'reef' ? Object.fromEntries(['a', 'b'].map(rope => [rope, {
        text: M.t(rope === 'a' ? 'labelTipA' : 'labelTipB', {}, lang), short: M.t(rope === 'a' ? 'labelEndA' : 'labelEndB', {}, lang)
      }])) : knot.id === 'handcuff' ? {
        'main:start': { text: M.t('labelTipLeft', {}, lang), short: M.t('labelEndLeft', {}, lang) },
        main: { text: M.t('labelTipRight', {}, lang), short: M.t('labelEndRight', {}, lang) } } : {},
      annotations: annotations(frame, compare, shape).map(note => ({ ...note, text: M.t(note.key, {}, lang), world: true })), guides,
      arrows,
      texts: { ...Object.fromEntries(['labelTip', 'labelTipShort', 'labelFrontViewer', 'differsLabel'].map(key => [key, M.t(key, {}, lang)])),
        labelPost: M.t(ui().post, {}, lang) } };
    if (item.host.getBoundingClientRect().width > 0) item.renderer.render(frame, opts);
    Object.assign(item.host.dataset, {
      step: compare ? String(looseStep()) : String(currentStep()), position: String(position), shape, view, draw: actualDraw,
      post: post ? 'on' : 'off', numbers: numbers && !ended ? 'on' : 'off', turn: state.turn, tilt: state.tilt,
      crossingCount: frame.crossings.length, crossings: frame.crossings.length, sequence: frame.sequence,
      available: String(available), strands: String(strands), picked: state.picked || '',
      differs: differs.length ? '1' : '0', spread: state.spread ? 'on' : 'off', knot: knot.id
    });
    const stepName = compare ? M.t(ui().name, {}, lang)
      : M.t(currentStep() ? ui().stepNumber : ui().ready, { n: currentStep() }, lang);
    item.host.setAttribute('aria-label', M.t(available ? 'stageLabel' : 'stageStaticLabel', {
      step: stepName, view: M.t(viewKey(view), {}, lang), draw: M.t(actualDraw === 'real' ? 'drawReal' : 'drawIllust', {}, lang)
    }, lang));
    item.hint.hidden = hintSeen || !available || (compare && item.shapeIndex === 1);
    words(item.hint, touch ? 'hintTouch' : 'hintMouse');
  }
  function renderControls(tab) {
    const group = viewGroups[tab], state = states[tab], view = C.classifyView(state, state.dragging);
    const ended = tab === 'steps' && position >= lastStep(), actualDraw = available ? draw : 'illust';
    words(group.badge, 'viewNow', { view: M.t(viewKey(view), {}, lang) });
    group.buttons.forEach(({ node, view: name, key, turn, tilt }) => {
      node.setAttribute('aria-label', M.t(key, {}, lang));
      // A button shows as chosen whenever the badge names its side ("Now: Right" after a side view).
      node.setAttribute('aria-pressed', String(view === name && !state.dragging));
      disable(node, !available && !['front', 'back'].includes(name));
    });
    group.arrows.forEach(({ node, key, tilt }) => {
      node.setAttribute('aria-label', M.t(`${key}Label`, {}, lang));
      node.title = M.t(key, {}, lang);
      disable(node, !available || (tilt < 0 && state.tilt <= -60) || (tilt > 0 && state.tilt >= 60));
    });
    words(group.spread, state.spread ? 'unspread' : 'spread');
    disable(group.spread, !available || ended || ['front', 'back'].includes(view));
    const reasonKeys = [];
    if (!available) reasonKeys.push('statusUnavailable');
    else {
      if (ended) reasonKeys.push(looseEnd ? 'disabledSpreadFinal' : 'disabledSpreadTight');
      else if (['front', 'back'].includes(view)) reasonKeys.push('disabledSpreadFlat');
      if (state.tilt >= 60) reasonKeys.push('disabledTiltAbove');
      if (state.tilt <= -60) reasonKeys.push('disabledTiltBelow');
    }
    paragraphs(group.turnReason, reasonKeys.flatMap(key => M.t(key, {}, lang)));
    group.retry.hidden = available;
    group.turnReason.classList.toggle('is-quiet', !reasonKeys.length);
    words(group.numberReason, ended && looseEnd ? 'disabledFallbackNumbers' : 'disabledNumbers');
    group.numberReason.classList.toggle('is-quiet', !ended);
    group.numberReason.setAttribute('aria-hidden', String(!ended));
    group.toggles.forEach(({ node, name }) => {
      node.setAttribute('aria-label', M.t(name === 'draw' ? 'drawLabel' : `${name}Label`, {}, lang));
      node.setAttribute('aria-checked', String(name === 'draw' ? actualDraw === 'real' : name === 'post' ? post : numbers));
      disable(node, name === 'draw' ? !available : name === 'numbers' && ended);
    });
    group.picked.classList.toggle('is-empty', !state.picked || ended);
    disable(group.side, !available || ended || !state.picked);
    let sentences = M.describeDisplay({ ...state, view, tab, draw: actualDraw, touch, numbers: numbers && !ended,
      notice: ended && state.notice === 'hidden' ? '' : state.notice,
      tightened: ended && !looseEnd, nearSide: !ended && C.nearSide(state), unavailable: !available,
      postKey: ui().statusPost }, lang);
    // Why the figure cannot be turned is said once, under the turning buttons.
    if (!available) {
      sentences = [];
      if (view === 'back') sentences.push(...M.t('statusBack', {}, lang));
      if (ended && !looseEnd) sentences.push(...M.t('statusTight', {}, lang));
    }
    if (ended && looseEnd) sentences.unshift(M.t('fallbackNote', {}, lang));
    const signature = sentences.join('\n');
    if (signature !== group.statusText) { paragraphs(group.status, sentences); group.statusText = signature; }
  }
  function renderSteps() {
    const step = currentStep(), ended = position >= lastStep();
    const frame = frameAt(ended && looseEnd ? looseStep() : position, 'standard', states.steps.spread);
    renderStage(stepStage, frame);
    renderControls('steps');
    words(playLabel, playingThrough() ? 'stop' : 'play');
    play.querySelector('path').setAttribute('d', playingThrough() ? 'M5 4h5v16H5z M14 4h5v16h-5z' : 'M6 4l12 8-12 8z');
    // Mirror the visible (or sr-only) label text onto title so mouse-hover
    // tooltips keep matching the current language and play/stop state.
    first.title = M.t('first', {}, lang);
    previous.title = M.t('previous', {}, lang);
    next.title = M.t('next', {}, lang);
    play.title = M.t(playingThrough() ? 'stop' : 'play', {}, lang);
    disable(first, position <= 0 && !playing);
    disable(previous, position <= 0);
    disable(next, position >= lastStep());
    disable(play, position >= lastStep());
    words(stepReason, ended ? 'disabledLastStep' : position <= 0 ? 'disabledFirstStep' : 'stepActionHint');
    stepReason.classList.toggle('is-quiet', pristine || (position > 0 && !ended));
    stepReason.setAttribute('aria-hidden', String(pristine || (position > 0 && !ended)));
    [initialGuide, startGuide].forEach(node => {
      node.classList.toggle('is-quiet', !pristine);
      node.setAttribute('aria-hidden', String(!pristine));
    });
    words(stepTitle, step ? ui().stepNumber : ui().ready, { n: step });
    words(sequenceHint, ended ? (looseEnd ? 'sequenceFallbackHint' : 'sequenceTightHint') : 'sequenceHint');
    const copy = stepLines(step);
    const infoKey = `${knot.id}:${step}:${lang}`;
    if (crossingCopy.dataset.content !== infoKey) { paragraphs(crossingCopy, copy); crossingCopy.dataset.content = infoKey; }
    const passes = knot.steps[step].passes, passing = passes.findIndex(pass => !frame.crossings.some(c => c.id === pass.crossing));
    const currentLine = stepRows(step).of[passing < 0 ? passes.length - 1 : passing];
    Array.from(crossingCopy.children).forEach((node, index) => {
      node.classList.toggle('is-current', playing && index === currentLine);
    });
    emptySequence.hidden = frame.crossings.length > 0;
    groups.hidden = !emptySequence.hidden;
    const groupEntries = ui().groups.map(group => (frame.sequences[group.rope] || [])
      .filter(p => (group.from === undefined || p.u >= group.from) && (group.to === undefined || p.u < group.to)));
    tileButtons.forEach(({ node, item, number, word, group, index }) => {
      const pass = groupEntries[group][index];
      item.hidden = !pass;
      if (!pass) return;
      node.dataset.crossing = pass.number;
      node.dataset.over = String(pass.over);
      text(number, pass.number);
      words(word, pass.over ? 'over' : 'under');
      node.setAttribute('aria-label', M.t(pass.over ? 'tileOver' : 'tileUnder', { n: pass.number }, lang));
      node.setAttribute('aria-pressed', String(states.steps.picked === pass.number));
      disable(node, ended);
      node.setAttribute('aria-describedby', 'sequence-hint');
    });
    if (stepBody.dataset.content !== infoKey) {
      const sentences = M.t(`${knot.steps[step].textKey}Body`, {}, lang).slice();
      if (reduced.matches) sentences.push(M.t('motionNotice', {}, lang));
      paragraphs(stepBody, sentences);
      stepBody.dataset.content = infoKey;
    }
  }
  // The crossings whose over and under differ from the standard form, worked out from the data.
  const differCache = new Map();
  function compareDiffers() {
    const key = `${knot.id}:${variant}`;
    if (!differCache.has(key)) {
      differCache.set(key, C.compareCrossings(frameAt(looseStep()), frameAt(looseStep(), variant)).differs);
    }
    return differCache.get(key);
  }
  // The lines of a step: one per crossing it makes, with the subject passing over or under.
  // Neighboring crossings that read the same share one line; `of` maps each pass to its line.
  function stepRows(step) {
    const full = frameAt(looseStep());
    const items = knot.steps[step].passes.map(pass => {
      const number = full.crossings.find(c => c.id === pass.crossing).number;
      return { pass, number, over: ui().overs.includes(number) };
    });
    return M.crossingLines(items, lang);
  }
  function stepLines(step) {
    const copy = stepRows(step).lines.slice();
    if (step === lastStep()) copy.push(M.t('stepDone', {}, lang));
    return copy;
  }
  function renderCompare() {
    const none = !ui().shapes.length;
    compareEmpty.hidden = !none;
    [compareChoice, localTabs, figures, pickRow, viewGroups.compare.root].forEach(node => { node.hidden = none; });
    if (none) { paragraphs(compareEmpty, M.t('compareNone', { name: M.t(ui().name, {}, lang) }, lang)); return; }
    variantButtons.forEach(node => node.setAttribute('aria-pressed', String(node.dataset.variant === variant)));
    localButtons.forEach((node, index) => node.setAttribute('aria-pressed', String(index === localFigure)));
    paragraphs(compareAbout, ui().compareAbout(variant).flatMap(key => M.t(key, {}, lang)));
    const related = ui().related ? ui().related(variant) : [];
    compareRelated.hidden = !related.length;
    if (compareRelatedLinks.dataset.links !== JSON.stringify(related)) {
      compareRelatedLinks.dataset.links = JSON.stringify(related);
      forget(compareRelatedLinks);
      compareRelatedLinks.replaceChildren();
      related.forEach(([key, href]) => {
        const link = words(el('a', '', compareRelatedLinks), key);
        link.href = href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      });
    }
    compareFigures.forEach(({ parent, title, stage: item, order }, index) => {
      parent.classList.toggle('is-small-hidden', index !== localFigure);
      words(title, index ? 'compareTitle' : ui().standard, { name: M.t(ui().shapeKeys[variant], {}, lang) });
      const shape = index ? variant : 'standard';
      parent.dataset.shape = shape;
      parent.dataset.differs = compareDiffers().length ? '1' : '0';
      const frame = frameAt(looseStep(), shape, states.compare.spread);
      renderStage(item, frame);
      order.hidden = !index || !ui().order;
      if (!index || !ui().order) return;
      const numbers = C.tyingOrder(frame);
      order.dataset.order = numbers.join(',');
      text(order, numbers.every((number, at) => number === at + 1) ? M.t('compareOrderSame', {}, lang)
        : M.t('compareOrder', { order: numbers.join('→') }, lang));
    });
    pickButtons.forEach((node, index) => {
      node.setAttribute('aria-label', M.t('pickLabel', { n: index + 1 }, lang));
      node.setAttribute('aria-pressed', String(states.compare.picked === index + 1));
    });
    renderControls('compare');
  }
  function render() {
    if (!lang) return;
    // In Compare, a knot with nothing to compare cannot be chosen.
    knotButtons.forEach(node => {
      const none = active === 'compare' && !KNOT_UI[node.dataset.knot].shapes.length;
      disable(node, none);
      if (none) node.setAttribute('aria-describedby', choiceNote.id); else node.removeAttribute('aria-describedby');
    });
    // With the handcuff knot itself chosen, the note in the panel says the same.
    choiceNote.hidden = !knotButtons.some(node => !KNOT_UI[node.dataset.knot].shapes.length);
    if (!ui().shapes.length) knotButtons.forEach(node => {
      if (node.getAttribute('aria-disabled') === 'true') node.setAttribute('aria-describedby', compareEmpty.id);
    });
    if (active === 'steps') renderSteps();
    if (active === 'compare') renderCompare();
  }
  function selectTab(name) {
    releaseDisclosureSpace();
    choice.hidden = !['steps', 'compare'].includes(name);
    if (name === active) return;
    cancelAnimationFrame(turnAnimation);
    turnAnimation = 0;
    stages.forEach(item => item.cancel());
    extraPanels.cancel();
    if (active === 'steps') { pause(); position = Math.floor(position); }
    if (states[active]) states[active] = freshView();
    active = name;
    ids.forEach(id => {
      const node = document.getElementById(id), selected = id === name;
      node.setAttribute('aria-selected', String(selected));
      node.tabIndex = selected ? 0 : -1;
      document.getElementById(`panel-${id}`).hidden = !selected;
    });
    render();
    extraPanels.render();
  }
  ids.forEach((id, index) => {
    const node = document.getElementById(id);
    node.addEventListener('click', () => selectTab(id));
    node.addEventListener('keydown', event => {
      let nextIndex;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % ids.length;
      if (event.key === 'ArrowLeft') nextIndex = (index + ids.length - 1) % ids.length;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = ids.length - 1;
      if (nextIndex === undefined) return;
      event.preventDefault();
      selectTab(ids[nextIndex]);
      document.getElementById(ids[nextIndex]).focus({ preventScroll: true });
    });
  });
  function renderLanguage() {
    lang = I.lang;
    bindings.forEach(({ key, values }, node) => text(node, M.t(key, values, lang)));
    words(document.getElementById('theme'), document.documentElement.dataset.theme === 'dark' ? 'themeLight' : 'themeDark');
    renderKnotText();
    render();
    extraPanels.render();
    if (panelHeights) panelHeights.measure();
  }
  document.getElementById('language').addEventListener('click', () => {
    I.set(document, lang === 'ja' ? 'en' : 'ja');
    renderLanguage();
  });
  document.getElementById('theme').addEventListener('click', () => {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('ropework-crossing-trainer.theme', theme); } catch (_) { /* Optional preference. */ }
    words(document.getElementById('theme'), theme === 'dark' ? 'themeLight' : 'themeDark');
    render();
    extraPanels.render();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pause();
      position = Math.floor(position);
      stages.forEach(item => item.cancel());
      extraPanels.cancel();
    }
  });
  window.addEventListener('resize', requestRender);
  I.init(document);
  lang = I.lang;
  // The parts of the page that follow the chosen knot.
  function renderKnotText() {
    knotButtons.forEach(node => node.setAttribute('aria-pressed', String(node.dataset.knot === knot.id)));
    let closing = [];
    aboutSections.forEach(({ name, body }) => {
      const key = knot.about[name], notes = M.has(key + 'Note') ? M.t(key + 'Note', {}, lang) : [];
      if (name === 'cautions') closing = notes;
      bulletList(body, M.t(key, {}, lang), name === 'cautions' ? [] : notes);
    });
    paragraphs(aboutEnd, closing);
    aboutEnd.hidden = !closing.length;
    referenceLink.hidden = !knot.about.genre;
    caution.hidden = !ui().caution;
    if (ui().caution) paragraphs(cautionText, M.t(ui().caution, {}, lang));
    cautionNote.hidden = !ui().cautionNote;
    if (ui().cautionNote) text(cautionNote, M.t(ui().cautionNote, {}, lang));
    infoMeasures.forEach((measure, step) => {
      words(measure.title, step ? ui().stepNumber : ui().ready, { n: step });
      paragraphs(measure.copy, stepLines(step));
    });
  }
  function setKnot(id) {
    if (id === knot.id) return;
    pause();
    cancelAnimationFrame(turnAnimation);
    turnAnimation = 0;
    stages.forEach(item => item.cancel());
    const postBefore = Boolean(ui().postOn);
    knot = D.get(id);
    if (ui().postOn && !postBefore) { postElsewhere = post; post = true; }
    else if (!ui().postOn && postBefore) post = postElsewhere;
    position = looseStep();
    pristine = true;
    stopped = false;
    through = false;
    states.steps = freshView();
    states.compare = freshView();
    variant = ui().shapes[0];
    localFigure = 0;
    frameCache.clear();
    buildMeasures();
    buildTiles();
    buildVariants();
    buildPicks();
    words(initialGuide, ui().guide);
    words(localButtons[0], ui().standard);
    crossingCopy.dataset.content = '';
    stepBody.dataset.content = '';
    renderKnotText();
    // Keep the choice in the address: the bowline needs no field, so its address stays as before.
    try { history.replaceState(history.state, '', C.writeKnot(location.search, id) + location.hash); }
    catch (_) { /* Some file pages refuse a new address; the page still works. */ }
    render();
    if (panelHeights) panelHeights.measure();
  }
  function openCompareWith(shape) {
    if (!ui().shapes.includes(shape)) setKnot(D.knotIds.find(id => KNOT_UI[id].shapes.includes(shape)));
    variant = shape;
    selectTab('compare');
    requestRender();
    // Shift focus to the compare tab heading so screen readers hear the target,
    // and scroll so the heading is visible. preventScroll keeps the viewport
    // from jumping before the explicit scrollIntoView below.
    const heading = document.querySelector('#panel-compare h2, #panel-compare .panel-heading');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({ block: 'nearest' });
    }
  }
  const extraPanels = setupPanels({ words, text, paragraphs, el, button, svg, M, I, F,
    keepDisclosurePosition, selectTab, openCompareWith, reveal, getLang: () => lang });
  renderLanguage();
  document.querySelectorAll('details > summary').forEach(summary => {
    summary.parentElement.classList.add('accordion');
    summary.classList.add('accordion-summary');
    const existingHeading = summary.querySelector(':scope > h3');
    const heading = existingHeading || el(summary.classList.contains('card-summary') ? 'h4' : 'h2');
    heading.classList.add('accordion-heading');
    const content = el('span', 'accordion-label');
    content.append(...(existingHeading ? heading.childNodes : summary.childNodes));
    heading.append(content);
    summary.append(heading);
    const indicator = el('span', 'accordion-indicator');
    heading.append(indicator);
    const indicatorLabel = el('span', 'accordion-indicator-label', indicator);
    bindings.set(indicatorLabel, { key: 'accordionOpen', values: {} });
    const mark = svg('svg', { viewBox: '0 0 24 24', class: 'accordion-chevron',
      'aria-hidden': 'true', focusable: 'false' }, indicator);
    svg('path', { d: 'M5 8.5 12 15.5 19 8.5', fill: 'none', stroke: 'currentColor',
      'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, mark);
    const updateLabel = () => {
      const open = summary.parentElement.open;
      const binding = bindings.get(indicatorLabel);
      if (binding) binding.key = open ? 'accordionClose' : 'accordionOpen';
      I.setText(indicatorLabel, M.t(open ? 'accordionClose' : 'accordionOpen', {}, lang));
    };
    summary.addEventListener('click', event => {
      event.preventDefault();
      keepDisclosurePosition(() => { summary.parentElement.open = !summary.parentElement.open; });
      updateLabel();
    });
    summary.parentElement.addEventListener('toggle', updateLabel);
    updateLabel();
  });

  renderCompare();
  renderSteps();
  panelHeights = setupPanelHeights({ svg });

function setupPanelHeights({ svg }) {
  const panels = document.querySelector('.panels');
  const sections = Array.from(panels.children).filter(node => node.tagName === 'SECTION');
  const initialDetails = new Map(Array.from(panels.querySelectorAll('details')).map(node => [node, node.open]));
  const freehandRows = document.getElementById('freehand-crossings');
  const emptyState = new Map([freehandRows, freehandRows.previousElementSibling].map(node => [node, node.hidden]));
  const baseline = svg('svg', { class: 'panel-baseline', width: 1, height: 0,
    'aria-hidden': 'true', focusable: 'false' }, panels);
  let pending = 0;
  function measure() {
    const states = Array.from(initialDetails.keys()).map(node => [node, node.open]);
    const visibility = Array.from(emptyState.keys()).map(node => [node, node.hidden]);
    const top = scrollY, left = scrollX;
    // Measure the initial disclosures, never the expanded reference cards.
    // Restore their real state in the same task, before the next paint.
    panels.classList.add('is-measuring');
    initialDetails.forEach((open, node) => { node.open = open; });
    emptyState.forEach((hidden, node) => { node.hidden = hidden; });
    const height = Math.ceil(Math.max(...sections.map(node => node.getBoundingClientRect().height)));
    states.forEach(([node, open]) => { node.open = open; });
    visibility.forEach(([node, hidden]) => { node.hidden = hidden; });
    panels.classList.remove('is-measuring');
    baseline.setAttribute('height', String(height));
    panels.dataset.baselineHeight = String(height);
    if (scrollX !== left || scrollY !== top) window.scrollTo({ top, left, behavior: 'instant' });
  }
  function queueMeasure() {
    if (pending) cancelAnimationFrame(pending);
    pending = requestAnimationFrame(() => { pending = 0; measure(); });
  }
  window.addEventListener('resize', queueMeasure);
  if (document.fonts) document.fonts.ready.then(queueMeasure);
  measure();
  return { measure };
}

function setupPanels(ctx) {
  'use strict';
  const { el, svg, M, F, getLang } = ctx;
  const bindings = [];
  const tr = (key, values) => M.t(key, values || {}, getLang());
  const bind = (node, key, params, attribute) => {
    const apply = () => {
      const values = typeof params === 'function' ? params() : params;
      if (attribute) node.setAttribute(attribute, tr(key, values));
      else ctx.words(node, key, values);
    };
    bindings.push(apply);
    apply();
    return node;
  };
  const label = (tag, className, parent, key, params) => bind(el(tag, className, parent), key, params);
  const control = (parent, key, action, className, params) => {
    const node = ctx.button(parent, key, action, params);
    if (className) node.classList.add(...className.split(' '));
    bind(node, key, params);
    return node;
  };
  const sentenceBlock = (parent, getter, className = 'panel-prose') => {
    const host = el('div', className, parent);
    const count = Math.max(...M.LANGS.map(lang => getter(lang).length));
    const lines = Array.from({ length: count }, () => el('span', 'sentence', host));
    bindings.push(() => {
      const values = getter(getLang());
      lines.forEach((line, index) => {
        line.hidden = index >= values.length;
        if (!line.hidden) ctx.text(line, values[index]);
      });
    });
    return host;
  };
  const freehand = document.getElementById('panel-freehand');
  label('h2', 'panel-heading', freehand, 'tabFreehand');
  const question = el('div', 'panel-prose freehand-question', freehand);
  label('span', 'sentence', question, 'freehandQuestion');
  // The parts in reading order: buttons, frame, what the frame reports, the
  // check, the crossings, and the key to the marks. Wide screens put the check
  // beside the frame (style.css).
  const layout = el('div', 'freehand-layout', freehand);
  const bar = el('div', 'freehand-bar', layout);
  const exampleRow = el('div', 'panel-actions freehand-examples', bar);
  label('span', 'freehand-examples-label', exampleRow, 'freehandExamples');
  const exampleKeys = { overhand: 'exampleOverhand', 'figure-eight': 'exampleFigureEight', tangle: 'exampleTangle' };
  F.EXAMPLE_NAMES.forEach(name => {
    const node = control(exampleRow, exampleKeys[name], () => loadExample(name), 'freehand-example');
    node.dataset.example = name;
  });
  const tools = el('div', 'panel-actions freehand-tools', bar);
  let state = F.createState();
  let selected = null;
  let gesture = null;
  let frame = 0;
  let notice = [];
  // What the check shows besides the line: the example just loaded (until the
  // line changes), the move shown step by step, and the three-color paint.
  let loaded = null;
  let stepIndex = 0;
  let painted = false;
  let lastScale = 1;
  let cache = { state: null, scale: 0, result: null };
  // The result the check was last written from.
  let checked = null;
  const undo = control(tools, 'freehandUndo', () => {
    if (!state.history.length) return;
    cancel();
    state = F.undo(state);
    notice = [];
    changed();
    update();
  });
  undo.id = 'freehand-undo';
  bind(undo, 'freehandUndoLabel', null, 'aria-label');
  bind(undo, 'freehandUndoLabel', null, 'title');
  const clear = control(tools, 'freehandClear', () => {
    cancel();
    state = F.clear(state);
    notice = [];
    selected = null;
    changed();
    update();
  });
  clear.id = 'freehand-clear';
  const stageWrap = el('div', 'freehand-frame', layout);
  const stage = svg('svg', { id: 'freehand-stage', viewBox: '0 0 800 600', role: 'group' }, stageWrap);
  bind(stage, 'freehandLabel', null, 'aria-label');
  const drawing = svg('g', { class: 'freehand-drawing', 'aria-hidden': 'true' }, stage);
  const empty = el('div', 'freehand-empty panel-prose', stageWrap);
  label('span', 'sentence', empty, 'freehandEmpty1');
  label('span', 'sentence', empty, 'freehandEmpty2');
  // Notes that come and go sit under the frame, so the frame never moves.
  const below = el('div', 'freehand-below', layout);
  const tangleNote = el('div', 'panel-prose freehand-example-note', below);
  label('span', 'sentence', tangleNote, 'exampleTangleNote');
  const inputReasons = el('div', 'input-reasons control-reason', below);
  inputReasons.id = 'freehand-reasons';
  undo.setAttribute('aria-describedby', inputReasons.id);
  clear.setAttribute('aria-describedby', inputReasons.id);
  const noticeHost = el('div', 'freehand-notice panel-prose', below);
  noticeHost.id = 'freehand-notice';
  noticeHost.setAttribute('role', 'status');
  const noticeLines = [el('span', 'sentence', noticeHost), el('span', 'sentence', noticeHost)];
  // The key to the three colors, under the painted drawing.
  const swatches = el('ul', 'freehand-swatches', below);
  swatches.id = 'freehand-swatches';
  [1, 2, 3].forEach(n => {
    const item = el('li', 'freehand-swatch', swatches);
    el('span', `freehand-swatch-dot freehand-swatch-${n}`, item).setAttribute('aria-hidden', 'true');
    label('span', '', item, 'paintSwatch', { n });
  });
  const check = el('section', 'freehand-check', layout);
  check.id = 'freehand-check';
  const crossingBlock = el('div', 'freehand-crossing-block', layout);
  label('h3', '', crossingBlock, 'freehandCrossings');
  const noCrossings = label('p', '', crossingBlock, 'freehandNoCrossings');
  const list = el('ol', 'freehand-crossings', crossingBlock);
  list.id = 'freehand-crossings';
  const rows = [];
  const markKey = el('div', 'freehand-key', layout);
  label('p', 'freehand-legend', markKey, 'freehandLegend');
  const numberHelp = el('div', 'panel-prose freehand-number-help', markKey);
  label('span', 'sentence', numberHelp, 'freehandNumbers1');
  label('span', 'sentence', numberHelp, 'freehandNumbers2');
  label('span', 'sentence', numberHelp, 'freehandDirection');
  const verdictBox = el('div', 'freehand-verdict-box', check);
  label('h3', '', verdictBox, 'checkTitle');
  const verdict = el('p', 'freehand-verdict', verdictBox);
  verdict.id = 'freehand-verdict';
  verdict.setAttribute('role', 'status');
  const reasonBox = el('div', 'freehand-reason', check);
  label('h4', '', reasonBox, 'reasonTitle');
  const reasonText = el('div', 'panel-prose', reasonBox);
  reasonText.id = 'freehand-reason';
  // Three-coloring is offered right under the reason, not inside "Details".
  const paintTools = el('div', 'freehand-paint-tools', check);
  paintTools.id = 'freehand-paint-tools';
  const paintLead = el('div', 'panel-prose', paintTools);
  label('span', 'sentence', paintLead, 'paintLead');
  const paintButton = control(paintTools, 'paintToggle', () => {
    painted = !painted;
    renderCheck();
    queuePaint();
    ctx.reveal(stageWrap);
  }, 'freehand-paint-toggle');
  paintButton.id = 'freehand-paint';
  const paintNote = el('div', 'panel-prose freehand-paint-note', paintTools);
  label('span', 'sentence', paintNote, 'paintNote');
  const stepsBox = el('div', 'freehand-steps', check);
  stepsBox.id = 'freehand-steps';
  label('h4', '', stepsBox, 'stepsTitle');
  const stepsLead = el('div', 'panel-prose', stepsBox);
  label('span', 'sentence', stepsLead, 'stepsLead');
  const stepText = el('div', 'panel-prose freehand-step-text', stepsBox);
  stepText.id = 'freehand-step-text';
  stepText.setAttribute('aria-live', 'polite');
  const stepTools = el('div', 'freehand-step-tools', stepsBox);
  const previousStep = control(stepTools, 'stepsPrevious', () => moveStep(-1));
  previousStep.id = 'freehand-step-previous';
  const stepCount = el('span', 'freehand-step-count', stepTools);
  stepCount.id = 'freehand-step-count';
  const nextStep = control(stepTools, 'stepsNext', () => moveStep(1));
  nextStep.id = 'freehand-step-next';
  const details = el('details', 'freehand-details', check);
  details.id = 'freehand-details';
  label('h3', '', el('summary', '', details), 'detailsTitle');
  const detailsBody = el('div', 'freehand-details-body', details);
  const detailsText = el('div', 'freehand-details-text', detailsBody);
  detailsText.id = 'freehand-details-text';
  const detailsLead = el('div', 'panel-prose', detailsText);
  label('span', 'sentence', detailsLead, 'detailsLead1');
  label('span', 'sentence', detailsLead, 'detailsLead2');
  const detailsNote = el('div', 'panel-prose freehand-details-note', detailsText);
  const detailsList = el('ul', 'freehand-details-list', detailsText);
  const caveat = el('div', 'panel-prose freehand-caveat', check);
  ['freehandCaveat1', 'freehandCaveat2', 'freehandCaveat3', 'freehandCaveat4'].forEach(key => label('span', 'sentence', caveat, key));

  function sentences(host, values) {
    host.replaceChildren();
    values.forEach(value => ctx.text(el('span', 'sentence', host), value));
  }

  function analysis() {
    const rect = stage.getBoundingClientRect();
    if (rect.width > 0) lastScale = Math.round(rect.width / 8) / 100;
    if (cache.state !== state || cache.scale !== lastScale) {
      cache = { state, scale: lastScale, result: F.analyze(state.points, state.flips, { scale: lastScale }) };
    }
    return cache.result;
  }

  function reasonKeys(result) {
    const keys = {
      '0b': [['reason0b']],
      // Where the tool cannot decide: what happened, why that stops the check,
      // and what to do about it.
      1: [['reason1a'], ['reason1Why'], ['reason1b']],
      2: result.layering === 'earlier' ? [['reason2Earlier'], ['reason2EarlierOut']]
        : result.enclosed ? [['reason2Later'], ['reason2LaterIn1'], ['reason2LaterIn2']] : [['reason2Later'], ['reason2LaterOut']],
      3: result.enclosed === 'end' ? [['reason3End1'], ['reason3Mark'], ['reason3Why'], ['reason3End3']]
        : [['reason3Start1'], ['reason3Mark'], ['reason3Why'], ['reason3Start2']],
      4: [['reason4']],
      5: [['reason5a', { det: result.determinant }], ['reason5b']],
      6: [[result.moves.length ? 'reason6a' : 'reason6Kept', { n: result.remaining }], ['reason6b'], ['reason6c']],
      7: [['reason7a', { n: result.remaining }], ['reason7b'], ['reason7Why1'], ['reason7Why2']]
    }[result.order] || [];
    if (result.name && !result.enclosed) keys.push([result.name === 'trefoil' ? 'reasonTrefoil' : 'reasonFigureEight']);
    return keys;
  }

  // The details: why numbers are left out (as sentences), then the list of
  // "name: value" items; three-coloring carries its rule and meaning below.
  function detailParts(result) {
    if (result.order === '0b') return { notes: [['detailsNoCrossing']], items: [] };
    if (result.order === '1') return { notes: [['detailsTrouble']], items: [] };
    const items = [];
    if (result.moves.length) {
      const list = result.moves.map(move => tr(move.type === 'twist' ? 'detailsMoveTwist' : 'detailsMovePull',
        { a: move.crossings[0], b: move.crossings[1] })).join(' → ');
      items.push([['detailsSteps', { list }], ['detailsStepsMeaning']]);
    } else items.push([['detailsNone'], ['detailsStepsMeaning']]);
    if (result.enclosed) return { notes: [['detailsEnclosed']], items };
    items.push([['detailsRemaining', { n: result.remaining }]], [['detailsDeterminant', { det: result.determinant }]],
      [[result.tricolor ? 'detailsTricolorYes' : 'detailsTricolorNo'], ['detailsTricolorRule'], ['detailsTricolorMeaning']]);
    if (result.name) items.push([[result.name === 'trefoil' ? 'detailsNameTrefoil' : 'detailsNameFigureEight']]);
    return { notes: [], items };
  }

  function renderDetails(result) {
    const { notes, items } = detailParts(result);
    sentences(detailsNote, notes.map(([key, values]) => tr(key, values)));
    detailsNote.hidden = !notes.length;
    detailsList.replaceChildren();
    detailsList.hidden = !items.length;
    items.forEach(([[key, values], ...sub]) => {
      const item = el('li', '', detailsList);
      ctx.text(el('span', '', item), tr(key, values));
      if (!sub.length) return;
      const inner = el('ul', '', item);
      sub.forEach(([subKey]) => ctx.text(el('li', '', inner), tr(subKey)));
    });
  }

  function renderCheck() {
    const result = analysis(), drawingNow = Boolean(gesture && gesture.drawing);
    checked = result;
    const verdictKeys = { none: 'reason0a', untied: 'verdictUntied', knot: 'verdictKnot', unknown: 'verdictUnknown' };
    verdict.dataset.verdict = drawingNow ? 'drawing' : result.verdict;
    ctx.words(verdict, drawingNow ? 'verdictDrawing' : verdictKeys[result.verdict]);
    const reasons = drawingNow || result.verdict === 'none' ? [] : reasonKeys(result);
    reasonBox.hidden = !reasons.length;
    sentences(reasonText, reasons.map(([key, values]) => tr(key, values)));
    details.hidden = drawingNow || result.order === '0a';
    if (!details.hidden) renderDetails(result);
    // Painting is offered only when the line can be three-colored.
    const paintable = !details.hidden && result.tricolor === true && !result.enclosed;
    if (!paintable) painted = false;
    paintTools.hidden = !paintable;
    paintButton.setAttribute('aria-pressed', String(painted));
    paintNote.hidden = !painted;
    swatches.hidden = !painted;
    const steps = drawingNow ? [] : F.stepsOf(result);
    stepsBox.hidden = !steps.length;
    if (stepIndex >= steps.length) stepIndex = 0;
    if (steps.length) {
      const move = steps[stepIndex];
      sentences(stepText, [tr(move.type === 'twist' ? 'stepTwist' : 'stepPull',
        { n: stepIndex + 1, a: move.crossings[0], b: move.crossings[1] })]);
      ctx.words(stepCount, 'stepsCount', { n: stepIndex + 1, m: steps.length });
      previousStep.setAttribute('aria-disabled', String(stepIndex === 0));
      nextStep.setAttribute('aria-disabled', String(stepIndex === steps.length - 1));
    }
    tangleNote.hidden = loaded !== 'tangle';
  }

  function moveStep(delta) {
    const steps = F.stepsOf(analysis()), next = stepIndex + delta;
    if (next < 0 || next >= steps.length) return;
    stepIndex = next;
    // The two views are not shown together.
    painted = false;
    renderCheck();
    queuePaint();
    ctx.reveal(stageWrap);
  }

  // Drawing, swapping, undoing, clearing or loading an example starts the
  // step view again from move 1 and takes the paint off.
  function changed() {
    stepIndex = 0;
    painted = false;
    loaded = null;
  }

  function loadExample(name) {
    cancel();
    state = F.loadExample(state, name);
    changed();
    loaded = name;
    selected = null;
    notice = [];
    update();
  }

  function updateNotice() {
    noticeLines.forEach((line, index) => {
      line.hidden = !notice[index];
      if (notice[index]) ctx.words(line, notice[index]);
    });
  }

  function swap(id) {
    cancel();
    state = F.flipCrossing(state, id);
    selected = id;
    notice = [];
    changed();
    update();
    ctx.reveal(stageWrap);
  }

  function updateList() {
    while (rows.length > state.crossings.length) rows.pop().item.remove();
    while (rows.length < state.crossings.length) {
      const item = el('li', 'freehand-crossing-row', list);
      const description = el('span', 'freehand-crossing-description', item);
      const row = { item, description, crossing: null, button: null };
      // The row and button survive swaps and language changes.
      row.button = ctx.button(item, 'freehandSwap', () => swap(row.crossing.id));
      row.button.classList.add('freehand-swap');
      rows.push(row);
    }
    rows.forEach((row, index) => {
      const crossing = state.crossings[index];
      row.crossing = crossing;
      row.item.dataset.crossing = crossing.id;
      row.item.dataset.over = crossing.over;
      row.item.classList.toggle('is-picked', crossing.id === selected);
      row.description.id = 'freehand-crossing-' + crossing.number;
      ctx.words(row.description, crossing.over === 'a' ? 'freehandEarlier' : 'freehandLater', { n: crossing.number });
      ctx.words(row.button, 'freehandSwap');
      row.button.setAttribute('aria-describedby', row.description.id);
    });
    noCrossings.hidden = state.crossings.length !== 0;
    list.hidden = !state.crossings.length;
  }

  function update() {
    if (!state.crossings.some(crossing => crossing.id === selected)) selected = null;
    stage.dataset.points = String(state.points.length);
    stage.dataset.crossings = String(state.crossings.length);
    undo.setAttribute('aria-disabled', String(!state.history.length));
    clear.setAttribute('aria-disabled', String(!state.points.length));
    const reasonKeys = [];
    if (!state.history.length) reasonKeys.push('disabledUndo');
    if (!state.points.length) reasonKeys.push('disabledClear');
    ctx.paragraphs(inputReasons, reasonKeys.map(key => tr(key)));
    empty.hidden = state.points.length > 0;
    numberHelp.hidden = !state.points.length;
    updateNotice();
    updateList();
    renderCheck();
    queuePaint();
  }

  function queuePaint() {
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0;
      paint();
    });
  }

  function paint() {
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const scale = rect.width / 800;
    const unit = px => F.pxToUnit(px, scale);
    const active = gesture && gesture.drawing;
    const points = (active ? F.normalizePoints(state.points.concat(gesture.points)) : state.points)
      .map(point => ({ x: point[0], y: point[1] }));
    const crossings = active ? F.findCrossings(points, state.flips) : state.crossings;
    drawing.replaceChildren();
    empty.hidden = points.length > 0;
    if (points.length < 2) return;
    const lengths = [0];
    for (let i = 1; i < points.length; i++) {
      lengths.push(lengths[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y));
    }
    const total = lengths[lengths.length - 1];
    const along = distance => {
      let i = 1;
      while (i < lengths.length - 1 && lengths[i] < distance) i++;
      const span = lengths[i] - lengths[i - 1];
      const t = span ? Math.max(0, Math.min(1, (distance - lengths[i - 1]) / span)) : 0;
      return { x: points[i - 1].x + t * (points[i].x - points[i - 1].x),
        y: points[i - 1].y + t * (points[i].y - points[i - 1].y),
        dx: points[i].x - points[i - 1].x, dy: points[i].y - points[i - 1].y };
    };
    const result = active ? null : analysis();
    // The check depends on the size drawn (a resize or a turned phone changes
    // it); the words follow the same result as the marks drawn here.
    if (result && result !== checked) renderCheck();
    const colors = result && painted ? F.coloring(state.points, state.flips) : null;
    // A painted rope is wider (12 px of color inside a 1.5 px edge), so the
    // gap where it passes under is wider too.
    const gap = colors ? 26 : 17;
    const encounters = crossings.flatMap(crossing => [crossing.a.length, crossing.b.length]).sort((a, b) => a - b);
    const cuts = crossings.map(crossing => {
      const at = crossing[crossing.under].length;
      const av = points[crossing.a.segment + 1], aa = points[crossing.a.segment];
      const bv = points[crossing.b.segment + 1], ba = points[crossing.b.segment];
      const ax = av.x - aa.x, ay = av.y - aa.y, bx = bv.x - ba.x, by = bv.y - ba.y;
      const sine = Math.abs(ax * by - ay * bx) / (Math.hypot(ax, ay) * Math.hypot(bx, by));
      let length = unit(gap) / Math.max(0.15, sine);
      if (crossings.length >= 9) {
        const nearby = encounters.filter(value => Math.abs(value - at) > 1e-7);
        if (nearby.length) length = Math.min(length, Math.min(...nearby.map(value => Math.abs(value - at))) / 3);
      }
      return [Math.max(0, at - length / 2), Math.min(total, at + length / 2)];
    }).sort((a, b) => a[0] - b[0]);
    const merged = [];
    cuts.forEach(cut => {
      const previous = merged[merged.length - 1];
      if (previous && previous[1] >= cut[0]) previous[1] = Math.max(previous[1], cut[1]);
      else merged.push(cut.slice());
    });
    const piece = (from, to) => {
      const a = along(from), b = along(to);
      let d = `M${a.x},${a.y}`;
      points.forEach((point, index) => {
        if (lengths[index] > from && lengths[index] < to) d += `L${point.x},${point.y}`;
      });
      return d + `L${b.x},${b.y}`;
    };
    // The stretches of rope left between the gaps at the crossings.
    const runs = [];
    let cursor = 0;
    merged.concat([[total, total]]).forEach(cut => {
      if (cut[0] > cursor) runs.push([cursor, cut[0]]);
      cursor = Math.max(cursor, cut[1]);
    });
    const steps = result && !painted ? F.stepsOf(result) : [];
    const move = steps[stepIndex] || null;
    const removed = new Set(steps.slice(0, stepIndex).flatMap(item => item.ids));
    // The stretches the move acts on are marked under the rope.
    if (move) {
      move.spans.forEach(([from, to]) => svg('path', { d: piece(Math.max(0, from), Math.min(total, to)),
        class: 'freehand-step-span', 'stroke-width': unit(24) }, drawing));
    }
    svg('path', { d: runs.map(([from, to]) => piece(from, to)).join(''),
      class: colors ? 'freehand-rope is-painted' : 'freehand-rope', 'stroke-width': unit(colors ? 15 : 12) }, drawing);
    if (colors) {
      // Each arc runs from one pass under to the next; the one through the ends
      // wraps round. Only the parts outside the gaps are painted.
      colors.arcs.forEach(arc => arc.spans.forEach(([from, to]) => {
        const d = runs.map(([start, end]) => [Math.max(start, from), Math.min(end, to, total)])
          .filter(([start, end]) => end - start > 1e-6).map(([start, end]) => piece(start, end)).join('');
        if (d) svg('path', { d, class: `freehand-paint freehand-paint-${arc.color + 1}`, 'stroke-width': unit(12) }, drawing);
      }));
    }
    for (let distance = unit(36); distance < total - unit(24); distance += unit(72)) {
      if (cuts.some(cut => distance >= cut[0] - unit(5) && distance <= cut[1] + unit(5))) continue;
      const p = along(distance), length = Math.hypot(p.dx, p.dy);
      if (!length) continue;
      const dx = p.dx / length, dy = p.dy / length, back = unit(4), wing = unit(3);
      const a = `${p.x - dx * back - dy * wing},${p.y - dy * back + dx * wing}`;
      const b = `${p.x - dx * back + dy * wing},${p.y - dy * back - dx * wing}`;
      svg('path', { d: `M${a}L${p.x},${p.y}L${b}`,
        class: 'freehand-chevron', 'stroke-width': unit(1.5) }, drawing);
    }
    if (result && result.order === '1') {
      result.trouble.forEach(spot => svg('circle', { cx: spot.x, cy: spot.y, r: unit(16), class: 'freehand-trouble',
        'stroke-width': unit(3) }, drawing));
    }
    if (result && result.enclosed && ['2', '3'].includes(result.order)) {
      const end = result.enclosed === 'end' ? points[points.length - 1] : points[0];
      svg('circle', { cx: end.x, cy: end.y, r: unit(28), class: 'freehand-enclosed', 'stroke-width': unit(3),
        'stroke-dasharray': `${unit(7)} ${unit(5)}` }, drawing);
    }
    crossings.forEach(crossing => {
      svg('circle', { cx: crossing.x, cy: crossing.y, r: unit(22), class: 'freehand-hit' }, drawing);
      // Crossings removed by earlier moves fade; those of the move shown are ringed.
      if (removed.has(crossing.id)) svg('circle', { cx: crossing.x, cy: crossing.y, r: unit(9), class: 'freehand-faded' }, drawing);
      if (move && move.ids.includes(crossing.id)) {
        svg('circle', { cx: crossing.x, cy: crossing.y, r: unit(15), class: 'freehand-step-ring', 'stroke-width': unit(3) }, drawing);
      }
      if (active) {
        svg('circle', { cx: crossing.x, cy: crossing.y, r: unit(9), class: 'freehand-preview-crossing', 'stroke-width': unit(1.5) }, drawing);
      } else {
        const x = Math.min(800 - unit(11), crossing.x + unit(12));
        const y = Math.max(unit(11), crossing.y - unit(12));
        const group = svg('g', { class: 'freehand-number' + (crossing.id === selected ? ' is-picked' : '')
          + (removed.has(crossing.id) ? ' is-faded' : '') }, drawing);
        svg('path', { d: `M${crossing.x},${crossing.y}L${x},${y}`, class: 'freehand-number-leader', 'stroke-width': unit(1) }, group);
        svg('circle', { cx: x, cy: y, r: unit(10), 'stroke-width': unit(1.5) }, group);
        const number = svg('text', { x, y, 'font-size': unit(12), 'text-anchor': 'middle', 'dominant-baseline': 'central' }, group);
        number.textContent = String(crossing.number);
      }
    });
    const start = points[0], end = points[points.length - 1];
    svg('rect', { x: start.x - unit(5), y: start.y - unit(5), width: unit(10), height: unit(10), class: 'freehand-start', 'stroke-width': unit(1.5) }, drawing);
    svg('circle', { cx: end.x, cy: end.y, r: unit(22), class: 'freehand-end-ring',
      'stroke-width': unit(1), 'stroke-dasharray': `${unit(2)} ${unit(3)}` }, drawing);
    svg('circle', { cx: end.x, cy: end.y, r: unit(5), class: 'freehand-end' }, drawing);
    if (!active) {
      const x = Math.max(unit(24), Math.min(800 - unit(24), end.x));
      const y = end.y < unit(36) ? end.y + unit(35) : end.y - unit(28);
      const endLabel = svg('text', { x, y, 'font-size': unit(12), 'text-anchor': 'middle', class: 'freehand-end-label' }, drawing);
      endLabel.textContent = tr('freehandEnd');
    }
  }

  function pointAt(event, rect) {
    return { x: Math.max(0, Math.min(800, (event.clientX - rect.left) * 800 / rect.width)),
      y: Math.max(0, Math.min(600, (event.clientY - rect.top) * 600 / rect.height)) };
  }

  stage.addEventListener('pointerdown', event => {
    if (gesture || event.button !== 0 || !event.isPrimary) return;
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const scale = rect.width / 800, point = pointAt(event, rect);
    const end = state.points[state.points.length - 1];
    const append = !end || Math.hypot(point.x - end[0], point.y - end[1]) <= F.pxToUnit(22, scale);
    const crossing = F.nearestCrossing(state.crossings, [point.x, point.y], F.pxToUnit(22, scale));
    gesture = { id: event.pointerId, rect, scale, points: [point], append, crossing,
      startX: event.clientX, startY: event.clientY, moved: false, drawing: false,
      threshold: event.pointerType === 'touch' ? 10 : 4 };
    if (!append && !crossing) {
      notice = ['freehandContinue', 'freehandNew'];
      updateNotice();
    }
    stage.setPointerCapture(event.pointerId);
    event.preventDefault();
  });

  stage.addEventListener('pointermove', event => {
    if (!gesture || gesture.id !== event.pointerId) return;
    const distance = Math.hypot(event.clientX - gesture.startX, event.clientY - gesture.startY);
    if (distance >= gesture.threshold) gesture.moved = true;
    if (!gesture.append) return;
    if (gesture.moved && !gesture.drawing) {
      gesture.drawing = true;
      renderCheck();
    }
    if (!gesture.drawing) return;
    const samples = typeof event.getCoalescedEvents === 'function' ? event.getCoalescedEvents() : [];
    (samples.length ? samples : [event]).forEach(sample => {
      const point = pointAt(sample, gesture.rect), last = gesture.points[gesture.points.length - 1];
      if (gesture.points.length + state.points.length <= F.POINT_LIMIT && (point.x !== last.x || point.y !== last.y)) gesture.points.push(point);
    });
    queuePaint();
  });

  function finish(event) {
    if (!gesture || gesture.id !== event.pointerId) return;
    const ended = gesture;
    gesture = null;
    if (stage.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId);
    const before = state;
    if (ended.drawing) {
      state = F.appendStroke(state, ended.points, { scale: ended.scale, minStrokePx: 15 });
      notice = state.notice === 'point-limit' ? ['freehandLimit', 'freehandLimitHelp']
        : state.notice === 'crossing-limit' ? ['freehandTooMany'] : [];
    } else if (!ended.moved && ended.crossing) {
      state = F.flipCrossing(state, ended.crossing.id);
      selected = ended.crossing.id;
      notice = [];
    }
    if (state.points !== before.points || state.flips !== before.flips) changed();
    update();
  }
  stage.addEventListener('pointerup', finish);
  stage.addEventListener('pointercancel', finish);
  function cancel() {
    if (!gesture) return;
    const id = gesture.id;
    gesture = null;
    if (stage.hasPointerCapture(id)) stage.releasePointerCapture(id);
    empty.hidden = state.points.length > 0;
    renderCheck();
    queuePaint();
  }
  window.addEventListener('blur', cancel);
  if (typeof ResizeObserver === 'function') new ResizeObserver(queuePaint).observe(stage);
  else window.addEventListener('resize', queuePaint);

  const reference = document.getElementById('panel-reference');
  const referenceFigures = setupReferenceFigures(ctx);
  label('h2', 'panel-heading', reference, 'tabReference');
  const intro = el('div', 'panel-prose', reference);
  ['referenceIntro1', 'referenceIntro2', 'referenceIntro3'].forEach(key => label('span', 'sentence', intro, key));
  const referenceTools = el('div', 'panel-actions reference-tools', reference);
  const genres = [], cards = [];
  const allOpen = control(referenceTools, 'refOpenAll', () => {
    ctx.keepDisclosurePosition(() => {
      genres.forEach(item => { item.node.open = true; });
      cards.forEach(item => { item.node.open = true; });
    });
  });
  allOpen.id = 'ref-open-all';
  const allClose = control(referenceTools, 'refCloseAll', () => {
    ctx.keepDisclosurePosition(() => {
      cards.forEach(item => { item.node.open = false; });
      genres.forEach(item => { item.node.open = false; });
    });
  });
  allClose.id = 'ref-close-all';
  const sourceLinks = {
    1: [['sourceTerms', 'https://www.pref.kanagawa.jp/documents/96847/ropework.pdf'],
      ['sourceIgkt', 'https://igkt.net/knotting-basics/37-what-are-knots-and-splices'],
      ['sourceBirch', 'https://scithings.id.au/Knot_Glossary.pdf'],
      ['sourceTaizen', ''],
      ['sourceRopeMusubi', '']],
    2: [['sourceIgkt', 'https://igkt.net/knotting-basics/37-what-are-knots-and-splices'],
      ['sourceBirch', 'https://scithings.id.au/Knot_Glossary.pdf'],
      ['sourceAnimatedTerm', 'https://www.animatedknots.com/terminology'],
      ['sourceTfd', 'https://www.tfd.metro.tokyo.lg.jp/ts/bfc_manual/instructor/cp15.html'],
      ['sourceRopeMusubi', '']],
    3: [['sourceAnimatedTerm', 'https://www.animatedknots.com/terminology'],
      ['sourceBirch', 'https://scithings.id.au/Knot_Glossary.pdf'],
      ['sourceRopePedia', 'https://ja.wikipedia.org/wiki/%E3%83%AD%E3%83%BC%E3%83%97'],
      ['sourceTfd', 'https://www.tfd.metro.tokyo.lg.jp/ts/bfc_manual/instructor/cp15.html'],
      ['sourceYamabooks', '']],
    4: [['sourceBepal', 'https://www.bepal.net/archives/16581'],
      ['sourceYokohama', 'https://www.city.yokohama.lg.jp/izumi/bosai_bohan/saigai/gakushu-contents.files/ropework.pdf'],
      ['sourceNumazu', 'https://www.city.numazu.shizuoka.jp/kurashi/anshin/bousai/kunren/doc/rope.pdf'],
      ['sourceTfd', 'https://www.tfd.metro.tokyo.lg.jp/ts/bfc_manual/instructor/cp15.html'],
      ['sourceYamabooks', '']],
    7: [['sourceAnimated', 'https://www.animatedknots.com/bowline-knot'],
      ['sourcePortland',
        'https://www.portland.gov/pbem/neighborhood-emergency-teams/documents/net-knots-guidebook/download']],
    8: [['sourceCowboy', 'https://en.wikipedia.org/wiki/Cowboy_bowline'],
      ['sourceAbok', 'https://en.wikipedia.org/wiki/The_Ashley_Book_of_Knots'],
      ['sourceAnimated', 'https://www.animatedknots.com/bowline-knot']],
    10: [['sourceAnimated', 'https://www.animatedknots.com/bowline-knot'],
      ['sourceTfd', 'https://www.tfd.metro.tokyo.lg.jp/ts/bfc_manual/instructor/cp15.html'],
      ['sourceYamabooks', ''],
      ['sourceRopeMusubi', '']],
    11: [['sourceKnotInfo', 'https://knotinfo.org/']],
    12: [['sourceKnotInfo', 'https://knotinfo.org/']],
    14: [['sourceAac', 'https://publications.americanalpineclub.org/articles/13201217363']],
    15: [['sourcePortland',
      'https://www.portland.gov/pbem/neighborhood-emergency-teams/documents/net-knots-guidebook/download'],
      ['sourceScout', 'https://prod-cms.scouts.org.uk/media/2709/scout-adventures-simple-knots-guide.pdf'],
      ['sourceSasebo', 'https://www.mod.go.jp/msdf/s-tc/contents/diary/r5aki/5.10.20.26kessaku.pdf'],
      ['sourceNumazu', 'https://www.city.numazu.shizuoka.jp/kurashi/anshin/bousai/kunren/doc/rope.pdf'],
      ['sourceYokohama', 'https://www.city.yokohama.lg.jp/izumi/bosai_bohan/saigai/gakushu-contents.files/ropework.pdf'],
      ['sourceFujisawa', 'https://www.city.fujisawa.kanagawa.jp/documents/25477/ropukesaku.pdf'],
      ['sourceKanagawaScene', 'https://www.pref.kanagawa.jp/documents/96847/ropework.pdf'],
      ['sourceYamabooks', ''],
      ['sourceTaizen', ''],
      ['sourceRopeMusubi', '']],
    16: [['sourceNumazu', 'https://www.city.numazu.shizuoka.jp/kurashi/anshin/bousai/kunren/doc/rope.pdf'],
      ['sourceFujisawa', 'https://www.city.fujisawa.kanagawa.jp/documents/25477/ropukesaku.pdf'],
      ['sourceKanagawaScene', 'https://www.pref.kanagawa.jp/documents/96847/ropework.pdf'],
      ['sourcePortland',
        'https://www.portland.gov/pbem/neighborhood-emergency-teams/documents/net-knots-guidebook/download']],
    17: [['sourceTesac', 'https://www.tesac.co.jp/products/pdf/fiber_rope.pdf']],
    18: [['sourcePortland',
      'https://www.portland.gov/pbem/neighborhood-emergency-teams/documents/net-knots-guidebook/download'],
      ['sourceFujisawa', 'https://www.city.fujisawa.kanagawa.jp/documents/25477/ropukesaku.pdf'],
      ['sourceNsw', 'https://www.nsw.gov.au/employment/dogging-and-rigging/guide/part-1-general-rigging-principles'
        + '/lifting-equipment/fibre-rope-and-slings/rope-handling-and-maintenance']],
    19: [['sourceParacord', 'https://en.wikipedia.org/wiki/Parachute_cord'],
      ['sourceMilSpec', 'https://everyspec.com/MIL-SPECS/MIL-SPECS-MIL-C/MIL-C-5040H_NOTICE-1_26553/']],
    20: [['sourceRopeMusubi', '']],
    27: [['sourceTegusari', 'https://kotobank.jp/word/%E6%89%8B%E9%8E%96-100934'],
      ['sourceNichibenren',
        'https://www.nichibenren.or.jp/library/pdf/document/symposium/jinken_taikai/66th_keynote_report2.pdf'],
      ['sourcePatentAdams', 'https://patents.google.com/patent/US35576A/en'],
      ['sourcePatentTower', 'https://patents.google.com/patent/US222751A/en'],
      ['sourcePatentCarney', 'https://patents.google.com/patent/US1017955A/en'],
      ['sourceTowerSmg', 'https://collection.sciencemuseumgroup.org.uk/objects/co156123/towers-handcuffs'],
      ['sourceNij', 'https://www.ojp.gov/pdffiles1/nij/082981.pdf'],
      ['sourceJaWikiHojojutsu', 'https://ja.wikipedia.org/wiki/%E6%8D%95%E7%B8%84%E8%A1%93'],
      ['sourceEnWikiHandcuffs', 'https://en.wikipedia.org/wiki/Handcuffs'],
      ['sourceRule37', 'https://laws.e-gov.go.jp/law/418M60000010057'],
      ['sourcePenal220', 'https://laws.e-gov.go.jp/law/140AC0000000045']],
    29: [['sourceEnWikiBowline', 'https://en.wikipedia.org/wiki/Bowline'],
      ['sourceYamabooks', '']],
    32: [['sourceLocke', 'https://archive.org/details/jstor-659935'],
      ['sourceMedrano', 'https://www.gresham.ac.uk/sites/default/files/transcript/2021-10-20-1600_MEDRANO_BSHM-T.pdf'],
      ['sourcePrecolombino', 'https://precolombino.cl/wp/en/?p=35595'],
      ['sourceNistKhipu', 'https://www.nist.gov/node/1826956'],
      ['sourceKetsujo', 'https://kotobank.jp/word/%E7%B5%90%E7%B8%84-60170']],
    35: [['sourceBirmanBrendle', 'https://arxiv.org/abs/math/0409205'],
      ['sourceRolfsen', 'https://arxiv.org/abs/1010.4051'],
      ['sourceArtin', 'https://link.springer.com/doi/10.1007/BF02950718'],
      ['sourceAlexander', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC1085274/'],
      ['sourceBraidWord', 'https://mathworld.wolfram.com/BraidWord.html'],
      ['sourceBraidIndex', 'https://knotinfo.org/descriptions/braid_index.html'],
      ['sourceAtlas31', 'https://katlas.org/wiki/3_1'],
      ['sourceAtlas41', 'https://katlas.org/wiki/4_1'],
      ['sourceTurksHead', 'https://arxiv.org/abs/2409.20106'],
      ['sourceTurksHeadWorld', 'https://mathworld.wolfram.com/TurksHeadKnot.html'],
      ['sourceBlanket', 'https://arxiv.org/abs/2310.12192'],
      ['sourceSortingBowline', 'https://groupoids.org.uk/popmath/cpm/exhib/pagesexhib/bowline.html']],
    36: [['sourceRyukyuLibrary', 'https://www.lib.u-ryukyu.ac.jp/lib_uploadfile/column/h2911_jpn.pdf'],
      ['sourceRyukyuSymposium', 'https://www.u-ryukyu.ac.jp/wp-content/uploads/2025/02/62bfec68366f9f15e04d27ec9b369f07.pdf'],
      ['sourceYijing', 'https://zh.wikisource.org/wiki/%E5%91%A8%E6%98%93/%E7%B9%AB%E8%BE%AD%E4%B8%8B'],
      ['sourceKetsujo', 'https://kotobank.jp/word/%E7%B5%90%E7%B8%84-60170'],
      ['sourceTashiro', 'https://ndlsearch.ndl.go.jp/en/books/R100000002-I000001057940']],
    37: [['sourceOpsLoadout', 'https://ipusiron.github.io/ops-loadout/'],
      ['sourceReadyGov', 'https://www.ready.gov/kit'],
      ['sourceBeReady', 'https://beready.campaign.gov.uk/get-prepared-for-emergencies'],
      ['sourceRedCrossUk', 'https://redcross.org.uk/get-help/prepare-for-emergencies/prepare-an-emergency-kit'],
      ['sourceRedCrossUs', 'https://www.redcross.org/get-help/how-to-prepare-for-emergencies/survival-kit-supplies.html']],
    38: [['sourceImai', 'https://www.mathsoc.jp/publication/tushin/1303/1303imai.pdf'],
      ['sourceMathWorldKnot', 'https://mathworld.wolfram.com/Knot.html'],
      ['sourceDarcy', 'https://arxiv.org/abs/2211.03774'],
      ['sourceSortingBowline', 'https://groupoids.org.uk/popmath/cpm/exhib/pagesexhib/bowline.html'],
      ['sourcePatil', 'https://doi.org/10.1126/science.aaz0135'],
      ['sourceAymon', 'https://arxiv.org/abs/2509.10306'],
      ['sourceTaizen', '']]
  };
  const relatedLinks = {
    27: [['relatedSeal', 'https://ipusiron.github.io/seal-tamper-lab/'],
      ['relatedKeys', 'https://ipusiron.github.io/physical-key-ledger/'],
      ['relatedDial', 'https://ipusiron.github.io/dialsafe-simulator/']]
  };
  M.genres.forEach(genre => {
    const node = el('details', 'genre', reference);
    node.id = 'genre-' + genre.id;
    node.open = genre.id === 'a';
    const summary = el('summary', 'genre-summary', node);
    const heading = el('h3', '', summary);
    const count = M.cards.filter(card => card.genre === genre.id).length;
    bind(el('span', '', heading), count === 1 ? 'genreCountOne' : 'genreCount', () => ({ name: tr(genre.key), n: count }));
    const content = el('div', 'genre-content', node);
    label('p', 'genre-description', content, genre.key + 'Line');
    const group = { node, summary, cards: [] };
    genres.push(group);
    M.cards.filter(card => card.genre === genre.id).forEach(card => {
      const cardNode = el('details', 'study-card', content);
      cardNode.id = 'card-' + card.number;
      const cardSummary = el('summary', 'card-summary', cardNode);
      const no = el('span', 'no', cardSummary);
      no.textContent = String(card.number);
      label('span', 'card-title', cardSummary, card.key + 'Title');
      label('span', 'card-line', cardSummary, card.key + 'Line');
      const body = el('div', 'card-body', cardNode);
      const figures = card.number !== 1 && referenceFigures.add(body, card.number);
      const bodyData = M.ja[card.key + 'Body'];
      bodyData.forEach((block, index) => {
        if (card.number === 1 && block.type === 'term') return;
        if (block.type === 'term') {
          // A bare step number sits on the same line as its text.
          const step = /^\d+$/.test(block.term);
          const term = el('dl', step ? 'card-term card-step' : 'card-term', body);
          const name = el('dt', '', term);
          const star = el('span', '', name);
          star.setAttribute('aria-hidden', 'true');
          const accessible = el('span', 'sr-only', name);
          bind(accessible, 'termUsed');
          const nameText = el('span', '', name);
          bindings.push(() => {
            const value = M.t(card.key + 'Body', {}, getLang())[index].term;
            star.textContent = value.startsWith('★') ? '★' : '';
            accessible.hidden = !value.startsWith('★');
            ctx.text(nameText, value.replace(/^★\s*/, ''));
          });
          const description = el('dd', '', term);
          sentenceBlock(description, lang => M.t(card.key + 'Body', {}, lang)[index].sentences);
        } else {
          sentenceBlock(body, lang => M.t(card.key + 'Body', {}, lang)[index].sentences, 'panel-prose card-paragraph');
        }
      });
      // One figure floats beside the text; two or more go below the text in a row.
      const count = figures ? figures.querySelectorAll(':scope > figure:not(.ref-combinations)').length : 0;
      if (count > 1) {
        figures.classList.add('is-multi');
        figures.dataset.count = String(count);
        body.append(figures);
      }
      if (card.number === 1) referenceFigures.addTerms(body, card.key + 'Body');
      if (card.number === 8 || card.number === 9) {
        const shape = card.number === 8 ? 'cowboy' : 'reversed-loop';
        const jump = el('div', 'card-jump', body);
        const node = control(jump, 'compareOpen',
          () => ctx.openCompareWith(shape), 'card-jump-button');
        bind(node, 'compareOpenAria',
          () => ({ name: tr(shape === 'cowboy' ? 'shapeCowboy' : 'shapeReversed') }),
          'aria-label');
      }
      if (card.sources) {
        const sources = el('div', 'card-sources', body);
        label('h5', '', sources, 'sourcesTitle');
        (sourceLinks[card.number] || []).forEach(([key, href]) => {
          if (href) {
            const link = label('a', '', sources, key);
            link.href = href;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
          } else {
            label('span', 'card-source-citation', sources, key);
          }
        });
      }
      if (card.related) {
        // Other tools on the same theme, written like the related tools in the help.
        const related = el('div', 'card-sources card-related', body);
        label('h5', '', related, 'relatedTitle');
        (relatedLinks[card.number] || []).forEach(([key, href]) => {
          const link = label('a', '', related, key);
          link.href = href;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
        });
      }
      const entry = { node: cardNode, summary: cardSummary };
      cards.push(entry);
      group.cards.push(entry);
    });
  });

  const help = document.getElementById('help-dialog');
  const helpButton = document.getElementById('help');
  const helpHeading = label('h2', '', help, 'helpTitle');
  helpHeading.id = 'help-heading';
  helpHeading.tabIndex = -1;
  help.setAttribute('aria-labelledby', helpHeading.id);
  const helpProse = el('div', 'help-prose', help);
  helpProse.tabIndex = 0;
  helpProse.setAttribute('role', 'region');
  helpProse.setAttribute('aria-labelledby', helpHeading.id);
  const sections = [
    ['about', 'introTitle'], ['diagram', 'helpDiagram'], ['rotate', 'helpRotate'], ['tabs', 'helpTabs'],
    ['safety', 'helpSafety'], ['sources', 'helpSources'], ['related', 'helpRelated']
  ];
  // The top of the help: what the page is, then what sets it apart, before the contents.
  const helpTop = el('div', 'help-top', helpProse);
  const toc = el('nav', 'help-toc', helpProse);
  bind(toc, 'helpContents', null, 'aria-label');
  label('h3', '', toc, 'helpContents');
  const tocList = el('ul', '', toc);
  const helpSections = {};
  sections.forEach(([id, key]) => {
    const item = el('li', '', tocList);
    const link = label('a', '', item, key);
    link.href = '#help-' + id;
    link.addEventListener('click', event => { event.preventDefault(); openHelp('help-' + id); });
    const section = el('section', 'help-section', helpProse);
    const heading = label('h3', '', section, key);
    heading.id = 'help-' + id;
    heading.tabIndex = -1;
    section.setAttribute('aria-labelledby', heading.id);
    helpSections[id] = section;
  });
  function lines(parent, keys) {
    return sentenceBlock(parent, language => keys.map(key => M.t(key, {}, language)));
  }
  lines(helpTop, ['intro1', 'intro2', 'intro3']);
  // What sets this tool apart, one line each, with the tab or cards to open.
  label('h3', '', helpTop, 'helpUniqueTitle');
  const unique = el('ul', 'help-unique', helpTop);
  [0, 1, 2, 3].forEach(index => sentenceBlock(el('li', '', unique), language => [M.t('helpUnique', {}, language)[index]]));
  const capabilities = el('ul', 'help-capabilities', helpSections.about);
  let tabAfterHelp = null;
  [
    ['helpCanSteps', 'steps', 'tabSteps'], ['helpCanCompare', 'compare', 'tabCompare'],
    ['helpCanRotate', 'steps', 'tabSteps'], ['helpCanFreehand', 'freehand', 'tabFreehand'],
    ['helpCanReference', 'reference', 'tabReference']
  ].forEach(([key, target, tabKey]) => {
    const row = el('li', '', capabilities);
    lines(row, [key]);
    const open = control(row, 'helpOpenTab', () => { tabAfterHelp = target; help.close(); }, 'help-open-tab');
    open.dataset.target = target;
    bind(open, 'helpOpenTabLabel', () => ({ name: tr(tabKey) }), 'aria-label');
  });
  lines(helpSections.diagram, ['convention1', 'convention2', 'convention3']);
  sentenceBlock(helpSections.diagram, language => M.t('helpBody', {}, language));
  sentenceBlock(helpSections.rotate, language => M.t('helpRotateBody', {}, language));
  [['tabSteps', 'helpStepsBody'], ['tabCompare', 'helpCompareBody'],
    ['tabFreehand', 'helpFreehandBody'], ['tabReference', 'helpReferenceBody']].forEach(([title, key]) => {
    label('h4', '', helpSections.tabs, title);
    sentenceBlock(helpSections.tabs, language => M.t(key, {}, language));
  });
  lines(helpSections.safety, ['safety1', 'safety2', 'safety3']);
  lines(helpSections.sources, ['helpSourcesIntro']);
  function links(parent, rows) {
    const list = el('ul', 'help-links', parent);
    rows.forEach(([key, detail, href]) => {
      const row = el('li', '', list);
      const link = label('a', '', row, key);
      link.href = href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      lines(row, [detail]);
    });
  }
  links(helpSections.sources, [
    ['helpSourceAshley', 'helpAshleyDetail', 'https://archive.org/download/TheAshleyBookOfKnots/page/n185.jpg'],
    ['helpSourceAnimated', 'helpAnimatedDetail', 'https://www.animatedknots.com/bowline-knot'],
    ['helpSourceCommons', 'helpCommonsDetail',
      'https://commons.wikimedia.org/wiki/File:Standard_bowline_vs_cowboy_bowline.svg']
  ]);
  links(helpSections.related, [
    ['helpSeal', 'helpSealDetail', 'https://ipusiron.github.io/seal-tamper-lab/'],
    ['helpKeys', 'helpKeysDetail', 'https://ipusiron.github.io/physical-key-ledger/'],
    ['helpPattern', 'helpPatternDetail', 'https://ipusiron.github.io/patternlock-security-trainer/']
  ]);
  const helpClose = control(help, 'close', () => help.close(), 'help-close');
  helpClose.id = 'help-close';
  let helpOpener = helpButton;
  function openHelp(id, opener = helpButton) {
    // Navigating the contents inside the dialog must not replace its opener.
    if (!help.open) {
      if (playingThrough()) pause();
      helpOpener = opener;
      help.showModal();
    }
    const heading = id ? document.getElementById(id) : helpHeading;
    help.scrollTop = 0;
    helpProse.scrollTop = id
      ? helpProse.scrollTop + heading.getBoundingClientRect().top - helpProse.getBoundingClientRect().top - 8 : 0;
    heading.focus({ preventScroll: true });
  }
  helpButton.addEventListener('click', () => openHelp());
  help.addEventListener('close', () => {
    if (tabAfterHelp) {
      const target = tabAfterHelp;
      tabAfterHelp = null;
      ctx.selectTab(target);
      document.getElementById(target).focus({ preventScroll: true });
      document.getElementById('tabs').scrollIntoView({ block: 'nearest' });
    } else helpOpener.focus({ preventScroll: true });
  });


  function render() {
    bindings.forEach(apply => apply());
    referenceFigures.render();
    update();
  }
  render();
  return { render, cancel, openHelp };
}

function setupReferenceFigures(ctx) {
  const { svg, el, getLang, text } = ctx;
  const bindings = [];
  let serial = 0;
  function bind(node, ja, en) {
    bindings.push(() => {
      const value = getLang() === 'en' ? en : ja;
      if (node.namespaceURI === 'http://www.w3.org/2000/svg') node.textContent = value;
      else text(node, value);
    });
    return node;
  }
  function figure(parent, ja, en, detailJa, detailEn, height = 230) {
    const item = el('figure', 'reference-figure', parent);
    const id = 'reference-figure-' + ++serial;
    const drawing = svg('svg', { viewBox: `0 0 260 ${height}`, role: 'img',
      'aria-labelledby': id + '-title ' + id + '-desc', focusable: 'false' }, item);
    bind(svg('title', { id: id + '-title' }, drawing), ja, en);
    bind(svg('desc', { id: id + '-desc' }, drawing), detailJa, detailEn);
    const caption = el('figcaption', 'panel-prose', item);
    bindings.push(() => {
      const english = getLang() === 'en', value = english ? detailEn : detailJa;
      caption.replaceChildren();
      value.split(english ? /(?<=[.!?])\s+/ : /(?<=。)/).filter(Boolean).forEach(sentence => {
        text(el('span', 'sentence', caption), sentence);
      });
    });
    return drawing;
  }
  // Photographs. Each file name and its credit is kept in this one table so a
  // photo can be swapped for another one without touching the figures.
  const BY_SA_25 = ['CC BY-SA 2.5', 'https://creativecommons.org/licenses/by-sa/2.5/'];
  const BY_SA_30 = ['CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'];
  const CC0 = ['CC0 1.0', 'https://creativecommons.org/publicdomain/zero/1.0/'];
  // Public-domain files have no license deed, so the link goes to the file page.
  const publicDomain = page => [['パブリックドメイン', 'Public domain'], page];
  const photos = {
    hitch: { src: 'img/card2-hitch.jpg', width: 800, height: 533,
      label: ['ヒッチ', 'Hitch'],
      alt: ['白い背景で、木の丸棒に青いロープを巻き結び（クローブ・ヒッチ）で結んだ写真です。',
        'A blue rope tied around a wooden rod with a clove hitch, on a white background.'],
      detail: ['木の丸棒に、ロープを巻き結びで結んだ写真です。', 'A rope tied around a wooden rod with a clove hitch.'],
      author: 'USCG PTC Developer', page: 'https://commons.wikimedia.org/wiki/File:Clove_Hitch_-_ABoK_11_-_USCG.jpg',
      license: CC0, resized: false },
    bend: { src: 'img/card2-bend.jpg', width: 800, height: 600,
      label: ['ベンド', 'Bend'],
      alt: ['赤と緑の2本のロープを、シート・ベンドでつないだ写真です。', 'A red rope and a green rope joined with a sheet bend.'],
      detail: ['赤と緑の2本のロープを、シート・ベンドでつないだ写真です。', 'Two ropes, red and green, joined with a sheet bend.'],
      author: 'Markus Bärlocher', page: 'https://commons.wikimedia.org/wiki/File:Schotstek_rechts.jpg',
      license: publicDomain('https://commons.wikimedia.org/wiki/File:Schotstek_rechts.jpg'), resized: false },
    loopKnot: { src: 'img/card2-loop.jpg', width: 800, height: 600,
      label: ['ループノット', 'Loop knot'],
      alt: ['赤いロープの先に、もやい結びで大きさの変わらない輪を作った写真です。',
        'A fixed loop tied at the end of a red rope with a bowline.'],
      detail: ['ロープの先に、もやい結びで大きさの変わらない輪を作った写真です。',
        'A bowline forms a loop of fixed size at the end of a rope.'],
      author: 'Markus Bärlocher', page: 'https://commons.wikimedia.org/wiki/File:Palstek_innen.jpg',
      license: publicDomain('https://commons.wikimedia.org/wiki/File:Palstek_innen.jpg'), resized: false },
    laid: { src: 'img/card3-laid.jpg', width: 800, height: 791,
      label: ['撚り索', 'Laid rope'],
      alt: ['白い背景に置いた、3本のよりを合わせた麻色の撚りロープ（3つより）の写真です。',
        'A hemp-colored three-strand laid rope on a white background.'],
      detail: ['3本のよりを合わせた、3つよりのロープです。', 'Three strands twisted together into a three-strand rope.'],
      author: 'The Metropolitan Museum of Art', page: 'https://commons.wikimedia.org/wiki/File:Rope_MET_DP228247.jpg',
      license: CC0, resized: false },
    braid: { src: 'img/card3-braid.jpg', width: 800, height: 331,
      label: ['編索', 'Braided rope'],
      alt: ['銀色の繊維を交互に組んだ組みロープ（中空の組み）の接写です。',
        'A close-up of a hollow braided rope; silver fibers cross over and under each other.'],
      detail: ['繊維の束を、交互に上下させて組んだロープです。', 'Bundles of fiber cross over and under each other in turn.'],
      author: 'Justsail', page: 'https://commons.wikimedia.org/wiki/File:LIROS_Dyneema_hollow.jpg',
      license: BY_SA_30, resized: true },
    kernmantle: { src: 'img/card3-kernmantle.jpg', width: 800, height: 732,
      label: ['カーンマントル', 'Kernmantle'],
      alt: ['カーンマントルのロープの切り口の写真です。色の付いた外皮の中に、白い芯が詰まっています。',
        'The cut end of a kernmantle rope: a colored sheath around a packed white core.'],
      detail: ['切り口を見ると、色の付いた外皮の中に白い芯が詰まっています。',
        'At the cut end, a white core fills the colored sheath.'],
      author: 'David J. Fred',
      page: 'https://commons.wikimedia.org/wiki/File:Kernmantle_climbing_rope_dynamic_Sterling_10.7mm_cut_end.jpg',
      license: BY_SA_30, resized: true },
    damage: { src: 'img/card18-damage.jpg', width: 800, height: 450,
      label: ['傷んだロープ', 'Damaged rope'],
      alt: ['橙色の3つよりロープの表面がすり切れ、繊維が毛羽立っている所の接写です。',
        'A close-up of an orange three-strand rope whose surface is worn and fuzzy with broken fibers.'],
      detail: ['表面の繊維がすり切れて、毛羽立ったロープです。', 'The surface fibers are worn through and stand up as fuzz.'],
      author: 'Wynand van Poortvliet', page: 'https://commons.wikimedia.org/wiki/File:Frayed_rope_(Unsplash).jpg',
      license: CC0, resized: false },
    paracord: { src: 'img/card19-paracord.jpg', width: 800, height: 742,
      label: ['外皮と芯の糸', 'Sheath and inner yarns'],
      alt: ['パラコード（550コード）の外皮の先から、芯の糸7本を引き出して広げた写真です。',
        'Paracord (550\u00a0cord) with its seven inner yarns pulled out of the sheath and spread apart.'],
      detail: ['外の編んだ皮の先から、中の芯の糸7本を引き出しています。',
        'The seven inner yarns are pulled out from the end of the braided sheath.'],
      author: 'Rawkhopper', page: 'https://commons.wikimedia.org/wiki/File:MIL-C-5040_Type_III_550_Paracord.jpg',
      license: BY_SA_30, resized: true },
    bowlineUnfinished: { src: 'img/card14-bowline-unfinished.jpg', width: 800, height: 681,
      label: ['結びかけ', 'Partly tied'],
      alt: ['白いロープで、もやい結びを結んでいる途中の写真です。動端が固定端の後ろを回ったところで、まだ小さなループへ戻していません。',
        'A bowline being tied in white rope. The working end has gone around behind the standing part'
          + ' but has not yet gone back through the small loop.'],
      author: 'Patricio.lorente', page: 'https://commons.wikimedia.org/wiki/File:As_de_guia_3.jpg', license: BY_SA_25, resized: true },
    bowlineFinished: { src: 'img/card14-bowline-finished.jpg', width: 800, height: 736,
      label: ['結び終えた形', 'Finished'],
      alt: ['同じロープ・同じ机で、もやい結びを結び終えた形の写真です。', 'The finished bowline, in the same rope on the same table.'],
      author: 'Patricio.lorente', page: 'https://commons.wikimedia.org/wiki/File:As_de_guia_5.jpg', license: BY_SA_25, resized: true },
    nylon: { src: 'img/card17-nylon.jpg', width: 800, height: 791,
      label: ['ナイロン', 'Nylon'],
      alt: ['赤い筋の入った、白い3つよりのナイロンロープの束の写真です。', 'A coil of white three-strand nylon rope with a red tracer.'],
      author: 'Angelsharum', page: 'https://commons.wikimedia.org/wiki/File:Nylon_Rope.JPG', license: BY_SA_30, resized: true },
    polyester: { src: 'img/card17-polyester.jpg', width: 800, height: 532,
      label: ['ポリエステル', 'Polyester'],
      alt: ['青い筋の入った3つよりの係留ロープを、巻いて置いた写真です。', 'A coiled three-strand mooring rope with a blue tracer.'],
      author: 'Bernard Spragg. NZ', page: 'https://commons.wikimedia.org/wiki/File:The_mooring_rope._(16291085142).jpg',
      license: CC0, resized: false },
    manila: { src: 'img/card17-manila.jpg', width: 800, height: 667,
      label: ['マニラ麻', 'Manila hemp'],
      alt: ['茶色のマニラロープの束と、荷札2枚の写真です。', 'Coils of brown manila rope with two tags.'],
      author: 'Ditlev Petersen', page: 'https://commons.wikimedia.org/wiki/File:Manilavarer.jpg', license: BY_SA_30, resized: true }
  };
  function creditLink(parent, value, href) {
    const link = el('a', '', parent);
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    text(link, value);
  }
  function photoFigure(parent, photo) {
    const item = el('figure', 'reference-figure reference-photo', parent);
    const img = el('img', 'reference-photo-image', item);
    img.src = photo.src;
    img.width = photo.width;
    img.height = photo.height;
    img.loading = 'lazy';
    img.decoding = 'async';
    bindings.push(() => img.setAttribute('alt', photo.alt[getLang() === 'en' ? 1 : 0]));
    const caption = el('figcaption', '', item);
    bind(el('span', 'reference-photo-label', caption), ...photo.label);
    if (photo.detail) {
      const detail = el('span', 'reference-photo-detail panel-prose', caption);
      bindings.push(() => {
        const english = getLang() === 'en';
        detail.replaceChildren();
        photo.detail[english ? 1 : 0].split(english ? /(?<=[.!?])\s+/ : /(?<=。)/).filter(Boolean)
          .forEach(sentence => text(el('span', 'sentence', detail), sentence));
      });
    }
    // "Photo: author, Wikimedia Commons, license", plus "resized" for CC BY
    // and CC BY-SA (not for CC0 or the public domain).
    const credit = el('p', 'reference-photo-credit', caption);
    bindings.push(() => {
      const english = getLang() === 'en', comma = english ? ', ' : '、';
      const [name, href] = photo.license;
      credit.replaceChildren();
      // Each part keeps to one line ('credit-part' does not wrap); a line may break
      // only between parts (each followed by <wbr>, as Firefox finds no break
      // between two unwrapped boxes) or between the words of the photographer's name.
      const part = () => {
        const span = el('span', 'credit-part', credit);
        credit.append(document.createElement('wbr'));
        return span;
      };
      part().textContent = english ? 'Photo:' : '写真：';
      if (english) credit.append(' ');
      credit.append(photo.author + comma);
      const source = part();
      creditLink(source, 'Wikimedia Commons', photo.page);
      source.append(comma);
      const license = part();
      creditLink(license, Array.isArray(name) ? name[english ? 1 : 0] : name, href);
      if (photo.resized) license.append(english ? ', resized' : '、縮小');
    });
    return item;
  }
  function path(parent, d, className = 'ref-shape') { return svg('path', { d, class: className }, parent); }
  function rope(parent, d, highlight = false, name = '') {
    path(parent, d, 'ref-rope');
    path(parent, d, highlight ? 'ref-core ref-highlight' : name ? 'ref-core ref-rope-' + name.toLowerCase() : 'ref-core');
  }
  function label(parent, x, y, ja, en) {
    return bind(svg('text', { x, y, class: 'ref-label', 'text-anchor': 'middle',
      'font-family': "Meiryo, 'Yu Gothic', sans-serif" }, parent), ja, en);
  }
  function leader(parent, d, x, y, deep = false) {
    // A white ring sets the dot off from the rope under it; the leader runs
    // over the ring into the dot so the two read as one mark. `deep` picks a
    // dark dot for the mid-tone blue and orange ropes of the term tiles.
    svg('circle', { cx: x, cy: y, r: 5.5, class: 'ref-dot-halo' }, parent);
    // Always drive the leader all the way to the dot so a stray hand-set gap
    // between the last waypoint and the point it labels never slips in.
    const line = path(parent, `${d}L${x} ${y}`, 'ref-leader');
    line.setAttribute('data-anchor-leader', '');
    const dot = svg('circle', { cx: x, cy: y, r: 3.5, class: deep ? 'ref-dot ref-dot-deep' : 'ref-dot' }, parent);
    dot.setAttribute('data-anchor-dot', '');
    return line;
  }
  function arrow(parent, x1, y1, x2, y2) {
    const length = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / length, uy = (y2 - y1) / length;
    const bx = x2 - 10 * ux, by = y2 - 10 * uy;
    path(parent, `M${x1} ${y1}L${bx} ${by}`, 'ref-leader');
    const points = `${x2},${y2} ${bx - 5 * uy},${by + 5 * ux} ${bx + 5 * uy},${by - 5 * ux}`;
    svg('polygon', { points, class: 'ref-arrowhead' }, parent);
  }
  function parts(parent, patterned = false) {
    const drawing = figure(parent, '固定端と動端', 'Standing part and working end',
      '長い側が固定端、結ぶときに動かす先が動端です。',
      'The standing part is the long section; the working end is the tip moved while tying.');
    rope(drawing, 'M25 92C65 92 88 92 112 115S177 150 225 140');
    if (patterned) {
      // Stripes run across the last curve of the rope and stay inside it.
      const curve = [[112, 115], [136, 138], [177, 150], [225, 140]];
      const at = (t, axis) => (1 - t) ** 3 * curve[0][axis] + 3 * (1 - t) ** 2 * t * curve[1][axis]
        + 3 * (1 - t) * t * t * curve[2][axis] + t ** 3 * curve[3][axis];
      for (let t = .45; t < .9; t += .1) {
        const x = at(t, 0), y = at(t, 1), dx = at(t + .01, 0) - x, dy = at(t + .01, 1) - y;
        const size = Math.hypot(dx, dy), nx = -dy / size * 3, ny = dx / size * 3;
        path(drawing, `M${(x - nx).toFixed(1)} ${(y - ny).toFixed(1)}L${(x + nx).toFixed(1)} ${(y + ny).toFixed(1)}`,
          'ref-rope-stripe');
      }
      svg('polygon', { points: '220,131 238,137 223,149', class: 'ref-arrowhead' }, drawing);
    }
    label(drawing, 85, 31, '固定端', 'Standing part');
    leader(drawing, 'M85 43V80', 85, 95);
    label(drawing, 155, 209, '動端', 'Working end');
    leader(drawing, 'M194 190V172H225V151', 225, 140);
  }
  function bight(parent) {
    const drawing = figure(parent, 'バイト', 'Bight', '途中をU字に折り返します。交点はありません。',
      'A U-shaped bend in the rope has no crossing.');
    rope(drawing, 'M62 52V134C62 210 198 210 198 134V52');
    label(drawing, 130, 27, 'バイト', 'Bight');
    label(drawing, 130, 115, '交わらない', 'No crossing');
  }
  function loop(parent) {
    const drawing = figure(parent, 'ループと交点', 'Loop and crossing',
      'もやい結びでは、はじめに固定端に作るこの輪を「小さなループ」と呼びます。',
      'In this bowline, the loop first formed in the standing part is called the small loop.', 280);
    // The loop sits 30 units lower than the labels' row so the top label
    // keeps its distance from the rope; both leaders run through open space.
    rope(drawing, 'M40 220L180 100C220 45 40 45 80 100L220 220');
    path(drawing, 'M111 127L150 160', 'ref-gap');
    rope(drawing, 'M111 127L150 160');
    label(drawing, 130, 24, '小さなループ', 'Small loop');
    leader(drawing, 'M130 34V48', 130, 56.5);
    label(drawing, 130, 268, '交点', 'Crossing');
    leader(drawing, 'M130 248V150', 130, 147);
  }
  function fixedEye(parent, strength = false) {
    const drawing = figure(parent, strength ? '輪と結び目' : '余りと大きなループ',
      strength ? 'Loop and knot' : 'Tail and main loop',
      strength ? 'もやい結びの完成形です。大きなループは、引く側を引いても締まらない輪です。'
        : 'もやい結びの完成形です。余りは結び目から出た動端の残りです。',
      strength ? 'The completed bowline has a fixed main loop that does not tighten when the standing part is pulled.'
        : 'In the completed bowline, the tail is the remaining working end beyond the knot.', 400);
    drawBowline(drawing, 5, 'translate(18 26) scale(.72)', .5);
    if (strength) {
      label(drawing, 177, 28, '引く側', 'Pulling side');
      leader(drawing, 'M177 40V67H120', 107.4, 67.4);
      arrow(drawing, 70, 105, 70, 60);
      label(drawing, 130, 386, '大きさが一定', 'Fixed eye');
    } else {
      label(drawing, 130, 28, 'もやい結び', 'Bowline');
      label(drawing, 123, 277, '余り', 'Tail');
      leader(drawing, 'M123 255V244', 122.8, 231.7);
      label(drawing, 130, 386, '大きなループ', 'Main loop (eye)');
    }
    leader(drawing, 'M130 366V354H115.2', 115.2, 343.5);
  }
  function crossing(parent, back = false, compare = false) {
    // A is the blue rope and B the orange one, in the colors of the standing
    // part and the working end, so each keeps its color when the view flips.
    const top = back ? 'B' : 'A';
    const named = { A: ['青いロープ（A）', 'the blue rope (A)'], B: ['橙のロープ（B）', 'the orange rope (B)'] };
    const drawing = figure(parent, compare ? '交点を比べる' : back ? '裏からの交点' : '正面の交点',
      compare ? 'Compare a crossing' : back ? 'Crossing from the back' : 'Crossing from the front',
      compare ? `${named[top][0]}が上の例です。同じ輪郭でも、切れ目の位置が違います。`
        : back ? '裏から見ると、青いロープ（A）と橙のロープ（B）の左右が入れ替わり、上下も逆に見えます。'
          : '切れ目のある橙のロープ（B）は、青いロープ（A）の下をくぐっています。切れ目は、ロープを切ったという意味ではありません。',
      compare ? `${named[top][1][0].toUpperCase() + named[top][1].slice(1)} passes over. The outlines match, but the gap changes position.`
        : back ? 'From the back, the blue rope (A) and the orange rope (B) swap left and right,'
          + ' and their over-under order appears reversed.'
          : 'The orange rope (B), shown with a gap, passes under the blue rope (A). The gap does not mean that the rope is cut.');
    const rising = 'M55 170L205 65', falling = 'M55 65L205 170';
    // The rising rope ends at the top right; it is A except in the back view.
    const risingName = back && !compare ? 'B' : 'A', fallingName = risingName === 'A' ? 'B' : 'A';
    rope(drawing, rising, false, risingName);
    rope(drawing, falling, false, fallingName);
    const overFalling = back && compare;
    const over = overFalling ? 'M107 101L153 134' : 'M107 134L153 101';
    path(drawing, over, 'ref-gap');
    rope(drawing, over, false, overFalling ? fallingName : risingName);
    label(drawing, 130, 26, compare ? `${top}が上` : back ? '裏から見る' : '正面',
      compare ? `${top} over` : back ? 'Back view' : 'Front view');
    label(drawing, 32, 52, fallingName, fallingName).classList.add('ref-letter-' + fallingName.toLowerCase());
    label(drawing, 228, 52, risingName, risingName).classList.add('ref-letter-' + risingName.toLowerCase());
    label(drawing, 130, 214, `${top}が上`, `${top} passes over`);
    if (compare) svg('circle', { cx: 130, cy: 117.5, r: 32, class: 'ref-callout' }, drawing);
  }
  function math(parent) {
    const close = figure(parent, '両端をつなぐ', 'Join the ends',
      '点線部分で両端をつないだと考え、端のない閉じた線を調べます。',
      'Imagine joining the two ends along the dashed section to study a closed line.');
    rope(close, 'M103 62C25 74 45 186 130 186S235 74 157 62');
    path(close, 'M103 62Q130 46 157 62', 'ref-dashed');
    label(close, 130, 28, '両端をつなぐ', 'Join the ends');
    leader(close, 'M130 38V47', 130, 55);
    const deform = figure(parent, '切らずに形を変える', 'Deform without cutting',
      '円を細長くしても、切ったり線を通り抜けたりしなければ同じ結び目として扱います。',
      'A circle can stretch into an oval without cutting or passing through itself, so these represent the same knot.');
    svg('circle', { cx: 75, cy: 98, r: 39, class: 'ref-rope' }, deform);
    svg('circle', { cx: 75, cy: 98, r: 39, class: 'ref-core' }, deform);
    svg('ellipse', { cx: 198, cy: 98, rx: 22, ry: 60, class: 'ref-rope' }, deform);
    svg('ellipse', { cx: 198, cy: 98, rx: 22, ry: 60, class: 'ref-core' }, deform);
    arrow(deform, 129, 98, 159, 98);
    label(deform, 130, 205, '切らずに変形', 'Deform, do not cut');
  }
  function protection(parent) {
    const mark = figure(parent, '境界を示す', 'Mark a boundary',
      '注連縄は、ここが境界であることを示します。', 'Shimenawa mark a boundary.');
    path(mark, 'M49 70V188M211 70V188', 'ref-shape');
    rope(mark, 'M40 89Q130 118 220 89');
    path(mark, 'M94 104l-10 18 18 6-10 18M162 105l-10 18 18 6-10 18', 'ref-paper');
    label(mark, 130, 30, '示す', 'Mark');
    label(mark, 130, 217, '境界', 'Boundary');
    const reveal = figure(parent, '開封がわかる', 'Reveal opening',
      '継ぎ目をまたぐ封の破れは、開けられたことを知らせる手がかりです。',
      'A broken seal across a join can indicate that it has been opened.');
    svg('rect', { x: 53, y: 65, width: 154, height: 108, rx: 5, class: 'ref-shape' }, reveal);
    path(reveal, 'M130 65V173', 'ref-leader');
    path(reveal, 'M79 102H128L119 112L131 125L121 137H79ZM142 102H181V137H135L145 125L133 112Z', 'ref-block');
    label(reveal, 130, 30, 'わかる', 'Reveal');
    label(reveal, 130, 217, '破れた封', 'Broken seal');
    const block = figure(parent, '開けるのを止める', 'Block opening',
      '錠は、開ける動きを物理的に止めます。', 'A lock physically blocks opening.');
    path(block, 'M99 114V91A31 31 0 0 1 161 91V114', 'ref-shape');
    svg('rect', { x: 84, y: 109, width: 92, height: 67, rx: 8, class: 'ref-block' }, block);
    svg('circle', { cx: 130, cy: 137, r: 7, class: 'ref-arrowhead' }, block);
    path(block, 'M130 141V156', 'ref-leader');
    label(block, 130, 30, '止める', 'Block');
    label(block, 130, 217, '錠', 'Lock');
  }
  function sailing(parent) {
    // Side view of a square-rigged ship. The bowline rope runs from the
    // weather leech (the sail's windward edge) forward toward the bow.
    const drawing = figure(parent, '帆船の綱としてのbowline', 'Bowline as a ship’s rope',
      '横帆の船を横から描いた図です。帆の風上側のふちから、船首の方へ伸びる1本の綱を、色を変えて示します。この綱がbowlineです。結びそのものは描いていません。',
      'A side view of a square-rigged ship. A single rope — the bowline — runs from the sail’s windward edge toward the bow;'
        + ' the knot itself is not drawn.', 240);
    drawing.setAttribute('viewBox', '0 0 300 260');
    // Hull along the bottom.
    path(drawing, 'M40 210H260L230 235H70Z', 'ref-block');
    // Mast going up from the deck.
    path(drawing, 'M150 60V210', 'ref-shape');
    // Yard (horizontal spar) across the mast.
    path(drawing, 'M75 90H225', 'ref-shape');
    // Square sail hanging from the yard.
    path(drawing, 'M80 92H220L205 170H95Z', 'ref-sail');
    // Bowline: from the sail's leading (left) edge forward to the bow (left).
    rope(drawing, 'M82 92C55 110 45 170 55 205', true);
    label(drawing, 150, 26, '横帆の船', 'Square-rigged ship');
    // The rope's label sits above its upper end; the leader drops down the
    // open left margin and meets the rope from the side.
    label(drawing, 68, 64, 'bowline（綱）', 'Bowline (rope)');
    leader(drawing, 'M30 72V118', 59.5, 118, true);
    // The sail's leader comes in from the right and ends inside the sail.
    label(drawing, 272, 136, '帆', 'Sail');
    leader(drawing, 'M249 130', 185, 130);
  }
  function drawBowline(drawing, position, transform, from = 1, extend = 0, shape = 'standard', lead = 0, tip = true) {
    const frame = C.build(D.get('bowline'), { position, shape });
    const points = frame.points.filter(point => point.u >= from);
    if (lead) {
      // Carry the standing part straight back past its cut end, so that the
      // rope above the knot reads as the long side; the knot is unchanged.
      const start = points[0], next = C.atLength(points, start.len + 6);
      const size = Math.hypot(start.x - next.x, start.y - next.y) || 1;
      for (let step = 2; step <= lead; step += 2) {
        points.unshift({ ...start, x: start.x + (start.x - next.x) / size * step,
          y: start.y + (start.y - next.y) / size * step, len: start.len - step });
      }
    }
    if (extend) {
      // Carry the tail straight on past its tip so that a short tail can be
      // seen and measured; the knot itself is unchanged.
      const end = points.at(-1), back = C.atLength(points, end.len - 6);
      const size = Math.hypot(end.x - back.x, end.y - back.y) || 1;
      for (let step = 2; step <= extend; step += 2) {
        points.push({ ...end, x: end.x + (end.x - back.x) / size * step,
          y: end.y + (end.y - back.y) / size * step, len: end.len + step });
      }
    }
    const cuts = frame.crossings.map(crossing => {
      const half = (frame.radius + 2.5) / Math.max(.2, crossing.sin);
      return [crossing.under.len - half, crossing.under.len + half];
    });
    const ends = [points[0].len, points.at(-1).len];
    cuts.forEach(cut => ends.push(...cut));
    const stops = Array.from(new Set(ends)).sort((a, b) => a - b);
    const scene = svg('g', { transform, class: 'ref-bowline' }, drawing);
    for (let index = 1; index < stops.length; index++) {
      const start = stops[index - 1], end = stops[index], middle = (start + end) / 2;
      if (cuts.some(cut => middle > cut[0] && middle < cut[1])) continue;
      const run = [C.atLength(points, start), ...points.filter(p => p.len > start && p.len < end), C.atLength(points, end)];
      const d = run.map((point, i) => `${i ? 'L' : 'M'}${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join(' ');
      rope(scene, d);
      for (let length = Math.ceil(start / 16) * 16; length < end; length += 16) {
        const p = C.atLength(points, length), next = C.atLength(points, length + 1);
        if (p.role !== 'working') continue;
        const dx = next.x - p.x, dy = next.y - p.y, size = Math.hypot(dx, dy) || 1;
        path(scene, `M${p.x - dy / size * 3} ${p.y + dx / size * 3}`
          + `L${p.x + dy / size * 3} ${p.y - dx / size * 3}`, 'ref-rope-stripe');
      }
    }
    const last = points.at(-1), previous = C.atLength(points, last.len - 14);
    if (tip) arrow(scene, previous.x, previous.y, last.x, last.y);
    // Where the standing part ends, in the figure's own units, and the way
    // it points out of the knot; a pull arrow can carry straight on from it.
    const [, x, y, scale] = transform.match(/translate\(([-\d.]+) ([-\d.]+)\) scale\(([\d.]+)\)/).map(Number);
    const start = points[0], inner = C.atLength(points, start.len + 6);
    const size = Math.hypot(start.x - inner.x, start.y - inner.y) || 1;
    return { x: x + start.x * scale, y: y + start.y * scale,
      dx: (start.x - inner.x) / size, dy: (start.y - inner.y) / size };
  }
  function pullArrow(drawing, end, length = 40) {
    // Starts just beyond the rope's cut end so it reads as the same rope pulled.
    arrow(drawing, end.x + end.dx * 2, end.y + end.dy * 2, end.x + end.dx * length, end.y + end.dy * length);
  }
  function bowline(parent) {
    const drawing = figure(parent, '手順の図での位置', 'Locations in the step diagram',
      '手順と同じ、締める前の形です。A〜Dの印で、呼び名と位置を対応させています。',
      'This is the open form from the tying steps. Match the A–D marks to the names below.', 360);
    drawBowline(drawing, 4, 'translate(32 20) scale(.68)');
    const locations = [
      ['A', 30, 45, 'M47 45L116.3 54', 116.3, 54, '固定端', 'Standing part'],
      ['B', 235, 185, 'M222 185H207', 200, 185, '小さなループ', 'Small loop'],
      ['C', 235, 292, 'M218 292L193.8 287.4', 193.8, 287.4, '大きなループになる部分', 'The future main loop'],
      ['D', 110, 254, 'M121.4 247.7', 138, 236, '動端（結び終わると余り）', 'Working end (the tail after tying)']
    ];
    const names = el('dl', 'reference-part-key', drawing.parentElement);
    locations.forEach(([letter, x, y, d, targetX, targetY, ja, en]) => {
      leader(drawing, d, targetX, targetY);
      svg('circle', { cx: x, cy: y, r: 13, class: 'ref-block' }, drawing);
      const letterNode = label(drawing, x, y + 6, letter, letter);
      letterNode.classList.add('ref-letter');
      const row = el('div', '', names);
      text(el('dt', '', row), letter);
      bind(el('dd', '', row), ja, en);
    });
  }

  // Each tile names one part with a leader. The leader runs through open
  // space only: it never crosses a rope, and its dot sits just inside the
  // edge of the rope it names (`inset` units from the center line, toward
  // the leader). `point` is a u value on the bowline, `crossing` a crossing
  // id, and `target` a fixed point on the rope in tile units.
  const termCards = {
    ref1Body: [
      { english: 'working end', diagram: 'bowline', emphasis: 'working', label: ['動端', 'Working end'],
        point: 25, nameAt: [206, 36], via: [[220, 48], [220, 130]],
        alt: ['動端を濃くした、締める前のもやい結びです。矢じりがロープの先を示します。',
          'The working end is emphasized in the loose bowline; the arrowhead marks its tip.'] },
      { english: 'standing part', diagram: 'bowline', emphasis: 'standing', label: ['固定端', 'Standing part'],
        point: 1.05, nameAt: [170, 28], via: [[170, 40], [170, 61], [123, 61]],
        alt: ['固定端を濃くした、締める前のもやい結びです。青い無地の長い側です。',
          'The standing part is emphasized in the loose bowline; it is the long, plain blue section.'] },
      { english: 'tail', diagram: 'bowline', emphasis: 'tail', label: ['余り', 'Tail'],
        target: [136.5, 246], inset: 1, nameAt: [105, 272], via: [[117, 254]],
        alt: ['余りを濃くした、締める前のもやい結びです。結び目から出た短い先の部分です。',
          'The tail is emphasized in the loose bowline; it is the short end extending beyond the knot.'] },
      { english: 'bight', diagram: 'bight', emphasis: 'all', label: ['バイト', 'Bight'],
        target: [130, 225], nameAt: [130, 28], via: [[130, 40]],
        alt: ['1本のロープを、交わらせずにU字に折り返したバイトです。',
          'A bight is one rope bent into a U without crossing itself.'] },
      { english: 'loop', diagram: 'loop', emphasis: 'all', label: ['ループ', 'Loop'],
        target: [130, 64], inset: 5, nameAt: [130, 28], via: [[130, 40]],
        alt: ['1本のロープが1回交わるループです。下をくぐる側に切れ目があります。',
          'A loop has one self-crossing; the strand passing under has a gap.'] },
      { english: 'small loop', diagram: 'bowline', emphasis: 'small-loop', label: ['小さなループ', 'Small loop'],
        point: 9, nameAt: [198, 28], via: [[230, 40], [230, 189]],
        alt: ['小さなループを濃くした、締める前のもやい結びです。固定端の途中に作った輪です。',
          'The small loop is emphasized in the loose bowline; it was formed in the standing part.'] },
      { english: 'eye', diagram: 'bowline', emphasis: 'main-loop', label: ['大きなループ', 'Main loop'],
        target: [130, 326], nameAt: [130, 380], via: [[130, 360]],
        alt: ['大きなループを濃くした、締める前のもやい結びです。結んでできる大きな輪です。',
          'The main loop is emphasized in the loose bowline; it is the large eye formed by the knot.'] },
      { english: 'crossing', diagram: 'bowline', emphasis: 'crossing', label: ['交点', 'Crossing'],
        crossing: 'loop-cross', nameAt: [38, 150], via: [[70, 142]], inset: 3.5,
        alt: ['交点の2本を濃くした、締める前のもやい結びです。切れ目のある側が下をくぐります。',
          'The two strands at a crossing are emphasized in the loose bowline; the gapped strand passes under.'] }
    ]
  };

  function termRope(drawing, points, crossings, ranges, transform, scale = 1) {
    const scene = svg('g', { transform, class: 'reference-term-rope' }, drawing);
    const cuts = crossings.map(crossing => {
      const half = (7 + 1.5 / scale) / Math.max(.2, crossing.sin);
      return [crossing.under.len - half, crossing.under.len + half];
    });
    const tip = points.at(-1), previous = C.atLength(points, tip.len - 14 / scale);
    const first = points[0].len, last = previous.len;
    const stops = [first, last, ...cuts.flat(), ...ranges.flat()];
    for (let index = 1; index < points.length; index++) {
      if (points[index].role !== points[index - 1].role) {
        stops.push((points[index].len + points[index - 1].len) / 2);
      }
    }
    const ends = Array.from(new Set(stops.filter(length => length >= first && length <= last))).sort((a, b) => a - b);
    const emphasized = length => ranges.some(range => length >= range[0] && length <= range[1]);
    for (let index = 1; index < ends.length; index++) {
      const start = ends[index - 1], end = ends[index], mid = (start + end) / 2;
      if (cuts.some(cut => mid > cut[0] && mid < cut[1])) continue;
      const group = svg('g', { class: emphasized(mid) ? 'reference-term-highlight' : 'reference-term-context' }, scene);
      const run = [C.atLength(points, start), ...points.filter(p => p.len > start && p.len < end), C.atLength(points, end)];
      const d = run.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' ');
      const role = C.atLength(points, mid).role;
      svg('path', { d, class: 'flat-edge', 'stroke-width': 14 }, group);
      svg('path', { d, class: 'flat-color ' + role, 'stroke-width': 14 - 3 / scale }, group);
      if (role === 'working') for (let at = Math.ceil(start / 20) * 20; at < end; at += 20) {
        const p = C.atLength(points, at), q = C.atLength(points, at + 1);
        const dx = q.x - p.x, dy = q.y - p.y, size = Math.hypot(dx, dy) || 1, radius = 7 - 1.5 / scale;
        svg('path', { d: `M${p.x - dy / size * radius} ${p.y + dx / size * radius}`
          + `L${p.x + dy / size * radius} ${p.y - dx / size * radius}`,
        class: 'rope-stripe', 'stroke-width': 1.3 / scale }, group);
      }
    }
    const dx = tip.x - previous.x, dy = tip.y - previous.y, length = Math.hypot(dx, dy) || 1;
    const ux = dx / length, uy = dy / length, half = 5 / scale;
    const tipGroup = svg('g', { class: emphasized(tip.len) ? 'reference-term-highlight' : 'reference-term-context' }, scene);
    svg('polygon', { points: `${tip.x},${tip.y} ${previous.x - uy * half},${previous.y + ux * half}`
      + ` ${previous.x + uy * half},${previous.y - ux * half}`, class: 'tip-arrow' }, tipGroup);
    return scene;
  }

  function termDrawing(parent, entry) {
    const figureNode = el('figure', 'reference-term-figure', parent);
    const id = 'reference-term-' + ++serial;
    const isBowline = entry.diagram === 'bowline', height = isBowline ? 390 : 280;
    const drawing = svg('svg', { viewBox: `0 0 260 ${height}`, role: 'img', focusable: 'false',
      'aria-labelledby': id + '-title ' + id + '-desc', 'data-diagram': entry.diagram,
      'data-emphasis': entry.emphasis }, figureNode);
    bind(svg('title', { id: id + '-title' }, drawing), ...entry.label);
    bind(svg('desc', { id: id + '-desc' }, drawing), ...entry.alt);
    bindings.push(() => drawing.setAttribute('aria-label', entry.alt[getLang() === 'en' ? 1 : 0]));
    let target = entry.target && { x: entry.target[0], y: entry.target[1] };
    if (isBowline) {
      const frame = C.build(D.get('bowline'), { position: 4 });
      const points = frame.points.filter(point => point.u >= 1), at = u => C.atU(points, u);
      const crossing = entry.crossing && frame.crossings.find(value => value.id === entry.crossing);
      const smallLoop = frame.crossings.find(value => value.id === 'loop-cross');
      // Start the tail range before the last under-pass so the emphasized
      // portion is visibly longer than the arrow tip.
      const ranges = {
        working: [[at(18).len, at(36).len]], standing: [[at(1).len, at(18).len]],
        tail: [[at(32.5).len, at(36).len]], 'small-loop': [[smallLoop.a.len, smallLoop.b.len]],
        'main-loop': [[at(13).len, at(23).len]],
        crossing: crossing ? [crossing.a, crossing.b].map(point => [point.len - 25, point.len + 25]) : []
      }[entry.emphasis];
      termRope(drawing, points, frame.crossings, ranges, 'translate(25 18) scale(.7)', .7);
      if (!target) {
        const point = crossing || at(entry.point);
        target = { x: point.x * .7 + 25, y: point.y * .7 + 18 };
      }
    } else {
      const controls = entry.diagram === 'bight'
        ? [[64, 70], [64, 169], [83, 210], [130, 225], [177, 210], [196, 169], [196, 70]]
        : [[46, 230], [130, 140], [191, 90], [176, 65], [104, 65], [72, 92], [111, 137], [211, 230]];
      const points = C.sample(controls, 0, controls.length - 1, 24,
        [{ from: 0, role: 'standing' }, { from: controls.length / 2, role: 'working' }]);
      const crossings = C.findCrossings(points);
      const wholeRange = [[0, points.at(-1).len]];
      termRope(drawing, points, crossings, wholeRange, 'translate(0 0)');
    }
    // Pull the dot from the center line toward the leader so that the line
    // stays clear of the rope right up to the dot, which still sits on it.
    const [lastX, lastY] = entry.via.at(-1), inset = entry.inset ?? 3;
    const reach = Math.hypot(lastX - target.x, lastY - target.y) || 1;
    target = { x: target.x + (lastX - target.x) / reach * inset, y: target.y + (lastY - target.y) / reach * inset };
    const name = label(drawing, ...entry.nameAt, ...entry.label);
    const d = entry.via.map(([x, y], index) => `${index ? 'L' : 'M'}${x} ${y}`).join(' ');
    const line = leader(drawing, d, target.x, target.y, true);
    // Shift the leader's start to the nearest edge of the label's bbox so the
    // start-tolerance check does not depend on font metrics (which differ
    // between Chrome and Firefox). Runs on every language change via the
    // bindings callback so switching JA/EN re-aligns the start.
    const settle = () => {
      let box;
      try { box = name.getBBox(); } catch (error) { return; }
      if (!box || !box.width) return;
      const via = entry.via, [vx, vy] = via[0];
      // Parametrize the line from the label center through the first via
      // point, then clip it to the label bbox so the start sits on the edge.
      const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
      const dx = vx - cx, dy = vy - cy, len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      // Distance from the center to the label box edge in direction (ux, uy).
      const tx = Math.abs(ux) > 1e-6 ? (box.width / 2) / Math.abs(ux) : Infinity;
      const ty = Math.abs(uy) > 1e-6 ? (box.height / 2) / Math.abs(uy) : Infinity;
      const half = Math.min(tx, ty);
      const sx = cx + ux * half, sy = cy + uy * half;
      // Nudge one pixel out so the start sits just outside the label box.
      const nx = sx + ux * 1.2, ny = sy + uy * 1.2;
      const rest = via.slice(1).map(([x, y]) => `L${x} ${y}`).join(' ');
      line.setAttribute('d', `M${nx} ${ny} ${rest} L${target.x} ${target.y}`);
    };
    bindings.push(settle);
    return drawing;
  }

  function addTerms(parent, key) {
    const metadata = termCards[key];
    if (!metadata) return false;
    const container = el('div', 'reference-term-list', parent);
    metadata.forEach((entry, index) => {
      const row = el('div', 'reference-term-row', container);
      row.dataset.term = entry.emphasis;
      termDrawing(row, entry);
      const description = el('dl', 'reference-term-text panel-prose', row);
      const name = el('dt', '', description);
      const star = el('span', '', name);
      star.setAttribute('aria-hidden', 'true');
      const accessible = el('span', 'sr-only', name);
      const term = el('span', '', name);
      const english = el('span', 'reference-term-english', name);
      const definition = el('dd', '', description);
      bindings.push(() => {
        const lang = getLang(), block = M.t(key, {}, lang).filter(value => value.type === 'term')[index];
        const used = block.term.startsWith('★');
        star.textContent = used ? '★' : '';
        accessible.hidden = !used;
        text(accessible, M.t('termUsed', {}, lang));
        text(term, block.term.replace(/^★\s*/, '').replace(/（[a-z ]+）$/i, ''));
        english.hidden = lang === 'en';
        text(english, '(' + entry.english + ')');
        definition.replaceChildren();
        block.sentences.forEach(sentence => text(el('span', 'sentence', definition), sentence));
      });
    });
    return true;
  }

  function knotTypes(parent) {
    [photos.hitch, photos.bend, photos.loopKnot].forEach(photo => photoFigure(parent, photo));
  }
  function states(parent) {
    const loose = figure(parent, 'ゆるい形', 'Loose form',
      'もやい結びの、締める前のゆるい形です。固定端を引く矢印があります。',
      'The loose form of a bowline, before tightening; an arrow shows the pull on the standing part.', 360);
    pullArrow(loose, drawBowline(loose, 4, 'translate(60 40) scale(.6)'));
    label(loose, 130, 348, 'ゆるい形', 'Loose');
    // The tightened knot is small, so both the standing part and the tail are
    // carried on past their cut ends to read as the long side and the tail.
    const tight = figure(parent, '締め終えた形', 'Tightened form',
      'もやい結びを締め終えた形です。固定端を引く矢印があります。',
      'The tightened bowline after pulling the standing part.', 360);
    pullArrow(tight, drawBowline(tight, 5, 'translate(60 42) scale(.6)', 1, 50, 'standard', 80));
    label(tight, 130, 348, '締めた形', 'Tightened');
    [photos.laid, photos.braid, photos.kernmantle].forEach(photo => photoFigure(parent, photo));
  }
  function compareShapes(parent) {
    const twoForms = figure(parent, '2つの形を並べる', 'Two forms side by side',
      '左が標準のもやい結び、右がカウボーイ・ボーラインです。',
      'The standard bowline on the left, the cowboy bowline on the right.', 340);
    // Widen the viewBox so the right figure never gets clipped and labels
    // sit above the ropes with a clear margin.
    twoForms.setAttribute('viewBox', '0 0 300 340');
    drawBowline(twoForms, 4, 'translate(-15 30) scale(.5)');
    drawBowline(twoForms, 4, 'translate(145 30) scale(.5)', 1, 0, 'cowboy');
    label(twoForms, 65, 22, '標準', 'Standard');
    label(twoForms, 225, 22, 'カウボーイ', 'Cowboy');
    label(twoForms, 150, 320, '余りの位置が違う', 'Tail position differs');
  }
  function twistShapes(parent) {
    const twist = figure(parent, '2通りのひねり', 'Two twists',
      '小さなループのひねり方の2通りです。左が手順どおり、右が逆です。切れ目のある側が下をくぐります。',
      'The two ways to twist the small loop: as in the steps on the left, reversed on the right.'
        + ' The strand with a gap passes under.', 250);
    // Both loops are cut from the shared knot data: the standing part comes
    // down from its end at the top, goes round the small loop, crosses itself
    // once and carries on down. Only which pass lies on top differs, and that
    // is read from the data too (the plain bowline and the reversed loop).
    [['standard', 70, '手順どおり', 'As in the steps'], ['reversed-loop', 190, '逆', 'Reversed']]
      .forEach(([shape, center, ja, en]) => {
        const frame = C.build(D.get('bowline'), { position: 4, shape });
        const cross = frame.crossings.find(value => value.id === 'loop-cross');
        const all = frame.points.filter(point => point.u >= 1);
        const first = all[0].len, last = cross.b.len + 130;
        const points = all.filter(point => point.len <= last);
        const xs = points.map(point => point.x), ys = points.map(point => point.y);
        const left = Math.min(...xs), right = Math.max(...xs), top = Math.min(...ys), bottom = Math.max(...ys);
        const scale = Math.min(105 / (right - left), 170 / (bottom - top));
        const x = center - (left + right) / 2 * scale, y = 20 - top * scale;
        const group = svg('g', { transform: `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale.toFixed(4)})`,
          class: 'ref-bowline ref-twist', 'data-shape': shape }, twist);
        const half = (frame.radius + 2.5) / Math.max(.2, cross.sin);
        const cut = [cross.under.len - half, cross.under.len + half];
        [[first, cut[0]], [cut[1], last]].forEach(([from, to]) => {
          const run = [C.atLength(all, from), ...points.filter(p => p.len > from && p.len < to), C.atLength(all, to)];
          const d = run.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(' ');
          rope(group, d);
          group.lastChild.dataset.from = from.toFixed(1);
          group.lastChild.dataset.to = to.toFixed(1);
        });
        label(twist, center, 20 + (bottom - top) * scale + 36, ja, en);
      });
    twistCombinations(parent);
  }
  function twistCombinations(parent) {
    // At narrow widths, a compact list is easier to read than the pair of
    // SVG twists above; `ref-combinations` is hidden above 600 CSS px.
    const panel = el('figure', 'reference-figure ref-combinations', parent);
    const caption = el('figcaption', '', panel);
    bind(el('span', '', caption), '3つの選び方の8通り', 'Eight combinations of three choices');
    const list = el('ol', 'ref-combinations-list', panel);
    // Each row carries three binary picks (twist / working-end pass / standing-part path)
    // plus a short outcome word: "closed" means the main loop stays, "open" means it opens.
    const rows = [
      ['手順どおり', '手順どおり', '手順どおり', '標準', 'standard', 'A'],
      ['手順どおり', '手順どおり', '逆', 'カウボーイ', 'cowboy', 'A'],
      ['逆', '逆', '手順どおり', 'カウボーイの裏', 'cowboy (mirror)', 'A'],
      ['逆', '逆', '逆', '標準の裏', 'standard (mirror)', 'A'],
      ['手順どおり', '逆', '手順どおり', '開く', 'main loop opens', 'B'],
      ['手順どおり', '逆', '逆', '開く', 'main loop opens', 'B'],
      ['逆', '手順どおり', '手順どおり', '開く', 'main loop opens', 'B'],
      ['逆', '手順どおり', '逆', '開く', 'main loop opens', 'B']
    ];
    const headings = [['ひねり', 'Twist'], ['通し', 'Pass'], ['回り', 'Path'], ['結果', 'Result']];
    const table = el('table', 'ref-combinations-table', panel);
    const thead = el('thead', '', table);
    const headRow = el('tr', '', thead);
    const num = el('th', '', headRow);
    num.setAttribute('scope', 'col');
    bind(num, '#', '#');
    headings.forEach(pair => {
      const th = el('th', '', headRow);
      th.setAttribute('scope', 'col');
      bind(th, pair[0], pair[1]);
    });
    const tbody = el('tbody', '', table);
    rows.forEach((row, index) => {
      const tr = el('tr', 'ref-combination-' + row[5].toLowerCase(), tbody);
      const n = el('th', '', tr);
      n.setAttribute('scope', 'row');
      text(n, String(index + 1));
      [0, 1, 2].forEach(column => {
        const td = el('td', '', tr);
        bind(td, row[column] === '逆' ? '逆' : '手順', row[column] === '逆' ? 'reverse' : 'as steps');
      });
      const result = el('td', '', tr);
      bind(result, row[3], row[4]);
    });
    // What the column names and the results mean, and where each choice is made in the steps.
    const key = el('ul', 'ref-combinations-key', panel);
    [['ひねり：小さなループのひねり方（手順1の交点1）', 'Twist: which way the small loop is twisted (crossing 1 in step 1)'],
      ['通し：動端の通し方（手順2の交点2と3）',
        'Pass: from which side the working end goes through the small loop (crossings 2 and 3 in step 2)'],
      ['回り：手順3と4で、動端が固定端のまわりを回る通り方（交点4と5）。手順＝下をくぐってから上を通る、逆＝上を通ってから下をくぐる',
        'Path: how the working end goes around the standing part in steps 3 and 4 (crossings 4 and 5);'
          + ' as steps = under, then over; reverse = over, then under'],
      ['手順：手順のとおり、逆：手順と反対', 'As steps: as in the steps; reverse: the other way'],
      ['標準の裏・カウボーイの裏：その形を左右逆に結んだ形（鏡写し）', 'Mirror: that form tied with left and right reversed'],
      ['開く：大きなループに力をかけると開くと考えられる形', 'Main loop opens: a form whose main loop appears to open under load']]
      .forEach(([ja, en]) => bind(el('li', '', key), ja, en));
    // Keep the list and the pair of twist SVGs from both appearing at once.
    list.hidden = true;
  }
  function checkFlow(parent) {
    const flow = figure(parent, '判定の順', 'Order of the check',
      '判定の5段を、上から順に箱と矢印で示した図です。',
      'The five tests of the check, from top to bottom, joined by arrows.', 360);
    const steps = [
      ['1 数える', '1 Count'], ['2 どちらが上か', '2 Over or under'],
      ['3 端の位置', '3 Endpoint'], ['4 2つの動かし方', '4 Two moves'], ['5 行列式', '5 Determinant']
    ];
    steps.forEach(([ja, en], index) => {
      const y = 40 + index * 60;
      svg('rect', { x: 50, y, width: 160, height: 40, class: 'ref-shape' }, flow);
      label(flow, 130, y + 25, ja, en);
      if (index < steps.length - 1) arrow(flow, 130, y + 45, 130, y + 58);
    });
  }
  // Card 12: the overhand knot with its ends joined, cut where the line passes
  // under a crossing, so its three pieces can be named a, b and c.
  function pieces(parent) {
    const drawing = figure(parent, '止め結びの形の3つの部分', 'Three pieces of the overhand shape',
      '止め結びの両端をつないだ形です。線は交点の下をくぐる所で切れて見え、a・b・cの3つの部分に分かれます。交点には1・2・3の番号を付けています。',
      'The overhand knot with its two ends joined. The line looks cut where it passes under a crossing,'
        + ' which splits it into three pieces, a, b and c. The crossings are numbered 1, 2 and 3.');
    [
      'M112 160L106 152 100 144 96 135 92 126 89 116 87 107 86 98 85 88 86 80 87 71 89 63 92 56 96 49 100 43 104 38 110 34'
        + ' 115 30 121 28 127 27 133 27 139 28 144 30 150 33 155 37 160 42 164 48 168 55 170 62 173 70 174 79',
      'M167 127L163 137 159 145 153 154 147 161 141 169 134 175 126 181 118 186 110 190 102 193 94 195 86 197 79 197 72 196'
        + ' 65 195 59 193 53 189 48 185 45 181 42 176 39 170 38 164 38 158 39 151 41 145 44 138 48 132 53 126 59 120 65 114',
      'M111 96L121 95 131 94 141 95 151 96 160 98 169 101 178 105 186 109 194 114 201 119 206 125 211 131 216 137 219 144'
        + ' 221 151 222 157 222 163 221 169 219 175 216 180 212 185 207 189 202 192 196 195 189 196 182 197 174 197 167 196'
        + ' 159 193 151 190'
    ].forEach(d => rope(drawing, d));
    // Each letter has a short leader to its piece. The crossings are numbered by the
    // piece that passes over them (1 over a, 2 over b, 3 over c), so the rows of the
    // table in the text read 1, 2, 3 and its columns a, b, c.
    label(drawing, 76, 30, 'a', 'a');
    leader(drawing, 'M83 31', 100, 43);
    label(drawing, 22, 222, 'b', 'b');
    leader(drawing, 'M28 211', 45, 188);
    label(drawing, 240, 150, 'c', 'c');
    leader(drawing, 'M233 146', 221, 147);
    [[1, 87, 106, 60, 88], [2, 133, 176, 133, 210], [3, 171, 103, 198, 86]].forEach(([n, x, y, cx, cy]) => {
      const mark = svg('g', { class: 'ref-crossing-number' }, drawing);
      const length = Math.hypot(x - cx, y - cy), r = 9;
      path(mark, `M${cx + (x - cx) / length * r} ${cy + (y - cy) / length * r}L${x} ${y}`, 'number-line');
      svg('circle', { cx, cy, r, class: 'number-circle' }, mark);
      text(svg('text', { x: cx, y: cy + 4.5, class: 'number-text', 'text-anchor': 'middle', 'font-size': 13 }, mark), String(n));
    });
  }
  function checkPhotos(parent) {
    photoFigure(parent, photos.bowlineUnfinished);
    photoFigure(parent, photos.bowlineFinished);
    const checks = el('ol', 'reference-checks', parent);
    bind(el('li', '', checks), '① 目で見る', '1. Look with your eyes');
    bind(el('li', '', checks), '② 手でさわる', '2. Feel with your hands');
  }
  function tallyTable(parent) {
    const figureNode = el('figure', 'reference-figure reference-tally', parent);
    const id = 'reference-tally-' + ++serial;
    const captionJa = '5つの資料と結び';
    const captionEn = 'Five sources and knots';
    const descJa = '横に5つの資料、縦に3つの結び、丸印でどの資料がどの結びを載せているかを示します。';
    const descEn = 'Five source columns and three knot rows show which source mentions each knot.';
    // Where the table is wider than the card, only this frame scrolls sideways;
    // it takes keyboard focus so it can be scrolled without a pointer.
    const scroller = el('div', 'tally-scroller', figureNode);
    scroller.tabIndex = 0;
    scroller.setAttribute('role', 'region');
    scroller.setAttribute('aria-labelledby', id + '-caption');
    const table = el('table', 'tally-table', scroller);
    table.setAttribute('aria-labelledby', id + '-caption');
    const caption = el('caption', '', table);
    caption.id = id + '-caption';
    // Column headers show the short source name so no numbered legend is needed.
    // The full source titles stay in the sources list below the card.
    const columns = [
      ['沼津', 'Numazu'], ['横浜', 'Yokohama'], ['藤沢', 'Fujisawa'],
      ['神奈川', 'Kanagawa'], ['ポートランド', 'Portland']
    ];
    const rows = [
      ['もやい結び', 'Bowline', [1, 1, 1, 1, 1]],
      ['巻き結び', 'Clove hitch', [1, 1, 1, 1, 1]],
      ['本結び', 'Square knot', [1, 0, 1, 1, 1]]
    ];
    const thead = el('thead', '', table);
    const headRow = el('tr', '', thead);
    const corner = el('th', '', headRow);
    corner.setAttribute('scope', 'col');
    bind(corner, '結び', 'Knot');
    columns.forEach(pair => {
      const th = el('th', '', headRow);
      th.setAttribute('scope', 'col');
      bind(el('span', 'tally-col', th), pair[0], pair[1]);
    });
    const tbody = el('tbody', '', table);
    rows.forEach(row => {
      const tr = el('tr', '', tbody);
      const th = el('th', '', tr);
      th.setAttribute('scope', 'row');
      bind(th, row[0], row[1]);
      row[2].forEach((filled, index) => {
        const td = el('td', filled ? 'tally-yes' : 'tally-no', tr);
        td.textContent = filled ? '○' : '×';
        bindings.push(() => {
          const name = getLang() === 'en' ? columns[index][1] : columns[index][0];
          const marker = filled ? (getLang() === 'en' ? 'yes' : '載せている') : (getLang() === 'en' ? 'no' : '載せていない');
          td.setAttribute('aria-label', name + ': ' + marker);
        });
      });
    });
    // Short key for the ○/× marks, placed below the table.
    const key = el('p', 'tally-key', figureNode);
    bind(key, '○＝資料に載っている、×＝載っていない', '○ means the source lists it; × means it does not.');
    bindings.push(() => {
      const english = getLang() === 'en';
      text(caption, english ? captionEn : captionJa);
    });
  }
  function tailRuler(parent) {
    const ruler = figure(parent, '余りの長さ', 'Tail length',
      'もやい結びの締め終えた形に、余りの脇へものさしを当てた図です。目盛りの数は書いていません。',
      'A ruler is held beside the tail of the tightened bowline; the scale has no numbers.', 340);
    ruler.setAttribute('viewBox', '0 0 300 340');
    // Tightened bowline drawn from the shared data. Its tail hangs down into
    // the main loop; the ruler stands right beside it, inside the loop. The
    // standing part is carried up past the knot.
    drawBowline(ruler, 5, 'translate(65 -65) scale(.9)', 1, 40, 'standard', 34);
    svg('rect', { x: 175, y: 176, width: 9, height: 54, class: 'ref-shape' }, ruler);
    for (let y = 180; y < 230; y += 5) {
      path(ruler, `M184 ${y}H${y % 10 === 0 ? 177 : 180}`, 'ref-stripe');
    }
    // The knot's label is on the open left side; the tail's label sits in
    // the main loop below the tail and its leader meets the tail's tip.
    label(ruler, 72, 74, '結び目', 'Knot');
    leader(ruler, 'M104 68', 159, 68);
    label(ruler, 194, 284, '余り', 'Tail');
    leader(ruler, 'M194 264', 193.6, 228.5);
  }
  function materials(parent) {
    // Kuremona (vinylon) has no photo: the card shows the three materials that do.
    [photos.nylon, photos.polyester, photos.manila].forEach(photo => photoFigure(parent, photo));
  }
  function damage(parent) {
    // The rope itself shows the damage; what to keep away from it is in the text.
    photoFigure(parent, photos.damage);
  }
  function paracord(parent) {
    photoFigure(parent, photos.paracord);
  }
  // Knots that are not ropework knots are drawn as beads and wound blocks, so
  // that no crossing has to be read (cards 32 and 36).
  function bead(parent, x, y) { svg('circle', { cx: x, cy: y, r: 6, class: 'ref-bead' }, parent); }
  function longKnot(parent, x, y, turns) {
    // A wound knot: one light line across the block for each turn.
    const height = turns * 6 + 6, top = y - height / 2;
    svg('rect', { x: x - 7, y: top, width: 14, height, rx: 5, class: 'ref-bead' }, parent);
    for (let turn = 0; turn < turns; turn++) {
      const at = top + 6 + turn * 6;
      path(parent, `M${x - 5} ${at}H${x + 5}`, 'ref-rope-stripe');
    }
  }
  function khipu(parent) {
    const drawing = figure(parent, 'キープの数の表し方', 'How a khipu shows numbers',
      '横に張った太い主ひもから、細いひもが4本下がっています。点線の段は、上から百の位・十の位・一の位です。'
        + '百と十の段は、ひと結びを丸い粒で、その数だけ描いています。一の段は、巻いた回数を横の筋で示した、細長いかたまりです。'
        + '空いた段は0です。2本目のひもは205を表します。',
      'Four thin cords hang from a thick main cord. The dotted rows are, from the top, the hundreds, the tens and the ones.'
        + ' In the hundreds and tens rows, each single knot is a round bead. In the ones row, a long knot is a narrow block'
        + ' whose light lines count its turns. An empty row means 0. The second cord shows 205.', 260);
    const cords = [92, 138, 184, 230], rows = [88, 136, 186];
    // Hundreds, tens and ones on each cord: 134, 205, 23 and 310. No ones
    // digit is 1, which is tied in a different shape that is not drawn here.
    const values = [[1, 3, 4], [2, 0, 5], [0, 2, 3], [3, 1, 0]];
    cords.forEach(x => rope(drawing, `M${x} 44V212`));
    rope(drawing, 'M62 44H248');
    rows.forEach((y, index) => {
      // The dotted line stops short of each cord so that it never meets one.
      let from = 66;
      cords.forEach(x => { path(drawing, `M${from} ${y}H${x - 13}`, 'ref-guide'); from = x + 13; });
      path(drawing, `M${from} ${y}H252`, 'ref-guide');
      label(drawing, 30, y + 6, ['百', '十', '一'][index], ['100s', '10s', '1s'][index]);
    });
    cords.forEach((x, index) => {
      const [hundreds, tens, ones] = values[index];
      [[hundreds, rows[0]], [tens, rows[1]]].forEach(([count, y]) => {
        for (let k = 0; k < count; k++) bead(drawing, x, y + (k - (count - 1) / 2) * 13);
      });
      if (ones) longKnot(drawing, x, rows[2], ones);
    });
    label(drawing, cords[1], 248, '205', '205');
  }
  function warazan(parent) {
    const drawing = figure(parent, '藁算と易経の一文', 'Warazan and a line from the Yijing',
      '上で1つに束ねた、長さの違うわら4本です。わらに付いた丸い粒が、結び目です。'
        + '右の巻物の字は、『易経』の「上古結繩而治」（大昔は縄を結んで世を治めた）です。',
      'Four straws of different lengths, tied together at the top. The round beads on the straws are the knots.'
        + ' The characters on the scroll on the right are the line from the Yijing that means'
        + ' “in high antiquity, people governed by knotting cords”.', 250);
    // Each straw leaves the bundle straight down, then bends out to its own length.
    const straws = [[60, 34, 200], [70, 64, 228], [80, 98, 190], [90, 128, 214]];
    const bezier = (a, b, c, d, t) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;
    const knots = [[.35, .7], [.5], [.3, .55, .8], [.45, .75]];
    straws.forEach(([x, endX, endY], index) => {
      rope(drawing, `M${x} 34V70C${x} 110 ${endX} ${endY - 60} ${endX} ${endY}`);
      knots[index].forEach(t => bead(drawing, bezier(x, x, endX, endX, t), bezier(70, 110, endY - 60, endY, t)));
    });
    svg('rect', { x: 52, y: 46, width: 46, height: 16, rx: 5, class: 'ref-bead' }, drawing);
    [60, 70, 80, 90].forEach(x => path(drawing, `M${x} 48V60`, 'ref-rope-stripe'));
    svg('rect', { x: 160, y: 46, width: 70, height: 184, class: 'ref-block' }, drawing);
    path(drawing, 'M152 46H238M152 230H238', 'ref-shape');
    // The six characters stay as they are in both languages; the caption gives the meaning.
    Array.from('上古結繩而治').forEach((character, index) => label(drawing, 195, 80 + index * 27, character, character));
  }
  function closedRope(parent, points, colored = false, gap = 8) {
    // A closed curve with a gap in the strand passing under at each crossing,
    // as in card 6. A gap that runs past the start carries on from the end.
    // `colored` draws each strand of a braid in its own color: the color
    // changes where the strand number of the points changes (at a top end).
    // `gap` is how far each cut end stands from the middle of the strand over.
    const total = points.at(-1).len, cuts = [];
    C.findCrossings(points).forEach(crossing => {
      const half = gap / Math.max(.2, crossing.sin), at = crossing.under.len;
      if (at - half < 0) cuts.push([at - half + total, total], [0, at + half]);
      else if (at + half > total) cuts.push([at - half, total], [0, at + half - total]);
      else cuts.push([at - half, at + half]);
    });
    const stops = Array.from(new Set([0, total, ...cuts.flat()])).sort((a, b) => a - b);
    const runs = [];
    for (let index = 1; index < stops.length; index++) {
      const start = stops[index - 1], end = stops[index], middle = (start + end) / 2;
      if (cuts.some(cut => middle > cut[0] && middle < cut[1])) continue;
      const last = runs.at(-1);
      if (last && last.end === start) last.end = end;
      else runs.push({ start, end });
    }
    const piece = ({ start, end }) => [C.atLength(points, start), ...points.filter(p => p.len > start && p.len < end),
      C.atLength(points, end)];
    // The run through the start point is drawn in one piece, with no seam.
    const lines = runs.length > 1 && runs[0].start === 0 && runs.at(-1).end === total
      ? [[...piece(runs.pop()), ...piece(runs.shift()).slice(1)], ...runs.map(piece)] : runs.map(piece);
    const group = svg('g', { class: 'ref-closed' }, parent);
    const d = line => line.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join('');
    if (!colored) { lines.forEach(line => rope(group, d(line))); return; }
    // Lengths past the start point are counted on from `total`, so the run
    // through the start can be cut like any other.
    const changes = points.filter((p, i) => i + 1 < points.length && p.strand !== points[i + 1].strand).map(p => p.len);
    if (points[0].strand !== points.at(-1).strand) changes.push(total);
    const strandAt = len => points.find(p => p.len > len % total).strand;
    const span = (start, end) => start >= total ? piece({ start: start - total, end: end - total })
      : end > total ? [...piece({ start, end: total }), ...piece({ start: 0, end: end - total }).slice(1)] : piece({ start, end });
    lines.forEach(line => {
      // One outline for the whole run, so no seam shows where the color changes.
      path(group, d(line), 'ref-rope');
      const start = line[0].len, end = line.at(-1).len + (line.at(-1).len < start ? total : 0);
      const stops = [start, ...[...changes, ...changes.map(len => len + total)].filter(len => len > start && len < end), end];
      for (let index = 1; index < stops.length; index++) {
        // A piece after a color change starts a little early and covers the
        // end of the one before, so no hairline shows between the colors.
        const part = span(stops[index - 1] - (index > 1 ? .8 : 0), stops[index]);
        path(group, d(part), 'ref-core ref-strand-' + (strandAt((stops[index - 1] + stops[index]) / 2) + 1));
      }
    });
  }
  function braidKnot(parent) {
    const drawing = figure(parent, '8の字結び目を組みひもで', 'The figure-eight knot as a braid',
      '3本のひもで、σ1 と σ2⁻¹ の交差を2回くり返した組みひもです。上を通るひもは切れ目なしで、下をくぐるひもに切れ目を入れています。'
        + 'どのひもも、上と下を交互に通ります。右側の3本の弧で上の端と下の端をつなぐと、下の8の字結び目と同じ結び目になります。'
        + '上の端の番号1・2・3から出るひもを、右側の弧を通って上の端へ戻るまで、それぞれ青・橙・灰色で描いています。'
        + '弧でつなぐと3本のひもは1本の輪につながるので、上の端で色が入れ替わります。',
      'A braid on three strands that repeats the crossings σ1 and σ2⁻¹ twice. The strand passing over is drawn whole;'
        + ' the strand passing under has a gap. Every strand passes over and under in turn. Joining the top and bottom ends'
        + ' with the three arcs on the right gives the same knot as the figure-eight knot below.'
        + ' The strands leaving the top ends numbered 1, 2 and 3 are blue, orange and gray, each until its arc on the right'
        + ' brings it back to a top end.'
        + ' Joined by the arcs, the three strands make one closed loop, so the colors change over at the top ends.', 648);
    const shapes = C.braidFigure();
    closedRope(drawing, shapes.braid, true);
    // Each number stands just left of its strand's straight top end.
    [44, 84, 124].forEach((x, index) => {
      label(drawing, x - 19, 116, String(index + 1), String(index + 1)).classList.add('ref-strand-number');
    });
    arrow(drawing, 130, 348, 130, 382);
    // The knot is drawn about as wide as the braid; its longer gaps show
    // plainly on both sides of each strand passing over.
    closedRope(drawing, shapes.knot, false, 12);
    label(drawing, 130, 28, '3本で2回くり返す', 'Twice on 3 strands');
    label(drawing, 130, 635, '8の字結び目', 'Figure-eight knot');
  }
  function coil(parent) {
    // One coiled rope, drawn loop over loop; no knot and no person.
    const drawing = figure(parent, '巻いてまとめたロープ', 'A coiled rope',
      'ロープを同じ大きさの輪に巻いて、ひと束にまとめた形です。右下と左上に、両方の端が出ています。',
      'A rope wound into loops of the same size and kept as one bundle. Its two ends come out at the lower right and the upper left.');
    rope(drawing, 'M70 74C58 56 46 44 30 38');
    [118, 126, 134, 142].forEach(x => rope(drawing, `M${x - 72} 105A72 52 0 1 0 ${x + 72} 105A72 52 0 1 0 ${x - 72} 105Z`));
    rope(drawing, 'M206 130C218 150 220 168 236 180');
    label(drawing, 130, 215, '巻いてまとめたロープ', 'A coiled rope');
  }
  function topology(parent) {
    // Card 38: the same bowline twice, with its ends open and then joined.
    const open = figure(parent, '開いたひも', 'Open ends',
      '両端が開いたままのもやい結びです。余りの端を結び目の中から逆にたどって引き抜くと、まっすぐな1本になります。',
      'A bowline with both ends left open. Pulling the tail back out through the knot leaves one straight piece.', 320);
    drawBowline(open, 5, 'translate(46.4 -46) scale(.55)', 1, 0, 'standard', 0, false);
    arrow(open, 200, 214, 200, 246);
    label(open, 95, 236, '端を引き抜ける', 'Pull the end out');
    rope(open, 'M40 270H220');
    label(open, 130, 306, 'まっすぐな1本', 'One straight piece');
    const closed = figure(parent, '閉じた輪', 'A closed loop',
      '同じもやい結びの両端を、点線の道でつないだ形です。点線は大きなループの下をくぐって、余りの端へつながります。'
        + '両端をつなぐと、端を引き抜けません。',
      'The same bowline with its two ends joined along the dashed path. The dashed path passes under the main loop'
        + ' and joins the tail. With the ends joined, there is no end to pull out.', 320);
    // The join goes first so that the rope of the main loop covers it where it passes under.
    path(closed, 'M126.4 135.3L126.4 236C126.4 266 32 266 32 160C32 70 113.6 16 113.6 48.1', 'ref-dashed');
    drawBowline(closed, 5, 'translate(46.4 -21.85) scale(.55)', 1, 0, 'standard', 0, false);
    label(closed, 130, 290, '両端をつなぐ', 'Join the ends');
    label(closed, 130, 312, '引き抜けない', 'Cannot be pulled out');
  }
  function restraints(parent) {
    // Card 27: a bundled rope, sealed iron manacles and handcuffs with a key.
    // Only the outside of each tool is drawn: no person, no hand, nothing inside a lock.
    const drawing = figure(parent, '縄・手鎖・手錠', 'Rope, tegusari and handcuffs',
      '束ねた縄、紙の封と印のある手鎖、鍵の付いた金属の手錠が、左から順に並んでいます。',
      'A bundled rope, tegusari manacles with a paper seal and a stamp, and metal handcuffs with a key,'
        + ' in order from left to right.', 200);
    drawing.setAttribute('viewBox', '0 34 300 166');
    // Metal is a gray band with an ink edge, so no face turns pale in the dark theme.
    const metal = (d, width = 6) => {
      path(drawing, d, 'ref-metal-edge').setAttribute('stroke-width', String(width + 4));
      path(drawing, d, 'ref-metal').setAttribute('stroke-width', String(width));
    };
    const ring = (x, y, r) => `M${x - r} ${y}A${r} ${r} 0 1 0 ${x + r} ${y}A${r} ${r} 0 1 0 ${x - r} ${y}Z`;
    // (1) A hank of rope; the knot that holds it is a round lump.
    [38, 45, 52].forEach(x => rope(drawing, `M${x} 58C${x - 22} 58 ${x - 22} 136 ${x} 136C${x + 22} 136 ${x + 22} 58 ${x} 58Z`));
    svg('circle', { cx: 45, cy: 58, r: 9, class: 'ref-bead' }, drawing);
    arrow(drawing, 78, 97, 100, 97);
    // (2) Gourd-shaped manacles: two iron rings joined at a narrow waist,
    // with paper over the waist and a stamp on the paper.
    metal(ring(124, 97, 17));
    metal(ring(168, 97, 17));
    svg('rect', { x: 134, y: 76, width: 24, height: 42, rx: 2, class: 'ref-block' }, drawing);
    svg('circle', { cx: 146, cy: 97, r: 6, class: 'ref-stamp' }, drawing);
    arrow(drawing, 192, 97, 210, 97);
    // (3) Handcuffs: two rings joined by a short chain, each with its case,
    // and one key lying below.
    metal(ring(231, 84, 15));
    metal(ring(277, 84, 15));
    [247, 254, 261].forEach(x => svg('ellipse', { cx: x, cy: 84, rx: 4.5, ry: 3, class: 'ref-metal-link' }, drawing));
    svg('rect', { x: 236, y: 75, width: 8, height: 18, rx: 2, class: 'ref-metal-case' }, drawing);
    svg('rect', { x: 264, y: 75, width: 8, height: 18, rx: 2, class: 'ref-metal-case' }, drawing);
    metal(ring(234, 132, 7), 4);
    metal('M243 132H276V140', 4);
    label(drawing, 45, 180, '縄', 'Rope');
    label(drawing, 146, 180, '手鎖', 'Tegusari');
    label(drawing, 248, 180, '手錠', 'Handcuffs');
  }
  function add(parent, number) {
    const group = el('div', 'reference-figures', parent);
    if (number === 2) knotTypes(group);
    if (number === 3) states(group);
    if (number === 5) { bowline(group); parts(group, true); loop(group); }
    if (number === 6) { crossing(group); crossing(group, true); }
    if (number === 7) fixedEye(group, true);
    if (number === 8) compareShapes(group);
    if (number === 9) twistShapes(group);
    if (number === 11) math(group);
    if (number === 12) { checkFlow(group); pieces(group); }
    if (number === 13) { crossing(group, false, true); crossing(group, true, true); }
    if (number === 14) checkPhotos(group);
    if (number === 15) tallyTable(group);
    if (number === 16) tailRuler(group);
    if (number === 17) materials(group);
    if (number === 18) damage(group);
    if (number === 19) paracord(group);
    if (number === 20) protection(group);
    if (number === 27) restraints(group);
    if (number === 29) sailing(group);
    if (number === 32) khipu(group);
    if (number === 35) braidKnot(group);
    if (number === 36) warazan(group);
    if (number === 37) coil(group);
    if (number === 38) topology(group);
    // A card without a figure keeps no empty frame beside its text.
    if (!group.childElementCount) { group.remove(); return null; }
    return group;
  }
  function render() { bindings.forEach(apply => apply()); }
  return { add, addTerms, render };
}


}());

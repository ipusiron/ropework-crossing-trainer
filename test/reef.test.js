/* Ropework Crossing Trainer - MIT (c) 2026 ipusiron. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../js/knot-core.js');
const Data = require('../js/knots.js');
const M = require('../js/messages.js');
const I = require('../js/i18n.js');
const reef = Data.get('reef');
const loose = Core.build(reef);
const read = (frame, rope) => frame.sequences[rope].map(v => `${v.number}${v.mark}`).join(' ');

test('本結びは、2本のロープ（端A・端B）と包みで書き、もやい結びの値は変わらない', () => {
  assert.ok(Core.validate(reef));
  assert.deepEqual(Data.knotIds, ['bowline', 'reef', 'handcuff']);
  assert.deepEqual(reef.ropes.map(rope => rope.id), ['a', 'b']);
  assert.equal(Data.get('missing'), null);
  assert.equal(Data.get('constructor'), null);
  // End A's tip has stripes and end B's tip has dots; the standing parts are plain.
  assert.deepEqual(reef.ropes.map(rope => rope.parts.map(part => [part.role, part.pattern || 'stripes'])),
    [[['standing', 'stripes'], ['working', 'stripes']], [['standing', 'stripes'], ['working', 'dots']]]);
  const bowline = Data.get('bowline'), standard = Core.build(bowline);
  assert.equal(standard.sequence, 'OUUOOUUOUOUOOU');
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(position => Core.build(bowline, { position }).crossings.length), [0, 1, 3, 4, 7, 7]);
  assert.deepEqual(Core.tyingOrder(Core.build(bowline, { shape: 'cowboy' })), [1, 7, 6, 5, 4, 3, 2]);
});

test('本結びの交点は6つで、手順ごとに0→3→6→6と増え、上下の並びは調べと同じ', () => {
  assert.deepEqual(loose.crossings.map(c => c.number).sort(), [1, 2, 3, 4, 5, 6]);
  assert.deepEqual([0, 1, 2, 3].map(position => Core.build(reef, { position }).crossings.length), [0, 3, 6, 6]);
  assert.deepEqual(Core.build(reef, { position: 1 }).crossings.map(c => c.number).sort(), [1, 2, 3]);
  // Each end read from its standing part to its tip.
  assert.equal(read(loose, 'a'), '3U 1O 2U 6U 4O 5U');
  assert.equal(read(loose, 'b'), '2O 1U 3O 5O 4U 6O');
  // End A is on top at the two middle crossings; end B at the four on the sides.
  assert.deepEqual(loose.crossings.slice().sort((x, y) => x.number - y.number).map(c => c.over.rope),
    ['a', 'b', 'b', 'a', 'b', 'b']);
  for (let i = 0; i <= 300; i++) for (const subdivisions of [12, 8, 6, 4]) {
    const frame = Core.build(reef, { position: i / 100, subdivisions });
    assert.equal(new Set(frame.crossings.map(c => c.id)).size, frame.crossings.length, `position ${i / 100}`);
  }
  // Tightening keeps every crossing and the same order.
  for (let i = 0; i <= 10; i++) {
    const frame = Core.build(reef, { position: 2 + i / 10 });
    assert.equal(frame.crossings.length, 6);
    assert.equal(read(frame, 'a'), read(loose, 'a'));
    assert.equal(read(frame, 'b'), read(loose, 'b'));
  }
  assert.equal(Core.build(reef, { position: 3 }).tightened, true);
});

test('本結びの手順の各交点で、上を通る部分はデータの名前と合う', () => {
  reef.steps.forEach((step, position) => {
    const frame = Core.build(reef, { position });
    step.passes.forEach(pass => {
      const crossing = frame.crossings.find(c => c.id === pass.crossing);
      assert.equal(crossing.over.rope, pass.over.rope);
      assert.equal(crossing.over.part, pass.over.part);
    });
  });
  assert.deepEqual(reef.steps.map(step => step.passes.length), [0, 3, 3, 0]);
});

test('縦結びは交点4・5・6の上下が逆で、泥棒結びは上下が同じで端Aを元からたどる順が逆になる', () => {
  const granny = Core.build(reef, { shape: 'granny' }), thief = Core.build(reef, { shape: 'thief' });
  assert.deepEqual(Core.compareCrossings(loose, granny), { differs: [4, 5, 6], missing: [] });
  assert.deepEqual(Core.compareCrossings(loose, thief), { differs: [], missing: [] });
  for (const shape of reef.shapes) {
    assert.deepEqual(Core.compareCrossings(loose, Core.build(reef, { shape: shape.id })).differs, shape.expect.differs);
  }
  assert.equal(read(granny, 'a'), '3U 1O 2U 6O 4U 5O');
  // From the standing part: in the thief knot that is the top end of rope a.
  const fromRoot = frame => {
    const line = frame.lines.find(item => item.id === 'a'), visits = frame.sequences.a.map(v => v.number);
    return line.points[0].role === 'standing' ? visits : visits.reverse();
  };
  assert.deepEqual(fromRoot(loose), [3, 1, 2, 6, 4, 5]);
  assert.deepEqual(fromRoot(thief), [5, 4, 6, 2, 1, 3]);
  const routeDiffers = shape => fromRoot(Core.build(reef, { shape })).join() !== fromRoot(loose).join();
  for (const shape of reef.shapes) assert.equal(routeDiffers(shape.id), shape.expect.routeDiffers, shape.id);
  // The two tails: on the same side (top) for the square and granny knots, on opposite corners for the thief knot.
  const tails = frame => frame.lines.map(line => {
    const tip = line.points.at(-1).role === 'working' ? line.points.at(-1) : line.points[0];
    return [tip.x > 175 ? 'right' : 'left', tip.y < 236 ? 'top' : 'bottom'];
  });
  assert.deepEqual(tails(loose), [['right', 'top'], ['left', 'top']]);
  assert.deepEqual(tails(granny), [['right', 'top'], ['left', 'top']]);
  assert.deepEqual(tails(thief), [['right', 'bottom'], ['left', 'top']]);
});

test('本結びの図は、交点の外でロープが重ならず、交点の上下の高さもそろう', () => {
  for (const shape of ['standard', 'granny', 'thief']) for (const spread of [false, true]) {
    const frame = Core.build(reef, { shape, spread });
    frame.crossings.forEach(c => {
      assert.ok(c.over.z > 0 && c.under.z < 0);
      assert.ok(Math.abs(c.gap - frame.ropeWidth * (spread ? 5 : 1)) < 1e-7);
      assert.ok(c.sin >= 0.8, `${shape} crossing ${c.number} sin ${c.sin}`);
    });
  }
  // The color boundary between standing part and tip stays two widths from every crossing.
  for (const rope of reef.ropes) {
    const line = loose.lines.find(item => item.id === rope.id), boundary = Core.atU(line.points, rope.parts[1].from);
    loose.crossings.forEach(c => assert.ok(Math.hypot(boundary.x - c.x, boundary.y - c.y) >= 28));
  }
  // The number circles stay clear of both ropes when turned.
  for (const shape of ['standard', 'granny', 'thief']) for (let turn = 0; turn < 360; turn += 30) {
    const frame = Core.projectFrame(Core.build(reef, { shape }), { turn, tilt: 30 });
    const labels = Core.labelPositions(frame, { post: true }), rope = frame.lines.flatMap(line => line.points);
    labels.forEach(label => {
      const near = Math.min(...rope.map(p => Math.hypot(p.x - label.x, p.y - label.y)));
      assert.ok(near >= frame.ropeWidth / 2, `${shape} ${turn}: ${near}`);
    });
  }
});

test('結びのURL：knot=reef を読み、手順と比べる相手は結びごとに確かめる。もやい結びではknotを書かない', () => {
  assert.deepEqual(Core.readUrl('?knot=reef'), { knot: 'reef', step: 2, vs: 'granny' });
  assert.deepEqual(Core.readUrl('?knot=reef&step=3&vs=thief'), { knot: 'reef', step: 3, vs: 'thief' });
  assert.deepEqual(Core.readUrl('?knot=reef&step=4&vs=cowboy'), { knot: 'reef', step: 2, vs: 'granny' });
  assert.deepEqual(Core.readUrl('?knot=bowline&step=5&vs=thief'), { knot: 'bowline', step: 5, vs: 'cowboy' });
  assert.deepEqual(Core.readUrl('?knot=constructor'), { knot: 'bowline', step: 4, vs: 'cowboy' });
  assert.equal(Core.writeKnot('?lang=en', 'reef'), '?lang=en&knot=reef');
  assert.equal(Core.writeKnot('?knot=reef&step=1&vs=thief&lang=en', 'bowline'), '?lang=en');
  assert.equal(Core.writeKnot('?knot=reef', 'bowline'), '');
  assert.equal(Core.writeKnot('', 'bowline'), '');
});

test('本結びの手順の文：上下の言葉は交点の上下と同じ順に出て、交点の行と合う', () => {
  const overs = [1, 3, 4, 6];
  for (const lang of M.LANGS) {
    reef.steps.forEach(step => {
      const text = M.t(step.textKey + 'Body', {}, lang).join(' ');
      const found = [...text.matchAll(lang === 'ja' ? /上を通|下をくぐ/g : /passes over|passes under/g)]
        .map(match => /上|over/.test(match[0]));
      const expected = step.passes.map(pass => overs.includes(loose.crossings.find(c => c.id === pass.crossing).number));
      assert.deepEqual(found, expected, `${lang} ${step.id}`);
    });
  }
  const lines = reef.steps.flatMap(step => step.passes).map((pass, index) => M.crossingLine(pass, index + 1, overs.includes(index + 1)));
  assert.deepEqual(lines, ['交点1：端Aが、端Bの上を通る', '交点2：端Aが、端Bの元の下をくぐる', '交点3：端Bが、端Aの元の上を通る',
    '交点4：端Aが、端Bの上を通る', '交点5：端Aが、端Bの下をくぐる', '交点6：端Bが、端Aの上を通る']);
});

test('本結びの「この結びについて」は箇条書きで、強さの数値や言い切りを書かず、つなぐ使い方は両方の資料を書く', () => {
  for (const key of ['reefFeatures', 'reefCautions', 'reefUses']) {
    assert.equal(M.ja[key].length, M.en[key].length, key);
    for (const lang of M.LANGS) for (const line of M[lang][key]) {
      assert.equal(typeof line, 'string');
      if (lang === 'ja') assert.doesNotMatch(line, /。/);
      else { assert.doesNotMatch(line, /\.$/); assert.match(line, /^[A-Z]/); }
    }
  }
  const all = [...['reefFeatures', 'reefCautions', 'reefUses', 'reefLookGranny', 'reefLookThief', 'reefStep0Body',
    'reefStep1Body', 'reefStep2Body', 'reefStep3Body'].flatMap(key => M.ja[key])].join('\n');
  assert.doesNotMatch(all, /ほどけない|安全です|すべらない|kN|％|%|女結び|二重つなぎ|一重つなぎ|シート・ベンド/);
  const cautions = M.ja.reefCautions.join('\n');
  assert.match(cautions, /決して使わない/);
  assert.match(cautions, /東京消防庁/);
  assert.match(cautions, /資料によって扱いが違う/);
  // The granny and thief knots are described, never taught.
  assert.doesNotMatch(M.ja.reefLookGranny.join('') + M.ja.reefLookThief.join(''), /手順|結び方/);
  for (const word of ['本結び', '縦結び', '泥棒結び', '片結び', '端A', '端B']) assert.ok(I.WHOLE_WORDS.includes(word), word);
  assert.ok(M.ja.reefCautionsNote.every(sentence => sentence.endsWith('。')));
});

test('泥棒結びの言い伝えは、ABoKの番号とページを添え、言い伝えと断り、関連ツールのSeal Tamper Labへつなぐ', () => {
  const app = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'app.js'), 'utf8');
  const ja = M.ja.reefThiefLegend, en = M.en.reefThiefLegend;
  assert.equal(ja.length, 4);
  assert.equal(en.length, ja.length);
  assert.match(ja[0], /^結びの事典『The Ashley Book of Knots』（ABoK）は、#1207（p\.221）で、/);
  assert.match(en[0], /^The Ashley Book of Knots \(ABoK\) says, under #1207 \(p\.221\),/);
  // A legend, as the book itself calls it; its author never recognized the knot in use.
  assert.match(ja[1], /という言い伝えが載っています。$/);
  assert.match(ja[2], /^著者のAshleyは、これを言い伝えとして書き、実際に使われている場でこの結びに気づいたことはない/);
  assert.match(en[1], /tells a legend/);
  assert.match(en[2], /never recognized the knot in practical use\.$/);
  assert.doesNotMatch(ja.join(''), /史実|実際に使われていた|端を隠/);
  // The limit of checking over and under only, said once and not as the lines above it.
  assert.equal(ja[3], '見る所が交点の上下だけでは、本結びで結び直されても見逃します。');
  for (const lang of M.LANGS) {
    for (const line of M[lang].reefThiefLegend) assert.ok(!M[lang].reefLookThief.includes(line), line);
  }
  const all = ja.join('\n');
  assert.doesNotMatch(all, /手順|結び方|効く|走る|照合|突き合わせ|構図|落とし穴|潰す|向き|おすすめ|安全|安心/);
  assert.doesNotMatch(all, /[ぁ-んァ-ヶ一-龯] [A-Za-z]|[A-Za-z] [ぁ-んァ-ヶ一-龯]/);
  for (const word of ['言い伝え', '目立たない', '見破られる', '見逃します']) assert.ok(I.WHOLE_WORDS.includes(word), word);
  // Shown beside the thief knot only, after its numbers, with the related tool below it.
  assert.match(app, /compareAbout: shape => shape === 'thief' \? \['reefLookThief', 'reefCompareNumbers', 'reefThiefLegend'\]/);
  assert.match(app, /related: shape => shape === 'thief' \? \[\['relatedSeal', 'https:\/\/ipusiron\.github\.io\/seal-tamper-lab\/'\]\] : \[\]/);
  assert.match(app, /related\.forEach\(\(\[key, href\]\) => \{[\s\S]*?link\.target = '_blank';\s*link\.rel = 'noopener noreferrer';/);
  assert.match(M.ja.relatedSeal, /^Day061 Seal Tamper Lab（/);
});

test('縦結びがすべることはABoK #1405（p.258）でも示し、泥棒結びのほどけやすさはABoKに頼らない', () => {
  assert.equal(M.ja.reefLookGranny.at(-1),
    '結びの事典『The Ashley Book of Knots』（ABoK）も、#1405（p.258）で、2本のロープをつなぐのに使った縦結びはすべる、と書いています。');
  assert.equal(M.en.reefLookGranny.at(-1),
    'The Ashley Book of Knots (ABoK) also says, under #1405 (p.258), that a granny knot used to join two ropes will slip.');
  assert.match(M.ja.reefLookGranny.at(-2), /^英語版Wikipediaによると/);
  // ABoK #1207 says nothing on how easily the thief knot comes undone; that line stays with Wikipedia.
  assert.doesNotMatch(M.ja.reefLookThief.join(''), /ABoK/);
  assert.match(M.ja.reefLookThief.at(-1), /^英語版Wikipediaによると、本結びよりさらにほどけやすい/);
});

test('回した図で動端の先を短く呼ぶときは、正面の図と同じ「動端」を使う', () => {
  for (const lang of M.LANGS) assert.equal(M[lang].labelTipShort, M[lang].partWorking, lang);
  assert.ok(!Object.values(M.ja).flat(Infinity).some(value => typeof value === 'string' && value === '先端'));
});

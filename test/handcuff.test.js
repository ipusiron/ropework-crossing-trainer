/* Ropework Crossing Trainer - MIT (c) 2026 ipusiron. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../js/knot-core.js');
const Data = require('../js/knots.js');
const M = require('../js/messages.js');
const I = require('../js/i18n.js');
const knot = Data.get('handcuff');
const loose = Core.build(knot);
const read = frame => frame.sequences.main.map(v => `${v.number}${v.mark}`).join(' ');
// The over and under met along the rope from the left end, as recorded on a real rope round two pencils.
const ALONG = '1O 4U 5O 6O 3U 7O 8O 1U 2O 5U 6U 3O 7U 8U 4O 2U';

test('ハンドカフノットは1本のロープと2本の棒で書き、もやい結びと本結びの値は変わらない', () => {
  assert.ok(Core.validate(knot));
  assert.deepEqual(Data.knotIds, ['bowline', 'reef', 'handcuff']);
  assert.deepEqual(knot.ropes.map(rope => rope.id), ['main']);
  // The left end has stripes and the right end dots; the middle is plain.
  assert.deepEqual(knot.ropes[0].parts.map(part => [part.role, part.pattern || 'stripes']),
    [['working', 'stripes'], ['standing', 'stripes'], ['working', 'dots']]);
  const bowline = Data.get('bowline'), reef = Data.get('reef');
  assert.equal(Core.build(bowline).sequence, 'OUUOOUUOUOUOOU');
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(position => Core.build(bowline, { position }).crossings.length), [0, 1, 3, 4, 7, 7]);
  assert.deepEqual(Core.tyingOrder(Core.build(bowline, { shape: 'cowboy' })), [1, 7, 6, 5, 4, 3, 2]);
  assert.deepEqual([0, 1, 2, 3].map(position => Core.build(reef, { position }).crossings.length), [0, 3, 6, 6]);
  const reefLoose = Core.build(reef), reefRead = rope => reefLoose.sequences[rope].map(v => `${v.number}${v.mark}`).join(' ');
  assert.equal(reefRead('a'), '3U 1O 2U 6U 4O 5U');
  assert.equal(reefRead('b'), '2O 1U 3O 5O 4U 6O');
  assert.deepEqual(Core.compareCrossings(reefLoose, Core.build(reef, { shape: 'granny' })).differs, [4, 5, 6]);
  assert.deepEqual(Core.compareCrossings(reefLoose, Core.build(reef, { shape: 'thief' })).differs, []);
});

test('交点は手順ごとに0→1→2→4→8→8→8と増え、引き出した形の上下の列は実物と同じ', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(position => Core.build(knot, { position }).crossings.length), [0, 1, 2, 4, 8, 8, 8]);
  assert.equal(read(loose), ALONG);
  assert.equal(loose.sequence, 'OUOOUOOUOUUOUUOU');
  // The three crossings on the top strip (3, 6, 7) do not alternate with their neighbors:
  // the same mark twice in a row appears four times, always next to them.
  const visits = loose.sequences.main;
  const repeats = visits.slice(1).map((v, i) => [visits[i], v]).filter(([a, b]) => a.mark === b.mark)
    .map(([a, b]) => `${a.number}${a.mark}${b.number}${b.mark}`);
  assert.deepEqual(repeats, ['5O6O', '7O8O', '5U6U', '7U8U']);
});

test('重ねた形の交点4つ：上と下の真ん中は右の輪が上、左下は脚、右下は横の線が上', () => {
  const overlap = Core.build(knot, { position: 3 });
  assert.equal(read(overlap), '1O 4U 3U 1U 2O 3O 4O 2U');
  const byNumber = n => overlap.crossings.find(c => c.number === n);
  // The right loop is the stretch after the middle of the rope (u above 22).
  assert.ok(byNumber(3).over.u > 22 && byNumber(3).under.u < 22);
  assert.ok(byNumber(4).over.u > 22 && byNumber(4).under.u < 22);
  // Crossing 1: the leg from the left end over the line running right; crossing 2: that line over the leg to the right end.
  assert.ok(byNumber(1).over.u < byNumber(1).under.u);
  assert.ok(byNumber(2).over.u < byNumber(2).under.u);
});

test('どの途中の形でも交点は1つずつ見分けられ、上下は引き出した形と同じ', () => {
  const finalOver = Object.fromEntries(loose.crossings.map(c => [c.number, c.over.u]));
  for (const subdivisions of [12, 8, 6, 4]) for (let i = 0; i <= 600; i++) {
    const position = i / 100, frame = Core.build(knot, { position, subdivisions });
    assert.equal(new Set(frame.crossings.map(c => c.id)).size, frame.crossings.length, `position ${position}`);
    if (position < 4) continue;
    frame.crossings.forEach(c => assert.ok(Math.abs(c.over.u - finalOver[c.number]) < Math.abs(c.under.u - finalOver[c.number]),
      `position ${position} crossing ${c.number}`));
  }
  // Tightening keeps every crossing and the same order.
  for (let i = 0; i <= 10; i++) {
    const frame = Core.build(knot, { position: 5 + i / 10 });
    assert.equal(frame.crossings.length, 8);
    assert.equal(read(frame), ALONG);
  }
  assert.equal(Core.build(knot, { position: 6 }).tightened, true);
});

test('手順の各交点で、上を通る部分はデータの名前と合い、文の上下は交点の上下と同じ', () => {
  assert.deepEqual(knot.steps.map(step => step.passes.length), [0, 1, 1, 2, 4, 0, 0]);
  knot.steps.forEach((step, position) => {
    const frame = Core.build(knot, { position });
    step.passes.forEach(pass => {
      const crossing = frame.crossings.find(c => c.id === pass.crossing);
      assert.equal(crossing.over.part, pass.over.part);
    });
  });
  const overs = [1, 2, 3, 4, 5, 6];
  const expected = [[], [true], [true], [true, true], [true, false], [], []];
  for (const lang of M.LANGS) knot.steps.forEach((step, index) => {
    const text = M.t(step.textKey + 'Body', {}, lang).join(' ');
    const found = [...text.matchAll(lang === 'ja' ? /上を通|下をくぐ/g : /passes over|passes under/g)].map(match => /上|over/.test(match[0]));
    assert.deepEqual(found, expected[index], `${lang} ${step.id}`);
  });
  const lines = knot.steps.flatMap(step => step.passes).map((pass, index) => M.crossingLine(pass, index + 1, overs.includes(index + 1)));
  assert.deepEqual(lines, ['交点1：左の端から来たロープが、右へ続くロープの上を通る', '交点2：左から来たロープが、右の端へ下りるロープの上を通る',
    '交点3：右の輪が、左の輪の上を通る', '交点4：右の輪が、左の輪の上を通る',
    '交点5：左の輪から引き出すロープが、右の輪のふちの上を通る', '交点6：左の輪から引き出すロープが、右の輪のふちの上を通る',
    '交点7：右の輪から引き出すロープが、左の輪のふちの下をくぐる', '交点8：右の輪から引き出すロープが、左の輪のふちの下をくぐる']);
});

test('2本の棒は同じ太さ・同じ高さで左右に並び、手順5から出て、締めても輪は棒に食い込まない', () => {
  const [left, right] = knot.props;
  assert.equal(left.radius, right.radius);
  assert.equal(left.at[1], right.at[1]);
  assert.ok(left.at[0] < right.at[0]);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(position => Core.build(knot, { position }).props.length), [0, 0, 0, 0, 0, 2, 2]);
  for (const position of [4.5, 5, 5.5, 6]) {
    const frame = Core.build(knot, { position });
    frame.props.forEach(prop => {
      const near = Math.min(...frame.points.map(p => Math.hypot(p.x - prop.at[0], p.y - prop.at[1])));
      assert.ok(near >= prop.radius + frame.ropeWidth / 2, `position ${position}: ${near}`);
      if (position === 6) assert.ok(near <= prop.radius + frame.ropeWidth, `tight loop touches the post: ${near}`);
    });
  }
  // Both ends hang toward the bottom of the screen.
  const points = loose.points;
  assert.ok(points[0].y > 400 && points.at(-1).y > 400);
});

test('引き出した形の交点は読める角度で、色の境目は交点から離れ、回しても番号の丸はロープに重ならない', () => {
  for (const spread of [false, true]) {
    const frame = Core.build(knot, { spread });
    frame.crossings.forEach(c => {
      assert.ok(c.over.z > 0 && c.under.z < 0);
      assert.ok(Math.abs(c.gap - frame.ropeWidth * (spread ? 5 : 1)) < 1e-7);
      assert.ok(c.sin >= 0.85, `crossing ${c.number} sin ${c.sin}`);
    });
  }
  for (const part of knot.ropes[0].parts.slice(1)) {
    const boundary = Core.atU(loose.points, part.from);
    loose.crossings.forEach(c => assert.ok(Math.hypot(boundary.x - c.x, boundary.y - c.y) >= 28));
  }
  // With the posts shown, a turned view leaves little room beside them, so the posts count in the front and back views.
  for (const position of [3, 4, 5]) for (let turn = 0; turn < 360; turn += 30) for (const post of [false, turn % 180 === 0]) {
    const frame = Core.projectFrame(Core.build(knot, { position }), { turn, tilt: 30 });
    const labels = Core.labelPositions(frame, { post }), rope = frame.lines.flatMap(line => line.points);
    labels.forEach(label => {
      const near = Math.min(...rope.map(p => Math.hypot(p.x - label.x, p.y - label.y)));
      assert.ok(near >= frame.ropeWidth / 2, `${position} ${turn}: ${near}`);
    });
  }
});

test('結びのURL：knot=handcuff は手順0〜6を読み、比べる相手は持たない', () => {
  assert.deepEqual(Core.readUrl('?knot=handcuff'), { knot: 'handcuff', step: 5, vs: null });
  assert.deepEqual(Core.readUrl('?knot=handcuff&step=6&vs=granny'), { knot: 'handcuff', step: 6, vs: null });
  assert.deepEqual(Core.readUrl('?knot=handcuff&step=7'), { knot: 'handcuff', step: 5, vs: null });
  assert.equal(Core.writeKnot('?lang=en', 'handcuff'), '?lang=en&knot=handcuff');
  assert.equal(Core.writeKnot('?knot=handcuff&step=2', 'bowline'), '');
});

test('注意の文と「この結びについて」：決めた文を使い、人や動物に結ぶ話や言い切りを書かない', () => {
  assert.deepEqual(M.ja.handcuffCaution, ['この結びには錠がありません。', '端をゆるめれば外れます。', '拘束の道具には適しません。',
    '人や動物には結ばないでください。']);
  assert.deepEqual(M.en.handcuffCaution, ['This knot has no lock.', 'Loosen the ends and it comes off.',
    'It is not suitable as a restraint.', 'Do not tie it on people or animals.']);
  for (const key of ['handcuffFeatures', 'handcuffCautions', 'handcuffUses']) {
    assert.equal(M.ja[key].length, M.en[key].length, key);
    for (const lang of M.LANGS) for (const line of M[lang][key]) {
      assert.equal(typeof line, 'string');
      if (lang === 'ja') assert.doesNotMatch(line, /。/);
      else { assert.doesNotMatch(line, /\.$/); assert.match(line, /^[A-Z]/); }
    }
  }
  const keys = Object.keys(M.ja).filter(key => /^handcuff/.test(key));
  const all = keys.flatMap(key => [].concat(M.ja[key])).join('\n'), english = keys.flatMap(key => [].concat(M.en[key])).join('\n');
  assert.doesNotMatch(all, /手首|足首|首|腕|手足|馬|犬|捕縄|救助|巻き結び|ほどけない|安全|安心|向き|kN|％/);
  assert.doesNotMatch(english, /wrist|ankle|neck|limb|horse|hobble|rescue|clove|Tom Fool|chair/i);
  // Where the bowline's loop and this knot's loops differ, in one line.
  assert.ok(M.ja.handcuffFeatures.some(line => /もやい結び/.test(line) && /締まる/.test(line)));
  assert.match(M.ja.handcuffFeaturesNote.join(''), /#1140.*#1134/);
  for (const word of ['ハンドカフノット', '左の輪', '右の輪', '左の端', '右の端']) assert.ok(I.WHOLE_WORDS.includes(word), word);
});

test('生まれたばかりの小さい輪は、手順1も手順2も同じ大きさになるまで番号の札を隠す', () => {
  const young = position => {
    const frame = Core.build(knot, { position });
    return frame.crossings.filter(c => Core.youngLoop(c, frame.ropeWidth)).map(c => c.number);
  };
  // The first position in a step at which the crossing shows its number, and its loop then.
  const firstShown = (from, number) => {
    for (let i = 0; i <= 100; i++) {
      const position = from + i / 100, frame = Core.build(knot, { position });
      const crossing = frame.crossings.find(c => c.number === number);
      if (crossing && !Core.youngLoop(crossing, frame.ropeWidth)) {
        return { step: i / 100, loop: Math.abs(crossing.a.len - crossing.b.len) / frame.ropeWidth };
      }
    }
    return null;
  };
  // The right loop of step 2 forms early and small; its number waits.
  assert.deepEqual(young(1.22), [2]);
  assert.deepEqual(young(1.26), [2]);
  assert.deepEqual(young(1.5), []);
  const one = firstShown(0, 1), two = firstShown(1, 2);
  assert.ok(one && two, JSON.stringify({ one, two }));
  // Both loops first show their number at about the same point of their step and the same size.
  assert.ok(Math.abs(one.step - two.step) <= 0.02, JSON.stringify({ one, two }));
  assert.ok(one.loop >= 4.5 && two.loop >= 4.5 && Math.abs(one.loop - two.loop) < 0.6, JSON.stringify({ one, two }));
  // At every whole step, of every knot and form, all numbers show.
  for (const each of Data.knots) {
    const shapes = each.id === 'bowline' ? Data.shapeIds : [undefined];
    for (const shape of shapes) {
      // The other forms exist only as their complete loose form.
      const steps = shape && shape !== 'standard' ? [undefined] : each.steps.map((_, step) => step);
      for (const step of steps) {
        const frame = Core.build(each, step === undefined ? { shape } : { position: step, shape });
        assert.deepEqual(frame.crossings.filter(c => Core.youngLoop(c, frame.ropeWidth)).map(c => c.number), [],
          [each.id, shape, step].join(' '));
      }
    }
  }
});

test('注意の箱の文は変えず、箱の中の2行目に「錠」の言いかえを小さな1文で置く', () => {
  const app = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'app.js'), 'utf8');
  assert.equal(M.ja.handcuffCautionNote, '錠は、締めた輪がゆるまないように止めておく仕組みのことです。');
  assert.match(app, /caution: 'handcuffCaution', cautionNote: 'handcuffCautionNote'/);
  assert.match(app, /const cautionNote = el\('p', 'knot-caution-note', caution\);/);
});

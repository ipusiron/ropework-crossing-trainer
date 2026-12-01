/* Ropework Crossing Trainer - MIT (c) 2026 ipusiron. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const M = require('../js/messages.js');
const I = require('../js/i18n.js');
const Core = require('../js/knot-core.js');

// Lines taken from a Japanese Scout handbook on rope knots.
const TITLE = '『ロープむすび』';
const FIRST = '関忠志『ロープむすび』';
const TITLE_EN = 'Rope Knots';
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const app = read('app.js');
const sentences = (lang, key) => M[lang][key].flatMap(block => block.sentences);
const term = (lang, start) => M[lang].ref1Body.find(block => block.type === 'term' && block.term.startsWith(start));
const flat = list => list.flatMap(item => typeof item === 'string' ? [item] : [item.text, ...item.items]);
const CITE = /（(?:関忠志『ロープむすび』)?(?:P\d+|おわりに)）。?$/;
const CITE_EN = /p\.\d+|afterword/;

// The places the book's lines are in, one array per paragraph (a list item is its own paragraph).
function paragraphs(lang) {
  const keys = ['helpBody', 'helpCompareBody', 'compareAlias'];
  const cards = ['ref1Body', 'ref2Body', 'ref10Body', 'ref15Body', 'ref20Body'];
  return [...keys.map(key => M[lang][key]), ...cards.flatMap(key => M[lang][key].map(block => block.sentences)),
    ...flat(M[lang].bowlineFeatures).map(item => [item]), ...M[lang].reefFeatures.map(item => [item])];
}
function lines(lang) {
  return paragraphs(lang).flat();
}

test('本の8か所：図の読み方と見比べるのヘルプに、結び始めの手と最初の交差で表裏・左右が変わる話を置く', () => {
  const help = M.ja.helpBody, at = help.findIndex(line => line.startsWith(FIRST));
  assert.equal(help[at - 1], '左右を逆にして結んだ形（鏡写し）も、同じもやい結びです。');
  assert.match(help[at], /左右どちらの手/);
  assert.match(help[at], /最初の交差を上にするか下にするか/);
  assert.match(help[at + 1], /右手に持って始めて/);
  assert.match(help[at + 2], /表裏になったり、左右が反対に/);
  assert.match(help[at + 3], /多くの資料の図と、左右をそろえて/);
  assert.match(help[at + 4], /「見る側」の「裏」/);
  // The three sentences from one page carry the page once, after the last of them.
  assert.ok(!help[at].includes('（P7）') && !help[at + 1].includes('（P7）') && help[at + 2].endsWith('（P7）。'));
  const en = M.en.helpBody, atEn = en.findIndex(line => line.includes(TITLE_EN));
  assert.equal(en[atEn - 1], 'A bowline tied as a mirror image is still a bowline.');
  assert.match(en[atEn], /overhand.*underhand/);
  assert.ok(!/p\.7/.test(en[atEn]) && !/p\.7/.test(en[atEn + 1]) && /\(p\.7\)\.$/.test(en[atEn + 2]));
  assert.match(en[atEn + 4], /“Back” under “View”/);
  const compare = M.ja.helpCompareBody.find(line => line.includes(TITLE));
  assert.ok(compare.endsWith(`（${FIRST}P7）。`), compare);
  assert.ok(M.en.helpCompareBody.some(line => /Tadashi Seki, Rope Knots, p\.7/.test(line)));
});

test('本の8か所：茶入れの袋の結びは、錠前と封印のカード20に伝聞として書き、結び方は書かない', () => {
  const card = M.cards.find(item => item.number === 20);
  assert.equal(card.genre, 'f');
  assert.equal(card.sources, true);
  const ja = sentences('ja', 'ref20Body'), en = sentences('en', 'ref20Body');
  assert.ok(ja.length <= 14 && en.length <= 14);
  const text = ja.join('');
  assert.match(text, /茶壺や茶入れの袋/);
  // Hearsay stays hearsay.
  assert.match(text, /防ぐためだといわれる/);
  assert.match(text, /配慮だといわれ、長いあいだ宗匠の口伝とされていました/);
  assert.match(text, /しだいに簡略化されているそうです/);
  assert.match(ja.at(-1), /と読むこともできます。$/);
  assert.doesNotMatch(text, /手順|結び方|通して|巻いて|ほどけない/);
  assert.match(en.join(' '), /said to have been devised.*said to be that only the person who tied/);
});

test('本の8か所：結びの種類のカード2に、呼び分けと、同じ形で名前が変わる話を置く', () => {
  const ja = sentences('ja', 'ref2Body'), en = sentences('en', 'ref2Body');
  const at = ja.findIndex(line => line.startsWith(FIRST));
  assert.match(ja[at], /ノット（knot）.*ベンド（bend）.*ヒッチ（hitch）.*ラッシング（lashing）/);
  assert.match(ja[at + 1], /ひと結び（half hitch）.*とめ結び（overhand knot）/);
  assert.match(en.find(line => line.includes(TITLE_EN)), /knot as the general word.*bend.*hitch.*lashing/);
  assert.ok(en.some(line => /half hitch.*overhand knot \(p\.4\)/.test(line)));
});

test('本の8か所：用語のカード1は、動端・バイト・大きなループに1文ずつ足し、固定端は重ねない', () => {
  const working = term('ja', '★動端').sentences;
  assert.ok(working.at(-2).startsWith(FIRST) && /running end/.test(working.at(-2)), working.at(-2));
  assert.ok(working.at(-1).startsWith('『写真と図で見る'), working.at(-1));
  assert.ok(!term('ja', '★固定端').sentences.some(line => line.includes(TITLE)));
  assert.match(term('ja', 'バイト').sentences.at(-1), /^『ロープむすび』は、まがり・屈曲部/);
  assert.match(term('ja', '★大きなループ').sentences.at(-1), /固定したものは目（eye）/);
  assert.match(term('en', '★ Working end').sentences.at(-2), /Rope Knots by Tadashi Seki.*more correctly running end/);
});

test('本の8か所：「この結びについて」と見比べるに、もやい結びの由来・王さま・かなめと、カウボーイ・ボーラインを置く', () => {
  const group = M.ja.bowlineFeatures.at(-1), groupEn = M.en.bowlineFeatures.at(-1);
  assert.equal(group.text, `${FIRST}が書くもやい結び（P26）`);
  assert.match(group.items.join('\n'), /へさき（bow）のロープ（line）/);
  assert.match(group.items.join('\n'), /潮のみちひき/);
  assert.match(group.items.join('\n'), /「ロープむすびの王さま」といわれる/);
  // The key part is named by its shape: no knot names outside the Reference tab.
  assert.match(group.items.at(-1), /2本のロープをつなぐ結び（ベンド）の1つと同じ形/);
  assert.doesNotMatch(group.items.join(''), /ひとえつぎ|シート・ベンド|シートベンド/);
  // The name of that bend is given in card 4 only, and the line points there.
  assert.match(group.items.at(-1), /（くわしくは「座学」のカード4）$/);
  assert.ok(M.ja.ref4Body.at(-1).sentences.some(line => /もやい結びのかなめと同じ形のシート・ベンド（ひとえつぎ）/.test(line)));
  assert.ok(M.en.ref4Body.at(-1).sentences.some(line => /sheet bend, which has the same shape as the key part of the bowline/.test(line)));
  assert.match(groupEn.text, /Rope Knots by Tadashi Seki \(1974\), p\.26$/);
  assert.equal(groupEn.items.length, group.items.length);
  assert.match(M.ja.compareAlias.at(-1), /カウボーイが馬を横木につなぐ.*（P28）。$/);
  assert.match(M.en.compareAlias.at(-1), /p\.28.*tie a horse to a rail/);
});

test('本の8か所：同じ形の結びが別々の国で生まれた話は、本結びの「この結びについて」に置く', () => {
  const [one, two] = M.ja.reefFeatures.slice(-2), [oneEn, twoEn] = M.en.reefFeatures.slice(-2);
  assert.ok(one.startsWith(FIRST) && /交流のなかった/.test(one) && /本結びやはな結び/.test(one) && one.endsWith('（P50）'), one);
  assert.ok(/ねじり結び/.test(two) && /Timber hitch/.test(two) && two.endsWith('（P50）'), two);
  assert.match(oneEn, /p\.50.*no contact.*square knot and the bow knot/);
  assert.match(twoEn, /nejiri musubi.*timber hitch.*\(p\.50\)$/);
});

test('本の8か所：手移しの話はカード10に、基本をまず正確にの話はカード15の結び方大全の文のあとに置く', () => {
  const ten = sentences('ja', 'ref10Body'), at = ten.findIndex(line => line.startsWith(FIRST));
  assert.match(ten[at], /図解にしても連続写真を使っても.*手移し/);
  assert.ok(ten[at].endsWith('（おわりに）。'));
  assert.match(ten[at + 1], /代わりにはなりません。$/);
  const fifteen = sentences('ja', 'ref15Body'), p98 = fifteen.findIndex(line => line.includes('（P98）'));
  assert.ok(fifteen[p98 + 1].startsWith(FIRST) && /まず正確に/.test(fifteen[p98 + 1]), fifteen[p98 + 1]);
  assert.ok(fifteen.length <= 14 && ten.length <= 14);
  assert.match(sentences('en', 'ref10Body').find(line => line.includes(TITLE_EN)), /afterword.*hand to hand/);
});

test('本から足した文は、書名とページを出典に持ち、決まりの語と書き方を守る', () => {
  const fromBook = line => line.includes(TITLE) || /^同じ本(?:は|の)/.test(line);
  const fromBookEn = line => line.includes(TITLE_EN) || /^(?:The same book|The book|Most knots in that book)/.test(line);
  const ja = lines('ja').filter(fromBook);
  const en = lines('en').filter(fromBookEn);
  assert.equal(ja.length, 15);
  assert.ok(en.length >= 15, en.length);
  // A line from the book carries its page, or a later line of the same paragraph does:
  // a run of lines from one page names the page once, after the last of them.
  for (const [lang, isBook, cite] of [['ja', fromBook, CITE], ['en', fromBookEn, CITE_EN]]) {
    for (const paragraph of paragraphs(lang)) {
      paragraph.forEach((line, index) => {
        if (!isBook(line)) return;
        assert.ok(paragraph.slice(index).some(next => cite.test(lang === 'ja' ? next.replace(/。$/, '') + '。' : next)), line);
      });
      const pages = paragraph.map(line => (line.match(lang === 'ja' ? /（[^（）]*(P\d+)）。?$/ : /\(p\.(\d+)\)\.?$/) || [])[1]);
      pages.forEach((page, index) => assert.ok(!page || page !== pages[index + 1], `${lang}: ${paragraph[index]}`));
    }
  }
  for (const line of ja) {
    assert.doesNotMatch(line, /効く|走る|照合|突き合わせ|断定|構図|落とし穴|潰す|踏み込|向き|おすすめ|安全|安心/, line);
    assert.doesNotMatch(line, /[ぁ-ヿ㐀-鿿] [A-Za-z0-9]|[A-Za-z0-9] [ぁ-ヿ㐀-鿿]/, line);
    for (const word of I.WHOLE_WORDS) if (line.includes(word)) {
      const cuts = [];
      let at = 0;
      I.phrases(line).slice(0, -1).forEach(part => { at += part.length; cuts.push(at); });
      for (let start = line.indexOf(word); start >= 0; start = line.indexOf(word, start + word.length)) {
        assert.ok(!cuts.some(cut => cut > start && cut < start + word.length), `${word}: ${line}`);
      }
    }
  }
  for (const line of en) {
    assert.doesNotMatch(line, /\bsafe/i, line);
  }
  for (const word of ['関忠志', 'ロープむすび', '茶入れ', '宗匠', '口伝', 'ひと結び', 'とめ結び', 'ねじり結び', 'はな結び',
    '手移し', '潮のみちひき']) assert.ok(I.WHOLE_WORDS.includes(word), word);
});

test('本の出典は、書誌を日英で持ち、カード1・2・10・15・20の出典の一覧にリンクなしで並ぶ', () => {
  assert.equal(M.ja.sourceRopeMusubi,
    '関忠志『ロープむすび』（スカウトライブラリー）公益財団法人ボーイスカウト日本連盟、1974年初版（2024年の44刷）、ISBN978-4-89394-610-2');
  assert.match(M.en.sourceRopeMusubi, /^Tadashi Seki, Rope Knots \(Scout Library\), Scout Association of Japan, first published 1974/);
  assert.match(M.en.sourceRopeMusubi, /ISBN 978-4-89394-610-2 \(Japanese book; English title translated here\)$/);
  const start = app.indexOf('const sourceLinks = {'), end = app.indexOf('const relatedLinks = {');
  const table = app.slice(start, end);
  const cards = [...table.matchAll(/\n {4}(\d+): \[/g)].map(match => [Number(match[1]), match.index]);
  const owners = [...table.matchAll(/\['sourceRopeMusubi', ''\]/g)].map(match =>
    cards.filter(([, index]) => index < match.index).at(-1)[0]);
  assert.deepEqual(owners, [1, 2, 10, 15, 20]);
});

test('実写風の溝は、いちばん一般的な3本のZ撚り（立てると、ストランドが右上がりに見える）で描く', () => {
  const shader = read('js/tube.js').match(/cos\(v_path\.z\*([\d.]+)([+-])v_path\.y\*([\d.]+)\)/);
  assert.ok(shader, 'groove expression');
  const turns = Number(shader[1]) / (2 * Math.PI), sign = shader[2] === '+' ? 1 : -1, rate = Number(shader[3]);
  assert.equal(Math.round(turns), 3);
  // A straight rope held upright on the screen, followed both ways. The groove keeps
  // turns * v + sign * rate * length constant, where v is the share of a turn round the rope.
  for (const direction of [1, -1]) {
    const points = Array.from({ length: 21 }, (_, i) => ({ x: 0, y: direction * i * 5, z: 0, u: i, len: i * 5 }));
    const mesh = Core.tubeMesh(points, { radius: 7, sides: 12 });
    const normal = [...mesh.normals.slice(10 * 36, 10 * 36 + 3)];
    const binormal = [...mesh.normals.slice(10 * 36 + 9, 10 * 36 + 12)];
    // The groove point on the side facing the viewer (largest z), then a little farther along the rope.
    const front = Math.atan2(binormal[2], normal[2]);
    const at = (length, share) => {
      const angle = 2 * Math.PI * share;
      return { x: 7 * (normal[0] * Math.cos(angle) + binormal[0] * Math.sin(angle)), y: direction * length };
    };
    const share0 = front / (2 * Math.PI), length0 = 50, step = 1;
    const share1 = share0 - sign * rate * step / turns;
    const a = at(length0, share0), b = at(length0 + step, share1);
    // The screen's y grows downward: up the screen and to the right is a Z lay ("/").
    const up = a.y > b.y ? [a, b] : [b, a];
    assert.ok(up[1].x > up[0].x, JSON.stringify({ direction, a, b }));
  }
});

/* Ropework Crossing Trainer - MIT (c) 2026 ipusiron. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const M = require('../js/messages.js');
const I = require('../js/i18n.js');

const TITLE = '『写真と図で見るロープとひもの結び方大全』';
const TITLE_EN = 'Rope and Cord Knots in Photos and Diagrams';
const sentences = (lang, key) => M[lang][key].flatMap(block => block.sentences);
const term = (lang, start) => M[lang].ref1Body.find(block => block.type === 'term' && block.term.startsWith(start));
const app = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');

// Every line taken from the book, in both languages.
function added() {
  const ja = [
    ...sentences('ja', 'ref38Body'), ...sentences('ja', 'ref15Body'), ...sentences('ja', 'ref1Body'),
    ...M.ja.bowlineUses, ...M.ja.reefUses
  ].filter(line => line.includes(TITLE) || line.startsWith('同じ本は、'));
  const en = [
    ...sentences('en', 'ref38Body'), ...sentences('en', 'ref15Body'), ...sentences('en', 'ref1Body'),
    ...M.en.bowlineUses, ...M.en.reefUses
  ].filter(line => line.includes(TITLE_EN) || line.startsWith('The same book, p.14'));
  return { ja, en };
}

test('トポロジーのカードは、摩擦の文のすぐあとに本のP16の文を置き、14文を超えない', () => {
  for (const lang of M.LANGS) {
    const all = sentences(lang, 'ref38Body');
    assert.ok(all.length <= 14, `${lang}: ${all.length}`);
    const at = all.findIndex(line => lang === 'ja' ? line.startsWith('実物のもやい結びが') : line.startsWith('A real bowline'));
    assert.ok(at >= 0, lang);
    const next = all[at + 1];
    if (lang === 'ja') {
      assert.ok(next.startsWith(TITLE) && /摩擦/.test(next) && next.endsWith('（P16）。'), next);
    } else {
      assert.ok(next.includes(TITLE_EN) && /p\.16/.test(next) && /friction/.test(next), next);
    }
  }
});

test('用語のカードの動端と固定端に、本のP14の別の呼び名と英語名を1文ずつ添える', () => {
  const working = term('ja', '★動端').sentences.at(-1);
  assert.ok(working.startsWith(TITLE) && /動端・手・端/.test(working) && /ランニング・エンド（running end）/.test(working)
    && working.endsWith('（P14）。'), working);
  const standing = term('ja', '★固定端').sentences.at(-1);
  assert.ok(/元・主部/.test(standing) && /スタンディング・パート（standing part）/.test(standing)
    && standing.endsWith('（P14）。'), standing);
  const workingEn = term('en', '★ Working end').sentences.at(-1);
  assert.ok(workingEn.includes(TITLE_EN) && /p\.14/.test(workingEn) && /also called the running end/.test(workingEn), workingEn);
  const standingEn = term('en', '★ Standing part').sentences.at(-1);
  assert.ok(/p\.14/.test(standingEn) && /“shubu”/.test(standingEn) && /standing part/.test(standingEn), standingEn);
  for (const word of ['ランニング・エンド', 'スタンディング・パート', '主部']) assert.ok(I.WHOLE_WORDS.includes(word), word);
});

test('「この結びについて」の活用場面に、本が載せている章とページを書く', () => {
  assert.equal(M.ja.bowlineUses.at(-1), `キャンプでの結びとして本に載っている（${TITLE}P34）`);
  assert.equal(M.ja.reefUses.at(-1), `キャンプ・荷造り・緊急時の結びとして本に載っている（${TITLE}P34・P130・P226）`);
  assert.match(M.en.bowlineUses.at(-1), /camping.*\(Rope and Cord Knots in Photos and Diagrams, p\.34\)$/);
  assert.match(M.en.reefUses.at(-1), /camping, packing, and emergencies.*, p\.34, p\.130, p\.226\)$/);
  for (const word of ['荷造り', '緊急時']) assert.ok(I.WHOLE_WORDS.includes(word), word);
});

test('カード15は、本のP98の文を羽根田治の本の文のあとに置く', () => {
  const ja = sentences('ja', 'ref15Body'), en = sentences('en', 'ref15Body');
  const at = ja.findIndex(line => line.includes(TITLE));
  assert.ok(at > 0 && ja[at - 1].startsWith('「広く浅く」'), ja[at]);
  assert.ok(/釣りの結び/.test(ja[at]) && /1つの結び方/.test(ja[at]) && ja[at].endsWith('（P98）。'), ja[at]);
  const atEn = en.findIndex(line => line.includes(TITLE_EN));
  assert.ok(atEn > 0 && en[atEn - 1].startsWith('The idea is “narrow and deep”'), en[atEn]);
  assert.match(en[atEn], /p\.98, .*fishing knots.*practice one knot thoroughly/);
});

test('カード27の英語の4文目は、日本語の4文目と同じく封の目的を書く', () => {
  assert.equal(sentences('en', 'ref27Body')[3],
    'A seal is there to show whether it has been removed, so this can be read as a system for checking it on set days.');
});

test('本から足した文は、書名とページだけを出典にし、決まりの語と書き方を守る', () => {
  const { ja, en } = added();
  assert.equal(ja.length, 6);
  assert.equal(en.length, 6);
  for (const line of ja) {
    assert.match(line, /（(?:『[^』]+』)?P\d+(?:・P\d+)*）。?$/, line);
    assert.doesNotMatch(line, /効く|走る|照合|突き合わせ|断定|構図|落とし穴|潰す|踏み込|向き|おすすめ|安全|安心/, line);
    assert.doesNotMatch(line, /[ぁ-ヿ㐀-鿿] [A-Za-z0-9]|[A-Za-z0-9] [ぁ-ヿ㐀-鿿]/, line);
    // Only the title and the page: no author, publisher or year.
    assert.doesNotMatch(line, /\d{4}年|出版|社/, line);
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
    assert.match(line, /p\.\d+/, line);
    assert.doesNotMatch(line, /colour|practise|centre|licence|metre|\bsafe/i, line);
  }
  assert.deepEqual(M.ja.sourceTaizen, TITLE);
  assert.match(M.en.sourceTaizen, /^Rope and Cord Knots in Photos and Diagrams \(Japanese book/);
});

test('本の出典は、カード1・15・38の出典の一覧にリンクなしで並ぶ', () => {
  const start = app.indexOf('const sourceLinks = {'), end = app.indexOf('const relatedLinks = {');
  const table = app.slice(start, end);
  const cards = [...table.matchAll(/\n {4}(\d+): \[/g)].map(match => [Number(match[1]), match.index]);
  const owners = [...table.matchAll(/\['sourceTaizen', ''\]/g)].map(match =>
    cards.filter(([, index]) => index < match.index).at(-1)[0]);
  assert.deepEqual(owners, [1, 15, 38]);
});

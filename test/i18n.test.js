/* Ropework Crossing Trainer - MIT (c) 2026 ipusiron. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const M = require('../js/messages.js');
const I = require('../js/i18n.js');
const K = require('../js/knots.js');

function leaves(value, prefix = '') {
  if (typeof value === 'string') return [[prefix, value]];
  return Object.entries(value).flatMap(([key, child]) => leaves(child, `${prefix}.${key}`));
}

function boundaries(text) {
  let at = 0;
  return I.phrases(text).slice(0, -1).map(phrase => { at += phrase.length; return at; });
}

function protectWord(text, word) {
  const cuts = boundaries(text);
  for (let at = text.indexOf(word); at >= 0; at = text.indexOf(word, at + word.length)) {
    assert.ok(!cuts.some(cut => cut > at && cut < at + word.length), `${word}: ${I.phrases(text).join('|')}`);
  }
}

function fresh(options = {}) {
  const writes = [];
  const context = vm.createContext({ URLSearchParams, Intl: options.noSegmenter ? {} : Intl,
    location: { search: options.search || '' }, navigator: { language: options.device || 'ja-JP' },
    localStorage: {
      getItem(key) {
        assert.equal(key, I.STORAGE_KEY);
        if (options.denied) throw new Error('Storage is unavailable.');
        return options.saved;
      },
      setItem(key, value) {
        if (options.denied) throw new Error('Storage is unavailable.');
        writes.push([key, value]);
      }
    }
  });
  for (const name of ['messages.js', 'i18n.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../js', name), 'utf8'), context);
  }
  return { api: context.KnotI18n, context, writes };
}

function documentFixture() {
  const doc = { documentElement: {}, texts: [], attrs: [] };
  doc.createElement = (tagName) => ({ tagName, textContent: '', className: '' });
  doc.createTextNode = (textContent) => ({ tagName: '#text', textContent });
  const element = (dataset) => ({ ownerDocument: doc, dataset, children: [], attributes: {},
    replaceChildren(...children) { this.children = children; },
    setAttribute(name, value) { this.attributes[name] = value; }
  });
  doc.texts.push(element({ i18n: 'tabSteps' }));
  doc.attrs.push(element({ i18nAttr: 'aria-label:languageToggle;title:helpButton' }));
  doc.querySelectorAll = selector => selector === '[data-i18n]' ? doc.texts : doc.attrs;
  return { doc, element };
}

test('日英の辞書キーと本文の構造が揃い、文と値差し込みが空にならない', () => {
  assert.deepEqual(Object.keys(M.ja).sort(), Object.keys(M.en).sort());
  for (const key of Object.keys(M.ja)) {
    assert.ok(M.has(key));
    const ja = leaves(M.ja[key]), en = leaves(M.en[key]);
    assert.equal(Array.isArray(M.ja[key]), Array.isArray(M.en[key]), key);
    const blocks = value => Array.isArray(value) ? value.filter(part => typeof part === 'object') : [];
    const structure = value => blocks(value).map(block => [block.type, Object.keys(block).sort()]);
    assert.deepEqual(structure(M.ja[key]), structure(M.en[key]), key);
    for (const [name, text] of [...ja, ...en]) assert.ok(text.trim(), `${key}${name}`);
    const slots = rows => rows.flatMap(([, text]) => [...text.matchAll(/\{([^}]+)\}/g)].map(m => m[1])).sort();
    assert.deepEqual(slots(ja), slots(en), key);
  }
  assert.equal(M.has('missingMessage'), false);
  assert.equal(M.t('missingMessage'), 'missingMessage');
});

test('座学の辞書：カードの番号ごとに日英の鍵と本文のまとまりがそろう', () => {
  const nums = M.cards.map(card => card.number);
  assert.deepEqual(nums, [...nums].sort((a, b) => a - b), 'カード番号は昇順');
  assert.equal(new Set(nums).size, nums.length, 'カード番号に重複は無い');
  for (const card of M.cards) {
    const title = card.key + 'Title', line = card.key + 'Line', body = card.key + 'Body';
    assert.ok(M.has(title), title);
    assert.ok(M.has(line), line);
    assert.ok(M.has(body), body);
    const jaBody = M.ja[body], enBody = M.en[body];
    assert.ok(Array.isArray(jaBody) && Array.isArray(enBody), body + ' は二言語の配列');
    assert.equal(jaBody.length, enBody.length, body + ' の二言語の本文の数');
    for (let language = 0; language < 2; language++) {
      const blocks = language ? enBody : jaBody;
      for (const block of blocks) {
        assert.ok(block && typeof block === 'object', body + ' の各まとまりは要素');
        assert.ok(Array.isArray(block.sentences), body + ' の各まとまりに sentences 配列');
        for (const sentence of block.sentences) {
          assert.equal(typeof sentence, 'string', body + ' の文は文字列');
          assert.ok(sentence.trim(), body + ' の文は空でない');
        }
      }
    }
    // 日英で、同じ順のまとまりは、型がそろう。文の数は日英で違ってよい
    // （英語でだけ補う一文がある箇所がある）。
    for (let index = 0; index < jaBody.length; index++) {
      assert.equal(jaBody[index].type, enBody[index].type, body + '[' + index + '] type');
    }
  }
});

test('座学の辞書：ジャンルごとに、見出しの鍵と、中のカードの数', () => {
  const ids = M.genres.map(genre => genre.id);
  assert.equal(new Set(ids).size, ids.length, 'ジャンルの id に重複は無い');
  for (const genre of M.genres) {
    assert.ok(M.has(genre.key), genre.key);
    assert.ok(M.has(genre.key + 'Line'), genre.key + 'Line');
    const count = M.cards.filter(card => card.genre === genre.id).length;
    assert.ok(count >= 0, genre.id + ' のカード数');
  }
  // 画面に出すカードはすべて、どこかのジャンルに属している。
  for (const card of M.cards) {
    assert.ok(ids.includes(card.genre), card.key + ' のジャンルは一覧にある');
  }
});

test('指定用語は文中でも繰り返し現れても途中に切れ目がない', () => {
  const required = ['大きなループへ続く側', 'カウボーイ・ボーライン', '小さなループ', '大きなループ',
    'もやい結び', '止め結び', '三葉結び目', '8の字結び目', '行列式', '三色彩色', '固定端', '動端',
    '引く側', '回して見る', '見る側', '正面に戻す', '裏から見る', '少しずつ回す', '重なりを離す',
    '強調をやめる', '図の表示', '描き方', 'イラスト風', '実写風', '棒の表示', '交点の番号',
    '封泥', '注連縄', '勅封', '茶入', '仕覆', 'パラコード', '円筒印章', 'ゴルディオン',
    'オデュッセウス', 'アルスランテペ'];
  for (const word of required) assert.ok(I.WHOLE_WORDS.includes(word), word);
  for (const word of I.WHOLE_WORDS) protectWord(`「${word}」と${word}を見ます。`, word);
  for (const [, text] of leaves(M.ja)) {
    assert.equal(I.phrases(text).join(''), text);
    for (const word of I.WHOLE_WORDS) if (text.includes(word)) protectWord(text, word);
  }
});

test('活用語尾と助詞を前につなぎ、文中のひらがな語を切らない', () => {
  assert.deepEqual(I.phrases('交点を選ぶ'), ['交点を', '選ぶ']);
  assert.deepEqual(I.phrases('見ている人に近い側です。'), ['見ている', '人に', '近い', '側です。']);
  for (const [text, words] of [
    [M.ja.intro2, ['引いても', '締まらない']],
    [M.ja.step0Body[0], ['ふくらませて', '置きます']],
    [M.ja.freehandLabel, ['入れ替えられます']],
    [M.ja.shapeReversed, ['ひねった']],
    [M.ja.freehandUndo, ['1つ']]
  ]) for (const word of words) { assert.ok(text.includes(word)); protectWord(text, word); }
});

test('括弧と句読点を行の端に取り残さない', () => {
  for (const text of ['図(正面)です。', '図（正面）です。', '大きなループ〈交点なし〉です。',
    '「小さなループ」を選ぶ。', M.ja.mainLoopDivider, '［固定端］と【動端】、余り。']) {
    const parts = I.phrases(text);
    assert.equal(parts.join(''), text);
    for (const part of parts) {
      assert.doesNotMatch(part, /^[、。，．・：；？！）」』】〉》〕］｝)\]}]/);
      assert.doesNotMatch(part, /[（「『【〈《〔［｛(\[{]$/);
    }
  }
  assert.deepEqual(I.phrases(M.ja.mainLoopDivider), [M.ja.mainLoopDivider]);
});

test('交点番号、手順番号、数字と助数詞を途中で分けない', () => {
  for (let n = 1; n <= 7; n++) {
    protectWord(M.t('tileOver', { n }), `交点${n}`);
    protectWord(M.t('stepNumber', { n }), `手順${n}／5`);
  }
  for (const word of ['1つ', '2本', '5手', '7回', '2枚', '60個', '15度', '22px']) {
    protectWord(`${word}を確かめます。`, word);
  }
});

test('数のすぐあとの単位・助数詞の前で折らず、英語は数と単位をノーブレークスペースでつなぐ', () => {
  for (const word of ['10交点', '3か所', '8通り', '3インチ', '550ポンド', '250kg', '7.6cm', '12mm', '15倍', '第15章']) {
    protectWord(`これは${word}です。`, word.replace(/^第/, ''));
  }
  assert.deepEqual(I.phrases('行列式1が初めて現れるのは10交点です。').filter(part => part.includes('10')), ['10交点です。']);
  protectWord(M.ja.ref16Title, '何cm');
  // Names joined by a no-break space stay on one line in headings too.
  protectWord(M.ja.ref37Title, 'Ops Loadout');
  for (const word of ['塗り分け', '描き足', '描き直']) protectWord(`線を${word}してください。`, word);
  // Every number with a unit in the card text and in the figure captions.
  const figureSource = fs.readFileSync(path.join(__dirname, '../app.js'), 'utf8');
  const captions = [...figureSource.matchAll(/'([^'\n]*[ぁ-んァ-ヶ一-龯][^'\n]*)'/g)].map(match => match[1]);
  const unit = /\d+(?:\.\d+)?(?:交点|か所|通り|インチ|ポンド|kg|cm|mm|つ|本|枚|倍|章|年)/g;
  let checked = 0;
  for (const text of [...leaves(M.ja).map(([, value]) => value), ...captions]) {
    for (const match of text.matchAll(unit)) { protectWord(text, match[0]); checked++; }
  }
  assert.ok(checked > 20, `${checked} numbers with units`);
  const english = new RegExp('\\b(?:\\d[\\d.]*|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen)'
    + ' (?:crossings?|steps|degrees|pounds|kg|cm|mm|cord|inch(?:es)?|times)\\b', 'i');
  for (const [key, value] of leaves(M.en)) assert.doesNotMatch(value, english, key);
  for (const line of figureSource.split('\n')) if (!/^\s*\/\//.test(line)) assert.doesNotMatch(line, english);
  assert.ok(M.en.ref12Body.flat(2).some(block => JSON.stringify(block).includes('ten\\u00a0crossings')
    || JSON.stringify(block).includes('ten crossings')));
});

test('実辞書の全強調番号とラベルの値差し込みを日英で読む', () => {
  for (const lang of M.LANGS) {
    for (let n = 1; n <= 7; n++) {
      for (const key of ['tileOver', 'tileUnder', 'pickLabel', 'pickedNotice', 'statusPicked',
        'statusCircled', 'freehandEarlier', 'freehandLater']) {
        const text = leaves(M.t(key, { n }, lang)).map(([, part]) => part).join(' ');
        assert.match(text, new RegExp(String(n)), `${lang}:${key}`);
        assert.doesNotMatch(text, /\{|\}|undefined|null/);
      }
      assert.equal(M.t('tileOver', { n }, lang), lang === 'ja'
        ? `交点${n}、上を通る` : `Crossing ${n}, passes over`);
    }
    const values = { name: M.t('shapeCowboy', {}, lang), title: M.t('ref1Title', {}, lang),
      step: M.t('ready', {}, lang), view: M.t('viewFront', {}, lang), draw: M.t('drawIllust', {}, lang), n: 7,
      subject: M.t('crossingSubject1', {}, lang), object: M.t('crossingObject1', {}, lang),
      det: 3, list: M.t('detailsMovePull', { a: 1, b: 2 }, lang), a: 1, b: 2, m: 3, order: '1→7→6→5→4→3→2' };
    for (const key of Object.keys(M[lang])) {
      for (const [, text] of leaves(M.t(key, values, lang))) assert.doesNotMatch(text, /\{[^}]+\}/, key);
    }
  }
  assert.equal(M.t('tileOver', { n: 0 }), '交点0、上を通る');
  assert.equal(M.t('compareTitle', { name: '<b>name</b>' }), '別の形：<b>name</b>');
});

test('実際の手順データから交点7か所の文を日英と上下で組み立てる', () => {
  const passes = K.get('bowline').steps.flatMap(step => step.passes);
  assert.equal(passes.length, 7);
  const subjects = ['大きなループへ続く側', '動端', '動端', '動端', '動端', '動端', '動端'];
  const objects = ['引く側', 'ループのふち', 'ループのふち', '固定端', '固定端', 'ループのふち', 'ループのふち'];
  for (const [index, pass] of passes.entries()) {
    for (const over of [false, true]) {
      const n = index + 1;
      assert.equal(M.crossingLine(pass, n, over, 'ja'),
        `交点${n}：${subjects[index]}が、${objects[index]}の${over ? '上を通る' : '下をくぐる'}`);
      const en = M.crossingLine(pass, n, over, 'en');
      assert.ok(en.startsWith(`Crossing ${n}: `));
      assert.ok(en.includes(over ? ' passes over ' : ' passes under '));
      assert.doesNotMatch(en, /crossingSubject|crossingObject|\{|undefined/);
    }
  }
});

test('見る側の文は日英、入力方法、タブ、番号表示で必要な文だけを出す', () => {
  const cases = [
    [{ view: 'front' }, ['statusFrontMouse']],
    [{ view: 'front', touch: true }, ['statusFrontTouch']],
    [{ view: 'back' }, ['statusBack', 'statusFrontWords']],
    [{ view: 'back', tab: 'compare' }, ['statusBack', 'statusCompare']],
    [{ view: 'angled' }, ['statusAngled', 'statusNumbers']],
    [{ view: 'angled', numbers: false }, ['statusAngled']],
    [{ view: 'angled', tab: 'compare', numbers: false }, ['statusAngled', 'statusCompare']],
    [{ view: 'right' }, ['statusRight']], [{ view: 'left' }, ['statusLeft']],
    [{ view: 'above' }, ['statusAbove']], [{ view: 'below' }, ['statusBelow']],
    [{ view: 'invalid' }, ['statusFrontMouse']]
  ];
  for (const lang of M.LANGS) for (const [state, keys] of cases) {
    assert.deepEqual(M.describeDisplay(state, lang), keys.flatMap(key => M.t(key, {}, lang)));
  }
});

test('表示説明の全組合せで優先文は1種類、利用不可の文は末尾に保つ', () => {
  const views = ['front', 'back', 'right', 'left', 'above', 'below', 'angled'];
  const notices = [null, 'illust', 'real', 'post', 'hidden'];
  const pickedValues = [null, 1, 2, 3, 4, 5, 6, 7];
  let count = 0;
  for (const lang of M.LANGS) for (const view of views) for (const tab of ['steps', 'compare']) {
    for (const draw of ['illust', 'real']) for (const bits of Array.from({ length: 64 }, (_, i) => i)) {
      const [touch, numbers, tightened, spread, nearSide, unavailable] =
        Array.from({ length: 6 }, (_, i) => Boolean(bits & (1 << i)));
      for (const picked of pickedValues) for (const notice of notices) {
        const state = { view, tab, draw, touch, numbers, tightened, spread, nearSide, unavailable, picked, notice };
        const base = {
          front: [touch ? 'statusFrontTouch' : 'statusFrontMouse'],
          back: ['statusBack', tab === 'compare' ? 'statusCompare' : 'statusFrontWords'],
          right: ['statusRight'], left: ['statusLeft'], above: ['statusAbove'], below: ['statusBelow'],
          angled: ['statusAngled', ...(tab === 'compare' ? ['statusCompare']
            : numbers && !tightened ? ['statusNumbers'] : [])]
        }[view];
        const extra = [
          [tightened, 'statusTight'], [spread, 'statusSpread'], [nearSide, 'statusSide'],
          [picked !== null, draw === 'illust' && ['front', 'back'].includes(view) ? 'statusCircled' : 'statusPicked'],
          [notice === 'illust', 'statusIllust'], [notice === 'real', 'statusReal'],
          [notice === 'post', 'statusPost'],
          [notice === 'hidden', tab === 'compare' ? 'statusHiddenCompare' : 'statusHiddenSteps']
        ].find(([active]) => active);
        const keys = [...base, ...(extra ? [extra[1]] : []), ...(unavailable ? ['statusUnavailable'] : [])];
        const expected = keys.flatMap(key => M.t(key, { n: picked }, lang));
        const result = M.describeDisplay(state, lang);
        assert.deepEqual(result, expected, JSON.stringify(state));
        assert.ok(result.every(line => typeof line === 'string' && line && !/\{[^}]+\}/.test(line)));
        count++;
      }
    }
  }
  assert.equal(count, 143360);
});

test('強調の7番号は正面イラストと回した図で文が替わる', () => {
  for (const lang of M.LANGS) for (let n = 1; n <= 7; n++) {
    const circle = M.describeDisplay({ view: 'front', draw: 'illust', picked: n }, lang);
    assert.equal(circle.at(-1), lang === 'ja' ? `交点${n}に丸を付けています。` : `Crossing ${n} is circled.`);
    const picked = M.describeDisplay({ view: 'right', draw: 'illust', picked: n }, lang);
    assert.ok(picked.includes(lang === 'ja' ? `交点${n}の2本を濃くしています。`
      : `The two ropes at crossing ${n} are shown darker.`));
  }
  for (const picked of [-1, 0, 1.5, '1']) {
    assert.deepEqual(M.describeDisplay({ view: 'front', picked }), M.describeDisplay({ view: 'front' }));
  }
});

test('ハンドカフノットの交点8を選んだときも、強調の文を読み上げる', () => {
  // The handcuff knot has eight crossings; its tiles let the reader pick crossing 8.
  const D = require('../js/knots.js');
  const most = Math.max(...D.knotIds.map(id => D.get(id).crossings.length));
  assert.equal(most, 8);
  for (const lang of M.LANGS) for (let n = 1; n <= most; n++) {
    const circle = M.describeDisplay({ view: 'front', draw: 'illust', picked: n }, lang);
    assert.equal(circle.at(-1), lang === 'ja' ? `交点${n}に丸を付けています。` : `Crossing ${n} is circled.`);
    const picked = M.describeDisplay({ view: 'right', draw: 'illust', picked: n }, lang);
    assert.ok(picked.includes(lang === 'ja' ? `交点${n}の2本を濃くしています。`
      : `The two ropes at crossing ${n} are shown darker.`));
  }
});

test('画面の文に、見えない字や、見た目の似た別の字を混ぜない', () => {
  // Variation selectors, CJK compatibility ideographs, radicals that look like
  // kanji, zero-width and direction marks, the byte order mark and the soft
  // hyphen can make one character render in another face or break a line in
  // an odd place. Every text that reaches the page is normalized (NFC).
  const odd = /[︀-️\u{E0100}-\u{E01EF}豈-﫿\u{2F800}-\u{2FA1F}⺀-⻿⼀-⿟​-‏‪-‮⁠-⁩﻿­]/u;
  for (const [name, text] of [...leaves(M.ja), ...leaves(M.en)]) {
    assert.doesNotMatch(text, odd, name);
    assert.equal(text, text.normalize('NFC'), name);
  }
  for (const file of ['index.html', 'app.js', 'js/messages.js', 'js/knots.js', 'js/i18n.js', 'js/diagram.js']) {
    const source = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
    const at = source.search(odd);
    assert.equal(at, -1, `${file}: U+${at < 0 ? '' : source.codePointAt(at).toString(16).toUpperCase()}`);
    assert.equal(source, source.normalize('NFC'), file);
  }
});

test('使わない呼び名を含まず、画面用の説明は1文ずつ保存する', () => {
  const forbidden = /層|(?<!Knots )3D|高さの差|手前|奥|木を表示|木を隠す|イラスト表示|立体表示|効く|走る|照合|突き合わせ|構図|落とし穴|潰す|向き|おすすめ/;
  for (const [name, text] of leaves(M.ja)) assert.doesNotMatch(text, forbidden, name);
  const figureSource = fs.readFileSync(path.join(__dirname, '../app.js'), 'utf8');
  assert.doesNotMatch(figureSource, /手前|奥|効く|走る|照合|突き合わせ|構図|落とし穴|潰す|向き|おすすめ/, 'Reference figure labels and captions');
  assert.equal(M.ja.drawIllust, 'イラスト風');
  assert.equal(M.ja.drawReal, '実写風');
  const attributeOnly = new Set(['stageLabel', 'freehandLabel']);
  for (const lang of M.LANGS) {
    for (const [key, value] of Object.entries(M[lang])) {
      if (attributeOnly.has(key)) continue;
      for (const [part, text] of leaves(value)) {
        if (part.endsWith('.type')) continue;
        assert.doesNotMatch(text, lang === 'ja' ? /。.+/ : /[.!?]\s+[A-Z]/, `${lang}:${key}${part}`);
      }
    }
  }
});

test('「この結びについて」は日英で同じ段の箇条書きで、項目は句点なしに語の途中で切れない', () => {
  const shape = list => list.map(item => typeof item === 'string' ? 0 : item.items.length);
  assert.deepEqual(shape(M.ja.bowlineFeatures), [0, 0, 0, 0, 3, 3, 4]);
  for (const key of ['bowlineFeatures', 'bowlineCautions', 'bowlineUses']) {
    assert.deepEqual(shape(M.ja[key]), shape(M.en[key]), key);
    for (const lang of M.LANGS) for (const item of M[lang][key]) {
      for (const line of typeof item === 'string' ? [item] : [item.text, ...item.items]) {
        assert.ok(line.trim(), key);
        if (lang === 'ja') {
          assert.doesNotMatch(line, /。/, line);
          for (const word of I.WHOLE_WORDS) if (line.includes(word)) protectWord(line, word);
        } else {
          assert.doesNotMatch(line, /\.$/, line);
          assert.match(line, /^[A-Z]/, line);
        }
      }
    }
  }
  assert.ok(M.ja.bowlineCautionsNote.every(sentence => sentence.endsWith('。')));
  assert.ok(M.en.bowlineCautionsNote.every(sentence => sentence.endsWith('.')));
  for (const word of ['羽根田治', 'アウトドア・ロープワーク', 'スリップト・ボーライン', 'ランニング・ボーライン', '変形ボーライン',
    '引き解けもやい', 'なわもやい', '信頼性', '吊り下げる']) assert.ok(I.WHOLE_WORDS.includes(word), word);
});

test('日英の残りは言語ボタンと固有名のみに限る', () => {
  const enAllowed = new Set(['languageButton']);
  const jaAllowed = new Set(['title', 'languageButton', 'githubLink',
    'helpSourceAshley', 'helpSourceAnimated', 'helpSeal', 'helpKeys', 'helpPattern']);
  for (const lang of M.LANGS) for (const [key, value] of Object.entries(M[lang])) {
    for (const [part, text] of leaves(value)) {
      if (part.endsWith('.type')) continue;
      const content = text.replace(/\{[^}]+\}/g, '');
      if (lang === 'en' && !enAllowed.has(key)) assert.doesNotMatch(content, /[ぁ-ヿ㐀-鿿]/, key);
      if (lang === 'ja' && !jaAllowed.has(key) && /[A-Za-z]/.test(content)) {
        assert.match(content, /[ぁ-ヿ㐀-鿿]/, key);
      }
    }
  }
});

test('英語の空白と句読点をそのまま保ち、空文字も扱える', () => {
  for (const [, text] of leaves(M.en)) assert.equal(I.phrases(text).join(''), text);
  assert.deepEqual(I.phrases('Turn left, then press “Back”.'), ['Turn left, then press “Back”.']);
  assert.deepEqual(I.phrases(''), []);
});

test('Segmenterがない環境でも指定用語とかなを途中で切らない', () => {
  const { api } = fresh({ noSegmenter: true });
  for (const word of I.WHOLE_WORDS) {
    const parts = Array.from(api.phrases(`「${word}」を読みます。`));
    assert.ok(parts.some(part => part.includes(word)), word);
  }
  assert.ok(Array.from(api.phrases('ふくらませて置きます。')).includes('ふくらませて'));
});

test('言語はURL、保存値、端末の順に選び、不正な値を個別に捨てる', () => {
  for (const [search, saved, device, expected] of [
    ['?lang=en', 'ja', 'ja-JP', 'en'], ['?lang=ja', 'en', 'en-US', 'ja'],
    ['?lang=bad', 'en', 'ja-JP', 'en'], ['?lang=bad', 'bad', 'ja-JP', 'ja'],
    ['', undefined, 'en-US', 'en'], ['', 'bad', undefined, 'en'],
    ['?lang=en&lang=ja', 'ja', 'ja-JP', 'en'], ['?lang=bad&lang=en', 'ja', 'en-US', 'ja'],
    ['?step=3&lang=ja', undefined, 'en-US', 'ja']
  ]) assert.equal(I.detectLanguage(search, saved, device), expected);
});

test('初期化は保存せず、本文と属性とhtmlの言語を揃える', () => {
  const { api, writes } = fresh({ saved: 'en' });
  const { doc } = documentFixture();
  api.init(doc);
  assert.equal(api.lang, 'en');
  assert.equal(doc.documentElement.lang, 'en');
  assert.equal(doc.texts[0].children.map(node => node.textContent).join(''), 'Steps');
  assert.equal(doc.attrs[0].attributes['aria-label'], 'Switch to Japanese');
  assert.equal(doc.attrs[0].attributes.title, 'Help');
  assert.deepEqual(writes, []);
});

test('言語変更を保存して通知し、保存拒否でもその場の表示を変える', () => {
  for (const denied of [false, true]) {
    const { api, writes } = fresh({ denied, device: 'en-US' });
    const { doc } = documentFixture();
    const changes = [];
    api.onChange(lang => changes.push(lang));
    api.init(doc);
    api.set(doc, 'ja');
    assert.equal(api.lang, 'ja');
    assert.equal(doc.documentElement.lang, 'ja');
    assert.equal(doc.texts[0].children.map(node => node.textContent).join(''), '手順で結ぶ');
    assert.deepEqual(changes, ['ja']);
    assert.deepEqual(writes, denied ? [] : [[I.STORAGE_KEY, 'ja']]);
    api.set(doc, 'invalid');
    assert.deepEqual(changes, ['ja']);
  }
});

test('文はテキストとして置き、長い語も改行禁止のまとまりで保つ', () => {
  const { doc, element } = documentFixture();
  const node = element({});
  const value = '<script>文字</script>と大きなループへ続く側を見ます。';
  I.setText(node, value);
  assert.equal(node.children.map(child => child.textContent).join(''), value);
  assert.ok(node.children.every(child => ['span', 'wbr', '#text'].includes(child.tagName)));
  assert.ok(node.children.filter(child => /[ぁ-ヿ㐀-鿿]/.test(child.textContent))
    .every(child => child.className === 'ph'));
  assert.equal(doc.documentElement.lang, undefined);
});

test('判定できないときの理由は、何が起きたか・なぜ判定できないか・どうすればよいかの順に出す', () => {
  assert.equal(M.t('reason1Why', {}, 'ja'), '交点ごとに、どちらの線が上かを決められないと、計算の材料がそろいません。');
  assert.equal(M.t('reason3Mark', {}, 'ja'), '図で破線の丸を付けた端です。');
  assert.equal(M.t('reason3Why', {}, 'ja'),
    '端を外へ引き出す道で、線の上を通すか下を通すかによって結果が変わるため、このままでは判定できません。');
  assert.equal(M.t('reason7Why1', {}, 'ja'), '行列式が1になるのは、ほどける形だけではありません。');
  assert.equal(M.t('reason7Why2', {}, 'ja'), '交点の多い結び目にも、行列式が1のものがあります。');
  for (const key of ['reason1Why', 'reason3Mark', 'reason3Why', 'reason7Why1', 'reason7Why2']) {
    assert.ok(M.t(key, {}, 'en').length > 20, key);
  }
  // The order of the sentences for each case, as the page puts them together.
  const app = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
  assert.match(app, /1: \[\['reason1a'\], \['reason1Why'\], \['reason1b'\]\]/);
  assert.match(app, /\[\['reason3End1'\], \['reason3Mark'\], \['reason3Why'\], \['reason3End3'\]\]/);
  assert.match(app, /\[\['reason3Start1'\], \['reason3Mark'\], \['reason3Why'\], \['reason3Start2'\]\]/);
  assert.match(app, /7: \[\['reason7a', \{ n: result\.remaining \}\], \['reason7b'\], \['reason7Why1'\], \['reason7Why2'\]\]/);
});

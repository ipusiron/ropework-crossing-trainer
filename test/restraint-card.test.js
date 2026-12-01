/* Ropework Crossing Trainer - MIT (c) 2026 ipusiron. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const M = require('../js/messages.js');
const I = require('../js/i18n.js');
const K = require('../js/knots.js');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const sentences = lang => M[lang].ref27Body.flatMap(block => block.sentences);
const card = M.cards.find(item => item.number === 27);

test('カード27は錠前と封印のジャンルにあり、本文は日英とも14文で、1行1文', () => {
  assert.ok(card, 'card 27');
  assert.equal(card.genre, 'f');
  assert.equal(card.sources, true);
  assert.equal(card.related, true);
  assert.equal(M.ja.ref27Title, '縄から手錠へ：拘束の道具は錠前になった');
  for (const lang of M.LANGS) {
    const all = sentences(lang);
    assert.ok(all.length <= 14, `${lang}: ${all.length}`);
    assert.equal(all.length, 14, lang);
    for (const sentence of all) {
      if (lang === 'ja') assert.match(sentence, /。$/);
      else assert.match(sentence, /\.$/);
    }
  }
});

test('カード27は資料で確かめた数と名前を使い、資料の強さを文に出す', () => {
  const ja = sentences('ja');
  // The intervals for re-inspecting the seal come from the two encyclopedias that give 30 and 50 days.
  assert.ok(ja.some(line => /世界大百科事典とブリタニカ国際大百科事典によると/.test(line)
    && /100日の手鎖は1日おき/.test(line) && /30日と50日の手鎖は5日目ごと/.test(line)));
  assert.ok(ja.every(line => !/日本大百科全書によると/.test(line)));
  // The 1879 patent's purpose, and the 1982 standard's meaning of a double lock, stay in separate sentences.
  // Each sentence keeps one subject: Tower and others took the patent; the standard sets a test.
  assert.ok(ja.some(line => /^1879年には、Towerらが、止め金を道具で押し戻されないようにする錠の特許を取っています。$/.test(line)));
  assert.ok(ja.every(line => !/1878年/.test(line)));
  assert.ok(ja.some(line => /^米国司法省の研究所（NIJ）の規格（1982年）は、二重ロックを、それ以上閉じない/.test(line)
    && /目で確かめる試験を決めています。$/.test(line)));
  assert.ok(ja.every(line => !/特許が、Towerらに出ています|かかるかどうかを目で調べます/.test(line)));
  // The shared key is limited to the countries English Wikipedia names.
  assert.ok(ja.some(line => /^英語版Wikipediaによると、米国・英国・中南米/.test(line)));
  assert.ok(ja.some(line => /刑法220条/.test(line)));
  // Readings are not stated as facts, and the same closing does not appear three times.
  assert.equal(ja.filter(line => /と読むこともできます。$/.test(line)).length, 2);
  assert.ok(ja.some(line => /と考えられます。$/.test(line)));
});

test('カード27に、縛り方・外し方・錠の中・鍵の形・強さの数値・言い切りを書かない', () => {
  const text = [M.ja.ref27Title, M.ja.ref27Line, ...sentences('ja')].join('\n');
  const english = [M.en.ref27Title, M.en.ref27Line, ...sentences('en')].join('\n');
  assert.doesNotMatch(text,
    /縛り方|掛け方|結び方|かけ方|外し方|外す方法|ほどき方|抜け|ピッキング|合鍵|代わり|入手|寸法|ばね|爪|歯止め|ラチェット|弱点|弱さ|破られ|開けやすい|lbf|kN|安全|安心|おすすめ|効く|走る|照合|突き合わせ|構図|落とし穴|潰す|踏み込|向き|断定/);
  assert.doesNotMatch(english, /\bpick|shim|escape|ratchet|pawl|spring|lbf|newton|weak|safe|bypass|duplicate|tie (?:a|the) person/i);
  // No space between Japanese and Latin letters or digits.
  assert.doesNotMatch(text, /[ぁ-ヿ㐀-鿿] [A-Za-z0-9]|[A-Za-z0-9] [ぁ-ヿ㐀-鿿]/);
  // American spelling in English.
  assert.doesNotMatch(english, /colour|practise|centre|licence|metre/);
  for (const word of ['手鎖', '手錠', '監獄則', '二重ロック', '刑法220条', '5日目']) assert.ok(I.WHOLE_WORDS.includes(word), word);
});

test('カード27の出典と関連ツールは、辞書の名前とリンクがそろい、新しいタブで開く', () => {
  const app = read('app.js');
  const block = app.match(/ {4}27: \[\['sourceTegusari'[\s\S]*?\]\],\n/);
  assert.ok(block, 'source links of card 27');
  const sources = [...block[0].matchAll(/\['(source\w+)',\s*'(https:[^']+)'\]/g)];
  assert.deepEqual(sources.map(match => match[1]), ['sourceTegusari', 'sourceNichibenren', 'sourcePatentAdams',
    'sourcePatentTower', 'sourcePatentCarney', 'sourceTowerSmg', 'sourceNij', 'sourceJaWikiHojojutsu', 'sourceEnWikiHandcuffs',
    'sourceRule37',
    'sourcePenal220']);
  for (const [, key] of sources) assert.ok(M.has(key), key);
  assert.match(M.ja.sourceNichibenren, /法廷内の手錠・腰縄/);
  const related = app.match(/const relatedLinks = \{[\s\S]*?\n {2}\};/);
  assert.ok(related);
  const links = [...related[0].matchAll(/\['(related\w+)', '(https:[^']+)'\]/g)].map(match => [match[1], match[2]]);
  assert.deepEqual(links, [['relatedSeal', 'https://ipusiron.github.io/seal-tamper-lab/'],
    ['relatedKeys', 'https://ipusiron.github.io/physical-key-ledger/'],
    ['relatedDial', 'https://ipusiron.github.io/dialsafe-simulator/']]);
  for (const [key] of links) assert.ok(M.has(key), key);
  assert.match(M.ja.relatedSeal, /^Day061 Seal\u00a0Tamper\u00a0Lab（/);
  assert.match(M.ja.relatedKeys, /^Day087 Physical\u00a0Key\u00a0Ledger（/);
  assert.match(M.ja.relatedDial, /^Day050 DialSafe\u00a0Simulator（/);
  assert.equal(M.ja.relatedTitle, '関連ツール');
  assert.match(app, /if \(card\.related\)[\s\S]*?link\.target = '_blank';\s*link\.rel = 'noopener noreferrer';/);
});

test('カード27の図は道具の外形だけで、代わりの文を日英で持ち、金属の面は暗い配色でも灰色のまま', () => {
  const app = read('app.js');
  const figure = app.match(/function restraints\(parent\) \{[\s\S]*?\n {2}\}\n/)[0]
    .split('\n').filter(line => !/^\s*\/\//.test(line)).join('\n');
  assert.match(figure, /束ねた縄、紙の封と印のある手鎖、鍵の付いた金属の手錠が、左から順に並んでいます。/);
  assert.match(figure, /in order from left to right/);
  assert.doesNotMatch(figure, /hand(?!cuff)|wrist|person'|body|手首|人の/i);
  assert.match(app, /if \(number === 27\) restraints\(group\);/);
  // Metal faces use the post gray, which stays mid gray in both themes, never the ink color.
  const css = read('style.css');
  assert.match(css, /\.ref-metal \{ stroke: var\(--post-fill\); \}/);
  assert.match(css, /\.ref-metal-link, \.ref-metal-case \{ fill: var\(--post-fill\);/);
  assert.doesNotMatch(css, /\.ref-metal[\w-]* \{[^}]*fill: var\(--ink\)/);
  const value = (theme, name) => {
    const block = theme === 'light' ? css.match(/:root\s*\{([^}]+)\}/g).join('')
      : css.match(/:root\[data-theme="dark"\]\s*\{([^}]+)\}/g).join('');
    return block.match(new RegExp(`${name}:\\s*(#[0-9a-f]{6})`, 'i'))[1];
  };
  const lum = hex => {
    const [r, g, b] = hex.match(/[0-9a-f]{2}/gi).map(v => {
      const n = parseInt(v, 16) / 255;
      return n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4;
    });
    return .2126 * r + .7152 * g + .0722 * b;
  };
  const ratio = (a, b) => (Math.max(lum(a), lum(b)) + .05) / (Math.min(lum(a), lum(b)) + .05);
  for (const theme of ['light', 'dark']) {
    assert.ok(ratio(value(theme, '--post-fill'), value(theme, '--panel')) >= 3, `${theme}: metal/panel`);
    assert.ok(lum(value(theme, '--post-fill')) < .35, `${theme}: metal is not pale`);
  }
});

test('ハンドカフノットの「この結びについて」は、座学のカード27へつなぐ。もやい結びのつなぎ先は変えない', () => {
  assert.deepEqual(K.get('handcuff').about, { features: 'handcuffFeatures', cautions: 'handcuffCautions',
    uses: 'handcuffUses', genre: 'f', card: 27 });
  assert.equal(K.get('bowline').about.genre, 'c');
  assert.equal(K.get('bowline').about.card, undefined);
  const app = read('app.js');
  assert.match(app, /const card = knot\.about\.card && document\.getElementById\(`card-\$\{knot\.about\.card\}`\);/);
  assert.match(app, /if \(card\) card\.open = true;/);
  assert.equal(M.ja.aboutReference, 'くわしくは座学で読む');
});

test('READMEの座学のカードの表に、カード27を錠前と封印として載せる', () => {
  assert.match(read('README.md'), /\| 27 \| 錠前と封印 \| 縄から手錠へ：拘束の道具は錠前になった \|/);
  assert.match(read('README.en.md'), /\| 27 \| Locks and seals \| From rope to handcuffs: restraints became locks \|/);
});

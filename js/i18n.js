/* Ropework Crossing Trainer - MIT (c) 2026 ipusiron. */
// Language preferences and explicit word boundaries for narrow screens.
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./messages.js'));
  else root.KnotI18n = factory(root.KnotMessages);
}(typeof globalThis !== 'undefined' ? globalThis : this, function (Messages) {
  'use strict';
  const STORAGE_KEY = 'ropework-crossing-trainer.lang';
  const WHOLE_WORDS = Object.freeze([
    '大きなループへ続く側', 'カウボーイ・ボーライン', 'フリーハンド', '小さなループ', '大きなループ',
    'もやい結び', '止め結び', '三葉結び目', '8の字結び目', '行列式', '三色彩色',
    '固定端', '動端', '引く側', '回して見る', '見る側', '正面に戻す', '裏から見る',
    '少しずつ回す', '重なりを離す', '強調をやめる', '図の表示', '描き方',
    'イラスト風', '実写風', '棒の表示', '交点の番号', '封泥', '注連縄', '勅封',
    '茶入', '仕覆', 'パラコード', '円筒印章', 'ゴルディオン', 'オデュッセウス', 'アルスランテペ',
    '8の字結び', 'シート・ベンド', 'クローブ・ヒッチ', '巻き結び', 'カーンマントル', 'ループノット',
    '交点', '余り', '上側', '下側', '左側', '右側', 'しま模様', '矢じり', '結び目理論',
    'ときに使います', 'ために使います', 'ことができます', 'になる所', 'こちら側',
    'アメリカ自然史博物館', '国立民族学博物館', 'インカ帝国', '主ひも', '藁算', '結縄', '組みひも', '三つ編み',
    '絡み目', '閉包', '八重山', '田代安定', '塗り分け', '描き足', '描き直', '何cm', 'オランダ・ボウライン', '#1034½',
    'スリップト・ボーライン', 'ランニング・ボーライン', '変形ボーライン', '引き解けもやい', 'なわもやい', '羽根田治',
    'アウトドア・ロープワーク', 'キング・オブ・ノット', '信頼性', '吊り下げる', 'σ1⁻¹', 'σ2⁻¹', 'σ1', 'σ2',
    '本結び', '縦結び', '泥棒結び', '片結び', '端A', '端B', '真結び', 'こま結び', '小間結び', '帯締め', '点の模様',
    'ハンドカフノット', '手錠結び', '左の輪', '右の輪', '左の端', '右の端', '左の棒', '右の棒', 'Knots 3D', '錠の働き',
    '手鎖', '手錠', '手かせ', '監獄則', '本縄', '捕縄', '止め金', '二重ロック', '日本弁護士連合会', '世界大百科事典',
    'ブリタニカ国際大百科事典', '米国司法省', '英語版Wikipedia', '中南米', '刑事施設', '血液の循環', '逮捕・監禁', '刑法220条', '5日目',
    '2×2−(−1)×(−1)＝3', 'a・b・c', '「2、−1」', '「−1、2」', '2行2列', 'ランニング・エンド', 'スタンディング・パート', '主部', '荷造り', '緊急時',
    '関忠志', 'ロープむすび', 'スカウトライブラリー', 'ボーイスカウト日本連盟', '茶壺', '茶入れ', '宗匠', '口伝', '簡略化',
    'ひと結び', 'とめ結び', 'はな結び', 'ねじり結び', 'Timber hitch', 'Cowboy’s Bowline', '王さま', '潮のみちひき',
    '屈曲部', '手移し', '右手', '連続写真', 'ベンド', '結び付け', '結び直', '総括的', '呼び分け', '結び始め', '公益財団法人',
    '44刷', '守り方', 'ISBN978-4-89394-610-2', '鏡写し', '置き方', '見え方', '結ぶ順', '1手ずつ追い',
    '言い伝え', '目立たない', '見破られる', '見逃します', '衣類の袋', 'パンの袋'
  ].sort((a, b) => b.length - a.length));
  const UNITS = new RegExp('(?:交点|手順)\\d+(?:[／/]\\d+)?|\\d+(?:\\.\\d+)?(?:'
    + ['交点', 'か所', '箇所', '通り', 'インチ', 'ポンド', 'kg', 'cm', 'mm', 'px', 'つ', '本', '手', '回', '枚', '個',
      '度', '倍', '章', '年', '段', '種', '人', '月', '日', '字'].join('|') + ')', 'g');
  const Japanese = /[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]/;
  const segmenter = typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter('ja', { granularity: 'word' }) : null;
  const lineEnd = /[、。，．！？!?：:；;]/;
  const noStart = /[、。，．・：；？！ー）」』】〉》〕］｝)\]}〉々ぁぃぅぇぉっゃゅょァィゥェォッャュョ]/;
  const noEnd = /[（「『【〈《〔［｛(\[{]/;

  function phrases(value) {
    const text = String(value);
    if (!text) return [];
    if (!Japanese.test(text)) return [text];
    const protectedEdges = new Set();
    const protect = (at, length) => {
      for (let i = at + 1; i < at + length; i++) protectedEdges.add(i);
    };
    WHOLE_WORDS.forEach((word) => {
      let at = text.indexOf(word);
      while (at >= 0) {
        protect(at, word.length);
        at = text.indexOf(word, at + word.length);
      }
    });
    // A number stays on the line of its unit or counter (10交点, 15cm, 8通り).
    for (const match of text.matchAll(UNITS)) {
      protect(match.index, match[0].length);
    }
    const boundaries = new Set();
    if (segmenter) {
      for (const item of segmenter.segment(text)) boundaries.add(item.index);
    } else {
      const pattern = /[\p{Script=Han}々]+|[\p{Script=Hiragana}]+|[\p{Script=Katakana}ー]+|[A-Za-z0-9]+|\s+|./gu;
      for (const match of text.matchAll(pattern)) boundaries.add(match.index);
    }
    const result = [];
    let start = 0;
    for (let i = 1; i < text.length; i++) {
      if (!boundaries.has(i) || protectedEdges.has(i)) continue;
      if (noStart.test(text[i]) || noEnd.test(text[i - 1]) || /\s/.test(text[i])) continue;
      // A no-break space joins the words on either side (Ops Loadout).
      if (text[i - 1] === ' ') continue;
      // Keep inflections and particles with the preceding word, including split kana runs.
      if (/[ぁ-ゖ]/.test(text[i]) && !lineEnd.test(text[i - 1]) && !/\s/.test(text[i - 1])) continue;
      result.push(text.slice(start, i));
      start = i;
    }
    result.push(text.slice(start));
    // Keep a short final predicate with its preceding connective phrase.
    // Limiting the combined length leaves room for wrapping on narrow screens.
    for (let i = result.length - 1; i > 0; i--) {
      const previous = result[i - 1], ending = result[i];
      if (/^(?:[\u3400-\u9fffぁ-ゖ]{1,7}(?:ます|ません)|あります|できます)[。！？!?]$/.test(ending)
          && /(?:ときに|ために|ことが|ものが|ことを|ものを|ように|などに|では|には|にも|でも|なら|ので|から)$/.test(previous)
          && previous.length + ending.length <= 16) {
        result.splice(i - 1, 2, previous + ending);
      }
    }
    return result.filter(Boolean);
  }

  function detectLanguage(search, saved, device) {
    const requested = new URLSearchParams(search || '').get('lang');
    if (Messages.LANGS.includes(requested)) return requested;
    if (Messages.LANGS.includes(saved)) return saved;
    return /^ja/i.test(device || '') ? 'ja' : 'en';
  }

  function setText(element, value) {
    const doc = element.ownerDocument;
    const nodes = [];
    phrases(value).forEach((phrase, index) => {
      if (index) nodes.push(doc.createElement('wbr'));
      // A Latin-letter phrase kept whole on purpose (an ISBN) also stays on one line.
      if (Japanese.test(phrase) || WHOLE_WORDS.includes(phrase)) {
        const span = doc.createElement('span');
        span.className = 'ph';
        span.textContent = phrase;
        nodes.push(span);
      } else nodes.push(doc.createTextNode(phrase));
    });
    element.replaceChildren(...nodes);
  }

  const listeners = [];
  const api = {
    lang: 'ja', STORAGE_KEY, WHOLE_WORDS, phrases, detectLanguage, setText,
    t(key, values) { return Messages.t(key, values, api.lang); },
    applyStatic(doc) {
      doc.documentElement.lang = api.lang;
      doc.querySelectorAll('[data-i18n]').forEach((node) => setText(node, api.t(node.dataset.i18n)));
      doc.querySelectorAll('[data-i18n-attr]').forEach((node) => {
        node.dataset.i18nAttr.split(';').forEach((item) => {
          const [attribute, key] = item.split(':');
          if (attribute && key) node.setAttribute(attribute, api.t(key));
        });
      });
    },
    init(doc) {
      let saved;
      try { saved = localStorage.getItem(STORAGE_KEY); } catch (_) { /* Storage is optional. */ }
      api.lang = detectLanguage(globalThis.location.search, saved, globalThis.navigator.language);
      api.applyStatic(doc);
    },
    set(doc, lang) {
      if (!Messages.LANGS.includes(lang)) return;
      api.lang = lang;
      try { localStorage.setItem(STORAGE_KEY, lang); } catch (_) { /* Keep the in-memory choice. */ }
      api.applyStatic(doc);
      listeners.forEach((callback) => callback(lang));
    },
    onChange(callback) { listeners.push(callback); }
  };
  return api;
}));

/* Ropework Crossing Trainer - MIT (c) 2026 ipusiron. */
// Parallel Japanese and English messages, with sentence boundaries kept in arrays.
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.KnotMessages = factory();
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const entries = {
    title: ['Ropework Crossing Trainer', 'Ropework Crossing Trainer'],
    subtitle: ['ロープが交わる所の上下を1手ずつ追い、よく似た別の結びを見分ける',
      'Follow each crossing step by step, and tell look-alike knots apart'],
    languageButton: ['EN', '日本語'],
    languageToggle: ['EN：英語の表示にする', 'Switch to Japanese'],
    themeDark: ['暗くする', 'Dark'],
    themeLight: ['明るくする', 'Light'],
    helpButton: ['ヘルプ', 'Help'],
    close: ['閉じる', 'Close'],
    introTitle: ['このページでできること', 'What you can do here'],
    intro1: ['ロープが交わる所でどちらが上を通るかを確かめながら、もやい結び・本結び・ハンドカフノットを1手ずつ学ぶページです。',
      'Learn the bowline, the square knot, and the handcuff knot step by step while checking which rope passes over at each crossing.'],
    intro2: ['もやい結びは、ロープの先に、引いても締まらないループ（輪）を作る結びです。',
      'A bowline makes a fixed loop at the end of a rope.'],
    intro3: ['図を回して別の形と見比べたり、自分で線を描いて交点の上下を入れ替えたりできます。',
      'Rotate and compare the diagrams, or draw a line and swap its crossings.'],
    convention1: ['ロープが交わる所を「交点」と呼び、番号を付けています。',
      'The places where the rope crosses are numbered crossings.'],
    convention2: ['線が途切れているほうが、下をくぐっています。', 'The rope with a gap passes under.'],
    convention3: ['「上」は、見ている人に近い側です。', '“Over” means nearer to you.'],
    tabsLabel: ['ツールのタブ', 'Tool tabs'],
    tabSteps: ['手順で結ぶ', 'Steps'],
    tabCompare: ['見比べる', 'Compare'],
    tabFreehand: ['フリーハンド', 'Freehand'],
    tabReference: ['座学', 'Reference'],
    introNote: ['図の計算は、すべてこのページの中で行い、外部へ送りません。',
      'Everything is calculated in this page; nothing is sent anywhere.'],
    githubLink: ['GitHub（ipusiron/ropework-crossing-trainer）', 'GitHub (ipusiron/ropework-crossing-trainer)'],
    knotLabel: ['結び', 'Knot'],
    compareChoiceNote: ['ハンドカフノットには見比べる形がないので、このタブでは選べません。',
      'The handcuff knot has no forms to compare, so it cannot be chosen in this tab.'],
    knotBowline: ['もやい結び', 'Bowline'],
    aboutKnot: ['この結びについて', 'About this knot'],
    aboutFeatures: ['特徴', 'Features'],
    aboutCautions: ['注意点', 'Cautions'],
    aboutUses: ['活用場面', 'Where it is used'],
    aboutReference: ['くわしくは座学で読む', 'Read more in Reference'],
    // Bulleted lists. An item is a line, or { text, items } for a line with a
    // second level under it. Lines in a list end without a full stop.
    bowlineFeatures: [[
      'ロープの先に、引いても締まらないループを作る',
      '力がかかっても、ループの大きさは変わらない',
      '力を抜けば、ほどきやすい',
      '日本の本では「結びの王様」（キング・オブ・ノット）と呼ばれることがある',
      { text: '本が挙げる長所（羽根田治『アウトドア・ロープワーク』P15・P16）',
        items: ['結ぶのも解くのも簡単', '信頼性が高い', '用途が広い'] },
      { text: '同じ本が紹介するもやい結びの仲間（結び方はこのツールでは書かない）',
        items: ['引き解けもやい（スリップト・ボーライン）：末端を引っ張るだけで解ける（P28）',
          'なわもやい（ランニング・ボーライン）：輪の大きさが自由に変わり、ものを吊り下げるときに使う（P34）',
          '変形ボーライン：ハーネスに結ぶとき、末端の処理が要らない（P30）'] },
      { text: '関忠志『ロープむすび』が書くもやい結び（P26）',
        items: ['船をもやうために、へさき（bow）のロープ（line）を杭などに結ぶための結び',
          '輪がしまってこないので、潮のみちひきのある場所でも使える',
          '使いみちが多く、結ぶ順や変形・応用の形も多いので、「ロープむすびの王さま」といわれる',
          'かなめになっているのは、交点1〜7が集まった結び目の部分で、2本のロープをつなぐ結び（ベンド）の1つと同じ形（くわしくは「座学」のカード4）'] }
    ], [
      'Makes a loop at the end of a rope that does not tighten when pulled',
      'The loop keeps its size under load',
      'Easy to untie once the load is off',
      'Japanese books sometimes call it the “king of knots”',
      { text: 'Strengths a book lists (Osamu Haneda, Outdoor Ropework, 1990, p.15–16)',
        items: ['Easy to tie and untie', 'Reliable', 'Widely useful'] },
      { text: 'Relatives of the bowline in the same book (this tool does not show how to tie them)',
        items: ['Slipped bowline: comes undone with just a pull on the end (p.28)',
          'Running bowline: the loop changes size freely, and it is used to hang things up (p.34)',
          'Modified bowline: needs no separate finish for the end when tying into a harness (p.30)'] },
      { text: 'The bowline in a Japanese book, Rope Knots by Tadashi Seki (1974), p.26',
        items: ['A knot for tying the line at a boat’s bow to a post or the like, to moor the boat',
          'Its loop does not draw tight, so it can be used where the tide rises and falls',
          'It has many uses, and many tying orders, variations and applied forms, so it is said to be the “king of rope knots”',
          'Its key part, the knotted part where crossings 1 to 7 gather, has the same shape as one of the knots that join two ropes (bends; see card 4 in Reference)'] }
    ]],
    bowlineCautions: [[
      '力がかかっていないときや、力が繰り返しかかるときに、ゆるむことがある',
      '固定端が強く引かれているあいだは、結ぶこともほどくこともできない',
      'よく似た別の形があるので、結んだあとは「見比べる」タブで形を比べる'
    ], [
      'Can loosen when unloaded or repeatedly loaded',
      'Cannot be tied or untied while the standing part is under strong tension',
      'Some other forms look very similar, so compare the shape in the Compare tab after tying'
    ]],
    bowlineCautionsNote: [['このページは、結びの形を学ぶためのものです。', '人の体や荷物を支える場面での安全は保証しません。'],
      ['This page is for learning knot shapes.', 'It does not guarantee safety when supporting people or loads.']],
    bowlineUses: [[
      '船をつなぐロープの先を、杭や輪にかける',
      'ロープの先に作ったループを物に引っかける、木や柱に結び付ける',
      '日本と米国の防災の資料でも、覚えておく結びとして挙げられている',
      'キャンプでの結びとして本に載っている（『写真と図で見るロープとひもの結び方大全』P34）'
    ], [
      'Putting the end of a mooring rope over a post or through a ring',
      'Placing the loop around an object, or tying the rope to a tree or post',
      'Listed as a knot to learn in preparedness materials in Japan and the United States',
      'Listed as a knot for camping in a Japanese book (Rope and Cord Knots in Photos and Diagrams, p.34)'
    ]],
    // The square knot and the two forms compared with it.
    knotReef: ['本結び', 'Square knot'],
    shapeGranny: ['縦結び', 'Granny knot'],
    shapeThief: ['泥棒結び', 'Thief knot'],
    reefReady: ['準備（手順は全部で3つ）', 'Preparation (3\u00a0steps follow)'],
    reefStepNumber: ['手順{n}／3', 'Step {n} of 3'],
    reefGuideInitial: ['初めは、締める前の本結び（手順2）を表示しています。',
      'The square knot is shown first in its open form before tightening (step 2).'],
    reefGroupA: ['端A（元から先へ）', 'End A (from the standing part to the tip)'],
    reefGroupB: ['端B（元から先へ）', 'End B (from the standing part to the tip)'],
    reefRead1: ['端Aと端Bを、それぞれ元（画面の下側）から先まで、指でたどったつもりで読みます。',
      'Imagine following end A, and then end B, from the standing part at the bottom of the screen to the tip.'],
    reefRead3: ['1つの交点は、端Aと端Bが1回ずつ通るので、同じ番号の札が2枚あります。',
      'Ends A and B each pass every crossing once, so each number appears on two tiles.'],
    reefSubject1: ['端A', 'end A'],
    reefSubject2: ['端A', 'end A'],
    reefSubject3: ['端B', 'end B'],
    reefSubject4: ['端A', 'end A'],
    reefSubject5: ['端A', 'end A'],
    reefSubject6: ['端B', 'end B'],
    reefObject1: ['端B', 'end B'],
    reefObject2: ['端Bの元', 'the standing part of end B'],
    reefObject3: ['端Aの元', 'the standing part of end A'],
    reefObject4: ['端B', 'end B'],
    reefObject5: ['端B', 'end B'],
    reefObject6: ['端A', 'end A'],
    labelEndA: ['端A', 'End A'],
    labelEndB: ['端B', 'End B'],
    labelRootA: ['端Aの元', 'Standing part of end A'],
    labelRootB: ['端Bの元', 'Standing part of end B'],
    labelTipA: ['端Aの先', 'Tip of end A'],
    labelTipB: ['端Bの先', 'Tip of end B'],
    labelParcel: ['包み', 'Parcel'],
    reefFeatures: [[
      '片結びを2回重ねて、ひもの2つの端を結び合わせる',
      '2回とも同じ端を上にして重ねる',
      '英語名はreef knot、またはsquare knot',
      '日本語の辞書は、真結び、こま結び（小間結び）とも呼ぶ',
      '結びの事典『The Ashley Book of Knots』（ABoK）は、片方の端を、もう一方の端の側へ強く引くと、形が崩れてほどける、と書いている',
      'ABoKは、このほどきやすさを、縛る結びとしての値打ちとしている',
      '関忠志『ロープむすび』は、基本の結びの多くは、交流のなかったいくつかの国で、同じできあがりの形のものが別々に考えられ、発達してきたもののようだと書き、本結びやはな結びをその手近な例に挙げている（P50）',
      '同じ本は、日本で庭師やきこりがねじり結びとして使ってきた結びと同じものが、古いヨーロッパの同じ職業の人々にもTimber hitchの名で使われていた、と書いている（P50）'
    ], [
      'Joins the two ends of a cord with two half knots, one on top of the other',
      'The same end goes on top both times',
      'Known in English as the reef knot or the square knot',
      'Japanese dictionaries also call it ma-musubi or koma-musubi',
      'The Ashley Book of Knots (ABoK) says that jerking one end toward the other end upsets the knot, and it comes undone',
      'ABoK counts this ease of untying as its value as a binding knot',
      'A Japanese book, Rope Knots by Tadashi Seki (1974), p.50, says that most basic knots seem to have been worked out separately, in the same finished shape,'
        + ' in several countries with no contact with each other, and gives the square knot and the bow knot as close-at-hand examples',
      'The same book says that the knot Japanese gardeners and woodcutters used as nejiri musubi was also used,'
        + ' as the timber hitch, by people in the same trades in old Europe (p.50)'
    ]],
    reefCautions: [[
      'ABoKは、本来の用途は縛ることだとし、2本のロープをつなぐ使い方には決して使わないよう書いている',
      'ABoKは、太さや硬さ、すべりやすさが違う2本では、ほとんど必ずほどける、と理由を挙げている',
      '東京消防庁や沼津市の資料は、2本のロープをつなぐ結びとして載せ、太さや材質が違うとほどける危険がある、と注意している',
      '資料によって扱いが違うので、片方の資料だけで判断しない',
      '2回目の重ね方を取り違えると、縦結びになる',
      '結んだあとは「見比べる」タブで形を比べる'
    ], [
      'ABoK says its true purpose is binding, and that it should never be used to join two ropes',
      'ABoK gives the reason: tied in two ends that differ in size, stiffness, or smoothness, it is almost bound to come undone',
      'Materials from the Tokyo Fire Department and Numazu City list it as a knot for joining two ropes,'
        + ' and warn that it may come undone when their thickness or material differs',
      'The sources treat it differently, so do not judge by one source alone',
      'Crossing the ends the wrong way the second time gives a granny knot',
      'After tying, compare the shape in the Compare tab'
    ]],
    reefCautionsNote: [['このページは、結びの形を学ぶためのものです。', '人の体や荷物を支える場面での安全は保証しません。'],
      ['This page is for learning knot shapes.', 'It does not guarantee safety when supporting people or loads.']],
    reefUses: [[
      '包み、巻いた物、束を縛る（ABoK）',
      '船で、帆を縮めたり、たたんだりするときに使う（ABoK）',
      '和服の帯締め（神奈川県のサイトにある資料）',
      'キャンプ・荷造り・緊急時の結びとして本に載っている（『写真と図で見るロープとひもの結び方大全』P34・P130・P226）'
    ], [
      'Tying up parcels, rolls, and bundles (ABoK)',
      'Reefing and furling sails at sea (ABoK)',
      'Tying the obijime cord of a kimono (a source on a Kanagawa Prefecture website)',
      'Listed as a knot for camping, packing, and emergencies in a Japanese book'
        + ' (Rope and Cord Knots in Photos and Diagrams, p.34, p.130, p.226)'
    ]],
    // The handcuff knot, tied on two posts.
    knotHandcuff: ['ハンドカフノット', 'Handcuff knot'],
    handcuffReady: ['準備（手順は全部で6つ）', 'Preparation (6\u00a0steps follow)'],
    handcuffStepNumber: ['手順{n}／6', 'Step {n} of 6'],
    handcuffGuideInitial: ['初めは、2本の棒に通した、締める前のハンドカフノット（手順5）を表示しています。',
      'The handcuff knot is shown first on its two posts, in its open form before tightening (step 5).'],
    handcuffGroupLeft: ['左の端から真ん中まで', 'From the left end to the middle'],
    handcuffGroupRight: ['真ん中から右の端まで', 'From the middle to the right end'],
    handcuffRead1: ['ロープを、左の端（画面の左下）から右の端まで、指でたどったつもりで読みます。',
      'Imagine following the rope from the left end, at the bottom left of the screen, to the right end.'],
    handcuffSubject1: ['左の端から来たロープ', 'the rope from the left end'],
    handcuffSubject2: ['左から来たロープ', 'the rope from the left'],
    handcuffSubject3: ['右の輪', 'the right loop'],
    handcuffSubject4: ['右の輪', 'the right loop'],
    handcuffSubject5: ['左の輪から引き出すロープ', 'the rope pulled out of the left loop'],
    handcuffSubject6: ['左の輪から引き出すロープ', 'the rope pulled out of the left loop'],
    handcuffSubject7: ['右の輪から引き出すロープ', 'the rope pulled out of the right loop'],
    handcuffSubject8: ['右の輪から引き出すロープ', 'the rope pulled out of the right loop'],
    handcuffObject1: ['右へ続くロープ', 'the rope leading right'],
    handcuffObject2: ['右の端へ下りるロープ', 'the rope going down to the right end'],
    handcuffObject3: ['左の輪', 'the left loop'],
    handcuffObject4: ['左の輪', 'the left loop'],
    handcuffObject5: ['右の輪のふち', 'the rim of the right loop'],
    handcuffObject6: ['右の輪のふち', 'the rim of the right loop'],
    handcuffObject7: ['左の輪のふち', 'the rim of the left loop'],
    handcuffObject8: ['左の輪のふち', 'the rim of the left loop'],
    labelLeftLoop: ['左の輪', 'Left loop'],
    labelRightLoop: ['右の輪', 'Right loop'],
    labelEndLeft: ['左の端', 'Left end'],
    labelEndRight: ['右の端', 'Right end'],
    labelTipLeft: ['左の端の先', 'Tip of the left end'],
    labelTipRight: ['右の端の先', 'Tip of the right end'],
    handcuffFeatures: [[
      'ロープの途中に同じ形の輪を2つ作って重ね、互いに通して引き出す結び',
      '英語名はhandcuff knotで、訳すと「手錠結び」',
      '名前は手錠だが、錠（締めた輪がゆるまないように止めておく仕組み）のない、輪が締まる結び',
      'もやい結びの輪は引いても大きさが変わらないが、この結びの2つの輪は、端を引くと締まる',
      '締める前は、すべりやすく、輪の大きさを変えやすい（英語版Wikipedia）',
      '錠の働き（locking action）はほとんどない（英語版Wikipedia、Animated Knots、Knots 3D）'
    ], [
      'Two identical loops are made in the middle of a rope, overlapped, and each pulled through the other',
      'Known in English as the handcuff knot',
      'Despite the name, it has no lock (nothing holds the tightened loops so they cannot loosen), and its loops tighten when the ends are pulled',
      'A bowline’s loop keeps its size when pulled, but the two loops of this knot tighten when the ends are pulled',
      'Before it is drawn up, it is slippery and easy to adjust (English Wikipedia)',
      'It has little or no locking action (English Wikipedia, Animated Knots, Knots 3D)'
    ]],
    handcuffFeaturesNote: [['結びの事典『The Ashley Book of Knots』（ABoK）が結びに付けた通し番号では#1140で、Animated Knotsは、この番号を#1134と書いています。'],
      ['The Ashley Book of Knots (ABoK) numbers its knots in one series; there it is #1140, and Animated Knots gives the number as #1134.']],
    handcuffCautions: [[
      '錠がないので、端をゆるめれば外れ、拘束の道具には適さない',
      'Knots 3Dは、けがのおそれがあるので、慎重に使うよう書いている',
      '人や動物には結ばない'
    ], [
      'It has no lock: loosen the ends and it comes off, so it is not suitable as a restraint',
      'Knots 3D says to use it with care because of the potential for injury',
      'Do not tie it on people or animals'
    ]],
    handcuffUses: [[
      '運びにくい物に、2つの輪の持ち手を付ける（Knots 3D）',
      'ハーブの束を逆さにつるして干す（Knots 3D）'
    ], [
      'A simple two-loop handle for carrying awkward objects (Knots 3D)',
      'Hanging bundles of herbs upside down to dry (Knots 3D)'
    ]],
    handcuffUsesNote: [['このツールでは、棒に結ぶ形だけを扱います。', '人や動物に結ぶ使い方は扱いません。'],
      ['This tool shows the knot tied on posts only.', 'It does not cover tying it on people or animals.']],
    disabledNumbers: ['締め終えた形では、番号を出しません。', 'Numbers are hidden in the tightened form.'],
    disabledFallbackNumbers: ['締める前の形を使う表示では、番号を出しません。', 'Numbers are hidden when the open form is used for this step.'],
    sequenceTightHint: ['締め終えた形では、交点を選べません。', 'Crossings cannot be selected in the tightened form.'],
    sequenceFallbackHint: ['この表示では、交点を選べません。', 'Crossings cannot be selected in this view.'],
    disabledSpreadFlat: ['正面と裏では重なりを離せません。', 'Overlaps cannot be separated in front or back views.'],
    disabledSpreadTight: ['締め終えた形では重なりを離せません。', 'Overlaps cannot be separated in the tightened form.'],
    disabledSpreadFinal: ['最後の手順では、重なりを離せません。', 'Overlaps cannot be separated in the final step.'],
    retryRotation: ['もう一度試す', 'Try again'],
    disabledTiltAbove: ['斜め上から見下ろす角度は、60度までです。', 'The view from above stops at 60 degrees.'],
    disabledTiltBelow: ['斜め下から見上げる角度は、60度までです。', 'The view from below stops at 60 degrees.'],
    disabledFirstStep: ['準備の状態なので、これより前の手順はありません。', 'This is the preparation; there is no earlier step.'],
    disabledLastStep: ['最後の手順です。', 'This is the final step.'],
    stepActionHint: ['ボタンで手順を進めたり、戻したりできます。', 'Use the buttons to move between steps.'],
    disabledUndo: ['まだ戻せる操作がありません。', 'There is no action to undo yet.'],
    disabledClear: ['線がないので、消すものはありません。', 'There is no line to clear.'],
    knotStandard: ['標準のもやい結び', 'Standard bowline'],
    shapeCowboy: ['カウボーイ・ボーライン', 'Cowboy bowline'],
    shapeReversed: ['小さなループを逆にひねった形', 'Small loop twisted the other way'],
    compareOther: ['別の形', 'Other form'],
    compareTitle: ['別の形：{name}', 'Other form: {name}'],
    compareChoice: ['比べる相手', 'Compare with'],
    compareNumbers: [[
      '別の形の図には、標準のもやい結びと同じ場所の交点に、同じ番号を付けています。',
      'そのため、番号の順は、その形を結ぶときに交点ができる順と同じとは限りません。',
      '結ぶときに交点ができる順は、図の下の「結ぶ順」の行で確かめてください。'
    ], [
      'The other form uses the standard bowline’s numbers for the crossings at the same places.',
      'So the numbers may not follow the order in which the crossings form when you tie that form.',
      'For that order, see the “Tying order” line under the diagram.'
    ]],
    compareAlias: [['カウボーイ・ボーラインは、オランダ・ボウライン（英語 Dutch bowline）とも呼ばれ、結びの事典『The Ashley Book of Knots』（ABoK）が結びに付けた通し番号では#1034½です。',
      '関忠志『ロープむすび』は、もやい結びによく似た結びとして、カウボーイが馬を横木につなぐときのCowboy’s Bowlineを挙げています（P28）。'],
      ['The cowboy bowline is also called the Dutch bowline; The Ashley Book of Knots (ABoK), which numbers its knots in one series, gives it #1034½.',
        'A Japanese book, Rope Knots by Tadashi Seki (1974), p.28, gives the cowboy’s bowline as a close look-alike of the bowline,'
          + ' used by cowboys to tie a horse to a rail.']],
    // What differs from the standard bowline, first under the buttons.
    compareCowboyDiff: [['違いは、余りが大きなループの外側に出ていることです。',
      'どの交点も上下は同じで、結ぶときに交点ができる順が違います。'],
    ['The difference is that the tail runs outside the main loop.',
      'Every crossing has the same over and under; what differs is the order in which the crossings form when you tie it.']],
    compareReversedDiff: [['違いは、小さなループのひねり方が逆で、交点1の上下が逆になっていることです。',
      '図の上でたどったかぎりでは、この形は、大きなループに力をかけると開くと考えられます。',
      '実物のひもでは確かめていません。'],
    ['The difference is that the small loop is twisted the other way, so crossing 1 has over and under reversed.',
      'As far as the diagrams show, the main loop of this form appears to open under load.',
      'This has not been checked with a real rope.']],
    compareOrder: ['結ぶ順：{order}', 'Tying order: {order}'],
    compareOrderSame: ['結ぶ順：番号どおり', 'Tying order: the same as the numbers'],
    first: ['最初へ', 'Start'],
    previous: ['前へ', 'Previous'],
    next: ['次へ', 'Next'],
    play: ['続けて再生', 'Play through'],
    stop: ['止める', 'Stop'],
    guideInitial: ['初めは、締める前のもやい結び（手順4）を表示しています。',
      'The bowline is shown first in its open form before tightening (step 4).'],
    guideStart: ['「最初へ」を押すと、結ぶ前の形から1手ずつ進められます。', 'Press “Start” to follow each step from the beginning.'],
    ready: ['準備（手順は全部で5つ）', 'Preparation (5\u00a0steps follow)'],
    stepNumber: ['手順{n}／5', 'Step {n} of 5'],
    stepDone: ['「最初へ」で、もう一度はじめから見られます。', 'Press “Start” to begin again.'],
    stepBodyLink: ['↓ この手順の説明を読む', '↓ Read about this step'],
    stepBodyBack: ['↑ 手順の番号へ戻る', '↑ Return to the step number'],
    motionNotice: ['端末の「動きを減らす」設定に合わせて、動きを付けずに1手ずつ切り替えています。',
      'Following your reduced-motion setting, each step changes without animation.'],
    sequenceTitle: ['ロープをたどった順の上下', 'Over and under along the rope'],
    sequenceHint: ['札を押すと、図のその交点が目立ちます。', 'Press a tile to highlight its crossing.'],
    sequenceEmpty: ['交点はまだありません。', 'There are no crossings yet.'],
    sequenceStarts: ['手順1から、ここに札が並びます。', 'Tiles appear here from step 1.'],
    standingGroup: ['固定端の側', 'Standing part'],
    workingGroup: ['動端の側', 'Working end'],
    mainLoopDivider: ['〈大きなループ〉', 'Main loop'],
    over: ['上', 'Over'],
    under: ['下', 'Under'],
    tileOver: ['交点{n}、上を通る', 'Crossing {n}, passes over'],
    tileUnder: ['交点{n}、下をくぐる', 'Crossing {n}, passes under'],
    crossingOver: ['交点{n}：{subject}が、{object}の上を通る', 'Crossing {n}: {subject} passes over {object}'],
    crossingUnder: ['交点{n}：{subject}が、{object}の下をくぐる', 'Crossing {n}: {subject} passes under {object}'],
    // Neighboring crossings with the same words share one line ("crossings 3 and 4").
    crossingsOver: ['交点{list}：{subject}が、{object}の上を通る', 'Crossings {list}: {subject} passes over {object}'],
    crossingsUnder: ['交点{list}：{subject}が、{object}の下をくぐる', 'Crossings {list}: {subject} passes under {object}'],
    crossingSubject1: ['大きなループへ続く側', 'the side leading to the main loop'],
    crossingSubject2: ['動端', 'working end'],
    crossingSubject3: ['動端', 'working end'],
    crossingSubject4: ['動端', 'working end'],
    crossingSubject5: ['動端', 'working end'],
    crossingSubject6: ['動端', 'working end'],
    crossingSubject7: ['動端', 'working end'],
    crossingObject1: ['引く側', 'the pulling side'],
    crossingObject2: ['ループのふち', 'loop rim'],
    crossingObject3: ['ループのふち', 'loop rim'],
    crossingObject4: ['固定端', 'standing part'],
    crossingObject5: ['固定端', 'standing part'],
    crossingObject6: ['ループのふち', 'loop rim'],
    crossingObject7: ['ループのふち', 'loop rim'],
    pickedNotice: ['図の交点{n}を強調しています。', 'Crossing {n} is highlighted in the diagram.'],
    sequenceRead1: ['画面の上側の端（固定端の先）から動端の先まで、ロープを指でたどったつもりで読みます。',
      'Imagine following the rope from the standing part at the top of the screen to the working end.'],
    sequenceRead2: ['交点に出会うたびに、上を通るか下をくぐるかを、出会った順に並べています。',
      'The tiles list each over or under passage in the order you meet it.'],
    sequenceRead3: ['1つの交点は2回通るので、同じ番号の札が2枚あります。', 'You meet each crossing twice, so each number appears on two tiles.'],
    tileLegend: ['「上」の札は地に薄い色を付け、「下」の札は無地にしています。', '“Over” tiles have a tinted background, and “Under” tiles are plain.'],
    sequenceRead4: ['〈大きなループ〉は、交点のない大きなループを回っている所です。',
      '“Main loop” marks the stretch around the loop, where there are no crossings.'],
    safety1: ['このページは、結びの形を学ぶためのものです。', 'This page is for learning knot shapes.'],
    safety2: ['人の体や荷物を支える場面での安全は保証しません。', 'It does not guarantee safety when supporting people or loads.'],
    safety3: ['実際に使うときは、講習を受け、慣れた人に結びを見てもらってください。',
      'Before practical use, take training and have an experienced person check your knot.'],
    rotateTitle: ['回して見る', 'Rotate the view'],
    stageLabel: ['{step}。{view}。{draw}。結びの図。矢印キーで回せます。Homeで正面、Endで裏。',
      '{step}. {view}. {draw}. Knot diagram. Use arrow keys to rotate, Home for front, End for back.'],
    stageStaticLabel: ['{step}・{view}・{draw}の結びの図（Homeで正面、Endで裏）。',
      '{step}, {view}, {draw}; knot diagram (Home for front, End for back).'],
    hintMouse: ['押したまま動かすと回せます', 'Drag to rotate'],
    hintTouch: ['横になぞると回せます', 'Swipe sideways to rotate'],
    viewTitle: ['見る側', 'View'],
    viewNow: ['いま：{view}', 'Now: {view}'],
    viewFront: ['正面', 'Front'],
    viewBack: ['裏', 'Back'],
    viewRight: ['右', 'Right'],
    viewLeft: ['左', 'Left'],
    viewAbove: ['上', 'Above'],
    viewBelow: ['下', 'Below'],
    viewAngled: ['斜め', 'At an angle'],
    viewFrontHint: ['同じ側から', 'Same side'],
    viewBackHint: ['向かい合って', 'Facing you'],
    viewRightHint: ['横から', 'From the side'],
    viewAboveHint: ['斜め上から', 'At a slant'],
    viewFrontLabel: ['正面に戻す', 'Front view'],
    viewBackLabel: ['裏から見る', 'View from the back'],
    viewRightLabel: ['右から見る', 'View from the right'],
    viewAboveLabel: ['上から見る', 'View from above'],
    turnTitle: ['少しずつ回す', 'Turn step by step'],
    turnLeft: ['左へ回す', 'Turn left'],
    turnRight: ['右へ回す', 'Turn right'],
    tiltUp: ['上へ傾ける', 'Tilt up'],
    tiltDown: ['下へ傾ける', 'Tilt down'],
    turnLeftLabel: ['図を左へ回す', 'Turn the diagram left'],
    turnRightLabel: ['図を右へ回す', 'Turn the diagram right'],
    tiltUpLabel: ['図を上へ傾ける', 'Tilt the diagram up'],
    tiltDownLabel: ['図を下へ傾ける', 'Tilt the diagram down'],
    spread: ['重なりを離す', 'Separate overlaps'],
    unspread: ['元に戻す', 'Undo'],
    displayTitle: ['図の表示', 'Display'],
    drawTitle: ['描き方', 'Style'],
    drawIllust: ['イラスト風', 'Illustration'],
    drawReal: ['実写風', 'Realistic'],
    drawLabel: ['実写風で描く', 'Realistic style'],
    postLabel: ['棒の表示', 'Show post'],
    numbersLabel: ['交点の番号', 'Crossing numbers'],
    sideView: ['この交点を横から見る', 'Side view of this crossing'],
    clearHighlight: ['強調をやめる', 'Clear highlight'],
    pickTitle: ['交点を選ぶ', 'Pick a crossing'],
    pickLabel: ['交点{n}', 'Crossing {n}'],
    partStanding: ['固定端', 'Standing part'],
    partWorking: ['動端', 'Working end'],
    partTail: ['余り', 'Tail'],
    partSmallLoop: ['小さなループ', 'Small loop'],
    partMainLoop: ['大きなループ', 'Main loop'],
    partPulling: ['引く側', 'Pulling side'],
    partToLoop: ['大きなループへ続く側', 'Side leading to the main loop'],
    labelInside: ['内側', 'Inside'],
    labelOutside: ['外側', 'Outside'],
    labelPost: ['棒', 'Post'],
    labelTip: ['動端の先', 'Working end tip'],
    // Used on a turned figure only when the full label has no clear place.
    labelTipShort: ['動端', 'Working end'],
    labelFrontViewer: ['正面から見る人は、こちら側', 'A viewer at the front is on this side'],
    labelHold: ['持つ', 'Hold'],
    labelPull: ['引く', 'Pull'],
    labelTwist: ['ひねる', 'Twist'],
    labelFutureLoop: ['あとで大きなループになる所', 'This becomes the main loop'],
    differsLabel: ['上下が違う', 'Over and under differ'],
    tailDiffersLabel: ['余りの位置が違う', 'Tail position differs'],
    roleTail: ['余り', 'Tail'],
    roleMainLoop: ['大きなループにつながる', 'Leads to the main loop'],
    fallbackNote: ['図は、締める前のゆるい形のままです。', 'The diagram stays in the loose form before tightening.'],
    freehandLabel: ['線を描く枠。交点は下の一覧から入れ替えられます。',
      'Drawing area. Crossings can also be swapped from the list below.'],
    freehandEmpty1: ['ここを指やマウスでなぞって、1本の線を描いてください。', 'Draw one line here with your finger or mouse.'],
    freehandEmpty2: ['線が途中で自分自身と交わるように描きます。', 'Make the line cross itself along the way.'],
    freehandUndo: ['1つ戻す', 'Undo'],
    freehandUndoLabel: ['最後に描いた線、最後の入れ替え、または全消しを、1回ぶん取り消す',
      'Undo the last stroke, crossing swap, or clear action'],
    freehandClear: ['全部消す', 'Clear all'],
    freehandStart: ['始め', 'Start'],
    freehandEnd: ['終わり', 'End'],
    freehandLegend: ['□ 始め　● 終わり（ここから続きを描けます）', 'Square: start; dot: end (continue drawing here).'],
    freehandNumbers1: ['交点の番号は、線を始めからたどって、初めて出会う順に付けています。',
      'Crossings are numbered in the order first met from the start of the line.'],
    freehandNumbers2: ['黒い番号は、最後に押した交点です。', 'The filled number marks the last crossing you selected.'],
    freehandDirection: ['小さな山形は、始めから終わりへ進む先を示します。', 'Small chevrons point from start toward end.'],
    freehandCrossings: ['交点の一覧', 'Crossings'],
    freehandNoCrossings: ['交点はありません。', 'There are no crossings.'],
    freehandEarlier: ['交点{n}：はじめに描いた線が上', 'Crossing {n}: the earlier line is over'],
    freehandLater: ['交点{n}：あとから描いた線が上', 'Crossing {n}: the later line is over'],
    freehandSwap: ['上下を入れ替える', 'Swap over and under'],
    freehandContinue: ['線の続きは、「終わり」の印から描いてください。', 'Continue the line from the “End” marker.'],
    freehandNew: ['新しく描くときは「全部消す」を押してください。', 'Press “Clear all” to draw a new line.'],
    freehandLimit: ['線が長くなったので、ここで止めました。', 'The line reached the length limit and stopped here.'],
    freehandLimitHelp: ['「1つ戻す」か「全部消す」で描き直せます。', 'Use “Undo” or “Clear all” to draw again.'],
    freehandTooMany: ['交点が60個を超えるので、いま描いた分は取り消しました。',
      'This stroke would exceed 60\u00a0crossings, so it was canceled.'],
    freehandQuestion: ['描いた線の両端を引いたとき、結び目が残るかを調べます。',
      'Find out whether a knot remains when both ends of the line are pulled.'],
    freehandExamples: ['例', 'Examples'],
    exampleOverhand: ['止め結び', 'Overhand knot'],
    exampleFigureEight: ['8の字結び', 'Figure-eight knot'],
    exampleTangle: ['ほどける絡まり', 'Tangle that comes undone'],
    exampleTangleNote: ['結び目に見えますが、両端を引くとほどける形です。',
      'It looks like a knot, but it comes undone when both ends are pulled.'],
    checkTitle: ['判定', 'Check'],
    verdictUntied: ['ほどけます', 'It comes undone'],
    verdictKnot: ['両端を引いても結び目が残ります', 'A knot remains even when both ends are pulled'],
    verdictUnknown: ['このツールでは判定できません', 'This tool cannot decide'],
    verdictDrawing: ['描き終えると判定します', 'The check runs when you finish drawing'],
    reasonTitle: ['理由', 'Reason'],
    reason0a: ['線を描くと、ここに判定が出ます。', 'Draw a line and the check appears here.'],
    reason0b: ['線がどこでも交わっていないので、引けばまっすぐになります。',
      'The line does not cross itself anywhere, so pulling straightens it.'],
    reason1a: ['線が3本重なっている所や、線どうしが触れているだけの所があり、交点を数えられません。',
      'Somewhere three lines overlap, or two lines only touch, so the crossings cannot be counted.'],
    reason1Why: ['交点ごとに、どちらの線が上かを決められないと、計算の材料がそろいません。',
      'Unless each crossing has one line clearly over the other, the check has nothing to work from.'],
    reason1b: ['図で丸が付いた所を、線どうしを離して描き直してください。',
      'Redraw the circled places with the lines kept apart.'],
    reason2Later: ['どの交点でも、あとから描いた線が上を通っています。', 'At every crossing, the later line passes over.'],
    reason2LaterOut: ['線を上へ上へと重ねただけの形なので、引けばほどけます。',
      'The line is only laid on top of itself again and again, so pulling undoes it.'],
    reason2LaterIn1: ['線を上へ上へと重ねただけの形です。', 'The line is only laid on top of itself again and again.'],
    reason2LaterIn2: ['端が線で囲まれた所の中にありますが、端を持ち上げて引けばほどけます。',
      'An end lies inside a region closed in by the line, but lifting that end and pulling undoes it.'],
    reason2Earlier: ['どの交点でも、はじめに描いた線が上を通っています。', 'At every crossing, the earlier line passes over.'],
    reason2EarlierOut: ['線を下へ下へともぐらせただけの形なので、引けばほどけます。',
      'The line only dives under itself again and again, so pulling undoes it.'],
    reason3End1: ['「終わり」の端が、線で囲まれた所の中にあります。', 'The “End” of the line lies inside a region closed in by the line.'],
    reason3Mark: ['図で破線の丸を付けた端です。', 'It is the end circled with a dashed line in the drawing.'],
    reason3Why: ['端を外へ引き出す道で、線の上を通すか下を通すかによって結果が変わるため、このままでは判定できません。',
      'The result depends on whether the end passes over or under the line on its way out, so it cannot be decided as it is.'],
    reason3End3: ['端を、線で囲まれていない外側まで描き足してください。',
      'Extend the end until it is outside every closed-in region.'],
    reason3Start1: ['「始め」の端が、線で囲まれた所の中にあります。', 'The “Start” of the line lies inside a region closed in by the line.'],
    reason3Start2: ['この端は描き足せないので、「全部消す」で描き直してください。',
      'This end cannot be extended, so press “Clear all” and draw again.'],
    reason4: ['「ねじれを戻す」と「重なった2本を引き離す」の2つの動かし方だけで、交点がすべてなくなりました。',
      'Only two moves, “undo a twist” and “pull apart two overlapping strands”, removed every crossing.'],
    reason5a: ['交点の上下から計算した数（行列式）が{det}でした。', 'The number worked out from the over and under at the crossings (the determinant) was {det}.'],
    reason5b: ['この数が1でない形は、どう動かしても、両端を持ったままではほどけません。',
      'A shape for which this number is not 1 cannot be undone, however it is moved, while both ends are held.'],
    reason6a: ['交点を{n}個まで減らせて、行列式が1でした。', 'The crossings came down to {n}, and the determinant was 1.'],
    reason6Kept: ['交点は{n}個のままで、行列式が1でした。', 'The crossings stayed at {n}, and the determinant was 1.'],
    reason6b: ['交点が9個以下の結び目に、行列式が1のものはありません。', 'No knot with nine or fewer crossings has determinant 1.'],
    reason6c: ['そのため、この形はほどけます。', 'So this shape comes undone.'],
    reason7a: ['交点が{n}個残り、行列式が1でした。', '{n} crossings remained, and the determinant was 1.'],
    reason7b: ['ほどける形かもしれませんが、このツールの方法では見分けられない結び目かもしれません。',
      'It may come undone, or it may be a knot that this tool’s method cannot tell apart.'],
    reason7Why1: ['行列式が1になるのは、ほどける形だけではありません。', 'Determinant 1 does not belong only to shapes that come undone.'],
    reason7Why2: ['交点の多い結び目にも、行列式が1のものがあります。', 'Some knots with many crossings also have determinant 1.'],
    reasonTrefoil: ['この形は、三葉結び目（止め結びの形）です。', 'This shape is the trefoil knot (the shape of an overhand knot).'],
    reasonFigureEight: ['この形は、8の字結び目です。', 'This shape is the figure-eight knot.'],
    detailsTitle: ['くわしく', 'Details'],
    detailsLead1: ['行列式は、交点の上下から計算する数で、止め結びの形では3、ほどける形では1になります。',
      'The determinant is a number worked out from the over and under at the crossings: 3 for the shape of an overhand knot, and 1 for a shape that comes undone.'],
    detailsLead2: ['求め方は、「座学」タブのカード12に、小さな例で書いています。', 'Card 12 in the Reference tab shows how it is worked out, with a small example.'],
    // The items of the details list: "name: value", without a full stop.
    detailsSteps: ['消した交点の順：{list}', 'Crossings removed, in order: {list}'],
    detailsMoveTwist: ['交点{a}', 'crossing {a}'],
    detailsMovePull: ['交点{a}と{b}', 'crossings {a} and {b}'],
    detailsNone: ['消した交点の順：なし', 'Crossings removed, in order: none'],
    detailsStepsMeaning: ['「ねじれを戻す」と「重なった2本を引き離す」の2つの動かし方で消せた交点を、消した順に並べたもの',
      'The crossings removed by the two moves, “undo a twist” and “pull apart two overlapping strands”, in the order they were removed'],
    detailsRemaining: ['残った交点の数：{n}個', 'Crossings left: {n}'],
    detailsDeterminant: ['行列式：{det}', 'Determinant: {det}'],
    detailsTricolorYes: ['三色彩色：できる', 'Three-coloring: possible'],
    detailsTricolorNo: ['三色彩色：できない', 'Three-coloring: not possible'],
    detailsTricolorRule: ['行列式が3の倍数のときだけできる', 'Possible only when the determinant is a multiple of\u00a03'],
    detailsTricolorMeaning: ['三色彩色は、交点で区切った線の各部分を、3色のうち少なくとも2色を使い、'
      + 'どの交点でも、集まる3つの部分が全部同じ色か全部違う色になるように塗ること',
      'Three-coloring means painting each piece of the line between crossings with three colors, using at least two of them,'
        + ' so that at every crossing the three pieces that meet are all the same color or all different'],
    detailsNameTrefoil: ['名前：三葉結び目（止め結びの形）', 'Name: the trefoil knot (the shape of an overhand knot)'],
    detailsNameFigureEight: ['名前：8の字結び目', 'Name: the figure-eight knot'],
    detailsEnclosed: ['端が線で囲まれた所の中にあるあいだは、行列式・三色彩色・名前を出しません。',
      'While an end lies inside a closed-in region, the determinant, three-coloring, and name are not shown.'],
    detailsNoCrossing: ['交点がないので、計算はしていません。', 'There are no crossings, so nothing was worked out.'],
    detailsTrouble: ['交点を数えられないので、計算はしていません。', 'The crossings cannot be counted, so nothing was worked out.'],
    paintLead: ['この形は、決まりに従って3色で塗り分けられます。', 'This shape can be colored in three colors by the rule.'],
    paintToggle: ['三色で塗る', 'Paint in three colors'],
    paintSwatch: ['色{n}', 'Color {n}'],
    paintNote: ['どの交点でも、集まる3つの区間が、3つとも同じ色か、3つとも違う色になっています。',
      'At every crossing, the three sections that meet are either all the same color or all different.'],
    stepsTitle: ['1手ずつ見る', 'Step by step'],
    stepsLead: ['線の形はそのままで、各手で消える交点を順に示します。',
      'The line keeps its shape; each move shows which crossings it removes.'],
    stepsPrevious: ['前へ', 'Previous'],
    stepsNext: ['次へ', 'Next'],
    stepsCount: ['いま{n}／全{m}手', 'Move {n} of {m}'],
    stepTwist: ['手{n}：交点{a}のねじれを戻します。', 'Move {n}: undo the twist at crossing {a}.'],
    stepPull: ['手{n}：交点{a}と{b}で重なった2本を引き離します。',
      'Move {n}: pull apart the two strands that overlap at crossings {a} and {b}.'],
    freehandCaveat1: ['この判定は、線の両端を遠くへ引っぱり、端が結び目の中を通り抜けないとした場合の話です。',
      'This check assumes that both ends of the line are pulled far away and never pass back through the knot.'],
    freehandCaveat2: ['実物のロープのすべりにくさ（摩擦）や、短く残った端が抜けるかどうかは見ていません。',
      'It does not consider how a real rope grips (friction) or whether a short tail pulls out.'],
    freehandCaveat3: ['「結び目が残る」は、その結びが実物で役に立つ、という意味ではありません。',
      '“A knot remains” does not mean that the knot is useful with real rope.'],
    freehandCaveat4: ['「ほどけます」も、実物では摩擦で引っかかることがあります。',
      'Even when it “comes undone”, a real rope can catch by friction.'],
    referenceIntro1: ['結びの用語、もやい結びの長所と弱点、結び目理論とフリーハンドの判定、備えと封印、ひもの結び目で数を記録した話を、7つのジャンルに分けました。',
      'Knot terms, bowline properties, knot theory and the Freehand check, preparedness and seals,'
        + ' and records kept in knotted cords are grouped into seven sections.'],
    referenceIntro2: ['ジャンルの見出しを押すと、開閉できます。', 'Press a section heading to open or close it.'],
    referenceIntro3: ['カードも、見出しを押すと1枚ずつ開閉できます。', 'Press a card heading to open or close that card.'],
    refOpenAll: ['すべて開く', 'Open all'],
    refCloseAll: ['すべて閉じる', 'Close all'],
    // A no-break space keeps the count and its unit on one line.
    genreCount: ['{name}（{n}枚）', '{name} ({n} cards)'],
    genreCountOne: ['{name}（{n}枚）', '{name} ({n} card)'],
    sourcesTitle: ['出典', 'Sources'],
    termUsed: ['このツールの呼び名', 'Term used in this tool'],
    compareOpen: ['「見比べる」タブで並べる', 'Compare side by side'],
    compareOpenAria: ['「見比べる」タブで{name}と並べる', 'Open the Compare tab with {name}'],
    accordionOpen: ['開く', 'Open'],
    accordionClose: ['閉じる', 'Close'],
    knotAboutLine: ['特徴・注意点・活用場面', 'Traits, cautions, and where it is used']
  };

  const sentencePairs = {
    statusFrontMouse: [[
      '図を押したまま動かすと、結びを回して見られます。'
    ], ['Drag the diagram to rotate the knot.']],
    statusFrontTouch: [['図を横になぞると、結びを回して見られます。'], ['Swipe sideways on the diagram to rotate the knot.']],
    statusAngled: [['斜めから見た図です。'], ['This is the knot seen at an angle.']],
    statusNumbers: [['番号は、回しても同じ交点を指します。'], ['Each number stays with the same crossing as you rotate.']],
    statusCompare: [['上下が違う交点の印は、正面の図に出ます。'], ['Marks for crossings that differ appear in the front view.']],
    statusRight: [['右から見た図です。', '画面の左側が、正面で見ている人に近い側です。'],
      ['This is the view from the right.', 'The left of the screen is the side nearer to a viewer at the front.']],
    statusLeft: [['左から見た図です。', '画面の右側が、正面で見ている人に近い側です。'],
      ['This is the view from the left.', 'The right of the screen is the side nearer to a viewer at the front.']],
    statusAbove: [['斜め上から見下ろした図です。', '画面の下側が、正面で見ている人に近い側です。'],
      ['This is the view from above, at a slant.', 'The bottom of the screen is the side nearer to a viewer at the front.']],
    statusBelow: [['斜め下から見上げた図です。', '画面の上側が、正面で見ている人に近い側です。'],
      ['This is the view from below, at a slant.', 'The top of the screen is the side nearer to a viewer at the front.']],
    statusBack: [['裏から見た図です。', '左右も、交点の上下も、正面と逆に見えます。'],
      ['This is the view from the back.', 'Left and right, and over and under, look reversed.']],
    statusFrontWords: [['札と手順の文は、正面での上下です。'], ['The tiles and step text describe the front view.']],
    statusTight: [['締め終えた形です。', 'ロープが重なるので、交点を1つずつは読めません。',
      '「前へ」で開いた形に戻ると、交点を1つずつ確かめられます。', '形を見るための図です。', '実物の締まり具合や強さは表しません。'],
    ['This is the tightened knot.', 'The ropes overlap, so the crossings cannot be read one by one.',
      'Press “Previous” to return to the open form and check each crossing.',
      'This diagram shows the form only.', 'It does not show how tight or strong a real knot is.']],
    statusSpread: [['重なりの間隔を広げた、説明のための形です。', '実物の結びは、ロープどうしが触れています。'],
      ['The overlaps are spread apart for explanation.', 'In a real knot, the ropes touch each other.']],
    statusSide: [['真横からは、ロープが重なって見えます。', '「重なりを離す」を押すと、どちらが上を通るかを横から確かめられます。'],
      ['From the side, the ropes look stacked.', 'Press “Separate overlaps” to see which rope passes over.']],
    statusPicked: [['交点{n}の2本を濃くしています。', '札の「上」「下」は、正面から見たときの上下です。'],
      ['The two ropes at crossing {n} are shown darker.', '“Over” and “Under” on the tiles describe the front view.']],
    statusCircled: [['交点{n}に丸を付けています。'], ['Crossing {n} is circled.']],
    statusIllust: [['切れ目のあるロープが、下をくぐっています。'], ['The rope with a gap passes under.']],
    statusReal: [['ロープを、丸みのある形で描いています。', '見ている人に近いロープが、遠いロープを隠します。'],
      ['The ropes are drawn as rounded cords.', 'The rope nearer to you hides the one farther away.']],
    statusPost: [['大きなループを棒にかけた例です。', '棒は、ループをかける物の一例です。'],
      ['The main loop is placed over a post.', 'The post is one example of something to put the loop on.']],
    statusHiddenSteps: [['図の番号を消しました。', '札を押すと、その交点に印が付きます。'],
      ['The numbers on the diagram are hidden.', 'Press a tile to mark that crossing.']],
    statusHiddenCompare: [['図の番号を消しました。', '「交点を選ぶ」の番号を押すと、その交点に印が付きます。'],
      ['The numbers on the diagram are hidden.', 'Press a number under “Pick a crossing” to mark that crossing.']],
    statusUnavailable: [['この端末では、図を回して表示できません。', '正面と裏のイラスト風の図で確かめられます。'],
      ['This device cannot rotate the diagram.', 'You can use the front and back illustrations.']],
    step0Body: [[
      'ロープを、図のように画面の下側へふくらませて置きます。',
      '画面の上側へ長く伸びている側が「固定端」です。', '結ぶあいだは動かさず、最後にここを引きます。',
      'もう一方の先が「動端」で、これを動かして結びます。', '図では、動端にしま模様を付けています。',
      '画面の下側のふくらみは、結び終わると「大きなループ」になります。'
    ], [
      'Lay out the rope with a curve toward the bottom of the screen, as shown.',
      'The long section extending toward the top is the standing part.',
      'Keep it still while tying, and pull it at the end.', 'The other tip is the working end, which you move to tie the knot.',
      'The working end has stripes in the diagram.', 'The curve at the bottom becomes the main loop.'
    ]],
    step1Body: [[
      '固定端の途中をひねって、小さなループを作ります。', 'ひねると、ロープが自分自身と1か所で交わります（交点1）。',
      '固定端のうち、最後に引くほうを「引く側」、画面の下側のふくらみへ続くほうを「大きなループへ続く側」と呼びます。',
      'ここでは、大きなループへ続く側が、引く側の上を通るようにします。', '逆に重ねると、別の形になります。'
    ], [
      'Twist a section of the standing part to make a small loop.', 'The rope meets itself at crossing 1.',
      'The long section you will pull is the pulling side; the other section leads to the main loop.',
      'The side leading to the main loop passes over the pulling side.', 'Reversing this crossing makes a different form.'
    ]],
    step2Body: [[
      '動端を、小さなループの中へ、裏（見ている人から遠い側）から表へ通します。',
      'ループに入るときは、ループのふちの下をくぐります（交点2）。',
      'ループから出るときは、ループのふちの上を通ります（交点3）。'
    ], [
      'Bring the working end through the small loop, from the side farther from you to the nearer side.',
      'It passes under the rim as it enters the loop (crossing 2).',
      'It passes over the rim as it leaves the loop (crossing 3).'
    ]],
    step3Body: [['小さなループから出た動端を、画面の左側へ出します。', 'このとき、動端は固定端の下をくぐります（交点4）。'],
      ['Move the working end out of the small loop toward the left of the screen.',
        'The working end passes under the standing part (crossing 4).']],
    step4Body: [[
      '動端を折り返して、固定端の上を通します（交点5）。', 'そのまま、さっきと同じ小さなループに、表から裏へ通して戻します。',
      'ループに入るときはループのふちの上を通ります（交点6）。', 'ループから出るときはループのふちの下をくぐります（交点7）。',
      'ループから出た先を「余り」と呼びます。', '余りは、大きなループの内側に来ます。'
    ], [
      'Turn the working end back so it passes over the standing part (crossing 5).',
      'Return through the same small loop, from the nearer side to the farther side.',
      'It passes over the rim as it enters (crossing 6).', 'It passes under the rim as it leaves (crossing 7).',
      'The end left beyond the knot is the tail.', 'The tail lies inside the main loop.'
    ]],
    step5Body: [[
      '片手で固定端を持ちます。', 'もう片方の手で、余りと、その隣のしま模様のロープを、いっしょに持ちます。',
      'しま模様のロープは、大きなループの画面の右側につながっています。',
      '両手を、互いに遠ざける方へ引いて、結び目を締めます。', '締めても、交点の重なり方は変わりません。'
    ], [
      'Hold the standing part with one hand.', 'With the other hand, hold the tail together with the striped rope beside it.',
      'That striped rope leads to the right side of the main loop on the screen.',
      'Pull your hands apart to tighten the knot.', 'The crossing order stays the same as the knot tightens.'
    ]],
    statusParcel: [['ひもで縛る包みの例です。', '包みは、本結びで縛る物の一例です。'],
      ['The cord is tied round a parcel.', 'The parcel is one example of something to bind with a square knot.']],
    reefCompareNumbers: [['別の形の図には、本結びと同じ場所の交点に、同じ番号を付けています。'],
      ['The other form uses the square knot’s numbers for the crossings at the same places.']],
    reefLookGranny: [[
      '1回目の片結び（交点1〜3）は、本結びと同じです。',
      '2回目の片結びの3つの交点（交点4〜6）は、上下がすべて逆になっています。',
      '2つの端が真ん中で重なる所（交点1と交点4）では、1回目は端A、2回目は端Bが上を通っています。',
      '2回目の重ね方を取り違えると、この形になります。',
      '英語版Wikipediaによると、強い力がかかるとすべることがあり、締まると固くなってほどきにくい、とされます。',
      '結びの事典『The Ashley Book of Knots』（ABoK）も、#1405（p.258）で、2本のロープをつなぐのに使った縦結びはすべる、と書いています。'
    ], [
      'The first half knot (crossings 1–3) is the same as in the square knot.',
      'In the second half knot, all three\u00a0crossings (crossings 4–6) are reversed.',
      'Where the two ends cross in the middle (crossings 1 and 4), end A passes over the first time and end B the second time.',
      'Crossing the ends the wrong way the second time gives this form.',
      'According to the English Wikipedia, it can slip under a heavy load, and once tight it can jam and be harder to untie.',
      'The Ashley Book of Knots (ABoK) also says, under #1405 (p.258), that a granny knot used to join two ropes will slip.'
    ]],
    reefLookThief: [[
      '6つの交点の上下は、この図では本結びとすべて同じです。',
      '違うのは、端Aの余りと元が入れ替わっている所です。',
      '本結びでは、端Aの元は画面の下側へ伸び、余りは画面の右上に出ます。',
      'この図では、端Aの元が画面の右上へ出て、余りが画面の右下に出ています。',
      'そのため、2つの余りが結び目の対角に出ます。',
      '交点ごとの上下だけでは、本結びと見分けられません。',
      '端Aを元からたどると、交点を通る順が本結びと逆になります。',
      '英語版Wikipediaによると、本結びよりさらにほどけやすい、とされます。'
    ], [
      'In this diagram, all six\u00a0crossings have the same over and under as in the square knot.',
      'The difference is that the tail and the standing part of end A have changed places.',
      'In the square knot, the standing part of end A runs down the screen, and its tail comes out at the top right.',
      'In this diagram, the standing part of end A leaves the top right of the screen, and its tail comes out at the bottom right.',
      'So the two tails come out at opposite corners of the knot.',
      'The over and under at each crossing cannot tell it from the square knot.',
      'Following end A from its standing part, you meet the crossings in the reverse order of the square knot.',
      'According to the English Wikipedia, it comes undone even more easily than the square knot.'
    ]],
    reefThiefLegend: [[
      '結びの事典『The Ashley Book of Knots』（ABoK）は、#1207（p.221）で、泥棒結びは本結びとよく似ていて、違いは1つだがほとんど目立たない、と書いています。',
      '同じ所に、船乗りが衣類の袋やパンの袋をこの結びで縛り、袋を開けた泥棒は必ず本結びで結び直すので見破られる、という言い伝えが載っています。',
      '著者のAshleyは、これを言い伝えとして書き、実際に使われている場でこの結びに気づいたことはない、と書いています。',
      '見る所が交点の上下だけでは、本結びで結び直されても見逃します。'
    ], [
      'The Ashley Book of Knots (ABoK) says, under #1207 (p.221), that the thief knot looks very like the square knot, with one real but scarcely evident difference.',
      'The same entry tells a legend: sailors tied clothes bags and bread bags with this knot, and thieves always retied them with square knots, and so were found out.',
      'The author, Ashley, gives it as a legend, and says he has never recognized the knot in practical use.',
      'If a check looks only at the over and under at each crossing, a bag retied with a square knot goes unnoticed.'
    ]],
    reefStep0Body: [[
      '包みにひもを回し、両端を図のように左右から向かい合わせて置きます。',
      '右から来ている端を「端A」、左から来ている端を「端B」と呼びます。',
      '図では、端Aの先にしま模様、端Bの先に点の模様を付けています。',
      '無地の所は、それぞれの端の「元」です。',
      '元は画面の下側へ伸び、画面の外で包みを回ってつながっています。',
      '本結びでは、2つの端を両方とも動かして結びます。'
    ], [
      'Pass the cord round a parcel and lay the two ends facing each other from left and right, as shown.',
      'Call the end coming from the right “end A” and the end from the left “end B”.',
      'In the diagram, the tip of end A has stripes and the tip of end B has dots.',
      'The plain sections are the standing parts of the two ends.',
      'They run down off the screen and join round the parcel.',
      'In a square knot, you move both ends to tie it.'
    ]],
    reefStep1Body: [[
      '端Aが端Bの上を通るように、2つの端を重ねます（交点1）。',
      '端Aを端Bに巻き付けて、画面の左側へ上げます。',
      'このとき、端Aは端Bの元の下をくぐります（交点2）。',
      '端Bは画面の右側へ回って上がり、端Aの元の上を通ります（交点3）。',
      'これで1回目の片結び（2つの端を1回からめた形）ができ、2つの端の左右が入れ替わりました。'
    ], [
      'Cross the two ends so that end A passes over end B (crossing 1).',
      'Wrap end A round end B and bring it up on the left of the screen.',
      'End A passes under the standing part of end B (crossing 2).',
      'End B comes round to the right of the screen and up, and passes over the standing part of end A (crossing 3).',
      'This makes the first half knot (the two ends twisted round each other once), and the ends have changed sides.'
    ]],
    reefStep2Body: [[
      'いま、画面の左側にあるのが端A、右側にあるのが端Bです。',
      'もう一度、端Aが端Bの上を通るように重ねます（交点4）。',
      '1回目と同じ端を上にするのが、本結びの決まりです。',
      '端Aを画面の右側へ出します。',
      'このとき、端Aは端Bの下をくぐります（交点5）。',
      '端Bを画面の左側へ出します。',
      'このとき、端Bは端Aの上を通ります（交点6）。',
      '結び目から出た2つの先を「余り」と呼びます。',
      '2つの余りは、どちらも画面の上側に出ます。'
    ], [
      'Now end A is on the left of the screen and end B on the right.',
      'Cross them again so that end A passes over end B (crossing 4).',
      'Putting the same end on top both times is the rule of the square knot.',
      'Bring end A out to the right of the screen.',
      'End A passes under end B (crossing 5).',
      'Bring end B out to the left of the screen.',
      'End B passes over end A (crossing 6).',
      'The two ends left beyond the knot are the tails.',
      'Both tails come out toward the top of the screen.'
    ]],
    reefStep3Body: [[
      '画面の右側にある端Aの余りと元を片手で、左側にある端Bの余りと元をもう片方の手で持ちます。',
      '両手を左右へゆっくり引いて、結び目を締めます。',
      '締めても、交点の重なり方は変わりません。'
    ], [
      'Hold the tail and standing part of end A, on the right of the screen, in one hand, and those of end B, on the left, in the other.',
      'Pull your hands slowly apart to tighten the knot.',
      'The crossing order stays the same as the knot tightens.'
    ]],
    handcuffCaution: [['この結びには錠がありません。', '端をゆるめれば外れます。', '拘束の道具には適しません。', '人や動物には結ばないでください。'],
      ['This knot has no lock.', 'Loosen the ends and it comes off.', 'It is not suitable as a restraint.', 'Do not tie it on people or animals.']],
    handcuffCautionNote: ['錠は、締めた輪がゆるまないように止めておく仕組みのことです。',
      'A lock is something that holds the tightened loops so they cannot loosen.'],
    compareNone: [['ハンドカフノットには、見比べる形がありません。', 'タブの下の「結び」で、もやい結びか本結びを選ぶと、よく似た別の形と見比べられます。'],
      ['The handcuff knot has no forms to compare here.',
        'Choose the bowline or the square knot under “Knot” below the tabs to compare it with look-alike forms.']],
    statusPosts: [['左右に並べた2本の棒です。', '棒は、輪を通す物の一例で、手順5から表示します。'],
      ['These are the two posts, side by side.', 'The posts are one example of something to put the loops on; they appear from step\u00a05.']],
    handcuffStep0Body: [[
      'ロープの途中を使って結びます。',
      'ロープを、図のように2つの山の形に置きます。',
      'ロープの両端は、画面の下側へ垂らしておきます。',
      '図では、左の端の先にしま模様、右の端の先に点の模様を付けています。',
      '左右に並べた2本の棒は、手順5で使います。',
      'この結びは、人や動物には結びません。'
    ], [
      'Use the middle of the rope.',
      'Lay the rope in two peaks, as shown.',
      'Let both ends hang toward the bottom of the screen.',
      'In the diagram, the tip of the left end has stripes and the tip of the right end has dots.',
      'The two posts, side by side, are used in step\u00a05.',
      'Do not tie this knot on people or animals.'
    ]],
    handcuffStep1Body: [[
      'ロープの左寄りの所をひねって、輪を1つ作ります。',
      'ひねると、ロープが自分自身と1か所で交わります（交点1）。',
      'ここでは、左の端から来たロープが、右へ続くロープの上を通るようにします。'
    ], [
      'Twist the rope on the left to make a loop.',
      'The rope meets itself at one place (crossing\u00a01).',
      'Here, the rope from the left end passes over the rope leading right.'
    ]],
    handcuffStep2Body: [[
      'ロープの右寄りの所を、手順1と同じひねり方でひねって、もう1つ輪を作ります（交点2）。',
      'ここでも、左から来たロープが、右の端へ下りるロープの上を通ります。',
      '2つの輪は、同じ形になります。'
    ], [
      'Twist the rope on the right the same way as in step\u00a01 to make a second loop (crossing\u00a02).',
      'Here too, the rope from the left passes over the rope going down to the right end.',
      'The two loops have the same shape.'
    ]],
    handcuffStep3Body: [[
      '右の輪を、左の輪に半分ほど重ねます。',
      '重ねると、2つの輪が2か所で交わります（交点3・4）。',
      '上の交点3では、右の輪が、左の輪の上を通ります。',
      '下の交点4でも、右の輪が、左の輪の上を通ります。',
      '2つの輪が重なった所に、細長いすき間ができます。'
    ], [
      'Lay the right loop halfway over the left loop.',
      'The two loops now cross at two places (crossings 3 and\u00a04).',
      'At crossing\u00a03, at the top, the right loop passes over the left loop.',
      'At crossing\u00a04, at the bottom, the right loop again passes over the left loop.',
      'A long, narrow gap forms where the loops overlap.'
    ]],
    handcuffStep4Body: [[
      '重なった所にある左の輪のロープを、右の輪の中へ通して、右の外へ引き出します。',
      '引き出すロープは、右の輪のふちを2か所で越え、どちらでも上を通ります（交点5・6）。',
      '重なった所にある右の輪のロープを、左の輪の中へ通して、左の外へ引き出します。',
      '引き出すロープは、左の輪のふちを2か所で越え、どちらでも下をくぐります（交点7・8）。',
      '引き出したロープが、新しい2つの輪になります。',
      'はじめの2つの輪の残りは、真ん中で1つの輪になります。'
    ], [
      'Take the left loop’s rope that lies in the overlap, pass it through the right loop, and pull it out to the right.',
      'It crosses the right loop’s rim at two places and passes over it both times (crossings 5 and\u00a06).',
      'Take the right loop’s rope that lies in the overlap, pass it through the left loop, and pull it out to the left.',
      'It crosses the left loop’s rim at two places and passes under it both times (crossings 7 and\u00a08).',
      'The ropes you pulled out become two new loops.',
      'What is left of the first two loops forms one loop in the middle.'
    ]],
    handcuffStep5Body: [[
      '左の輪に左の棒を、右の輪に右の棒を通します。',
      '図は棒を真上から見ているので、棒は丸く見えます。',
      '2つの輪は、まだゆるいままです。',
      '手順の上の注意にある「錠」は、締めた輪がゆるまないように止めておく仕組みのことです。'
    ], [
      'Put the left post through the left loop and the right post through the right loop.',
      'The diagram looks straight down on the posts, so they appear as circles.',
      'The two loops are still loose.',
      'The “lock” in the caution above the steps means something that holds the tightened loops so they cannot loosen.'
    ]],
    handcuffStep6Body: [[
      'ロープの両端を、下側へいっしょに引きます。',
      '2つの輪が小さくなり、棒に触れたところで止めます。',
      '締めても、交点の重なり方は変わりません。',
      'この結びには、締めた輪がゆるまないように止めておく仕組み（錠）がないので、端をゆるめて輪を広げれば、棒から外れます。'
    ], [
      'Pull both ends down together.',
      'Stop when the two loops have become small and touch the posts.',
      'The crossing order stays the same as the knot tightens.',
      'This knot has nothing that holds the tightened loops (no lock), so loosening the ends and widening the loops takes it off the posts.'
    ]],
    helpBody: [[
      '無地のロープが「固定端」です。', '結ぶあいだ動かさない長い側で、最後にここを引きます。',
      'しま模様で、先が矢じりの形のロープが「動端」です。', '結ぶときは、この端を動かします。',
      '図では、動端から大きなループの途中までのロープに、しま模様を付けています。', '結ぶときに手で持って動かすのは、その先のほうです。',
      '札は、固定端の先から動端の先まで、ロープをたどった順に並んでいます。',
      '本結びの札は端Aと端Bをそれぞれ元から先へ、ハンドカフノットの札は左の端から右の端へ、たどった順に並んでいます。',
      '「上」の札は地に薄い色を付け、「下」の札は無地にしています。',
      'ループに通す動きは、「裏から表へ」「表から裏へ」と書いています。', '表は見ている人に近い側、裏は遠い側です。',
      '「内側」「外側」は、大きなループの内側と外側のことです。', '図は、結びを片側から見た1つの置き方です。',
      '同じ結びを裏から見ると、左右が入れ替わり、すべての交点の上下が逆に見えます。',
      '教える人と向かい合って結ぶと、裏から見た図と同じ見え方になります。',
      '左右を逆にして結んだ形（鏡写し）も、同じもやい結びです。',
      '関忠志『ロープむすび』は、端を左右どちらの手に持って始めるかと、その端の最初の交差を上にするか下にするかで、結びの形が決まる、と書いています。',
      '同じ本の結びの多くは、ロープの端を右手に持って始めています。',
      'そのため、見本の図と比べて、表裏になったり、左右が反対にできあがったりすることもある、としています（P7）。',
      'このツールのもやい結びの図は、多くの資料の図と、左右をそろえて描いています。',
      '自分で結んだ形が図と表裏になっていたら、「見る側」の「裏」を押して、裏から見た図と比べてください。',
      '資料によっては、動端を「端」、固定端を「元」と呼ぶこともあります。', '図では、ロープの長さを実物どおりには描いていません。',
      '本結びの図では、ひもの2つの端を「端A」「端B」と呼びます。', '端Aの先はしま模様、端Bの先は点の模様で、無地の所はそれぞれの端の元です。',
      '元は画面の下側へ伸び、画面の外で包みを回ってつながっています。',
      'ハンドカフノットの図では、ロープの左の端の先をしま模様、右の端の先を点の模様で示し、真ん中の無地の所で結びます。',
      '2本の棒は、真上から見た丸で描いています。'
    ], [
      'The plain rope is the standing part.', 'It is the long side kept still while tying and pulled at the end.',
      'The striped rope with an arrow-shaped tip is the working end.', 'Move that end while tying.',
      'In the diagram, the stripes run from the working end back to partway round the main loop.',
      'The part you hold and move while tying is near the tip.',
      'The tiles follow the rope from the standing part to the working end.',
      'For the square knot, the tiles follow end A and then end B from the standing part to the tip;'
        + ' for the handcuff knot, they follow the rope from the left end to the right end.',
      '“Over” tiles have a tinted background, and “Under” tiles are plain.',
      'Passing through a loop is described from the farther side to the nearer side, or the reverse.',
      '“Inside” and “outside” refer to the main loop.', 'Each diagram shows one arrangement seen from one side.',
      'From the back, left and right swap and every over-and-under crossing looks reversed.',
      'Facing someone who is teaching you gives the same view as looking from the back.',
      'A bowline tied as a mirror image is still a bowline.',
      'A Japanese book, Rope Knots by Tadashi Seki (1974), says that the shape of a knot is set by which hand holds the end'
        + ' at the start, and by whether the end’s first crossing goes over (overhand) or under (underhand).',
      'Most knots in that book start with the end of the rope held in the right hand.',
      'So a knot may come out turned over, or with left and right reversed, compared with the model diagram (p.7).',
      'The bowline diagrams in this tool are drawn with left and right the same way round as in most sources.',
      'If a knot you tied looks turned over compared with the diagram, press “Back” under “View” and compare it with the view from the back.',
      'Japanese sources may also call the working end “hashi” and the standing part “moto”.',
      'The diagram does not preserve the length of a real rope.',
      'In the square knot, the two ends of the cord are called end A and end B.',
      'The tip of end A has stripes and the tip of end B has dots; the plain sections are their standing parts.',
      'The standing parts run down off the screen and join round the parcel.',
      'In the handcuff knot, the tip of the left end has stripes and the tip of the right end has dots; the knot is tied in the plain middle.',
      'The two posts are drawn as circles, seen from straight above.'
    ]]
  };

  Object.assign(entries, {
    helpTitle: ['ヘルプ', 'Help'],
    helpContents: ['目次', 'Contents'],
    helpDiagram: ['図の読み方', 'How to read the diagram'],
    helpRotate: ['回して見る', 'Rotate the diagram'],
    helpTabs: ['タブごとの使い方', 'Using each tab'],
    helpSafety: ['安全について', 'Safety'],
    helpSources: ['出典', 'Sources'],
    helpRelated: ['関連ツール', 'Related tools'],
    helpUniqueTitle: ['このツールならではの点', 'What sets this tool apart'],
    helpUnique: [[
      '交点ごとに上下で確かめる：番号を振った交点ごとに、どちらのロープが上を通るかを読み、結べたかを上下の並びで確かめます（「手順で結ぶ」タブ）。',
      '取り違えを並べて見比べる：標準のもやい結びとカウボーイ・ボーライン、本結びと縦結び・泥棒結びを同じ番号で並べ、交点ごとの違いを見ます（「見比べる」タブ）。',
      '自分で描いた線を数学で判定する：描いた線の両端を引いたとき結び目が残るかを、交点の上下から計算します（「フリーハンド」タブ）。',
      'セキュリティの見方とつなげる：注連縄・封・錠の3つの守り方と、見る所を決めて確かめる考え方を読めます（「座学」のカード13・14・20）。'
    ], [
      'Crossing by crossing: read which rope passes over at each numbered crossing, and check the knot by its order of over and under (Steps tab).',
      'Look-alikes side by side: the standard bowline and the cowboy bowline, or the square knot and the granny and thief knots,'
        + ' carry the same numbers, so you can compare them crossing by crossing (Compare tab).',
      'Your own line, checked by mathematics: whether a knot is left when both ends of a drawn line are pulled is worked out from its crossings (Freehand tab).',
      'A link to security: read about three ways to protect, by marking, revealing, and blocking, and about deciding what to check before checking it'
        + ' (Reference, cards 13, 14, and 20).'
    ]],
    helpOpenTab: ['このタブを開く', 'Open this tab'],
    helpOpenTabLabel: ['{name}のタブを開く', 'Open the {name} tab'],
    helpCanSteps: ['もやい結び・本結び・ハンドカフノットの手順を1手ずつ進め、交点の上下を文字と図で確かめられます。',
      'Follow each step of the bowline, the square knot, or the handcuff knot and check its crossings in words and diagrams.'],
    helpCanCompare: ['よく似た別の形と見比べ、上下が違う交点や、結ぶときに交点ができる順の違いを確かめられます。',
      'Compare similar forms and check which crossings differ, and how the order of the crossings differs when tying.'],
    helpCanRotate: ['図を360度回して裏からも見ながら、ロープの重なりを確かめられます。',
      'Rotate the diagram through 360\u00a0degrees to check the overlaps, including from the back.'],
    helpCanFreehand: ['自分で線を描き、交点の上下を入れ替えられます。',
      'Draw a line and swap which strand passes over at each crossing.'],
    helpCanReference: ['用語やもやい結びの特徴、結び目を調べる考え方を読めます。',
      'Read about ropework terms, bowline properties, and ways to study knots.'],
    helpSourcesIntro: ['手順と交点の上下を確かめるために参照した資料です。',
      'These sources were used to check the steps and crossing order.'],
    helpSourceAshley: ['The Ashley Book of Knots：#1010（186ページ）', 'The Ashley Book of Knots: #1010 (p. 186)'],
    helpSourceAnimated: ['Animated Knots：Bowline', 'Animated Knots: Bowline'],
    helpSourceCommons: ['Wikimedia Commons：標準とカウボーイの図', 'Wikimedia Commons: Standard and cowboy bowlines'],
    helpAshleyDetail: ['もやい結びの基本形を説明しています。', 'Describes the basic bowline.'],
    helpAnimatedDetail: ['写真で結ぶ手順を確かめられます。', 'Shows the tying steps in photographs.'],
    helpCommonsDetail: ['標準とカウボーイの線の通り方を見比べられます。',
      'Compares the paths of the standard and cowboy bowlines.'],
    helpSeal: ['Seal Tamper Lab', 'Seal Tamper Lab'],
    helpSealDetail: ['封印シールによる開封の検知を学ぶツールです。', 'Learn about detecting opening with tamper-evident seals.'],
    helpKeys: ['Physical Key Ledger', 'Physical Key Ledger'],
    helpKeysDetail: ['物理鍵の管理台帳を作るツールです。', 'Keep an inventory of physical keys.'],
    helpPattern: ['PatternLock Security Trainer', 'PatternLock Security Trainer'],
    helpPatternDetail: ['パターンロックの強さを調べるツールです。', 'Explore the strength of pattern locks.']
  });
  Object.assign(sentencePairs, {
    helpRotateBody: [[
      '「手順で結ぶ」と「見比べる」の図は、回して見られます。',
      '図を横になぞると左右に回ります。', 'マウスでは、図を押したまま動かします。',
      '上下に傾けるときは、「少しずつ回す」の矢印か、「見る側」の「上」を使います。',
      '「見る側」の「裏」を押すと、左右も交点の上下も、正面と逆に見えます。',
      '教える人と向かい合うと、この見え方になります。', '「正面」で初めの見え方に戻ります。',
      '番号は、回しても同じ交点を指します。', '札の「上」「下」は、正面から見たときの上下です。',
      '札や「交点を選ぶ」の番号を押すと、その交点が目立ちます。',
      '図の中の番号は押せないので、交点は札か「交点を選ぶ」の番号で選びます。',
      '「この交点を横から見る」を押すと、選んだ交点の重なりを横から確かめられます。',
      '「重なりを離す」は、ロープが重なって見える角度で間隔を広げる補助です。',
      '説明のための形で、実物の結びではロープどうしが触れています。',
      '「図の表示」の「描き方」を「実写風」にすると、ロープを丸みのある形で描きます。',
      '「イラスト風」にすると、切れ目で上下を示す図に戻ります。',
      '描き方は、図を回したり「最初へ」「正面」「裏」を押したりしても変わりません。',
      '「棒の表示」を入れると、大きなループを棒にかけた例を表示します。', '本結びでは、ひもで縛る包みを表示します。',
      'ハンドカフノットでは、手順5から左右2本の棒を表示します。', 'ハンドカフノットを選ぶと、「棒の表示」が入ります。',
      '「交点の番号」を切ると、図の番号が消えます。', '番号がなくても、札から交点を選べます。',
      '図にフォーカスを置くと、矢印キーで回せます。', 'Homeキーで正面、Endキーで裏になります。',
      '回した図は、見た目で確かめるための補助です。', '読み上げでは、手順の文と上下の列で交点を確かめられます。'
    ], [
      'The Steps and Compare diagrams can be rotated.', 'Swipe sideways to turn left or right.', 'With a mouse, drag the diagram.',
      'To tilt, use the arrows under “Turn step by step” or “Above” under “View”.',
      'Press “Back” under “View” to reverse the view of left and right, and over and under.',
      'This is the view when facing someone who is teaching you.', 'Press “Front” to return to the initial view.',
      'Each number stays with the same crossing as you rotate.', '“Over” and “Under” on the tiles describe the front view.',
      'Press a tile or a number under “Pick a crossing” to highlight that crossing.',
      'The numbers inside the diagram cannot be pressed; choose a crossing with a tile or a number under “Pick a crossing”.',
      'Press “Side view of this crossing” to inspect the selected overlap from the side.',
      '“Separate overlaps” spreads the ropes apart at angles where they look stacked.',
      'This is an explanatory view; in a real knot, the ropes touch.',
      'Set “Style” under “Display” to “Realistic” to draw the ropes as rounded cords.',
      'Set it to “Illustration” to show which rope passes under with gaps.',
      'The style stays the same when you rotate or press “Start”, “Front”, or “Back”.',
      'Turn on “Show post” to see the main loop placed over a post.', 'With the square knot, it shows the parcel the cord binds.',
      'With the handcuff knot, it shows the two posts from step\u00a05.', 'Choosing the handcuff knot turns “Show post” on.',
      'Turn off “Crossing numbers” to hide the numbers on the diagram.', 'You can still select crossings with the tiles.',
      'Focus the diagram to rotate it with the arrow keys.', 'Home shows the front; End shows the back.',
      'Rotation is a visual aid.', 'With a screen reader, use the step text and crossing sequence to check the crossings.'
    ]],
    helpStepsBody: [[
      '初めは、締める前の形（もやい結びは手順4、本結びは手順2、ハンドカフノットは手順5）を表示しています。',
      '「最初へ」で、結ぶ前の形に戻ります。',
      '「次へ」で1手ずつ進み、「前へ」で戻ります。',
      'ロープが動いている途中で「次へ」を押すと、その手順の動きを飛ばして、次の手順へ進みます。',
      '「続けて再生」で最後の手順まで進み、「止める」でその場で止まります。',
      '交点の番号と上下の列を、手順の文と見比べてください。',
      'タブの下の「結び」で、もやい結び・本結び・ハンドカフノットを切り替えます。', '選んだ結びは、「見比べる」タブにも使われます。',
      'ハンドカフノットを選んでいるあいだは、手順の上に注意の文がいつも出ます。'
    ], [
      'Each knot is shown first in its open form before tightening (the bowline at step 4, the square knot at step 2, and the handcuff knot at step 5).',
      'Press “Start” to return to the untied form.',
      'Press “Next” to advance one step or “Previous” to go back.',
      'Pressing “Next” while the rope is still moving finishes that step at once and goes on to the next one.',
      '“Play through” runs to the last step; “Stop” pauses at the current position.',
      'Compare the crossing numbers and sequence with the step text.',
      'Use “Knot” under the tabs to choose the bowline, the square knot, or the handcuff knot.', 'The knot you choose is also used in the Compare tab.',
      'While the handcuff knot is chosen, a caution always stays above its steps.'
    ]],
    helpCompareBody: [[
      '「比べる相手」で、標準のもやい結びと比べる形を選びます。',
      '小さめのスマホを縦に持ったくらいの狭い画面では、図の上のボタンで標準と別の形を切り替えます。',
      'ふつうのスマホを縦に持った画面では2つの図を縦に、スマホを横にした画面やタブレット・パソコンでは横に並べます。',
      '「交点を選ぶ」の番号を押すと、2つの図の同じ交点に印が付きます。',
      '正面では、上下が違う交点にも印が付きます。', '交点を選び、横からも重なりを確かめてください。',
      'カウボーイ・ボーラインと比べるときは、余りの先にも同じ印が付きます。',
      '別の形の図には、標準のもやい結びと同じ場所の交点に、同じ番号を付けています。',
      'そのため、番号の順は、その形を結ぶときに交点ができる順と同じとは限りません。',
      '結ぶときに交点ができる順は、図の下の「結ぶ順」の行で確かめてください。',
      '自分で結んだロープを図と見比べると、結び始めの手と最初の交差の上下によって、表裏や左右が反対にできていることがあります（関忠志『ロープむすび』P7）。',
      '表裏が反対に見えるときは、「見る側」の「裏」に切り替えて比べてください。',
      '本結びを選んだときは、縦結び・泥棒結びと比べます。', '本結びの組では、「結ぶ順」の行は出しません。',
      'ハンドカフノットには見比べる形がないので、「見比べる」タブでは選べません。'
    ], [
      'Use “Compare with” to choose a form to compare with the standard bowline.',
      'On a small phone held upright, use the buttons above the diagram to switch between the standard and other form.',
      'On most phones held upright, the two diagrams are stacked; on a phone turned sideways, a tablet, or a computer, they sit side by side.',
      'Press a number under “Pick a crossing” to mark the same crossing in both diagrams.',
      'The front view also marks crossings whose over-and-under order differs.',
      'With the cowboy bowline, the tip of the tail carries the same mark.',
      'Select a crossing and inspect its overlap from the side as well.',
      'The other form uses the standard bowline’s numbers for the crossings at the same places.',
      'So the numbers may not follow the order in which the crossings form when you tie that form.',
      'For that order, see the “Tying order” line under the diagram.',
      'A rope you tied yourself may come out turned over or with left and right reversed, depending on the starting hand'
        + ' and whether the first crossing goes over or under (Tadashi Seki, Rope Knots, p.7).',
      'If it looks turned over, switch to “Back” under “View” to compare.',
      'With the square knot chosen, it is compared with the granny knot and the thief knot.',
      'The square knot forms have no “Tying order” line.',
      'The handcuff knot has no forms to compare, so it cannot be chosen in the Compare tab.'
    ]],
    helpFreehandBody: [[
      '枠の中をなぞるか、マウスで押したまま動かすと、線を描けます。',
      '交点を押すと、上を通る線と下をくぐる線が入れ替わります。',
      '交点の番号のボタンでも、キーボードで上下を入れ替えられます。',
      '「1つ戻す」で直前の操作を取り消し、「全部消す」で線を消します。',
      '「例」のボタンで線を読み込むか線を描くと、「判定」に、両端を引いたとき結び目が残るかが出ます。',
      '2つの動かし方でほどけたときは、「1手ずつ見る」で、各手で消える交点と動く区間を、描いた線の上で順に確かめられます。',
      '三色彩色ができるときは、理由のすぐ下の「三色で塗る」で、線を3色に塗り分けた形を見られます。',
      '判定できないときは、「理由」に、何が起きたか、なぜ判定できないか、どうすればよいかが出ます。'
    ], [
      'Draw a line by dragging a finger or mouse inside the frame.',
      'Press a crossing to swap which strand passes over.',
      'The numbered crossing buttons also let you swap crossings with the keyboard.',
      '“Undo” reverses the last action; “Clear all” removes the line.',
      'Load a line with an “Examples” button or draw one, and “Check” shows whether a knot remains when both ends are pulled.',
      'When two moves undo the line, “Step by step” shows, move by move on the drawn line,'
        + ' which crossings disappear and which stretches move.',
      'When the line can be three-colored, “Paint in three colors”, right under the reason, shows it colored in three colors.',
      'When the tool cannot decide, “Reason” says what happened, why that stops the check, and what to do.'
    ]],
    helpReferenceBody: [[
      'ジャンルの見出しを押すと、中のカードの一覧が開きます。', 'カードの見出しを押すと、そのカードが開きます。',
      '「すべて開く」で、全部のカードをまとめて読めます。',
      'カードの番号は、GitHubのページ（README）にあるカードの一覧と同じ番号です。',
      'カードはジャンルごとに並べているので、番号は1から順にはならず、使っていない番号もあります。',
      '数学的な結び目の考え方は、「結び目理論とフリーハンドの判定」のカード11で読めます。'
    ], [
      'Press a section heading to show its cards.', 'Press a card heading to open that card.',
      '“Open all” opens every card together.', 'Card numbers are the same as in the card list on the GitHub page (README).',
      'Cards are grouped by section, so the numbers are not in order from 1, and some numbers are not used.',
      'For the mathematical view of knots, read card 11 under “Knot theory and the Freehand check”.'
    ]]
  });


  const genres = Object.freeze([
    { id: 'a', key: 'genreA' }, { id: 'b', key: 'genreB' }, { id: 'c', key: 'genreC' },
    { id: 'd', key: 'genreD' }, { id: 'e', key: 'genreE' }, { id: 'f', key: 'genreF' }, { id: 'g', key: 'genreG' }
  ]);
  const cards = Object.freeze([
    { number: 1, genre: 'a', sources: true }, { number: 2, genre: 'a', sources: true },
    { number: 3, genre: 'a', sources: true }, { number: 4, genre: 'a', sources: true },
    { number: 5, genre: 'b', sources: false }, { number: 6, genre: 'b', sources: false },
    { number: 7, genre: 'c', sources: true }, { number: 8, genre: 'c', sources: true },
    { number: 9, genre: 'c', sources: false }, { number: 10, genre: 'c', sources: true },
    { number: 11, genre: 'd', sources: true }, { number: 12, genre: 'd', sources: true },
    { number: 13, genre: 'e', sources: false }, { number: 14, genre: 'e', sources: true },
    { number: 15, genre: 'e', sources: true }, { number: 16, genre: 'e', sources: true },
    { number: 17, genre: 'e', sources: true }, { number: 18, genre: 'e', sources: true },
    { number: 19, genre: 'e', sources: true },
    { number: 20, genre: 'f', sources: true }, { number: 27, genre: 'f', sources: true, related: true },
    { number: 29, genre: 'g', sources: true },
    { number: 32, genre: 'g', sources: true }, { number: 35, genre: 'd', sources: true },
    { number: 36, genre: 'g', sources: true }, { number: 37, genre: 'e', sources: true },
    { number: 38, genre: 'd', sources: true }
  ].map(card => Object.freeze({ ...card, key: `ref${card.number}` })));
  Object.assign(entries, {
    genreA: ['はじめに', 'Getting started'],
    genreB: ['図の読み方と呼び名', 'Reading the diagrams'],
    genreC: ['もやい結びを知る', 'About the bowline'],
    genreD: ['結び目理論とフリーハンドの判定', 'Knot theory and the Freehand check'],
    genreE: ['確かめることと備え', 'Checking and preparedness'],
    genreF: ['錠前と封印', 'Locks and seals'],
    genreG: ['ロープワークの雑学', 'Knot trivia'],
    genreALine: ['ロープワークで使う言葉と、ロープワークが役立つ場面をまとめました。',
      'Terms used in ropework and scenes where ropework helps.'],
    genreBLine: ['このツールの図を読むための、呼び名と決まりです。', 'Names and conventions for reading these diagrams.'],
    genreCLine: ['長所と弱点、よく似た別の結び、安全についての断りです。',
      'Strengths, limitations, look-alike forms, and a safety note.'],
    genreDLine: ['結び目理論の基本の考え方、フリーハンドの判定のしくみと限界、組みひもの数学、もやい結びをトポロジーで見た話です。',
      'The basic idea of knot theory, how the Freehand check works and where it stops, the mathematics of braids,'
        + ' and the bowline seen through topology.'],
    genreELine: ['結び目の確かめ方と、ロープを備えるときに知っておきたいことです。',
      'How to check a knot, and useful notes for keeping a rope ready.'],
    genreFLine: ['錠は人を止め、封は開けられたことを知らせます。', 'Locks block access, while seals indicate opening.'],
    genreGLine: ['結びの名前にまつわる話と、ひもの結び目で数を記録した話です。',
      'Stories behind knot names, and records of numbers kept in knotted cords.'],
    ref1Title: ['ロープワークの基本用語：ロープの部分と形', 'Ropework terms: parts and shapes'],
    ref1Line: ['動端・固定端・余り・ループなど、ロープの部分と形の呼び名です。',
      'Names for rope parts and shapes, including the working end, standing part, tail, and loop.'],
    ref5Title: ['このツールの図での呼び名', 'Names used in these diagrams'],
    ref5Line: ['図のどこを、固定端・動端・余り・ループと呼ぶかを示します。',
      'Find the standing part, working end, tail, and loops in the diagrams.'],
    ref6Title: ['交点の読み方', 'Reading crossings'],
    ref6Line: ['上を通るロープと、下をくぐるロープの描き分けです。', 'How over and under are shown.'],
    ref7Title: ['もやい結びの長所と弱点', 'Bowline strengths and limitations'],
    ref7Line: ['大きなループが締まらず、ほどきやすいかわりに、ゆるむことがあります。',
      'The main loop stays open and the knot is easy to untie, but it can loosen.'],
    ref11Title: ['結び目理論の入口', 'An introduction to knot theory'],
    ref11Line: ['両端をつないで閉じた線として、結び目を調べます。', 'Study a knot as a closed line with its ends joined.'],
    ref13Title: ['見た目で済ませず、見る所を決めて確かめる', 'Decide what to check, then check it'],
    ref13Line: ['それらしく見えても、交点の上下を1つずつ確かめます。', 'Check each crossing even when the knot looks right.'],
    ref20Title: ['示す・わかる・止める：守り方は3つある', 'Mark, reveal, and block: three ways to protect'],
    ref20Line: ['注連縄は示し、封は開けられたことを知らせ、錠は人を止めます。',
      'Shimenawa mark a boundary, seals reveal opening, and locks block access.'],
    ref27Title: ['縄から手錠へ：拘束の道具は錠前になった', 'From rope to handcuffs: restraints became locks'],
    ref27Line: ['縄、封印した手鎖、鍵で開ける手錠を、錠前と封印の目で見ます。',
      'Rope, sealed iron manacles, and handcuffs opened with a key, seen through locks and seals.'],
    ref29Title: ['bowlineという名前', 'The name “bowline”'],
    ref29Line: ['bowlineは、もとは結びではなく、帆船の綱の名前でした。',
      'Bowline originally named a line on a sailing ship.'],
    ref2Title: ['ロープワークの基本用語：結びの種類', 'Ropework terms: types of knots'],
    ref2Line: ['ノット・ヒッチ・ベンドなど、結びを働きで分けたときの呼び名です。',
      'Names like knot, hitch, and bend group knots by what they do.'],
    ref3Title: ['ロープワークの基本用語：動作と状態、ロープの作り', 'Ropework terms: actions, states, and rope construction'],
    ref3Line: ['形を整える・締める・ゆるむなどの言葉と、ロープの作りの呼び名です。',
      'Words for dressing and setting a knot, and names for how a rope is built.'],
    ref4Title: ['ロープワークが役立つ場面', 'Where ropework helps'],
    ref4Line: ['キャンプ、災害への備え、救命・救助、荷物の固定、封印など、8つの場面です。',
      'Eight scenes: camping, preparedness, rescue, securing loads, sealing, and more.'],
    ref8Title: ['よく似た別の結び：カウボーイ・ボーライン', 'A look-alike: the cowboy bowline'],
    ref8Line: ['余りが大きなループの外側に出る、よく似た別の結びです。',
      'A look-alike form in which the tail runs outside the main loop.'],
    ref9Title: ['小さなループを逆にひねると', 'What happens if the small loop is twisted the other way'],
    ref9Line: ['手順の3か所の選び方を変えた8通りのうち、大きなループが残る形を表にしました。',
      'Of the eight ways to make three choices in the steps, the table shows the ones that leave the main loop intact.'],
    ref10Title: ['安全について', 'About safety'],
    ref10Line: ['このツールでできることと、できないことです。', 'What this tool can and cannot do.'],
    ref12Title: ['フリーハンドの判定のしくみと限界', 'How the Freehand check works, and where it stops'],
    ref12Line: ['判定の順と、判定できない場合を説明します。',
      'The order of the check, and the cases it does not cover.'],
    ref14Title: ['結び終えていなかった結び目', 'A knot that was not finished'],
    ref14Line: ['ある事故では、結び目が結びかけのままで、相手も確かめていませんでした。',
      'In one accident, the knot was left unfinished and the partner did not check it.'],
    ref15Title: ['たくさん知るより、少ない結びを確実に', 'Fewer knots, known well'],
    ref15Line: ['米国のある市の防災の手引きは、覚える結びを8つにしぼっています。',
      'One US city’s preparedness guide narrows the list to eight knots.'],
    ref16Title: ['余りは何cm残すか', 'How much tail to leave'],
    ref16Line: ['10cm、15cm、太さの15倍と、資料によって答えが違います。',
      'Sources differ: 10cm, 15cm, or fifteen\u00a0times the rope diameter.'],
    ref17Title: ['ロープは素材で性質が変わる', 'Rope properties change with the material'],
    ref17Line: ['濡れると硬くなるもの、よく伸びるもの、日ざしに強いものがあります。',
      'Some ropes stiffen when wet, some stretch well, some resist sunlight.'],
    ref18Title: ['しまい方と、傷みの見つけ方', 'Storing a rope and spotting damage'],
    ref18Line: ['踏まない、電池や油と同じ場所に入れない、目と手で点検する、の3つです。',
      'Do not step on it, do not store it with batteries or oil, and inspect it by eye and by hand.'],
    ref19Title: ['550コード：名前は「550ポンド」から', '550\u00a0cord: named after 550\u00a0pounds'],
    ref19Line: ['パラコードは、もとはパラシュートのつりひもでした。',
      'Paracord started as a parachute’s suspension line.'],
    ref32Title: ['インカ帝国は、結び目で帳簿をつけた', 'The Inka Empire kept its accounts in knots'],
    ref32Line: ['結び目の種類と、主ひもからの距離で、数を記録しました。',
      'Numbers were recorded by the kind of knot and its distance from the main cord.'],
    ref35Title: ['組みひもの数学：交差を記号で書き、両端をつなぐ', 'The mathematics of braids: write the crossings, join the ends'],
    ref35Line: ['数学の結び目はどれも、組みひもの上と下の端をつないだ形で表せます。',
      'Every knot in mathematics can be made by joining the top and bottom ends of a braid.'],
    ref37Title: ['持ち出し袋のロープ：Ops\u00a0Loadout（Day098）とのつながり', 'Rope in the go-bag: the link with Ops\u00a0Loadout (Day098)'],
    ref37Line: ['緊急脱出キットの装備の例の多くに、ロープかパラコードが入っています。',
      'Many of the sample emergency escape kits include rope or paracord.'],
    ref38Title: ['もやい結びをトポロジーで見る', 'The bowline seen through topology'],
    ref38Line: ['両端が開いたままのもやい結びは、数学ではまっすぐな1本と同じです。',
      'A bowline with its ends left open is, in mathematics, the same as a straight piece of string.'],
    ref36Title: ['沖縄の藁算は、わらの結び目で税を記録した', 'Okinawan warazan: straw knots that recorded taxes'],
    ref36Line: ['王府の時代から明治のころまで、わらと結び目で数量を残しました。',
      'From the days of the kingdom to the Meiji era, quantities were kept in straw and knots.'],
    sourceTerms: ['神奈川県の資料「ロープワーク」', 'Kanagawa Prefecture: Ropework (Japanese)'],
    sourceAnimated: ['Animated Knots：もやい結び', 'Animated Knots: Bowline'],
    sourcePortland: ['米国ポートランド市の防災ボランティア向け手引き', 'Portland neighborhood emergency team manual'],
    sourceKnotInfo: ['KnotInfo：結び目の表', 'KnotInfo: table of knots'],
    sourceRopework: ['日本語版Wikipedia「ロープワーク」', 'Japanese Wikipedia: Ropework'],
    sourceAnimatedTerm: ['Animated Knots：用語', 'Animated Knots: Terminology'],
    sourceTfd: ['東京消防庁の消防少年団の手引き（第15章）', 'Tokyo Fire Department: BFC manual, chapter 15'],
    sourceRopePedia: ['日本語版Wikipedia「ロープ」', 'Japanese Wikipedia: Rope'],
    sourceBepal: ['BE-PAL：ロープワークの基本', 'BE-PAL: Ropework basics'],
    sourceYokohama: ['横浜市泉区のアウトドア防災資料', 'Yokohama Izumi Ward: Outdoor preparedness materials'],
    sourceNumazu: ['沼津市のロープ結索法', 'Numazu City: Rope-tying methods'],
    sourceFujisawa: ['藤沢市消防団員の訓練資料', 'Fujisawa fire brigade training materials'],
    sourceKanagawaScene: ['神奈川県のサイトにある資料', 'Kanagawa Prefecture source materials'],
    sourceAbok: ['The Ashley Book of Knots（結びの事典）#1034½（p.188）',
      'The Ashley Book of Knots: #1034½ (p.188)'],
    sourceIgkt: ['IGKT「結びとスプライス」（Knotting Basics）', 'IGKT: What are knots and splices?'],
    sourceBirch: ['R G Birch『実用結び手の用語集』（Annotated Glossary for Practical Knot Tyers）',
      'R G Birch — Annotated Glossary for Practical Knot Tyers'],
    sourceMilSpec: ['MIL-C-5040H Notice 1（米軍規格・1997年）',
      'MIL-C-5040H Notice 1 (US military specification, 1997)'],
    sourceTaizen: ['『写真と図で見るロープとひもの結び方大全』', 'Rope and Cord Knots in Photos and Diagrams (Japanese book; English title translated here)'],
    sourceRopeMusubi: ['関忠志『ロープむすび』（スカウトライブラリー）公益財団法人ボーイスカウト日本連盟、1974年初版（2024年の44刷）、ISBN978-4-89394-610-2',
      'Tadashi Seki, Rope Knots (Scout Library), Scout Association of Japan, first published 1974 (44th printing, 2024),'
        + ' ISBN 978-4-89394-610-2 (Japanese book; English title translated here)'],
    sourceYamabooks: ['羽根田治『アウトドア・ロープワーク』山と溪谷社、1990年',
      'Osamu Haneda, Outdoor Ropework, Yama-to-Keikokusha, 1990 (Japanese)'],
    sourceCowboy: ['英語版Wikipedia「Cowboy bowline」', 'English Wikipedia: Cowboy bowline'],
    sourceEnWikiBowline: ['英語版Wikipedia「Bowline」', 'English Wikipedia: Bowline'],
    sourceAac: ['米国山岳会の事故報告集の記事', 'American Alpine Club accident report'],
    sourceScout: ['英国スカウト協会の手引き', 'UK Scout Association guide'],
    sourceSasebo: ['海上自衛隊佐世保教育隊の広報', 'JMSDF Sasebo training unit newsletter'],
    sourceTesac: ['テザックの製品案内', 'Tesac product brochure'],
    sourceNsw: ['オーストラリアNSW州の手引き', 'New South Wales (Australia) manual'],
    sourceParacord: ['英語版Wikipedia「Parachute cord」', 'English Wikipedia: Parachute cord'],
    sourceLocke: ['Leland Locke「The Ancient Quipu, a Peruvian Knot Record」American Anthropologist 14(2)、1912年',
      'Leland Locke, “The Ancient Quipu, a Peruvian Knot Record”, American Anthropologist 14(2), 1912'],
    sourceMedrano: ['Manuel Medrano「Knot Just Numbers: Andean Khipu Strings」Gresham College の講演記録、2021年',
      'Manuel Medrano, “Knot Just Numbers: Andean Khipu Strings”, Gresham College lecture transcript, 2021'],
    sourcePrecolombino: ['チリ先コロンブス美術館「Quipu: Counting with knots in the Inka Empire」（2003年の展示）',
      'Chilean Museum of Pre-Columbian Art: Quipu: Counting with knots in the Inka Empire (2003 exhibition)'],
    sourceNistKhipu: ['NIST（米国国立標準技術研究所）のキープの展示解説', 'NIST: khipu exhibit'],
    sourceKetsujo: ['コトバンク「結縄」', 'Kotobank: Ketsujō (knotted cords) (Japanese)'],
    sourceRyukyuLibrary: ['琉球大学附属図書館「古文書入門編 第8回 古文書にみる数学」2017年',
      'University of the Ryukyus Library: Reading old documents, part 8, mathematics (2017, Japanese)'],
    sourceRyukyuSymposium: ['琉球大学 シンポジウム「沖縄の結縄ワラザン～日本最後の結縄文化～」の案内、2025年',
      'University of the Ryukyus: symposium on Okinawan warazan, the last knotted-cord culture in Japan (2025, Japanese)'],
    sourceYijing: ['『易経』繋辞下伝（維基文庫）', 'Yijing, Xici zhuan, part 2 (Wikisource, Chinese)'],
    sourceTashiro: ['田代安定『沖縄結縄考』養徳社、1945年（国立国会図書館サーチ）',
      'Tashiro Antei, Okinawa Ketsujō Kō, Yōtokusha, 1945 (NDL Search)'],
    sourceBirmanBrendle: ['Birman, Brendle「Braids: A Survey」（arXiv の論文）', 'Birman and Brendle, “Braids: A Survey” (arXiv)'],
    sourceRolfsen: ['Rolfsen「Tutorial on the braid groups」（arXiv の論文）', 'Rolfsen, “Tutorial on the braid groups” (arXiv)'],
    sourceArtin: ['Artin「Theorie der Zöpfe」1925年', 'Artin, “Theorie der Zöpfe”, 1925'],
    sourceAlexander: ['Alexander「A Lemma on Systems of Knotted Curves」PNAS、1923年',
      'Alexander, “A Lemma on Systems of Knotted Curves”, PNAS, 1923'],
    sourceBraidWord: ['Wolfram MathWorld の項目「Braid Word」', 'Wolfram MathWorld: Braid Word'],
    sourceBraidIndex: ['KnotInfo の説明「Braid Index」', 'KnotInfo: Braid Index'],
    sourceAtlas31: ['Knot Atlas の項目「3_1」', 'Knot Atlas: 3_1'],
    sourceAtlas41: ['Knot Atlas の項目「4_1」', 'Knot Atlas: 4_1'],
    sourceTurksHead: ['Di Prisa, Şavk「Turk\'s head knots and links: a survey」（arXiv の論文）',
      'Di Prisa and Şavk, “Turk\'s head knots and links: a survey” (arXiv)'],
    sourceTurksHeadWorld: ['Wolfram MathWorld の項目「Turk\'s Head Knot」', 'Wolfram MathWorld: Turk\'s Head Knot'],
    sourceBlanket: ['Cheng, Laugwitz「The Braids on your Blanket」（arXiv の論文）', 'Cheng and Laugwitz, “The Braids on your Blanket” (arXiv)'],
    sourceSortingBowline: ['Brown ほか「Sorting out the Bowline」', 'Brown et al., “Sorting out the Bowline”'],
    sourceOpsLoadout: ['Day098 Ops\u00a0Loadout（装備の例を比べるツール）', 'Day098 Ops\u00a0Loadout (a tool that compares sample loadouts)'],
    sourceReadyGov: ['Ready.gov「Build a Kit」（米国）', 'Ready.gov: Build a Kit (US)'],
    sourceBeReady: ['英国政府「Be ready」の備えの案内', 'UK Government: Be ready'],
    sourceRedCrossUk: ['英国赤十字「Prepare an emergency kit」', 'British Red Cross: Prepare an emergency kit'],
    sourceRedCrossUs: ['米国赤十字「Survival Kit Supplies」', 'American Red Cross: Survival kit supplies'],
    sourceImai: ['今井淳「結び目の数学」（日本数学会の市民講演会の記録）',
      'Jun Imai, “The mathematics of knots” (Mathematical Society of Japan public lecture, Japanese)'],
    sourceMathWorldKnot: ['Wolfram MathWorld の項目「Knot」', 'Wolfram MathWorld: Knot'],
    sourceDarcy: ['Darcy ほか「Modeling knotted proteins with tangles」（arXiv の論文）',
      'Darcy et al., “Modeling knotted proteins with tangles” (arXiv)'],
    sourcePatil: ['Patil ほか「Topological mechanics of knots and tangles」Science 367、2020年',
      'Patil et al., “Topological mechanics of knots and tangles”, Science 367, 2020'],
    sourceAymon: ['Aymon ほか「Self-locking and Stability of the Bowline Knot」Extreme Mechanics Letters 81, 102413、2025年（arXiv）',
      'Aymon et al., “Self-locking and Stability of the Bowline Knot”, Extreme Mechanics Letters 81, 102413, 2025 (arXiv)'],
    sourceTegusari: ['コトバンク「手鎖」（改訂新版 世界大百科事典、ブリタニカ国際大百科事典 小項目事典、日本大百科全書）',
      'Kotobank: Tegusari (three Japanese encyclopedias, in Japanese)'],
    sourceNichibenren: ['日本弁護士連合会『第66回人権擁護大会シンポジウム第2分科会 基調報告書　これでいいの？法廷内の手錠・腰縄』2024年、第2章',
      'Japan Federation of Bar Associations: keynote report on handcuffs and waist ropes in court, 2024, chapter 2 (in Japanese)'],
    sourcePatentAdams: ['米国特許35,576（1862年、Google Patents）', 'US Patent 35,576 (1862, Google Patents)'],
    sourcePatentTower: ['米国特許222,751（1879年、Google Patents）', 'US Patent 222,751 (1879, Google Patents)'],
    sourcePatentCarney: ['米国特許1,017,955（1912年、Google Patents）', 'US Patent 1,017,955 (1912, Google Patents)'],
    sourceTowerSmg: ['英国Science Museum Groupの所蔵品の解説「Tower’s handcuffs」', 'Science Museum Group: Tower’s handcuffs'],
    sourceNij: ['米国司法省の研究所（NIJ）の規格「NIJ Standard for Metallic Handcuffs」（NIJ Standard-0307.01、1982年）',
      'NIJ Standard-0307.01, “NIJ Standard for Metallic Handcuffs”, 1982'],
    sourceJaWikiHojojutsu: ['日本語版Wikipedia「捕縄術」', 'Japanese Wikipedia: Hojojutsu'],
    sourceEnWikiHandcuffs: ['英語版Wikipedia「Handcuffs」', 'English Wikipedia: Handcuffs'],
    sourceRule37: ['刑事施設及び被収容者の処遇に関する規則第37条（e-Gov法令検索）',
      'Rules on penal institutions and the treatment of inmates, Article 37 (e-Gov, in Japanese)'],
    sourcePenal220: ['刑法第220条（e-Gov法令検索）', 'Penal Code, Article 220 (e-Gov, in Japanese)'],
    relatedTitle: ['関連ツール', 'Related tools'],
    relatedSeal: ['Day061 Seal Tamper Lab（封印シールによる開封の検知を学ぶツール）',
      'Day061 Seal Tamper Lab (a tool for learning how tamper-evident seals reveal opening)'],
    relatedKeys: ['Day087 Physical Key Ledger（物理鍵の貸出と返却を記録する台帳のツール）',
      'Day087 Physical Key Ledger (a ledger tool that records lending and returning physical keys)'],
    relatedDial: ['Day050 DialSafe Simulator（金庫のダイヤル錠のしくみを学ぶツール）',
      'Day050 DialSafe Simulator (a tool for learning how a safe’s dial lock works)']
  });
  const bodyPairs = {
    ref1Body: [[
      { type: 'p', sentences: ['★は、このツールで使う呼び名です。',
        'このツールの図での場所は、「図の読み方と呼び名」のカード5で示します。',
        '図のラベルと線をたどると、その呼び名が指す場所を確かめられます。'] },
      { type: 'term', term: '★動端（working end）', sentences: ['結ぶときに動かす側の、ロープの先です。',
        'このツールの図では、動端から大きなループの途中までのロープに、しま模様を付けています。',
        '「端」と書く資料もあります。',
        '羽根田治『アウトドア・ロープワーク』は、結びを作るために使う一端を「手」と呼ぶ資料もある、と書いています（P54）。',
        '関忠志『ロープむすび』は、使っている方の先端を端（はし）と呼び、英語ではend、正しくはrunning endだとしています（P7）。',
        '『写真と図で見るロープとひもの結び方大全』は、動かす先を動端・手・端と呼び、英語の呼び名をランニング・エンド（running end）としています（P14）。'] },
      { type: 'term', term: '★固定端（standing part）', sentences: ['結ぶあいだ動かさない、長い側です。', '「元」と書く資料もあります。',
        '同じ本は、動かさない所を元・主部と呼び、英語の呼び名をスタンディング・パート（standing part）としています（P14）。'] },
      { type: 'term', term: '★余り（tail）', sentences: ['結び終わったあと、結び目から出ている動端の残りです。'] },
      { type: 'term', term: 'バイト（bight）', sentences: ['ロープの途中を、交わらせずにU字に折り返した形です。',
        '日本語の本では「曲り」とも呼ばれます。',
        '『ロープむすび』は、まがり・屈曲部とも書いています（P7）。'] },
      { type: 'term', term: 'ループ（loop）', sentences: ['ロープが自分自身と交わってできる輪です。', 'どちらが上でも、ループです。'] },
      { type: 'term', term: '★小さなループ', sentences: ['もやい結びで、はじめに固定端の途中に作る輪です。'] },
      { type: 'term', term: '★大きなループ（eye）', sentences: ['結んでできた、大きさの変わらない輪です。',
        '日本語の本では「目」（アイ）とも呼ばれます。',
        '『ロープむすび』は、結びで作った輪を輪（わ）・ループと呼び、固定したものは目（eye）とも呼ぶ、としています（P7）。'] },
      { type: 'term', term: '★交点（crossing）', sentences: ['ロープが重なって交わる所です。', '「交点」は、このツールでの呼び名です。'] }
    ], [
      { type: 'p', sentences: ['A star marks a term used in this tool.',
        'See card 5 under “Reading the diagrams” for where each term sits in the diagram.',
        'Follow each label and its line to find the part it names.'] },
      { type: 'term', term: '★ Working end', sentences: ['The tip moved while tying.',
        'In this tool’s diagrams, the stripes run from the working end back to partway round the main loop.',
        'Some Japanese sources call it “hashi”.',
        'Osamu Haneda, Outdoor Ropework (1990), p.54, notes that the end used for tying is also called “te” (hand) in some Japanese sources.',
        'A Japanese book, Rope Knots by Tadashi Seki (1974), p.7, calls the end in use “hashi”, and gives its English name as end, or more correctly running end.',
        'A Japanese book, Rope and Cord Knots in Photos and Diagrams, p.14, calls the moving end “dōtan”, “te”, or “hashi”,'
          + ' and notes that in English it is also called the running end.'] },
      { type: 'term', term: '★ Standing part', sentences: ['The long section kept still while tying.',
        'Some Japanese sources call it “moto”.',
        'The same book, p.14, calls the part kept still “moto” or “shubu”, and gives standing part as its English name.'] },
      { type: 'term', term: '★ Tail', sentences: ['The remaining working end beyond the finished knot.'] },
      { type: 'term', term: 'Bight', sentences: ['A U-shaped bend that does not cross itself.',
        'Some Japanese books also call it “magari” (bend).',
        'Rope Knots (p.7) also calls it “magari”, a bent or curved part.'] },
      { type: 'term', term: 'Loop', sentences: ['A curve in the rope that crosses itself.', 'Either strand can be on top.'] },
      { type: 'term', term: '★ Small loop', sentences: ['The loop first made in the standing part when tying this bowline.'] },
      { type: 'term', term: '★ Main loop (eye)', sentences: ['The fixed loop formed by the finished knot.',
        'Some Japanese books also call it “me” (eye).',
        'Rope Knots (p.7) calls a loop made in a knot “wa” or loop, and says a fixed one may also be called an eye.'] },
      { type: 'term', term: '★ Crossing', sentences: ['A place where the rope crosses itself.', 'This is the term used in this tool.'] }
    ]],
    ref5Body: [[{ type: 'p', sentences: [
      '無地のロープが、固定端です。', 'しま模様で、先が矢じりの形のロープが、動端です。',
      'しま模様は、動端から大きなループの途中まで付けていて、結ぶときに手で持って動かすのは、その先のほうです。',
      '結び終わったあと、結び目から出ている動端の残りが、余りです。',
      '固定端の途中に作る輪が小さなループ、できあがりの輪が大きなループです。'
    ] }], [{ type: 'p', sentences: [
      'The plain rope is the standing part.', 'The striped rope with an arrow-shaped tip is the working end.',
      'The stripes run from the working end back to partway round the main loop; the part you hold and move while tying is near the tip.',
      'The end left beyond the finished knot is the tail.',
      'The small loop is first made in the standing part; the main loop is the finished loop.'
    ] }]],
    ref6Body: [[{ type: 'p', sentences: [
      '交点では、切れ目のあるロープが下をくぐっています。', '番号は、手順で交点ができる順に付けています。',
      '「見比べる」タブの別の形には、標準のもやい結びの番号を同じ場所に付けています。',
      'その形を結ぶときに交点ができる順は、図の下の「結ぶ順」に出ます。',
      '回した図でも、番号は同じ交点を指します。', '裏から見ると、左右が入れ替わり、交点の上下も逆に見えます。',
      '札と手順の文は、いつも正面での上下を示します。'
    ] }], [{ type: 'p', sentences: [
      'At a crossing, the rope with a gap passes under.', 'Numbers follow the order in which the crossings are made.',
      'In the Compare tab, the other form carries the standard bowline’s numbers at the same places.',
      'The order in which its crossings form when tied appears under its diagram as “Tying order”.',
      'A number keeps identifying the same crossing as you rotate.',
      'From the back, left and right swap and over and under look reversed.',
      'The tiles and step text always describe the front view.'
    ] }]],
    ref7Body: [[{ type: 'p', sentences: [
      '力がかかっても大きなループが締まらず、力を抜けばほどきやすい結びです。',
      '力がかかっていないときや、力が繰り返しかかるときには、ゆるむことがあります。',
      '米国ポートランド市の防災ボランティア向けの手引きは、強く引かれたあとでもほどきやすいと書いています。',
      '使ってよいかどうかは、その分野の講習と決まりに従ってください。'
    ] }], [{ type: 'p', sentences: [
      'The main loop does not tighten under load, and the knot is easier to untie after the load is removed.',
      'It can loosen when unloaded or repeatedly loaded.',
      'Portland’s neighborhood emergency team manual describes it as easy to untie even after heavy strain.',
      'Follow the training and rules for the activity in which it will be used.'
    ] }]],
    ref11Body: [[{ type: 'p', sentences: [
      '結び目理論では、両端をつないだ閉じた線を調べます。',
      '線を切ったり、ほかの部分を通り抜けさせたりせずに、どの形へ動かせるかを考えます。'
    ] }], [{ type: 'p', sentences: [
      'Knot theory studies closed lines whose ends are joined.',
      'It asks how a line can change shape without being cut or passing through itself.'
    ] }]],
    ref13Body: [[{ type: 'p', sentences: [
      'できあがりが似ていても、交点の上下が違うことがあります。',
      '見る所をはじめに決め、1つずつ確かめます。', 'それらしく見えることだけを根拠にしません。'
    ] }], [{ type: 'p', sentences: [
      'Knots that look similar can have different crossings.',
      'Decide which places to inspect, then check each one.', 'Appearance alone is not enough.'
    ] }]],
    ref20Body: [[
      { type: 'p', sentences: ['ひもの結びにも、開けたことがわかるようにする使い方があります。',
        '関忠志『ロープむすび』によると、茶道でも、茶壺や茶入れの袋の口を締める結びに、独特のものがあります。',
        '複雑な結びが考えられたのは、茶入れの中に異物をまぜられるのを防ぐためだといわれる、と同じ本は書いています。',
        '結んだ人でなければ、ほどくことはできても、結び直しておくことはできないように、という配慮だといわれ、長いあいだ宗匠の口伝とされていました。',
        'いまでは、しだいに簡略化されているそうです（P53）。'] },
      { type: 'p', sentences: ['結び直せないことで、ほどかれたことがわかるので、封と同じ「わかる」の守り方だと読むこともできます。'] }
    ], [
      { type: 'p', sentences: ['Knots in cords, too, have been used to reveal that something has been opened.',
        'According to a Japanese book, Rope Knots by Tadashi Seki (1974),'
          + ' the tea ceremony has its own knots for closing the bags of tea jars and tea caddies.',
        'The book says these complex knots are said to have been devised to stop anything being mixed into the tea caddy.',
        'The aim was said to be that only the person who tied the knot could tie it again, though anyone could untie it,'
          + ' and for a long time the knots were passed on by word of mouth among tea masters.',
        'Today, the book adds, these knots have gradually been simplified (p.53).'] },
      { type: 'p', sentences: ['Because a knot that cannot be retied shows that it has been untied,'
        + ' this can be read as the same “reveal” protection as a seal.'] }
    ]],
    ref29Body: [[
      { type: 'p', sentences: ['bowlineは、もとは結びの名前ではなく、横帆の風上側のふちから、前のほうへ引く綱の名前でした。',
        '結びとしての名前は、17世紀ごろの資料から見つかります。'] },
      { type: 'p', sentences: ['語の由来は、はっきりとは決まっていません。',
        'bow を船首とする説も、帆のふくらみとする説もあります。'] },
      { type: 'p', sentences: ['日本の本では、マストを張るロープを船首側に結びつけるときに、この結び方が使われたから、と説明されています（羽根田治『アウトドア・ロープワーク』P14）。',
        'どちらの説明も、「船首（bow）側へ引く綱」という点は同じです。'] },
      { type: 'p', sentences: ['日本語の呼び名「もやい結び」は、船を「もやう」（杭につなぎ止める、または船と船とをつなぐ）ときに使われたことから、と同じ本に書かれています。',
        '登山の分野では「ブーリン結び」の呼び名も使われます。'] }
    ], [
      { type: 'p', sentences: ['“Bowline” was first the name of a rope, not of a knot.',
        'It held the weather leech of a square sail forward so the sail stayed flat when sailing close to the wind.',
        'The knot sense appears from the seventeenth century onwards.'] },
      { type: 'p', sentences: ['The origin of the word is not settled.',
        'Some sources trace “bow” to the bow of a ship; others to the curve of the sail.'] },
      { type: 'p', sentences: [
        'A Japanese book (Osamu Haneda, Outdoor Ropework, 1990, p.14) explains that the knot was used'
          + ' to fasten the rope at the bow when staying a mast.',
        'The two accounts agree on “a rope running forward, toward the bow”.'] },
      { type: 'p', sentences: ['The Japanese name “moyai musubi” comes from “moyau” — mooring a boat to a post, or lashing two boats together — as the same book notes.',
        'In mountaineering, the Japanese name “bulin musubi” is also used.'] }
    ]],
    ref2Body: [[
      { type: 'p', sentences: ['結びは、働きで分けて呼ぶことがあります。',
        'このツールでは、もやい結び・本結び・ハンドカフノットを手順で扱います。',
        '「見比べる」タブでは、もやい結びと本結びによく似た別の形も並べますが、その形の結び方は書きません。',
        'ほかの結びは、形も結び方も書きません。'] },
      { type: 'term', term: 'ノット（knot）', sentences: ['広い意味では、ロープで作る結びの全体を指します。',
        '狭い意味では、1本のロープだけでできあがる結びを指します。'] },
      { type: 'term', term: 'ヒッチ（hitch）', sentences: ['ロープを、杭・輪・棒などの物に結び付ける結びです。'] },
      { type: 'term', term: 'ベンド（bend）', sentences: ['2本のロープの端と端をつなぐ結びです。'] },
      { type: 'term', term: 'ループノット（loop knot）', sentences: ['ロープに輪を作る結びです。',
        '大きさの変わらない輪を作るものと、引くと締まる輪を作るものがあります。',
        'もやい結びは、大きさの変わらない輪を作る仲間です。'] },
      { type: 'term', term: 'ストッパーノット（stopper knot）', sentences: ['ロープにこぶを作る結びです。',
        'ロープが穴から抜けるのを止めたりします。'] },
      { type: 'term', term: 'バインディングノット（binding knot）', sentences: ['1つの物を締め付けたり、2つの物を寄せて留めたりする結びです。'] },
      { type: 'term', term: 'ラッシング（lashing）', sentences: ['2つ以上の物を、ロープで巻いて動かないように留める方法です。'] },
      { type: 'term', term: 'スプライス（splice）', sentences: ['ロープの作りをほどき、ストランド（ロープを作っている細い束）を差し込んで、ロープをつないだり輪を作ったりする方法です。'] },
      { type: 'term', term: 'ホイッピング（whipping）', sentences: ['ロープの先がほつれないように、細いひもで巻いて留める方法です。'] },
      { type: 'p', sentences: ['関忠志『ロープむすび』は、結びの総括的な呼び名をノット（knot）とし、2本のロープをつなぐことをベンド（bend）、ほかの物に結び付けることをヒッチ（hitch）、ほかの物をしばることをラッシング（lashing）と呼び分けています。',
        '同じ形でも、ほかの物に結び付けたときはひと結び（half hitch）、何にも結び付けないときはとめ結び（overhand knot）と呼ぶ、とも書いています（P4）。'] }
    ], [
      { type: 'p', sentences: ['Knots are grouped by what they do.',
        'This tool follows the bowline, the square knot, and the handcuff knot step by step.',
        'The Compare tab also shows forms that look like the bowline and the square knot, without how to tie those forms.',
        'Other knots are not shown as shapes or tying steps.'] },
      { type: 'term', term: 'Knot', sentences: ['Broadly, any shape formed by rope.',
        'Narrowly, a shape completed with a single rope.'] },
      { type: 'term', term: 'Hitch', sentences: ['A knot that attaches a rope to another object such as a post, ring, or rail.'] },
      { type: 'term', term: 'Bend', sentences: ['A knot that joins two ropes end to end.'] },
      { type: 'term', term: 'Loop knot', sentences: ['A knot that forms a loop in the rope.',
        'Some form a fixed loop that does not change size; others form a sliding loop that tightens under load.',
        'The bowline is a fixed-loop knot.'] },
      { type: 'term', term: 'Stopper knot', sentences: ['A knot that forms a bump along the rope.',
        'It can prevent the rope from slipping through a hole.'] },
      { type: 'term', term: 'Binding knot', sentences: ['A knot that compresses one object or holds two objects together.'] },
      { type: 'term', term: 'Lashing', sentences: ['A method for holding two or more objects together with wrapped rope.'] },
      { type: 'term', term: 'Splice',
        sentences: ['A method that opens up the rope’s structure and tucks strands back in to join two ropes or form a loop.',
          'Strands are the smaller bundles that make up a rope.'] },
      { type: 'term', term: 'Whipping', sentences: ['A method for binding the end of a rope with small line so that it does not fray.'] },
      { type: 'p', sentences: ['A Japanese book, Rope Knots by Tadashi Seki (1974), uses knot as the general word, and calls joining two ropes a bend,'
        + ' tying a rope to another object a hitch, and binding other objects a lashing.',
        'The same book also notes that one shape can take two names: tied to another object it is a half hitch,'
          + ' and tied to nothing it is an overhand knot (p.4).'] }
    ]],
    ref3Body: [[
      { type: 'p', sentences: ['結びを作る動きと、結びのようすを表す言葉です。',
        '続けて、ロープの作りの呼び名をまとめます。'] },
      { type: 'term', term: '形を整える（dressing）', sentences: ['結び目の各部分を、正しい形に並べ直すことです。',
        '締める前に行います。'] },
      { type: 'term', term: '締める（setting）', sentences: ['形を整えた結び目を、引いて締めることです。',
        '締め方がゆるいと、あとでゆるむことがあります。'] },
      { type: 'term', term: '引き解け（slipped）', sentences: ['最後に先を全部は引き抜かず、折り返したまま通しておく結び方です。',
        '力がかかっていなければ、先を引くとほどけます。'] },
      { type: 'term', term: '形が崩れる（capsize）', sentences: ['結び目が、別の形に変わってしまうことです。'] },
      { type: 'term', term: 'ゆるむ・すべる・ほどける', sentences: ['締まりが弱くなるのがゆるむ、ロープが結び目の中を動くのがすべる、結びがなくなるのがほどけるです。'] },
      { type: 'term', term: '張力（テンション）', sentences: ['ロープを引っ張ったときに、ロープにかかる力です。',
        '引く力がなくなると、ゆるむ結びがあります。',
        '羽根田治『アウトドア・ロープワーク』は、荷重がかかっているロープはボーラインで結べず、荷重がかかっているときは解けない、と書いています（P42）。'] },
      { type: 'term', term: '撚り索（よりロープ）', sentences: ['ストランドをねじり合わせて作ったロープです。',
        'ねじる方向には、Z撚りとS撚りがあります。'] },
      { type: 'term', term: '編索（編みロープ）', sentences: ['糸やストランドを編み合わせて作ったロープです。'] },
      { type: 'term', term: 'カーンマントル（芯と外皮）', sentences: ['束ねた芯を、筒の形に編んだ外皮で包んだロープです。',
        'パラコードはこの作りで、登山用のロープにも使われています。'] }
    ], [
      { type: 'p', sentences: ['These words describe the actions of tying and the state of a knot.',
        'The last entries name the three main rope constructions.'] },
      { type: 'term', term: 'Dressing', sentences: ['Arranging each part of a knot into its correct shape.',
        'It is done before setting.'] },
      { type: 'term', term: 'Setting', sentences: ['Pulling a dressed knot tight.',
        'A loosely set knot can slip later.'] },
      { type: 'term', term: 'Slipped', sentences: ['A finish that leaves a loop so the rope is not fully pulled through.',
        'When no load is on the rope, pulling the end unties the knot.'] },
      { type: 'term', term: 'Capsize', sentences: ['A knot changing into a different shape.'] },
      { type: 'term', term: 'Loosen, slip, come untied',
        sentences: ['Loosen means the knot’s grip weakens.',
          'Slip means the rope moves through the knot and the end pulls through.',
          'Come untied means the knot is gone.'] },
      { type: 'term', term: 'Tension', sentences: ['The pulling force acting along a rope.',
        'Some knots loosen when the pull is removed.',
        'Osamu Haneda, Outdoor Ropework (1990), p.42, notes that a bowline cannot be tied on a loaded rope and will not release while loaded.'] },
      { type: 'term', term: 'Laid rope', sentences: ['Rope made by twisting strands together.',
        'The twist can be Z or S.'] },
      { type: 'term', term: 'Braided rope', sentences: ['Rope made by braiding yarns or strands.'] },
      { type: 'term', term: 'Kernmantle', sentences: ['A rope with a bundled core wrapped by a braided sheath.',
        'Paracord uses this construction, and so do climbing ropes.'] }
    ]],
    ref4Body: [[
      { type: 'p', sentences: ['ロープワークが役立つ場面は、8つにまとめました。',
        'ひもの結びや粘土を使った昔の封は、「錠前と封印」のジャンルにまとめました。',
        '羽根田治『アウトドア・ロープワーク』は、人間が自然の中で生活を営んでいた時代、結びは自然と共存するための手段であり、生きていくために不可欠なテクニックであった、と結んでいます（P204）。'] },
      { type: 'term', term: 'キャンプ', sentences: ['テントやタープの綱を張る、道具を吊るす場面で使います。',
        'もやい結びは、杭や木に掛ける輪を作る結びとして紹介されています。'] },
      { type: 'term', term: '備え（プレッパー）', sentences: ['災害への備えとして、結びをいくつか覚えておく人もいます。',
        '自治体の防災の資料は、洗濯物の綱やブルーシートの綱を挙げています。'] },
      { type: 'term', term: '救命・救助', sentences: ['東京消防庁の消防少年団の手引きに、もやい結びが基本の結びの1つとして載っています。',
        '救助は、十分な指導を受け、慣れた人に見てもらう分野です。'] },
      { type: 'term', term: '固定（荷造り・運搬）', sentences: ['運ぶあいだに荷物が動かないように、ロープで留める使い方です。',
        '法令は荷崩れを防ぐ措置を求め、業界の手引きが留め方を示しています。'] },
      { type: 'term', term: '封印', sentences: ['開けたことが、あとでわかるようにする使い方です。',
        '固定は動かないように留めること、封印は開けたことがわかるようにすることで、別の仕事です。'] },
      { type: 'term', term: '船（係留・ヨット）', sentences: ['船を桟橋や杭につなぐ、帆の綱を留める場面で使います。',
        'もやい結びは、係留の綱をリングや杭に留める結びとして紹介されています。'] },
      { type: 'term', term: '登山・クライミング', sentences: ['ロープを支点に留める場面で使います。',
        '結びのまちがいが命にかかわるので、十分な指導を受け、熟練した人に見てもらう分野です。'] },
      { type: 'term', term: '園芸・農作業', sentences: ['丈の高い植物を支柱に留める、切った枝を束ねる、といった場面で使います。',
        '植物は育って太くなるので、茎の側にはゆとりを持たせます。'] },
      { type: 'p', sentences: ['この版で手順を扱わない結びの名前も、調べたなかに出てきました。',
        '巻き結び、自在結び、南京結び、8の字結び、もやい結びのかなめと同じ形のシート・ベンド（ひとえつぎ）などです。',
        'このツールでは、名前を挙げるだけで、形も結び方も書きません。'] }
    ], [
      { type: 'p', sentences: ['The eight scenes below show where ropework helps.',
        'For older seals made with cords, clay, and marks, see the “Locks and seals” section.',
        'Osamu Haneda, Outdoor Ropework (1990), closes on p.204 that'
          + ' when people lived in nature, knots were a way to coexist with it and a technique needed to survive.'] },
      { type: 'term', term: 'Camping', sentences: ['Pitching tent and tarp lines, hanging gear.',
        'The bowline is introduced for putting a loop over a post or branch.'] },
      { type: 'term', term: 'Preparedness (prepping)', sentences: ['Some people keep a few knots in mind for emergencies.',
        'Local preparedness materials mention clothesline and tarp lines.'] },
      { type: 'term', term: 'Rescue', sentences: ['The Tokyo Fire Department’s BFC (Boys and Girls Fire Club) manual lists the bowline as a basic knot.',
        'Rescue is a field where you work under instruction and check with an experienced person.'] },
      { type: 'term', term: 'Securing loads (packing and moving)', sentences: ['Holding loads so they do not shift during transport.',
        'Laws require measures against loads shifting, while industry guides show how to tie them down.'] },
      { type: 'term', term: 'Sealing', sentences: ['Making opening visible after the fact.',
        'Securing holds something still; sealing reveals that it has been opened.'] },
      { type: 'term', term: 'Boating and sailing', sentences: ['Mooring a boat to a pier or post, and holding sail lines.',
        'The bowline is introduced for putting a mooring line over a ring or post.'] },
      { type: 'term', term: 'Mountaineering and climbing', sentences: ['Fixing a rope to an anchor.',
        'Because a wrong knot can be fatal, this is a field for careful instruction and checking by an experienced person.'] },
      { type: 'term', term: 'Gardening and farming', sentences: ['Tying tall plants to a stake, bundling cut branches.',
        'Plants grow thicker over time, so leave slack on the stem side.'] },
      { type: 'p', sentences: ['Some knots not covered in this tool also appeared in the sources.',
        'Clove hitch, adjustable hitch, trucker’s hitch, figure-eight knot, and the sheet bend, which has the same shape as the key part of the bowline, are examples.',
        'This tool only names them; no shape or tying step is shown.'] }
    ]],
    ref8Body: [[
      { type: 'p', sentences: ['カウボーイ・ボーラインは、もやい結びとよく似た別の結びです。',
        'オランダ・ボウライン（英語 Dutch bowline）とも呼ばれ、結びの事典ABoKが結びに付けた通し番号では#1034½です。',
        '違いは、余りが大きなループの外側に出ていることです。'] },
      { type: 'p', sentences: [
        '見比べるタブで並べて見ると、どの交点も上下は同じで、結ぶときに交点ができる順が違うことがわかります。',
        '下のボタンを押すと、同じ状態で「見比べる」タブへ移ります。'] }
    ], [
      { type: 'p', sentences: ['The cowboy bowline is a look-alike of the standard bowline.',
        'It is also called the Dutch bowline, and The Ashley Book of Knots (ABoK), which numbers its knots in one series, gives it #1034½.',
        'The difference is that the tail runs outside the main loop.'] },
      { type: 'p', sentences: [
        'Side by side in the Compare tab, every crossing has the same over and under, but the crossings form in a different order when you tie it.',
        'The button below opens the Compare tab in the same state.'] }
    ]],
    ref9Body: [[
      { type: 'p', sentences: ['もやい結びでは、3つの選び方があります。',
        '小さなループのひねり方（手順1の交点1）、動端の通し方（手順2の交点2と3）、動端の回り方（手順3と4の交点4と5）の3つです。',
        '動端の回り方は、手順どおり（固定端の下をくぐってから上を通る）と、逆（上を通ってから下をくぐる）の2通りです。',
        '3つとも2通りずつなので、合わせて8通りの形があります。'] },
      { type: 'p', sentences: ['図の上でたどったかぎりでは、大きなループがそのまま残るのは、小さなループを手順どおりにひねり、動端を手順どおりの側から入れたときと、両方を逆にしたときでした。',
        'どちらにも動端の回り方が2通りあるので、合わせて4通りです。',
        '片方だけを逆にすると、大きなループは開くと考えられます。',
        '実物では確かめていません。'] },
      { type: 'p', sentences: ['両方を逆にした2通りは、標準のもやい結び、またはカウボーイ・ボーラインを左右逆に結んだ形と読めます。',
        '下のボタンを押すと、小さなループを逆にひねった形と見比べるタブで並べて見られます。'] }
    ], [
      { type: 'p', sentences: ['A bowline involves three choices.',
        'Which way to twist the small loop (crossing 1 in step 1), which side to pass the working end through'
          + ' (crossings 2 and 3 in step 2), and the path of the working end around the standing part (crossings 4 and 5 in steps 3 and 4).',
        'The path is either as in the steps (under the standing part, then over it) or reversed (over it, then under).',
        'Two options each give eight combinations in all.'] },
      { type: 'p', sentences: ['As far as the diagrams show, the main loop stays open in two cases.',
        'One is twisting the small loop and passing the working end as in the steps.',
        'The other is reversing both at once.',
        'Each case has two paths, which gives four forms in total.',
        'Reversing only one of the two appears to open the main loop.',
        'We have not checked this with a real rope.'] },
      { type: 'p', sentences: ['The two “both reversed” forms read as a left–right mirror of the standard bowline or the cowboy bowline.',
        'The button below opens the Compare tab with the reversed small-loop form side by side.'] }
    ]],
    ref10Body: [[
      { type: 'p', sentences: ['このツールは、結びの形を学ぶためのものです。',
        '人の体や荷物を支える場面での安全は保証しません。',
        '実物の結びが正しく結べているかの最終の確認には使えません。'] },
      { type: 'p', sentences: ['実物を使うときは、その分野の講習を受け、慣れた人に結びを見てもらってください。',
        '関忠志『ロープむすび』は、結びの手順は、図解にしても連続写真を使ってもうまく説明できず、結局は手移し（人から手を取って教わること）で覚えるのがいちばんのようだ、と書いています（おわりに）。',
        'このツールの図も、人から手を取って教わることの代わりにはなりません。'] },
      { type: 'p', sentences: ['羽根田治『アウトドア・ロープワーク』は、クライミングの世界では、もやい結びは「ときとして緩む危険がある」といわれ、変形ボーラインやダブル・フィギュア・エイト・ノットが使われるようになった、と書いています（P42）。',
        '著者は、しっかり締めて末端処理を必ず施せば、ほどけるおそれを減らせる、と考えています。'] }
    ], [
      { type: 'p', sentences: ['This tool is for learning knot shapes.',
        'It does not guarantee safety when supporting people or loads.',
        'It cannot be used as a final check that a real knot is tied correctly.'] },
      { type: 'p', sentences: ['Before practical use, take training and have an experienced person check your knot.',
        'A Japanese book, Rope Knots by Tadashi Seki (1974), says in its afterword that tying steps are hard to explain, whether in diagrams or in sequences of photos,'
          + ' and that in the end the best way seems to be learning hand to hand from someone who shows you.',
        'The diagrams in this tool do not replace being shown by hand either.'] },
      { type: 'p', sentences: [
        'Osamu Haneda, Outdoor Ropework (1990), p.42, writes that in climbing the bowline is said'
          + ' to loosen at times, and alternatives such as a modified bowline or a double figure-eight have come into use.',
        'The author believes that tightening the knot well and always finishing the tail'
          + ' can reduce the risk of its coming undone.'] }
    ]],
    ref12Body: [[
      { type: 'p', sentences: ['フリーハンドの判定は、上から順に5つの点を見ます。'] },
      { type: 'term', term: '1', sentences: ['交点を数えられるか。'] },
      { type: 'term', term: '2', sentences: ['どの交点でも、あとから描いた線が上か、どの交点でも、はじめに描いた線が上になっているか。'] },
      { type: 'term', term: '3', sentences: ['端が、線で囲まれた所の中にないか。'] },
      { type: 'term', term: '4', sentences: ['2つの動かし方だけで、交点がすべてなくなるか。'] },
      { type: 'term', term: '5', sentences: ['行列式が1か。'] },
      { type: 'p', sentences: ['端が線で囲まれていると、外へ出す道で結果が変わるため、判定しません。',
        '9交点以下の結び目の表には行列式が1のものがなく、行列式1が初めて現れるのは10交点です。',
        'アレクサンダー多項式が1になる自明でない結び目は、11交点から初めて現れます。'] },
      { type: 'p', sentences: [
        'ここでいう線の部分は、交点の下をくぐって切れて見える所から、次に切れて見える所までで、止め結びの形では図のa・b・cの3つです。',
        '行列式は、交点ごとに1行（図の1・2・3）、部分ごとに1列（図のa・b・c）の表（行列）を作り、各行の、上を通る部分に2、下で切れた2つの部分に−1、ほかの部分に0を書いて計算します。',
        '止め結びの形では、この表から最後の行と最後の列を除くと、「2、−1」「−1、2」の2行2列が残ります。',
        '残った表の左上と右下を掛けた数から、右上と左下を掛けた数を引くと、行列式は2×2−(−1)×(−1)＝3です。'] },
      { type: 'p', sentences: ['判定では、摩擦、短く残った端の抜け、大きなループがそのまま残るかどうかは見ていません。'] }
    ], [
      { type: 'p', sentences: ['The Freehand check goes through five tests from top to bottom.'] },
      { type: 'term', term: '1', sentences: ['Can the crossings be counted?'] },
      { type: 'term', term: '2', sentences: ['At every crossing, does the later stroke pass over (or does the earlier stroke pass over at every crossing)?'] },
      { type: 'term', term: '3', sentences: ['Are the endpoints outside the enclosed region?'] },
      { type: 'term', term: '4', sentences: ['Can two moves remove all crossings?'] },
      { type: 'term', term: '5', sentences: ['Is the determinant 1?'] },
      { type: 'p', sentences: ['If an endpoint lies inside the enclosed region, the exit route changes the result, so the check does not apply.',
        'No knot in the table of knots with nine or fewer crossings has determinant 1; it first appears at ten\u00a0crossings.',
        'Non-trivial knots with Alexander polynomial 1 first appear at eleven\u00a0crossings.'] },
      { type: 'p', sentences: [
        'Here a piece of the line runs from one place where it looks cut, passing under a crossing, to the next;'
          + ' the overhand shape has three, a, b and c in the figure.',
        'The determinant is worked out from a table (a matrix) with one row for each crossing (1, 2 and 3 in the figure)'
          + ' and one column for each piece (a, b and c):'
          + ' in each row, write 2 for the piece passing over, −1 for each of the two pieces cut underneath, and 0 for any other piece.',
        'For the overhand shape, removing the last row and the last column leaves two rows, “2, −1” and “−1, 2”.',
        'Multiply the top-left and bottom-right numbers and subtract the product of the top-right and bottom-left:'
          + ' the determinant is 2×2 − (−1)×(−1) = 3.'] },
      { type: 'p', sentences: ['The check does not consider friction, short tails pulling out, or whether the main loop stays open.'] }
    ]],
    ref14Body: [[
      { type: 'p', sentences: ['米国山岳会の記事が、事故報告集の2020年版にある事例を取り上げています。',
        '岩場で、クライマーが体にロープをつなぐ結び目が、最後まで結ばれておらず、結び目が抜けて、クライマーが亡くなりました。',
        '記事によると、使われていた結び方は、もやい結びに、ヨセミテ・フィニッシュという仕上げを足したものでした。',
        'この事故の原因は、結びの種類ではなく、最後まで結んでいなかったことです。'] },
      { type: 'p', sentences: ['記事によると、クライマーは、ロープを持って支える役の相手に、結び目は大丈夫だと伝えました。',
        '相手は結び目を確かめませんでした。',
        '相手はその結びをよく知らなかった、とも書かれています。'] },
      { type: 'p', sentences: ['記事が教訓に挙げているのは、結び目を目で見て、手でさわって確かめること、相手が慣れた人でも思い込まないことです。',
        'このツールで覚えられるのは、図の上で見る所までです。',
        '実物の結び目は、自分の目と手で確かめてください。',
        'このツールは、体にロープをつなぐ結び方を扱いません。'] }
    ], [
      { type: 'p', sentences: ['An American Alpine Club article covers an incident from the 2020 accident reports.',
        'On rock, the tie-in knot that held the climber to the rope was not finished; the knot came undone and the climber died.',
        'The article notes that the knot used was a bowline with a Yosemite finish.',
        'The cause was not the choice of knot but that it had not been finished.'] },
      { type: 'p', sentences: ['According to the article, the climber told the belayer that the knot was fine.',
        'The belayer did not check the knot.',
        'The article also notes that the belayer was not familiar with that knot.'] },
      { type: 'p', sentences: ['The article draws two lessons: check the knot visually and by hand, and do not assume even when the partner is experienced.',
        'This tool teaches only what the diagram can show.',
        'Check real knots with your own eyes and hands.',
        'This tool does not cover tying rope to a body.'] }
    ]],
    ref15Body: [[
      { type: 'p', sentences: ['米国ポートランド市の防災ボランティア向けの手引きは、覚える結びを8つにしぼっています。',
        '多くの種類を知るより、少ない結びを、緊張した場面でも正しく結べるほうがよい、という考えです。'] },
      { type: 'p', sentences: ['英国スカウト協会の手引きは、もやい結びを、目を閉じても結べるように覚えるよう書いています。',
        '海上自衛隊の佐世保教育隊の広報も、まず正しく結べるようになってから、時間内に結ぶ練習をする、と紹介しています。'] },
      { type: 'p', sentences: ['沼津市、横浜市泉区、藤沢市消防局、神奈川県のサイトにある資料と、米国ポートランド市の手引きの5つを並べました。',
        '5つすべてに出てくる結びは、もやい結びと巻き結びの2つです。',
        '本結びは4つに出てきます。'] },
      { type: 'p', sentences: ['羽根田治『アウトドア・ロープワーク』も、覚える結びを絞ることをすすめています（P84）。',
        '「広く浅く」ではなく「狭く深く」、少数精鋭主義で、よく使う結びを確実に結べるようにする、という考え方です。',
        '『写真と図で見るロープとひもの結び方大全』も、釣りの結びについて、正確に結ぶには、知っている結び方を増やすより、1つの結び方をくり返し練習するほうがよい、と書いています（P98）。',
        '関忠志『ロープむすび』も、本に載せた程度の基本の結びを、まず正確に身につけてから、応用に進んでほしい、と書いています（おわりに）。'] },
      { type: 'p', sentences: ['このツールが1手ずつ扱う結びを、もやい結び・本結び・ハンドカフノットの3つにしぼっているのも、同じ考えからです。'] }
    ], [
      { type: 'p', sentences: ['Portland’s neighborhood emergency team manual limits the knots to learn to eight.',
        'The idea is that fewer knots, tied correctly under stress, beat a long list only half remembered.'] },
      { type: 'p', sentences: ['The UK Scout Association’s guide says a bowline should be learnable with eyes closed.',
        'A newsletter from the JMSDF Sasebo training unit also describes practicing to tie correctly first, then to tie against the clock.'] },
      { type: 'p', sentences: ['We lined up Numazu City, Yokohama Izumi Ward, Fujisawa fire brigade, the Kanagawa Prefecture source, and Portland’s manual.',
        'The two knots that appear in all five are the bowline and the clove hitch.',
        'The square knot appears in four of them.'] },
      { type: 'p', sentences: ['Osamu Haneda, Outdoor Ropework (1990), p.84, also suggests limiting the knots to learn.',
        'The idea is “narrow and deep” rather than “broad and shallow” — a small roster, learned well enough to tie confidently when it matters.',
        'A Japanese book, Rope and Cord Knots in Photos and Diagrams, p.98, also says of fishing knots that to tie them accurately,'
          + ' it is better to practice one knot thoroughly than to add more knots to what you know.',
        'A Japanese book, Rope Knots by Tadashi Seki (1974), likewise hopes in its afterword that readers will first master the basic knots it covers accurately,'
          + ' and only then move on to applications.'] },
      { type: 'p', sentences: ['This tool keeps its step-by-step knots to three, the bowline, the square knot, and the handcuff knot, for the same reason.'] }
    ]],
    ref16Body: [[
      { type: 'p', sentences: ['余りをどれだけ残すかは、資料によって違います。'] },
      { type: 'p', sentences: ['沼津市の資料は、15cm以上としています。',
        '藤沢市消防局の訓練資料は、ロープの直径の15倍以上（太さ12mmなら18cm）としています。',
        '神奈川県のサイトにある資料は、ひと結びという結びでは、最低10cmとし、短すぎると信頼性が下がると書いています。'] },
      { type: 'p', sentences: ['米国ポートランド市の防災ボランティア向けの手引きは、平たいひもをつなぐ結びで、余りを3インチ（約7.6cm）以上残すとしています。',
        '理由は、結び目がすべっていないかを見て確かめるためです。'] },
      { type: 'p', sentences: ['どの数も、その資料が扱うロープと場面についての決まりです。',
        'もやい結びなら何cm、と1つに決められる数ではありません。',
        'どの資料も、余りを決まった長さより短くしないよう求めています。'] }
    ], [
      { type: 'p', sentences: ['Sources differ on how much tail to leave.'] },
      { type: 'p', sentences: ['Numazu City says at least 15\u00a0cm.',
        'Fujisawa fire brigade’s training material says at least fifteen\u00a0times the rope diameter (18\u00a0cm for a 12-mm rope).',
        'A Kanagawa Prefecture source, for the overhand knot, gives at least 10\u00a0cm, noting that a shorter tail is less reliable.'] },
      { type: 'p', sentences: ['Portland’s neighborhood emergency team manual, for a flat-tape join, asks for at least three\u00a0inches (about 7.6\u00a0cm).',
        'The reason given is to let a visual check catch any slipping.'] },
      { type: 'p', sentences: ['Each number is a rule for the rope and setting that the source covers.',
        'There is no single answer like “X cm for a bowline.”',
        'All of the sources say not to let the tail fall below their stated length.'] }
    ]],
    ref17Body: [[
      { type: 'p', sentences: ['ここでは、ロープメーカー（テザック）の製品案内の表から、素材ごとの性質を拾います。'] },
      { type: 'term', term: 'クレモナ', sentences: ['ビニロンにポリエステルを混ぜた糸のロープです。',
        'すべりにくく、この表では、水を吸うと硬くなるとされています。'] },
      { type: 'term', term: 'ナイロン', sentences: ['衝撃をよく吸収し、伸びても元にもどりやすい素材です。',
        'この表では、濡れたときの強さは劣るとされています。'] },
      { type: 'term', term: 'ポリエステル', sentences: ['すり減りに強く、濡れても強さが落ちにくいとされています。',
        '屋外の日ざしや雨にも強いとされています。'] },
      { type: 'term', term: 'マニラ麻', sentences: ['すべりにくい天然繊維で、土にかえるとされています。',
        'この表では、重い素材と書かれています。'] },
      { type: 'p', sentences: ['日ざしに強いとされる素材でも、紫外線で少しずつ傷みます。',
        '直射日光を避けて保管するように書かれています。',
        '1つのメーカーの表なので、ほかの品にそのまま当てはまるとは限りません。',
        'クレモナ・テトロンは商品名です。'] }
    ], [
      { type: 'p', sentences: ['This card draws properties by material from a Tesac product brochure.'] },
      { type: 'term', term: 'Kuremona', sentences: ['A yarn made from vinylon blended with polyester.',
        'Low slip; the table notes it becomes stiff when it absorbs water.'] },
      { type: 'term', term: 'Nylon', sentences: ['Absorbs shock well and recovers after stretching.',
        'The table notes its wet strength is lower than dry strength.'] },
      { type: 'term', term: 'Polyester', sentences: ['Resistant to abrasion; the table notes its strength holds up when wet.',
        'Described as resistant to sun and rain outdoors.'] },
      { type: 'term', term: 'Manila hemp', sentences: ['A natural fiber with low slip that is noted as biodegradable.',
        'The table notes it is heavy.'] },
      { type: 'p', sentences: ['Even materials described as sun-resistant degrade gradually under ultraviolet light.',
        'The brochure asks that ropes be stored out of direct sunlight.',
        'These are one manufacturer’s figures; other products may differ.',
        'Kuremona and Tetoron are brand names.'] }
    ]],
    ref18Body: [[
      { type: 'p', sentences: ['米国ポートランド市の防災ボランティア向けの手引きは、救助用のロープの手入れと点検をこう書いています。'] },
      { type: 'p', sentences: ['ロープを踏まない。',
        '土や砂が中に入り、ロープを傷めます。',
        '藤沢市消防局の資料も、踏みつけたり引きずったりしないよう書いています。'] },
      { type: 'p', sentences: ['電池、石油製品、薬品と同じ場所にしまわない。'] },
      { type: 'p', sentences: ['つやのある所、太さの変わった所、中の芯が見える所、けば立ちの目立つ所を探す。',
        '素手でゆっくりしごいて、太さ、手ざわり、硬さの変わる所を探す。',
        '少しでも疑いがあれば、使うのをやめる。'] },
      { type: 'p', sentences: ['オーストラリアのニューサウスウェールズ州の手引きは、繊維のロープをきれいで乾いた状態に保ち、熱や薬品から離し、直射日光を避けて保管するよう書いています。'] },
      { type: 'p', sentences: ['3本の束をより合わせたロープには芯が無いので、芯が見えるという見方は当てはまりません。'] }
    ], [
      { type: 'p', sentences: ['Portland’s neighborhood emergency team manual describes care and inspection of a rescue rope as follows.'] },
      { type: 'p', sentences: ['Do not step on the rope.',
        'Dirt and grit worked into the rope will damage it.',
        'The Fujisawa fire-brigade material also says not to tread on or drag the rope.'] },
      { type: 'p', sentences: ['Do not store the rope with batteries, petroleum products, or chemicals.'] },
      { type: 'p', sentences: ['Look for shiny patches, places where the thickness changes, exposed core, and marked fuzzing.',
        'With bare hands, slowly run along the rope to find changes in thickness, feel, and stiffness.',
        'At any doubt, take the rope out of service.'] },
      { type: 'p', sentences: ['The New South Wales (Australia) manual asks readers to keep fiber ropes clean and dry.',
        'It also says to keep them away from heat and chemicals, and out of direct sunlight.'] },
      { type: 'p', sentences: ['A three-strand twisted rope has no separate core, so the “exposed core” sign does not apply.'] }
    ]],
    ref19Body: [[
      { type: 'p', sentences: ['ここに書くのは、英語版Wikipediaの記述による話です。'] },
      { type: 'p', sentences: ['パラコードは、編んだ皮の中に、芯の糸が入っているひもです。',
        '米軍の規格でタイプIIIと呼ばれる種類は、切れずに耐える力の最低の値が550ポンド（約250kg）と決められていました。',
        '「550コード」という呼び名は、ここから来ています。'] },
      { type: 'p', sentences: ['規格の表では、タイプIIIの芯は7〜9本です。',
        '市販品は7本のものがいちばん多い、とされます。',
        'もとの規格は、1997年の改訂で新しい設計には使われず、交換用だけに使われるようになりました。',
        '似たひもはポリエステルなどでも作られています。',
        '名前だけでは、素材や作りはわかりません。'] },
      { type: 'p', sentences: ['550ポンドは、規格が納入品に求める最低の値です。',
        '人の体重を預けてよいという意味ではありません。'] }
    ], [
      { type: 'p', sentences: ['The description here is based on the English Wikipedia article.'] },
      { type: 'p', sentences: ['Paracord is a cord with a braided sheath covering an inner bundle of yarn.',
        'The US military Type III standard set the minimum breaking force at 550\u00a0pounds (about 250\u00a0kg).',
        '“550\u00a0cord” comes from that figure.'] },
      { type: 'p', sentences: ['The table lists seven to nine inner yarns for Type III.',
        'The seven-yarn version is said to be the most common in stores.',
        'Since the 1997 revision, the specification has been inactive for new design and is kept only for replacement purposes.',
        'Similar cords are made in other materials such as polyester.',
        'The name alone does not reveal the material or build.'] },
      { type: 'p', sentences: ['550\u00a0pounds is the minimum breaking force the specification requires at delivery.',
        'It is not a license to hang a person from it.'] }
    ]],
    ref32Body: [[
      { type: 'p', sentences: ['キープ（khipu）は、アンデスで使われた、ひもと結び目の記録です。',
        'いちばん多く使われたのはインカ帝国の時代で、領土はいまのエクアドルからチリまで広がっていました。',
        'キープは、ペルーの海岸の遺跡のほか、チリ北部のアリカでも見つかっています。'] },
      { type: 'p', sentences: ['太い主ひもから細いひもが何本も下がり、下がったひも1本が1つの数を表します。',
        '主ひもに近い段ほど大きな位で、いちばん遠い段が一の位です。',
        '十の位より上は、ひと結びの数で数字を表します。',
        '一の位は、ひもを何回か巻いた長い結びで、巻いた回数で数を表します。',
        '1だけは別の形の結びで表します。',
        '結び目のない段は0です。'] },
      { type: 'p', sentences: ['この読み方は、1912年にロックが、アメリカ自然史博物館のキープで確かめました。',
        '上に通したひもの数が、下がったひもの数の合計になっていたからです。'] },
      { type: 'p', sentences: ['色やひもの撚りにも意味があったと考えられていますが、まだ読み解けていません。',
        '言葉や物語まで記録したのかどうかは、いまも研究が続いています。'] },
      { type: 'p', sentences: ['キープの十の位より上の結び（overhand knot）は、ロープワークで止め結び（ひと結び）と呼ぶ結びと同じ名前です。'] }
    ], [
      { type: 'p', sentences: ['A khipu is a record made of cords and knots, used in the Andes.',
        'It was used most in the time of the Inka Empire, whose lands stretched from present-day Ecuador to Chile.',
        'Khipus have been found at coastal sites in Peru, and also at Arica in northern Chile.'] },
      { type: 'p', sentences: ['Many thin cords hang from a thick main cord, and each hanging cord holds one number.',
        'Rows nearer the main cord hold larger places; the row farthest from it holds the ones.',
        'From the tens upward, a digit is the number of single knots in its row.',
        'In the ones row, a long knot is wound several times, and the number of turns gives the digit.',
        'Only 1 is shown by a knot of another shape.',
        'A row with no knot means 0.'] },
      { type: 'p', sentences: ['In 1912, Locke confirmed this reading on khipus at the American Museum of Natural History.',
        'The number on a cord tied across the top matched the total of the hanging cords.'] },
      { type: 'p', sentences: ['Colors and the twist of the cords are thought to have carried meaning too, but they have not been read yet.',
        'Whether khipus also recorded words or stories is still being studied.'] },
      { type: 'p', sentences: ['The knot used from the tens upward is called an overhand knot, the same name as the overhand (stopper) knot in ropework.'] }
    ]],
    ref35Body: [[
      { type: 'p', sentences: ['何本かのひもを横に並べ、上から下へたどりながら、となり合う2本を交差させていったものを、数学では組みひもと呼びます。',
        'ひもは途中で上へ戻らず、交差するたびに、どちらのひもが上を通るかを記録します。',
        '1925年、アルティンは組みひもを記号の列で書き表し、組みひも群として計算できる形に整えました。',
        '左から1本目と2本目の交差を σ1、上下を逆にした交差を σ1⁻¹ と書き、2本目と3本目なら σ2 です（どちらを上とするかは本によって違います）。'] },
      { type: 'p', sentences: ['組みひもの上の端と下の端を、同じ位置どうしでつなぐと、閉じた輪ができます。',
        'これを組みひもの閉包といい、結び目や、何本かの輪がからみ合った絡み目になります。',
        '1923年にアレクサンダーは、どんな結び目や絡み目も、ある組みひもの閉包として表せることを示しました。',
        'たとえば、2本のひもを同じ上下で3回交差させて閉じると、三葉結び目になります。',
        '結び目を組みひもで表すのに要る、いちばん少ないひもの本数は、三葉結び目では2本、8の字結び目では3本です。'] },
      { type: 'p', sentences: ['飾り結びの一種で、英語では Turk\'s head と呼ばれる結びは、数学では、3本以上のひもを上と下が交互になるように交差させた組みひもの、上の端と下の端をつないだ形として表されます。',
        '3本のひもでは σ1σ2⁻¹ のくり返しになり、三つ編みに似た模様になります。',
        '3本のひもで2回くり返すと8の字結び目になります。'] },
      { type: 'p', sentences: ['もやい結びは両端が開いたひもなので、そのままでは数学の結び目ではありません。',
        '両端のつなぎ方によって別の結び目になるため、もやい結びを組みひもで書くには、まずつなぎ方を決める必要があります。',
        '「手順で結ぶ」タブで交点ごとに上と下を順に読んでいくのは、組みひもで交差を上から順に書いていくのと似た読み方です。',
        'もやい結びを数学で見るとほどける理由は、カード38「もやい結びをトポロジーで見る」にあります。'] }
    ], [
      { type: 'p', sentences: ['In mathematics, a braid is made by setting several strands side by side and,'
        + ' following them from top to bottom, crossing neighboring pairs.',
        'A strand never turns back up, and at each crossing you record which strand passes over.',
        'In 1925, Artin wrote braids as strings of symbols and set them up for calculation as the braid group.',
        'A crossing of the first and second strands from the left is written σ1, the same crossing with over and under swapped is σ1⁻¹,'
          + ' and for the second and third strands it is σ2 (books differ on which strand counts as over).'] },
      { type: 'p', sentences: ['Joining the top end of each strand to the bottom end in the same position gives closed loops.',
        'This is called the closure of the braid, and it is a knot, or a link of several loops tangled together.',
        'In 1923, Alexander showed that every knot or link is the closure of some braid.',
        'For example, crossing two strands three times the same way and closing them gives the trefoil knot.',
        'The fewest strands needed to write a knot as a braid are two for the trefoil knot and three for the figure-eight knot.'] },
      { type: 'p', sentences: ['A decorative knot called the Turk\'s head in English is described in mathematics as the closure of a braid'
        + ' in which three or more strands cross with over and under in turn.',
        'With three strands it is σ1σ2⁻¹ repeated, a pattern that looks like a plait.',
        'Repeating it twice with three strands gives the figure-eight knot.'] },
      { type: 'p', sentences: ['A bowline has two open ends, so as it stands it is not a knot in the mathematical sense.',
        'Joining the ends in different ways gives different knots, so to write a bowline as a braid you must first decide how to join the ends.',
        'Reading over and under crossing by crossing in the Steps tab is similar to writing down a braid\'s crossings from the top.',
        'Why a bowline comes undone when seen mathematically is explained in card 38, “The bowline seen through topology”.'] }
    ]],
    ref37Body: [[
      { type: 'p', sentences: ['Day098 Ops\u00a0Loadout は、緊急脱出キットの中身を、型ごとの装備の例で比べるツールです。',
        'その装備の例のうち11の型に、ロープかパラコードが入っています。',
        '用途の欄には、荷物の固定、タープの設営、修理などが書かれています。'] },
      { type: 'p', sentences: ['一方で、米国の Ready.gov、英国政府、米国と英国の赤十字の非常用品の一覧には、ロープは載っていません。'] },
      { type: 'p', sentences: ['ロープを持っていても、結べなければ使えません。',
        '結べたかどうかは、結び目を見て確かめられなければわかりません。',
        'このツールでは、もやい結びを1手ずつ結び、交点の上下で確かめる練習ができます。'] },
      { type: 'p', sentences: ['パラコードの作りはカード19に、しまい方と傷みの見つけ方はカード18にあります。'] }
    ], [
      { type: 'p', sentences: ['Day098 Ops\u00a0Loadout is a tool that compares what goes into an emergency escape kit, using sample loadouts for each type.',
        'Eleven of those types include rope or paracord.',
        'Their purpose fields list uses such as securing loads, pitching a tarp, and repairs.'] },
      { type: 'p', sentences: ['By contrast, the emergency kit lists from Ready.gov in the US, the UK government,'
        + ' and the American and British Red Cross do not include rope.'] },
      { type: 'p', sentences: ['Having a rope is no use if you cannot tie it.',
        'And you cannot tell whether a knot is tied unless you can check it by looking at it.',
        'In this tool you can practice tying a bowline one step at a time and checking it by the over and under at each crossing.'] },
      { type: 'p', sentences: ['Card 19 covers how paracord is made, and card 18 covers storing a rope and spotting damage.'] }
    ]],
    ref38Body: [[
      { type: 'p', sentences: ['結び目の数学（トポロジー）では、ひもを切らずに曲げたり伸ばしたりして移り合う形を、同じものとみなします。',
        'ただし、数学でふつう結び目と呼ぶのは、ひもの両端をつないだ閉じた輪です。',
        '両端が開いたひもは、端を結び目の中から引き抜いて戻せるので、どんな結び方をしても、まっすぐな1本と区別されません。',
        'つまり、両端が開いたままのもやい結びは、数学ではほどけます。'] },
      { type: 'p', sentences: ['両端をつないで閉じた輪にすると、はじめて結び目として名前を付けられますが、どこを通してつなぐかで別の結び目になります。'] },
      { type: 'p', sentences: ['実物のもやい結びが引っぱられても形を保ちやすいのは、ロープどうしの摩擦と、曲がって巻き付いた締まった形があるからです。',
        '『写真と図で見るロープとひもの結び方大全』も、いくつかの単純な手順を重ねて結び目を作るのは、何よりも摩擦を生むためだ、と書いています（P16）。',
        'もやい結びには1本のロープがほかの2本に巻き付く所があり、張力と曲がりと摩擦から、そこがすべるかどうかを調べた研究もあります。',
        '交点の上下の並びだけでは、実物の結びが形を保つかどうかまでは決まりません。'] },
      { type: 'p', sentences: ['このツールのフリーハンドの判定は、両端を遠くへ引っぱり、端は結び目の中を通り抜けない、と約束して、閉じた輪と同じに扱っています。',
        '手順タブで交点ごとに読む上と下も、この数学の判定の材料で、摩擦や締まり具合は入っていません。',
        'ですから「結び目が残る」は、その結びが実物で役に立つという意味ではありません。'] },
      { type: 'p', sentences: ['両端をつないだ輪を組みひもで書く話は、カード35「組みひもの数学」にあります。'] }
    ], [
      { type: 'p', sentences: ['In the mathematics of knots (topology), shapes that can be turned into one another'
        + ' by bending and stretching the string without cutting it are considered the same.',
        'However, what mathematics usually calls a knot is a closed loop whose two ends are joined.',
        'A string with open ends can have its end pulled back out through the knot,'
          + ' so no matter how it is tied, it cannot be told apart from a straight piece.',
        'In other words, a bowline with both ends left open comes undone in mathematics.'] },
      { type: 'p', sentences: ['Only after joining the ends into a closed loop can it be named as a knot,'
        + ' and where the joining path runs decides which knot it becomes.'] },
      { type: 'p', sentences: ['A real bowline tends to keep its shape under load because of friction between the rope parts'
        + ' and its tight, curved, wrapped shape.',
        'A Japanese book, Rope and Cord Knots in Photos and Diagrams, p.16, also says that the main reason'
          + ' for building a knot from a few simple moves is to create friction.',
        'In a bowline, one part of the rope wraps around two others, and there is research on whether that part slips,'
          + ' based on tension, bending, and friction.',
        'The over-and-under pattern of the crossings alone does not decide whether a real knot keeps its shape.'] },
      { type: 'p', sentences: ['The freehand check in this tool assumes that both ends are pulled far away and never pass back through the knot,'
        + ' and treats the string the same as a closed loop.',
        'The over and under you read at each crossing on the Steps tab are also material for this mathematical check,'
          + ' and they do not include friction or how tight the knot is.',
        'So “a knot remains” does not mean that the knot is useful with real rope.'] },
      { type: 'p', sentences: ['How a joined loop can be written as a braid is covered in card 35, “The mathematics of braids”.'] }
    ]],
    ref27Body: [[
      { type: 'p', sentences: ['江戸時代には、罪人を縄で縛って捕らえ、護送していたとされます。',
        '同じころの刑罰の手鎖は、鉄の道具の中央に紙を貼り、役人が印を押して封印しました。',
        '世界大百科事典とブリタニカ国際大百科事典によると、100日の手鎖は1日おき、30日と50日の手鎖は5日目ごとに、封印を改めました。',
        '封は、外されたらわかるようにするもので、それを決まった日に確かめる仕組みだと読むこともできます。'] },
      { type: 'p', sentences: ['日本弁護士連合会の報告書によると、明治5年の監獄則で本縄が廃止され、西洋の金属の手錠が使われるようになりました。',
        '米国では、1862年に、太さの違う手首や足首に合わせられる手かせの特許が出ています。',
        '1879年には、Towerらが、止め金を道具で押し戻されないようにする錠の特許を取っています。',
        '1912年には、Carneyの手錠の特許が出ています。'] },
      { type: 'p', sentences: ['米国司法省の研究所（NIJ）の規格（1982年）は、二重ロックを、それ以上閉じないようにする仕組みと定め、かかっているかを目で確かめる試験を決めています。',
        '逃がさないことと、締めすぎないことを、同じ錠の部品で扱っていると読むこともできます。',
        '英語版Wikipediaによると、米国・英国・中南米のふつうの手錠の多くは同じ形の鍵で開き、護送で受け渡しやすくしています。',
        'そのかわり、鍵をだれが持っているかの管理が、錠の強さと同じくらい大事になると考えられます。'] },
      { type: 'p', sentences: ['日本の刑事施設の規則は、捕縄を使うときも、血液の循環を著しく妨げないよう留意しなければならない、と定めています。',
        'いまの日本では、不法に人を逮捕・監禁することは、刑法220条の罪です。'] }
    ], [
      { type: 'p', sentences: ['In the Edo period, offenders are said to have been bound with rope when they were caught and when they were escorted.',
        'In the same era, tegusari, iron manacles used as a punishment, were sealed:'
          + ' paper was pasted over the middle and an official stamped it.',
        'According to two Japanese encyclopedias, the seal was inspected every other day for a 100-day sentence'
          + ' and every fifth day for 30- and 50-day sentences.',
        'A seal is there to show whether it has been removed, so this can be read as a system for checking it on set days.'] },
      { type: 'p', sentences: ['According to a report by the Japan Federation of Bar Associations,'
        + ' the prison rules of 1872 abolished formal rope binding, and metal handcuffs from the West came into use.',
        'In the US, an 1862 patent covered shackles that could be adjusted to fit wrists and ankles of different sizes.',
        'In 1879, Tower and a co-inventor received a patent for a handcuff lock whose catch cannot be forced back with an instrument.',
        'In 1912, a handcuff patent was issued to Carney.'] },
      { type: 'p', sentences: ['A 1982 standard from the US National Institute of Justice (NIJ) defines a double lock as a mechanism'
        + ' that stops the cuff from closing any further, and sets a test that checks by eye whether it is engaged.',
        'This can be read as one set of lock parts handling both keeping a person held and not tightening too far.',
        'According to English Wikipedia, most standard handcuffs in the US, the UK and Latin America open with the same type of key,'
          + ' which makes it easier to hand prisoners over during transport.',
        'In return, keeping track of who holds the keys may matter as much as the strength of the lock.'] },
      { type: 'p', sentences: ['A Japanese regulation for penal institutions requires care, when rope restraints are used,'
        + ' not to seriously restrict blood circulation.',
        'In Japan today, unlawfully arresting or confining a person is a crime under Article 220 of the Penal Code.'] }
    ]],
    ref36Body: [[
      { type: 'p', sentences: ['縄の結び方で物事を伝え、覚えておく方法を、結縄（けつじょう）と呼びます。',
        '中国の古典『易経』には、大昔は縄を結んで世を治め、のちに聖人が文字の記録に替えた、という一文があります。',
        'これは言い伝えで、実際の使い方を示す記録ではありません。'] },
      { type: 'p', sentences: ['日本では、沖縄の藁算（わらざん）が、結縄の例として知られています。',
        '琉球王府の時代から明治のころまで、読み書きのできない人たちが、数量の記録に使いました。',
        '税として納める物の量や、取引や荷物の受け渡しを記録しました。',
        'わらの本数や長さ、結び目の数を組み合わせて、数を表します。',
        '1857年にできた八重山の役所の決まりにも、布の割り当てを藁算で取らせておく、と書かれています。'] },
      { type: 'p', sentences: ['明治のころに田代安定が沖縄で集めた藁算は、いまも国立民族学博物館に残っています。',
        '結縄は、かつてアイヌ民族や本土でも使われましたが、いまも残るのは沖縄だけだとされています。',
        '糸満の綱引きでは、奉納するミキの量を記すために、今も藁算が作られています。'] },
      { type: 'p', sentences: ['結びは、物を留めるだけでなく、ほどかないかぎり残る印として、数の記録にも使われてきました。'] }
    ], [
      { type: 'p', sentences: ['Passing on and remembering things by the way cords are knotted is called ketsujō (knotted cords).',
        'The Chinese classic Yijing has a line saying that in high antiquity people governed by knotting cords,'
          + ' and that later sages replaced them with written records.',
        'This is a tradition, not a record of how cords were actually used.'] },
      { type: 'p', sentences: ['In Japan, the warazan of Okinawa is known as an example of knotted cords.',
        'From the time of the Ryukyu Kingdom until around the Meiji era, people who could not read or write used it to record quantities.',
        'It recorded the amounts of goods paid as tax, and trades and handovers of loads.',
        'Numbers are shown by combining the number and length of the straws and the number of knots.',
        'A set of rules for the Yaeyama office, compiled in 1857, also says that cloth allotments were to be taken down in warazan.'] },
      { type: 'p', sentences: ['Warazan collected in Okinawa by Tashiro Antei in the Meiji era are still kept at the National Museum of Ethnology.',
        'Knotted cords were once used by the Ainu and on the main islands of Japan too, but Okinawa is said to be the only place where they remain.',
        'At the tug-of-war in Itoman, warazan are still made to record the amount of miki dedicated as an offering.'] },
      { type: 'p', sentences: ['Knots have been used not only to hold things but also, since they stay until untied, as marks for recording numbers.'] }
    ]]
  };
  const ja = {}, en = {};
  Object.entries(entries).forEach(([key, pair]) => { ja[key] = pair[0]; en[key] = pair[1]; });
  Object.entries(sentencePairs).forEach(([key, pair]) => { ja[key] = Object.freeze(pair[0]); en[key] = Object.freeze(pair[1]); });
  Object.entries(bodyPairs).forEach(([key, pair]) => { ja[key] = Object.freeze(pair[0]); en[key] = Object.freeze(pair[1]); });
  const LANGS = Object.freeze(['ja', 'en']);
  const has = (key) => Object.hasOwn(ja, key) && Object.hasOwn(en, key);
  function t(key, values = {}, lang = 'ja') {
    const value = (lang === 'en' ? en : ja)[key];
    if (value === undefined) return key;
    if (Array.isArray(value)) return value.map((part) => typeof part === 'string' ? replace(part, values) : part);
    return replace(value, values);
  }
  function replace(value, values) {
    return value.replace(/\{([^}]+)\}/g, (match, name) => Object.hasOwn(values, name) ? String(values[name]) : match);
  }
  function crossingLine(pass, number, over, lang = 'ja') {
    return t(over ? 'crossingOver' : 'crossingUnder', {
      n: number, subject: t(pass.subjectKey, {}, lang), object: t(pass.objectKey, {}, lang)
    }, lang);
  }
  // The lines of one step. Crossings in a row whose lines would read the same in
  // both languages share one line ("crossings 3 and 4"). `of` gives, for each
  // item, the index of the line that names it.
  function crossingLines(items, lang = 'ja') {
    const groups = [], of = [];
    const same = (a, b) => a.over === b.over && LANGS.every(code => t(a.pass.subjectKey, {}, code) === t(b.pass.subjectKey, {}, code)
      && t(a.pass.objectKey, {}, code) === t(b.pass.objectKey, {}, code));
    items.forEach(item => {
      const last = groups.at(-1);
      if (last && same(last.items[0], item) && last.items.at(-1).number === item.number - 1) last.items.push(item);
      else groups.push({ items: [item] });
      of.push(groups.length - 1);
    });
    const lines = groups.map(({ items: [first, ...rest] }) => {
      if (!rest.length) return crossingLine(first.pass, first.number, first.over, lang);
      const numbers = [first, ...rest].map(item => item.number);
      const list = lang === 'en' ? `${numbers.slice(0, -1).join(', ')} and ${numbers.at(-1)}` : numbers.join('・');
      return t(first.over ? 'crossingsOver' : 'crossingsUnder', {
        list, subject: t(first.pass.subjectKey, {}, lang), object: t(first.pass.objectKey, {}, lang)
      }, lang);
    });
    return { lines, of };
  }

  function describeDisplay(state = {}, lang = 'ja') {
    const view = ['front', 'back', 'right', 'left', 'above', 'below', 'angled'].includes(state.view) ? state.view : 'front';
    const compare = state.tab === 'compare', keys = [];
    if (view === 'front') keys.push(state.touch ? 'statusFrontTouch' : 'statusFrontMouse');
    else if (view === 'back') keys.push('statusBack', compare ? 'statusCompare' : 'statusFrontWords');
    else if (view === 'angled') {
      keys.push('statusAngled');
      if (compare) keys.push('statusCompare');
      else if (state.numbers !== false && !state.tightened) keys.push('statusNumbers');
    } else keys.push('status' + view[0].toUpperCase() + view.slice(1));
    // Any crossing number the knots have (the handcuff knot has eight).
    const picked = Number.isInteger(state.picked) && state.picked >= 1;
    if (state.tightened) keys.push('statusTight');
    else if (state.spread) keys.push('statusSpread');
    else if (state.nearSide) keys.push('statusSide');
    else if (picked) keys.push(state.draw !== 'real' && ['front', 'back'].includes(view) ? 'statusCircled' : 'statusPicked');
    else if (state.notice === 'illust') keys.push('statusIllust');
    else if (state.notice === 'real') keys.push('statusReal');
    else if (state.notice === 'post') keys.push(state.postKey || 'statusPost');
    else if (state.notice === 'hidden') keys.push(compare ? 'statusHiddenCompare' : 'statusHiddenSteps');
    if (state.unavailable) keys.push('statusUnavailable');
    return keys.flatMap(key => t(key, { n: state.picked }, lang));
  }

  return Object.freeze({ ja: Object.freeze(ja), en: Object.freeze(en), LANGS, has, t, cards, genres, crossingLine, crossingLines,
    describeDisplay });
}));

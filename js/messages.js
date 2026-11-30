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
    intro1: ['ロープが交わる所でどちらが上を通るかを確かめながら、もやい結びを1手ずつ学ぶページです。',
      'Learn the bowline step by step while checking which rope passes over at each crossing.'],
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
    knotBowline: ['もやい結び', 'Bowline'],
    aboutKnot: ['この結びについて', 'About this knot'],
    aboutFeatures: ['特徴', 'Features'],
    aboutCautions: ['注意点', 'Cautions'],
    aboutUses: ['活用場面', 'Where it is used'],
    aboutReference: ['くわしくは座学で読む', 'Read more in Reference'],
    bowlineFeatures: [[
      'ロープの先に、引いても締まらないループを作る結びです。',
      '力がかかっても、ループの大きさは変わりません。', '力を抜けば、ほどきやすい結びです。',
      '日本の本では「結びの王様」（キング・オブ・ノット）と呼ばれることがあります。',
      '本がその特徴として挙げているのは、結ぶのも解くのも簡単、信頼性が高い、用途が広い、の3つです（羽根田治『アウトドア・ロープワーク』P15・P16）。',
      '同じ本には、もやい結びの仲間として、次の3つが紹介されています。',
      '引き解けもやい（スリップト・ボーライン）は、末端を引っ張るだけで解ける形です（P28）。',
      'なわもやい（ランニング・ボーライン）は、輪の大きさが自由に変わる結びで、ものを吊り下げるときに使われます（P34）。',
      '変形ボーラインは、ハーネスに結ぶとき、末端の処理を要らなくした結び方です（P30）。',
      'このツールでは、仲間の結びの結び方は書きません。'
    ], [
      'A bowline makes a fixed loop at the end of a rope.',
      'The loop keeps its size under load.', 'The knot is easy to untie after the load is removed.',
      'Japanese books sometimes call it the “king of knots.”',
      'Osamu Haneda, Outdoor Ropework (1990), lists three strengths on p.15–16: easy to tie and untie, reliable, and widely useful.',
      'The same book introduces three relatives of the bowline.',
      'The slipped bowline comes undone with just a pull on the end (p.28).',
      'The running bowline makes a loop whose size changes freely, and is used to hang things up (p.34).',
      'A modified bowline, used when tying into a harness, needs no separate finish for the end (p.30).',
      'This tool does not show how to tie these relatives.'
    ]],
    bowlineCautions: [[
      '力がかかっていないときや、力が繰り返しかかるときに、ゆるむことがあります。',
      '固定端が強く引かれているあいだは、結ぶこともほどくこともできません。',
      'よく似た別の形があります。', '結んだあとは、「見比べる」タブで形を比べてください。',
      'このページは、結びの形を学ぶためのものです。', '人の体や荷物を支える場面での安全は保証しません。'
    ], [
      'The knot can loosen when unloaded or repeatedly loaded.',
      'It cannot be tied or untied while the standing part is under strong tension.',
      'Some other forms look very similar.', 'After tying, compare the shape in the Compare tab.',
      'This page is for learning knot shapes.', 'It does not guarantee safety when supporting people or loads.'
    ]],
    bowlineUses: [[
      '船をつなぐロープの先を、杭や輪にかけるときに使います。',
      'ロープの先に作ったループを物に引っかけたり、木や柱に結び付けたりするときに使います。',
      '日本と米国の防災の資料でも、覚えておく結びとして挙げられています。'
    ], [
      'It is used to put the end of a mooring rope over a post or through a ring.',
      'The loop can be placed around an object or used to attach a rope to a tree or post.',
      'Preparedness materials in Japan and the United States also list it as a knot to learn.'
    ]],
    disabledNumbers: ['締め終えた形では、番号を出しません。', 'Numbers are hidden in the tightened form.'],
    disabledFallbackNumbers: ['締める前の形を使う表示では、番号を出しません。', 'Numbers are hidden when the open form is used for this step.'],
    sequenceTightHint: ['締め終えた形では、交点を選べません。', 'Crossings cannot be selected in the tightened form.'],
    sequenceFallbackHint: ['この表示では、交点を選べません。', 'Crossings cannot be selected in this view.'],
    disabledSpreadFlat: ['正面と裏では重なりを離せません。', 'Overlaps cannot be separated in front or back views.'],
    disabledSpreadTight: ['締め終えた形では重なりを離せません。', 'Overlaps cannot be separated in the tightened form.'],
    disabledSpreadFinal: ['最後の手順では、重なりを離せません。', 'Overlaps cannot be separated in the final step.'],
    disabledRotation: ['この端末では、正面と裏の図だけを表示します。', 'This device can show only front and back views.'],
    disabledTilt: ['これ以上は傾けられません。', 'The diagram cannot tilt any farther.'],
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
    first: ['最初へ', 'Start'],
    previous: ['前へ', 'Back'],
    next: ['次へ', 'Next'],
    play: ['続けて再生', 'Play through'],
    stop: ['止める', 'Stop'],
    guideInitial: ['初めは、もやい結びのできあがりの形を表示しています。', 'The completed open bowline is shown first.'],
    guideStart: ['「最初へ」を押すと、結ぶ前の形から1手ずつ進められます。', 'Press “Start” to follow each step from the beginning.'],
    ready: ['準備（手順は全部で5つ）', 'Preparation (5\u00a0steps follow)'],
    stepNumber: ['手順{n}／5', 'Step {n} of 5'],
    stepDone: ['「最初へ」で、もう一度はじめから見られます。', 'Press “Start” to begin again.'],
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
    viewAboveHint: ['見下ろす', 'Looking down'],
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
    labelFrontViewer: ['正面から見る人は、こちら側', 'A viewer at the front is on this side'],
    labelHold: ['持つ', 'Hold'],
    labelPull: ['引く', 'Pull'],
    labelTwist: ['ひねる', 'Twist'],
    labelFutureLoop: ['あとで大きなループになる所', 'This becomes the main loop'],
    differsLabel: ['上下が違う', 'Over and under differ'],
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
    referenceIntro1: ['結びの用語、もやい結びの長所と弱点、結び目理論とフリーハンドの判定、備えと封印の話を、7つのジャンルに分けました。',
      'Knot terms, bowline properties, knot theory and the Freehand check, and preparedness and seals are grouped into seven sections.'],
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
    knotAboutLine: ['特徴・注意点・役立つ場面', 'Traits, cautions, and situations where it helps']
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
      'Press “Back” to return to the open form and check each crossing.',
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
    step3Body: [['小さなループから出た動端を、画面の右側へ出します。', 'このとき、動端は固定端の下をくぐります（交点4）。'],
      ['Move the working end out of the small loop toward the right of the screen.',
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
      'しま模様のロープは、大きなループの画面の左側につながっています。',
      '両手を、互いに遠ざける方へ引いて、結び目を締めます。', '締めても、交点の重なり方は変わりません。'
    ], [
      'Hold the standing part with one hand.', 'With the other hand, hold the tail together with the striped rope beside it.',
      'That striped rope leads to the left side of the main loop on the screen.',
      'Pull your hands apart to tighten the knot.', 'The crossing order stays the same as the knot tightens.'
    ]],
    helpBody: [[
      '無地のロープが「固定端」です。', '結ぶあいだ動かさない長い側で、最後にここを引きます。',
      'しま模様で、先が矢じりの形のロープが「動端」です。', '結ぶときは、この端を動かします。',
      '札は、固定端の先から動端の先まで、ロープをたどった順に並んでいます。',
      'ループに通す動きは、「裏から表へ」「表から裏へ」と書いています。', '表は見ている人に近い側、裏は遠い側です。',
      '「内側」「外側」は、大きなループの内側と外側のことです。', '図は、結びを片側から見た1つの置き方です。',
      '同じ結びを裏から見ると、左右が入れ替わり、すべての交点の上下が逆に見えます。',
      '教える人と向かい合って結ぶと、裏から見た図と同じ見え方になります。',
      '左右を逆にして結んだ形（鏡写し）も、同じもやい結びです。',
      '資料によっては、動端を「端」、固定端を「元」と呼ぶこともあります。', '図では、ロープの長さを実物どおりには描いていません。'
    ], [
      'The plain rope is the standing part.', 'It is the long side kept still while tying and pulled at the end.',
      'The striped rope with an arrow-shaped tip is the working end.', 'Move that end while tying.',
      'The tiles follow the rope from the standing part to the working end.',
      'Passing through a loop is described from the farther side to the nearer side, or the reverse.',
      '“Inside” and “outside” refer to the main loop.', 'Each diagram shows one arrangement seen from one side.',
      'From the back, left and right swap and every over-and-under crossing looks reversed.',
      'Facing someone who is teaching you gives the same view as looking from the back.',
      'A bowline tied as a mirror image is still a bowline.',
      'Japanese sources may also call the working end “hashi” and the standing part “moto”.',
      'The diagram does not preserve the length of a real rope.'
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
    helpOpenTab: ['このタブを開く', 'Open this tab'],
    helpOpenTabLabel: ['{name}のタブを開く', 'Open the {name} tab'],
    helpCanSteps: ['もやい結びの手順を1手ずつ進め、交点の上下を文字と図で確かめられます。',
      'Follow each step of the bowline and check its crossings in words and diagrams.'],
    helpCanCompare: ['よく似た別の形と見比べ、上下が違う交点を確かめられます。',
      'Compare similar forms and check which crossings differ.'],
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
      '教える人と向かい合うと、この見え方になります。', '「正面」で初めの向きに戻ります。',
      '番号は、回しても同じ交点を指します。', '札の「上」「下」は、正面から見たときの上下です。',
      '札や「交点を選ぶ」の番号を押すと、その交点が目立ちます。',
      '「この交点を横から見る」を押すと、選んだ交点の重なりを横から確かめられます。',
      '「重なりを離す」は、ロープが重なって見える角度で間隔を広げる補助です。',
      '説明のための形で、実物の結びではロープどうしが触れています。',
      '「図の表示」の「描き方」を「実写風」にすると、ロープを丸みのある形で描きます。',
      '「イラスト風」にすると、切れ目で上下を示す図に戻ります。',
      '描き方は、図を回したり「最初へ」「正面」「裏」を押したりしても変わりません。',
      '「棒の表示」を入れると、大きなループを棒にかけた例を表示します。',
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
      'Press “Side view of this crossing” to inspect the selected overlap from the side.',
      '“Separate overlaps” spreads the ropes apart at angles where they look stacked.',
      'This is an explanatory view; in a real knot, the ropes touch.',
      'Set “Style” under “Display” to “Realistic” to draw the ropes as rounded cords.',
      'Set it to “Illustration” to show which rope passes under with gaps.',
      'The style stays the same when you rotate or press “Start”, “Front”, or “Back”.',
      'Turn on “Show post” to see the main loop placed over a post.',
      'Turn off “Crossing numbers” to hide the numbers on the diagram.', 'You can still select crossings with the tiles.',
      'Focus the diagram to rotate it with the arrow keys.', 'Home shows the front; End shows the back.',
      'Rotation is a visual aid.', 'With a screen reader, use the step text and crossing sequence to check the crossings.'
    ]],
    helpStepsBody: [[
      '初めは、締める前のもやい結びを表示しています。', '「最初へ」で、結ぶ前の形に戻ります。',
      '「次へ」で1手ずつ進み、「前へ」で戻ります。',
      '「続けて再生」で最後の手順まで進み、「止める」でその場で止まります。',
      '交点の番号と上下の列を、手順の文と見比べてください。'
    ], [
      'The open bowline is shown first, before tightening.', 'Press “Start” to return to the untied form.',
      'Press “Next” to advance one step or “Back” to go back.',
      '“Play through” runs to the last step; “Stop” pauses at the current position.',
      'Compare the crossing numbers and sequence with the step text.'
    ]],
    helpCompareBody: [[
      '「比べる相手」で、標準のもやい結びと比べる形を選びます。',
      '狭い画面では、図の上のボタンで標準と別の形を切り替えます。',
      '「交点を選ぶ」の番号を押すと、2つの図の同じ交点に印が付きます。',
      '正面では、上下が違う交点にも印が付きます。', '交点を選び、横からも重なりを確かめてください。'
    ], [
      'Use “Compare with” to choose a form to compare with the standard bowline.',
      'On a narrow screen, use the buttons above the diagram to switch between the standard and other form.',
      'Press a number under “Pick a crossing” to mark the same crossing in both diagrams.',
      'The front view also marks crossings whose over-and-under order differs.',
      'Select a crossing and inspect its overlap from the side as well.'
    ]],
    helpFreehandBody: [[
      '枠の中をなぞるか、マウスで押したまま動かすと、線を描けます。',
      '交点を押すと、上を通る線と下をくぐる線が入れ替わります。',
      '交点の番号のボタンでも、キーボードで上下を入れ替えられます。',
      '「1つ戻す」で直前の操作を取り消し、「全部消す」で線を消します。'
    ], [
      'Draw a line by dragging a finger or mouse inside the frame.',
      'Press a crossing to swap which strand passes over.',
      'The numbered crossing buttons also let you swap crossings with the keyboard.',
      '“Undo” reverses the last action; “Clear all” removes the line.'
    ]],
    helpReferenceBody: [[
      'ジャンルの見出しを押すと、中のカードの一覧が開きます。', 'カードの見出しを押すと、そのカードが開きます。',
      '「すべて開く」で、全部のカードをまとめて読めます。',
      'カードの番号は、READMEと対応する通し番号なので、飛び番になっています。',
      '数学的な結び目の考え方は、「結び目理論とフリーハンドの判定」のカード11で読めます。'
    ], [
      'Press a section heading to show its cards.', 'Press a card heading to open that card.',
      '“Open all” opens every card together.', 'Card numbers match the README, so there are gaps in the numbering.',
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
    { number: 20, genre: 'f', sources: false }, { number: 29, genre: 'g', sources: true }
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
    genreDLine: ['結び目理論の基本の考え方と、フリーハンドの判定のしくみと限界です。',
      'The basic idea of knot theory, and how the Freehand check works and where it stops.'],
    genreELine: ['結び目の確かめ方と、ロープを備えるときに知っておきたいことです。',
      'How to check a knot, and useful notes for keeping a rope ready.'],
    genreFLine: ['錠は人を止め、封は開けられたことを知らせます。', 'Locks block access, while seals indicate opening.'],
    genreGLine: ['結びの名前にまつわる話です。', 'Stories behind knot names.'],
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
    ref9Line: ['3つの選び方の8通りのうち、大きなループがそのまま残る形を表にしました。',
      'Among eight combinations of three choices, this table shows the ones that leave the main loop intact.'],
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
    sourceYamabooks: ['羽根田治『アウトドア・ロープワーク』山と溪谷社、1990年',
      'Osamu Haneda, Outdoor Ropework, Yama-to-Keikokusha, 1990 (Japanese)'],
    sourceCowboy: ['英語版Wikipedia「Cowboy bowline」', 'English Wikipedia: Cowboy bowline'],
    sourceEnWikiBowline: ['英語版Wikipedia「Bowline」', 'English Wikipedia: Bowline'],
    sourceAac: ['米国山岳会の事故報告集の記事', 'American Alpine Club accident report'],
    sourceScout: ['英国スカウト協会の手引き', 'UK Scout Association guide'],
    sourceSasebo: ['海上自衛隊佐世保教育隊の広報', 'JMSDF Sasebo training unit newsletter'],
    sourceTesac: ['テザックの製品案内', 'Tesac product brochure'],
    sourceNsw: ['オーストラリアNSW州の手引き', 'New South Wales (Australia) manual'],
    sourceParacord: ['英語版Wikipedia「Parachute cord」', 'English Wikipedia: Parachute cord']
  });
  const bodyPairs = {
    ref1Body: [[
      { type: 'p', sentences: ['★は、このツールで使う呼び名です。',
        'このツールの図での場所は、「図の読み方と呼び名」のカード5で示します。',
        '図のラベルと線をたどると、その呼び名が指す場所を確かめられます。'] },
      { type: 'term', term: '★動端（working end）', sentences: ['結ぶときに動かす側の、ロープの先です。',
        '「端」と書く資料もあります。',
        '羽根田治『アウトドア・ロープワーク』は、結びを作るために使う一端を「手」と呼ぶ資料もある、と書いています（P54）。'] },
      { type: 'term', term: '★固定端（standing part）', sentences: ['結ぶあいだ動かさない、長い側です。', '「元」と書く資料もあります。'] },
      { type: 'term', term: '★余り（tail）', sentences: ['結び終わったあと、結び目から出ている動端の残りです。'] },
      { type: 'term', term: 'バイト（bight）', sentences: ['ロープの途中を、交わらせずにU字に折り返した形です。',
        '日本語の本では「曲り」とも呼ばれます。'] },
      { type: 'term', term: 'ループ（loop）', sentences: ['ロープが自分自身と交わってできる輪です。', 'どちらが上でも、ループです。'] },
      { type: 'term', term: '★小さなループ', sentences: ['もやい結びで、はじめに固定端の途中に作る輪です。'] },
      { type: 'term', term: '★大きなループ（eye）', sentences: ['結んでできた、大きさの変わらない輪です。',
        '日本語の本では「目」（アイ）とも呼ばれます。'] },
      { type: 'term', term: '★交点（crossing）', sentences: ['ロープが重なって交わる所です。', '「交点」は、このツールでの呼び名です。'] }
    ], [
      { type: 'p', sentences: ['A star marks a term used in this tool.',
        'See card 5 under “Reading the diagrams” for where each term sits in the diagram.',
        'Follow each label and its line to find the part it names.'] },
      { type: 'term', term: '★ Working end', sentences: ['The tip moved while tying.',
        'Some Japanese sources call it “hashi”.',
        'Osamu Haneda, Outdoor Ropework (1990), p.54, notes that the end used for tying is also called “te” (hand) in some Japanese sources.'] },
      { type: 'term', term: '★ Standing part', sentences: ['The long section kept still while tying.',
        'Some Japanese sources call it “moto”.'] },
      { type: 'term', term: '★ Tail', sentences: ['The remaining working end beyond the finished knot.'] },
      { type: 'term', term: 'Bight', sentences: ['A U-shaped bend that does not cross itself.',
        'Some Japanese books also call it “magari” (bend).'] },
      { type: 'term', term: 'Loop', sentences: ['A curve in the rope that crosses itself.', 'Either strand can be on top.'] },
      { type: 'term', term: '★ Small loop', sentences: ['The loop first made in the standing part when tying this bowline.'] },
      { type: 'term', term: '★ Main loop (eye)', sentences: ['The fixed loop formed by the finished knot.',
        'Some Japanese books also call it “me” (eye).'] },
      { type: 'term', term: '★ Crossing', sentences: ['A place where the rope crosses itself.', 'This is the term used in this tool.'] }
    ]],
    ref5Body: [[{ type: 'p', sentences: [
      '無地のロープが、固定端です。', 'しま模様で、先が矢じりの形のロープが、動端です。',
      '結び終わったあと、結び目から出ている動端の残りが、余りです。',
      '固定端の途中に作る輪が小さなループ、できあがりの輪が大きなループです。'
    ] }], [{ type: 'p', sentences: [
      'The plain rope is the standing part.', 'The striped rope with an arrow-shaped tip is the working end.',
      'The end left beyond the finished knot is the tail.',
      'The small loop is first made in the standing part; the main loop is the finished loop.'
    ] }]],
    ref6Body: [[{ type: 'p', sentences: [
      '交点では、切れ目のあるロープが下をくぐっています。', '番号は、手順で交点ができる順に付けています。',
      '回した図でも、番号は同じ交点を指します。', '裏から見ると、左右が入れ替わり、交点の上下も逆に見えます。',
      '札と手順の文は、いつも正面での上下を示します。'
    ] }], [{ type: 'p', sentences: [
      'At a crossing, the rope with a gap passes under.', 'Numbers follow the order in which the crossings are made.',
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
    ref20Body: [[], []],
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
        'このツールでは、もやい結びだけを手順で扱います。', 'ほかの結びは、形も結び方も書きません。'] },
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
      { type: 'term', term: 'ホイッピング（whipping）', sentences: ['ロープの先がほつれないように、細いひもで巻いて留める方法です。'] }
    ], [
      { type: 'p', sentences: ['Knots are grouped by what they do.',
        'This tool only follows the bowline step by step.',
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
      { type: 'term', term: 'Whipping', sentences: ['A method for binding the end of a rope with small line so that it does not fray.'] }
    ]],
    ref3Body: [[
      { type: 'p', sentences: ['結びを作る動きと、結びのようすを表す言葉です。',
        '続けて、ロープの作りの呼び名をまとめます。'] },
      { type: 'term', term: '形を整える（dressing）', sentences: ['結び目の各部分を、正しい形に並べ直すことです。',
        '締める前に行います。'] },
      { type: 'term', term: '締める（setting）', sentences: ['形を整えた結び目を、引いて締めることです。',
        '締め方がゆるいと、あとでゆるむことがあります。'] },
      { type: 'term', term: '引き解け（slipped）', sentences: ['最後に先を全部は引き抜かず、折り返したまま通しておく結び方です。',
        '力がかかっていなければ、先を引くとほどけます。',
        '羽根田治『アウトドア・ロープワーク』は、荷重がかかっているロープはボーラインで結べず、荷重がかかっているときは解けない、と書いています（P42）。'] },
      { type: 'term', term: '形が崩れる（capsize）', sentences: ['結び目が、別の形に変わってしまうことです。'] },
      { type: 'term', term: 'ゆるむ・すべる・ほどける', sentences: ['締まりが弱くなるのがゆるむ、ロープが結び目の中を動くのがすべる、結びがなくなるのがほどけるです。'] },
      { type: 'term', term: '張力（テンション）', sentences: ['ロープを引く向きにかかる力です。',
        '引く力がなくなると、ゆるむ結びがあります。'] },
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
        'When no load is on the rope, pulling the end unties the knot.',
        'Osamu Haneda, Outdoor Ropework (1990), p.42, notes that a bowline cannot be tied on a loaded rope and will not release while loaded.'] },
      { type: 'term', term: 'Capsize', sentences: ['A knot changing into a different shape.'] },
      { type: 'term', term: 'Loosen, slip, come untied',
        sentences: ['Loosen means the knot’s grip weakens.',
          'Slip means the rope moves through the knot and the end pulls through.',
          'Come untied means the knot is gone.'] },
      { type: 'term', term: 'Tension', sentences: ['The pulling force acting along a rope.',
        'Some knots loosen when the pull is removed.'] },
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
        '巻き結び、自在結び、南京結び、8の字結びなどです。',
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
        'Clove hitch, adjustable hitch, trucker’s hitch, and figure-eight knot are examples.',
        'This tool only names them; no shape or tying step is shown.'] }
    ]],
    ref8Body: [[
      { type: 'p', sentences: ['カウボーイ・ボーラインは、もやい結びとよく似た別の結びです。',
        '違いは、余りが大きなループの外側に出ていることです。'] },
      { type: 'p', sentences: ['見比べるタブで並べて見ると、交点の上下が違う所がわかります。',
        '下のボタンを押すと、同じ状態で「見比べる」タブへ移ります。'] }
    ], [
      { type: 'p', sentences: ['The cowboy bowline is a look-alike of the standard bowline.',
        'The difference is that the tail runs outside the main loop.'] },
      { type: 'p', sentences: ['The Compare tab shows them side by side so the differing crossings stand out.',
        'The button below opens the Compare tab in the same state.'] }
    ]],
    ref9Body: [[
      { type: 'p', sentences: ['もやい結びでは、3つの選び方があります。',
        '小さなループのひねり方、動端の通し方、固定端の回り方の3つです。',
        '2通りずつなので、合わせて8通りの形があります。'] },
      { type: 'p', sentences: ['図の上でたどったかぎりでは、大きなループがそのまま残るのは、小さなループを手順どおりにひねり、動端を手順どおりの側から入れたときと、両方を逆にしたときでした。',
        '固定端の回り方は2通りあるので、合わせて4通りです。',
        '片方だけを逆にすると、大きなループは開くと考えられます。',
        '実物では確かめていません。'] },
      { type: 'p', sentences: ['両方を逆にした2通りは、標準のもやい結び、またはカウボーイ・ボーラインを左右逆に結んだ形と読めます。',
        '下のボタンを押すと、小さなループを逆にひねった形と見比べるタブで並べて見られます。'] }
    ], [
      { type: 'p', sentences: ['A bowline involves three choices.',
        'Which way to twist the small loop, which side to pass the working end through, and which way to go around the standing part.',
        'Two options each give eight combinations in all.'] },
      { type: 'p', sentences: ['As far as the diagrams show, the main loop stays open in two cases.',
        'One is twisting the small loop and passing the working end as in the steps.',
        'The other is reversing both at once.',
        'Two ways to go around the standing part give four forms in total.',
        'Reversing only one of the two appears to open the main loop.',
        'We have not checked this with a real rope.'] },
      { type: 'p', sentences: ['The two “both reversed” forms read as a left–right mirror of the standard bowline or the cowboy bowline.',
        'The button below opens the Compare tab with the reversed small-loop form side by side.'] }
    ]],
    ref10Body: [[
      { type: 'p', sentences: ['このツールは、結びの形を学ぶためのものです。',
        '人の体や荷物を支える場面での安全は保証しません。',
        '実物の結びが正しく結べているかの最終の確認には使えません。'] },
      { type: 'p', sentences: ['実物を使うときは、その分野の講習を受け、慣れた人に結びを見てもらってください。'] },
      { type: 'p', sentences: ['羽根田治『アウトドア・ロープワーク』は、クライミングの世界では、もやい結びは「ときとして緩む危険がある」といわれ、変形ボーラインやダブル・フィギュア・エイト・ノットが使われるようになった、と書いています（P42）。',
        '著者は、しっかり締めて末端処理を必ず施せば、ほどけるおそれを減らせる、と考えています。'] }
    ], [
      { type: 'p', sentences: ['This tool is for learning knot shapes.',
        'It does not guarantee safety when supporting people or loads.',
        'It cannot be used as a final check that a real knot is tied correctly.'] },
      { type: 'p', sentences: ['Before practical use, take training and have an experienced person check your knot.'] },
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
        '9交点以下の結び目の表には、行列式が1のものはありません。',
        '行列式1が初めて現れるのは10交点です。',
        'アレクサンダー多項式が1になる自明でない結び目は、11交点から初めて現れます。'] },
      { type: 'p', sentences: ['判定では、摩擦、短く残った端の抜け、大きなループがそのまま残るかどうかは見ていません。'] }
    ], [
      { type: 'p', sentences: ['The Freehand check goes through five tests from top to bottom.'] },
      { type: 'term', term: '1', sentences: ['Can the crossings be counted?'] },
      { type: 'term', term: '2', sentences: ['At every crossing, does the later stroke pass over (or does the earlier stroke pass over at every crossing)?'] },
      { type: 'term', term: '3', sentences: ['Are the endpoints outside the enclosed region?'] },
      { type: 'term', term: '4', sentences: ['Can two moves remove all crossings?'] },
      { type: 'term', term: '5', sentences: ['Is the determinant 1?'] },
      { type: 'p', sentences: ['If an endpoint lies inside the enclosed region, the exit route changes the result, so the check does not apply.',
        'No knot in the table of knots with nine or fewer crossings has determinant 1.',
        'Determinant 1 first appears at ten\u00a0crossings.',
        'Non-trivial knots with Alexander polynomial 1 first appear at eleven\u00a0crossings.'] },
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
        '「広く浅く」ではなく「狭く深く」、少数精鋭主義で、よく使う結びを確実に結べるようにする、という考え方です。'] },
      { type: 'p', sentences: ['このツールがもやい結びだけを1手ずつ扱うのも、同じ考えからです。'] }
    ], [
      { type: 'p', sentences: ['Portland’s neighborhood emergency team manual limits the knots to learn to eight.',
        'The idea is that fewer knots, tied correctly under stress, beat a long list only half remembered.'] },
      { type: 'p', sentences: ['The UK Scout Association’s guide says a bowline should be learnable with eyes closed.',
        'A newsletter from the JMSDF Sasebo training unit also describes practising to tie correctly first, then to tie against the clock.'] },
      { type: 'p', sentences: ['We lined up Numazu City, Yokohama Izumi Ward, Fujisawa fire brigade, the Kanagawa Prefecture source, and Portland’s manual.',
        'The two knots that appear in all five are the bowline and the clove hitch.',
        'The square knot appears in four of them.'] },
      { type: 'p', sentences: ['Osamu Haneda, Outdoor Ropework (1990), p.84, also suggests limiting the knots to learn.',
        'The idea is “narrow and deep” rather than “broad and shallow” — a small roster, learned well enough to tie confidently when it matters.'] },
      { type: 'p', sentences: ['This tool follows the bowline step by step for the same reason.'] }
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
        '直射日光を避けてしまうように書かれています。',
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
      { type: 'p', sentences: ['オーストラリアのニューサウスウェールズ州の手引きは、繊維のロープをきれいで乾いた状態に保ち、熱や薬品から離し、直射日光を避けてしまうよう書いています。'] },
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
      { type: 'p', sentences: ['The New South Wales (Australia) manual asks readers to keep fibre ropes clean and dry.',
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
        'It is not a licence to hang a person from it.'] }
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
    const picked = Number.isInteger(state.picked) && state.picked >= 1 && state.picked <= 7;
    if (state.tightened) keys.push('statusTight');
    else if (state.spread) keys.push('statusSpread');
    else if (state.nearSide) keys.push('statusSide');
    else if (picked) keys.push(state.draw !== 'real' && ['front', 'back'].includes(view) ? 'statusCircled' : 'statusPicked');
    else if (state.notice === 'illust') keys.push('statusIllust');
    else if (state.notice === 'real') keys.push('statusReal');
    else if (state.notice === 'post') keys.push('statusPost');
    else if (state.notice === 'hidden') keys.push(compare ? 'statusHiddenCompare' : 'statusHiddenSteps');
    if (state.unavailable) keys.push('statusUnavailable');
    return keys.flatMap(key => t(key, { n: state.picked }, lang));
  }

  return Object.freeze({ ja: Object.freeze(ja), en: Object.freeze(en), LANGS, has, t, cards, genres, crossingLine, describeDisplay });
}));

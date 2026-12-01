<!--
---
id: day131
slug: ropework-crossing-trainer

title: "Ropework Crossing Trainer"
subtitle_ja: "ロープが交わる所の上下を1手ずつ追い、よく似た別の結びを見分ける"
subtitle_en: "Follow each crossing step by step, and tell look-alike knots apart"

description_ja: "ロープが交わる所（交点）に番号を振り、どちらのロープが上を通るかを1手ずつ追うツール。もやい結び・本結び・ハンドカフノットを手順ごとに結び、上下の並びで確かめる。カウボーイ・ボーライン・縦結び・泥棒結びと並べて違う所に印を付け、図は360度回して裏からも見られる。フリーハンドで描いた線は、両端を引いて結び目が残るかを交点の上下から計算して判定する。座学のカードで、用語・確かめ方・錠前と封印・結び目の数学を読める。計算はページの中だけで行う。日英対応。"
description_en: "A tool that numbers the places where a rope crosses itself (crossings) and follows, step by step, which rope passes over at each. Tie the bowline, the square knot and the handcuff knot step by step and check them by their order of over and under. It sets the cowboy bowline, the granny knot and the thief knot beside them and marks where they differ, and the diagrams can be rotated through 360 degrees to see them from the back. For a line drawn freehand, it works out from the crossings whether a knot remains when both ends are pulled. Reference cards cover terms, how to check a knot, locks and seals, and the mathematics of knots. Everything is calculated in the page. Japanese and English UI."

category_ja:
  - 物理的セキュリティ
  - 防災
  - プレッパー
category_en:
  - Physical Security
  - Disaster Preparedness
  - Prepping / Survival

difficulty: 1

tags:
  - ropework
  - knots
  - bowline
  - square-knot
  - handcuff-knot
  - knot-theory
  - tamper-evidence
  - preparedness
  - education

repo_url: "https://github.com/ipusiron/ropework-crossing-trainer"
demo_url: "https://ipusiron.github.io/ropework-crossing-trainer/"
hub: true
---
-->

# Ropework Crossing Trainer - ロープが交わる所の上下を1手ずつ追い、よく似た別の結びを見分ける

[English](README.en.md) · 日本語

[![GitHub stars](https://img.shields.io/github/stars/ipusiron/ropework-crossing-trainer?style=social)](https://github.com/ipusiron/ropework-crossing-trainer/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/ipusiron/ropework-crossing-trainer?style=social)](https://github.com/ipusiron/ropework-crossing-trainer/forks)
[![Last commit](https://img.shields.io/github/last-commit/ipusiron/ropework-crossing-trainer)](https://github.com/ipusiron/ropework-crossing-trainer/commits)
[![License](https://img.shields.io/github/license/ipusiron/ropework-crossing-trainer)](LICENSE)
[![GitHub Pages](https://img.shields.io/badge/demo-GitHub%20Pages-blue?logo=github)](https://ipusiron.github.io/ropework-crossing-trainer/)

**Day131 - 生成AIで作るセキュリティツール200**

Ropework Crossing Trainerは、ロープが交わる所（交点）に番号を振り、どちらのロープが上を通るかを1手ずつ追うツールです。もやい結び・本結び・ハンドカフノットを手順ごとに結び、結べたかどうかを、形の印象ではなく交点の上下の並びで確かめられます。よく似た別の結びと並べて、どこが違うかも交点の単位で見られます。

「手順で結ぶ」「見比べる」「フリーハンド」「座学」の4つのタブがあります。計算はすべてページの中で行い、外部へ送りません。

このページは、結びの形を学ぶためのものです。
人の体や荷物を支える場面での安全は保証しません。
実際に使うときは、講習を受け、慣れた人に結びを見てもらってください。

## 🌐 デモページ

👉 **[https://ipusiron.github.io/ropework-crossing-trainer/](https://ipusiron.github.io/ropework-crossing-trainer/)**

ブラウザーで直接お試しいただけます。ビルドもインストールも要りません。リポジトリーをダウンロードして`index.html`を開く（`file://`で開く）だけでも動きます。

見出しにあるボタン3つは、言語の切り替え（「EN」。英語の画面では「日本語」）・明暗の切り替え・ヘルプです。ヘルプには、このツールでできること・図の読み方・回して見る方法・出典・関連ツールをまとめています。選んだ結びはアドレスに残ります（本結びは`?knot=reef`、ハンドカフノットは`?knot=handcuff`）。

## 📸 スクリーンショット

ライトモードの日本語の画面です。ダークモードは見出しの「暗くする」、英語の画面は「EN」のボタンで切り替えます。英語の画面の画像は[README.en.md](README.en.md)に載せています。

![開いた直後の「手順で結ぶ」タブ](assets/screenshot.png)

> *開いた直後の「手順で結ぶ」タブ。もやい結びの手順4（締める前のゆるい形）で、交点1〜7の図と、ロープをたどった順の上下の札が並ぶ*

## 💡 このツールならではの点

### 交点ごとに上下で確かめる

結び目の交点に番号を振り、どの交点でどちらのロープが上を通るかを、手順に沿って1つずつ読めます。
結べたかどうかを、形の印象ではなく、上下の並び（もやい結びでは「上下下上上下下上下上下上上下」）で確かめられます。
本結びでは、ひもの2つの端（端A・端B）を元から先へたどり、端Aは「下上下下上下」、端Bは「上下上上下上」と並びます。
ハンドカフノットでは、ロープを左の端から右の端までたどり、「上下上上下上上下上下下上下下上下」と並びます。

![「手順で結ぶ」タブの手順4。交点1〜7の図と、ロープをたどった順の上下の札](img/readme-unique-1-ja.png)

### 交点の上下を、実物のひもで決める

参照した資料には、ハンドカフノットの交点の上下が書かれていません。
そこで、実物のひもを結んで引き出した形を真上から撮り、その写真から交点ごとの上下を決めました。
写真の交点には、ツールの図と同じ番号を振っています。
左の写真と右の図（手順4）を見比べると、交点1〜8の番号と、どちらのロープが上を通るかが、写真と図で同じであることを確かめられます。

![実物のひもで結んだハンドカフノットの写真と、ツールの手順4の図。どちらも交点に1〜8の番号を振っている](img/readme-handcuff-photo-ja.jpg)

### 取り違えを並べて見比べる

標準のもやい結びと、よく似たカウボーイ・ボーラインを、同じ場所に同じ番号を付けて並べます。
どの交点も上下は同じで、結ぶときに交点ができる順（1→7→6→5→4→3→2）と余りの出る側が違うことを、交点の単位で確かめられます。
余りの先は破線の丸で囲み、「余りの位置が違う」と示します。

![「見比べる」タブで、標準のもやい結びとカウボーイ・ボーラインを並べた画面](img/readme-unique-2-ja.png)

本結びは、縦結び・泥棒結びと並べます。
縦結びは、2回目の片結びの交点4〜6の上下がすべて逆です。
泥棒結びは、6つの交点の上下が本結びと同じで、端Aの元と先が入れ替わり、2つの余りが結び目の対角に出ます。
上下を並べるだけでは見分けられない形があることを、2つの組で確かめられます。

![「見比べる」タブで、本結びと泥棒結びを並べた画面](img/readme-unique-3-ja.png)

### 自分で描いた線を、数学で判定する

フリーハンドで描いた線の両端を引いたとき、結び目が残るかを、交点の上下から計算して示します。
2つの動かし方でほどけるときは、どの交点が順に消えるかを1手ずつ見られます。

![「ほどける絡まり」を1手ずつ見ている画面](img/readme-freehand-3-ja.png)

### セキュリティの見方とつなげる

座学のカード20「示す・わかる・止める：守り方は3つある」では、注連縄・封・錠を、境界を示す・開けられたことがわかる・開けるのを止める、の3つの守り方として並べます。
カード13「見た目で済ませず、見る所を決めて確かめる」とカード14「結び終えていなかった結び目」では、それらしく見えることを根拠にせず、見る所を決めて確かめる考え方を、結びの確かめ方として読めます。
見比べるタブの泥棒結びの説明には、袋をこの結びで縛っておくと、本結びで結び直した泥棒が見破られる、という言い伝えを載せます。
結びの事典『The Ashley Book of Knots』（ABoK）#1207がこれを言い伝えとして書き、著者自身は実際に使われている場でこの結びに気づいたことはない、と書いていることも添えます。
見る所が交点の上下だけでは結び直しを見逃すことを示し、封印シールのDay061 Seal Tamper Labへつなぎます。

![座学のカード20。示す（注連縄）・わかる（破れた封）・止める（錠）の3つの図](img/readme-unique-4-ja.png)

## ✨ 機能

- 手順で結ぶ（もやい結び）：準備から締めるまでを1手ずつ進め、手順ごとに通る交点と上下を、図の上の行と札で示す。開いた直後は、締める前のゆるい形（手順4）。「最初へ」で結ぶ前の形から進められ、「続けて再生」で最後まで動かせる
- 上下の札：ロープを端から先へたどった順に、交点の番号と「上」「下」の札を並べる。札を押すと、図のその交点が目立つ
- 回して見る：図を360度回して、裏・右・斜め上からも重なりを確かめられる。「重なりを離す」で、重なって見える角度の間隔を広げる
- 図の表示：描き方（イラスト風・実写風）、棒の表示、交点の番号の3つの切り替え。角度・手順・タブを替えても保つ
- 見比べる（もやい結び）：標準のもやい結びと、カウボーイ・ボーライン、または小さなループを逆にひねった形を並べ、上下が違う交点に破線の丸を付ける。別の形の図の下には、その形を結ぶときに交点ができる順を出す
- 結び：タブの下の「結び」で、もやい結び・本結び・ハンドカフノットを切り替える。選んだ結びは「手順で結ぶ」と「見比べる」の両方に使い、アドレスにも残す（本結びは`?knot=reef`、ハンドカフノットは`?knot=handcuff`）
- 手順で結ぶ（本結び）：1本のひもの両端で包みを縛る形で、準備・1回目の片結び・2回目の片結び・締めるの順に進む。端Aの先はしま模様、端Bの先は点の模様
- 見比べる（本結び）：本結びと、縦結び・泥棒結びを並べる。縦結びと泥棒結びの結び方は書かない。縦結びがすべることは、英語版WikipediaとABoK #1405（p.258）で示す。泥棒結びの説明には、ABoK #1207（p.221）の言い伝えと、関連ツールDay061 Seal Tamper Labへのリンクを付ける
- この結びについて（本結び）：本来の用途は縛ること。2本のロープをつなぐ使い方については資料によって扱いが違うことを、両方の資料の書き方のまま載せている
- 手順で結ぶ（ハンドカフノット）：1本のロープの途中に同じ形の輪を2つ作って重ね、互いに通して引き出し、左右に並べた2本の棒に通して締める。結ぶ相手は人ではなく、図の棒である。準備のあと6つの手順があり、交点は0→1→2→4→8→8→8と増える。左の端の先はしま模様、右の端の先は点の模様。棒は手順5から表示し、この結びを選ぶと「棒の表示」が入る
- 注意（ハンドカフノット）：この結びには錠がなく、端をゆるめれば外れる。拘束の道具には適さない。人や動物には結ばない。この結びを選んでいるあいだは、この注意を手順の上にいつも出す
- 見比べる（ハンドカフノット）：見比べる形はない。「見比べる」タブではこの結びを選べず、選んだまま開くと、もやい結びか本結びを選ぶよう案内する
- この結びについて（ハンドカフノット）：もやい結びの輪は引いても大きさが変わらないが、この結びの2つの輪は、端を引くと締まる。活用場面は、人や動物にかかわらないもの（運びにくい物の持ち手、ハーブを逆さにつるして干す）だけを載せている
- フリーハンド：描いた線や「例」の線について、両端を引いたとき結び目が残るかを判定する
- フリーハンド：2つの動かし方でほどけたときは、「1手ずつ見る」で、各手で消える交点と動く区間を、描いた線の上で順に確かめられる
- フリーハンド：三色彩色ができるときは、理由のすぐ下の「三色で塗る」で、線を3色に塗り分けた形を見られる
- フリーハンド：判定できないときは、理由に、何が起きたか、なぜ判定できないか、どうすればよいかが出る
- 座学：カード27枚を7つのジャンル（はじめに・図の読み方と呼び名・もやい結びを知る・結び目理論とフリーハンドの判定・確かめることと備え・錠前と封印・ロープワークの雑学）に分け、ジャンルの見出しを押して開く
- 押した結果の図の高さの半分以上が画面の外にあるときは、図が見える位置まで戻す。半分より多く見えているときは、画面を動かさない
- 日英の画面、明暗の切り替え、幅320pxから使える画面、動きを減らす設定への対応

## 📖 フリーハンドの使い方

「フリーハンド」タブでは、1本の線について、両端を引いたとき結び目が残るかを調べます。
線は、「例」のボタンで読み込むか、描く枠を指やマウスでなぞって描きます。
判定は、幅900px以上の画面では描く枠の右に、それより狭い画面では描く枠の下に出ます。
下の画像は、幅1280pxの画面です。

### 例1：結び目が残る（止め結び）

1. 「例」の「止め結び」を押す。
2. 判定に「両端を引いても結び目が残ります」と出る。
   理由には「交点の上下から計算した数（行列式）が3でした。」と出る。
3. 理由の下の「三色で塗る」を押す。
   線が3色に塗り分けられ、描く枠の下に「色1」「色2」「色3」の見本が出る。

![「止め結び」を読み込み、「三色で塗る」を押した画面](img/readme-freehand-1-ja.png)

### 例2：1つの交点を入れ替えるとほどける

1. 「例」の「止め結び」を押す。
2. 「交点の一覧」で、「交点1：はじめに描いた線が上」の「上下を入れ替える」を押す。
3. 判定が「ほどけます」に変わる。
   理由には「「ねじれを戻す」と「重なった2本を引き離す」の2つの動かし方だけで、交点がすべてなくなりました。」と出る。

本物の止め結びでも、1か所の上下が逆なだけで、両端を引くとほどけてしまいます。
止め結びの交点は3つで、どれを1つ入れ替えても「ほどけます」になります。
交点2を入れ替えたときだけは、どの交点でもはじめに描いた線が上になるので、理由の文が「どの交点でも、はじめに描いた線が上を通っています。」で始まります。

![「止め結び」の交点1の上下を入れ替えた画面](img/readme-freehand-2-ja.png)

### 例3：ほどける絡まりを1手ずつ見る

1. 「例」の「ほどける絡まり」を押す。
2. 描く枠の下に「結び目に見えますが、両端を引くとほどける形です。」と出て、判定に「ほどけます」と出る。
3. 「1手ずつ見る」に「手1：交点1と2で重なった2本を引き離します。」と出る。
   図では、交点1と2に輪が付き、動く区間に帯が付く。
4. 「次へ」を押す。
   「手2：交点3のねじれを戻します。」に変わり、手1で消えた交点1と2の番号が薄くなる。

この形は、例2で交点1を入れ替えた止め結びと同じ線です。

![「ほどける絡まり」を読み込み、手1を見ている画面](img/readme-freehand-3-ja.png)

### 例4：8の字結び（三色では塗れない）

1. 「例」の「8の字結び」を押す。
2. 判定に「両端を引いても結び目が残ります」と出る。
   理由には「交点の上下から計算した数（行列式）が5でした。」と「この形は、8の字結び目です。」が出る。

行列式の5は3の倍数ではないので、三色彩色はできません。
そのため「三色で塗る」は出ません。
「くわしく」を開くと「三色彩色：できない」とあります。

![「8の字結び」を読み込んだ画面](img/readme-freehand-4-ja.png)

### 例5：自分で描く

1. 「全部消す」を押して、描く枠を空にする。
2. 枠の右寄りで、上から3分の1くらいの所を押し、押したまま左へ、枠の左の端の近くまで横にまっすぐ引く。
3. 押したまま下へ、枠の下の方まで引き、右へ、描き始めた所より少し左まで引く。
4. 押したまま上へ、2.で引いた横の線を横切って、枠の上の方まで引く。
5. 押したまま左へ、枠の横の真ん中あたりまで引き、下へ折れて、2.の横の線をもう一度横切る。
   線で囲まれた四角の中に入ったら、指（マウスのボタン）を離す。
6. 交点が2つでき、「交点の一覧」はどちらも「あとから描いた線が上」になる。
   交点では、あとから描いた線が上になる。
   判定は「ほどけます」で、理由は「どの交点でも、あとから描いた線が上を通っています。」で始まる。
7. 「交点の一覧」で、交点1の「上下を入れ替える」を押す（図の交点を押しても入れ替わる）。
   判定が「このツールでは判定できません」に変わる。
   理由には、「「終わり」の端が、線で囲まれた所の中にあります。」、図で破線の丸を付けた端であること、なぜ判定できないか、「端を、線で囲まれていない外側まで描き足してください。」が順に出る。
8. 「終わり」の黒い丸を押し、押したまま下へ、四角の下の線を横切って、四角の外まで描き足してから離す。
   端が囲まれた所の外に出たので、判定が出る（この線では「ほどけます」）。

描き足せるのは「終わり」の端からだけです。
「始め」の端が囲まれたときは、描き足せないので、「全部消す」で描き直します。

![手順7で、「終わり」の端が囲まれて判定できない画面](img/readme-freehand-5-ja.png)

## 📚 座学のカード

カードの番号は、画面の番号と同じ通し番号です。
番号は飛び番になっています。
ジャンルの中では、番号の順に並べています。

| 番号 | ジャンル | 見出し |
|---|---|---|
| 1 | はじめに | ロープワークの基本用語：ロープの部分と形 |
| 2 | はじめに | ロープワークの基本用語：結びの種類 |
| 3 | はじめに | ロープワークの基本用語：動作と状態、ロープの作り |
| 4 | はじめに | ロープワークが役立つ場面 |
| 5 | 図の読み方と呼び名 | このツールの図での呼び名 |
| 6 | 図の読み方と呼び名 | 交点の読み方 |
| 7 | もやい結びを知る | もやい結びの長所と弱点 |
| 8 | もやい結びを知る | よく似た別の結び：カウボーイ・ボーライン |
| 9 | もやい結びを知る | 小さなループを逆にひねると |
| 10 | もやい結びを知る | 安全について |
| 11 | 結び目理論とフリーハンドの判定 | 結び目理論の入口 |
| 12 | 結び目理論とフリーハンドの判定 | フリーハンドの判定のしくみと限界 |
| 35 | 結び目理論とフリーハンドの判定 | 組みひもの数学：交差を記号で書き、両端をつなぐ |
| 38 | 結び目理論とフリーハンドの判定 | もやい結びをトポロジーで見る |
| 13 | 確かめることと備え | 見た目で済ませず、見る所を決めて確かめる |
| 14 | 確かめることと備え | 結び終えていなかった結び目 |
| 15 | 確かめることと備え | たくさん知るより、少ない結びを確実に |
| 16 | 確かめることと備え | 余りは何cm残すか |
| 17 | 確かめることと備え | ロープは素材で性質が変わる |
| 18 | 確かめることと備え | しまい方と、傷みの見つけ方 |
| 19 | 確かめることと備え | 550コード：名前は「550ポンド」から |
| 37 | 確かめることと備え | 持ち出し袋のロープ：Ops Loadout（Day098）とのつながり |
| 20 | 錠前と封印 | 示す・わかる・止める：守り方は3つある |
| 27 | 錠前と封印 | 縄から手錠へ：拘束の道具は錠前になった |
| 29 | ロープワークの雑学 | bowlineという名前 |
| 32 | ロープワークの雑学 | インカ帝国は、結び目で帳簿をつけた |
| 36 | ロープワークの雑学 | 沖縄の藁算は、わらの結び目で税を記録した |

## 🎯 ユースケース

### このツールならではの使い方

- 結び目の点検を、見る所を決めた手順にする：もやい結びなら、固定端の側から8つ、動端の側から6つ、合わせて14の上下（上下下上上下下上／下上下上上下）を順に確かめる。結び目を見た目の印象でなく、14か所の突き合わせとして点検する練習になる
- 検査の項目が足りているかを、泥棒結びで考える：泥棒結びは、6つの交点の上下が本結びとすべて同じで、端Aの元と先が入れ替わっているだけ。「交点の上下」だけを確かめる検査では見逃す違いがあることを、図で示せる。袋を開けて本結びで結び直すと見破られる、という言い伝えも、見比べるタブで読める
- 1か所の違いで働きが変わることを、数で示す：縦結びは、交点4〜6の3つの上下が本結びと逆。フリーハンドの止め結びは行列式が3で、交点を1つ入れ替えると、どの交点でも「ほどけます」に変わる。設定のわずかな違いで守りが失われる話の導入に使える
- 開けられたことがわかる守りを、結びで考える：座学のカード20では、結んだ人でなければ結び直せない茶壺の結びを、封と同じ「わかる」守りとして読む。封印シールのDay061 Seal Tamper Labと合わせて、改ざんの検知の考え方を学べる
- 錠の役目を、錠のない結びで確かめる：ハンドカフノットは交点8つの形で2つの輪を作るが、錠がないので端をゆるめれば外れる。カード27「縄から手錠へ」と合わせて、拘束の道具が錠前になった理由を読める

### ほかの使い方

- キャンプや防災の訓練の前に、もやい結び・本結びの手順を1手ずつ予習し、当日は実物のひもで結ぶ
- 教える人と向かい合って習うときの見え方を、「見る側」の「裏」で確かめる
- 結び目理論の授業で、止め結び（三葉結び目）と8の字結び目の行列式（3と5）と三色彩色を、描いた線で確かめる
- 座学のカード14の事故の例を読み、結び終えたかどうかを目と手で確かめる手順を、研修で話し合う

### 限界

- このツールは、結びの形を学ぶためのもの。実物の結びが正しく結べているかの最終の確認には使えない
- 手順を扱う結びは、もやい結び・本結び・ハンドカフノットの3つ。ほかの結びは、座学で名前を挙げるだけ
- 図は交点の上下を示すための形。実物の締まり具合、摩擦、短く残った余りの抜けは表さない
- フリーハンドの判定は、線の両端を遠くへ引くことを前提にしている。端が線で囲まれた所の中にあるときは判定しない

## 🔬 技術的な説明

- 計算部（`js/knot-core.js`）はDOMに触れず、結びのデータ（`js/knots.js`）から各手順の形を作り、交点の位置と上下、ロープをたどった順の上下の並び、見比べる2つの形の違い、結ぶときに交点ができる順、アドレスの読み書きを求める。テストから直接呼ぶ
- 交点の番号は場所に付ける。見比べる別の形の図では、標準の形の番号を同じ場所に付けるので、その形を結ぶ順とは違うことがある。その順は図の下の「結ぶ順」に出す
- イラスト風の図（`js/diagram.js`）はSVGで描き、下を通るロープに切れ目を入れて上下を示す。回した図と実写風の図（`js/tube.js`）はWebGLで描き、奥行きで重なりを決める。WebGLが使えないときは、正面と裏の図だけを出す
- フリーハンドの計算部（`js/freehand-core.js`）は、描いた点列から交点を求め、上下を入れ替え、判定の5段（数えられるか・上下の向き・端の位置・2つの動かし方・行列式）を順に見る。行列式は、交点ごとに1行、線の部分ごとに1列の表から求める。三色彩色ができるときは塗り分けも返す
- 日本語の文は、語の途中で折り返さないよう、句ごとに区切って画面に入れる（`js/i18n.js`）

## 🔒 セキュリティ

- 計算はすべてページの中で行い、外部と通信するコード（fetchなど）はない。CSPでも`connect-src 'none'`にしている
- CSPは`default-src 'none'`を基本に、スクリプトとスタイルは同じ場所のファイルだけに限っている。インラインのスクリプト・スタイル・イベントハンドラーはない
- 文字は`textContent`と要素の組み立てだけで画面に入れ、HTMLとして解釈しない
- 保存するのは言語と明暗の選択だけ（localStorage）
- 画面の外部リンク（GitHub・関連ツール・出典）は、`target="_blank" rel="noopener noreferrer"`で別のタブに開く

## 🔗 参考

- Clifford W. Ashley『The Ashley Book of Knots』（もやい結びは#1010、カウボーイ・ボーラインは#1034½、本結びは#1204、ハンドカフノットは#1140）
- Animated Knots「Bowline」（結ぶ手順の写真）
- Wikimedia Commons（標準とカウボーイ・ボーラインの線の通り方、座学の写真）
- 関忠志『ロープむすび』（スカウトライブラリー）、公益財団法人ボーイスカウト日本連盟
- 羽根田治『アウトドア・ロープワーク』
- 座学の各カードの出典は、画面のカードの下の「出典」に載せている
- 関連ツール：[Seal Tamper Lab](https://ipusiron.github.io/seal-tamper-lab/)・[Physical Key Ledger](https://ipusiron.github.io/physical-key-ledger/)・[DialSafe Simulator](https://ipusiron.github.io/dialsafe-simulator/)・[Ops Loadout](https://ipusiron.github.io/ops-loadout/)・[PatternLock Security Trainer](https://ipusiron.github.io/patternlock-security-trainer/)

## 🧪 テスト

```bash
npm test
```

- Node.js 22以上で動き、依存はない。GitHub Actionsでpushとpull requestのたびに、構文の確認と`npm test`を自動で実行する
- 計算部（交点の数と上下・手順ごとの交点の増え方・見比べる形の違い・結ぶ順・アドレス）、フリーハンドの判定（交点・上下の入れ替え・取り消し・行列式・三色彩色）、本結びとハンドカフノットのデータ、日英の辞書、文の決まり、index.htmlの構造とCSP、配色のコントラスト比、英文の綴り、行の長さを確かめる
- 画面の検査（`test/interface.browser.py`）と、開き始めの検査（`test/startup.browser.py`）は、PythonのPlaywrightでブラウザーを動かす（画面の検査はChromium・Firefox・WebKit、開き始めの検査はChromiumとWebKit。CIには入れていない）

## 📁 ディレクトリー構造

```text
ropework-crossing-trainer/         # リポジトリーのルート
|-- .gitattributes                 # 改行をLFに保つ
|-- .gitignore                     # Pythonの一時ファイルを除く
|-- .github/                       # GitHubの設定
|   `-- workflows/                 # 自動テストの定義
|       `-- test.yml               # pushとpull_requestのたびに構文の確認とnpm test（Node 22）
|-- LICENSE                        # MIT
|-- README.md                      # 日本語の説明（YAMLはここだけ）
|-- README.en.md                   # 英語の説明（README.mdと同じ節）
|-- index.html                     # 画面（CSP・OGP・4つのタブ・ヘルプ）
|-- style.css                      # 見た目・明暗の色・狭い画面の並び
|-- theme-init.js                  # 描画の前に明暗を決める
|-- app.js                         # 画面の処理（タブ・手順・見比べる・回して見る・フリーハンド・座学・ヘルプ）
|-- favicon.svg                    # タブのアイコン
|-- package.json                   # npm testの定義（依存なし）
|-- js/                            # 計算部・図・文言
|   |-- knot-core.js               # 計算部（形・交点・上下の並び・見比べる違い・アドレス。UMD・DOM非依存）
|   |-- knots.js                   # 結びのデータ（もやい結び・本結び・ハンドカフノット）
|   |-- freehand-core.js           # フリーハンドの計算部（交点・判定・行列式・三色彩色）
|   |-- diagram.js                 # イラスト風の図をSVGで描く（番号・文字・印）
|   |-- tube.js                    # 実写風の図と回した図をWebGLで描く
|   |-- messages.js                # 日英の辞書
|   `-- i18n.js                    # 言語の選択と、語の切れ目での折り返し
|-- assets/                        # 共有のときの画像とREADMEの画像
|   |-- screenshot.png             # 開いた直後の「手順で結ぶ」タブ（OGPとREADMEに使う）
|   `-- en/                        # 英語の画面
|       `-- screenshot.png         # 開いた直後の「手順で結ぶ」タブ（英語）
|-- img/                           # 座学の写真とREADMEの画像
|   |-- card2-*.jpg                # カード2の写真（ヒッチ・ベンド・ループノット）
|   |-- card3-*.jpg                # カード3の写真（撚り・組み・カーンマントル）
|   |-- card14-*.jpg               # カード14の写真（結びかけと結び終えたもやい結び）
|   |-- card17-*.jpg               # カード17の写真（ナイロン・ポリエステル・マニラ）
|   |-- card18-damage.jpg          # カード18の写真（すり切れたロープ）
|   |-- card19-paracord.jpg        # カード19の写真（パラコード）
|   |-- readme-unique-*-{ja,en}.png # 「このツールならではの点」の画面
|   |-- readme-handcuff-photo-{ja,en}.jpg # 実物のひもの写真と手順4の図
|   `-- readme-freehand-*-{ja,en}.png # 「フリーハンドの使い方」の例1〜5の画面
`-- test/                          # 自動テスト
    |-- core.test.js               # 形・交点・上下・見比べる違い・結ぶ順・アドレス
    |-- reef.test.js               # 本結び・縦結び・泥棒結び
    |-- handcuff.test.js           # ハンドカフノット
    |-- freehand.test.js           # フリーハンドの交点・取り消し・判定
    |-- i18n.test.js               # 日英の辞書のキー・座学のカード・使わない語
    |-- wording.test.js            # 画面の文と表示の決まり
    |-- rope-book.test.js          # 本から足した文と出典
    |-- rope-musubi.test.js        # 『ロープむすび』から足した文と出典
    |-- restraint-card.test.js     # 錠前と封印のカード
    |-- structure.test.js          # index.htmlの構造・CSP・送信と保存の禁止
    |-- contrast.test.js           # 文字と背景・札の色のコントラスト比
    |-- spelling.test.js           # 英文の綴り（米国式）
    |-- format.test.js             # 最長行と行の区切り
    |-- interface.browser.py       # 画面の検査（PythonのPlaywright。CIに入れない）
    `-- startup.browser.py         # 開き始めの検査（PythonのPlaywright。CIに入れない）
```

## 💻 動作環境

- HTML・CSS・通常のJavaScript（UMD形式）だけで動く。ビルドも、実行時の外部ライブラリーも要らない。
- `index.html`をブラウザーで開くだけで動く。ダウンロードして`file://`で開いても、GitHub Pagesでも同じである。
- 回した図と実写風の図にはWebGLを使う。使えないときは、正面と裏の図だけになる。
- テストに要るのは、Node.js 22以上（`npm test`）である。画面の検査には、PythonとPlaywright（Chromium・Firefox・WebKit）が要る。

## 📄 ライセンス

ソースコードのライセンスはMIT Licenseです（[LICENSE](LICENSE)。Copyright (c) 2026 ipusiron）。実行時に読み込む外部ライブラリーはありません。参考に挙げた資料には、それぞれの権利が適用されます。

`img/readme-handcuff-photo-ja.jpg`・`img/readme-handcuff-photo-en.jpg`の左の写真は、このリポジトリーのために実物のひもを結んで撮影したもので、コードと同じMIT Licenseです。

座学のカード2・3・14・17・18・19の写真は、Wikimedia Commonsの写真を、幅800pxに縮めて使っています（切り抜き・色の変更はしていません）。
写真のライセンスは、それぞれの写真のライセンスに従います。

| ファイル | 写っているもの | 撮影者 | 元の写真 | ライセンス |
|---|---|---|---|---|
| `img/card2-hitch.jpg` | 木の丸棒に巻き結び（クローブ・ヒッチ）で結んだロープ | USCG PTC Developer | [File:Clove_Hitch_-_ABoK_11_-_USCG.jpg](https://commons.wikimedia.org/wiki/File:Clove_Hitch_-_ABoK_11_-_USCG.jpg) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `img/card2-bend.jpg` | 2本のロープをつないだシート・ベンド | Markus Bärlocher | [File:Schotstek_rechts.jpg](https://commons.wikimedia.org/wiki/File:Schotstek_rechts.jpg) | [パブリックドメイン](https://commons.wikimedia.org/wiki/File:Schotstek_rechts.jpg) |
| `img/card2-loop.jpg` | もやい結びで作った輪 | Markus Bärlocher | [File:Palstek_innen.jpg](https://commons.wikimedia.org/wiki/File:Palstek_innen.jpg) | [パブリックドメイン](https://commons.wikimedia.org/wiki/File:Palstek_innen.jpg) |
| `img/card3-laid.jpg` | 3つよりの撚りロープ | The Metropolitan Museum of Art | [File:Rope_MET_DP228247.jpg](https://commons.wikimedia.org/wiki/File:Rope_MET_DP228247.jpg) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `img/card3-braid.jpg` | 中空の組みロープの接写 | Justsail | [File:LIROS_Dyneema_hollow.jpg](https://commons.wikimedia.org/wiki/File:LIROS_Dyneema_hollow.jpg) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)（縮小） |
| `img/card3-kernmantle.jpg` | カーンマントルのロープの切り口 | David J. Fred | [File:Kernmantle_climbing_rope_dynamic_Sterling_10.7mm_cut_end.jpg](https://commons.wikimedia.org/wiki/File:Kernmantle_climbing_rope_dynamic_Sterling_10.7mm_cut_end.jpg) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)（縮小） |
| `img/card18-damage.jpg` | 表面がすり切れて毛羽立った3つよりロープ | Wynand van Poortvliet | [File:Frayed_rope_(Unsplash).jpg](https://commons.wikimedia.org/wiki/File:Frayed_rope_(Unsplash).jpg) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `img/card19-paracord.jpg` | 外皮から芯の糸7本を引き出したパラコード | Rawkhopper | [File:MIL-C-5040_Type_III_550_Paracord.jpg](https://commons.wikimedia.org/wiki/File:MIL-C-5040_Type_III_550_Paracord.jpg) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)（縮小） |
| `img/card14-bowline-unfinished.jpg` | 結びかけのもやい結び | Patricio.lorente | [File:As_de_guia_3.jpg](https://commons.wikimedia.org/wiki/File:As_de_guia_3.jpg) | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/)（縮小） |
| `img/card14-bowline-finished.jpg` | 結び終えたもやい結び | Patricio.lorente | [File:As_de_guia_5.jpg](https://commons.wikimedia.org/wiki/File:As_de_guia_5.jpg) | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5/)（縮小） |
| `img/card17-nylon.jpg` | ナイロンロープ | Angelsharum | [File:Nylon_Rope.JPG](https://commons.wikimedia.org/wiki/File:Nylon_Rope.JPG) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)（縮小） |
| `img/card17-polyester.jpg` | ポリエステルの係留ロープ | Bernard Spragg. NZ | [File:The_mooring_rope._(16291085142).jpg](https://commons.wikimedia.org/wiki/File:The_mooring_rope._(16291085142).jpg) | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `img/card17-manila.jpg` | マニラロープ | Ditlev Petersen | [File:Manilavarer.jpg](https://commons.wikimedia.org/wiki/File:Manilavarer.jpg) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)（縮小） |

## 🛠️ このツールについて

本ツールは、「生成AIで作るセキュリティツール200」プロジェクトの一環として開発されました。
このプロジェクトでは、AIの支援を活用しながら、セキュリティに関連するさまざまなツールを100日間にわたり制作・公開していく取り組みを行っています。

プロジェクトの詳細やほかのツールについては、以下のページをご覧ください。

🔗 [https://akademeia.info/?page_id=44607](https://akademeia.info/?page_id=44607)

ツールの一覧と学習の入口は、[ハッキング・ラボ・オンライン](https://hackinglab.online/)にまとめています。

このツールの進捗は、[ハッキング・ラボ・オンラインのこのツールのカード](https://hackinglab.online/#day131)で付けられます。

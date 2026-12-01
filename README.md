# Ropework Crossing Trainer

[English](README.en.md)

ロープが交わる所の上下を1手ずつ追い、よく似た別の結びを見分けるためのページです。

このページは、結びの形を学ぶためのものです。
人の体や荷物を支える場面での安全は保証しません。
実際に使うときは、講習を受け、慣れた人に結びを見てもらってください。

## このツールならではの点

### 交点ごとに上下で確かめる

結び目の交点に番号を振り、どの交点でどちらのロープが上を通るかを、手順に沿って1つずつ読めます。
結べたかどうかを、形の印象ではなく、上下の並び（もやい結びでは「上下下上上下下上下上下上上下」）で確かめられます。

![「手順で結ぶ」タブの手順4。交点1〜7の図と、ロープをたどった順の上下の札](img/readme-unique-1-ja.png)

### 取り違えを並べて見比べる

標準のもやい結びと、よく似たカウボーイ・ボーラインを、同じ場所に同じ番号を付けて並べます。
どの交点も上下は同じで、結ぶときに交点ができる順（1→7→6→5→4→3→2）と余りの出る側が違うことを、交点の単位で確かめられます。

![「見比べる」タブで、標準のもやい結びとカウボーイ・ボーラインを並べた画面](img/readme-unique-2-ja.png)

### 自分で描いた線を、数学で判定する

フリーハンドで描いた線の両端を引いたとき、結び目が残るかを、交点の上下から計算して示します。
2つの動かし方でほどけるときは、どの交点が順に消えるかを1手ずつ見られます。

![「ほどける絡まり」を1手ずつ見ている画面](img/readme-freehand-3-ja.png)

### セキュリティの見方とつなげる

座学のカード20「示す・わかる・止める：守り方は3つある」では、注連縄・封・錠を、境界を示す・開けられたことがわかる・開けるのを止める、の3つの守り方として並べます。
カード13「見た目で済ませず、見る所を決めて確かめる」とカード14「結び終えていなかった結び目」では、それらしく見えることを根拠にせず、見る所を決めて確かめる考え方を、結びの確かめ方として読めます。

![座学のカード20。示す（注連縄）・わかる（破れた封）・止める（錠）の3つの図](img/readme-unique-4-ja.png)

## 機能

- フリーハンド：描いた線や「例」の線について、両端を引いたとき結び目が残るかを判定します。
- フリーハンド：2つの動かし方でほどけたときは、「1手ずつ見る」で、各手で消える交点と動く区間を、描いた線の上で順に確かめられます。
- フリーハンド：三色彩色ができるときは、理由のすぐ下の「三色で塗る」で、線を3色に塗り分けた形を見られます。
- フリーハンド：判定できないときは、理由に、何が起きたか、なぜ判定できないか、どうすればよいかが出ます。

## フリーハンドの使い方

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

## 座学のカード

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
| 29 | ロープワークの雑学 | bowlineという名前 |
| 32 | ロープワークの雑学 | インカ帝国は、結び目で帳簿をつけた |
| 36 | ロープワークの雑学 | 沖縄の藁算は、わらの結び目で税を記録した |

## ライセンス

コードは MIT License です（[LICENSE](LICENSE)）。

座学のカード2・3・14・17・18・19の写真は、Wikimedia Commons の写真を、幅800pxに縮めて使っています（切り抜き・色の変更はしていません）。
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

# 開発の手引き

対象は `hane-san/SRPG-01-FEstyle`。進め方・マージの条件・守ることの正本は [AGENTS.md](../AGENTS.md) の2節。この文書は、そのための手順とコマンド、ファイルの受け持ちをまとめる。現行ルールは [HP6の設計](hp6-campaign-design.md)。

## 一つの仕事の流れ

1. **現在地**：`git status --short`、`git fetch origin`、開いている PR を見る。ほかの担当の変更は捨てない。同じファイルを触る PR が開いていれば、先に取り込むか、範囲を分ける。
2. **ブランチ**：最新の `origin/main` から切る（`git switch -c <名前> origin/main`。クラウドのセッションに決まったブランチがあれば、それを最新の main に合わせて使う）。
3. **作る**：直したい症状があれば、まず再現する。不具合の修正には、直す前に落ちる検査を足す。
4. **確かめる**：下の「実行と検証」と `/verify`。
5. **PR**：[テンプレート](../.github/pull_request_template.md)の見出しで書く。`git push -u origin <ブランチ>`。本文に「未採用」「マージ保留」の語があると `gate` が落ちるので、説明のためにも使わない。
6. **マージ**：条件（AGENTS の2節）を満たしたら merge commit で入れる。main が進んでいたら、取り込んで検査し直す。
7. **見届ける**：main の `SRPG rules` と Pages の成功を確かめる。
8. **書き残す**：決めたことは [DECISIONS](DECISIONS.md)、残りと試してほしいことは [ROADMAP](ROADMAP.md)、結果は「自動操縦の日報」Issue（なければ作る）に一件（手間のかけ方が「速く」の直しは、PR の本文だけでよい）。

## 危険度の見分け方

| 危険度 | 例 | すること |
|---|---|---|
| low | 文言、文書、色や大きさだけの直し、`config.js` の説明文 | 関係する検査。見た目を変えたら、その画面を一枚見る |
| medium | 頼まれた数値を一つ動かすだけの変更（`npm run simulate` の前後比較を付ける）、`app.js`・`style.css`・`ui-*.js`・`playback.js`・`render.js` の画面と演出、音、`data.js` の一つのマップ | 関係する検査と `/verify`。周りの振る舞いも見る |
| high | `engine.js` の4フェーズと戦闘ルール、`save.js` の保存互換、`config.js` の数値をいくつも動かす変更（バランス）、いくつもの状態をまたぐ変更 | PR 本文に短い技術設計を書いてから作る。全部の検査と `npm run simulate` の前後比較。仕上げは「とことん」（[手間のかけ方](../AGENTS.md)、`/bug-hunt`）で確かめる |

攻撃・HP・軽減は小さな整数で、1動かすだけで倒すまでの回数が変わる（攻撃を2から3にすると、HP6・軽減0の相手が3発から2発で倒れる）。`config.js` の兵種の値は、敵味方で共通。「少しだけ強く」と頼まれたら、射程・移動・補給・相性を動かす案とも比べて一つ選び、理由を PR に書く。

独立監査は、実装に関わっていないセッションか人が差分を見たときだけそう呼ぶ。自分の差分を見直したものは「自己確認」。どちらもマージの条件ではない。

## 実行と検証

Node.js 22以降とPython 3。ビルド・実行時パッケージ・外部CDNは不要。

```sh
npm run dev
# 別のターミナル。http://localhost:4173
npm run check
npm run simulate
```

ブラウザ検証用の開発依存だけを一時導入する場合：

```sh
npm install --no-save --package-lock=false playwright@1.57.0
npx playwright install chromium
npm run test:browser
```

`TEST_URL` で検証先を変更できる。既存Chromiumなら `CHROMIUM_EXECUTABLE`、
共有のPlaywrightなら `PLAYWRIGHT_MODULE` にモジュールの絶対パスを指定する。
`test-results/` は未追跡。確定した観測値だけを `docs/` に移す。
Chromiumの画面サイズ・タッチ模擬はSafari/iOS実機テストではない。
現行スイート、旧版検証の扱い、未検証項目は [QA.md](QA.md) を参照。

## ファイルの受け持ち

| 場所 | 役割 |
|---|---|
| `engine.js` | 同期・決定論のルール。DOM、タイマー、保存を持たない |
| `data.js` / `config.js` | 地形、配置、編成、数値と説明 |
| `ui-model.js` | 攻撃候補・残HP予測・連続スライド・未行動の巡回。ルールはengineに委譲 |
| `app.js` / `ui-hud.js` | 画面、キャンペーン、キー操作、表示用の行動再生 |
| `ui-input.js` | 一本指の動きの追跡。元の位置に戻ったドラッグも、ドラッグとして扱う |
| `playback.js` | 移動・交互攻撃・回復の描画補間。ルールは解かない |
| `audio.js` | オリジナルの効果音、ユーザー操作による音の解禁、消音の保存 |
| `music.js` / `music-extra.js` / `music-theme.js` | 全42曲（No.01〜42）と、マップごとの P1／P2〜P4 の割り当て。[曲の一覧](music-catalogue.md) |
| `render.js` / `style.css` | オリジナル描画、範囲、カメラに干渉しないウィンドウ |
| `save.js` | 安定状態だけの保存、互換性と入れ子データの検証 |
| `assets/` | 仮アイコンの原画と配信用PNG。`npm run icons`（任意で sharp） |

engineのobserverは `(state, actor, event)` で deploy / move / hit / heal / settled を通知する。出撃確定時は deploy を移動・攻撃より前に通知し、城を起点とする出撃演出を行う。
moveには合法な隣接マスの経路、hitには攻撃側・対象・量・反撃フラグを持たせる。
UIは別の状態を同期解決し、移動の補間→攻撃→反撃を順に表示して最終状態へ揃える。
P1の直接選択は最終状態を先に保存し、演出中の再読込でも命令を失わない。
敵フェーズ途中は保存しない。再生速度・音・動きを減らす設定で結果は変えない。
テスト用操作は `?debug=1` のときだけ。通常起動にデバッグ状態を公開しない。

## 仮アイコン

`assets/icon-source.png` が画像生成したオリジナルのナイト駒の原画。
配信用32/180/192/512pxと、余白を追加したmaskable版を同梱。
ホーム画面の見た目はOSが決めるため、角丸を原画に焼き込まない。

```sh
npm install --no-save --package-lock=false sharp@0.34.5
npm run icons
```

アイコン生成の変更では、HTMLのfaviconとApple touch icon、manifestの各画像の
読込・実寸を確認する。実ゲームの駒や盤面はこのアイコンに置き換えない。

## 版を上げるとき

版番号を上げるのは、ルールか保存が変わるときだけ。画面・演出・音の変更では、変えたモジュールと CSS の読み込みタグ（`?v=`）だけを上げる。文書だけの変更では、どちらも上げない。

1. 変更理由と実際の観測、残る問題を `docs/` に記録。完了した項目をroadmapへ反映。
2. `node scripts/release.mjs X.Y.Z` で全ES moduleの参照とCSS、version.jsonを更新。
3. `npm run check`。ルール・数値変更はsimulationも比較。UI変更は `npm run test:browser` で全スイートを実行。
4. 保存互換性を `save.js` と現行仕様で確認。現行0.8.0は0.7.0以前の途中保存と非互換。0.8.0の安定状態と独立した設定・音量を保護する。
5. `git diff --check` で差分を確かめ、上の「一つの仕事の流れ」で main に入れる。公開後に、版番号と主要な操作を確かめる。

## 描画キャッシュ

描画キャッシュは `render.js` の内部。演出とルール解決を分けたまま、能力・天候・盤面編集の更新をキーへ含める。`tests/tap-performance-check.mjs` は2タップ移動・取消・敵へのスライド・演出失敗復帰と、6マップの再利用／無効化を検証する。将来のマップ追加は `tests/audit.test.js` の配置・地形・連結検査も通す。

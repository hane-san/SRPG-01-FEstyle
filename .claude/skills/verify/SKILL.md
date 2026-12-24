---
name: verify
description: SRPG-01-FEstyle の変更を、実際に遊んで確かめる手順。ルール・数値・マップ・画面・操作・演出・音・保存を変えたあと、コミットの前、「動作確認して」「スマホで見て」「スクショ見せて」と言われたときに使う。PRの監督は steward。
---

# 遊んで確かめる

検査が通ることと、遊べることは別である。変えた所を、スマートフォンの幅で実際に指で動かすところまで行う。

## 準備

Projects のスレッドなど、リポジトリのフックが動かない場所もあるので、変数が空なら自分で入れる。

```bash
[ -d node_modules/playwright ] || npm install --no-save --package-lock=false playwright@1.57.0
export CHROMIUM_EXECUTABLE=${CHROMIUM_EXECUTABLE:-$(ls -d /opt/pw-browsers/chromium-*/chrome-linux*/chrome | sort -V | tail -1)}
npm run dev > /tmp/srpg-http.log 2>&1 &      # http://localhost:4173 。使い終えたら止める
```

## 変えたものに合う確かめ方

| 変えたもの | 確かめ方 |
|---|---|
| どれでも | `npm run check`（約35秒） |
| ルール・数値・マップ | 加えて `npm run simulate`。変える前の結果と並べる |
| 画面・操作・演出 | 関係する `tests/*-browser.mjs` を1本ずつ `node` で実行し、下の「触る」で自分でも動かす |
| 保存 `save.js` | 前の版の保存データを入れて開き、続きから遊べるか。形式を変えたら同じPRに移行の検査 |

`npm run test:browser`（29本、クラウドで約14分）は `&&` でつないであり、最初の失敗で残りが動かない。まとめて見るときは1本ずつ回し、全部の結果を集める。演出の時間を測る検査は、ほかの重い処理と同時に動かすと落ちることがある。落ちたら、変更する前の main でも落ちるかを比べてから原因を決める。

## 触る

`tests/browser-helpers.mjs` が、端末・指の動き・状態の読み取りをまとめて用意する。使い捨てのスクリプトを `/tmp` に置く。

```js
import {launch, setup} from '<リポジトリ>/tests/browser-helpers.mjs';
import {createGame} from '<リポジトリ>/engine.js';
const browser = await launch(), t = await setup(browser, 390, 844);
await t.reset(createGame());                                   // 第1章の始まりを保存に入れて読み直す
const camp = (await t.state()).map.camp;
await t.tap(camp); await t.page.locator('#deploymentList button').first().click();   // 城から出撃
await t.slide(camp, {x: camp.x, y: camp.y - 1}); await t.settled();                  // 指でなぞって移動
await t.page.screenshot({path: '/tmp/srpg.png'});              // 必ず目で見る
await t.endTurn();
console.log((await t.state()).turn, t.errors, await t.page.evaluate(() => document.documentElement.scrollWidth - innerWidth));
await browser.close();
```

## 壊しにいく

変えた所について、うまくいく手順のほかに、困る手順を二つ三つ試す。

- 同じボタンの二度押し、なぞっている途中で指を離す、敵の上や盤の外で離す、演出の最中の操作
- 幅320と横向き（844×390）
- 途中で読み直す：盤面・消音・章の進みが戻るか
- 端の状況：残り一人、HP1、補給0、全員が城の中、章の最後の一手

## 報告

実行したことと見えた結果をPRに書く。落ちたら、直す前にエラーをそのまま示し、検査を緩めない。iPhone 実機・実際の音・面白さは確かめられないので、未検証と書く。

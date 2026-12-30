# FIELD COMMAND / 戦線指揮

## 1. This game and the other two

This is the canonical `hane-san/SRPG-01-FEstyle` repository (formerly `hane-san/SRPG`). The other games, such as `hane-san/ARPG-02-retrostyle` and `hane-san/ARPG-01-SkyrimStyle` (the Nagi island game), are independent. Section 2 says how to work, section 3 what must not break.
Entry documents: current rules [docs/hp6-campaign-design.md](docs/hp6-campaign-design.md) (v0.8.0, read first) and [docs/p3-specialists-playtest.md](docs/p3-specialists-playtest.md); commands, risk levels and file map [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md); [docs/DESIGN.md](docs/DESIGN.md); [docs/DECISIONS.md](docs/DECISIONS.md) (dated history, including the original text of sections moved out of this file on 2026-11-14); [docs/ROADMAP.md](docs/ROADMAP.md); findings [docs/input-performance-0.7.0.md](docs/input-performance-0.7.0.md). Claude Code imports this file from `CLAUDE.md`; Codex reads it directly.
**Current v0.8.0 rules supersede older examples.** P3 specialists and the all-reserve castle opening are in main; the old all-class P3 stance and initial two deployed allies are historical. HP6 branch changes intentionally replace earlier shooter/healer/attrition contracts. The finale narrative is documentation only, not implemented.

## 2. 進め方の原則（2026-12-30 改版）

はねさんの常設の指示。進め方・確認・マージについては、この節だけが正本。ほかの文書や古い Issue・PR の記録と食い違ったら、この節に従い、食い違う文のほうを直す（日付つきの記録は、当時のまま残す）。これより優先するのは、はねさんがいま出している指示だけ。

### 進め方

1. **終わりまで止まらない。** 終わりとは、PR が main に入り、main の検査と Pages の公開が成功し、push していない変更・開いたままの自分の PR・古くなった説明が残っていないこと。途中で「続けますか」と聞かない。
2. **細部は任されている。** 名前、見た目、音、数値の微調整、構成、作る順番、直し方など、あとから一言で変えられることは自分で決める。迷ったら、作品の方向（3節の不変条件、`docs/DESIGN.md`、`docs/DIRECTION.md`）に近いほうを選び、理由を PR に一行書く。
3. **止まって聞くのは、次の四つだけ。** 推しを添えて一度にまとめて聞き、待つ間も、答えに左右されない部分は仕上げる。
   - 消すと戻らないものに手を付ける（遊ぶ人の設定や保存、公開済みの曲や記録、Git の履歴）
   - お金、アカウント、秘密の値、GitHub の Settings・Ruleset、リポジトリ名・表示名・公開 URL を変える
   - 3節の不変条件か、はねさんが前に決めたことを破らないと実現できない
   - 行き先が二つ以上あり、どれを選ぶかで別の作品になる
4. **大きな仕事は、一つずつ閉じる。** 遊んで確かめられる大きさに分け、一つを「終わり」まで進めてから次に移る。使える枠や時間が残り少なければ、新しい一つを始めない。途中で止まるしかないときは、動く所までを入れるか下書き PR にして、現在地・試したこと・次の一手を書く。
5. **動かして確かめてから「できた」と言う。** ゲームを変えたら `/verify`（`.claude/skills/verify/SKILL.md`）の手順で実際に遊び、画面を目で見る。iPhone 実機、実際の音、面白さは「未確認」と書き、確認待ちを理由に止まらない。
6. **落ちたら、原因を見つけて直す。** 「たまたま」で片づけず、同じ手を繰り返さない。手を変えて三度試しても直らなければ、main を動く状態に戻し、分かったことと残る道を報告する。
7. **範囲は、頼まれたことと、それを完成させるのに要ること。** 途中で出会った壊れた検査・道具・古い説明は直す。別の改善や、頼まれていない新しい仕組み（新しい兵種、物語の設定、配置や数値の再調整など）は作らず、最後に一言で知らせる。
8. **決まりは一か所に、今の形だけを書く。** 決まりが変わったら古い文を書き換え、経緯は `docs/DECISIONS.md` に日付つきで残す。「当面」「最新」の節を積み重ねない。
9. **報告は日本語で、結論から短く。** 遊ぶ人から見て何が変わったか、確かめたこと、未確認のこと、試してほしい所。決めてほしいことがあれば最後に。会話はゆるふわお嬢様口調（一人称「わたくし」、呼び名「はねさん」）で、論理は厳密に。リポジトリの文書・PR・コードは普通の文体で書く。

### 採用とマージ

- **採用済み**：はねさんが会話で頼んだこと、持ち主のアカウントが立てた Issue・PR（GPT・Codex・Claude の代理を含む）。会話で頼まれた仕事に Issue は要らない。
- **採用していない**：タイトルが「提案」で始まる、本文でこの変更を「未採用」「保留」と書いている、`hold`・`proposal` ラベルが付いている。実装もマージもしない。
- **マージの条件**：PR の先頭のコミットで `rules`・`browser`・`gate` が成功し、main と競合しない。この条件を満たす採用済みの PR は、Claude・Codex がマージしてよい（はねさんの指示、2026-11-14）。はねさんの承認・独立監査・実機確認は条件ではなく、していなければ「未実施」と書く。
- **マージのしかた**：作業したセッションが merge commit で入れ、main の検査と Pages の成功まで見届ける。見届けられないときだけ、GitHub の auto-merge を仕掛ける。
- **main が赤くなったら**：ほかの作業より先に、直す PR か戻す PR を出す。`autopilot-stop` の Issue を閉じるまでが仕事。
- **危険度 high の変更**は、PR 本文に短い技術設計を書いてから実装する。見分け方は [DEVELOPMENT](docs/DEVELOPMENT.md)。
- **この作品の追加**：ルール・数値・マップを変えたら `npm run simulate` を実行し、結果を PR に書く。保存の形式を変えるなら、同じ PR に移行の検査を入れる。

### しないこと

- main への直接 push、force-push、履歴の書き換え、PR の Approve。
- 検査を通すためのテストの削除・省略・弱体化。仕様が変わったときだけ、理由を書いて直す。
- GitHub の Settings・Secrets・Variables・Ruleset の変更。`.github/workflows` は、検査や自動操縦の修理が仕事に含まれるときだけ変える。
- 頼まれていないほかのリポジトリの変更。
- 秘密の値、個人のチャットの全文、手元の検査の画像や道具のコミット。

### どこに書くか

| 書くこと | 場所 |
|---|---|
| 今の仕様と、壊してはいけないこと | この文書の3節、[DESIGN](docs/DESIGN.md) |
| 決めたことと、その経緯 | [DECISIONS](docs/DECISIONS.md) |
| 残っていること、試してほしいこと | [ROADMAP](docs/ROADMAP.md) |
| 物語・世界観の方向 | [DIRECTION](docs/DIRECTION.md)（採用された部分だけを実装する） |
| 検査の範囲と限界 | [QA](docs/QA.md) |
| Issue から自動で進める仕組み | [AUTOPILOT](docs/AUTOPILOT.md) |

## 3. Game invariants (current values)

### Turn, combat and input rules

1. P1 ally action -> P2 enemy -> P3 ally support -> P4 announced events.
2. No enemy general-unit P3 skills, hit/miss RNG, hidden lethal events, squad attrition resources or asset reuse from Fire Emblem.
3. P3 requires no move; the only P3 specialist allies are shooter (single-target artillery) and mage/healer/medic (temporary mage-family single-target healing). No P2 counter from any ally specialist, even without ammo; no consumption if no valid target.
4. Public commands are attack/wait only. Normal ally classes (shield/sword/bow/horse) use P1 attack, P2 counter, no P3. Allied specialist units (shooter and mage family) cannot P1 normal attack or P2 counter; stationary wait arms finite P3 artillery/healing when charged. Moved wait never arms P3. Omitted units wait in place. H1/H0/H2 settings are legacy/unused in HP6.
5. All deployed and reserve combatants have maxHP6. Normal damage is deterministic and minimum1, basic attack2, advanced melee3, shield innate damage reduction1/2, shooter range3 deals1. P3 stationary support attacks one valid target, no counter, one supply on successful effect only. Rain map05 cycles clear/clear/light/heavy/light; movement reduction is foot2/horse3 for light, foot3/horse4 for heavy, minimum1 on both teams. All reach/routes/AI/threats must use engine.movement without altering base stats.
6. Mage-family P3 heal affects one wounded ally at Manhattan distance1 for +2 (no self/diagonal). Only P3 specialists carry up to two stance supplies, replenished by one at start of ally turn near its castle. Moving prevents P3. No emergency healing at zero supply. Full-HP units are unaffected.
7. Announce artillery at prior P4; spawned units first act at next P2.
8. Classic named death is permanent, but the same army slot gets a generic soldier of equal basic class/rank next chapter. Generic units lack named-only choice skills. There is no repair/penalty reward deduction for death. Retry restores chapter-start state; Casual returns named units next chapter.
9. After selecting an ally, tapping a legal empty destination with no attack targets immediately commits move + ordinary wait. An attack-capable destination press anchors that tile: slide onto an enemy, release to the forecast, then choose Attack once. Releasing without a target restores the pre-press draft. Tapping the selected unit or an invalid destination cancels. Dragging from the unit still opens Attack / Wait / Back and allows an explicit wait in an attack-capable tile. Choices are disabled while the route finger is still held; after release, choosing Attack or Wait commits immediately; do not add a separate command/confirm step. Back/cancel/multitouch never consumes an action. Save the complete resolved P1 command before its presentation, never an intermediate visual/playing phase; finished outcomes may persist at their final phase.
10. All tests/maps use one engine; keep settings independent (casual is not an enemy difficulty).

11. Battlefield geometry and scroll offsets must stay identical through selection, command/menu/details open-close, cancel, commit and warning appearance. Command controls live in a fixed-height dock outside the clipped map viewport; opening or hiding controls cannot change its reserved height. On landscape phones (height ≤500px, width ≥600px) the same dock is a fixed 300px column to the right of the map (Issue #21, adopted 2026-10-22); its size likewise never changes with state. Only explicit navigation, zoom and resize may adjust the camera. Holding a route near an edge is explicit navigation and may auto-scroll. Keep the 44px touch targets.

12. Route previews and movement events must use engine.routeTo, the weighted movement field shared with reachable. Pointerdown on an unselected ready ally selects it immediately and captures the gesture. Sliding into an enemy keeps the last legal firing position or finds a legal approach. Enemy contact may update the draft preview while still held, but command controls stay hidden throughout the drag; release shows the quick menu. Unit-origin drags only preview; the two-tap non-attacking move is the explicit commit exception. Empty/outside-range drags pan through game handlers. Set touch-action:none before pointerdown and suppress map contextmenu, selection and touch callouts. Cancellation/multitouch restore the entire pre-press draft.
13. Animate movement along adjacent route tiles, then first strike, then a legal counter as separate engine observations. Present enemies sequentially. Playback speed/reduced motion/sound must not change results or enable input mid-command. Sound starts only after a user gesture and has persistent mute.

### Classes and roster (Issue #68, limited trials #71/#72 via PR #75)

- Seven playable base professions: sword=軽装兵, shield=重装兵, spear=槍兵, bow=弓兵, horse=騎兵, mage=魔術師, shooter=砲兵. bandit=賊 is enemy-only and **not a rename of light infantry**. Internal IDs sword/shield/bow/horse/mage/shooter stay for saves.
- Legacy healer/medic types are collapsed into mage while all nine slots, two cavalry and **three P3 healer slots** remain. Teo (a8) stays a mage. Legacy saves keep healer supplies and battle progress.
- Spear deals +1 deterministic damage against horse. The only active placements of the new classes are: map01 enemy `e1` bandit, map04 allied reserve `aux-shield` spear, map06 enemy `extra-5-0-2` spear. The named nine-person roster, three mage healers and two cavalry are unchanged.
- Otherwise preserve the six maps, enemy IDs/positions/types/AI, numeric balance, HP6, sortie/cap/P1–P4, P3 static heal/artillery, progress and save key. Balance is carried forward and reevaluated later: do not opportunistically add bandits, rebalance maps, place further spears or exchange roster members. Further placements, roster exchanges and raid targeting are separate decisions; #70 remains a proposal. Spec: [docs/base-classes-68.md](docs/base-classes-68.md), audit: [docs/issues-pr-audit-20261026.md](docs/issues-pr-audit-20261026.md).

### Castle opening (Issue #29) and command flow (Issue #96)

- All allied characters begin in the castle reserve; zero on-board allies at map start. Players tap the castle, choose the glyph/name, and gesture from the castle to the destination. Turn 1 permits two voluntary sorties, later turns one; the board maximum stays five. No resource, state or save changes before command validation. Production `createGame` starts with no deployed ally; historical 2-ally placement tests may seed old positions explicitly.
- Only a committed `deployAndAct` emits a `deploy` observer (its provisional `line` field stays in the event data). Playback shows **no subtitle and adds no wait**: the short gate clank overlaps the first step and the sortie then moves/attacks like any other order. Preserve input lock and save atomicity.
- Allied specialists (healing mages, artillery) have no Attack button. End turn reads 「敵フェーズへ（未行動n）」, counting board units only, and its confirmation offers 「未行動の部隊へ戻る」. Trial A (menu toggle 「移動操作」, default off): releasing a unit slide on a legal empty tile moves+waits at once, and a still 0.2 s hold waits in place; the default keeps rule 9.

### Screen, report and performance contracts

Optional maps 04–06 are standalone only; retain the original three-chapter campaign. Expeditions 07–10 ([docs/expeditions.md](docs/expeditions.md)) are standalone too, and each keeps its own save (`field-command-expedition-07-v1` to `-10-v1`); never mix them with the campaign save, and let their optional honours change neither rules nor rewards. Map controls start collapsed. Command controls must never overlap the map viewport or movement/attack ranges. Keep the dock height stable during all draft and command states.

When a route is already drawn, an enemy flick must retain that endpoint and route. A secondary gesture may start at the endpoint, original selected unit or empty map. Intermediate empty cells do not edit the anchor before the final intent is known; releasing on an empty tile explicitly edits the route. Out-of-range targets disable attack and explain why; never silently choose another firing position or another target. Without an explicit route, a direct enemy selection may still suggest a legal approach. Command controls are outside the map, hidden during route editing, and show concise information with readable text (forecast/actions at least 14px); move long explanations to Details. Blue movement and the outer cyan normal-attack area must not overlap; P3 remains separately described.

Battle reports must show actual observer-driven attack/counter/heal HP changes outside the map, including offscreen actions. They persist without a dismissal and yield to the next unit selection. Commands never gain a confirmation step; end-turn confirmation is needed only for unacted units. Playback trims idle/movement delays while preserving visible ordered impacts. `npm run audit:balance` records all map policies plus campaign/difficulty examples; these are examples, not optimal play or proof of human enjoyment.

0.7 performance/input contracts: do not recompute movement/danger fields on presentation frames. Renderer owns at most two map-sized 32px-per-tile cached surfaces per live canvas, keyed by terrain/map, weather, relevant unit state and draft overlay data. Changes to positions, deaths, movement/range stats, weather, selection, warnings or terrain must invalidate the relevant layer. Clip range loops to the map even for very large future ranges. Map-editor tests must preserve valid rows, passable deployments, distinct IDs/positions and connected objectives. A later animation callback error must reject and clear scheduled work so app finalization can release its lock. Disable navigation/command controls and keyboard orders during a held routing gesture. Maintain the charcoal/plum, ivory and brass interface separately from blue/red teams and green terrain.

### Older contracts still binding where they do not conflict with HP6

Historical 0.6 audit contracts (superseded when in conflict with current HP6 design): keep surviving captains in their deployment slots after a loss; emergency recruits must not collide. At chapter-two start, an empty base duty passes to a living defender, with an adjacent healer when available; never revive a named lost captain. New enemy specs may explicitly set HP/DEF; default ally class stats and shooter fragility remain intact. Keep stable enemy IDs across map revisions.

### Product boundaries

- Static ES modules, no build step, no runtime dependencies or CDN. Pages: `https://hane-san.github.io/SRPG-01-FEstyle/` (case matters; the former `/SRPG/` URL returns 404). No service worker.
- Original assets and music only; no borrowed melodies, samples or Fire Emblem assets.

## 4. Commands and file map

- Static ES modules, no build step, no runtime dependencies or CDN.
- `npm run dev` serves repository root on port 4173.
- `npm run check` runs syntax and deterministic rules tests on Node.js 22+.
- `npm run simulate` reproduces the baseline policy comparison (not an optimal strategy solver).
- Optional browser QA: `npm install --no-save --package-lock=false playwright@1.57.0`, `npx playwright install chromium`, serve root, then `node tests/browser-check.mjs`, `node tests/interaction-check.mjs`, `node tests/overlay-check.mjs`, `node tests/usability-check.mjs` (or `npm run test:browser`).
- Production URL (Pages enabled): `https://hane-san.github.io/SRPG-01-FEstyle/` (case matters). The former `/SRPG/` Pages URL returns 404.

- `data.js`: maps, terrain, positions, wave caps, roster. Coordinates are zero based. UI coordinates are one based.
- `config.js`: combat numbers, classes, skill descriptions.
- `engine.js`: pure deterministic commands and phases, no DOM or storage.
- `render.js`: original procedural pixel art / range overlays.
- `app.js` and `style.css`: quick-action battle UI, campaign, keyboard; Attack/Wait are the final choice with no extra confirmation.
- `ui-model.js`: forecast/target/slide/next-ready helpers; delegate rule calculations to engine.
- `playback.js`: tile interpolation and ordered hit/counter/heal presentation; never resolve rules here.
- `audio.js`: original Web Audio cues, gesture unlock, persistent mute; audio failure cannot block play.
- `music.js`/`music-extra.js`: original 26 tracks preserved as No.01–26, plus sixteen newly composed sorrowful-heroic candidate tracks No.27–42. Per-map P1 and P2–P4 assignments use stable `MAP_TRACK_NUMBERS`; see `docs/music-catalogue.md`. Includes melody/harmony/bass, Web Audio lookahead scheduling and independent persistent music preference/volume. Initial music OFF, effects ON. P1 uses ally score; P2–P4 share a hostile score without restarting between those phases. No borrowed melodies or samples. Pause in background; require a gesture to unlock.
- `assets/`: temporary original knight app icon and exported PNGs; `npm run icons` uses optional sharp.
- `ui-input.js`: single pointer gesture tracking; a drag that returns to its origin is still a drag.
- `save.js`: optional local storage, validation, P1/finished-state restore.
- Read `docs/balance.md` before changing balance; preserve open hypotheses rather than calling them resolved.

## 5. Releases, records and handoff

- `node scripts/release.mjs X.Y.Z` updates version tags on every ES module edge, CSS URL, package and version.json.
- v0.8.0 is not combat-save compatible with v0.7.0 or earlier; preserve new v0.8 saves and fail safely on older state. The P3 area-heal rule applies prospectively.
- Pages deploys from main / root. No service worker.
- Include playtest findings with actual observations; never claim iOS hardware testing from Chromium emulation.
- Do not commit test-results/, node_modules/, browser executables, credentials or personal chat context.

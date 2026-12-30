# 採用判断の記録

採用済み／提案／保留／変更・旧仕様／未検証を分ける。
新しい判断には日付、決裁者、根拠Issue/資料、理由、影響と受入条件を記録する。
実装状態はmainのコード・テストと照合し、PRがあるだけで完了にしない。

## D011 — 兵種8系統への再配置（2026-10-24、採用／数値調整は保留）

- 後続の現在地：#71/#72→PR #75で01敵賊・04追加味方槍・06敵槍は限定試作としてmain統合済み。以下は初回#68の移行判断の記録。「未配置」を全期間の禁止と解釈しない。[2026-10-26監査](issues-pr-audit-20261026.md)を参照。ネームドの配属変更や全マップへの水平展開は引き続き別採否。

- はねさん採用：「軽装兵・重装兵・槍兵・弓兵・騎兵・魔術師・砲兵」＋**敵専用の賊**を基本兵種とし、祈祷隊・救護隊は魔術師へ統合。賊を軽装兵へ統合しない。
- **「ゲームバランスは今のを引き継いで、追って再調整」**が今回の明示条件。現行のマップ/敵数/敵のAI/数値/HP6/出撃/P3/P4等は維持し、兵種整理に伴う再調整は後続Issueにする。
- 旧祈祷・救護を魔術師に統一しつつ**現行9名・2騎兵・3回復枠の役割を維持**。テオを槍兵へ変えた試験は複数の既存マップ勝敗を崩したため取り消し、槍兵の実編成配属は後続に保留した。旧セーブの補充枠・固有・進行を破壊しない。
- 賊は攻撃1の敵専用型として定義し、**今回の既存マップには配置しない**。上級分岐・移動阻止・賊の大量配置・魔法攻撃は未採用。
- **保留・未検証**：槍兵の配属者と枠交換、槍兵対騎兵+1の強さ、出撃5枠の組み方、賊の配置場所は試遊後に再評価。今回の自動テストは旧ロスター勝敗の維持を優先する。
- 対応：[Issue #68](https://github.com/hane-san/SRPG-01-FEstyle/issues/68)、[基本兵種の再整理](base-classes-68.md)。main直push/自動マージは禁止し、PR・CI・既存シミュレーションの比較を通して昼ランへ渡す。

## D009 — ノンストップ試作フェーズと毎日15時の昼ラン（2026-10-21）

- 決裁：はねさん（2026-10-21のチャット）。「今はアイデアをどんどん投げて変わっていく様子を見たいフェーズ。マージまでノンストップで、帰りに遊べるようにしたい。開発中盤以降は変える」。
- 内容：毎日15時ごろ、Claude Codeの昼ランがARPG-02とSRPGの採用済みIssue・PRを監査・修正・実装し、条件（rules/browser成功・衝突なし・監査BLOCKなし・`hold`なし）を満たしたPRをmerge commitでマージ、Pagesを確認する。独立監査とiPhone試遊は夕方の試遊にまとめ、未実施は未実施と記録する。
- 維持：main直push・force-push・GitHubのauto-merge機能・Approve・Settings変更・テスト弱体化・保存キー変更の禁止。HP6・P1→P4・決定論・保存互換。マージするのは昼ランだけ。
- 終了条件：はねさんが安定化フェーズへの切替を指示したとき。手順は `.claude/skills/steward/SKILL.md`。

## D008 — 全軍城待機・出撃演出の試作（2026-10-21、未マージ）

- 決裁：全味方が本城に入った状態でマップを開始し、城タップ→キャラ選択→スライドで出撃させ、命令確定後に金属SE・一言台詞・移動を短く再生する試作を進める。
- 最初の投入量を旧・初期2隊に近づけるため、**初ターンだけ2隊、次ターン以降1隊**。盤面の同時最大5隊、HP6、P1→P4、退却とロストは維持。
- セリフは暫定で全員共通「出撃する！」のみ（字幕）。音声合成、個別複数セリフ、特殊条件は保留。
- 対応：[Issue #29](https://github.com/hane-san/SRPG-01-FEstyle/issues/29)、[試遊手順](castle-sortie-playtest.md)。P3専門化ブランチ（PR #27）の上へPR #31を積む。PR #25高速入力との統合差分は未解決。
- high：出撃処理・入力・保存・序盤の防衛難度。CIと独立監査、プロデューサーによる実機試遊・承認までmainへマージしない。

## D007 — P3専門職の試作採用（2026-10-21、試遊評価は未了）

- 人間判断：まず既存システムで「静止待機のP3を魔術師・砲兵の専門行動にする」シンプルな方式を動かしてみる。採用範囲は **検証用ブランチ/PRの実装** であり、バランス完成やmain統合の承認ではない。
- 対応：[Issue #26](https://github.com/hane-san/SRPG-01-FEstyle/issues/26)、[試遊仕様](p3-specialists-playtest.md)。
- 暫定的に旧祈祷隊・救護隊は魔術師系回復職として残し、敵魔道隊の既存P2攻撃は維持。これらは正規兵種体系の確定を意味しない。
- 保留：槍兵・賊の実装、1〜2マス移動+P3、前進後退判定、上級職の範囲回復・攻撃、敵側P3、城制圧条件再設計。
- リスク high：フェーズ、命令、反撃、保存。CI、独立監査、iPhone実機での人間試遊と承認を待ってmain統合を判断。

## 2026-10-20：Claude Codeを監督にした明け方の巡回（採用）

- 決裁：はねさん（2026-10-20のチャット）。GPT/Codex等のPRを、Claude Codeが監督として朝までに検証・反映できるようにする。
- 時刻：毎日4:12（日本時間）。朝の通勤中に試遊・修正し、昼には利用枠が回復する配分。
- 担当：専用セッション「明け方の監督巡回（独立監査担当）」へ、定期タスクが届く。対象は ARPG-01・ARPG-02・SRPG・chess・ADV の5リポジトリ。PRの実装に関わっていないセッションなので、独立監査として記録できる。
- 権限：PRの目的の範囲内の小修正は、検査を通してから、1回の巡回につき1回までPRブランチへpushしてよい（はねさんが方針をClaudeに委任）。マージ・承認・main直push・force-push・Settings変更はしない。手順は `.claude/skills/steward/SKILL.md`。
- 経緯：Claude Codeのセッションから作った「毎回新しいセッション」型の定期タスクは、リポジトリが付かずGitHubが403になった。リポジトリ付きの専用セッションへ届ける形に変え、2026-10-20に接続を試運転済み（5リポのclone・PR一覧の取得・ARPG-01のcheckが成功）。

## D001 — 共通のAI開発運用（2026-10-18、採用済み・導入PR）

- 決裁：はねさん。提供資料「261018_AIゲーム開発_実行マニュアル」（v1.0）と、SRPG→Koitototsukuruの順で導入する採用判断。対応：[Issue #10](https://github.com/hane-san/SRPG/issues/10)。
- 理由：CodexとClaude Code/Sonnetの双方へ、同じ受入条件・検証証拠を渡せるようにする。GitHub Docs/Issue/PRを受渡しの正本にする。
- 採用：Chatの採否→Issue→専用ブランチ→PR→CI→リスク別独立監査→人間の試遊・承認→main。高度設計・重点監査には必要時Opusを使う。モデル名・版は固定依存にしない。
- 共通化する範囲：開発契約、文書の役割、テンプレート、検証と監査の記録。各作品のエンジン構造・テストコマンドは個別に維持する。
- 受入：既存の重要記録と不変条件、PR CIを保ち、main直pushの旧案内を修正。PASS/WARN/BLOCKを機械的な必須チェックと混同しない。
- 導入PR作成時点では未実施：main保護の管理画面設定、両実装ラインでの運用試行、独立監査・実機試遊、夜間Routine。文書追加だけで設定完了とみなさない。
- 2026-10-18追記：人間がPR #11をマージしmain保護を設定。APIでmainへの適用を確認し、統合後CI・Pagesも成功。[対象SHA・設定と残る検証](rename-preparation.md#基盤統合後の現在地2026-10-18追記)を参照。失敗CIのマージ制限は検証専用PR #14でblockedを確認後に閉じ、mainは不変。独立監査・実機試遊・夜間Routineは未実施。

## D002 — 現行HP6設計を参照（既存判断の索引）

- 根拠：[HP6・出撃・ロスト仕様 / 2026-10-18](hp6-campaign-design.md)、[README](../README.md)、導入前main `a42c97106ba945f4124bc1b2c7cdb89653c942f0`。
- 実装済みの試作範囲：HP6、城の予備と逐次投入、単体P3支援、補給、ネームド戦死と一般兵補充、暫定昇格、3章連戦。新しいゲーム判断は追加しない。
- 変更・旧仕様：HP6以前の耐久・複数対象P3支援・戦死ペナルティ・旧保存の記録。現行仕様と衝突する箇所は履歴として保持する。
- 未実装／保留：最終章の物語・無限増援・外伝・詳細な上級分岐。人間プレイでの難度・一般兵編成の完走は未検証。
- この一覧は既存資料の索引。新たなゲーム仕様の採用・実装を意味しない。

## D003 — 改名は別工程（初期計画の履歴）

- 初期計画時のrepoは `hane-san/SRPG`、Pagesは `https://hane-san.github.io/SRPG/`。現在の確定名はD005を参照。
- 提供マニュアルの目標repo `hane-no-SRPG01` と表示名「英雄叙事詩」は別の移行工程で扱う。今回、改名・URL・manifest・内部保存キーを変更しない。
- 旧Pages URLの転送を仮定せず、移行時は配信パス・ホーム画面登録・設定と保存を別途検証する。

## D004 — 当時進行中だった別作業（履歴、2026-10-18確認）

- [PR #7](https://github.com/hane-san/SRPG/pull/7)：出撃UI・SE・HP表示。
- [PR #9](https://github.com/hane-san/SRPG/pull/9)：BGM42曲化。
- 本導入では取り込まない。AGENTS / DEVELOPMENTの編集が重なるため、後から統合する側で差分を確認して共通契約を保持する。

## D006 — Claude受渡し前の未反映変更を整理（2026-10-20）

- 人間の明示依頼：ゲームプロジェクト、特にFE風SRPGと2DレトロRPGの停止作業・カメラ/UI・未反映PRを整理して、Claudeへ渡す前に綺麗にする。関連修正と通常のPR統合までを今回の承認範囲とする。
- PR #7/#13/#18は統合済み。PR #16も最新mainとの競合を解消し統合済み（`2f9da4c8015ad889016e4e7857732ebb429e27ab`）。PR #9の既存採用済み42曲化を最新mainへ追随。追加のゲーム設計を採用したものではない。
- mainのHP6戦闘・配置・フリック・ドック・保存を維持し、既存26曲とマップ割当は不変。新曲16曲は試聴候補であり、各マップへの採用判断は別途。
- main直接push・force push・auto-merge・Settings変更はしない。CI・独立レビューを確認して通常mergeし、iPhone実機と音楽的評価は未検証のまま残す。

## D005 — 人間が確定した現在のrepo名へ追随（2026-10-19、採用済み）

- 決裁：はねさん。実際の改名とPR承認・統合後に「ここに合わせて進める」と指示。現在の正本は `hane-san/SRPG-01-FEstyle`。以前のhane-no-*は旧案であり追加Renameしない。
- 人間が統合したPR #13 / #7を含む最新main `46e17724accda307c1ab8ee9ced2da43a45745cd` を基準に現在参照とパス検査を修正。対応：[Issue #15](https://github.com/hane-san/SRPG-01-FEstyle/issues/15)。
- 表示名と技術ID・保存・ゲーム仕様・CI定義を維持。古い名前・URL・SHA・run・判断の記録は履歴として保持する。[現在地](rename-preparation.md#確定した現在地2026-10-19)を優先する。
- 独立レビューの実施記録とiPhone実機・ホーム画面・外部AIの選択は未確認。人間の承認・統合やCI成功をその証拠に置き換えない。

## D010 — 城を空にしない（2026-10-23、採用済み）

- 決裁：はねさん。map05で「守将を倒さないなら城に雑兵1人が残るのは良い」と判断し、システムの統一のためmap02・map03にも同じ規則を適用するよう指示。優先順位は原案への忠実さより、SRPGとしての戦略的な面白さとバランス。
- 規則：守将が北城の上にいないマップでは、普通の弓兵1隊（`castle-guard`、hold、上級職ではない）が北城を守る。`data.js` の `castleGarrison` が全マップに同じ判定を行う。map01・map04は守将が城上なので変化なし。map02・03・05・06が該当。
- map03は守将を城門前（7,2）へ移し、北の盾e5を中央街道から北西の脇（5,3）へ、東の剣e3を東街道の奥（10,8）へ移した。中央の一列進軍が盾で詰まる問題と、東の橋の迂回が成り立たない問題への対応。map02は城の守備兵の分だけ北西の守備隊（e4・e2）を1〜2マス西へ寄せ、城の西側を開けた。
- 追加決裁（同日、はねさん）：map02は東の道が最速・無損失（T8）になったため、東街道の奥（13,4）に弓兵e7（hold）を置く。中央の反攻はT11のまま、東の迂回はT17・損失ありの代替路になる。map03は守将を城門前へ出して短くなった変更を残す。map03の東の橋の「危険と見返り」の釣り合いは試遊まで保留。
- 既存のv0.8途中保存は守備兵なしのまま読み込める（テストで確認）。新しい戦闘から守備兵が配置される。
- シミュレーションは参考の方策であり、人間の面白さや最適解の証明ではない。独立監査とiPhone実機の試遊は未実施。

## D111 — フィギュアの立体/材質と「ため→打撃→即連鎖破砕」（2026-11-03）

- 決裁：はねさんの追加試遊依頼。採用内容と実装前技術設計は [#111](https://github.com/hane-san/SRPG-01-FEstyle/issues/111)。今回は手動セッションの既存の実装・通常マージまでの明示依頼を継続し、定期運用は変更しない。
- 01/04両3D案の造形、滑らかな法線と材質、模型台座と影、実三角形の選択を更新。動的描画は可視範囲へ絞る。ゲームルール・数値・保存・世界観の正式決定は追加しない。
- 最新の打撃感を標準 `impact` とし、接触時に数字と最初の破砕を同期。旧 #101 の数字先行待ちは `crystal` 比較で保持。構え・打撃の原合成SEを更新し、実損失HP・反撃・短縮演出を維持する。[詳細・検証・試遊](figurine-impact-111.md)。
- 独立監査、iPhone/WebKit実機、実耳・美術の人間評価は未検証。CI/模擬ブラウザ/波形検証をこれらの完了とみなさない。

## D113 — 半分HP・薄色から破砕・撃破の溜めと破裂（2026-11-03、採用）

- 決裁：はねさん。「HP6を3つの半分ずつ欠ける形へ」「拡大時は2人の小HPを隠す」「打撃で薄色→破砕→一拍」「撃破は一瞬ためて破裂」を採用し、実装PRを依頼。[Issue #113](https://github.com/hane-san/SRPG-01-FEstyle/issues/113)。
- 独自の◆を初期デザインとし、通常表示/拡大/回復を同じ半片へ統一。新標準halvesで#111の接触即破砕を置換し、旧演出は比較用に残す。ルール・数値・保存・音楽は変更しない。
- [モーションと検証](half-hp-motion-113.md)。時間/大きさは試作初期値。PRとmain統合・iPhone/実耳・独立監査・人間評価の完了を区別する。

## D115 — 長押し移動の停止判定と止め直し（2026-11-03、採用）

- 決裁：はねさんの「新しいダメージモーションも含めて遊びやすく、長押しストップの引っ掛かりを滑らかに」。[#115](https://github.com/hane-san/SRPG-01-FEstyle/issues/115)。手動実装・通常マージまでの既存依頼を継続し、定期運用は変更しない。
- 「同じセルで200ms」から指の停止判定へ。6px内の手振れを許容し、同じドラッグで自動固定した地点は別の合法な空きマスで200ms止め直して訂正できる。通過だけの射撃地点保持、既存経路の継続、別空きマスの即離し取消・指を離して命令確定を維持する。
- 最新 #113/#114 の半片HP/薄色→破砕/撃破の溜め→破裂と反撃表示を保持。ルール・数値・保存・音楽を変えない。[実装と検証](hold-stop-115.md)。実機/実耳/独立監査・人間の手触り評価は未検証。

## D117 — UIの快適さの見直し：毎ターン使う操作の文字を一段大きく（2026-11-10、採用）

- 決裁：はねさんの「3本のゲームのUI面の快適さを改めてチェックして、調整してマージして」。本件に限り、このセッションのClaude Codeが通常PRのマージまで行う（最新headのrules／browser成功、最新mainと無競合、hold/BLOCKなし、通常merge後にmain CIとPagesを確認。直push・force・auto-merge・Approve・Settings変更はしない）。
- 毎ターン使う操作の文字を一段大きく：下の4ボタン 11→13px（幅375px以上。360px台は12px、340px以下は11px、横向きは従来の11px）、上の勝利条件 11→12px、SE切替 10→11px、表示の倍率 10→11px、戦場一覧の補足 10→11px、戦闘記録 11→12px、部隊名の補足 10→11px。
- ヘッダー（52/48px）・命令ドック（144px／横向き300px列）・フッターの高さと並び、盤面の配置、ルール・数値・保存・音楽は変えない。CSSだけの変更で、`style.css` の読み込みタグを更新。
- 320〜430幅と横向きで、最長の「敵フェーズへ（未行動9）」でもはみ出し・切れ・横スクロールがないことを確認。実機・独立監査は未検証。
- CI：`ubuntu-latest` がUbuntu 26.04へ移り、Playwright 1.57.0 がChromiumを導入できずbrowserジョブがテスト前に失敗したため、browserジョブだけ `ubuntu-24.04` に固定（ARPG-01／ARPG-02と同じ対処。検査内容は変更なし、Settings変更ではない）。

## 2026-11-14 — AGENTS.md の整理で移した原文（docs/slim-contract）

- 規則の中身は変えずに、AGENTS.md を5部（このゲーム／現在のフェーズと契約／現在の不変条件／コマンドとファイル／リリースと引継ぎ）に組み直した。
- #68と#29の節は、現在有効な規則だけを AGENTS.md の「3. Game invariants」に要約し、経緯を含む原文を以下にそのまま残す。現在値の正本は AGENTS.md。

### Compact base classes (owner adoption 2026-10-24, Issue #68) — original text

- Keep only seven playable *base* professions: sword=軽装兵, shield=重装兵, spear=槍兵, bow=弓兵, horse=騎兵, mage=魔術師, shooter=砲兵; bandit=賊 is enemy-only, **not a rename of light infantry**. Internal IDs sword/shield/bow/horse/mage/shooter stay for saves.
- Collapse legacy healer/medic types into mage while retaining all nine slots, two cavalry and **three P3 healer slots**. Teo (a8) stays a mage after the collapse; do not assign a spear to the existing roster until a follow-up balancing decision. Legacy saves must preserve healer supplies and battle progress.
- Preserve current six maps, enemy IDs/positions/types/AI, existing numeric balance, HP6, sortie/cap/P1-P4, P3 static heal/artillery, progress and save key. Only spear's +1 deterministic damage vs horse is the first small combat experiment. Do **not** opportunistically add bandit mobs or rebalance maps here.
- **Balance is carried forward now and reevaluated later.** An early Teo-to-spear trial broke multiple historical map outcome tests, so the roster change was reverted; spear anti-cavalry exists as a unit-tested rule only, not an active campaign unit. Full specification: [docs/base-classes-68.md](base-classes-68.md).

**Later adopted limited trials (#71/#72, integrated by PR #75):** map01 enemy `e1` is a bandit, map04 allied reserve `aux-shield` is a spear, and map06 enemy `extra-5-0-2` is a spear. These three placements supersede the original #68 no-placement restriction only for those slots. The named nine-person roster, three mage healers and two cavalry remain unchanged. Further placements, roster exchanges and raid targeting are still separate decisions; #70 remains a proposal. See [the audit and remaining work](issues-pr-audit-20261026.md).

### Issue #29 castle opening (integrated into main) — original text

- All allied characters begin in the castle reserve; zero on-board allies at map start. Players tap castle, choose the glyph/name, and gesture from the castle to their destination. Turn 1 permits two voluntary sorties; later turns permit one, board maximum remains five. No resource, state, or save changes before command validation.
- Only committed `deployAndAct` emits a `deploy` observer (its provisional `line` field stays in the event data). Since Issue #96 (owner decision 2026-10-31) playback shows **no subtitle and adds no wait**: the short gate clank overlaps the first step and the sortie then moves/attacks like any other order. Preserve input lock and save atomicity.
- Issue #96 also removes the Attack button for allied specialists (healing mages, artillery), renames end turn to 「敵フェーズへ（未行動n）」 counting board units only, and offers 「未行動の部隊へ戻る」 in the confirmation. Trial A (menu toggle 「移動操作」, default off) lets a unit slide released on a legal empty tile move+wait at once and a still 0.2s hold wait in place; the default keeps rule 9 below.
- Existing P3 specialist rules from PR #27 still apply. PR #31 was originally stacked on that branch; the combined work is now in main through PR #33. Do not reapply the historical branches.
- Historical 2-ally placement tests can seed old positions explicitly; production `createGame` must start with no deployed ally.

## 2026-12-30 — 進め方の原則を一か所にまとめる（採用）

- 依頼：はねさん（2026-12-30のチャット）。細かい部分は任せ、キリの悪いものを残さずに自動で進むようにしたい。矛盾と古い記述もなくす。
- **決めたこと**：進め方・確認・マージの正本を `AGENTS.md` の2節だけにする。中身は、終わり（マージ、mainの検査、公開）まで止まらない、細部は決めてよい、聞くのは四つの場合だけ、一つずつ閉じる、動かして確かめる、など。
- **なくした矛盾**
  - 「人間の試遊・承認のあとでマージ」「auto-mergeはしない」（開発手順・設計索引・検証・物語の方向性）と、「必須チェックが通ればマージ」（2026-11-14の指示）が並んでいた。後者に揃えた。
  - 「medium以上は独立監査が必要」と「監査はマージの条件ではない」が並んでいた。条件ではないと決め、していなければ未実施と書く。
  - 「マージはauto-mergeに任せる」と「セッションが自分でマージしてよい」が並んでいた。作業したセッションがマージして見届けるのを標準にし、auto-mergeは見届けられないときだけにした。
  - 「見回りの定期タスクが毎日4時台に動く」と書いてあったが、2026-11-16から止まっている。動いているかどうかは文書に書かず、スケジュールの画面で見る。
  - READMEで、入っている変更（全員が城から出撃、P3専門職など）を「未マージ」「審査中」と書いていたのを直した。
  - 遠征07〜10（PR #127）が不変条件と設計索引に載っていなかったので足した。
- **変えていないこと**：ゲーム、ルール、数値、保存、3節のほかの不変条件、必須チェック、してはいけないこと、`gate` の判定。
- あわせて、クラウドの開始時フックがブラウザを見つけられないとき、黙って終わらずに知らせるようにした。

## 2026-12-30 — 手間のかけ方を、仕事の重さで変える（採用）

- 依頼：はねさん（2026-12-30のチャット）。バグの確認のように深い考えが要る所では、何重にもしっかり確かめる。節約や速さを優先する場面では、速く軽く済ませる。いまのモデル（Opus 5.6）に合わせる。
- **決めたこと**：`AGENTS.md` の2節に「手間のかけ方」（速く・ふつう・とことん）を足した。「とことん」の手順は `.claude/skills/bug-hunt/SKILL.md`。このスキルを使う間だけ、考える深さ（effort）が high に上がる。一つの症状なら原因が分かった所で「ふつう」に戻し、分けて探すのは総点検のときだけにする。
- **理由**：Claude の公式の案内（2026年12月）による。Opus 5.6 は言わなくても多めに確かめるので、軽い仕事には上限を書いておかないと遅くなる。同じ仕事をサブエージェントに渡しても答えは良くならないが、作った経緯を知らない確認役は効く。ほかのエージェントの言い分に引きずられやすいので、指摘は再現してから直す。
- あわせて、`AGENTS.md` の4節と `docs/DEVELOPMENT.md` に二重にあったファイルの説明を、後者の一か所にまとめた。
- **変えていないこと**：ゲーム、3節の不変条件、必須チェック、マージの条件、してはいけないこと。
- 作った経緯を知らない確認役に文面を読ませ、出てきた穴（一つの症状にも大人数で探す、新しいファイルが受け持ちに無い、など）を直してから入れた。
- 同じ日に、作った経緯を知らない確認役にもう一度、依頼の例を見せて段と手順を選ばせ、二通りに読めた所を直した：頼まれたことそのものが3節の値や決まりを動かすときは、聞かずに進める。色や大きさだけの直しは危険度 low。指摘は重い順に試す。確認のあとに直したら、その差分だけを、また新しい一人に見せる。数値を一つ動かすだけなら medium、いくつも動かすなら high。版番号を上げるのは、ルールか保存が変わるときだけ。
- 未確認：新しいセッションで、三つの段が実際に選び分けられるか。

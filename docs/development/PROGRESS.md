# 開発進捗

更新日: 2026-12-11 (JST)

## 状態

- 現在ブランチ: `codex/feature/project-initialization`（origin/master `99d93244` をマージ済み）
- 分岐元: `origin/master` (`8d30d3469f63668fc0e2878703e028d199528103f0c08288523609cbe4f0c932`)
- 作業ツリー: origin/master `99d93244` のユーザー初期 `server/` プロジェクトをmerge commit `e0875fd` で統合し、重複するCodexの `apps/academy-server` をユーザーの `server/` に統合。統合commit `ea8725e` は独立レビュー承認済み・push済み。1E-a.2の責務ポートとキュー境界テストはcommit `4eada02` で独立レビュー承認済み・push済み。REST入力検証の1B.1はcommit `ca08fa1` で独立レビュー承認済み・push済み。PostgreSQL向けDrizzle ORM/Drizzle Kit選定記録（commit `0506eb7`、修正 `26090fc`）は独立レビュー承認済み。段階2の基盤実装を開始する。段階1DはCompose構成の静的検証済みだがDocker Engineが起動しておらず実DB起動未検証。T31/T32の実機検証は必須・未完了。依存関係は `docs/development/STAGE1-DEPENDENCY-MAP.md` に記録。
- レビュー履歴: 初期計画は `docs/reviews/STAGE0-PLAN.md`、現行技術構成は `docs/reviews/TS-STAGE0-PLAN.md`、Stage 1Aは `docs/reviews/STAGE1A-REVIEW.md`、Stage 1Bは `docs/reviews/STAGE1B-REVIEW.md`、Stage 1B.1は `docs/reviews/STAGE1B1-REVIEW.md`、Stage 1Cは `docs/reviews/STAGE1C-REVIEW.md`、Stage 1Dは `docs/reviews/STAGE1D-REVIEW.md`、Stage 1E-a.1は `docs/reviews/STAGE1E-A1-REVIEW.md`、Stage 1E-a.2は `docs/reviews/STAGE1E-A2-REVIEW.md`、ユーザー初期server統合は `docs/reviews/USER-SERVER-INTEGRATION-REVIEW.md`。
- 実装タスク: Stage 1A～1D、1E-a.1～1E-a.2、1B.1および`server/`統合commit `ea8725e` は独立レビュー承認済み。Stage 1DのCompose構文確認は成功、Docker Engine不在のためサービス起動は未実施。1E-a.1～1E-a.2はfake・型/ビルド検証の範囲で承認済みだが、SQLite・実OBS通信・再起動/実機切断復旧は未検証。1B.1のAjv検証ヘルパーはサーバー内テスト7件成功、独立レビュー承認済み。PostgreSQL ORM選定記録は隔離環境の型/DDL/容量スパイクと独立レビュー承認済み。DB接続基盤等の段階2実装はこれから。未実装の業務ルートに検証済みとはみなさない。SDK/OBS実結合はT31/T32待ち。Stage 1は引き続き分割作業中で、全体完了扱いにはしない。
- Stage 1Aの型検査/lint/unit test/build: `pnpm verify` 成功（Node 24.21.0/pnpm 11.25.0）。これはローカルスケルトンの確認で、T31/T32実機検証ではない。
- レビュー承認済みコミット: `413b50ca577fe1d45508eafaba3b0ad3a69d23327aca7bdd4528ed90658bc689`（計画文書のみ）。Stage 1Aは `827e4d292defb25c6ca7669447bf619ca61294dddc7454eeb0c2959f3874fd55`、Stage 1Bは `a1a8255af216b1a0e0417c848f52c1bd7c31856c9871f7827a6aea60ea0ef635`、Stage 1Cは `7eaf5a2ff0a5bb9d4bd6a80f3865665f084179cc41a341ebf9d1324f261117c6`、Stage 1Dは `eaaf2342b9d1d157a1526915ab624f30ec53a7881b0a1436f858042243d52b92`、Stage 1E-a.1は `d09c9e0cc83c0218b19f1c1d13a348188f9397db4f521b02ebedcae4591cfbb1` でAPPROVED。
- push / PR: `origin/codex/feature/project-initialization` は1B.1レビュー記録を含む `800be12` に一致。PR未発行。masterへの変更なし。

## タスク

| 段階 | タスク | 状態 | 依存・次の作業 |
|---|---|---|---|
| 0 | OneComme SDK・規約・OBS・OAuth検証 (T31) と通信境界 (T32) | 計画レビュー済み、実機未検証 | `docs/decisions/0001-stage0-validation-plan.md` の行列を実施 |
| 1 | TypeScript/pnpm Workspaces、Express/Nuxt、CI、Compose、OpenAPI骨格 | 分割実施中（1B.1・1E-a.2承認済み、1E-b実機統合待ち） | 依存関係と実機待ちは `docs/development/STAGE1-DEPENDENCY-MAP.md` を参照。Stage 1全体とリリースゲートはT31/T32待ち |
| 2 | PostgreSQL、ORM/マイグレーション、認証/認可、監査 | Drizzle ORM/Kit + node-postgresを選定・レビュー承認済み | DB接続・migration/repository/transaction/tenant-context・物理スキーマを段階実装。実DB試験はDocker稼働後に実施。SQLiteはT31待ち |
| 3–13 | TASKS.md記載の実装 | 未着手 | T31/T32非依存タスクは依存マップに従い先行可能 |

## 先行作業と実機待ち

- 実機検証待ち: OneComme SDK/権限/イベント/パッケージ/SQLite鍵保護と、学園ローカルシステム―OBSブラウザソース/ドックの実通信・切断復旧。T31/T32はリリース前必須。Stage 1E-b、SQLite永続化・プロセス再起動復旧、実機ACK・再接続は未完了。
- 先行可能: REST契約・実行時検証、認証/認可のプロバイダー中立ロジック、PostgreSQLのデータアクセス設計・ORM/移行方式選定、DB非依存の業務ロジック。各機能の受入条件にT31/T32が含まれる場合は実装と実機検証の完了を分けて記録する。DB実行はDocker Engine状態を確認し、使えない場合は構成・モック検証に留める。
- 次の作業: 選定記録は独立レビュー承認済み。Drizzle/pg依存を追加し、DB接続・migration runner・repository/transaction共通基盤と論理DB設計に基づく物理スキーマを段階実装する。Docker Engine停止中は実DB、競合、復旧試験を未検証として記録し、型/生成migration/unit fake等の依存しない作業を続ける。ローカルSQLiteのdriver/key storage選定・実装はT31確認まで分離する。T31/T32はリリース前必須。

## 環境確認

- 作業開始時は作業ツリー・indexともclean。
- `gh` はPATH上に見つからない。GitHub CLIの認証状態/権限は照会不能。Codex管理リモートブランチへの前回Git pushは成功済み。
- `git fetch origin` 成功。今回確認したorigin/masterのHEAD `99d93244fbec00cba906e2cd93a1a11fec6e0bc43ab160e392079bef6492be71` をmerge commit `e0875fd` でCodex管理ブランチへ取り込み済み。server統合commit `ea8725e`、1E-a.2、1B.1は独立レビュー承認後にpush済み。


## 再開時

1. `gh` の実行可否と認証を確認する（現セッションでは実行ファイル不在）。
2. ブランチ所有記録 `.git/codex/branch-ownership.json` とこの記録をGit参照・履歴と照合する。
3. わんコメとOBSが利用可能な実機でT31/T32を実施し、証拠・版・日時・再現手順を記録する。実データ/秘密は記録しない。
4. `docs/development/STAGE1-DEPENDENCY-MAP.md` に従いT31/T32に直接依存しないタスクを進める。モックと実機検証を分け、未成立の機能は要件を変えず実機待ちとして記録する。
5. 独立レビュー承認後に限り次タスクへ進む。

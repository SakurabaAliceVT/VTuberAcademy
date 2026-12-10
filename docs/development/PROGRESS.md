# 開発進捗

更新日: 2026-12-10 (JST)

## 状態

- 現在ブランチ: `codex/feature/project-initialization`（分岐元 `origin/master`）
- 分岐元: `origin/master` (`8d30d3469f63668fc0e2878703e028d199528103f0c08288523609cbe4f0c932`)
- 作業ツリー: クリーン。T31計画文書と非公開WebSocket API制約の改訂レビューはAPPROVED。T31実機検証は未実施。
- レビュー履歴: 6回（CHANGES_REQUESTED後に修正し最終APPROVED）。詳細は `docs/reviews/STAGE0-PLAN.md`。
- 実装済みタスク: なし。
- 完了した技術検証: なし。
- レビュー承認済みコミット: `881dd92a7a7b5a17cd985a8eb57a7f1cc9a0ef1bb7bf4e5f6984d3657524574a`（計画文書のみ）。
- push / PR: レビュー承認済みの文書改訂をCodex管理ブランチにpush済み。PR未発行（T31未完了）。最新push状態はローカル `.git/codex/branch-ownership.json` を参照。

## タスク

| 段階 | タスク | 状態 | 依存・次の作業 |
|---|---|---|---|
| 0 | わんコメSDK・規約・OBS・OAuth 検証 (T31) | 計画中、実機未検証 | Windows実機とわんコメ/OBSの版、許可されたテスト用アカウント・チャンネルを用意し、`docs/decisions/0001-stage0-validation-plan.md` の手順を実施 |
| 1 | Maven/Nuxt/CI/Compose/OpenAPI 骨格 | 提案のみ | 段階0の成立性確認後に構築 |
| 2–13 | TASKS.md記載の実装 | 未着手 | 先行段階の完了後 |

## 環境確認

- Git 2.47.1.windows.2。ローカル `master` と `origin/master` は初回確認時同一。
- 作業ツリー・indexに既存変更なし。
- `gh` がPATH上に存在せず、GitHub CLI認証状態・リポジトリ権限・リモートPR情報は確認できていない。
- `git fetch origin` は成功。取得後に `origin/master` との差分は認められなかった。
- Git author: SakurabaAliceVT / sakurahaarisu@mail.meigetsu.jp。
- 既存の `docs/development/`, `docs/reviews/`, `docs/decisions/` およびアプリ実装は確認されなかった。

## 再開時

1. `gh` の実行可否と認証を確認する（現セッションでは実行ファイル不在）。
2. ブランチ所有記録 `.git/codex/branch-ownership.json` とこの記録をGit参照・履歴と照合する。
3. わんコメとOBSが利用可能な実機でT31を実施し、証拠・版・日時・再現手順を記録する。実データ/秘密は記録しない。
4. 段階0がすべて成立するまでアプリ実装を開始しない。未成立の機能は要件を変えず制約を分類して報告する。
5. 独立レビュー承認後に限り次タスクへ進む。

# 開発進捗

更新日: 2026-12-10 (JST)

## 状態

- 現在ブランチ: `codex/feature/project-initialization`（最後にpushしたSHA: `4ee087e553b116973ec9e4afffba3a6acc0d6bc87f0a98a1b7945a834adc5bd1`。以降の文書改訂はローカルレビュー中の場合がある）
- 分岐元: `origin/master` (`8d30d3469f63668fc0e2878703e028d199528103f0c08288523609cbe4f0c932`)
- 作業ツリー: クリーン。初回計画コミットはAPPROVED。非公開WebSocket APIの制約追記はレビュー中。T31実機検証は未実施。
- レビュー履歴: 最終APPROVED後にレビュー記録 `a15f5af0514d35c4f76f19ac72e5f3ad3216ec99ad9732866ff5904ae05a6a3b` を追加。
- 実装済みタスク: なし。
- 完了した技術検証: なし。
- レビュー承認済みコミット: `fb556f544d066ee8d38be94441119b75ca3763d8586c9883ae00c9ced5795e5c`（計画文書のみ）。
- push / PR: 承認済み文書ブランチをpush済み（以下参照）。PR未発行（T31未完了）。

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

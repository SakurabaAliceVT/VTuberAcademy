# 開発進捗

更新日: 2026-12-11 (JST)

## 状態

- 現在ブランチ: `codex/feature/project-initialization`（origin/masterの仕様変更をマージ済み）
- 分岐元: `origin/master` (`8d30d3469f63668fc0e2878703e028d199528103f0c08288523609cbe4f0c932`)
- 作業ツリー: origin/masterの仕様を取り込み、TypeScript/Express/T31/T32計画改訂を独立レビューでAPPROVED。T31/T32実機検証は未実施。
- レビュー履歴: 初期計画は `docs/reviews/STAGE0-PLAN.md`、現行技術構成への改訂は `docs/reviews/TS-STAGE0-PLAN.md`。
- 実装済みタスク: なし。master由来の仕様変更を現Codex管理ブランチへマージ済み。
- 完了した技術検証: なし。T31/T32は実機未検証。
- レビュー承認済みコミット: `413b50ca577fe1d45508eafaba3b0ad3a69d23327aca7bdd4528ed90658bc689`（計画・進捗文書のみ）。
- push / PR: push状態はローカル `.git/codex/branch-ownership.json` に記録。PR未発行。masterへの変更なし。

## タスク

| 段階 | タスク | 状態 | 依存・次の作業 |
|---|---|---|---|
| 0 | OneComme SDK・規約・OBS・OAuth検証 (T31) と通信境界 (T32) | 計画レビュー済み、実機未検証 | `docs/decisions/0001-stage0-validation-plan.md` の行列を実施 |
| 1 | TypeScript/pnpm Workspaces、Express/Nuxt、CI、Compose、OpenAPI骨格 | 提案のみ | T31/T32完了後に構築 |
| 2–13 | TASKS.md記載の実装 | 未着手 | 先行段階の完了後 |

## 環境確認

- 作業開始時は作業ツリー・indexともclean。
- `gh` はPATH上に見つからない。GitHub CLIの認証状態/権限は照会不能。Codex管理リモートブランチへの前回Git pushは成功済み。
- `git fetch origin` 成功。origin/master最新SHA `2f9b654970585040f09cbf8f99495ec2ede0339965532beaa57b32ceb42bdebe` をmerge commit `a0d87cd2d4c22ad705e5d47178762bfddb2e555508594d29f0c4fe3d313650d5` でCodex管理ブランチへ取り込み済み。


## 再開時

1. `gh` の実行可否と認証を確認する（現セッションでは実行ファイル不在）。
2. ブランチ所有記録 `.git/codex/branch-ownership.json` とこの記録をGit参照・履歴と照合する。
3. わんコメとOBSが利用可能な実機でT31/T32を実施し、証拠・版・日時・再現手順を記録する。実データ/秘密は記録しない。
4. 段階0がすべて成立するまでアプリ実装を開始しない。未成立の機能は要件を変えず制約を分類して報告する。
5. 独立レビュー承認後に限り次タスクへ進む。

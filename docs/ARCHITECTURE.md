# アーキテクチャ設計
## コンポーネント
1. server/ (academy-server): TypeScript/Node.js LTS/Express、PostgreSQL。認証・認可は専用ミドルウェアと業務サービスで実装。学園/学籍/認証/申請/名簿メタデータ/写真/誕生日/監査。テナント単位認可。
2. name-generator: TypeScript/Node.js LTS/Express、独立PostgreSQL DB・プロセス。氏名と名簿生成のみ、学園本体の識別情報を不要にする。
3. admin-web: TypeScript/Nuxt。共同学園運営・システム管理を権限で分離。入学確定UIなし。
4. public-web: TypeScript/Nuxt。任意公開情報、認証済本人の管理画面。
5. onecomme-plugin: TypeScriptで実装し、わんコメ内で動作。論理的にはSDK連携アダプター（イベント取得・表示名変換）と学園ローカルシステム（業務処理、キャッシュ、SQLite、表示キュー、来場管理、OBS向け通信）を分離する。独立常駐アプリ禁止。
## 通信・障害境界
ブラウザ→HTTPS→main; plugin→HTTPS→main; main→内部HTTPS→generator; main→S3互換。generatorへの作成要求は202+creationId、非同期処理、mainがポーリングし検証・原本格納・DB登録後ACK。ACK失敗は再試行、重複作成は冪等キーで回避。生成結果はACKまで保持、ACKから30日で削除。未ACK滞留監視。DBトランザクション中に外部HTTPを待たない。ジョブはDB永続状態とリースで再起動継続。生成停止時は空席・予備を消費し補充アラート、空席が尽きたら待機。原本は上書き不可、checksum照合、孤立オブジェクトの回収は遅延・監査付き。
## 通信経路とWebSocketの適用範囲
- 管理Web・公開Webとメインサーバー：HTTPS REST。
- メインサーバーと名簿生成サーバー：内部HTTPS REST、creationIdによる非同期ポーリング。WebSocket不要。
- 学園ローカルシステムとメインサーバー：HTTPS REST、定期ポーリング。学園更新通知のためのWebSocketは使用しない。
- わんコメ本体とプラグイン：公開プラグインSDKを使用。非公開WebSocket APIへの直接接続は禁止。
- 学園ローカルシステムとOBSブラウザソース・カスタムブラウザドック：ローカル通信。初期状態取得、操作要求、表示イベント、状態更新、ACK、再接続を扱う。WebSocketを採用する場合のサーバーはExpress＋express-wsとする。具体的な通信方式とプラグイン内でのホスト可否はSDK/OBS実機検証で確定する。WebSocketの新規導入自体は必須ではない。
- OBS本体との直接通信、obs-websocket APIの利用は要求しない。
## 実装構成（技術選択）
pnpm WorkspacesによるTypeScriptモノレポ（server, apps/name-generator, apps/admin-web, apps/public-web, apps/onecomme-plugin, packages/api-contracts等）。共通ビルド・型共有と独立デプロイを両立する。tsconfig strictを有効化。Expressのroutes/controllers、application/services、domain、repositories/infrastructure、middlewareを分離し、Controllerから直接DBを操作しない。通信境界で実行時バリデーションを行い、DTOとDBモデルを分離する。学園メインサーバーと名簿生成サーバーのPostgreSQLデータアクセスはDrizzle ORM 0.45系、Drizzle Kit 0.31系、node-postgresを使用し、厳密な安定版を固定する。生成SQLマイグレーションをレビュー・管理し、競合制御やDB固有機能はパラメーター化SQLをトランザクション内で使用する。選定根拠と制限は `docs/decisions/0005-postgresql-data-access.md` を参照。OneCommeプラグイン内SQLiteのドライバー/ORMはT31実機検証後に別途選定する。DBは論理的にも物理的接続権限を分離。REST /api/v1、OpenAPI生成。時刻UTC保存、画面JST、日付のみの値はISO 8601 YYYY-MM-DD文字列または同等の日付専用型とし、時刻やタイムゾーン変換を混入させない。UUID内部ID。構成値・秘密は環境注入。開発用ComposeはPG×2とS3互換・サービスを含む。本番構成は負荷実測後決定。固定のクラウド製品は要求しない。
## 同時実行
学園→学年→クラス→席の順で行ロック、同一学園学籍/申請は一意制約、競合は409で再取得。生成や写真更新等外部I/Oはジョブ化。操作キーと結果を記録し同一要求の再送で副作用を増やさない。ローカルイベントは24時間以内再送、期限切れ可視化。ログにはコメント本文禁止。
## 監視と復旧
生成キュー滞留、空席クラス数、予備不足、S3整合性、DB容量、バックアップ鮮度、APIエラーを監視。停止時の復旧はSECURITY参照。サーバーに来場者情報・配信履歴・表示キュー・個別設定を送信しない。
## 検証ゲート
実装初期にSDKからイベント/表示名置換/ローカル永続化/OBS接続ができるか確認。規約上許容されるデータ経路を確認。成立しない場合、独立アプリなど業務要件を無断変更しない。

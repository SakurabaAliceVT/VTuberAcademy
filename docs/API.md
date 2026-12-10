# API仕様（v1）
## 共通契約
HTTPS JSON UTF-8、/api/v1。管理者セッション＋CSRF、プラグインはBearer APIキー、本人はOAuth認証セッション、generatorはサービス認証。academyId/ownerを信頼せず認証主体から検証。UUID内部IDは管理用、プラグインlistenerIdは要求された外部ID。変更系 Idempotency-Key 必須、同じキー異なる入力409。エラー {code,message,requestId,fieldErrors?}。400構文、401未認証、403権限、404不存在/他テナント、409競合/状態、422業務条件、429制限、503停止。ページング cursor/limit（既定50最大100は技術既定）。認可とレート制限を毎回適用。
## プラグイン
|Method path|入力・応答|
|---|---|
|POST /plugin/listeners/lookup|{platform,listenerId}→Listener|
|POST /plugin/listeners/batch-lookup|{listeners:[{platform,listenerId}]}→items（最大100既定）|
|POST /plugin/admission-requests|{platform,listenerId,displayName,avatarRef,eventId,streamActive}→{requestId,status}; 配信中受付、所有者サーバー確定|
|GET /plugin/admission-requests|自分所有のPENDING一覧|
|POST /plugin/admission-requests/{id}/proposal|{mode,divisionId?,gradeId?,classId?,customName?}→{proposalId,slotRef,name,expiresAt,alternatives?}; 確定前再抽選|
|POST /plugin/admission-requests/{id}/confirm|{proposalId}→{listener,certificate}; 競合409|
|POST /plugin/admission-requests/{id}/reject|拒否|
|POST /plugin/admission-requests/cancel|{platform,listenerId}→取消（本人イベント）|
|POST /plugin/withdrawal-requests|{platform,listenerId}|
|GET /plugin/classes|学園のクラス一覧・空席|
|GET /plugin/classes/{id}/seating|{version,slots:[{attendanceNumber,occupied,photoRef?,name?}]}|
|GET /plugin/certificates/{id}|受付VTuberの再表示用スナップショット|
|POST /plugin/student-cards/resolve|{platform,listenerId,target?}→カードデータ（誕生日許可反映）|
|PUT /plugin/birthday|{platform,listenerId,month,day}→受付者許可ON|
|PUT /plugin/birthday/permission|{platform,listenerId,enabled}|
|DELETE /plugin/birthday|本人識別入力（実装はPOST /plugin/birthday/deleteでも可、OpenAPIで統一）|
|POST /plugin/photos/from-avatar|{platform,listenerId,avatarRef}→photoRef|
|GET /plugin/config|共通設定/version、個別設定はローカル|
Listener JSON: {platform,listenerId,membership:false} 又は membership:true と division,grade,class,attendanceNumber,lastName,firstName,lastNameKana,firstNameKana,gender。division/classは表示ラベル、gradeは整数。集計用に学園内だけで有効な不透明dedupKeyを追加（技術既定、内部listener UUID非公開）。未在籍リンク情報が存在しない場合はplatform+IDで代替。個別照会失敗は前回キャッシュ維持。
## 管理API
GET/POST /admin/academies（設立）、GET/PATCH /admin/academy/settings（非固定共通項目）、GET/POST /admin/classes、DELETE /admin/classes/{id}、POST /admin/classes/{id}/rename、POST /admin/class-name-candidates、GET /admin/enrollments、GET /admin/enrollments/{id}/card、POST /admin/enrollments/{id}/withdraw、GET /admin/withdrawal-requests、POST /admin/withdrawal-requests/{id}/resolve、GET/POST/DELETE /admin/bans、POST /admin/identity-links、POST /admin/identity-links/unlink、GET /admin/identity-conflicts、POST /admin/identity-conflicts/{id}/resolve {keepEnrollmentId}、POST/GET /admin/governance-requests、POST /admin/governance-requests/{id}/vote {decision}、GET /admin/notifications、POST /admin/api-keys/rotate、DELETE /admin/api-keys/{id}、PUT/DELETE /admin/enrollments/{id}/photo。入学提案・確定・拒否は管理Webに作らない。公開設定変更はgovernance経由のみ。
## 公開・本人API
GET /public/academies/{slug}、GET /public/academies/{slug}/roster?division&grade&class&name&kana、GET /me/enrollments、GET /me/enrollments/{id}/card、PUT/DELETE /me/enrollments/{id}/photo、PUT/DELETE /me/birthday、POST /me/enrollments/{id}/withdrawal、POST /me/admission-requests/{id}/cancel。本人所有権・公開項目を検証。非公開ページ404。
## 認証・generator
POST /auth/passkey/registration/options, /verify; /authentication/options,/verify; POST /auth/recovery/request,/complete; POST /auth/logout。OAuth providerごとのstate/nonce/PKCE検証。
内部 POST /internal/v1/generations {kind,capacity,schoolType,requiredName?,lowerBound?,upperBound?,excludedNames?,gender?}→202 {creationId}; GET /internal/v1/generations/{id}→{status:PENDING/RUNNING/SUCCEEDED/FAILED,result?,errorCode?}; POST /internal/v1/generations/{id}/ack→204。生成不能は明示コード。タイムアウト・リトライ・ACK冪等。実装時OpenAPIに全DTO/例/権限/状態遷移を確定し契約テストを作る。

## 通信方式・実装
本書のサーバーAPIはTypeScript/Expressで実装する。共有API型と実行時入力検証を使用する。メイン/名簿生成/ローカル間のサーバーAPIはRESTのまま維持し、定期ポーリングをWebSocketへ変更しない。学園ローカルシステムとOBSブラウザソース・ドック間のローカル通信はONECOMME_PLUGIN.mdに従う。OBS本体への直接接続APIは設けない。

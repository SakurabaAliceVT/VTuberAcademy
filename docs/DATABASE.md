# データベース設計
## 共通
PostgreSQL、UUID PK、UTC timestamptz、楽観version。テナント参照は(academy_id,id)複合FKで他学園混入を拒否。個人情報は最小限。以下論理スキーマをバージョン管理されたSQLマイグレーション（TypeScript環境で選定するツール）に具体化する。ORMの選定は保留し、DBエンジン・制約・排他制御・復旧要件は変更しない。NOT NULLは原則、任意項目のみNULL。状態列はCHECK。削除は明示した期限/依存順に行う。
|テーブル|主要列・制約|
|---|---|
|academies|id,name unique,slug unique,type,status,created_at,last_activity_at,deleted_at,version|
|divisions|id,academy_id,kind,label,capacity check positive even,unique(academy_id,kind)|
|grades|id,academy_id,division_id,number,unique(division_id,number)|
|classes|id,academy_id,grade_id,label,numeric_fallback,renamed,roster_id,version,unique(grade_id,label)|
|class_name_candidates|id,academy_id,grade_id,sequence,label,status; FIFO sequence unique per scope|
|rosters|id,academy_id,division_id,creation_id unique,object_key unique,sha256,capacity,status; reserve/assigned|
|slots|id,academy_id,class_id,attendance_no,original_index,override_name fields,override_gender,status,version; unique(class_id,attendance_no),unique(class_id,original_index)|
|enrollments|id,academy_id,listener_id,slot_id,name/kana/gender,admitted_at,origin_account_id,status,photo_id; unique active slot; active academy+listener uniqueness except explicit merge conflict|
|listeners|id,birth_month,birth_day,created_at|
|listener_accounts|id,listener_id,platform,external_id,display_name,avatar_ref,created_at; unique(platform,external_id)|
|identity_conflicts|id,academy_id,listener_id,status,created_at; child rows enrollment_id/original account mapping|
|operators|id,account_id unique,academy_id,enrollment_id,status|
|user_accounts|id,email_normalized unique,status,deleted_at|
|passkeys|id,user_id,credential_id unique,public_key,sign_count,metadata|
|api_keys|id,operator_id,key_prefix unique,key_hash,status,created_at,revoked_at|
|admission_requests|id,academy_id,owner_operator_id,platform,external_id,display_name,avatar_ref,status,received_at,confirmed_enrollment_id,version; unique pending identity per academy, linked known IDs also checked transactionally|
|withdrawal_requests|id,academy_id,enrollment_id,status,created_at,resolved_by; unique pending enrollment|
|bans|id,academy_id,status,created_by,created_at; child ban_accounts(platform,external_id) unique active per academy|
|admission_certificates|id,academy_id,enrollment_id,immutable snapshot JSONB,created_at; retain only per retention/privacy policy|
|birthday_permissions|listener_id,operator_id,enabled; PK pair|
|photos|id,academy_id,object_key,sha256,mime,size,status|
|academy_settings|academy_id PK,theme JSONB,public_fields JSONB,version|
|governance_requests|id,academy_id,type,payload JSONB,status,expires_at,version|
|governance_votes|request_id,operator_id,decision,updated_at; PK pair|
|notifications|id,recipient_id,type,payload,status,created_at|
|jobs|id,type,academy_id,payload,status,attempt,next_run_at,lease_until,creation_id|
|idempotency|actor_id,operation,key,request_hash,result_ref,expires_at; unique actor+operation+key|
|audit_events|id,academy_id,actor_id,operation,target_ref,reason,safe_diff,created_at; retention 1y|
|system_admin_roles|account_id,role,permissions; full/general+individual|
## 名簿
原本JSONはschemaVersion、creationId、校種、定員、entries[{index,lastName,firstName,lastNameKana,firstNameKana,gender}]。object keyは不透明UUID、SHA256、改変禁止。実効名はactive enrollment > override > original。席には原本index保持、attendance_noは再配置可能。クラス名のスナップショットは証書に保持。名簿生成結果は同一クラス内の氏名重複・読みソート・男女比を検証して登録。
## トランザクション
入学: lock academy/application/class/slot, 再検証, insert enrollment, update request, insert certificate, commit。予備割当: grade lock, claim roster, class+slots insert, 候補消費を同時確定。退学: slot regeneration pending、学籍解除、ジョブ登録を同時確定。再配置: class lock、unique attendance_noを遅延制約または一時番号で安全更新。統合: listener IDsを昇順lock、競合行生成、参照付替、重複禁止の例外を明示状態で管理。監査は同一commit。外部生成/アップロードはcommit外。
## generator DB
generation_requests(id, idempotency_key unique, request_hash, status, input JSONB, result JSONB, created_at, ack_at, error_code, lease_until)。未ACK結果を削除せず、ACK後30日で削除。
## ローカル
SQLite: settings(key,value), outbox(event_id,type,payload,created_at,attempt,next_retry), sent_comments(event_id,body,platform,created_at), overlay_queue(id,kind,payload,state,sequence), optional_streams, optional_visitors。訪問履歴OFF時はメモリ集計のみ。サーバーへ送らない。キャッシュ永続化必須ではない。

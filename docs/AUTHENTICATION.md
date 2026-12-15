# TT-DEV-03 인증 기반 작업 기록

상태: 진행 중. 실제 X OAuth 인증과 계정 기능 전체는 검증되지 않았다. 배포하지 않는다.

## 현재 구현

기존 `@supabase/ssr` 브라우저 및 서버 클라이언트를 사용한다. X OAuth 2.0 시작과 PKCE 코드 교환, 내부 경로 제한, 쿠키 갱신 프록시, 본인 표시 이름·자기소개 수정, 로그아웃 UI가 추가됐다. 프로필은 기존 RLS에 의존하며 본인 식별은 `getUser()` 결과를 사용한다. 기존 JWT 검증 코드는 변경하지 않았고 FastAPI 인증 API와의 연결은 아직 없다.

기존 `profiles`는 공개 SELECT 정책에 개인 언어 설정 컬럼이 포함되어 있다. 새 로컬 마이그레이션은 비공개 `account_settings`와 소유자 RLS를 제안하고 공개 컬럼 SELECT 권한을 제한하지만 **원격에 적용하지 않았으며 실행·권한 검증도 하지 않았다**. 기존 개인 설정이 이미 공개 가능한 상태이므로 배포 전 데이터와 권한을 반드시 점검해야 한다.

아바타 관리, 개인 설정 UI, 타인 공개 프로필, 신규회원 온보딩, 회원 탈퇴, FastAPI 토큰 전달 및 헤더 로그인 표시 등은 미구현이다. 서버 설정과 로컬 설정의 병합 규칙은 아직 정해지지 않았다. 실제 로그인과 RLS/Storage 경계, 만료 JWT, 세션 유지·취소 및 탈퇴는 미검증이다. 비활성 Provider에 로그인 시도 시 현재 Supabase 오류 화면이 노출된다.

## X OAuth 설정 (사용자가 직접 수행)

1. X Developer Portal에서 Project와 Web App을 구성하고 OAuth 2.0을 켠다. 필요한 최소 권한만 선택한다.
2. X 앱의 Callback URL에 Supabase Dashboard의 Authentication → Providers → X / Twitter (OAuth 2.0)에 표시된 Supabase 콜백 URL을 등록하고 실제 웹사이트 URL을 설정한다.
3. X에서 발급한 OAuth 2.0 Client ID와 Client Secret을 Supabase Dashboard의 해당 Provider에 입력하고 활성화한다. 비밀값을 Git이나 채팅에 입력하지 않는다.
4. Supabase Authentication → URL Configuration에서 사이트 URL과 사용하려는 로컬/배포 도메인의 `/auth/callback`을 허용한다. 실제 사용 포트와 배포 도메인에 맞춰 설정한다.
5. 임시 테스트 계정으로 실제 로그인과 취소·재로그인·세션·권한을 검증한다. 환경별 운영 도메인은 아직 확인되지 않았다.

공식 안내: https://supabase.com/docs/guides/auth/social-sign-in/auth-twitter 와 https://supabase.com/docs/guides/auth/server-side/creating-a-client

## TT-DEV-03B 개인정보 및 계정 작업 상태

**보안 문제 — 미해결:** 익명 PostgREST 요청에서 `profiles`의 `preferred_language`, `auto_translate`를 `limit=0`으로 선택했을 때 각각 HTTP 200이었다. 컬럼 접근이 허용되는지 확인했으며 실제 사용자 값은 조회하지 않았다. 기존 공개 프로필 RLS와 결합하면 저장된 설정이 노출될 가능성이 있다. 원격 DB는 변경하지 않았다.

로컬 `20261204000000_private_account_settings.sql`의 함수 구문을 수정하고 기존 언어 값을 변환 없이 복사하도록 보완했다. 소유자 RLS, 명시적 테이블 권한과 공개 컬럼 권한 제한을 준비했으나 PostgreSQL/Docker Linux 엔진 부재로 로컬 적용·SQL 실행·RLS 테스트는 하지 못했다. 기존 private 컬럼은 데이터 복구를 위해 테이블에 남아 있으며 SELECT 권한 제한을 의도한다. 이 파일은 적용 완료를 뜻하지 않는다.

원격 적용 전 대상 프로젝트 및 마이그레이션 이력, 사용자 수와 의존 View/RPC/권한을 확인하고 기존 프로필과 권한을 복원할 수 있는 백업을 확보해야 한다. 격리 DB에서 마이그레이션과 두 사용자·익명 PostgREST 권한을 검증한 후, 원격 적용은 별도 승인과 복구 절차 확인이 필요하다. 롤백은 백업에서 기존 값과 원래 테이블 권한을 복원하는 작업을 포함하며 검증하지 않았다.

FastAPI `/api/v1/account/me`는 Bearer 토큰 검증 결과의 `sub`만 반환하고 no-store를 지정한다. 로그인 프로필에서 기존 SDK 세션의 액세스 토큰을 해당 API로 보낸다. 로컬 테스트에서 서명·issuer·audience·만료 검사와 토큰 누락·변조 및 임의 user_id 무시를 확인했지만 실제 Supabase 사용자 두 명의 종단 간 검증은 하지 못했다.

개인 설정 UI는 별도 `account_settings`를 읽고 저장하며 기존 서버 설정을 로컬 값으로 덮어쓰지 않는다. 아바타 UI는 Storage 업로드 후 프로필 변경이 성공하면 이전 본인 경로만 삭제한다. 기존 버킷의 5MB 및 MIME 제한에 의존한다. 원격 마이그레이션이 적용되지 않았으므로 개인 설정은 오류로 처리되며 아바타와 설정의 실제 인증·권한·실패 복구는 미검증이다. 화면 언어·번역 설정의 실제 동작 연결, 계정명·타인 공개 프로필, 회원 탈퇴는 아직 미구현이다.

X 인증과 실제 세션은 미검증이다. X Developer의 Supabase 콜백은 `https://hmhzohfybzwmgkghyjii.supabase.co/auth/v1/callback`; Supabase Redirect URL은 로컬 `http://localhost:3000/auth/callback`과 배포 `https://project-tt-sage.vercel.app/auth/callback`이다. 현재 배포본의 콜백 반영 여부 및 쿼리 포함 Redirect 허용 여부는 배포 후 확인해야 한다. 외부 설정은 디렉터가 직접 수행한다. 비밀값을 저장소에 넣지 않는다.

## TT-DEV-03C 검증 및 긴급 보호안

Docker Desktop 시작을 시도했으나 엔진은 시작되지 않았고 WSL 상태 조회에서 `REGDB_E_CLASSNOTREG` 오류가 발생했다. 기존 Supabase CLI 3.5.0은 있으나 로컬 Supabase PostgreSQL/Auth/Storage/PostgREST는 확인 또는 실행할 수 없었다. 기존 로컬 데이터와 원격 DB는 초기화하거나 변경하지 않았다.

별도의 임시 PGlite PostgreSQL 인스턴스에서 기존 profiles·Storage 정책 및 개인정보 분리와 사용자명 마이그레이션을 실행했다. Auth/Storage 스키마는 테스트용으로 구성한 대체물이다. 기존 테스트 계정 2명의 설정값·UUID 보존, 새 계정 설정 생성, 익명 공개 컬럼 허용 및 개인 컬럼·설정 거부, A 자신의 설정 읽기·변경과 B 설정 읽기·변경 차단, 타인 공개 프로필 읽기 및 수정 차단, 사용자명 중복 거부, 일반 트랜잭션 실패 후 롤백을 확인했다. 신규 빈 DB의 별도 마이그레이션 테스트, 실제 Supabase Auth/PostgREST/Storage API와 View/RPC, 실계정 토큰 및 실제 마이그레이션 실패 복구는 미검증이다. `supabase/tests/privacy.cjs`는 임시로 설치한 `@electric-sql/pglite`를 NODE_PATH에서 제공하면 재실행할 수 있다.

긴급 보호 후보는 테이블 전체 SELECT를 PUBLIC·anon·authenticated에서 회수하고 기존 개별 비공개 컬럼 SELECT도 회수한 뒤 공개 컬럼만 부여하는 방식이다. 테이블 전체 SELECT가 남아 있으면 컬럼별 차단만으로 보호되지 않는다. 다만 상속 역할·기존 추가 GRANT 및 SECURITY DEFINER View/RPC를 별도로 감사해야 한다. `SELECT *` 호출은 접근 거부될 수 있으며 관련 클라이언트 및 View 영향을 점검해야 한다. 저장소에서 profiles의 `select('*')` 호출은 발견되지 않았다. 현 원격에 대한 View/RPC/역할 실측은 미검증이며 SQL을 적용하지 않았다.

원격 적용 전 데이터 백업뿐 아니라 현재 테이블·컬럼·역할별 권한과 View/RPC 정의를 별도 기록해야 한다. 기능 회복은 기록한 이전 권한을 기준으로 복원할 수 있으나, 이전 전체 SELECT를 복원하면 개인정보가 다시 노출될 수 있다. 복원 절차는 격리 환경에서 검증되지 않았다. 긴급 조치와 마이그레이션의 원격 실행은 디렉터 별도 승인 후, 백업·의존성 분석 및 실제 Supabase API 검증이 가능할 때만 한다.

계정명은 선택값, 영문 소문자·숫자·밑줄 3~30자 및 DB 유일 제약으로 구현했다. DB 적용 전에는 기존 본인 프로필이 계속 작동하도록 계정명 필드를 표시하지 않는다. 공개 프로필은 계정명으로 공개 컬럼만 조회한다. 원격에는 새 컬럼이 없어 로컬 브라우저에서 오류 상태만 확인했고 실제 계정 생성·수정·중복 UI는 미검증이다. 회원 탈퇴, Storage 실패 복구의 실환경 검증, 설정 적용 및 실제 JWT 종단 간 검증은 미완료다.

X OAuth 시작 요청에 Supabase가 HTTP 302와 X 도메인 이동을 반환했다. 이는 Provider 시작 단계만 확인한 것이며 설정 전체의 적합성이나 실제 X 승인·PKCE 코드 교환·세션 유지의 성공은 뜻하지 않는다. 원격 개인정보 보호 미적용 상태이므로 TT-DEV-03 완료가 아니다.

2026-12-04 Docker 재시도: Docker Engine 29.9.3이 정상 시작됐다. 시작 전 컨테이너와 볼륨은 없었다. Supabase CLI 3.5.0의 로컬 시작은 PostgREST `v17.1` 이미지를 찾지 못해 완료되지 않았다. 내려받은 Supabase PostgreSQL 17 이미지를 네트워크 없는 임시 컨테이너로 실행하고 실제 PostgreSQL에서 기존 사용자 2명의 설정 이전, 익명 공개·비공개 컬럼 GRANT, 새 사용자 설정 생성, 본인 설정 수정 및 타인 설정·프로필 수정 차단을 SQL 수준에서 확인했다. Auth는 이미지의 기존 스키마를 사용했으며 Storage 스키마는 테스트용으로 구성했다. PostgREST·Storage API 및 JWT 종단 간 접근은 미검증이고 원격은 변경하지 않았다. 임시 컨테이너는 삭제됐다.

## TT-DEV-03D 별도 클라우드 테스트 준비

디렉터가 제공한 ID는 기존 운영 프로젝트와 동일했고 별도의 TT-DEV는 아직 없다. 새로운 테스트 프로젝트가 생성되기 전까지 클라우드 DB/Auth/Storage/PostgREST 및 실제 탈퇴는 BLOCKED다. `docs/TT_DEV_CLOUD_TEST.md`에 생성·분리·검증과 운영 긴급 제한 제안, 별도 승인 및 복구 범위를 기록했다. 운영 DB는 변경하지 않았다.

운영 ID 거부 및 환경 분리 사전 점검, 테스트 전용 서버 실행 스크립트, 기본 비활성화된 테스트 전용 서버 탈퇴 경로와 명시 확인 UI를 준비했다. 서버는 인증된 UUID 및 최근 인증 기록을 확인하고 Storage API로 본인 아바타 정리를 마친 후 Auth 사용자를 삭제한다. 운영 ID, 프로젝트 URL 불일치 또는 설정 누락 시 거부한다. 삭제 도중 실패하면 실패를 반환하며 실제 X 인증·테스트 계정 삭제·동시성 및 전체 복구 검증은 아직 하지 않았다. 탈퇴 UI/서버는 실제 테스트 및 별도 검토 전 운영에 활성화해서는 안 된다. PGlite 결과와 실제 Supabase 검증은 구분한다.

## 단일 Supabase 운영 전략 — 2026-12-04

디렉터 지시에 따라 기존 `hmhzohfybzwmgkghyjii` 한 프로젝트를 사용한다. 원격 읽기 전용 메타데이터 확인 결과 당시 Auth 사용자 0, profiles 0, Storage 객체 0, account_settings 및 username 컬럼 없음이다. 개인값을 읽지 않았다. 익명·인증 역할 모두 profiles 테이블 및 기존 비공개 두 컬럼 SELECT 권한이 있었고 공개 SELECT 정책이 존재했다. profiles를 직접 참조하는 비시스템 View는 발견되지 않았고 public 함수 중 handle_new_user가 검색됐다. 동적 SQL 등 모든 우회 경로가 없다는 뜻은 아니다. avatars 버킷은 공개, JPEG/PNG/WebP 및 5MB 제한이다.

원격 마이그레이션 목록과 읽기 전용 dry-run은 `20261204000000_private_account_settings.sql` 및 `20261204000001_profile_username.sql` 두 건이 미적용임을 확인했다. 개인정보 분리안은 기존 환경에서 column-level SELECT 차단 후 명시한 공개 컬럼만 허용하고 account_settings 소유자 RLS를 생성한다. 기존 `select(*)` 클라이언트나 추가 컬럼·View·RPC에 영향이 있을 수 있다. 격리 PostgreSQL/PGlite 테스트는 통과했으나 실제 Supabase PostgREST 및 두 사용자 검증은 미완료다. 원격 변경과 계정 생성·삭제는 별도 명시 승인 전 수행하지 않는다.

적용 전 해당 프로젝트의 DB 백업과 현재 테이블·컬럼·상속 역할 권한 및 정책 스냅샷을 확인해야 한다. 스키마와 권한을 복구하는 동안 데이터 손실 및 기존 기능 중단 위험이 있다. 테이블 전체 SELECT를 복원하는 롤백은 개인 언어 설정을 다시 노출할 수 있다. Storage 객체는 일반 DB 백업에 포함되지 않는다. 복구 계획과 실제 백업 가능 여부는 아직 확인되지 않았다. 원격 적용, 테스트 전용 계정 생성과 정리, X 로그인 승인은 수행되지 않았다.

회원 탈퇴 프로토타입은 단일 프로젝트 사용을 지원하도록 고정 프로젝트 차단 대신 `ACCOUNT_DELETION_ALLOWED_PROJECT_REF`와 Supabase URL이 정확히 일치해야 하며 `ACCOUNT_DELETION_ENABLED=false`가 기본이다. UI 역시 기본 비활성이다. 기존 test-only 문서는 과거 기록이며 현재 구현은 명시적 허용 프로젝트 모델이다. 실제 삭제·부분 실패·동시성·세션 무효화는 미검증이므로 활성화하지 않는다. Supabase JWT는 탈퇴 후에도 만료 전까지 남을 수 있다.

## TT-DEV-03F 遠隔適用・実 API 検証

承認された `20261204000000` と `20261204000001` のみをプロジェクト `hmhzohfybzwmgkghyjii` に適用し、migration list の local/remote 一致を確認した。事前にユーザー・プロフィル・Storage オブジェクトが各 0 件、public schema と GRANT スナップショットを取得し、隔離 PostgreSQL で public schema の復元と既存 profiles ポリシーを確認した。DB バックアップは Storage バイナリを含まない。Vercel コールバックは 404 のままでデプロイは行っていない。

実際の Auth テストユーザー A/B の JWT と PostgREST・Storage API により、匿名公開プロファイル、匿名非公開カラム・個人設定拒否、A の設定読み書き、A による B の設定読み書き・プロファイル変更の拒否と B の値が変わらないこと、アカウント名の重複拒否、JWT による FastAPI 認証、ユーザー ID 偽装の無視、画像アップロード・置換・削除、他人のアップロード・上書き・削除の拒否を確認した。PostgREST の制限後に更新結果の `select(*)` を要求すると権限エラーになり、公開列指定によって更新と重複検査が成功した。無認証アップロードと不許可 MIME も拒否された。直接 API の検証でありアバター UI の失敗復旧は未検証。

テストユーザーのみ脱退させ、Auth/identities/profiles/account_settings/Storage の対象件数が各 0 と確認した。削除済み JWT が FastAPI `/account/me` に受理される問題を検出したため、署名検証に加え Supabase Auth のユーザー確認を追加し、削除済み JWT 401 と生存ユーザー JWT 200 を実際に確認した。ただし、削除済み JWT は有効期限まで Storage へ自分の UUID パスでアップロード可能だった。検証ファイルは Storage API で削除し対象件数 0 を再確認した。これは未解決の重大な脱退セッション問題であり、Storage 側ポリシー等の別途設計・承認・検証まで一般ユーザー向け脱退は無効のままにする。署名 JWT の期限切れ前無効化は FastAPI の該当経路のみ確認した。

X の認可開始は確認済みだが、本人の X 認証、認可コード交換、X 新規会員・再ログイン、言語変更・更新後のセッション維持は未検証。コールバックを含む現在の実装はローカルのみで Vercel に未デプロイ。自動承認審査がローカル一時資格情報フォルダー `.codex/tt03f-fixtures` の削除操作を拒否したため残っている。該当テストユーザーは削除済みだが、ローカル資格情報ファイルの手動削除が必要。


## Google 로그인 추가 (2026-12-07)

로그인 화면에 Google 버튼이 추가됐다(`signInWithOAuth({provider:'google'})`). 기존 `/auth/callback` PKCE 교환을 그대로 사용한다. **Provider 설정은 사용자가 직접 해야 하며 아직 하지 않았다.**

1. Google Cloud Console → 프로젝트 → API 및 서비스 → OAuth 동의 화면을 구성한다(외부, 앱 이름, 지원 이메일).
2. 사용자 인증 정보 → OAuth 클라이언트 ID(웹 애플리케이션)를 만든다. **승인된 리디렉션 URI**에 `https://hmhzohfybzwmgkghyjii.supabase.co/auth/v1/callback`을 추가한다. 승인된 JavaScript 원본에는 사이트 도메인(로컬 `http://localhost:3000`)을 추가한다.
3. 발급된 Client ID/Secret을 Supabase Dashboard → Authentication → Providers → Google에 입력하고 활성화한다. 비밀값은 Git·채팅에 두지 않는다.
4. Supabase Redirect URL에 `/auth/callback`이 기존대로 허용돼 있는지 확인한다.

같은 이메일로 X와 Google 계정이 다른 사용자로 만들어질 수 있다(X는 이메일을 주지 않을 수 있음). 계정 연동 정책은 미정이다. 실제 Google 로그인은 미검증이다.

## 2026-12-07 통합·보안 정리 (TT-DEV-03G)
- **탈퇴 회원 Storage 쓰기 문제**: `060240a`는 FastAPI 경로만 막았고 Storage/PostgREST 정책은 수정되지 않았음을 확인했다(마이그레이션에 해당 변경 없음). 로컬 마이그레이션 `20261205000000_active_member_guard.sql`을 추가했다. 클라이언트에 노출되지 않는 `private.is_active_member()`(SECURITY DEFINER, `auth.users` 존재 확인)를 아바타 Storage의 업로드·수정·삭제 정책과 큐레이션의 등록·수정·삭제 정책에 결합한다. 읽기 정책은 변경하지 않았다.
- **검증 범위**: 격리 PGlite(`supabase/tests/active-member.cjs`)에서 정상 회원 유지, 타 회원 차단, 비회원 차단, 탈퇴한 UUID의 Storage 업로드·수정·삭제 및 큐레이션 등록 거부, 탈퇴 시 큐레이션 연쇄 삭제를 확인했다. Auth/Storage 스키마는 대체물이므로 실제 Supabase Storage API 검증은 **미완료**이며 마이그레이션 적용 후 실계정 JWT로 다시 확인해야 한다. 이 검증 전까지 일반 회원 탈퇴는 계속 비활성이다. 서명된 JWT는 만료 전까지 유효하므로 Auth 서버 측 세션 폐기는 별도 확인 항목이다.
- **원격 마이그레이션 상태(읽기 전용 조회)**: 원격에는 `20261202000000`~`20261204000001` 4개가 적용돼 있고 `20261205000000`(guard)과 `20261207000000`(curations)은 미적용이다. 적용 순서는 guard → curations이며 둘 다 신규 객체 생성과 정책 교체만 포함하고 기존 데이터를 변경하지 않는다. 롤백은 각 파일 상단·하단 주석에 있다(curations 삭제는 큐레이션 데이터 손실). **디렉터 승인 전까지 적용하지 않았다.**
- **OAuth 제공자(`/auth/v1/settings` 공개 조회)**: Google·X 모두 비활성이다. 두 제공자 모두 Supabase 대시보드에서 직접 활성화해야 한다. 로그인 코드는 공통 PKCE 콜백을 재사용한다.
- **Identity Linking**: Supabase 공식 문서([Identity Linking](https://supabase.com/docs/guides/auth/auth-identity-linking))는 같은 *검증된* 이메일의 새 OAuth identity를 기존 사용자에 자동 연결하고, 수동 연결은 기본 비활성(베타)이라고 설명한다. 앱은 이메일 문자열 비교로 계정을 병합하지 않으며 수동 연결 기능도 구현하지 않았다. 이메일을 제공하지 않거나 미검증 이메일인 X 계정은 Google 계정과 합쳐지지 않을 수 있다. 정책 승인 후 실계정으로 검증한다.
- **미검증**: Google/X 신규·재로그인, identity 연결 결과(UUID·프로필 보존, 중복 계정), 세션 유지, 로그아웃, 로그인 취소·실패 화면.

## 2026-12-07 원격 마이그레이션 적용 및 실계정 검증 (TT-DEV-03G)
- **적용**: 승인에 따라 `hmhzohfybzwmgkghyjii`에 `20261205000000_active_member_guard.sql` → `20261207000000_curations.sql` 두 개만 `db push`로 적용했다(적용 전 사용자·프로필·Storage 객체 0건, 스키마 백업 덤프 확보, `--dry-run`으로 대상 2개 확인, 이력 일치 확인). 의존성: guard는 curations 테이블을 참조하지 않고 curations 정책이 `private.is_active_member()`를 참조하므로 순서가 맞다. 기존 마이그레이션은 변경하지 않았다.
- **실계정 검증(PASS)**: 테스트 회원 A/B/G를 만들어 실제 JWT로 확인했다. 정상 회원 Storage 업로드, 타 회원 폴더 업로드·덮어쓰기·삭제 차단, 비회원 업로드 차단, 큐레이션 생성(ko/ja/en)·조회·수정·공개 전환, 중복(409)·악성 URL·`user_id` 지정·불변 컬럼 수정 차단, 비회원은 공개만 열람, 타 회원의 비공개 열람·수정·삭제 차단, `private` 스키마의 PostgREST 비노출.
- **탈퇴 회원(PASS)**: G를 Auth에서 삭제한 뒤 만료 전 JWT로 Storage 업로드·덮어쓰기·삭제와 큐레이션 생성이 모두 거부됐고, `/auth/v1/user`는 403, FastAPI `/account/me`는 401(정상 회원은 200)이었다. 이로써 060240a 이후 남아 있던 Storage 탈퇴 문제를 실환경에서 확인했다. **일반 회원 탈퇴 기능은 여전히 비활성**이며 별도 활성화 승인 전까지 켜지 않는다.
- **테스트 데이터 정리**: 테스트 회원 B·G와 Storage 객체, 검증용 큐레이션을 삭제했다. 디렉터 검증용 공개 큐레이션 2건과 그 소유 테스트 계정 1개(비밀번호 폐기)만 남겼다(ID는 X_INTEGRATION.md).
- **미검증(BLOCKED)**: Google·X OAuth 로그인(원격 제공자 비활성). 테스트용 로그인 우회는 운영 코드에 추가하지 않았다.

## 운영 검증 결과 (2026-12-15)

- **Provider:** Google(Web OAuth Client, GCP `project-tt-517800`)과 X(OAuth 2.0, PKCE)가 활성이다. Supabase Redirect URL에는 Vercel, Cloudflare Worker, localhost의 `/auth/callback`과 `?next=**`가 등록돼 있다.
- **실계정:**
  - Google과 X 로그인 시 사용자, 프로필, 세션이 생성된다.
  - 로그아웃하면 서버 세션이 삭제된다.
  - 콜백의 취소, 잘못된 코드, 외부 next는 모두 로그인 오류 페이지로 이동한다.
- **계정 연결:**
  - 다른 이메일 계정의 분리: PASS
  - 같은 이메일 자동 통합: NOT VERIFIED
  - 수동 연동 UI: 미구현
- **큐레이션 접근:**
  - 공개는 200이다.
  - 비공개 전환 직후와 삭제 후에는 Cloudflare와 Vercel 모두 404이며, 캐시를 통한 노출은 없다.
  - 근거: `docs/verification/2026-12-15-auth-watch.log`, DEVELOPMENT_LOG.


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

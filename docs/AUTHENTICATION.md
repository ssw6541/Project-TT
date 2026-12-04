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

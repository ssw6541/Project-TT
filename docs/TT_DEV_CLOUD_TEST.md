# CLOUD TT-DEV 환경 준비

운영 프로젝트 `hmhzohfybzwmgkghyjii`와 별개의 신규 Supabase 프로젝트가 필요하다. 현재는 생성되지 않았으므로 클라우드 Auth, PostgREST, Storage 및 마이그레이션 테스트는 BLOCKED다. 기존 운영 데이터는 복제하지 않는다.

1. Supabase에서 새 프로젝트를 생성하고, URL과 20자 Project Reference ID만 공유한다. 비밀번호·키는 채팅에 보내지 않는다.
2. 운영 프로젝트와 다름을 확인한다. `./scripts/check-tt-dev.ps1 -ProjectRef <test-ref> -ProjectUrl https://<test-ref>.supabase.co`는 읽기 전용이며 운영 ID를 거부한다. 검사 통과 자체가 해당 프로젝트의 소유권이나 안전성을 증명하지는 않는다.
3. `scripts/tt-dev.env.example`을 별도의 Git 제외 `.env.tt-dev`에 복사하고 테스트 URL 및 키를 로컬에서 입력한다. 프런트엔드와 백엔드는 테스트 전용 설정으로 별도 실행한다. 기존 `.env`와 `.env.local`을 덮어쓰지 않는다. 별도의 PowerShell 창 두 개에서 `./scripts/start-tt-dev.ps1 -Target backend`와 `./scripts/start-tt-dev.ps1 -Target frontend`를 각각 실행한다. 기본 포트는 8001과 3001이며 테스트 대상 URL과 키를 프로세스 환경으로만 전달하고 운영 환경 파일을 덮어쓰지 않는다. 이 실행 스크립트는 마이그레이션을 실행하지 않는다. 탈퇴는 이 스크립트에서 강제로 비활성화된다.
4. 테스트 프로젝트를 확인한 뒤, 기존 마이그레이션을 순서대로 실행하되 개인 설정 분리 직전에 전용 임시 Auth 사용자와 데이터를 만든다. 테스트 프로젝트의 백업과 정리 대상을 먼저 확인한다. 운영 데이터는 가져오지 않는다.
5. 별도 X OAuth 설정이 준비되기 전까지 기존 운영 OAuth의 콜백을 변경하지 않는다. X 검증은 BLOCKED이며 일반 Supabase 테스트 계정으로 나머지 검증을 수행한다.

## 운영 긴급 권한 제한 제안

`supabase/proposals/production_emergency_read_restriction.sql`은 실행하지 않은 검토용 SQL이다. 테이블 SELECT와 두 개인 컬럼 SELECT를 PUBLIC·anon·authenticated에서 회수하고 기존 공개 컬럼만 허용한다. 테이블 SELECT가 남으면 컬럼 권한 제한이 무효일 수 있다. `select(*)`는 실패할 수 있고, 별도 역할을 통한 상속 또는 SECURITY DEFINER View/RPC가 우회 경로일 수 있다. 실제 운영 권한과 의존 관계는 미확인이다.

적용 전 프로젝트 ID 확인, 백업, 기존 테이블·컬럼·상속 역할 권한 및 View/RPC 정의 저장, 클라이언트 영향 확인, 테스트 프로젝트에서 동일 권한·직접 API 검증이 필요하다. 적용 후 익명·회원 A/B로 공개 및 비공개 읽기·수정을 실제 응답과 데이터로 검증한다. 복구는 기록한 기존 GRANT를 재적용하는 것이나 이전 전체 SELECT 복구는 개인정보를 재노출할 수 있다. 롤백과 운영 적용은 아직 검증되지 않았고 디렉터의 별도 승인이 필요하다. 이것은 개인 설정 테이블 생성과 값 이전을 포함하는 최종 마이그레이션과 별개다.

## 탈퇴 프로토타입

서버 삭제 경로는 기본 비활성이다. `ACCOUNT_DELETION_ENABLED=true`, 별도 `TT_DEV_PROJECT_REF`, 서버 전용 `SUPABASE_SERVICE_ROLE_KEY`, 해당 프로젝트 URL 및 공개 키가 모두 있어야 하며 운영 프로젝트 ID는 거부한다. UI도 `NEXT_PUBLIC_ACCOUNT_DELETION_ENABLED=true`인 테스트 빌드에서만 표시한다. 현재 실제 프로젝트와 서비스 키가 없어 실사용·실제 삭제 검증은 BLOCKED이며 운영에 켜서는 안 된다. 최근 인증 이벤트, 확인 문구, 인증 서버 사용자 일치 및 UUID 경로를 검사한다. 아바타는 Storage API로 정리 후 Auth 사용자를 삭제하고, 실패하면 성공을 반환하지 않아 재시도할 수 있다. 다른 버킷의 소유 객체나 폴더가 있으면 삭제가 실패할 수 있다. 기존 access JWT는 Auth 사용자 삭제 후에도 만료까지 서명 검증에 통과할 수 있다. 재인증·동시 요청·부분 실패·세션 종료에 대한 실제 테스트가 필요하다.

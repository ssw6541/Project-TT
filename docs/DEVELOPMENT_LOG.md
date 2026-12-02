# 개발 기록
2026-12-02: TT-DEV-01 초기 프로젝트 생성. 프런트 빌드, 타입·린트 검사, 백엔드 pytest, 개발 서버 및 HTTP 경로 확인. Supabase 자격 증명 부재로 실제 연결, 마이그레이션 적용 및 RLS 동작 검증은 미실시. 콘텐츠 번역, X 연동, Storage 버킷은 설계만 진행. 환경변수 예제에는 실키가 없다. TT-DEV-02는 별도 지시 후 진행한다.

브라우저 접근 호스트 사용 불가로 실제 버튼 클릭과 시각적 반응형 검증은 미실시. JWT 서명·만료·발급자·대상 테스트는 로컬 키로 통과했으며 실제 Supabase 키 검증은 미실시. pytest는 Starlette의 httpx TestClient 사용 중단 예정 경고를 출력한다.

2026-12-02 TT-DEV-01A: Chrome 네이티브 접근으로 ko API 성공 메시지와 ko→ja→en 전환 확인. 로딩, 실패 화면과 세 화면 크기 시각 검증은 미실시. 대상 Supabase SQL Editor로 두 스키마를 적용했고 RLS 활성화·FK·정책·버킷을 확인했다. authenticated 역할과 임시 두 사용자로 공개 읽기, 본인 수정, 타인 수정 차단 및 auth.users 접근 권한 부재를 트랜잭션에서 확인하고 롤백했다. 테스트 후 users/profiles/avatars 객체 수는 0. 실제 로그인 JWT를 통한 검증은 미실시. Storage SQL 직접 삭제는 Supabase 보호 트리거에서 거부되어 Storage API 테스트 미완료. SQL Editor 적용은 CLI 마이그레이션 이력을 기록하지 않으므로 README의 이력 복구 전 db push 금지.

실제 프로젝트에서 잘못된 공개 키는 Auth 401, readiness 503을 반환했다. 유효한 키가 설정되지 않아 성공 readiness는 미검증. 빌드와 린트, pytest 3개 통과. ESLint 9는 설치 시 지원 종료 경고를 냈으나 현재 lint는 통과한다. pytest 경고는 Starlette가 httpx TestClient를 deprecated 처리한 것으로 테스트 실패는 아니며, 호환성을 검토하여 추후 전환한다. 대규모 업그레이드는 하지 않았다.

2026-12-02 TT-DEV-01B: 환경변수 설정 후 백엔드를 재시작하여 readiness HTTP 200 및 Supabase Auth 연결을 확인했다. 기존 프로세스에 캐시된 설정 때문에 재시작 전에는 not_configured가 반환됐다. readiness는 데이터베이스나 Storage 전체를 검증하지 않는다.

2026-12-02 통합 검증 추가: 프런트·백엔드의 프로젝트 URL과 공개 키 일치 확인, 정상 Auth health 200 및 잘못된 키 401, readiness 200. 대상 원격의 profiles 열·기본값·제약·함수·트리거·RLS 정책과 avatars 버킷·정책을 로컬 SQL과 비교한 후 Supabase CLI 3.5.0으로 이력을 repair했고 두 버전의 local/remote 일치를 확인했다. db push는 실행하지 않았다.

임시 계정 두 개를 SQL로 생성하여 Auth 로그인과 JWT 발급을 확인했다. 실제 JWT의 백엔드 검증 및 변조 토큰 거부, 공개 프로필 조회·본인 수정·타인 수정 차단을 검사했다. 실제 만료된 Supabase 발급 JWT는 미검증이며 로컬 서명 토큰 만료 테스트는 통과. Storage API로 본인 업로드·수정·삭제, 타인 경로 업로드와 타인 수정·삭제 및 비인증 업로드 차단, 공개 URL 조회를 확인했다. 삭제 직후 공개 URL은 캐시되어 200을 반환했지만 Storage 목록과 DB 메타데이터에서 객체 삭제를 확인했다. 두 임시 사용자 및 프로필도 삭제 후 0건 확인. 브라우저에서 백엔드 중지 시 오류 문구를 확인했고 서버는 다시 실행했다. 브라우저 로딩 상태, 복구 후 재시도, PC/태블릿/모바일 화면 검사는 미실시. pytest 3개와 lint 통과, 기존 TestClient 경고는 유지된다.

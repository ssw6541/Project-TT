# TANUKI TABLE — TT-DEV-01

TT-DEV-02 미식 공동체 디자인 프로토타입입니다. 한국어 `/ko`, 일본어 `/ja`, 영어 `/en` 랜딩과 `/<언어>/community`, `/explore`, `/topics`, `/recipes`, `/x`, `/collection`, `/profile`, `/settings`를 제공합니다. 실제 회원가입, 게시물 저장, 자동 번역 및 X 인증·임베드는 구현하지 않았습니다. 사진과 글은 샘플이며 좋아요·북마크·팔로우는 브라우저에만 저장됩니다. 기존 API 연결 검사: `/<언어>/status`.

## Windows 실행

Node.js 20.9 이상, Python 3.12, Git이 필요합니다. 프로젝트 경로를 따옴표로 감싸 PowerShell에서 실행합니다.

```powershell
cd 'C:\Users\KDT14\Documents\project TT'
cd frontend
npm ci
cd ..\backend
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
cd ..
Copy-Item frontend\.env.example frontend\.env.local
Copy-Item backend\.env.example backend\.env
.\scripts\backend.ps1
```

별도 PowerShell 창에서 `cd 'C:\Users\KDT14\Documents\project TT'` 후 ` .\scripts\frontend.ps1` 실행. 기본 주소: http://localhost:3000/ko, API http://localhost:8000/docs. 충돌 시 각각 `-Port 3001`, `-Port 8001` 지정. API 포트를 바꾸면 frontend `.env.local`의 `NEXT_PUBLIC_API_URL`도 바꾸고, 프런트 포트를 바꾸면 backend `.env`의 `CORS_ORIGINS`에 해당 origin을 지정한 후 서버를 재시작합니다.

검사: `cd frontend; npm run lint; npx tsc --noEmit; npm run build`, `cd backend; .\.venv\Scripts\python.exe -m pytest`.

## Supabase 설정

대시보드의 Project URL과 공개 Publishable Key를 `backend/.env`의 `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`와 `frontend/.env.local`의 `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`에 각각 입력하고 서버를 재시작합니다. 예제 파일을 복사해 만들며 비밀 키는 넣지 않습니다. readiness는 Auth 접근만 확인합니다. 로컬 Supabase는 Docker와 Supabase CLI가 필요합니다. 서비스 역할 키를 프런트엔드나 일반 사용자 요청에 사용하지 마세요. 인증은 비대칭 JWKS 기반 검증 토대만 있으며 로그인 플로우는 아직 없습니다.

지정된 프로젝트에는 profiles와 공개 `avatars` 버킷을 SQL Editor로 적용했고, 스키마를 확인한 후 CLI로 두 마이그레이션 이력을 등록했습니다. 2026-12-02 `migration list --remote`에서 로컬과 원격 이력이 일치했습니다. `avatars/<사용자 UUID>/<파일명>`은 공개 열람되며 수정·삭제는 소유자 정책입니다. 실제 사용자 토큰으로 업로드, 수정, 삭제 및 타인·비인증 쓰기 차단을 검사했습니다. 공개 파일 URL은 삭제 후에도 CDN 캐시에 일시적으로 남을 수 있습니다.

### 브라우저 수동 확인

1. 두 서버를 실행하고 `/ko`, `/ja`, `/en`에서 언어 전환과 API 연결 버튼의 성공 메시지를 확인합니다.
2. 브라우저 개발자 도구의 Network에서 요청을 지연시켜 버튼 비활성화 및 로딩 문구를 확인합니다. 백엔드를 중지한 뒤 버튼을 눌러 오류 문구를 확인하고 백엔드를 다시 실행합니다.
3. 개발자 도구의 기기 모드에서 PC, 태블릿(768px), 모바일(375px)로 전환해 글자와 버튼이 잘리지 않고 가로 스크롤 없이 보이는지 확인합니다.
4. 네트워크 패널에서 허용된 origin의 API 요청이 성공하는지 확인합니다. 테스트 결과는 HTTP 성공과 브라우저 클릭 성공을 별도 기록합니다.

## 설치 버전

Node 26.13.0, npm 12.2.3, Python 3.12.16; Next.js 16.4.6, React 19.3.0, TypeScript 5.9.3, Tailwind 4.3.3, ESLint 9.39.5, Supabase JS 2.120.0 / SSR 0.12.7; FastAPI 0.165.0, Uvicorn 0.55.0, Pydantic 2.14.4, pytest 9.2.0. 정확한 JS 의존성은 lock 파일 참고. ESLint 9는 설치 시 지원 종료 경고가 발생하므로 Next.js 호환 버전 업데이트를 추후 점검하세요.

TT-DEV-02B: 랜딩은 탐색 진입점이며 /<언어>/x는 X 관련 샘플 탐색 허브입니다. 카드의 링크는 X 검색으로 이동하며 실제 원문 또는 공식 임베드가 아닙니다. 언어 목록은 frontend/src/i18n/locales.ts에서 관리하며 새 언어의 번역은 별도로 추가해야 합니다. Google Fonts는 브라우저에서 로드하며 실패 시 시스템 폰트를 사용합니다.

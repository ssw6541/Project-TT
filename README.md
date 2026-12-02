# TANUKI TABLE — TT-DEV-01

초기 아키텍처와 통신 확인용 화면입니다. 실제 회원가입, 게시물, 번역 및 X 연동은 구현하지 않았습니다.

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

지정된 프로젝트에는 profiles와 공개 `avatars` 버킷을 SQL Editor로 적용했습니다. **원격 마이그레이션 이력은 기록되지 않았으므로 지금 `supabase db push`를 실행하지 마세요.** CLI 로그인·연결 후 원격 스키마와 두 로컬 SQL의 일치 여부를 다시 확인하고 `supabase migration repair --status applied 20261202000000 20261202000001 --remote`, `supabase migration list --remote`로 이력을 맞추세요. `avatars/<사용자 UUID>/<파일명>` 경로는 공개 열람되며 수정·삭제는 소유자 정책입니다. Storage API를 이용한 실제 권한 테스트는 미완료입니다.

### 브라우저 수동 확인

1. 두 서버를 실행하고 `/ko`, `/ja`, `/en`에서 언어 전환과 API 연결 버튼의 성공 메시지를 확인합니다.
2. 브라우저 개발자 도구의 Network에서 요청을 지연시켜 버튼 비활성화 및 로딩 문구를 확인합니다. 백엔드를 중지한 뒤 버튼을 눌러 오류 문구를 확인하고 백엔드를 다시 실행합니다.
3. 개발자 도구의 기기 모드에서 PC, 태블릿(768px), 모바일(375px)로 전환해 글자와 버튼이 잘리지 않고 가로 스크롤 없이 보이는지 확인합니다.
4. 네트워크 패널에서 허용된 origin의 API 요청이 성공하는지 확인합니다. 테스트 결과는 HTTP 성공과 브라우저 클릭 성공을 별도 기록합니다.

## 설치 버전

Node 26.13.0, npm 12.2.3, Python 3.12.16; Next.js 16.4.6, React 19.3.0, TypeScript 5.9.3, Tailwind 4.3.3, ESLint 9.39.5, Supabase JS 2.120.0 / SSR 0.12.7; FastAPI 0.165.0, Uvicorn 0.55.0, Pydantic 2.14.4, pytest 9.2.0. 정확한 JS 의존성은 lock 파일 참고. ESLint 9는 설치 시 지원 종료 경고가 발생하므로 Next.js 호환 버전 업데이트를 추후 점검하세요.

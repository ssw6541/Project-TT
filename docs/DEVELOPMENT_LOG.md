# 개발 기록
2026-12-02: TT-DEV-01 초기 프로젝트 생성. 프런트 빌드, 타입·린트 검사, 백엔드 pytest, 개발 서버 및 HTTP 경로 확인. Supabase 자격 증명 부재로 실제 연결, 마이그레이션 적용 및 RLS 동작 검증은 미실시. 콘텐츠 번역, X 연동, Storage 버킷은 설계만 진행. 환경변수 예제에는 실키가 없다. TT-DEV-02는 별도 지시 후 진행한다.

브라우저 접근 호스트 사용 불가로 실제 버튼 클릭과 시각적 반응형 검증은 미실시. JWT 서명·만료·발급자·대상 테스트는 로컬 키로 통과했으며 실제 Supabase 키 검증은 미실시. pytest는 Starlette의 httpx TestClient 사용 중단 예정 경고를 출력한다.

2026-12-02 TT-DEV-01A: Chrome 네이티브 접근으로 ko API 성공 메시지와 ko→ja→en 전환 확인. 로딩, 실패 화면과 세 화면 크기 시각 검증은 미실시. 대상 Supabase SQL Editor로 두 스키마를 적용했고 RLS 활성화·FK·정책·버킷을 확인했다. authenticated 역할과 임시 두 사용자로 공개 읽기, 본인 수정, 타인 수정 차단 및 auth.users 접근 권한 부재를 트랜잭션에서 확인하고 롤백했다. 테스트 후 users/profiles/avatars 객체 수는 0. 실제 로그인 JWT를 통한 검증은 미실시. Storage SQL 직접 삭제는 Supabase 보호 트리거에서 거부되어 Storage API 테스트 미완료. SQL Editor 적용은 CLI 마이그레이션 이력을 기록하지 않으므로 README의 이력 복구 전 db push 금지.

실제 프로젝트에서 잘못된 공개 키는 Auth 401, readiness 503을 반환했다. 유효한 키가 설정되지 않아 성공 readiness는 미검증. 빌드와 린트, pytest 3개 통과. ESLint 9는 설치 시 지원 종료 경고를 냈으나 현재 lint는 통과한다. pytest 경고는 Starlette가 httpx TestClient를 deprecated 처리한 것으로 테스트 실패는 아니며, 호환성을 검토하여 추후 전환한다. 대규모 업그레이드는 하지 않았다.

2026-12-02 TT-DEV-01B: 환경변수 설정 후 백엔드를 재시작하여 readiness HTTP 200 및 Supabase Auth 연결을 확인했다. 기존 프로세스에 캐시된 설정 때문에 재시작 전에는 not_configured가 반환됐다. readiness는 데이터베이스나 Storage 전체를 검증하지 않는다.

2026-12-02 통합 검증 추가: 프런트·백엔드의 프로젝트 URL과 공개 키 일치 확인, 정상 Auth health 200 및 잘못된 키 401, readiness 200. 대상 원격의 profiles 열·기본값·제약·함수·트리거·RLS 정책과 avatars 버킷·정책을 로컬 SQL과 비교한 후 Supabase CLI 3.5.0으로 이력을 repair했고 두 버전의 local/remote 일치를 확인했다. db push는 실행하지 않았다.

임시 계정 두 개를 SQL로 생성하여 Auth 로그인과 JWT 발급을 확인했다. 실제 JWT의 백엔드 검증 및 변조 토큰 거부, 공개 프로필 조회·본인 수정·타인 수정 차단을 검사했다. 실제 만료된 Supabase 발급 JWT는 미검증이며 로컬 서명 토큰 만료 테스트는 통과. Storage API로 본인 업로드·수정·삭제, 타인 경로 업로드와 타인 수정·삭제 및 비인증 업로드 차단, 공개 URL 조회를 확인했다. 삭제 직후 공개 URL은 캐시되어 200을 반환했지만 Storage 목록과 DB 메타데이터에서 객체 삭제를 확인했다. 두 임시 사용자 및 프로필도 삭제 후 0건 확인. 브라우저에서 백엔드 중지 시 오류 문구를 확인했고 서버는 다시 실행했다. 브라우저 로딩 상태, 복구 후 재시도, PC/태블릿/모바일 화면 검사는 미실시. pytest 3개와 lint 통과, 기존 TestClient 경고는 유지된다.

2026-12-02 TT-DEV-01C 종료: 초기 아키텍처 개발과 주요 통합 검증을 완료했다. 전체 통합 검증 완료를 뜻하지 않으며, 남은 항목은 다음 단계에 이관한다. TT-DEV-02 진행 가능; 구현은 별도 지시를 기다린다.

- TT-DEV-02: 브라우저 로딩, 연결 실패 화면, 연결 복구·재시도, PC·태블릿·모바일 반응형 UI와 실제 브라우저 상호작용 검증.
- TT-DEV-03: 실제 Supabase 만료 JWT, 비공개 데이터 접근 권한, 회원 인증 전체 흐름, 프로필 이미지 삭제·교체 후 캐시 처리 검증.
- TT-DEV-04: 게시물 이미지 Storage 구성, 업로드·삭제 및 접근 권한.

Storage 객체 삭제 직후 공개 URL에서 캐시된 이미지가 일시적으로 반환된 현상은 위에 기록했다. 실제 객체 삭제는 확인됐으며 삭제 실패로 분류하지 않는다.

2026-12-02 TT-DEV-02: 랜딩, 커뮤니티와 샘플 탐색·토픽·레시피·X·컬렉션·프로필·설정 프로토타입을 구성했다. 원문/번역은 수동 샘플이며 외부 번역, 인증, 게시물 저장 및 X 임베드는 연결하지 않았다. 실제 사진 출처와 라이선스는 `frontend/src/food-credits.json`과 랜딩 하단에 기재했다. Chrome에서 데스크톱 랜딩과 피드, 게시물 원문 전환을 확인했다. 화면 크기별 전체 검증, 모든 인터랙션 및 스크린샷 파일 확보는 미완료이며 디렉터 디자인 승인 전이다.

2026-12-02 TT-DEV-02B: 랜딩을 사진·검색 중심으로 정리하고 X 샘플 탐색 허브를 재설계했다. AI 생성 타누키 PNG는 보조 장식이며 디자인 승인 전이다. X 개별 원문 및 공식 임베드는 연결하지 않았고 링크는 X 검색으로 연결한다. 기존 개발 서버 실행 중 프로덕션 빌드 후 오래된 스타일이 보였으나 별도 프로덕션 서버에서 정상 표시를 확인했다. 빌드, TypeScript, ESLint와 ko/ja/en 주요 경로 HTTP 200을 확인했다. Chrome 데스크톱 및 390px 에뮬레이션에서 랜딩과 X 상단 화면을 확인했고 X 토픽 필터를 클릭해 확인했다. 실제 기기, 전체 화면·상호작용 및 디렉터 승인은 미검증이다. 모바일 X 캡처: docs/screenshots/tt-dev-02b-x-mobile.png.

2026-12-02 TT-DEV-02B 추가: /x에 단일·덱과 반응형 모바일 컬럼, 로컬 컬럼 설정 및 기존 게시물 반응 공유를 추가했다. Chrome에서 단일/덱 전환, 덱의 동시 컬럼, 컬럼 추가와 동일 게시물 좋아요 공유를 확인했다. 별도 프로덕션 빌드, TypeScript 및 ESLint 통과. 컬럼 삭제·이동, 독립 스크롤 복원, 복수 필터, 모바일 전환, 언어 전환, 실제 폰트 다운로드, 로딩/오류 및 전체 접근성은 이번 변경에 대한 브라우저 검증이 남았다. 공식 X 원문이나 공개 리스트는 제공되지 않아 연결하지 않았다. 최신순은 실제 날짜가 없는 샘플 배열 순서다.

2026-12-04 공통 App Shell 정리: 랜딩 전용 헤더를 유지하고 서비스 경로의 상위 레이아웃에서 헤더·검색·내비게이션·모바일 메뉴를 공유하도록 했다. X 덱 모드는 동일한 내비게이션을 축소한다. 프로덕션 빌드와 ESLint 통과. 브라우저에서 X 단일/덱 전환, 덱 컬럼 추가 후 ko→ja 전환 시 구성·모드 유지, 토픽 팔로우 후 ja→en 전환 시 페이지·팔로우 유지, 토픽 활성 메뉴, 모바일 메뉴·하단 바 및 콘텐츠 영역을 확인했다. 서버 저장 계정 설정은 구현되지 않은 프로토타입이며 전체 TT-DEV-02C 미완료 항목을 완료 처리하지 않았다.

2026-12-04 Professional App Shell: 서비스 탐색 레일과 보조 사이드바를 구분하고 데스크톱 덱에서 보조 탐색을 숨겼다. 기존 필터는 넓은 단일 보기에서 분할 패널로 표시하며 모바일에서는 인라인이다. 연결 패널 경계와 버튼·입력·오버레이의 반경을 조정하고 랜딩 편집형 스타일을 유지했다. 빌드·TypeScript·ESLint 통과. 브라우저에서 랜딩, X 단일·덱, 커뮤니티·토픽, 390px 모바일 필터·메뉴, 공유 모달, 게시물 메뉴, 덱 공유 진입점 및 단일 보기 필터 분할을 확인했다. 마지막 변경은 레일 메뉴에 기존의 전체 메뉴를 포함하도록 확장했으며 빌드·린트를 다시 통과했다. 스크린샷 파일은 확보하지 못했고 실제 모바일 기기와 모든 조합의 동작은 미검증이다. 미구현 AI 비서 및 실제 X 연동은 추가하지 않았다.
최종 보조 사이드바는 현재 페이지와 관련된 기존 메뉴만 표시하도록 정리했으며 전체 메뉴는 레일에서 접근한다. 이 마지막 변경은 빌드·린트로 확인했고 별도 브라우저 검수는 하지 않았다.


2026-12-04 App Shell visual polish: 짙은 녹색 셸의 명도 계층, 단일 보기 컬럼 관리 접기, 데스크톱 필터 분할과 모바일 필터 드로어, 게시물 사진 크기와 모바일 아이콘 접근성 이름을 조정했다. 컬럼 스크롤 저장 시 현재 보기 모드도 함께 보존한다. 프로덕션 빌드·TypeScript·ESLint 통과. 브라우저에서 단일/덱 전환, 컬럼 관리 펼침, 필터 열기·초기화·닫기, 모바일 메뉴와 필터, 커뮤니티를 확인하고 랜딩·토픽 렌더링을 확인했다. 1920×1080, 1440×900, 1280×800, 1024×768, 768×1024, 390×844에서 문서 가로 넘침이 없음을 확인했으나 모든 화면과 조작의 조합 및 실제 기기는 검증하지 않았다. 화면 전후 스크린샷 파일은 확보하지 못했다. 디자인 최종 승인은 별도이며 기존 미완료 항목은 유지한다.


2026-12-04 컴포넌트 정보 계층 개선: 게시물 텍스트·번역 원문 언어·반응 및 이미지 비율, 탭과 메뉴 상태, 외부 콘텐츠 표시와 토픽 맥락을 조정했다. 미식 탐색은 음식·지역·설명·관련 토픽 중심의 목록으로 표시하며 기존 게시물과 반응으로 연결한다. 프로덕션 빌드·TypeScript·ESLint 통과. 1440px 게시물·탐색 화면과 390px 탐색·필터 화면, 빈 검색 결과 및 원문 전환을 브라우저에서 확인했다. 마지막으로 추가한 탐색 목록의 게시물 펼치기는 빌드·린트 확인만 했으며 별도 브라우저 검증이 필요하다. 전후 스크린샷 파일, 실제 폰트 다운로드, 전체 상태·기기·다국어 조합 및 다양한 무사진·긴 글 샘플은 미검증 또는 미완료다. 공식 X·Slack·Tabelog 자료는 기능과 정보 구성 참고용이며 정밀한 실제 컴포넌트 치수와 METIZEN의 실제 화면은 확인하지 못했다. 디자인 최종 승인은 별도다.


2026-12-04 컴포넌트 시각 보완: 내비게이션·탭·게시물·반응·검색 결과·토픽·필터·메뉴의 대비와 간격을 조정하고 무사진 다문단 3개 언어 샘플을 추가했다. 데스크톱 덱에서 반응 문구가 세로로 줄바꿈되던 문제를 수정하고 브라우저에서 재확인했다. 탐색 게시물 펼치기·좋아요·접기, 모바일 무사진 게시물, 일본어·영어 긴 글, 모바일 타임라인을 확인했다. 390px 긴 글의 문서 가로 넘침은 없었다. 빌드·TypeScript·ESLint 통과. 계산된 글꼴 계열은 확인했으나 실제 폰트 다운로드 및 사용 여부는 확인하지 못했다. 브라우저의 캡처는 화면 이미지를 반환하지만 파일 저장 경로를 노출하지 않아 전후 스크린샷 파일을 확보하지 못했다. 전체 상태·화면과 실제 레퍼런스 컴포넌트의 시각 비교는 아직 미완료이며 사용자 제공 X 스크린샷은 이번 작업에서 찾지 못했다. 디자인 최종 승인은 별도다.


2026-12-04 TT-DEV-03 진행 중: X OAuth 2.0 시작·콜백, 쿠키 세션 갱신 프록시와 공개 프로필 기본 편집을 추가했다. 실제 브라우저에서 비회원 프로필과 X 로그인 시작을 확인했으나 Supabase가 Provider 미활성화 오류를 반환해 실제 로그인은 BLOCKED다. 안전한 내부 리디렉션 실패 경로와 ko/ja/en 프로필 HTTP 응답을 확인했고 프로덕션 빌드·TypeScript·ESLint는 통과했다. 개인 설정 분리 마이그레이션은 로컬 초안이며 미적용·미검증이다. 기존 profiles의 공개 SELECT가 언어 설정을 노출하는 경계 문제를 확인했으며, 미구현 기능과 검증 제한은 AUTHENTICATION.md에 기록했다. TT-DEV-03 완료가 아니다.

2026-12-04 TT-DEV-03B 진행 중: 익명 PostgREST의 기존 profiles 비공개 설정 컬럼 선택이 HTTP 200임을 확인했다(실제 값은 조회하지 않음). 개인정보 분리 SQL의 오류와 기존 값 변환을 수정했으나 로컬 DB 엔진 부재로 실행·권한 검증을 못했고 원격은 변경하지 않았다. FastAPI Bearer 계정 식별 경로 및 로컬 JWT 테스트, 별도 계정 설정 및 아바타 UI를 추가했다. 실제 계정·Storage·RLS 검증, 마이그레이션 적용, 회원 탈퇴 등은 미완료다. 자세한 영향·복구와 외부 설정은 AUTHENTICATION.md에 기록했다. TT-DEV-03은 완료가 아니다.

2026-12-04 TT-DEV-03C: Docker/WSL 오류로 실제 로컬 Supabase를 시작하지 못했다. 격리 PGlite에서 기존 사용자 설정 이전, 신규 설정 생성, 익명 및 회원 간 SQL 권한·RLS와 사용자명 중복을 확인했고 재현 스크립트를 추가했다. 테스트 스키마는 Supabase 대체물이며 실제 PostgREST·Auth·Storage와 원격 View/RPC 검증은 남았다. 계정명과 공개 프로필을 로컬 구현했으나 원격 미적용 및 실제 계정 미검증이다. X 공급자는 X 도메인으로 302를 반환했지만 실제 로그인은 미검증. 긴급 권한 변경은 제안만 했으며 원격 변경·초기화는 하지 않았다. 회원 탈퇴와 실제 인증 검증이 남아 TT-DEV-03 미완료다.

2026-12-04 Docker 재시도: Docker Engine 29.9.3 정상화. 로컬 Supabase 시작은 PostgREST v17.1 이미지가 없어 미완료. 격리 PostgreSQL 컨테이너에서 기존 설정 이전과 기본 GRANT·RLS 확인 후 임시 컨테이너를 정리했다. Auth/PostgREST/Storage API 전체 검증 및 원격 개인정보 보호는 여전히 미완료다.

2026-12-04 TT-DEV-03D 진행 중: 별도 테스트 프로젝트가 아직 없어 실제 클라우드 검증은 BLOCKED다. 운영 ID를 거부하는 환경 사전 점검과 별도 실행 스크립트, 기본 비활성·테스트 전용 탈퇴 경로 및 확인 UI, 운영 긴급 SELECT 제한 검토 SQL을 추가했다. 로컬 테스트는 통과했으나 실제 계정 삭제·RLS·Storage·X OAuth는 미검증이다. 원격 DB는 변경하지 않았고 개인정보 노출 위험은 미해결이다. 상세는 TT_DEV_CLOUD_TEST.md 참조.

2026-12-04 단일 Supabase 전략: 사용자 요청에 따라 기존 운영 프로젝트 하나를 사용한다. 원격 읽기 전용 메타데이터에서 Auth 사용자·프로필·Storage 객체 각 0개 및 민감 설정의 익명 SELECT 허용을 확인했다. CLI dry-run은 개인정보 분리 및 사용자명 두 마이그레이션이 미적용임을 보여줬다. 원격은 변경하지 않았다. 삭제 경로는 명시적 허용 프로젝트와 기본 비활성 설정으로 바꿨으나 실제 탈퇴 검증과 활성화는 하지 않았다. 백업 확인, 원격 적용 승인과 실제 Auth/RLS/Storage 검증이 남아 있다.

2026-12-04 TT-DEV-03F: 承認済みの個人設定分離・username マイグレーションを既存プロジェクトに適用し履歴一致。匿名および実 Auth テスト会員 A/B で PostgREST/RLS、実 JWT、Storage 所有権を API で検証し、試験アカウント・プロフィール・設定・Storage オブジェクトの対象残数がすべて 0 と確認した。脱退済 JWT が FastAPI に通る問題は Auth 再検証で修正し、実 JWT で 401 を確認。ただし脱退済 JWT の Storage 直接アップロードが期限内に可能な問題は未解決で、追加の権限変更は実施していない。脱退 UI は無効のまま。X 本人認証と Vercel 配備は未実施。自動承認審査がローカル一時資格情報フォルダーの削除を拒否し、手動削除が必要。詳細は AUTHENTICATION.md。


## 2026-12-07 X 스타일 UI · 큐레이션 CRUD · Google 로그인
추가: X 스타일 테마와 랜딩, 큐레이션 CRUD(`/curate`, `curations` 마이그레이션 로컬 작성), X 게시물 미리보기 API(`/api/v1/x/posts/{id}`), Google 로그인 버튼. 기존 기능은 재작성하지 않았다. 원격 DB 변경, Google·Supabase Provider 설정, 배포는 하지 않았다. 상세는 `X_INTEGRATION.md`, `AUTHENTICATION.md`, `UI_UX_GUIDELINES.md` 참조.

2026-12-07 통합·보안 정리: 미커밋이던 X 스타일 UI·큐레이션·Google 로그인·X 미리보기는 `430e8b3`에 이미 포함돼 있음을 확인했다(롤백·삭제 없음). Storage 탈퇴 문제가 미수정임을 확인하고 로컬 `20261205000000_active_member_guard.sql`을 추가, 큐레이션 정책에도 결합했다. PGlite 검증 통과(실제 Supabase 미검증). X 미리보기 쿨다운과 Embed 실패·타임아웃 안내를 추가했다. 원격은 읽기 전용 조회만 했고 마이그레이션은 적용하지 않았다. Google·X 제공자는 원격에서 비활성이라 로그인·CRUD 실검증은 BLOCKED다. 탈퇴 기능은 비활성 유지.

2026-12-07 X Cards·Web Intent 공유(API-FREE FIRST): 공통 공유 모듈, 공개 큐레이션 상세(`/curations/{uuid}`), 토픽·큐레이션 동적 카드 메타데이터, 브랜드 카드 `/share-card`, robots, `NEXT_PUBLIC_SITE_URL`을 추가했다. 검증: tsc·eslint·`next build` 통과, 단위 테스트 3개(인코딩·해시태그·길이). 로컬에서 PostgREST 모의 서버(공개 1건)로 빌드해 Twitterbot UA의 서버 HTML을 확인했다(공개 큐레이션·토픽 메타, 비공개·잘못된 ID는 noindex 일반 카드, `/share-card` PNG 33KB, robots). 미검증: 실제 Vercel 배포, X의 실제 카드 렌더링(Card Validator 대체 수단 포함), 실제 DB의 큐레이션(마이그레이션 미적용), 브라우저에서 X 작성 화면 실제 열기, 로그인 상태 UI, 한국어 모의 데이터 인코딩(모의 서버 스크립트 인코딩 문제로 노트 문자열만 깨져 보였음 — 앱 문제로 확정하지 않음). 기존 인증·탈퇴 보안·원격 마이그레이션(`20261205000000`, `20261207000000`)은 미적용 상태 그대로이며 완료 처리하지 않았다.

2026-12-07 배포본 점검(읽기 전용, Twitterbot UA): `https://project-tt-sage.vercel.app`은 로그인 없이 200으로 응답한다(`/` → 307 `/en`, Standard Protection이 Production 도메인 크롤링을 막지 않음). 그러나 배포본은 `origin/master`(= `5d56923`)이며 로컬 `22f1c62`(X Cards·Web Intent)는 푸시되지 않았다. 따라서 `/share-card`·`/robots.txt`는 404, `/ko`·토픽 페이지에는 `twitter:*`·`og:*` 태그가 없고, `/{locale}/curations/{id}`는 기존 catch-all 경로의 404 화면(noindex)이다. Redeploy는 기존 커밋을 다시 배포한 것이며 `NEXT_PUBLIC_SITE_URL`은 새 코드가 배포돼야 사용된다. X 카드 렌더링은 미검증이다. 조건: ① `22f1c62` 푸시·배포(디렉터 승인), ② 큐레이션 마이그레이션(`20261205000000`→`20261207000000`) 원격 적용(별도 승인) 및 공개 큐레이션 1건, ③ 배포 후 Twitterbot UA로 HTML·`/share-card` 재확인, ④ X 작성 화면에 해당 URL을 붙여 미리보기 확인(X Card Validator는 사용할 수 없으므로 작성 화면이 대체 수단이며 X 캐시 때문에 즉시 갱신되지 않을 수 있음).

2026-12-07 PRODUCTION INTEGRATION: 공개 여부 캐시 보안 수정(캐시 제거, proxy 404/503), 원격 마이그레이션 2개 적용 및 실계정 JWT 보안 검증, 실데이터 메타데이터·인코딩 검증, 랜딩 히어로 이미지+그라디언트 추가. 상세는 AUTHENTICATION.md, X_INTEGRATION.md 참조. 미검증: 실제 X 카드 렌더링, 브라우저에서 X 작성 화면 실제 열기(배포 후), Google/X OAuth.

2026-12-07 Production 배포 검증: `master`를 `ee8522d`까지 일반 Push(Force 없음)했고 Vercel 자동 배포가 반영됐다(`/share-card` 200·PNG 33,742B, `robots.txt`, `/food/hero-ramen.jpg` 200, 정적 리소스 캐시 유지; 토픽·랜딩 `/ko` `/ja` `/en` 서버 HTML에 `og:*`·`twitter:card=summary_large_image`·canonical 확인, Twitterbot/브라우저 UA 모두 로그인 없이 200). **BLOCKED**: Production의 공개 큐레이션 URL은 503(fail-closed)이다. 배포된 클라이언트 번들에 `NEXT_PUBLIC_SUPABASE_URL` 값이 인라인되지 않았고(변수명만 존재) 이는 Vercel Production에 `NEXT_PUBLIC_SUPABASE_URL`·`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`(및 백엔드를 쓰려면 `NEXT_PUBLIC_API_URL`)가 없거나 빌드 시점에 주입되지 않았음을 뜻한다(Vercel 설정은 직접 조회할 수 없어 번들로 추정). 디렉터가 해당 공개 환경변수를 등록하고 재배포하면 해소되며 코드 변경은 필요 없다. 같은 이유로 Production의 Supabase 로그인·큐레이션 CRUD도 현재 동작하지 않는다. Web Intent URL은 x.com이 수락해 로그인 후 같은 본문으로 돌아가도록 리디렉션함을 확인했으나(게시 없음) 로그인된 X 작성 화면 표시는 미검증이다.

2026-12-14 Cloudflare 배포 마무리: 실제 Worker 주소는 `https://tanukitable.ssw6541.workers.dev`다. Workers Builds는 Git에 연결돼 있었지만 빌드 변수가 없어 클라이언트 번들에 Supabase 값이 인라인되지 않았고, runtime 변수도 없어 큐레이션 상세가 503(fail-closed)을 반환했다. Runtime 공개 변수 4개를 등록했다. 로컬 `cf:build`(변수 인라인 확인)로 만든 버전 `c2ad7593`을 미리보기 URL에서 검증한 뒤 100% 배포했다. 검증 결과: ko/ja/en 200, 공개 큐레이션 200, 없는 ID와 잘못된 ID 404, 큐레이션 `private, no-store`, HTML `X-Robots-Tag: noindex`, canonical과 og는 Vercel, `/share-card` PNG, 히어로 이미지, robots, OAuth 콜백 오류 경로가 Worker origin 안에서 리디렉션됨. 테스트·ESLint·tsc 통과. BLOCKED 항목은 세 가지다. ① Workers Builds 빌드 변수 등록(토큰에 Builds 권한 없음). ② Supabase Redirect URL에 Worker 콜백 추가(관리 토큰 접근이 자동 승인 검사에서 거부됨). ③ Vercel Production 큐레이션 503 지속(Vercel 환경변수 확인 필요). 실제 브라우저 OAuth와 로그인 CRUD는 ②가 끝난 뒤 검증한다. CPU P50 약 46 ms로 Free 10 ms 한도를 넘으므로 지켜봐야 한다. Vercel은 계속 공식 서비스다.

2026-12-14 Workers Builds 빌드 변수: 디렉터가 발급한 Builds 전용 토큰(사용자 환경변수 `CLOUDFLARE_BUILDS_API_TOKEN`, 값 비노출)으로 403이 해소됐다. 트리거 설정이 맞는지 확인했고 빌드 변수 5개를 등록했다. 이후 `master` 푸시로 자동 빌드와 배포를 검증한다. 결과: `802451b` 푸시 → Workers Builds `d8c8e5c4` 성공, 자동 배포 버전 `4d683864` 100%. 번들에 Supabase 값 인라인 확인, runtime 변수 유지(keep_vars). ko/ja/en·공개 큐레이션 200, 없는 ID 404, 큐레이션 no-store, noindex, canonical Vercel, X 카드·Web Intent, 이미지, 모바일 UA 200. 남은 항목: Supabase Redirect URL(디렉터)과 실제 로그인·CRUD, Vercel 큐레이션 503(Vercel 변수), Free CPU 10 ms 초과 관찰.

2026-12-15 배포 최종 검증:
- **Vercel 503 원인:** Production에 `NEXT_PUBLIC_SUPABASE_URL`이 없었다. 또 `NEXT_PUBLIC_SITE_URL`에 Supabase URL이 잘못 들어가 있었다. Vercel CLI로 두 값을 등록·수정하고 Production을 재배포했다. 공개 큐레이션 200, 없는 ID 404, no-store, canonical Vercel, 번들 인라인을 확인했다.
- **Cloudflare CPU:** 정적 자산 incremental cache와 cache interception을 켜서 랜딩 CPU P50을 67 ms에서 6.6 ms로 줄였다. 상세는 CLOUDFLARE_WORKERS.md에 있다.
- **Supabase 공급자:** Google 공급자가 비활성이다("provider is not enabled"). X(OAuth 2.0)는 활성이다.
- **미검증:** 실계정 OAuth, CRUD, 공개→비공개 전환, 삭제 검증은 디렉터 로그인이 필요하다.
- `vercel link`가 `.env.local`에 추가한 OIDC 토큰 줄은 제거했다.

2026-12-15 Google OAuth 준비:
- **gcloud:** 595.0.0을 설치했다(디렉터 승인, winget). 디렉터 계정으로 인증했다.
- **Google Cloud 프로젝트:** 기존 `project-tt-517800`(Project-TT)을 재사용한다. 신규 프로젝트는 만들지 않았고 API도 새로 활성화하지 않았다.
- **자동화 범위:** Google 공식 문서상 IAP OAuth Admin API는 2026-03-19에 종료됐다. `gcloud iam oauth-clients`는 Workforce Identity Federation 전용이다. 웹 OAuth Client, Branding, Audience, Data Access, Test users는 Console에서만 설정할 수 있다.
- **Supabase:** CLI `config pull --dry-run`으로 원격 auth 설정을 확인했다(Site URL Vercel, X 활성, Google 미구성, Worker 콜백 등록됨). 앱이 `redirectTo`에 `?next=`를 붙이므로 `https://tanukitable.ssw6541.workers.dev/auth/callback?next=**`만 `config push`로 추가했다. diff는 1건이었고 다른 설정은 변경하지 않았다.
- **로그인 전 검증:** X 시작은 x.com으로 이동한다(PKCE S256, Supabase callback). 콜백의 취소, 잘못된 코드, 외부 next는 모두 로그인 오류 페이지로 이동한다.

2026-12-15 인증·성능 후속:
- **Provider:** Google과 X 모두 Supabase callback으로 302한다(Google scope `email profile`, X는 PKCE S256).
- **실제 로그인 미완료:** DB 읽기 전용 확인 결과 `auth.users`에는 기존 이메일 사용자 1명만 있다. Google·X identity가 없고, `flow_state`에도 코드가 발급된 흐름이 없다. 디렉터의 로그인이 이 프로젝트에서 완료되지 않았으므로 재시도를 감시하며 검증한다.
- **배포:** 섹션·토픽 프리렌더와 정적 브랜드 카드를 적용했다(`866fed0`). Cloudflare와 Vercel 자동 배포 모두 성공했다.

2026-12-15 실계정 인증 검증 (Cloudflare Worker, 읽기 전용 DB 감시와 HTTP 확인):
- **Google 로그인:** 사용자, 프로필, 세션이 생성됐다.
- **X 로그인:** 계정 2개가 각각 새 사용자로 생성됐다.
- **로그아웃:** 서버 세션 삭제를 확인했다.
- **계정 연결 판정:**
  - 서로 다른 이메일 계정의 분리: **PASS** (Google 1, X 2, 기존 이메일 1의 이메일이 모두 다름)
  - 같은 이메일 기반 자동 계정 통합: **NOT VERIFIED** (같은 이메일의 계정 조합으로 시험하지 않음)
  - 수동 계정 연동 UI: **미구현** (`linkIdentity` 미사용). 검증을 위해 새 기능을 만들지 않았다.
- **큐레이션 생성:** 비공개로 생성됐고 Worker와 Vercel 모두 404였다. 삭제 후에도 양쪽 모두 404였다.
- (당시 미검증이던 공개→비공개 항목은 아래 디렉터 승인 후 검증으로 완료했다.)

2026-12-15 공개·비공개 접근 검증 (디렉터 승인, 범위: 검증 샘플 `26d2edce`의 공개 상태 변경과 복원):
- **방식:** 소유자(테스트 계정) 권한으로 RLS를 적용한 UPDATE를 실행했고, HTTP는 비로그인 상태로 확인했다.
- **결과:**
  - 공개: Worker와 Vercel 모두 200.
  - 비공개 전환 직후(같은 URL, 쿼리 변형 포함): 양쪽 모두 404였고 본문과 카드 메타데이터가 없었다. 응답은 `private, no-store`였다.
  - 복원 후: 양쪽 모두 200.
- **캐시:** Vercel의 `X-Vercel-Cache: HIT`은 큐레이션 데이터가 없는 PPR 정적 셸이다. 비공개 판정은 proxy가 캐시보다 먼저 404로 처리하며, 캐시를 통한 노출은 없었다. `/share-card`는 쿼리를 무시하는 브랜드 이미지다.
- **데이터 상태:** DB 최종값은 `is_public=true`로 복원했다. 트리거 때문에 `updated_at`만 검증 시각으로 바뀌었다.
- **기타:** 감시 로그는 `docs/verification/2026-12-15-auth-watch.log`에 보존했다. 감시 프로세스와 임시 파일은 정리했다.

2026-12-16 CPU 분석, Soft 404, 공식 인증 확인:
- **CPU 분석:** 페이지별 실측과 AppFrame 제거 실험(미배포)으로 동적 SSR의 고정 비용(약 25~30 ms)이 병목임을 확인했다. 개선 방안 A~F의 비교와 권장은 CLOUDFLARE_WORKERS.md에 있다. 렌더링 구조 변경은 미착수이며 승인을 기다린다.
- **Soft 404 수정 (`d429451`):** Cache Components에서는 셸 전송 후 `notFound()`가 200으로 응답한다. 그래서 proxy가 공유 라우트 표(`lib/routes.ts`)로 렌더링 전에 404를 반환한다. Vercel과 Cloudflare 모두에서 정상 페이지 200, 미지 섹션·슬러그·잘못된 인코딩은 첫 요청부터 404(noindex, no-store)이고, canonical과 og는 유지됐다. Cloudflare의 잘못된 인코딩 경로는 500에서 404로 바뀌었다. hreflang과 sitemap은 원래 구성돼 있지 않다.
- **Vercel 공식 인증:** Google과 X 모두 Supabase callback으로 302한다. Vercel callback의 오류, 취소, 외부 next 처리는 정상이고 no-store다. 로그인 번들에 Supabase 값이 인라인돼 있다.

2026-12-16 최적화 A·E·B와 SEO 기반 (`ff33dbd`):
- **성능:** 수치는 CLOUDFLARE_WORKERS.md에 있다.
- **SEO:**
  - 랜딩, 공개 섹션(community, explore, topics, recipes), 토픽, 큐레이션에 canonical과 hreflang(ko, ja, en, x-default=en)을 공식 주소 기준으로 넣었다.
  - `sitemap.xml`은 공개 페이지 45개와 공개 큐레이션×3언어를 요청마다 새로 조회해 만든다. 큐레이션을 비공개로 바꾸면 즉시 빠지는 것을 확인했다. 로그인, 개인 관리, 저장 목록, 상태, 공개 프로필(검색 메타 없음, 회원 동의 없음)은 제외했다.
  - `robots.txt`에 Sitemap을 연결했다. Cloudflare도 같은 Allow 정책이라 크롤러가 noindex 헤더를 확인할 수 있다.
  - Google, Naver, Bing 소유권 태그는 환경변수(`NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, `NEXT_PUBLIC_NAVER_SITE_VERIFICATION`, `NEXT_PUBLIC_BING_SITE_VERIFICATION`)가 있을 때만 출력한다. 기존 등록 흔적(인증 태그·파일)은 없다.
- **회귀 (자동):**
  - 양쪽 27경로의 상태 코드를 확인했다. 정상 200, 미지 경로·사용자 404, Cloudflare 큐레이션 302.
  - 공개→비공개 전환 시 양쪽 즉시 404, 사이트맵에서 즉시 제외, 복원 후 정상이었다(승인 범위의 샘플).
  - 위조 `x-tt-curation` 헤더는 무시된다. OG와 카드 메타데이터는 같고, hreflang 5개 링크를 확인했다.
  - PC와 모바일 스크린샷에서 프로필·큐레이션·토픽 화면이 정상이다. 모바일 `account-panel` 우측 잘림은 변경 전 로그인 화면에도 있다.
  - 양쪽 자동 배포 모두 성공했다.
- **실계정 필요:** Google·X 재로그인, 로그인 유지와 로그아웃, 회원 CRUD는 이번 변경 범위(proxy, 큐레이션 조회)와 인증 코드가 겹치지 않는다. 회귀 확인은 디렉터 로그인이 필요하다.


2026-12-16 모바일 잘림, 진한 버튼 가독성, 내 프로필 UI 개선:
- **원인 정정:** 앞선 기록의 "모바일 `account-panel` 우측 잘림"은 헤드리스 Chrome의 최소 창 폭 때문에 생긴 촬영 오류였다. 모바일 에뮬레이션(390·360px)으로 다시 재 보니 카드는 잘리지 않았다. 실제로 잘린 것은 상단 바였다. 폭 380px 이하에서 메뉴(☰) 버튼이 화면 밖으로 밀렸다(360px 기준 337~381px). 그래서 400px 이하에서 상단 바 여백과 언어 버튼 폭을 줄이고, 350px 이하에서는 브랜드 글자를 숨겼다. 로그인 카드의 버튼 최대 폭 제한(340px)도 풀었다.
- **진한 버튼 가독성:** `globals.css`의 `.app-bg .button.dark`가 글자색 `#0f1419`를 배경 `#2b2118` 위에 덮어썼다. 이 때문에 X 공유 버튼, 프로필 저장 버튼, 상태 확인 버튼의 글자가 거의 보이지 않았다. 글자색을 `#fffdf8`(대비 약 15:1)로 바꿨다. 버튼 배경과 디자인은 그대로다.
- **내 프로필:**
  - **잘못된 오류 제거:** 화면을 열 때마다 "저장하지 못했습니다"가 떴다. 원인은 운영에 없는 FastAPI(`NEXT_PUBLIC_API_URL` 미설정) 교차 확인이 실패한 것이었다. 이 확인은 메시지만 바꾸고 권한을 결정하지 않는다. API가 설정된 경우에만 실행하도록 바꿨다. 인증은 Supabase `getUser`와 RLS가 그대로 맡는다.
  - **화면 구성:** 중복된 "내 프로필" 링크를 없애고, 대신 저장된 계정명이 있으면 "공개 프로필 보기"를 넣었다. 프로필 이미지는 원형 아바타, 안내 문구, "이미지 선택" 버튼(기본 파일 입력은 숨김)으로 정리했다. 기본 정보 입력칸은 전체 폭으로 넓히고 포커스 표시를 넣었다. 계정명에는 @ 접두와 형식 안내를, 자기소개에는 글자 수를 표시한다. 저장 결과는 저장 버튼 옆에 나온다. 로그아웃과 탈퇴는 "계정" 구역으로 분리했다.
  - **로그인한 상태의 로그인 화면:** "내 프로필"과 "로그아웃" 버튼만 보여 준다.
  - **바꾸지 않은 것:** 저장 로직, DB 구조, 권한 정책.
- **검증:**
  - tsc와 lint 통과, 테스트 5개 통과.
  - 로컬 프로덕션 빌드로 확인했다. 프로필 화면은 Supabase 응답만 브라우저 안에서 가짜로 대신해 그렸다(실계정과 운영 데이터 미사용). 1366·390·360px에서 가로 넘침은 없었다.
  - 저장 버튼 클릭 시 "저장했습니다"를 확인했다. 큐레이션의 X 공유 버튼 글자색 대비도 확인했다.
  - 참고: 처음 빌드는 Turbopack 캐시 때문에 `globals.css` 변경이 반영되지 않았다. `.next`를 지우고 다시 빌드해 확인했다.

2026-12-16 검색엔진 소유권 인증 설정:
- **환경변수 등록:** Vercel Production에 `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`과 `NEXT_PUBLIC_NAVER_SITE_VERIFICATION`을 등록했다. 둘 다 공개 메타값이며, 등록값이 디렉터가 준 값과 정확히 같음을 확인했다.
- **출력 방식:** 기존 루트 레이아웃의 `metadata.verification`이 모든 페이지의 초기 HTML `<head>`에 `google-site-verification`과 `naver-site-verification` 메타태그로 출력한다. 값은 빌드 시점에 인라인되므로, 이 커밋의 자동 배포부터 반영된다.
- **Cloudflare:** 변수를 등록하지 않았다. 병행 주소는 계속 `X-Robots-Tag: noindex, nofollow`를 쓰고 소유권 대상이 아니다.
- **운영 검증 (`ecf5d76` 배포 후, 비로그인):**
  - 공식 루트 `/`는 307로 `/en`에 리디렉션된다. 목적지 `/en`과 `/ko`, `/ja`, `/ko/community`의 초기 HTML `<head>`에 Google·Naver 메타태그가 각 1개씩 있고, 값이 디렉터가 준 값과 정확히 같다.
  - 일반 브라우저, Googlebot, Google-Site-Verification, Naver Yeti UA 모두 같은 결과다. Google-Site-Verification과 Yeti UA는 307 응답 본문의 `<head>`에도 태그가 있다.
  - Google 문서는 태그 방식에서 비로그인 사용자가 리디렉션되는 페이지(`/en`)를 확인한다고 설명한다. Naver는 리디렉션 처리를 공식 문서로 확인하지 못했다. 등록 시 실패하면 `https://project-tt-sage.vercel.app/ko`처럼 리디렉션 없는 주소로 재시도한다.
- **유지 확인:**
  - canonical과 hreflang(ko, ja, en, x-default)은 그대로다.
  - `robots.txt`의 Sitemap 연결과 `/auth/` 차단은 그대로다. `sitemap.xml`은 54개 URL(공개 페이지 45개, 공개 큐레이션 3개×3언어)이다.
  - Cloudflare는 전 경로에서 `X-Robots-Tag: noindex, nofollow`를 유지하며, 인증 태그는 없다.

2026-12-16 큐레이션 데이터 전달 안정성 (`4538cbb`):
- **문제:** proxy가 검증한 공개 행을 요청 헤더로 넘길 때 크기 상한이 없었다. 메모는 최대 500자다. 이모지만 쓰면 인코딩 후 약 6KB가 되고, 인증 쿠키와 함께 플랫폼 헤더 한도에 다가갈 수 있었다.
- **수정:** 4KB를 넘는 행은 넘기지 않는다. 그 경우 페이지가 같은 공개 조건으로 직접 조회한다. 인코딩과 해독은 `lib/curation-row.ts`로 모으고 테스트 3개를 추가했다(유니코드·따옴표·줄바꿈 왕복, 초과 시 생략, 다른 id·손상값 거부).
- **운영 검증:**
  - 공개 큐레이션 3개를 3개 언어로 3회씩, 총 27회 렌더링했다. 모두 200이고, 메모와 핸들이 DB 값과 일치하며, `private, no-store`가 붙었다. 최대 응답은 2.7초였다.
  - Cloudflare는 3개 모두 공식 주소로 302한다.
  - 위조 헤더는 표시되지 않는다(같은 id는 DB 값 표시, 없는 id는 404). 대문자 id는 200, 형식이 틀린 id는 404, 잘못된 인코딩은 Vercel 플랫폼에서 400이다.
- **모바일 재확인:** 운영의 큐레이션, 로그인, 프로필 화면에서 360·390px 모두 가로 넘침이 없고 메뉴 버튼이 화면 안에 있다. X 공유 버튼 글자색은 `#fffdf8`이다.

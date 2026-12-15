# Cloudflare Workers 검증 배포

기존 Vercel을 공식 주소로 유지한다. 이 설정은 Cloudflare 검증용이며 배포 자체를 승인하거나 수행하지 않는다. Supabase의 스키마와 정책은 변경하지 않는다.

## Workers Builds 설정

- 저장소: `ssw6541/Project-TT`, 브랜치: `master`
- Root directory: `frontend`
- Build command: `npm run cf:build`
- Deploy command: `npm run cf:deploy`
- Worker name: `tanukitable`
- Node.js: 22 이상 (22.12 이상 필요)

Build는 OpenNext를 한 번 실행한다. Deploy는 생성된 `.open-next/worker.js`와 `.open-next/assets`를 사용한다. `keep_vars`는 대시보드에서 관리하는 기존 변수를 보존한다. `npm run cf:preview`는 기존 빌드 산출물을 로컬 Workers 런타임에서 실행하며 배포하지 않는다.

## 환경변수 및 인증

Workers Builds와 Worker runtime은 각각 환경변수를 설정한다. `NEXT_PUBLIC_` 값은 빌드 시 브라우저 코드에 포함되므로 변경 후 다시 빌드해야 한다. SSR 및 proxy에서 환경을 읽는 경로도 있으므로 다음 공개 설정은 양쪽에 일치시키는 것을 권장한다.

| 이름 | 값의 종류 |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | 공식 canonical 주소 `https://project-tt-sage.vercel.app` |
| `NEXT_PUBLIC_SUPABASE_URL` | 기존 Supabase 프로젝트 URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | 기존 프로젝트의 공개 가능한 publishable key |
| `NEXT_PUBLIC_AUTH_ORIGINS` | 승인된 Cloudflare 서비스 origin. 여러 origin은 쉼표로 구분하며 경로와 마지막 슬래시는 제외한다. 빌드 및 런타임에 동일하게 설정한다. |
| `NEXT_PUBLIC_API_URL` | 실제 외부 FastAPI의 HTTPS 주소. 준비되지 않으면 비워 두며 해당 기능은 사용할 수 없다. |

비밀 키, service role, OAuth secret, X 토큰을 `NEXT_PUBLIC_` 변수에 넣지 않는다. 운영 API의 localhost 기본값은 사용하지 않는다.

Supabase Authentication의 Redirect URLs에 실제 Cloudflare Worker origin에 `/auth/callback`을 붙인 주소를 추가한다. 확인된 Worker origin은 `https://tanukitable.ssw6541.workers.dev`(계정 subdomain `ssw6541`, workers.dev 활성)이므로 추가할 주소는 `https://tanukitable.ssw6541.workers.dev/auth/callback`이다. 기존 Site URL과 다른 Redirect URL은 그대로 둔다. 기존 Vercel의 `https://project-tt-sage.vercel.app/auth/callback`은 유지한다. X Developer callback은 Supabase의 기존 `https://hmhzohfybzwmgkghyjii.supabase.co/auth/v1/callback`을 유지한다. OAuth 시작 origin은 명시적으로 허용된 origin이어야 한다.

## 호환성 및 검증 범위

Cloudflare 빌드에서는 현재 OpenNext에서 응답이 멈추는 Cache Components와 Partial Prefetching을 끈다. 일반 Next.js/Vercel 빌드는 기존 설정을 유지한다. 검증 배포의 HTML 응답에 `X-Robots-Tag: noindex, nofollow`를 추가하고 canonical은 Vercel을 유지한다. 공개 여부가 바뀌는 큐레이션에는 `private, no-store`가 적용되며 추가 CDN 캐시 규칙을 구성하지 않는다.

로컬 workerd HTTP 확인은 배포 환경, 브라우저 OAuth 및 실제 계정 CRUD 검증을 대체하지 않는다. OpenNext의 Windows 지원은 제한적이며 프로덕션 Workers Builds는 Linux에서 실행해야 한다. Next.js proxy 호환성은 Cloudflare에서 실험적이므로 실제 Cloudflare 배포 후 비공개 전환·삭제·503 및 세션 흐름을 다시 검증한다. Free 플랜 한도와 실제 부하에서의 CPU/메모리 적합성은 별도 확인이 필요하다.

## 현재 상태 (2026-12-14)

- Workers Builds는 GitHub와 연결돼 `master` 푸시마다 빌드한다(`Workers Builds: tanukitable` 체크 성공: `49c5f76`, `d231ad9`, `9dc5ec1`). 빌드 설정 화면은 로컬 Wrangler 토큰 권한(Builds 범위 없음)으로 조회할 수 없다.
- 2026-12-14 별도 Builds API 토큰으로 트리거를 확인했다(branch `master`, root `frontend`, `npm run cf:build`/`npm run cf:deploy`, 빌드 캐시 사용). 빌드 변수 5개를 등록했다(`NODE_VERSION=22`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`(secret), `NEXT_PUBLIC_AUTH_ORIGINS`). 값은 runtime 변수와 같다. 아래 두 항목은 등록 전의 기록이다.
- (등록 전) **Workers Builds 빌드 변수가 비어 있었다.** `9dc5ec1` 자동 빌드의 클라이언트 번들에 `NEXT_PUBLIC_SUPABASE_*`가 인라인되지 않았다(`env.NEXT_PUBLIC_SUPABASE_URL` 참조만 남음). 브라우저 로그인과 CRUD가 동작하지 않는 상태였다.
- Runtime 변수 4개(`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_AUTH_ORIGINS`)를 Worker 설정에 Text 타입으로 등록했다. `NEXT_PUBLIC_API_URL`은 실제 FastAPI 주소가 없어 등록하지 않았다.
- 임시 조치: 같은 변수로 로컬 `cf:build` 후 버전 `c2ad7593`을 업로드하고 미리보기 URL에서 검증한 뒤 100% 배포했다. **빌드 변수를 대시보드(Settings → Build → Variables and secrets)에 등록하기 전에 `master`를 푸시하면 자동 빌드가 이 배포를 다시 덮어써 클라이언트가 깨진다.**
- 번들 크기는 gzip 2.4 MiB(Free 한도 3 MiB), 시작 시간은 220 ms다. 실제 요청의 CPU 시간은 P50 약 46 ms, P99 약 390 ms로 Free 플랜의 요청당 10 ms를 넘는다. 측정한 37건에서 오류는 없었지만 부하가 늘면 제한될 수 있다.

## Free 플랜 CPU 분석 (2026-12-15)

Workers Analytics의 `cpuTime`은 실제 CPU 시간이다. 외부 요청이 없는 페이지는 wall time과 거의 같고, 큐레이션 wall time은 대부분 Supabase 대기 시간이다. 모든 경로를 한 번 워밍업한 뒤 유형별로 15건씩 측정한 P50 값이다.

| 유형 | 변경 전 | 변경 후 |
| --- | --- | --- |
| 랜딩 `/ko` `/ja` `/en` | 67.0 ms | **6.6 ms** |
| 토픽 | 23.8 ms | 18.3 ms |
| 공개 큐레이션 (DB 확인 포함) | 33.7 ms | 37.6 ms |
| 없는 큐레이션 404 (proxy) | 2.9 ms | 2.9 ms |
| 로그인·프로필 | 22.9 ms | 16.2 ms |
| 공유 카드 PNG | 69.8 ms | 측정 누락 |
| OAuth callback | 29.5 ms | 측정 누락 |
| 정적 이미지 | Worker 미호출 (0) | 0 |

- 변경 전 첫 측정에서 나온 P50 197 ms는 콜드 스타트가 섞인 값이다. 변경 후 시작 시간은 220 ms에서 153 ms로 줄었다.
- 변경 내용: `open-next.config.ts`에 읽기 전용 `staticAssetsIncrementalCache`와 `enableCacheInterception`을 추가했다. 빌드 시 프리렌더된 랜딩, robots, 오류 페이지만 정적 자산에서 렌더링 없이 응답한다(`x-opennext-cache: HIT`).
- 큐레이션 상세는 동적 렌더링(`connection()`, no-store)이라 이 캐시에 들어가지 않는다.
- 남은 비용:
  - 토픽, 로그인, 프로필, 큐레이트는 하나의 동적 catch-all 경로 `[section]/[[...slug]]`의 SSR이다.
  - 큐레이션 상세는 SSR과 DB 확인이다.
  - 공유 카드는 `next/og`의 WASM 렌더링이다.
  - P99의 100~340 ms는 isolate 콜드 스타트다.
- 판단: Free의 요청당 10 ms 이하는 랜딩과 404만 해당한다. 나머지는 15~70 ms다. Cloudflare가 짧은 초과를 즉시 차단하지는 않으며 측정 중 오류는 0건이었다. 저트래픽 검증에는 쓸 수 있지만, 공식 서비스로 안정적으로 운영할 수 있다고 보장하지는 못한다.
- 추가 절감 방안(구조 변경이므로 미구현):
  - ① 세션과 무관한 토픽 화면을 정적 경로로 분리한다.
  - ② 공유 카드를 빌드 시 PNG로 생성한다.
  - ③ Workers Paid로 전환한다(금지 사항이므로 하지 않음).

## 토큰 역할

- 자동 배포는 Workers Builds 내부의 `tanukitable build token`(트리거에 연결된 별도 토큰)을 사용한다.
- 디렉터의 관리 토큰(`CLOUDFLARE_BUILDS_API_TOKEN`, 2027-01-13 만료)은 빌드 설정과 변수를 조회·수정할 때만 쓴다. 이 토큰을 폐기하거나 만료돼도 자동 배포에는 영향이 없다.
- 빌드 변수를 더 바꿀 계획이 없으면 Cloudflare 대시보드의 API Tokens에서 이 토큰을 폐기한다. 이어서 사용자 환경변수를 `[Environment]::SetEnvironmentVariable('CLOUDFLARE_BUILDS_API_TOKEN',$null,'User')`로 지운다.

### 2차 최적화 (2026-12-15, `866fed0`)

- **변경:** catch-all 페이지에 `generateStaticParams`를 추가했다. 고정 섹션 12개와 토픽 10개를 3개 언어로 프리렌더해 Cloudflare 66경로가 캐시 HIT로 응답한다. 공개 프로필 `/profile/{username}`은 요청 시 렌더링한다. 메타데이터의 브랜드 카드는 정적 파일 `public/share-card.png`를 가리키며 Worker를 호출하지 않는다. `/share-card` 경로는 기존 공유 링크를 위해 유지한다.
- **측정 (P50, 워밍업 후 15건, 1차 후 → 2차 후):**
  - 토픽 18.3 → **5.2 ms**
  - 로그인·프로필·큐레이트 16.2 → **5.8 ms**
  - 공유 카드 56.5 ms → Worker 미호출 (0)
  - 랜딩 6.6~10.7 ms
  - 404 3~4 ms
  - callback 12~19 ms
  - 공개 큐레이션 35~75 ms (SSR, DB 2회, 콜드 스타트 편차가 큼)
- **판단:** 공개 큐레이션 상세와 OAuth callback을 뺀 대부분의 요청이 Free 플랜의 10 ms 안에 든다. 큐레이션 상세를 더 줄이려면 렌더링 구조를 바꿔야 한다(미구현).
- **Vercel:** 같은 경로가 PRERENDER로 응답한다. 없는 섹션이 200과 noindex(PPR soft 404)로 응답하는 동작은 변경 전 배포에도 있었으며 회귀가 아니다.


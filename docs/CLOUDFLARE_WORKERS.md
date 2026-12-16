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

## 동적 페이지 CPU 분석과 최적화 설계 (2026-12-16)

### 실측 (운영 `6db43bbf`, 워밍업 후 각 20건, Workers Analytics)

| 페이지 | CPU P50 (P25–P90) | Worker wall P50 | 외부 요청/건 | 클라이언트 체감 |
| --- | --- | --- | --- | --- |
| 공개 큐레이션 | 31.7 ms (29–58) | 568 ms | 3 (proxy 가드 1, 본문·작성자 2) | 1,346 ms |
| 공개 프로필 | 35.0 ms (30–84) | 52 ms | 2 (캐시 조회, DB 없음) | 531 ms |
| OAuth callback | 8–10 ms (6–34) | 10–12 ms | 0 (실제 로그인 때 토큰 교환 1) | 약 490 ms |
| 메인 랜딩 (캐시 HIT) | 7.2 ms | 19 ms | 1 (정적 캐시) | 630 ms |
| 404 (proxy만 실행) | 4.0 ms | 178 ms | 1 (가시성 확인) | 842 ms |
| 토픽 (캐시 HIT) | 4.4 ms | 17 ms | 1 | 502 ms |

wall time과 체감 시간은 대부분 네트워크 대기다. 큐레이션은 Supabase 왕복 3회를 순차 실행해 568 ms, 클라이언트 측정에는 한국↔Cloudflare 왕복이 더해진다. CPU 시간은 이와 별개다.

### 원인

- AppFrame(전역 프레임)을 제거한 실험 버전(`614df154`, 배포하지 않음)도 큐레이션 P25 29 ms, 프로필 28~41 ms로 변화가 없었다. 레이아웃 렌더링은 주원인이 아니다.
- DB를 조회하지 않는 프로필도 큐레이션과 CPU가 비슷하다. 요청마다 실행되는 Next.js 동적 SSR 파이프라인(RSC와 HTML 렌더, OpenNext 런타임)이 페이지마다 약 25~30 ms의 고정 비용을 만든다. DB 조회, 메타데이터, JSON 처리는 몇 ms 수준이다.
- proxy 비용은 약 3~4 ms다(404 경로 기준). 새로 추가한 섹션 검증은 측정 차이가 없다.
- Supabase 조회: 큐레이션 1건에 proxy 가드 1회와 `getPublicCuration` 2회(본문, 작성자 닉네임)다. 메타데이터와 본문은 같은 fetch로 합쳐져 중복 외부 요청은 없다. 다만 Supabase 클라이언트는 두 번 생성된다.
- 프로필은 `/profile/{username}`마다 서버가 같은 셸을 다시 렌더링한다. 데이터는 브라우저에서 조회하므로 서버 렌더링 결과는 사용자명과 무관하다.

### 개선 방안 비교 (접근 제어: 모든 방안에서 proxy의 요청별 가시성 확인과 no-store를 유지)

| 방안 | CPU 예상 | 복잡도 | SEO | OG·SNS 카드 | 접근 제어 | Vercel/CF | Free 적합 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A. 조회 정리 (`cache()`, 본문과 작성자를 한 번에 조회) | -1~3 ms, wall -150~250 ms | 낮음 | 변화 없음 | 변화 없음 | 변화 없음 | 양쪽 | 미달 (약 30 ms) |
| B. 비공식 호스트의 큐레이션 상세를 공식 주소로 302 | 약 4 ms (proxy만 실행) | 낮음 | 변화 없음 (canonical이 이미 Vercel) | 변화 없음 (공유 URL이 이미 Vercel) | Vercel이 판정 (검증 완료) | 공식 호스트에서는 동작하지 않음 | 적합 |
| C. 정적 셸과 Worker HTMLRewriter로 메타·본문 주입 | 약 6~10 ms | 높음 (렌더링 경로 2개, 하이드레이션·XSS 관리) | 유지 가능 | 유지 가능 | proxy 가드 유지 | CF 전용 코드 | 적합 |
| D. 본문을 클라이언트 렌더링 (서버는 셸만) | 셸만으로는 약 5 ms | 중간 | 본문 색인 약화 | 크롤러용 메타데이터에 서버 렌더링이 필요해 실제 절감은 없음 | 유지 | 양쪽 | 실효 없음 |
| E. 공개 프로필 셸 공유 (proxy가 `/profile/{u}`를 프리렌더된 셸로 rewrite, 사용자명은 클라이언트가 URL에서 읽음) | 35 → 약 5 ms | 낮음~중간 | 변화 없음 (현재 프로필 메타 없음) | 변화 없음 | 공개 프로필만 해당, RLS 유지 | 양쪽 | 적합 |
| F. Workers Paid | 한도 30 s | - | - | - | - | - | 유료 (금지) |

### 권장

1. **A**: 위험이 없는 소규모 정리다. 체감 속도가 개선된다. 승인되면 바로 적용할 수 있다.
2. **E**: 프로필 CPU를 Free 한도 안으로 줄인다. 렌더링 방식이 바뀌므로 승인 후 진행한다.
3. **큐레이션 상세**: 공식 서비스가 Vercel인 동안은 **B**가 가장 단순하고 안전하다. 공식 주소가 같아지면 자동으로 동작하지 않는다. Cloudflare를 독립 공식 호스트로 전환하려면 **C**가 필요하다. 다만 복잡도와 보안 부담이 커서 전환을 결정할 때 다시 설계한다.
4. **OAuth callback**(8~10 ms)과 랜딩(7 ms)은 현재 한도 안팎이며 호출 빈도가 낮아 유지한다.

측정 중 일부 요청의 클라이언트 타임아웃은 Worker 기록상 요청이 도달하지 않았고(오류 0) 측정 환경의 네트워크 문제로 판단한다.

## 최적화 A·E·B 적용 결과 (2026-12-16, `ff33dbd`)

### 변경

- **A:** proxy의 가시성 확인이 공개 행 전체를 읽어 요청 헤더 `x-tt-curation`으로 페이지에 넘긴다. 이 헤더는 proxy가 항상 덮어쓰며 클라이언트 값은 삭제한다. 페이지는 `cache()`와 단순 fetch를 쓰고 supabase-js 클라이언트를 만들지 않는다. 헤더가 없으면 직접 조회해 검증한다. curations와 profiles 사이에 FK가 없어 한 번에 조회하려면 마이그레이션이 필요하므로, 작성자 닉네임 조회 1회는 남겼다.
- **E:** `/{locale}/profile/{username}`은 proxy가 사용자명 존재 여부를 확인한다. 없으면 HTTP 404, 확인 오류면 503이다. 존재하면 공통 프리렌더 셸(`/{locale}/profile/-`)로 rewrite한다. 프로필 데이터는 이전처럼 브라우저가 URL의 사용자명으로 조회한다. 셸 경로를 직접 요청하면 404다.
- **B:** Cloudflare 빌드(`TT_DEPLOY_TARGET=cloudflare`)에서만 동작한다. 자체 가시성 확인을 통과한 큐레이션 상세를 공식 주소의 같은 경로로 302 리디렉션한다. 응답은 `private, no-store`이고 쿼리를 유지한다. 대상은 설정된 공식 origin과 검증된 locale·UUID로만 만들어 외부 주소로 보낼 수 없다. `NEXT_PUBLIC_SITE_URL`이 이 호스트가 되면 동작하지 않는다. 영구 리디렉션(301/308)을 쓰지 않아 호스팅을 전환할 때 브라우저나 검색엔진 캐시가 남지 않는다. Cloudflare 자체 렌더링 코드는 유지한다.

### 운영 주의

**Vercel 장애 시:** Cloudflare의 공개 큐레이션 상세는 Vercel로 리디렉션되므로 독립적으로 제공되지 않는다. 비공개·삭제 콘텐츠의 404 차단은 Cloudflare에서 그대로 동작한다. 장애 동안 Cloudflare에서 직접 제공하려면 다음 중 하나를 적용해 재배포한다.

- `NEXT_PUBLIC_SITE_URL`을 Worker 주소로 바꾼다(빌드·runtime 변수). canonical도 바뀐다.
- `next.config.ts`의 `TT_DEPLOY_TARGET` 조건을 해제한다.

### 실측 (Warm 20회, Workers Analytics, CPU 단위 ms)

| 페이지 | 변경 전 CPU p50 / p95 / max | 변경 후 CPU p50 / p95 / max | Supabase/건 | Worker wall p50 | 오류 |
| --- | --- | --- | --- | --- | --- |
| 큐레이션 (CF, B: 302) | 31.7 / 89.9 / 351.7 | **3.2 / 7.7 / 15.6** | 3 → 1 | 568 → 171 ms | 0 |
| 큐레이션 렌더 경로 (A만, 실험 빌드 `55ce6e5f`) | 31.7 / 89.9 / 351.7 | 30.4 / 227 / 504 (콜드 포함) | 3 → **2** | 568 → **326 ms** | 0 |
| 공개 프로필 (E) | 35.0 / 93.6 / 117.1 | **6.5 / 10.3 / 17.7** | 0 → 1 (존재 확인) | 52 → 185 ms | 0 |
| 없는 프로필 (404) | 200 응답 (soft) | 3.3 / 5.6 / 6.6, HTTP 404 | 1 | 165 ms | 0 |
| 랜딩 | 7.2 / 18.1 | 6.0 / 9.6 | - | 24 ms | 0 |
| 토픽 | 4.4 / 10.1 | 3.6 / 8.3 | - | 14 ms | 0 |
| 404 | 4.0 / 10.0 | 4.4 / 5.0 | 1 | 177 ms | 0 |
| OAuth callback | 8.1 / 37.5 | 7.6 / 120 (미리보기 호스트라 400 경로) | 0 | 10 ms | 0 |

- **Vercel 큐레이션 전체 응답 시간**(클라이언트, Warm 20회): p50 2,140 ms → **1,459 ms**, p95 2,331 → 1,703 ms.
- **판단:** 큐레이션 렌더 경로의 CPU 고정비는 A로 거의 줄지 않는다(예상 -1~3 ms, 실측 -1.3 ms). 줄어든 것은 네트워크 대기다.
- **예상과 실측:** B(예상 약 4 ms, 실측 3.2)와 E(예상 약 5 ms, 실측 6.5)는 예상대로 Free의 10 ms 안에 들어왔다.
- **남은 비용:** OAuth callback의 p95 콜드 스타트와, Cloudflare가 공식 호스트가 될 때의 큐레이션 렌더 경로(약 30 ms)다.


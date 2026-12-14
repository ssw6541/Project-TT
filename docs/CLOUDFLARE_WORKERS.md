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

# X 연동 — 미구현
Supabase Auth의 X OAuth 설정과 콜백 URI, X 개발자 앱의 client ID/secret은 후속 인증 단계에서 설정한다. 비밀키는 서버 및 제공자 설정에만 둔다. 사용자 등록 URL과 X 공식 Embed, 원본 링크, 공개 리스트 및 공유 작성창을 검토한다. 자체 콘텐츠와 외부 링크를 분리하고 X 원문·이미지를 무단 복제하지 않는다. 외부 콘텐츠 번역은 정책과 권한 확인 후 결정한다. 유료 API 수집 및 자동 게시는 보류한다.


## 소셜 큐레이션 (2026-12-07 구현, 로컬)

회원이 X 게시물 주소를 붙여넣어 코멘트·토픽과 함께 저장하는 CRUD 기능이다. 화면은 `/[locale]/curate`, 컴포넌트는 `frontend/src/components/curation.tsx`.

- **저장 범위:** X 게시물 ID·URL·계정명과 회원의 코멘트·토픽·공개 여부만 저장한다. 게시물 본문은 저장하지 않는다. 표시는 공식 임베드(`platform.twitter.com/widgets.js`)와 원본 링크로 한다.
- **DB:** `supabase/migrations/20261207000000_curations.sql` — `curations` 테이블, 소유자 CRUD RLS, 공개 항목만 익명 읽기, 수정 가능 컬럼 제한. **원격 미적용**이며 적용 전 별도 승인이 필요하다. 적용 전에는 큐레이션 화면이 오류 메시지를 표시한다.
- **미리보기 API:** `GET /api/v1/x/posts/{id}` (FastAPI, 로그인 회원 전용). 서버의 `X_BEARER_TOKEN`으로 X API v2를 호출하고 결과를 저장하지 않는다. 실패(크레딧·권한·한도)하면 프런트는 미리보기 없이 임베드로 대체한다.
- **검증 결과:** 토큰은 포털에 표시된 URL 인코딩 형태 그대로 `Authorization: Bearer`에 넣어야 인식된다(디코딩하면 401). 2026-12-07 실호출은 HTTP 402 `credits depleted`로, **현재 X 앱에 API 크레딧이 없어 미리보기는 동작하지 않는다.** 크레딧 충전 전까지 임베드만 사용된다. 백엔드 테스트는 모의 응답으로 성공·404·402·미설정을 확인했다.
- **미검증:** 로그인 상태의 실제 추가·수정·삭제 UI, RLS의 두 사용자 검증, 공식 임베드의 실제 렌더링.
- 비밀값(Bearer Token, Client Secret)은 `backend/.env`(Git 제외)와 Supabase Provider 설정에만 둔다. 채팅에 노출된 키는 교체(재발급)를 권장한다.

## 2026-12-07 선택 기능 정리
큐레이션 저장·수정·삭제·목록은 X API 없이 동작한다(링크, 사용자 코멘트, 공식 Embed만 사용하며 게시물 본문은 저장하지 않는다). `GET /api/v1/x/posts/{id}` 미리보기는 선택 기능이다. 토큰 미설정(503)과 호출 거부(401/402/403/429 → 503)를 구분해 기록하고, 거부 후에는 서버가 15분간 X를 호출하지 않으며 브라우저도 10분간 자동 미리보기를 중단한다. Embed가 실패하거나 10초 안에 로드되지 않으면 안내 문구를 보여 주고 원본 링크와 저장된 코멘트는 그대로 유지한다. 삭제·비공개 게시물은 DB 제약(`https://x.com/<handle>/status/<id>`만 허용)과 공식 Embed 실패 처리로 다룬다. 노출된 기존 키·토큰은 디렉터가 X Developer Portal에서 교체해야 한다. 크레딧 구매나 유료 호출은 하지 않았다.

## 2026-12-07 API-FREE FIRST 공유 정책 (X Cards + Web Intent)
**원칙**: 기본 X 콘텐츠 공유는 유료 X API 없이 동작한다. X API(게시 작성·미디어 업로드·자동/예약 게시)는 구현하지 않는다. 기존 X API 미리보기는 선택 기능으로 유지한다.
- **X → TT**: 게시물 URL 등록, 공식 Embed, 코멘트, 큐레이션(변경 없음).
- **TT → X**: `https://x.com/intent/tweet?text&url&hashtags`(`frontend/src/lib/share.ts`, `components/x-share.tsx`). 쓰기 권한·Access Token이 필요 없어 Google 가입 회원도 공유할 수 있다. 링크를 여는 것일 뿐 게시 성공으로 취급하지 않으며, 게시 여부는 사용자가 X 작성 화면에서 결정한다. 어느 계정으로 게시되는지는 브라우저의 X 로그인 세션이 정한다.
- **공유 문구**: 본문 + 고유 URL + 선택 해시태그(`#TanukiTable`, 일본어 화면은 `#たぬき` 추가, 체크박스로 해제 가능). X 가중치(URL 23, CJK·이모지 2, 280)로 길이를 계산해 길면 공유용으로만 줄이며 원본은 바꾸지 않는다. AI 요약·번역은 사용하지 않는다.
- **고유 URL**: 공개 큐레이션 `/{locale}/curations/{uuid}`(행 UUID = 변경되지 않는 식별자), 미식 토픽 `/{locale}/topics/{slug}`. 자체 게시물·레시피·컬렉션은 상세 페이지가 없어 만들지 않았다. 공유 URL은 `NEXT_PUBLIC_SITE_URL`(기본 `https://project-tt-sage.vercel.app`, `src/lib/site.ts`)로만 만든다. `metadataBase`·canonical·Web Intent URL이 같은 값을 쓴다.
- **카드 메타데이터**: `generateMetadata`가 서버 데이터로 `og:*`, `twitter:card=summary_large_image`, title/description/image/image:alt, canonical을 만든다. `twitter:site`/`creator`는 공식 계정이 없어 넣지 않았다.
- **대표 이미지**: 큐레이션은 외부 X 이미지를 수집·저장하지 않으므로 TT 브랜드 카드 `/share-card`(1200×630 PNG, 사용자 데이터 없음)를 쓴다. 토픽은 저장소에 포함된 샘플 음식 사진(원본 그대로, HTTPS 절대 URL)을 쓴다. 향후 자체 게시물은 작성자 업로드 사진 중 대표 사진을 쓰며, 카드 전용 파생 이미지는 공개 콘텐츠의 이미지에만 제한 경로로 제공한다(비공개 버킷 전체 공개 금지, 만료되는 Signed URL을 카드 URL로 쓰지 않음, 서버가 임의 외부 URL을 가져오지 않음).
- **접근·개인정보**: 공개 여부는 서버가 쿠키 없는 anon 조회(RLS `is_public`)로 확인한다. 비공개·삭제·잘못된 ID는 메타데이터에 어떤 내용도 싣지 않고 `noindex` 일반 카드와 not-found 화면만 낸다(HTTP 상태는 기존 레이아웃의 Suspense 스트리밍 때문에 200이며 404로 바꾸려면 레이아웃 구조 변경이 필요하다). 서버 캐시는 60초 재검증(최대 5분)이라 비공개 전환 후 짧은 지연이 있다. 이미 X에 공유된 게시물과 X의 미리보기 캐시는 TT가 지울 수 없으며 UI에 그 사실을 안내한다.
- **크롤러**: `proxy.ts`는 로그인 강제 리디렉션이 없고, `robots.txt`는 `/auth/`만 제외한다.
- **공유 UI**: 저장 직후(공개일 때), 큐레이션 목록·상세, 토픽/큐레이션 페이지의 기존 공유 모달에서 같은 `XShareActions`를 쓴다. 비공개는 버튼을 비활성화하고 안내한다. 향후 "TT에 게시 후 X에 공유"는 저장 성공과 URL 확정 뒤 같은 컴포넌트의 링크를 표시하는 방식으로 연결한다(비동기 저장 뒤 팝업 차단을 피하기 위해 사용자가 직접 클릭).
- **필요한 설정**: `NEXT_PUBLIC_SITE_URL`(공개값, 새 키·토큰 불필요).

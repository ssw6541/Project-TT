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

# 알림 (2026-12-18)

웹앱 안에서만 보이는 알림이다. 브라우저 푸시, 이메일, SMS는 없다. Free 회원도 모두 쓸 수 있다.

## 1. 알림 유형과 발생 조건

| 유형 | 저장 위치 | 언제 생기나 | 누가 만드나 |
| --- | --- | --- | --- |
| 운영팀 공지 (`announcement`) | `public.notices` (공지 1건 = 행 1개) | 운영팀이 등록했을 때 | DB 소유자(SQL Editor, Supabase CLI) |
| 새 공식 콘텐츠 (`content`) | `public.notices` | 운영팀이 등록했을 때 | 같음 |
| 서비스 업데이트 (`update`) | `public.notices` | 운영팀이 등록했을 때 | 같음 |
| 계정 환영 (`welcome`) | `public.user_notifications` (회원별) | 회원 계정이 새로 만들어질 때(프로필 생성 트리거), 회원당 1번 | DB 트리거 |

- 댓글, 좋아요, 팔로우 알림은 **없다**. 해당 기능이 DB에 없으므로 만들지 않았다.
- 공지는 모든 회원에게 공통인 행 1개이며, 회원별로 복제하지 않는다. 회원별로 저장되는 것은 읽음 기록(`public.notice_reads`)뿐이다.
- 환영 알림은 이 기능을 배포한 뒤 새로 가입한 회원에게만 생긴다. 기존 회원에게는 소급해서 만들지 않았다.
- 등록된 공지: `update-2026-12-18-notifications` (서비스 업데이트, "알림 기능을 시작했습니다", 링크 `/explore`) 1건.

## 2. 데이터베이스 (마이그레이션 `supabase/migrations/20261218000000_notifications.sql`)

- 테이블 3개: `notices`, `notice_reads`(기본키 회원+공지 → 중복 읽음 불가), `user_notifications`(유일 제약 회원+`dedupe_key` → 중복 알림 불가).
- `notices.dedupe_key`는 유일하다. 같은 키로 다시 등록하면 무시된다(`on conflict do nothing`).
- 링크는 사이트 안 경로만 허용한다(`/`로 시작, `//`·`https://` 불가). 앱이 `/ko`, `/ja`, `/en`을 앞에 붙인다.
- RPC(호출자 권한으로 실행, RLS 그대로 적용): `my_notifications`(최신순, 커서 방식 페이지네이션, 최대 50건), `unread_notification_count`, `mark_notification_read`, `mark_all_notifications_read`.
- 권한: 비로그인 사용자는 어떤 테이블·함수에도 접근할 수 없다. 회원은 공개된 공지와 **자기** 읽음 기록·알림만 읽는다. 회원은 공지와 알림을 만들거나 고치거나 지울 수 없다. 탈퇴(삭제)된 계정의 남은 JWT로는 읽음 기록을 쓸 수 없다(`private.is_active_member`). 계정이 삭제되면 그 회원의 읽음 기록과 알림도 함께 삭제된다.
- 원격 적용: 2026-12-18, `db push`로 이 마이그레이션 1건만 적용(적용 전 public 스키마 백업 덤프, `--dry-run`으로 대상 1건 확인, 적용 후 `migration list`로 local/remote 일치 확인).
- 되돌리기: 마이그레이션 파일 머리말의 `Rollback` 순서대로 함수·트리거·테이블을 삭제한다.

## 3. 운영팀 공지 등록 방법

관리자 화면은 만들지 않았다. Supabase 대시보드의 SQL Editor(또는 `supabase db query --remote`)에서 아래 SQL을 실행한다. `dedupe_key`는 영문 소문자·숫자·하이픈 3~80자이며, 같은 키로 다시 실행해도 공지가 두 번 생기지 않는다.

```sql
insert into public.notices (dedupe_key, kind, title_ko, title_ja, title_en, body_ko, body_ja, body_en, link_path)
values ('update-YYYY-MM-DD-주제', 'update',   -- kind: announcement | content | update
  '제목(80자 이내)', 'タイトル', 'Title',
  '본문(400자 이내)', '本文', 'Body',
  '/explore')                                  -- 사이트 안 경로, 없으면 null
on conflict (dedupe_key) do nothing;
```

- 예약 공지: `published_at`에 미래 시각을 넣으면 그 시각부터 보인다.
- 공지 수정·삭제도 SQL Editor에서 한다. 삭제하면 그 공지의 읽음 기록도 함께 삭제된다.

## 4. 화면

- 상단 바의 종 아이콘과 "더 보기"·모바일 메뉴의 "알림" 항목에 읽지 않은 수 배지(99+까지)가 붙는다.
- `/{언어}/notifications`: 최신순 목록, 읽지 않은 알림은 옅은 배경·점·굵은 제목으로 구분, 개별 "읽음으로 표시", "모두 읽음", 상대 시간(마우스를 올리면 전체 일시), 관련 페이지 이동(이동하면 읽음 처리), 20건씩 "이전 알림 더 보기".
- 비로그인: 로그인 안내와 로그인 버튼(Supabase 요청 0건). 불러오기 실패: 오류 문구와 "다시 시도". 알림 없음: "새 알림이 없습니다" 안내와 미식 탐색 링크.

## 5. 요청량과 비용

- 주기적 폴링은 없다. 읽지 않은 수는 페이지를 처음 열 때(앱 셸이 마운트될 때)와 로그인 직후에 1번 조회한다. 사이트 안에서 이동할 때는 다시 조회하지 않는다.
- 로그인한 회원: 페이지 로드당 RPC 1건(읽지 않은 수), 알림 화면은 1건 더(목록). 읽음 처리는 1건이며 배지는 추가 조회 없이 화면에서 갱신한다. 비로그인: 0건.
- 외부 유료 API 없음. Supabase 무료 플랜 안에서 동작한다.

## 6. 검증 (2026-12-18)

- 격리 PGlite: `supabase/tests/notifications.cjs` 32항목 통과(기존 `active-member.cjs`, `privacy.cjs`도 통과).
- 운영 Supabase, 임시 테스트 계정 4개(검증 후 삭제): 23항목 통과. 읽지 않은 수, 목록, 3개 언어 공지, 개별 읽음, 중복 읽음 방지, 다른 계정 격리(읽음 기록·개인 알림 열람·수정 차단), 다른 계정 명의 쓰기 403, 회원의 공지·알림 생성 403, 모두 읽음, 새 세션 후 상태 유지, 비로그인 401. 같은 공지 SQL을 다시 실행해도 1건 유지.
- 운영 화면(Vercel·Cloudflare Workers, ko/ja/en, PC 1366px·모바일 390px): 배지, 읽음/안 읽음 구분, 개별 읽음 후 배지 감소, 새로고침 후 유지, 모두 읽음, 알림 링크 이동, 비로그인·오류·빈 상태. 스크린샷 `docs/screenshots/notifications/`.
- 미검증: 실제 Google·X 계정으로 로그인한 상태의 알림 화면(테스트 계정은 이메일·비밀번호 방식으로 만들었다), 실제 신규 Google·X 가입 시 환영 알림 생성(트리거는 테스트 계정 생성으로 확인).

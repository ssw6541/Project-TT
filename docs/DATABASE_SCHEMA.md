# 데이터 모델
profiles(id → auth.users, nickname, avatar_url, bio, preferred_language, auto_translate, created_at, updated_at)는 대상 DB에 적용되었다. 인증 정보는 auth.users에 분리한다. 공개 읽기, 본인 추가·수정 RLS 정책, 가입 시 프로필 생성 트리거가 있다. SQL 역할 전환 테스트에서 본인 수정과 타인 수정 차단을 확인했다. 공개 열람을 원하지 않는 필드는 이 테이블에 넣지 않는다.

후속 제안: topics, content_topics(다대다), topic_follows(사용자·토픽), external_links(소유 콘텐츠와 X URL을 별도 관리). X 연결은 Supabase Auth identity를 우선 검토하고 외부 사용자 ID와 공개 프로필 참조를 별도 저장한다. OAuth 토큰이 필요하면 서버 전용 암호화 저장 및 접근 정책을 별도 설계한다. 공개 avatars 버킷과 소유자 쓰기 정책은 적용되었으나 실제 Storage API 검증은 남았다.

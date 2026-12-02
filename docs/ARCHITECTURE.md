# 아키텍처
Next.js App Router와 FastAPI 모듈형 모놀리스는 독립 배포한다. 현재 라우터는 health/version만 제공한다. Supabase Auth/PostgreSQL/Storage를 사용할 예정이며 공개 클라이언트 구성만 준비했다. RLS를 우회하는 관리자 자격 증명을 일반 요청에 사용하지 않는다. 인증 의존성은 JWKS 서명·만료·발급자·대상 검증 함수로 준비했으나 아직 보호된 엔드포인트에는 연결되지 않았다. 배포 전 서명키 방식과 인증 플로우를 검증해야 한다.

언어 리소스는 frontend/src/i18n/messages.ts, 경로는 /ko, /ja, /en. 추가 언어는 리소스 추가 후 UI를 점검한다. 루트는 현재 /en으로 이동한다.

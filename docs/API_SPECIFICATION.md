# API
- GET /api/v1/health: 200 `{"status":"ok"}`, 프로세스 확인.
- GET /api/v1/health/ready: Supabase URL/공개 키가 없으면 503 `not_configured`; Auth health 요청 실패 시 503 `unreachable`; 성공 시 200 `reachable`. Auth 연결만 확인하며 DB 및 Storage 상태는 확인하지 않는다.
- GET /api/v1/version: 버전 반환.
- `/docs`, `/openapi.json`: Swagger 및 스키마.

CORS는 `CORS_ORIGINS`에 쉼표로 지정한 origin만 허용한다. 예기치 않은 오류는 서버에 기록하고 일반 메시지를 반환한다.

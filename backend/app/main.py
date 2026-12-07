import logging
import re
import time
from functools import lru_cache
from datetime import datetime, timezone
from uuid import UUID

import httpx
import jwt
from fastapi import APIRouter, FastAPI, HTTPException, Request, Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import BaseModel

logging.basicConfig(level=logging.INFO)
log = logging.getLogger(__name__)


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file='.env', extra='ignore')
    supabase_url: str = ''
    supabase_publishable_key: str = ''
    cors_origins: str = 'http://localhost:3000'
    jwt_audience: str = 'authenticated'
    supabase_service_role_key: str = ''
    tt_dev_project_ref: str = ''
    account_deletion_allowed_project_ref: str = ''
    account_deletion_enabled: bool = False
    x_bearer_token: str = ''


@lru_cache
def settings() -> Settings:
    return Settings()


def verify_jwt(token: str) -> dict:
    """Verify Supabase asymmetric signing keys; never trust token-selected algorithms."""
    url = settings().supabase_url.rstrip('/')
    if not url:
        raise HTTPException(503, 'Authentication is not configured')
    try:
        key = jwt.PyJWKClient(f'{url}/auth/v1/.well-known/jwks.json').get_signing_key_from_jwt(token)
        return jwt.decode(token, key.key, algorithms=['RS256', 'ES256'], audience=settings().jwt_audience,
                          issuer=f'{url}/auth/v1', options={'require': ['exp', 'iss', 'aud', 'sub']})
    except jwt.PyJWTError as exc:
        raise HTTPException(401, 'Invalid token') from exc


app = FastAPI(title='Tanuki Table API', version='0.1.0')
app.add_middleware(CORSMiddleware, allow_origins=[x.strip() for x in settings().cors_origins.split(',') if x.strip()],
                   allow_methods=['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'], allow_headers=['Authorization', 'Content-Type'])
router = APIRouter(prefix='/api/v1')


@app.exception_handler(Exception)
async def unexpected_error(request: Request, exc: Exception):
    log.exception('Unhandled request error')
    return JSONResponse(status_code=500, content={'detail': 'Internal server error'})


@router.get('/health')
async def health():
    return {'status': 'ok'}


@router.get('/health/ready')
async def readiness():
    config = settings()
    if not config.supabase_url or not config.supabase_publishable_key:
        return JSONResponse(status_code=503, content={'status': 'not_ready', 'supabase': 'not_configured'})
    try:
        async with httpx.AsyncClient(timeout=5, follow_redirects=False) as client:
            response = await client.get(f'{config.supabase_url.rstrip("/")}/auth/v1/health',
                                        headers={'apikey': config.supabase_publishable_key})
            response.raise_for_status()
    except (httpx.HTTPError, ValueError):
        return JSONResponse(status_code=503, content={'status': 'not_ready', 'supabase': 'unreachable'})
    return {'status': 'ready', 'supabase': 'reachable'}


bearer = HTTPBearer(auto_error=False)


@router.get('/account/me')
async def account_me(credentials: HTTPAuthorizationCredentials | None = Depends(bearer)):
    if not credentials or credentials.scheme.lower() != 'bearer':
        raise HTTPException(401, 'Authentication required', headers={'WWW-Authenticate': 'Bearer'})
    claims = verify_jwt(credentials.credentials)
    await verify_active_auth_user(credentials.credentials, claims['sub'])
    return JSONResponse(content={'user_id': claims['sub']}, headers={'Cache-Control': 'private, no-store'})


async def verify_active_auth_user(token: str, user_id: str) -> None:
    config = settings()
    if not config.supabase_url or not config.supabase_publishable_key:
        raise HTTPException(503, 'Authentication is not configured')
    try:
        async with httpx.AsyncClient(timeout=5, follow_redirects=False) as client:
            response = await client.get(f'{config.supabase_url.rstrip("/")}/auth/v1/user',
                                        headers={'apikey': config.supabase_publishable_key, 'Authorization': f'Bearer {token}'})
        if response.status_code in (401, 403, 404):
            raise HTTPException(401, 'Session is no longer valid')
        response.raise_for_status()
        if response.json().get('id') != user_id:
            raise HTTPException(401, 'Session is no longer valid')
    except HTTPException:
        raise
    except (httpx.HTTPError, ValueError, AttributeError):
        raise HTTPException(503, 'Authentication service unavailable') from None



class DeleteConfirmation(BaseModel):
    confirm: str


@router.post('/account/delete')
async def delete_account(body: DeleteConfirmation, credentials: HTTPAuthorizationCredentials | None = Depends(bearer)):
    config = settings()
    ref = config.account_deletion_allowed_project_ref
    # Fail closed unless an operator explicitly enables a single matching project.
    if (not config.account_deletion_enabled or not ref
            or not ref.isascii() or not ref.isalnum() or len(ref) != 20
            or config.supabase_url.rstrip('/') != f'https://{ref}.supabase.co'
            or not config.supabase_service_role_key or not config.supabase_publishable_key):
        raise HTTPException(503, 'Account deletion is not configured')
    if body.confirm != 'DELETE':
        raise HTTPException(400, 'Explicit confirmation is required')
    if not credentials or credentials.scheme.lower() != 'bearer':
        raise HTTPException(401, 'Authentication required')
    claims = verify_jwt(credentials.credentials)
    try:
        user_id = str(UUID(claims['sub']))
    except (KeyError, ValueError, TypeError):
        raise HTTPException(401, 'Invalid user') from None
    # Refreshing a token is not reauthentication. Require an actual recent auth event.
    now = datetime.now(timezone.utc).timestamp()
    methods = claims.get('amr') or []
    auth_times = [item.get('timestamp') for item in methods if isinstance(item, dict) and isinstance(item.get('timestamp'), (int, float))]
    if not auth_times or not 0 <= now - max(auth_times) <= 900:
        raise HTTPException(401, 'Recent sign-in is required')
    user_headers = {'apikey': config.supabase_publishable_key, 'Authorization': f'Bearer {credentials.credentials}'}
    admin_headers = {'apikey': config.supabase_service_role_key, 'Authorization': f'Bearer {config.supabase_service_role_key}'}
    try:
        async with httpx.AsyncClient(timeout=10, follow_redirects=False) as client:
            auth = await client.get(f'{config.supabase_url}/auth/v1/user', headers=user_headers)
            if auth.status_code != 200 or auth.json().get('id') != user_id:
                raise HTTPException(401, 'Session is no longer valid')
            # The application creates flat files in avatars/<UUID>/. Reject folders and unknown shapes.
            for _ in range(100):
                listed = await client.post(f'{config.supabase_url}/storage/v1/object/list/avatars', headers=user_headers,
                                           json={'prefix': user_id, 'limit': 100, 'offset': 0})
                listed.raise_for_status()
                objects = listed.json()
                if not isinstance(objects, list):
                    raise ValueError('Invalid storage listing')
                if not objects:
                    break
                if any(not isinstance(item, dict) or not item.get('id') or not isinstance(item.get('name'), str)
                       or '/' in item['name'] or item['name'] in ('.', '..') for item in objects):
                    raise ValueError('Unexpected storage path')
                removed = await client.request('DELETE', f'{config.supabase_url}/storage/v1/object/avatars', headers=user_headers,
                                               json={'prefixes': [f"{user_id}/{item['name']}" for item in objects]})
                removed.raise_for_status()
            else:
                raise ValueError('Storage cleanup limit reached')
            deleted = await client.delete(f'{config.supabase_url}/auth/v1/admin/users/{user_id}', headers=admin_headers)
            deleted.raise_for_status()
    except HTTPException:
        raise
    except (httpx.HTTPError, ValueError, KeyError):
        # Storage removal is idempotent; retries can finish cleanup before deleting the account.
        raise HTTPException(503, 'Account deletion failed; retry or contact support') from None
    return JSONResponse(content={'status': 'deleted'}, headers={'Cache-Control': 'private, no-store'})


# After a credit/permission/rate-limit refusal, stop calling the paid API for a while instead of retrying on every keystroke.
X_COOLDOWN_SECONDS = 900
x_unavailable_until = 0.0
X_POST_ID = re.compile(r'^[0-9]{1,25}$')


@router.get('/x/posts/{post_id}')
async def x_post_preview(post_id: str, credentials: HTTPAuthorizationCredentials | None = Depends(bearer)):
    """Look up one X post for a curation preview. Members only, so anonymous callers cannot spend the X quota.
    The result is returned, not stored; the app persists only the post reference and the member's own note."""
    if not credentials or credentials.scheme.lower() != 'bearer':
        raise HTTPException(401, 'Authentication required', headers={'WWW-Authenticate': 'Bearer'})
    claims = verify_jwt(credentials.credentials)
    await verify_active_auth_user(credentials.credentials, claims['sub'])
    if not X_POST_ID.fullmatch(post_id):
        raise HTTPException(400, 'Invalid post id')
    global x_unavailable_until
    token = settings().x_bearer_token
    if not token:
        raise HTTPException(503, 'X API is not configured')
    if time.monotonic() < x_unavailable_until:
        raise HTTPException(503, 'X API is paused after a previous refusal')
    try:
        async with httpx.AsyncClient(timeout=8, follow_redirects=False) as client:
            response = await client.get(f'https://api.x.com/2/tweets/{post_id}',
                                        params={'tweet.fields': 'created_at,lang', 'expansions': 'author_id', 'user.fields': 'name,username'},
                                        headers={'Authorization': f'Bearer {token}'})
    except httpx.HTTPError:
        raise HTTPException(503, 'X API unavailable') from None
    if response.status_code == 404:
        raise HTTPException(404, 'Post not found')
    if response.status_code in (401, 402, 403, 429):
        # Credit, permission or rate-limit problems are not the member's fault; the embed still works.
        x_unavailable_until = time.monotonic() + X_COOLDOWN_SECONDS
        raise HTTPException(503, 'X API is not available for this request')
    if not response.is_success:
        raise HTTPException(502, 'X API error')
    body = response.json()
    data = body.get('data')
    if not isinstance(data, dict):
        # X returns 200 with an `errors` array for deleted, protected or suspended posts.
        raise HTTPException(404, 'Post not found')
    users = (body.get('includes') or {}).get('users') or [{}]
    return JSONResponse(content={'id': data.get('id'), 'text': data.get('text'), 'lang': data.get('lang'), 'created_at': data.get('created_at'),
                                 'author_name': users[0].get('name'), 'author_username': users[0].get('username')},
                        headers={'Cache-Control': 'private, no-store'})


@router.get('/version')
async def version():
    return {'version': app.version}


app.include_router(router)

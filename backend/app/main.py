import logging
from functools import lru_cache

import httpx
import jwt
from fastapi import APIRouter, FastAPI, HTTPException, Request, Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic_settings import BaseSettings, SettingsConfigDict

logging.basicConfig(level=logging.INFO)
log = logging.getLogger(__name__)


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file='.env', extra='ignore')
    supabase_url: str = ''
    supabase_publishable_key: str = ''
    cors_origins: str = 'http://localhost:3000'
    jwt_audience: str = 'authenticated'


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
    return JSONResponse(content={'user_id': claims['sub']}, headers={'Cache-Control': 'private, no-store'})


@router.get('/version')
async def version():
    return {'version': app.version}


app.include_router(router)

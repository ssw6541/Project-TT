from fastapi.testclient import TestClient
from app.main import app, settings
from app.main import verify_jwt
from fastapi import HTTPException
from cryptography.hazmat.primitives.asymmetric import rsa
from datetime import datetime, timedelta, timezone
import jwt
import pytest

client = TestClient(app, raise_server_exceptions=False)


def test_health_and_readiness_without_credentials(monkeypatch):
    monkeypatch.setenv('SUPABASE_URL', '')
    monkeypatch.setenv('SUPABASE_PUBLISHABLE_KEY', '')
    settings.cache_clear()
    assert client.get('/api/v1/health').json() == {'status': 'ok'}
    response = client.get('/api/v1/health/ready')
    assert response.status_code == 503
    assert response.json()['supabase'] == 'not_configured'
    assert client.get('/api/v1/version').json()['version'] == '0.1.0'


def test_cors():
    for origin, allowed in [('http://localhost:3000', True), ('https://evil.example', False)]:
        response = client.options('/api/v1/health', headers={'Origin': origin, 'Access-Control-Request-Method': 'GET'})
        assert (response.headers.get('access-control-allow-origin') == origin) == allowed


def test_jwt_verifies_claims_and_signature(monkeypatch):
    monkeypatch.setenv('SUPABASE_URL', 'https://example.supabase.co')
    settings.cache_clear()
    key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    class FakeJWKS:
        def __init__(self, url): pass
        def get_signing_key_from_jwt(self, token):
            class SigningKey: pass
            result = SigningKey()
            result.key = key.public_key()
            return result
    monkeypatch.setattr(jwt, 'PyJWKClient', FakeJWKS)
    claims = {'sub': 'user', 'aud': 'authenticated', 'iss': 'https://example.supabase.co/auth/v1',
              'exp': datetime.now(timezone.utc) + timedelta(minutes=5)}
    def token(values): return jwt.encode(values, key, algorithm='RS256')
    assert verify_jwt(token(claims))['sub'] == 'user'
    for change in [{'aud': 'wrong'}, {'iss': 'wrong'}, {'exp': datetime.now(timezone.utc) - timedelta(seconds=1)}]:
        with pytest.raises(HTTPException) as error:
            verify_jwt(token({**claims, **change}))
        assert error.value.status_code == 401
    other = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    with pytest.raises(HTTPException):
        verify_jwt(jwt.encode(claims, other, algorithm='RS256'))
    settings.cache_clear()


def test_account_endpoint_uses_only_verified_token(monkeypatch):
    def verify(token):
        if token != 'valid':
            raise HTTPException(401, 'Invalid token')
        return {'sub': 'verified-user'}
    monkeypatch.setattr('app.main.verify_jwt', verify)
    assert client.get('/api/v1/account/me').status_code == 401
    assert client.get('/api/v1/account/me', headers={'Authorization': 'Bearer invalid'}).status_code == 401
    response = client.get('/api/v1/account/me?user_id=attacker', headers={'Authorization': 'Bearer valid'})
    assert response.status_code == 200
    assert response.json() == {'user_id': 'verified-user'}
    assert response.headers['cache-control'] == 'private, no-store'

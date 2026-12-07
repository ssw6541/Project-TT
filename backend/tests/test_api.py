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
    async def active(token, user_id):
        assert token == 'valid' and user_id == 'verified-user'
    monkeypatch.setattr('app.main.verify_active_auth_user', active)
    assert client.get('/api/v1/account/me').status_code == 401
    assert client.get('/api/v1/account/me', headers={'Authorization': 'Bearer invalid'}).status_code == 401
    response = client.get('/api/v1/account/me?user_id=attacker', headers={'Authorization': 'Bearer valid'})
    assert response.status_code == 200
    assert response.json() == {'user_id': 'verified-user'}
    assert response.headers['cache-control'] == 'private, no-store'


def test_deletion_guard(monkeypatch):
    from types import SimpleNamespace
    import app.main as main
    cfg = SimpleNamespace(account_deletion_enabled=True, account_deletion_allowed_project_ref='hmhzohfybzwmgkghyjii', supabase_url='https://hmhzohfybzwmgkghyjii.supabase.co', supabase_service_role_key='test', supabase_publishable_key='test')
    monkeypatch.setattr(main, 'settings', lambda: cfg)
    cfg.account_deletion_enabled = False
    assert client.post('/api/v1/account/delete', json={'confirm': 'DELETE'}).status_code == 503
    cfg.account_deletion_enabled = True
    cfg.account_deletion_allowed_project_ref = 'abcdefghijklmnopqrst'
    assert client.post('/api/v1/account/delete', json={'confirm': 'DELETE'}).status_code == 503
    cfg.supabase_url = 'https://abcdefghijklmnopqrst.supabase.co'
    assert client.post('/api/v1/account/delete', json={'confirm': 'no'}).status_code == 400
    assert client.post('/api/v1/account/delete', json={'confirm': 'DELETE'}).status_code == 401


def test_deletion_stops_after_storage_failure(monkeypatch):
    from types import SimpleNamespace
    from datetime import datetime, timezone
    import httpx
    import app.main as main
    uid = '11111111-1111-4111-8111-111111111111'
    cfg = SimpleNamespace(account_deletion_enabled=True, account_deletion_allowed_project_ref='abcdefghijklmnopqrst', supabase_url='https://abcdefghijklmnopqrst.supabase.co', supabase_service_role_key='test', supabase_publishable_key='test')
    monkeypatch.setattr(main, 'settings', lambda: cfg)
    monkeypatch.setattr(main, 'verify_jwt', lambda token: {'sub': uid, 'amr': [{'timestamp': datetime.now(timezone.utc).timestamp()}]})
    calls = []
    def handler(request):
        calls.append((request.method, request.url.path))
        if request.url.path.endswith('/auth/v1/user'):
            return httpx.Response(200, json={'id': uid})
        if '/object/list/' in request.url.path:
            return httpx.Response(200, json=[{'id':'object', 'name':'avatar.png'}])
        if request.method == 'DELETE' and '/object/' in request.url.path:
            return httpx.Response(500)
        return httpx.Response(200)
    real_client = httpx.AsyncClient
    monkeypatch.setattr(main.httpx, 'AsyncClient', lambda **kwargs: real_client(transport=httpx.MockTransport(handler), **kwargs))
    response = client.post('/api/v1/account/delete?user_id=22222222-2222-4222-8222-222222222222', json={'confirm': 'DELETE'}, headers={'Authorization': 'Bearer valid'})
    assert response.status_code == 503
    assert not any('/admin/users/' in path for _, path in calls)


def test_deletion_uses_token_identity_after_empty_storage(monkeypatch):
    from types import SimpleNamespace
    from datetime import datetime, timezone
    import httpx
    import app.main as main
    uid = '11111111-1111-4111-8111-111111111111'
    cfg = SimpleNamespace(account_deletion_enabled=True, account_deletion_allowed_project_ref='abcdefghijklmnopqrst', supabase_url='https://abcdefghijklmnopqrst.supabase.co', supabase_service_role_key='test', supabase_publishable_key='test')
    monkeypatch.setattr(main, 'settings', lambda: cfg)
    monkeypatch.setattr(main, 'verify_jwt', lambda token: {'sub': uid, 'amr': [{'timestamp': datetime.now(timezone.utc).timestamp()}]})
    calls = []
    def handler(request):
        calls.append((request.method, request.url.path))
        if request.url.path.endswith('/auth/v1/user'):
            return httpx.Response(200, json={'id': uid})
        if '/object/list/' in request.url.path:
            return httpx.Response(200, json=[])
        return httpx.Response(200, json={})
    real_client = httpx.AsyncClient
    monkeypatch.setattr(main.httpx, 'AsyncClient', lambda **kwargs: real_client(transport=httpx.MockTransport(handler), **kwargs))
    response = client.post('/api/v1/account/delete?user_id=22222222-2222-4222-8222-222222222222', json={'confirm': 'DELETE'}, headers={'Authorization': 'Bearer valid'})
    assert response.status_code == 200
    assert ('DELETE', '/auth/v1/admin/users/' + uid) in calls
    assert response.headers['cache-control'] == 'private, no-store'


def test_account_endpoint_rejects_deleted_auth_user(monkeypatch):
    from types import SimpleNamespace
    import httpx
    import app.main as main
    monkeypatch.setattr(main, 'verify_jwt', lambda token: {'sub': 'verified-user'})
    monkeypatch.setattr(main, 'settings', lambda: SimpleNamespace(supabase_url='https://example.supabase.co', supabase_publishable_key='test'))
    real_client = httpx.AsyncClient
    monkeypatch.setattr(main.httpx, 'AsyncClient', lambda **kwargs: real_client(transport=httpx.MockTransport(lambda request: httpx.Response(403)), **kwargs))
    assert client.get('/api/v1/account/me', headers={'Authorization': 'Bearer previously-valid'}).status_code == 401


def test_x_post_preview_requires_member_and_valid_id():
    assert client.get('/api/v1/x/posts/20').status_code == 401
    assert client.get('/api/v1/x/posts/20', headers={'Authorization': 'Bearer bad'}).status_code in (401, 503)


def test_x_post_preview_success_and_failures(monkeypatch):
    import app.main as m
    monkeypatch.setenv('X_BEARER_TOKEN', 'abc%2Bdef')
    settings.cache_clear()
    monkeypatch.setattr(m, 'verify_jwt', lambda token: {'sub': 'u'})
    async def ok(token, uid): return None
    monkeypatch.setattr(m, 'verify_active_auth_user', ok)
    seen = {}
    class Resp:
        def __init__(self, status, body): self.status_code, self._b = status, body; self.is_success = status < 400
        def json(self): return self._b
    state = {'resp': Resp(200, {'data': {'id': '20', 'text': 'hi', 'lang': 'en', 'created_at': 't'}, 'includes': {'users': [{'name': 'N', 'username': 'jack'}]}})}
    class FakeClient:
        def __init__(self, **k): pass
        async def __aenter__(self): return self
        async def __aexit__(self, *a): return False
        async def get(self, url, params=None, headers=None):
            seen['url'], seen['auth'] = url, headers['Authorization']
            return state['resp']
    monkeypatch.setattr(m.httpx, 'AsyncClient', FakeClient)
    monkeypatch.setattr(m, 'x_unavailable_until', 0.0)
    auth = {'Authorization': 'Bearer t'}
    r = client.get('/api/v1/x/posts/20', headers=auth)
    assert r.status_code == 200 and r.json()['author_username'] == 'jack' and r.headers['cache-control'] == 'private, no-store'
    assert seen['url'] == 'https://api.x.com/2/tweets/20' and seen['auth'] == 'Bearer abc%2Bdef'
    assert client.get('/api/v1/x/posts/abc', headers=auth).status_code in (400, 404)
    assert client.get('/api/v1/x/posts/1x', headers=auth).status_code == 400
    state['resp'] = Resp(200, {'errors': [{'title': 'Not Found'}]})
    assert client.get('/api/v1/x/posts/20', headers=auth).status_code == 404
    state['resp'] = Resp(402, {})
    assert client.get('/api/v1/x/posts/20', headers=auth).status_code == 503
    # After a refusal the paid API is not called again until the cooldown ends.
    seen.clear()
    state['resp'] = Resp(200, {'data': {'id': '20'}})
    assert client.get('/api/v1/x/posts/20', headers=auth).status_code == 503 and 'url' not in seen
    monkeypatch.setattr(m, 'x_unavailable_until', 0.0)
    assert client.get('/api/v1/x/posts/20', headers=auth).status_code == 200
    monkeypatch.setenv('X_BEARER_TOKEN', '')
    settings.cache_clear()
    assert client.get('/api/v1/x/posts/20', headers=auth).status_code == 503
    settings.cache_clear()

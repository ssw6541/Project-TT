import test from 'node:test';
import assert from 'node:assert/strict';
import { isApprovedAuthOrigin } from '../src/lib/auth-origin.ts';
import { apiBase } from '../src/lib/api.ts';

test('OAuth origins use explicit exact origins', () => {
  const original = process.env.NEXT_PUBLIC_AUTH_ORIGINS;
  try {
    process.env.NEXT_PUBLIC_AUTH_ORIGINS = 'https://example.workers.dev,https://invalid.example/path';
    assert.equal(isApprovedAuthOrigin('https://example.workers.dev'), true);
    assert.equal(isApprovedAuthOrigin('https://example.workers.dev.attacker.example'), false);
    assert.equal(isApprovedAuthOrigin('https://invalid.example'), false);
    assert.equal(isApprovedAuthOrigin('https://project-tt-sage.vercel.app'), true);
  } finally { if (original === undefined) delete process.env.NEXT_PUBLIC_AUTH_ORIGINS; else process.env.NEXT_PUBLIC_AUTH_ORIGINS = original; }
});
test('production API cannot silently use localhost', () => {
  const previous = { node: process.env.NODE_ENV, api: process.env.NEXT_PUBLIC_API_URL };
  try {
    process.env.NODE_ENV = 'production'; delete process.env.NEXT_PUBLIC_API_URL;
    assert.throws(() => apiBase());
    process.env.NEXT_PUBLIC_API_URL = 'http://localhost:8000'; assert.throws(() => apiBase());
    process.env.NEXT_PUBLIC_API_URL = 'https://api.example.com'; assert.equal(apiBase(), 'https://api.example.com');
  } finally {
    if (previous.node === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = previous.node;
    if (previous.api === undefined) delete process.env.NEXT_PUBLIC_API_URL; else process.env.NEXT_PUBLIC_API_URL = previous.api;
  }
});

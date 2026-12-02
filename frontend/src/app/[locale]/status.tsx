'use client';
import { useState } from 'react';
import { checkHealth } from '@/lib/api';
export function HealthCheck({ text }: { text: { check: string; loading: string; success: string; error: string } }) {
  const [state, setState] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  async function check() { setState('loading'); try { const data = await checkHealth(); setState(data.status === 'ok' ? 'success' : 'error'); } catch { setState('error'); } }
  return <section><button className="rounded bg-stone-800 px-4 py-2 text-white disabled:opacity-50" disabled={state === 'loading'} onClick={check}>{text.check}</button><p role="status" className="mt-3">{state === 'idle' ? '' : text[state]}</p></section>;
}

'use client';
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) { return <main className="status-page"><div className="status-panel"><span className="status-brand">TANUKI TABLE.</span><p>Something went wrong.</p><button className="button dark status-button" onClick={reset}>Try again</button></div></main>; }

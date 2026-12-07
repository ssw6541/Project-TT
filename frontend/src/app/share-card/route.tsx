import { ImageResponse } from 'next/og';

// Default brand card (1200x630, PNG) for content without an image TT may show.
// It contains no user data, so it is safe for crawlers and cacheable.
export async function GET() {
  return new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f7f4ec', color: '#2b2118' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 48 }}>
        <div style={{ width: 220, height: 220, borderRadius: 56, background: '#8a5a36', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontStyle: 'italic', fontWeight: 800 }}>tt</div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 76, fontWeight: 800, letterSpacing: 4 }}>TANUKI TABLE</div>
          <div style={{ fontSize: 34, color: '#2f7d4f', marginTop: 12 }}>LOVE, PEACE &amp; GOOD FOOD</div>
        </div>
      </div>
    </div>,
    { width: 1200, height: 630, headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=86400' } },
  );
}

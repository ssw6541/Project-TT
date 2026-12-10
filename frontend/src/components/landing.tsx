import Link from 'next/link';
import Image from 'next/image';
import { Language } from './controls';
import { Icon } from './app-shell';
import { LandingFx } from './landing-fx';
import { foods, labels, topics, type Locale } from '@/lib/prototype';
import { locales } from '@/i18n/locales';
import { ui } from '@/i18n/ui';
import credits from '@/food-credits.json';

const copy = {
 ko: { eyebrow: 'LOVE, PEACE & GOOD FOOD', sub: 'X에서 발견한 게시물을 링크와 코멘트로 모아 정리하고, 세계의 식탁 이야기를 함께 나눠요.', head: '지금 일어나는\n맛있는 이야기.', google: 'Google로 계속하기', x: 'X로 계속하기', terms: '가입하면 서비스 약관과 개인정보 처리방침에 동의하게 됩니다. (준비 중)', signin: '로그인', browse: '로그인 없이 둘러보기', scroll: '스크롤',
  stats: [['countries', '나라의 식탁'], ['topics', '미식 토픽'], ['languages', '언어로 번역']],
  featuresKicker: 'WHAT YOU CAN DO', featuresTitle: 'X에서 발견하고,\n여기서 정리해요', features: [['curate', '큐레이션', 'X에서 찾은 게시물 주소를 붙여넣고 나만의 코멘트와 토픽으로 정리하세요. 추가·수정·삭제가 모두 가능합니다.'], ['x', 'X 연동', '원문은 복제하지 않고 공식 임베드와 원본 링크로 보여 드려요. 공개 여부는 직접 정합니다.'], ['topics', '세계의 식탁', '가정식부터 길거리 음식까지, 토픽으로 모여 서로 다른 식문화를 존중하며 나눠요.']],
  stepsKicker: 'HOW IT WORKS', stepsTitle: '세 단계면 충분해요', steps: [['발견', 'X 타임라인에서 마음에 드는 음식 게시물을 찾아요.'], ['정리', '주소를 붙여넣고 코멘트와 토픽을 더해 나만의 미식 수첩에 담아요.'], ['나눔', '공개로 설정하면 다른 나라의 이웃들이 번역으로 함께 읽어요.']],
  galleryKicker: 'TABLES OF THE WORLD', galleryTitle: '오늘, 세계의 식탁에는', sampleTitle: '이런 이야기가 모여요', sampleNote: '샘플 콘텐츠 · 실제 X 게시물이 아닙니다',
  ctaTitle: '당신의 식탁 이야기도\n들려주세요.', cta: '지금 시작하기', links: ['소개', '이용약관', '개인정보', '문의'] },
 ja: { eyebrow: 'LOVE, PEACE & GOOD FOOD', sub: 'Xで見つけた投稿をリンクとコメントで整理し、世界の食卓の話を一緒に楽しみましょう。', head: '今、広がっている\nおいしい話。', google: 'Googleで続ける', x: 'Xで続ける', terms: '登録すると、利用規約とプライバシーポリシーに同意したことになります。（準備中）', signin: 'ログイン', browse: 'ログインせずに見る', scroll: 'スクロール',
  stats: [['countries', 'か国の食卓'], ['topics', 'の食トピック'], ['languages', '言語で翻訳']],
  featuresKicker: 'WHAT YOU CAN DO', featuresTitle: 'Xで見つけて、\nここで整理', features: [['curate', 'キュレーション', 'Xで見つけた投稿のURLを貼り付けて、自分のコメントとトピックで整理。追加・編集・削除ができます。'], ['x', 'X連携', '本文は複製せず、公式埋め込みと元リンクで表示します。公開するかどうかは自分で決められます。'], ['topics', '世界の食卓', '家庭料理から屋台グルメまで、トピックごとに集まり、互いの食文化を尊重して楽しみます。']],
  stepsKicker: 'HOW IT WORKS', stepsTitle: '3つのステップで', steps: [['見つける', 'Xのタイムラインで気になる料理の投稿を見つけます。'], ['まとめる', 'URLを貼り付け、コメントとトピックを添えて自分の食の手帳に。'], ['分かち合う', '公開にすると、ほかの国の仲間が翻訳で一緒に読めます。']],
  galleryKicker: 'TABLES OF THE WORLD', galleryTitle: '今日の世界の食卓', sampleTitle: 'こんな話が集まります', sampleNote: 'サンプル · 実際のX投稿ではありません',
  ctaTitle: 'あなたの食卓の話も\n聞かせてください。', cta: '今すぐ始める', links: ['紹介', '利用規約', 'プライバシー', 'お問い合わせ'] },
 en: { eyebrow: 'LOVE, PEACE & GOOD FOOD', sub: 'Collect posts you find on X with a link and your own note, and share stories from tables around the world.', head: 'Delicious stories\nhappening now.', google: 'Continue with Google', x: 'Continue with X', terms: 'By signing up, you agree to the Terms and Privacy Policy. (coming soon)', signin: 'Sign in', browse: 'Browse without signing in', scroll: 'Scroll',
  stats: [['countries', 'countries at the table'], ['topics', 'food topics'], ['languages', 'languages translated']],
  featuresKicker: 'WHAT YOU CAN DO', featuresTitle: 'Find it on X,\nkeep it here', features: [['curate', 'Curate', 'Paste the URL of a post you found on X and organize it with your own note and topic. Create, edit and delete freely.'], ['x', 'Built on X', 'We never copy the post. It appears through the official embed and a link to the original. You decide what is public.'], ['topics', 'Tables of the world', 'From home cooking to street food, gather by topic and enjoy each other’s food cultures with respect.']],
  stepsKicker: 'HOW IT WORKS', stepsTitle: 'Three small steps', steps: [['Discover', 'Spot a food post you love on your X timeline.'], ['Curate', 'Paste the link, add your note and a topic, and keep it in your food journal.'], ['Share', 'Make it public and neighbors in other countries read along in their language.']],
  galleryKicker: 'TABLES OF THE WORLD', galleryTitle: 'On the world’s tables today', sampleTitle: 'The kind of stories you will find', sampleNote: 'Sample content · not actual X posts',
  ctaTitle: 'Tell us about\nyour table, too.', cta: 'Get started', links: ['About', 'Terms', 'Privacy', 'Contact'] },
} as const;

const google = <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23 12.3c0-.8-.1-1.5-.2-2.2H12v4.3h6.2a5.3 5.3 0 0 1-2.3 3.5v2.9h3.7c2.2-2 3.4-5 3.4-8.5z"/><path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.8-2.9l-3.7-2.9c-1 .7-2.4 1.1-4.1 1.1-3.1 0-5.8-2.1-6.7-5H1.5v3C3.5 21.3 7.4 24 12 24z"/><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6v-3H1.5a12 12 0 0 0 0 10.7z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.5 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0 7.4 0 3.5 2.7 1.5 6.7l3.8 3c.9-2.9 3.6-4.9 6.7-4.9z"/></svg>;

export function Landing({ locale }: { locale: Locale }) {
 const c = copy[locale];
 const t = ui[locale];
 const counts: Record<string, number> = { countries: new Set(foods.map(f => f.country)).size, topics: topics.length, languages: locales.length };
 const marquee = foods.flatMap(f => [f.name[locale], labels[locale][f.country]]);
 const tags = topics.map(id => `#${labels[locale][id]}`);
 return <div className="landing-page ll">
  <LandingFx/>
  <div className="ll-progress" aria-hidden="true"/>
  <header className="ll-nav"><div className="ll-nav-inner">
   <Link className="ll-brand" href={`/${locale}`}><span className="xs-logo" aria-hidden="true">tt</span>TANUKI TABLE</Link>
   <div className="ll-nav-actions"><Language locale={locale}/><Link className="ll-signin" href={`/${locale}/login`}>{c.signin}</Link></div>
  </div></header>
  <main>
   <section className="ll-hero">
    <div className="ll-hero-bg" aria-hidden="true"><Image className="ll-hero-img" src="/food/hero-ramen.jpg" alt="" fill priority sizes="100vw"/></div>
    <div className="ll-hero-shade" aria-hidden="true"/>
    <div className="ll-glow" aria-hidden="true"/>
    <div className="ll-blob b1" aria-hidden="true"/><div className="ll-blob b2" aria-hidden="true"/>
    <div className="ll-hero-inner">
     <div className="ll-copy">
      <div className="ll-eyebrow-row"><svg className="ll-tanuki" viewBox="0 0 48 48" role="img" aria-label="Tanuki"><title>Tanuki</title>
       {/* Leaf on the head: in Japanese folklore the tanuki places a leaf on its head to transform. */}
       <path d="M24 3c-5 1-7 5-6 9 4 0 7-3 6-9z" fill="var(--olive-soft)"/><path d="M24 3l-4 8" stroke="#3b3324" strokeWidth="1" strokeLinecap="round"/>
       <path d="M10 14l3-6 6 6M38 14l-3-6-6 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round"/>
       <path d="M8 26c0-9 7-14 16-14s16 5 16 14c0 8-7 15-16 15S8 34 8 26z" fill="none" stroke="currentColor" strokeWidth="2.4"/>
       {/* The dark eye mask is the tanuki's signature marking. */}
       <path d="M11 27c2-5 7-6 10-3l3 3 3-3c3-3 8-2 10 3-3 4-8 4-10 1l-3-2-3 2c-2 3-7 3-10-1z" fill="currentColor"/>
       <circle cx="17" cy="26.5" r="1.6" fill="#1b1712"/><circle cx="31" cy="26.5" r="1.6" fill="#1b1712"/>
       <ellipse cx="24" cy="33" rx="2.4" ry="1.7" fill="currentColor"/><path d="M21 36.5q3 2 6 0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
      </svg>
      <p className="ll-eyebrow"><span className="ll-dot" aria-hidden="true"/>{c.eyebrow}</p></div>
      <h1 className="ll-title">{c.head.split('\n').map((line, i) => <span className="ll-line" key={i}><span style={{ animationDelay: `${0.15 + i * 0.14}s` }}>{line}</span></span>)}</h1>
      <p className="ll-sub">{c.sub}</p>
      <div className="ll-cta">
       <Link data-magnet className="ll-btn light" href={`/${locale}/login`}>{google}{c.google}</Link>
       <Link data-magnet className="ll-btn light" href={`/${locale}/login`}><Icon name="x"/>{c.x}</Link>
       <Link className="ll-btn olive" href={`/${locale}/community`}>{c.browse}<span aria-hidden="true" className="ll-arrow">→</span></Link>
      </div>
      <p className="ll-terms">{c.terms}</p>
     </div>
     <div className="ll-stack" aria-hidden="true">
      {foods.slice(0, 3).map((f, i) => <figure className={`ll-card c${i}`} key={f.id}>
       <div className="ll-card-photo"><Image src={f.image} alt="" fill sizes="(max-width: 900px) 50vw, 300px"/></div>
       <figcaption><strong>{f.name[locale]}</strong><span>{labels[locale][f.country]} · @{f.author}</span></figcaption>
      </figure>)}
      <div className="ll-badge"><svg viewBox="0 0 120 120"><defs><path id="ll-circle" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0"/></defs><text><textPath href="#ll-circle" textLength="286" lengthAdjust="spacing">LOVE · PEACE · GOOD FOOD · </textPath></text></svg><span>tt</span></div>
     </div>
    </div>
    <a className="ll-scroll" href="#ll-start" aria-label={c.scroll}><span>{c.scroll}</span><i aria-hidden="true"/></a>
   </section>

   <div className="ll-marquee" aria-hidden="true">
    <div className="ll-track">{[0, 1].map(k => <div key={k}>{marquee.map((w, i) => <span key={i}>{w}<b>✦</b></span>)}</div>)}</div>
    <div className="ll-track rev">{[0, 1].map(k => <div key={k}>{tags.map((w, i) => <span key={i}>{w}</span>)}</div>)}</div>
   </div>

   <section className="ll-stats" id="ll-start">{c.stats.map(([key, label], i) => <div data-reveal style={{ transitionDelay: `${i * 0.1}s` }} key={key}><strong data-count={counts[key]}>{counts[key]}</strong><span>{label}</span></div>)}</section>

   <section className="ll-section">
    <div className="ll-head" data-reveal><span className="ll-kicker">{c.featuresKicker}</span><h2>{c.featuresTitle}</h2></div>
    <div className="ll-features">{c.features.map(([icon, title, body], i) => <article data-reveal data-tilt style={{ transitionDelay: `${i * 0.12}s` }} key={title}>
     <span className="ll-num">0{i + 1}</span><span className="ll-feature-icon"><Icon name={icon}/></span><h3>{title}</h3><p>{body}</p>
    </article>)}</div>
   </section>

   <section className="ll-dark">
    <div className="ll-section">
     <div className="ll-head" data-reveal><span className="ll-kicker">{c.stepsKicker}</span><h2>{c.stepsTitle}</h2></div>
     <ol className="ll-steps">{c.steps.map(([title, body], i) => <li data-reveal style={{ transitionDelay: `${i * 0.15}s` }} key={title}><span className="ll-step-n">{i + 1}</span><h3>{title}</h3><p>{body}</p></li>)}</ol>
    </div>
   </section>

   <section className="ll-section wide">
    <div className="ll-head" data-reveal><span className="ll-kicker">{c.galleryKicker}</span><h2>{c.galleryTitle}</h2></div>
    <div className="ll-gallery" data-reveal>{foods.map((f, i) => <Link className={`ll-tile t${i % 4}`} href={`/${locale}/explore?country=${f.id}`} key={f.id}>
     <Image src={f.image} alt={f.name[locale]} fill sizes="(max-width: 700px) 70vw, 320px"/>
     <span className="ll-tile-cap"><small>{labels[locale][f.country]}</small><strong>{f.name[locale]}</strong></span>
    </Link>)}</div>
   </section>

   <section className="ll-section">
    <div className="ll-head" data-reveal><span className="ll-kicker">SAMPLE</span><h2>{c.sampleTitle}</h2><p className="ll-note">{c.sampleNote}</p></div>
    <div className="ll-samples">{foods.slice(0, 3).map((f, i) => <article className="ll-post" data-reveal style={{ transitionDelay: `${i * 0.1}s` }} key={f.id}>
     <div className="ll-post-photo"><Image src={f.image} alt={f.name[locale]} fill sizes="(max-width: 700px) 90vw, 360px"/></div>
     <div className="ll-post-body">
      <div className="ll-post-head"><span className="avatar">{f.author[0]}</span><strong>{f.author}</strong><span>· {labels[locale][f.country]}</span></div>
      <p>{f.translations[locale]}</p>
      <div className="ll-post-tags">{f.tags.slice(0, 2).map(tag => <span key={tag}>#{labels[locale][tag]}</span>)}</div>
     </div>
    </article>)}</div>
   </section>

   <section className="ll-final">
    <div className="ll-final-inner" data-reveal>
     <h2>{c.ctaTitle}</h2>
     <Link data-magnet className="ll-btn olive big" href={`/${locale}/login`}>{c.cta}<span aria-hidden="true" className="ll-arrow">→</span></Link>
    </div>
    <p className="ll-bigword" aria-hidden="true">GOOD FOOD</p>
   </section>
  </main>
  <footer className="ll-footer">
   <div className="ll-footer-top"><span className="ll-brand"><span className="xs-logo" aria-hidden="true">tt</span>TANUKI TABLE</span><nav aria-label="Footer">{c.links.map(l => <span key={l}>{l}</span>)}</nav><Language locale={locale}/></div>
   <details className="credits"><summary>{t.sampleNotice} · Photo credits</summary><ul>{credits.map(x => <li key={x.id}><a href={x.source} target="_blank" rel="noreferrer">{x.title}</a> — {x.author}, <a href={x.license_url || x.source}>{x.license}</a></li>)}</ul></details>
   <p>© TANUKI TABLE · LOVE, PEACE &amp; GOOD FOOD</p>
  </footer>
 </div>;
}

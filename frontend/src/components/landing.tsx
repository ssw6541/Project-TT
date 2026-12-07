import Link from 'next/link';
import Image from 'next/image';
import { Language } from './controls';
import { Icon } from './app-shell';
import { foods, labels, type Locale } from '@/lib/prototype';
import { ui } from '@/i18n/ui';
import credits from '@/food-credits.json';

const copy = {
 ko: { sub: 'X에서 발견한 게시물을 링크와 코멘트로 모아 정리하고, 세계의 식탁 이야기를 함께 나눠요.', head: '지금 일어나는\n맛있는 이야기.', join: '지금 가입하세요.', google: 'Google로 계속하기', x: 'X로 계속하기', terms: '가입하면 서비스 약관과 개인정보 처리방침에 동의하게 됩니다. (준비 중)', have: '이미 계정이 있나요?', signin: '로그인', browse: '로그인 없이 둘러보기',
  featuresTitle: 'X에서 발견하고, 여기서 정리해요', features: [['curate', '큐레이션', 'X에서 찾은 게시물 주소를 붙여넣고 나만의 코멘트와 토픽으로 정리하세요. 추가·수정·삭제가 모두 가능합니다.'], ['x', 'X 연동', '원문은 복제하지 않고 공식 임베드와 원본 링크로 보여 드려요. 공개 여부는 직접 정합니다.'], ['topics', '세계의 식탁', '가정식부터 길거리 음식까지, 토픽으로 모여 서로 다른 식문화를 존중하며 나눠요.']],
  sampleTitle: '이런 이야기가 모여요', sampleNote: '샘플 콘텐츠 · 실제 X 게시물이 아닙니다', links: ['소개', '이용약관', '개인정보', '문의'] },
 ja: { sub: 'Xで見つけた投稿をリンクとコメントで整理し、世界の食卓の話を一緒に楽しみましょう。', head: '今、広がっている\nおいしい話。', join: '今すぐ参加しよう。', google: 'Googleで続ける', x: 'Xで続ける', terms: '登録すると、利用規約とプライバシーポリシーに同意したことになります。（準備中）', have: 'すでにアカウントをお持ちですか？', signin: 'ログイン', browse: 'ログインせずに見る',
  featuresTitle: 'Xで見つけて、ここで整理', features: [['curate', 'キュレーション', 'Xで見つけた投稿のURLを貼り付けて、自分のコメントとトピックで整理。追加・編集・削除ができます。'], ['x', 'X連携', '本文は複製せず、公式埋め込みと元リンクで表示します。公開するかどうかは自分で決められます。'], ['topics', '世界の食卓', '家庭料理から屋台グルメまで、トピックごとに集まり、互いの食文化を尊重して楽しみます。']],
  sampleTitle: 'こんな話が集まります', sampleNote: 'サンプル · 実際のX投稿ではありません', links: ['紹介', '利用規約', 'プライバシー', 'お問い合わせ'] },
 en: { sub: 'Collect posts you find on X with a link and your own note, and share stories from tables around the world.', head: 'Delicious stories\nhappening now.', join: 'Join today.', google: 'Continue with Google', x: 'Continue with X', terms: 'By signing up, you agree to the Terms and Privacy Policy. (coming soon)', have: 'Already have an account?', signin: 'Sign in', browse: 'Browse without signing in',
  featuresTitle: 'Find it on X, keep it here', features: [['curate', 'Curate', 'Paste the URL of a post you found on X and organize it with your own note and topic. Create, edit and delete freely.'], ['x', 'Built on X', 'We never copy the post. It appears through the official embed and a link to the original. You decide what is public.'], ['topics', 'Tables of the world', 'From home cooking to street food, gather by topic and enjoy each other’s food cultures with respect.']],
  sampleTitle: 'The kind of stories you will find', sampleNote: 'Sample content · not actual X posts', links: ['About', 'Terms', 'Privacy', 'Contact'] },
} as const;

export function Landing({ locale }: { locale: Locale }) {
 const c = copy[locale];
 const t = ui[locale];
 return <div className="landing-page xl">
  <header className="xl-top"><span className="xl-brand"><span className="xs-logo" aria-hidden="true">tt</span>TANUKI TABLE</span><Language locale={locale}/></header>
  <main>
   <div className="xl-hero-wrap">
    <Image className="xl-hero-img" src="/food/hero-ramen.jpg" alt="" fill priority sizes="100vw"/>
    <div className="xl-hero-overlay" aria-hidden="true"/>
   <section className="xl-hero">
    <div className="xl-join">
     <h1>{c.head}</h1>
     <p className="xl-sub">{c.sub}</p>
     <div className="xl-buttons">
      <Link className="xl-btn white" href={`/${locale}/login`}><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23 12.3c0-.8-.1-1.5-.2-2.2H12v4.3h6.2a5.3 5.3 0 0 1-2.3 3.5v2.9h3.7c2.2-2 3.4-5 3.4-8.5z"/><path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.8-2.9l-3.7-2.9c-1 .7-2.4 1.1-4.1 1.1-3.1 0-5.8-2.1-6.7-5H1.5v3C3.5 21.3 7.4 24 12 24z"/><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6v-3H1.5a12 12 0 0 0 0 10.7z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.5 1.8l3.4-3.4C17.900 1.200 15.200 0 12 0 7.400 0 3.500 2.700 1.500 6.700l3.800 3c.9-2.900 3.600-4.900 6.700-4.900z"/></svg>{c.google}</Link>
      <Link className="xl-btn white" href={`/${locale}/login`}><Icon name="x"/>{c.x}</Link>
      <Link className="xl-btn ghost" href={`/${locale}/community`}>{c.browse} →</Link>
     </div>
     <p className="xl-terms">{c.terms}</p>
    </div>
    <div className="xl-preview" aria-hidden="true">{foods.slice(0, 2).map(f => <article className="xl-post" key={f.id}><span className="avatar">{f.author[0]}</span><div><div className="xl-post-head"><strong>{f.author}</strong><span>· {labels[locale][f.country]}</span></div><p>{f.translations[locale]}</p><div className="xl-post-photo"><Image src={f.image} alt="" fill sizes="(max-width: 900px) 80vw, 420px"/></div></div></article>)}</div>
   </section>
   </div>

   <section className="xl-section">
    <h2>{c.featuresTitle}</h2>
    <div className="xl-features">{c.features.map(([icon, title, body]) => <article key={title}><span className="xl-feature-icon"><Icon name={icon}/></span><h3>{title}</h3><p>{body}</p></article>)}</div>
   </section>

   <section className="xl-section">
    <h2>{c.sampleTitle}</h2>
    <p className="xl-sample-note">{c.sampleNote}</p>
    <div className="xl-samples">{foods.slice(0, 3).map(f => <article className="xl-post" key={f.id}>
     <span className="avatar">{f.author[0]}</span>
     <div><div className="xl-post-head"><strong>{f.author}</strong><span>· {labels[locale][f.country]}</span></div>
      <p>{f.translations[locale]}</p>
      <div className="xl-post-photo"><Image src={f.image} alt={f.name[locale]} fill sizes="(max-width: 700px) 80vw, 360px"/></div>
      <div className="xl-post-tags">{f.tags.slice(0, 2).map(tag => <span key={tag}>#{labels[locale][tag]}</span>)}</div></div>
    </article>)}</div>
   </section>
  </main>
  <footer className="xl-footer">
   <nav aria-label="Footer">{c.links.map(l => <span key={l}>{l}</span>)}<Language locale={locale}/></nav>
   <details className="credits"><summary>{t.sampleNotice} · Photo credits</summary><ul>{credits.map(x => <li key={x.id}><a href={x.source} target="_blank" rel="noreferrer">{x.title}</a> — {x.author}, <a href={x.license_url || x.source}>{x.license}</a></li>)}</ul></details>
   <p>© TANUKI TABLE · LOVE, PEACE &amp; GOOD FOOD</p>
  </footer>
 </div>;
}

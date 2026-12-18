import Link from 'next/link';
import { Icon } from './app-shell';
import type { Locale } from '@/lib/prototype';

// TANUKI TABLE Plus membership page. Presentation of the plans only: the subscribe button is disabled, nothing links
// to a payment flow, nothing is collected or stored, and free features stay free. Development status belongs in docs.
type Copy = {
 title: string; tagline: string; lead: string;
 freeName: string; freeDesc: string; freePrice: string; freeItems: string[]; freeCta: string;
 plusName: string; plusDesc: string; plusPrice: string; plusItems: string[]; popular: string; cta: string; ctaNote: string;
 compareH: string; feature: string; rows: [string, boolean][]; included: string; notIncluded: string;
 benefitsH: string; benefits: [string, string, string][];
 faqH: string; faq: [string, string][];
};
const plusItems = { ko: ['Free의 모든 혜택', '광고 제거', 'X 미식 콘텐츠 통합 탐색', '고급 콘텐츠 번역', '확장형 컬렉션 관리', '개인화 미식 추천'], ja: ['Freeのすべての特典', '広告の非表示', 'Xのグルメ投稿の統合検索', '高度なコンテンツ翻訳', '拡張コレクション管理', 'パーソナライズおすすめ'], en: ['Everything in Free', 'Ad-free', 'Unified food discovery on X', 'Advanced content translation', 'Extended collections', 'Personalized recommendations'] };
const ko: Copy = {
 title: 'TANUKI TABLE Plus', tagline: 'PLUS MEMBERSHIP', lead: '세계의 식탁을 더 깊고 편안하게. 미식 이야기에 집중하고, 언어를 넘어 연결되는 Plus 멤버십.',
 freeName: 'Free', freeDesc: '세계의 식탁을 시작하는 기본 요금제', freePrice: '₩0', freeItems: ['X 게시물 큐레이션 작성·공유', '공개/비공개 큐레이션 관리', '프로필과 공개 프로필', '한국어·일본어·영어 화면'], freeCta: '무료로 시작하기',
 plusName: 'Plus', plusDesc: '미식 이야기를 더 깊이 즐기는 멤버십', plusPrice: '₩4,900', plusItems: plusItems.ko, popular: '추천', cta: '구독하기', ctaNote: '현재 구독할 수 없습니다.',
 compareH: '멤버십 혜택 비교', feature: '혜택', included: '포함', notIncluded: '미포함',
 rows: [['큐레이션 작성·공유', true], ['공개/비공개 관리', true], ['프로필과 공개 프로필', true], ['3개 언어 화면', true], ['광고 제거', false], ['X 미식 콘텐츠 통합 탐색', false], ['고급 콘텐츠 번역', false], ['확장형 컬렉션 관리', false], ['개인화 미식 추천', false]],
 benefitsH: 'Plus 멤버십 혜택', benefits: [['focus', '미식에만 집중하는 경험', '광고 없이 미식 이야기와 큐레이션에만 집중할 수 있습니다.'], ['globe', '세계를 연결하는 미식 이야기', 'X에 흩어진 세계의 미식 콘텐츠를 한곳에서 탐색합니다.'], ['translate', '언어의 경계를 넘어', '다른 언어로 쓰인 미식 이야기도 자연스러운 번역으로 읽습니다.'], ['collection', '나만의 미식 아카이브', '저장한 큐레이션을 주제별 컬렉션으로 정리합니다.'], ['compass', '취향을 따라가는 새로운 발견', '관심 토픽에 맞춘 미식 이야기를 추천받습니다.']],
 faqH: '자주 묻는 질문', faq: [['Free와 Plus의 차이는 무엇인가요?', 'Free는 큐레이션 작성·공유와 프로필 등 기본 기능을 제공합니다. Plus는 Free의 모든 혜택에 광고 제거, X 미식 콘텐츠 통합 탐색, 고급 콘텐츠 번역, 확장형 컬렉션 관리, 개인화 미식 추천을 더한 멤버십입니다.'], ['Plus의 월 이용료는 얼마인가요?', '월 4,900원입니다.'], ['무료 기능은 계속 이용할 수 있나요?', '네. Free 요금제의 기능은 계속 무료로 이용할 수 있습니다.'], ['지금 Plus를 구독할 수 있나요?', '현재는 구독할 수 없습니다.']],
};
const ja: Copy = {
 title: 'TANUKI TABLE Plus', tagline: 'PLUS MEMBERSHIP', lead: '世界の食卓を、もっと深く心地よく。グルメの話に集中し、言葉を越えてつながるPlusメンバーシップ。',
 freeName: 'Free', freeDesc: '世界の食卓をはじめる基本プラン', freePrice: '¥0', freeItems: ['Xの投稿のキュレーション作成・共有', '公開／非公開キュレーションの管理', 'プロフィールと公開プロフィール', '日本語・韓国語・英語の画面'], freeCta: '無料ではじめる',
 plusName: 'Plus', plusDesc: 'グルメの話をもっと深く楽しむメンバーシップ', plusPrice: '¥500', plusItems: plusItems.ja, popular: 'おすすめ', cta: '登録する', ctaNote: '現在はご登録いただけません。',
 compareH: 'メンバーシップ特典の比較', feature: '特典', included: '含まれる', notIncluded: '含まれない',
 rows: [['キュレーションの作成・共有', true], ['公開／非公開の管理', true], ['プロフィールと公開プロフィール', true], ['3言語の画面', true], ['広告の非表示', false], ['Xのグルメ投稿の統合検索', false], ['高度なコンテンツ翻訳', false], ['拡張コレクション管理', false], ['パーソナライズおすすめ', false]],
 benefitsH: 'Plusメンバーシップの特典', benefits: [['focus', 'グルメに集中できる体験', '広告なしで、グルメの話とキュレーションに集中できます。'], ['globe', '世界をつなぐグルメの話', 'Xに散らばる世界のグルメ投稿を1か所で探せます。'], ['translate', '言葉の壁を越えて', 'ほかの言語で書かれたグルメの話も、自然な翻訳で読めます。'], ['collection', '自分だけのグルメアーカイブ', '保存したキュレーションをテーマ別のコレクションに整理できます。'], ['compass', '好みに寄り添う新しい発見', '関心のあるトピックに合わせたグルメの話をおすすめします。']],
 faqH: 'よくある質問', faq: [['FreeとPlusの違いは何ですか？', 'Freeはキュレーションの作成・共有やプロフィールなどの基本機能をご利用いただけます。PlusはFreeのすべての特典に、広告の非表示、Xのグルメ投稿の統合検索、高度なコンテンツ翻訳、拡張コレクション管理、パーソナライズおすすめを加えたメンバーシップです。'], ['Plusの月額料金はいくらですか？', '月額500円です。'], ['無料の機能は引き続き使えますか？', 'はい。Freeプランの機能は引き続き無料でご利用いただけます。'], ['今すぐPlusに登録できますか？', '現在はご登録いただけません。']],
};
const en: Copy = {
 title: 'TANUKI TABLE Plus', tagline: 'PLUS MEMBERSHIP', lead: 'The world’s tables, deeper and more comfortable. Focus on food stories and connect beyond language with Plus.',
 freeName: 'Free', freeDesc: 'The essential plan to start at the world’s table', freePrice: '$0', freeItems: ['Create and share X post curations', 'Manage public and private curations', 'Profile and public profile', 'Korean, Japanese and English screens'], freeCta: 'Start for free',
 plusName: 'Plus', plusDesc: 'A membership for enjoying food stories more deeply', plusPrice: '$4.00', plusItems: plusItems.en, popular: 'Recommended', cta: 'Subscribe', ctaNote: 'Subscriptions are not available at this time.',
 compareH: 'Compare membership benefits', feature: 'Benefit', included: 'Included', notIncluded: 'Not included',
 rows: [['Create and share curations', true], ['Public and private curations', true], ['Profile and public profile', true], ['Three-language screens', true], ['Ad-free', false], ['Unified food discovery on X', false], ['Advanced content translation', false], ['Extended collections', false], ['Personalized recommendations', false]],
 benefitsH: 'Plus membership benefits', benefits: [['focus', 'Focus on the food', 'Enjoy food stories and curations without ads.'], ['globe', 'Food stories that connect the world', 'Discover food posts from across X in one place.'], ['translate', 'Beyond language', 'Read food stories written in other languages through natural translation.'], ['collection', 'Your own food archive', 'Organize saved curations into themed collections.'], ['compass', 'Discoveries that follow your taste', 'Get food stories recommended for the topics you love.']],
 faqH: 'FAQ', faq: [['What is the difference between Free and Plus?', 'Free gives you the essentials, such as creating and sharing curations and your profile. Plus includes everything in Free, plus ad-free browsing, unified food discovery on X, advanced content translation, extended collections and personalized recommendations.'], ['How much is Plus per month?', '$4.00 a month.'], ['Can I keep using the free features?', 'Yes. Everything in the Free plan stays free.'], ['Can I subscribe to Plus now?', 'Subscriptions are not available at this time.']],
};
const copy: Record<Locale, Copy> = { ko, ja, en };
const per: Record<Locale, string> = { ko: '/ 월', ja: '/ 月', en: '/ month' };
export const plusTitle = (locale: Locale) => copy[locale].title;
export const plusDescription = (locale: Locale) => copy[locale].lead;

export function PlusView({ locale }: { locale: Locale }) {
 const c = copy[locale];
 return <main className="plus-page">
  <header className="plus-hero">
   <p className="plus-tagline">{c.tagline}</p>
   <h1>{c.title}</h1>
   <p className="plus-lead">{c.lead}</p>
  </header>

  <div className="plus-plans">
   <section className="plus-card" aria-labelledby="plan-free">
    <h2 id="plan-free">{c.freeName}</h2>
    <p className="plus-sub">{c.freeDesc}</p>
    <p className="plus-price"><strong>{c.freePrice}</strong> <span>{per[locale]}</span></p>
    <Link className="button outline plus-btn" href={`/${locale}/explore`}>{c.freeCta}</Link>
    <ul className="plus-checks">{c.freeItems.map(x => <li key={x}><Icon name="check"/>{x}</li>)}</ul>
   </section>
   <section className="plus-card plus-card-featured" aria-labelledby="plan-plus">
    <p className="plus-popular">{c.popular}</p>
    <h2 id="plan-plus">{c.plusName}</h2>
    <p className="plus-sub">{c.plusDesc}</p>
    <p className="plus-price"><strong>{c.plusPrice}</strong> <span>{per[locale]}</span></p>
    <button type="button" className="button plus-btn plus-cta" disabled aria-describedby="plus-cta-note">{c.cta}</button>
    <p id="plus-cta-note" className="plus-cta-note">{c.ctaNote}</p>
    <ul className="plus-checks">{c.plusItems.map(x => <li key={x}><Icon name="check"/>{x}</li>)}</ul>
   </section>
  </div>

  <section className="plus-section" aria-labelledby="plus-benefits">
   <h2 id="plus-benefits">{c.benefitsH}</h2>
   <ul className="plus-benefits">{c.benefits.map(([icon, h, d]) => <li key={h}><span className="plus-benefit-icon" aria-hidden="true"><Icon name={icon}/></span><h3>{h}</h3><p>{d}</p></li>)}</ul>
  </section>

  <section className="plus-section" aria-labelledby="plus-compare">
   <h2 id="plus-compare">{c.compareH}</h2>
   <div className="plus-table-wrap">
    <table className="plus-table"><caption className="visually-hidden">{c.compareH}</caption>
     <thead><tr><th scope="col">{c.feature}</th><th scope="col">{c.freeName}</th><th scope="col">{c.plusName}</th></tr></thead>
     <tbody>{c.rows.map(([f, free]) => <tr key={f}><th scope="row">{f}</th>
      <td>{free ? <span className="plus-yes" role="img" aria-label={c.included}><Icon name="check"/></span> : <span className="plus-no" role="img" aria-label={c.notIncluded}>—</span>}</td>
      <td><span className="plus-yes" role="img" aria-label={c.included}><Icon name="check"/></span></td></tr>)}</tbody>
    </table>
   </div>
  </section>

  <section className="plus-section" aria-labelledby="plus-faq">
   <h2 id="plus-faq">{c.faqH}</h2>
   <div className="plus-faq-list">{c.faq.map(([q, a]) => <details key={q} className="plus-faq"><summary>{q}</summary><p>{a}</p></details>)}</div>
  </section>
 </main>;
}

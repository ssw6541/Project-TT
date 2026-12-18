import Link from 'next/link';
import type { Locale } from '@/lib/prototype';

// TANUKI TABLE Plus: a presentation-only introduction of a possible subscription. Nothing here can be bought, nothing is
// stored, the shown price is a planned launch price (fixed per language), no usage limit is decided, and every free feature stays free. The page is static text.
type Feature = { name: string; desc: string };
type Copy = {
 title: string; lead: string; notice: string; badge: string; soon: string; now: string; planned: string;
 freeName: string; freeDesc: string; freeItems: string[]; plusName: string; plusDesc: string; plusItems: string[]; price: string; priceNote: string; cta: string; ctaNote: string; startFree: string;
 compareH: string; feature: string; free: string; plus: string; rows: [string, string, string][];
 benefitsH: string; benefits: Feature[]; roadmapH: string; roadmap: string;
 faqH: string; faq: [string, string][]; tableCaption: string;
};

const ko: Copy = {
 title: 'TANUKI TABLE Plus', lead: '지금의 TANUKI TABLE을 더 깊이 즐기기 위한 월정액 서비스 구상을 소개합니다.',
 notice: '소개용 화면입니다. 현재 Plus는 판매하지 않으며, 결제와 구독은 불가능합니다. 지금 있는 기능은 모두 계속 무료입니다.',
 badge: '출시 예정', soon: '출시 예정', now: '제공 중', planned: '출시 예정',
 freeName: '무료 회원', freeDesc: '지금 바로 이용할 수 있는 기본 서비스', freeItems: ['X 게시물 큐레이션 작성·수정·삭제', '큐레이션 공개/비공개 선택과 공유', '프로필과 공개 프로필', '한국어·일본어·영어 화면', '공개 큐레이션 열람'],
 plusName: 'Plus 회원', plusDesc: '사업화 단계에서 제공할 예정인 확장 기능', plusItems: ['광고 제거', 'X 미식 콘텐츠 통합 탐색', '고급 콘텐츠 번역', '확장형 컬렉션 관리', '개인화 추천'],
 price: '₩4,900 / 월', priceNote: '출시 예정 요금입니다. 지금은 결제할 수 없고, 이용 한도는 정해지지 않았습니다.', cta: '구독하기', ctaNote: '출시 예정 · 현재는 구독할 수 없습니다', startFree: '무료로 둘러보기',
 compareH: '회원 등급별 기능 비교', tableCaption: '무료 회원과 Plus 회원의 기능 비교', feature: '기능', free: '무료 회원', plus: 'Plus 회원 (예정)',
 rows: [['큐레이션 작성·공개·공유', '제공 중', '계속 제공'], ['프로필·공개 프로필', '제공 중', '계속 제공'], ['3개 언어 화면', '제공 중', '계속 제공'], ['광고 제거', '해당 없음(현재 광고 없음)', '출시 예정'], ['X 미식 콘텐츠 통합 탐색', '—', '출시 예정'], ['고급 콘텐츠 번역', '—', '출시 예정'], ['확장형 컬렉션 관리', '—', '출시 예정'], ['개인화 추천', '—', '출시 예정']],
 benefitsH: 'Plus 혜택 후보', benefits: [
  { name: '광고 제거', desc: '앞으로 광고를 도입하게 되면 Plus 회원에게는 광고를 보여 주지 않는 방식을 구상합니다. 지금은 광고가 없습니다.' },
  { name: 'X 미식 콘텐츠 통합 탐색', desc: 'X의 미식 이야기를 한곳에서 찾아보는 기능입니다. X API 이용 계약이 필요해 아직 연결하지 않았습니다.' },
  { name: '고급 콘텐츠 번역', desc: '회원 콘텐츠를 다른 언어로 읽는 기능입니다. 현재는 화면 문구만 3개 언어이고, 콘텐츠 자동 번역은 없습니다.' },
  { name: '확장형 미식 컬렉션 관리', desc: '저장한 큐레이션을 주제별로 나누고 정리하는 기능입니다.' },
  { name: '개인화 미식 정보 추천', desc: '관심 토픽에 맞는 큐레이션을 추천하는 기능입니다.' }],
 roadmapH: '사업화 단계에서 필요한 것', roadmap: '본격적인 사업화에는 독립 도메인, X API 계약, 번역 API, 광고 서비스, 월정액 결제 시스템이 필요합니다. 이 과제에서는 어느 것도 도입하지 않았습니다.',
 faqH: '자주 묻는 질문', faq: [['지금 구독할 수 있나요?', '아니요. Plus는 아직 출시되지 않았고 결제 기능이 없습니다.'], ['무료 기능이 유료로 바뀌나요?', '아니요. 지금 제공 중인 기능은 계속 무료입니다. Plus는 새로운 확장 기능을 위한 구상입니다.'], ['가격은 얼마인가요?', '출시 예정 요금은 월 4,900원입니다. 언어별로 고정된 표시 가격이며 환율에 따라 바뀌지 않습니다. 지금은 결제할 수 없습니다.'], ['결제 정보나 개인정보를 더 수집하나요?', '이 화면에서는 아무것도 수집하지 않습니다.'], ['언제 출시되나요?', '출시 일정은 없습니다. 정해지면 이 페이지에 알리겠습니다.']],
};
const en: Copy = {
 title: 'TANUKI TABLE Plus', lead: 'A preview of a possible monthly subscription for enjoying TANUKI TABLE in more depth.',
 notice: 'This is an introduction only. Plus is not on sale, and subscribing or paying is not possible. Every feature that exists today stays free.',
 badge: 'Coming soon', soon: 'Coming soon', now: 'Available', planned: 'Coming soon',
 freeName: 'Free member', freeDesc: 'The basic service you can use right now', freeItems: ['Create, edit and delete X post curations', 'Public or private curations and sharing', 'Profile and public profile', 'Korean, Japanese and English screens', 'Browse public curations'],
 plusName: 'Plus member', plusDesc: 'Extended features planned for a commercial stage', plusItems: ['Ad-free', 'Unified discovery of food posts on X', 'Advanced content translation', 'Extended collection management', 'Personalized recommendations'],
 price: '$4.00 / month', priceNote: 'Planned launch price. You cannot pay now, and usage limits have not been decided.', cta: 'Subscribe', ctaNote: 'Coming soon · you cannot subscribe yet', startFree: 'Browse for free',
 compareH: 'Compare member tiers', tableCaption: 'Features of Free and Plus members', feature: 'Feature', free: 'Free member', plus: 'Plus member (planned)',
 rows: [['Create, publish and share curations', 'Available', 'Still included'], ['Profile and public profile', 'Available', 'Still included'], ['Three-language screens', 'Available', 'Still included'], ['Ad-free', 'N/A (no ads today)', 'Coming soon'], ['Unified discovery of food posts on X', '—', 'Coming soon'], ['Advanced content translation', '—', 'Coming soon'], ['Extended collection management', '—', 'Coming soon'], ['Personalized recommendations', '—', 'Coming soon']],
 benefitsH: 'Possible Plus benefits', benefits: [
  { name: 'Ad-free', desc: 'If ads are ever introduced, the idea is not to show them to Plus members. There are no ads today.' },
  { name: 'Unified discovery of food posts on X', desc: 'Find food stories from X in one place. It needs an X API agreement, so it is not connected yet.' },
  { name: 'Advanced content translation', desc: 'Read member content in another language. Today only the screen text is in three languages; content is not translated automatically.' },
  { name: 'Extended food collection management', desc: 'Organize saved curations by theme.' },
  { name: 'Personalized food recommendations', desc: 'Recommend curations that match the topics you care about.' }],
 roadmapH: 'What a commercial stage would need', roadmap: 'A real launch would need an independent domain, an X API agreement, a translation API, an ad service and a monthly payment system. None of them has been introduced in this project.',
 faqH: 'FAQ', faq: [['Can I subscribe now?', 'No. Plus has not launched and there is no payment feature.'], ['Will free features become paid?', 'No. Features available today stay free. Plus is an idea for new, extended features.'], ['How much will it cost?', 'The planned launch price is $4.00 a month. Prices are fixed per language and do not follow exchange rates. You cannot pay now.'], ['Do you collect payment or personal information here?', 'This page collects nothing.'], ['When will it launch?', 'There is no launch date. We will announce it on this page if one is set.']],
};
const ja: Copy = {
 title: 'TANUKI TABLE Plus', lead: 'TANUKI TABLEをより深く楽しむための、月額サービスの構想をご紹介します。',
 notice: '紹介用の画面です。Plusは現在販売しておらず、お支払いや登録はできません。今ある機能はすべて引き続き無料です。',
 badge: '近日公開予定', soon: '近日公開予定', now: '提供中', planned: '近日公開予定',
 freeName: '無料会員', freeDesc: '今すぐ使える基本サービス', freeItems: ['Xの投稿キュレーションの作成・編集・削除', 'キュレーションの公開／非公開と共有', 'プロフィールと公開プロフィール', '日本語・韓国語・英語の画面', '公開キュレーションの閲覧'],
 plusName: 'Plus会員', plusDesc: '事業化の段階で提供を予定している拡張機能', plusItems: ['広告の非表示', 'Xのグルメ投稿の統合検索', '高度なコンテンツ翻訳', '拡張コレクション管理', 'パーソナライズおすすめ'],
 price: '¥500 / 月', priceNote: '公開予定の料金です。現在はお支払いできず、利用上限は決まっていません。', cta: '登録する', ctaNote: '近日公開予定 · 現在は登録できません', startFree: '無料で見てみる',
 compareH: '会員ランクごとの機能比較', tableCaption: '無料会員とPlus会員の機能比較', feature: '機能', free: '無料会員', plus: 'Plus会員（予定）',
 rows: [['キュレーションの作成・公開・共有', '提供中', '引き続き提供'], ['プロフィール・公開プロフィール', '提供中', '引き続き提供'], ['3言語の画面', '提供中', '引き続き提供'], ['広告の非表示', '対象外（現在広告なし）', '近日公開予定'], ['Xのグルメ投稿の統合検索', '—', '近日公開予定'], ['高度なコンテンツ翻訳', '—', '近日公開予定'], ['拡張コレクション管理', '—', '近日公開予定'], ['パーソナライズおすすめ', '—', '近日公開予定']],
 benefitsH: 'Plusの特典候補', benefits: [
  { name: '広告の非表示', desc: '今後広告を導入する場合、Plus会員には表示しない形を考えています。現在、広告はありません。' },
  { name: 'Xのグルメ投稿の統合検索', desc: 'Xのグルメの話題を1か所で探せる機能です。X APIの契約が必要なため、まだ接続していません。' },
  { name: '高度なコンテンツ翻訳', desc: '会員のコンテンツを別の言語で読める機能です。現在は画面の文言だけが3言語で、コンテンツの自動翻訳はありません。' },
  { name: '拡張グルメコレクション管理', desc: '保存したキュレーションをテーマ別に整理する機能です。' },
  { name: 'パーソナライズおすすめ', desc: '関心のあるトピックに合うキュレーションをおすすめする機能です。' }],
 roadmapH: '事業化の段階で必要なもの', roadmap: '本格的な事業化には、独自ドメイン、X APIの契約、翻訳API、広告サービス、月額決済システムが必要です。この課題では、どれも導入していません。',
 faqH: 'よくある質問', faq: [['今すぐ登録できますか？', 'いいえ。Plusはまだ公開しておらず、決済機能もありません。'], ['無料機能が有料になりますか？', 'いいえ。今ある機能は引き続き無料です。Plusは新しい拡張機能の構想です。'], ['料金はいくらですか？', '公開予定の料金は月額500円です。言語ごとの固定表示価格で、為替レートでは変わりません。現在はお支払いできません。'], ['決済情報や個人情報を追加で集めますか？', 'この画面では何も収集しません。'], ['いつ公開されますか？', '公開日は未定です。決まればこのページでお知らせします。']],
};
const copy: Record<Locale, Copy> = { ko, en, ja };
const plusLabel: Record<Locale, string> = { ko: 'TANUKI TABLE Plus', ja: 'TANUKI TABLE Plus', en: 'TANUKI TABLE Plus' };
export const plusNavLabel = (locale: Locale) => plusLabel[locale];
export const plusTitle = (locale: Locale) => copy[locale].title;
export const plusDescription = (locale: Locale) => copy[locale].lead;

export function PlusView({ locale }: { locale: Locale }) {
 const c = copy[locale];
 return <main className="account-panel plus-page">
  <p className="plus-badge">{c.badge}</p>
  <h1>{c.title}</h1>
  <p className="policy-lead">{c.lead}</p>
  <p className="policy-notice" role="note">{c.notice}</p>

  <div className="plus-plans">
   <section className="plus-card" aria-labelledby="plan-free">
    <h2 id="plan-free">{c.freeName}</h2><p className="plus-sub">{c.freeDesc}</p>
    <p className="plus-price">{c.now}</p>
    <ul>{c.freeItems.map(x => <li key={x}>{x}</li>)}</ul>
    <Link className="button outline plus-btn" href={`/${locale}/explore`}>{c.startFree}</Link>
   </section>
   <section className="plus-card plus-card-featured" aria-labelledby="plan-plus">
    <h2 id="plan-plus">{c.plusName} <span className="plus-soon">{c.soon}</span></h2><p className="plus-sub">{c.plusDesc}</p>
    <p className="plus-price">{c.price}</p><p className="plus-pricenote">{c.priceNote}</p>
    <ul>{c.plusItems.map(x => <li key={x}>{x}</li>)}</ul>
    <button type="button" className="button dark plus-btn" disabled aria-describedby="plus-cta-note">{c.cta} · {c.soon}</button>
    <p id="plus-cta-note" className="plus-pricenote">{c.ctaNote}</p>
   </section>
  </div>

  <section className="policy-block" aria-labelledby="plus-compare">
   <h2 id="plus-compare">{c.compareH}</h2>
   <div className="plus-table-wrap" tabIndex={0} role="region" aria-labelledby="plus-compare">
    <table className="plus-table"><caption className="visually-hidden">{c.tableCaption}</caption>
     <thead><tr><th scope="col">{c.feature}</th><th scope="col">{c.free}</th><th scope="col">{c.plus}</th></tr></thead>
     <tbody>{c.rows.map(([f, a, b]) => <tr key={f}><th scope="row">{f}</th><td>{a}</td><td>{b}</td></tr>)}</tbody>
    </table>
   </div>
  </section>

  <section className="policy-block" aria-labelledby="plus-benefits">
   <h2 id="plus-benefits">{c.benefitsH}</h2>
   <ul className="plus-benefits">{c.benefits.map(b => <li key={b.name}><strong>{b.name}</strong> <span className="plus-soon">{c.planned}</span><p>{b.desc}</p></li>)}</ul>
  </section>

  <section className="policy-block" aria-labelledby="plus-roadmap">
   <h2 id="plus-roadmap">{c.roadmapH}</h2><p>{c.roadmap}</p>
  </section>

  <section className="policy-block" aria-labelledby="plus-faq">
   <h2 id="plus-faq">{c.faqH}</h2>
   {c.faq.map(([q, a]) => <details key={q} className="plus-faq"><summary>{q}</summary><p>{a}</p></details>)}
  </section>
 </main>;
}

import Link from 'next/link';
import type { Locale } from '@/lib/prototype';

export const policyPages = ['terms', 'privacy', 'contact'] as const;
export type PolicyPage = typeof policyPages[number];
export const POLICY_UPDATED = '2026-12-17';

type Block = { h: string; p?: string[]; li?: string[] };
type Doc = { title: string; lead: string; blocks: Block[] };
const E = '{email}';

// Every statement describes what the service really does today. The privacy policy follows the actual data flow:
// Supabase Auth (Google / X sign-in), the profiles, account_settings and curations tables, the avatars bucket,
// the session cookie, two local-storage keys, and the external services the pages load. No analytics, no ads.
const ko: Record<PolicyPage, Doc> = {
 terms: { title: '이용약관', lead: 'TANUKI TABLE(이하 "서비스")을 이용하기 전에 읽어 주세요. 서비스는 시범 운영 중인 개인 프로젝트입니다.', blocks: [
  { h: '1. 서비스 소개', p: ['X(구 트위터)에서 발견한 음식·식문화 게시물을 링크와 코멘트로 정리하고 공유하는 서비스입니다.', '커뮤니티, 미식 탐색, 토픽, 레시피 화면의 게시물은 "샘플 콘텐츠"이며 실제 회원의 게시물이 아닙니다.'] },
  { h: '2. 계정', p: ['Google 또는 X 계정으로 로그인합니다. 본인 계정으로 이루어진 이용은 본인의 책임입니다. 계정 정보의 처리는 개인정보처리방침을 따릅니다.'] },
  { h: '3. 회원 콘텐츠와 공개 범위', li: ['회원이 입력한 닉네임, 계정명, 자기소개, 프로필 이미지, 큐레이션 코멘트가 회원 콘텐츠입니다.', '큐레이션은 기본이 비공개이며, "다른 회원에게 공개"를 선택한 항목과 프로필 정보는 로그인하지 않은 방문자에게도 보이고 검색엔진에 노출될 수 있습니다.', '공개를 해제하거나 삭제하면 서비스에서는 즉시 보이지 않게 됩니다. 이미 X에 공유된 게시물, 검색엔진이나 브라우저에 저장된 사본은 서비스가 지울 수 없습니다.'] },
  { h: '4. X 게시물', p: ['서비스는 X 게시물의 본문과 이미지를 저장하지 않고, 링크와 X 공식 임베드로만 보여 줍니다. 게시물의 권리는 작성자에게 있으며 X의 이용약관과 정책이 적용됩니다. 서비스는 X와 제휴하거나 X의 보증을 받은 서비스가 아닙니다.'] },
  { h: '5. 금지 행위', li: ['타인의 저작권, 초상권, 개인정보 등 권리를 침해하는 행위', '불법·유해·허위 콘텐츠, 스팸, 타인 사칭', '서비스 운영을 방해하는 행위(과도한 요청, 취약점 악용 등)', '운영자의 동의 없는 자동화된 대량 수집'] },
  { h: '6. 콘텐츠 관리와 이용 제한', p: ['약관을 위반했거나 위반이 의심되는 콘텐츠는 비공개 또는 삭제할 수 있고, 반복 위반 시 이용을 제한할 수 있습니다. 신고와 이의 제기는 문의 페이지로 접수합니다.'] },
  { h: '7. 서비스 변경과 중단', p: ['시범 운영 중이므로 기능이 바뀌거나 중단될 수 있고, 데이터가 초기화될 수 있습니다. 중요한 변경은 서비스 화면을 통해 알립니다.'] },
  { h: '8. 광고와 결제', p: ['현재 서비스는 광고를 게재하지 않으며 결제 기능도 없습니다. 도입하게 되면 사전에 안내하고 이 약관과 개인정보처리방침을 먼저 개정합니다.'] },
  { h: '9. 책임의 제한', p: ['서비스는 무료로 "있는 그대로" 제공됩니다. 운영자의 고의 또는 중대한 과실이 없는 한, 서비스 이용으로 생긴 손해와 X, Google 등 외부 서비스의 장애에 대해 책임지지 않습니다.'] },
  { h: '10. 약관의 변경', p: ['약관을 바꾸면 이 페이지에 게시하고 시행일을 표시합니다.'] },
  { h: '11. 문의', p: ['서비스 문의와 신고는 문의 페이지를 이용해 주세요.', E] },
 ] },
 privacy: { title: '개인정보처리방침', lead: '서비스가 실제로 어떤 정보를 어떻게 다루는지 설명합니다. 아직 제공하지 않는 기능은 제공한다고 쓰지 않았습니다.', blocks: [
  { h: '1. 수집하는 정보', li: ['로그인할 때(Google 또는 X에서 받는 정보): 계정 식별자, 이메일(제공되는 경우), 표시 이름, 프로필 이미지 주소, X 계정명(X 로그인). 로그인과 계정 식별에만 쓰며 이메일은 서비스 화면에 표시하지 않습니다.', '프로필(회원이 입력): 닉네임, 계정명, 자기소개, 프로필 이미지. 첫 프로필은 소셜 계정의 이름과 X 계정명을 미리 채워 보여 주지만, 회원이 확인하고 저장한 경우에만 저장되고 공개됩니다.', '개인 설정(비공개): 화면 언어, 번역 언어, 자동 번역 여부. 본인만 볼 수 있습니다.', '큐레이션(회원이 입력): X 게시물 ID·주소·계정명, 코멘트, 토픽, 공개 여부, 작성·수정 시각. X 게시물의 본문은 저장하지 않습니다.', '접속 기록: IP 주소, 브라우저 정보, 요청 시각은 호스팅 사업자(Vercel, Cloudflare)가 운영과 보안을 위해 처리합니다. 서비스는 방문 분석 도구를 사용하지 않습니다.'] },
  { h: '2. 이용 목적', p: ['로그인, 프로필과 큐레이션 제공, 공개·비공개 구분, 서비스 보안과 안정적 운영에 사용합니다. 마케팅이나 광고 목적으로 사용하지 않습니다.'] },
  { h: '3. 보유 기간과 삭제', li: ['회원이 삭제하거나 계정이 삭제될 때까지 보관합니다.', '큐레이션 삭제·비공개 전환, 프로필 항목 수정, 프로필 이미지 삭제는 로그인 후 직접 할 수 있습니다.', '계정 삭제를 위한 자동 탈퇴 기능은 아직 제공하지 않습니다. 문의 페이지로 요청하시면 본인 확인 후 운영자가 계정과 프로필, 설정, 큐레이션, 프로필 이미지를 삭제합니다.', '호스팅 접속 기록은 각 사업자의 정책에 따라 보관됩니다.'] },
  { h: '4. 쿠키와 브라우저 저장소', li: ['로그인 세션 쿠키(Supabase, 자사 쿠키): 로그인 유지에 필요하며 로그아웃하면 삭제됩니다.', '브라우저 저장소: 샘플 화면의 반응·저장 목록·X 화면 열 배치를 이 브라우저에만 저장합니다. 서버로 전송하지 않습니다.', '광고, 분석, 추적 목적의 쿠키는 사용하지 않습니다.'] },
  { h: '5. 외부 서비스와 국외 처리', li: ['Supabase: 인증, 데이터베이스, 이미지 저장소. 서버는 한국(서울) 지역에 있습니다.', 'Vercel(공식 호스팅)과 Cloudflare(병행 테스트 호스팅): 전 세계 네트워크로 서비스를 제공합니다.', 'Google: 로그인, 그리고 글꼴(Google Fonts)을 불러올 때 IP 주소가 Google에 전달됩니다.', 'X: 로그인, 그리고 큐레이션의 "게시물 보기"를 눌렀을 때 X 공식 임베드 스크립트를 불러옵니다. 이때 X가 자사 정책에 따라 정보를 처리하며, 서비스는 "추적 안 함" 옵션을 요청합니다. X 공유 버튼은 누를 때 X의 작성 화면을 열 뿐 서비스가 대신 게시하지 않습니다.', '이 사업자들의 서버는 국외에 있을 수 있으며, 각 사업자의 개인정보 정책이 적용됩니다.'] },
  { h: '6. 공개되는 정보', p: ['공개 프로필(닉네임, 계정명, 자기소개, 프로필 이미지)과 공개로 설정한 큐레이션만 누구나 볼 수 있습니다. 이메일, 로그인 정보, 개인 설정, 비공개 큐레이션은 다른 사람에게 보이지 않습니다.'] },
  { h: '7. 이용자의 권리', li: ['열람·정정: 프로필 화면에서 직접 확인하고 수정할 수 있습니다.', '삭제: 큐레이션과 프로필 이미지는 직접 삭제할 수 있고, 계정 삭제는 문의 페이지로 요청합니다.', '처리 정지, 동의 철회, 그 밖의 개인정보 관련 요청도 문의 페이지로 접수합니다.'] },
  { h: '8. 안전성 확보 조치', p: ['데이터베이스의 행 단위 접근 정책으로 본인 데이터만 수정할 수 있게 하고, 비공개 항목은 본인에게만 보이게 합니다. 통신은 HTTPS로 암호화되며, 비밀 키는 브라우저나 저장소에 두지 않습니다.'] },
  { h: '9. 광고', p: ['현재 광고를 게재하지 않으며 광고 쿠키도 없습니다. 광고를 도입하기 전에 이 방침을 먼저 개정하고 필요한 동의 절차를 마련합니다.'] },
  { h: '10. 운영자와 개인정보 문의', p: ['개인정보의 처리와 열람·정정·삭제 요청은 아래 운영자가 접수하고 처리합니다. 운영자명은 이 페이지 상단에 표시됩니다.', E] },
  { h: '11. 방침의 변경', p: ['방침을 바꾸면 이 페이지에 게시하고 시행일을 표시합니다.'] },
 ] },
 contact: { title: '문의 안내', lead: '서비스 문의, 오류 신고, 콘텐츠 신고, 개인정보와 계정 삭제 요청을 접수합니다.', blocks: [
  { h: '문의 방법', p: [E] },
  { h: '직접 처리할 수 있는 것', li: ['프로필 수정, 프로필 이미지 삭제: 로그인 후 프로필 → 프로필 수정', '큐레이션 비공개 전환, 삭제: 로그인 후 큐레이션 화면'] },
  { h: '개인정보·계정 삭제 요청 시 알려 주실 내용', li: ['로그인에 사용한 방법(Google 또는 X)과 프로필 계정명', '요청 내용(열람, 정정, 삭제, 처리 정지 등)', '비밀번호, 인증 토큰 같은 비밀 정보는 보내지 마세요.'], p: ['본인 확인 후 처리하고 결과를 회신합니다.'] },
  { h: '콘텐츠 신고', p: ['권리를 침해하거나 부적절한 콘텐츠는 해당 페이지 주소와 사유를 알려 주세요. 확인 후 비공개 또는 삭제할 수 있습니다.'] },
 ] },
};

const ja: Record<PolicyPage, Doc> = {
 terms: { title: '利用規約', lead: 'TANUKI TABLE(以下「本サービス」)をご利用になる前にお読みください。本サービスは試験運用中の個人プロジェクトです。', blocks: [
  { h: '1. サービス概要', p: ['X(旧Twitter)で見つけた食と食文化の投稿を、リンクとコメントで整理して共有するサービスです。', 'コミュニティ、食を探す、トピック、レシピ画面の投稿は「サンプルコンテンツ」であり、実際の会員の投稿ではありません。'] },
  { h: '2. アカウント', p: ['GoogleまたはXのアカウントでログインします。ご自身のアカウントでの利用はご自身の責任となります。アカウント情報の取り扱いはプライバシーポリシーに従います。'] },
  { h: '3. 会員コンテンツと公開範囲', li: ['会員が入力したニックネーム、ユーザー名、自己紹介、プロフィール画像、キュレーションのコメントが会員コンテンツです。', 'キュレーションは初期状態で非公開です。「他のメンバーに公開」を選んだ項目とプロフィール情報は、ログインしていない訪問者にも表示され、検索エンジンに表示されることがあります。', '公開を解除または削除すると、本サービス上では直ちに表示されなくなります。すでにXで共有された投稿や、検索エンジン・ブラウザに保存されたコピーは、本サービスでは削除できません。'] },
  { h: '4. Xの投稿', p: ['本サービスはXの投稿の本文や画像を保存せず、リンクとX公式の埋め込みのみで表示します。投稿の権利は投稿者に帰属し、Xの利用規約とポリシーが適用されます。本サービスはXと提携しておらず、Xの承認を受けたものでもありません。'] },
  { h: '5. 禁止事項', li: ['他者の著作権、肖像権、個人情報などの権利を侵害する行為', '違法・有害・虚偽のコンテンツ、スパム、なりすまし', 'サービス運営を妨げる行為(過度なリクエスト、脆弱性の悪用など)', '運営者の同意のない自動化された大量収集'] },
  { h: '6. コンテンツ管理と利用制限', p: ['規約に違反した、または違反が疑われるコンテンツは非公開または削除することがあり、繰り返しの違反には利用を制限することがあります。通報や異議は問い合わせページから受け付けます。'] },
  { h: '7. サービスの変更・中断', p: ['試験運用中のため、機能の変更や中断、データの初期化を行うことがあります。重要な変更はサービス画面でお知らせします。'] },
  { h: '8. 広告と決済', p: ['現在、本サービスは広告を掲載せず、決済機能もありません。導入する場合は事前にお知らせし、本規約とプライバシーポリシーを先に改定します。'] },
  { h: '9. 責任の制限', p: ['本サービスは無料で「現状のまま」提供されます。運営者の故意または重大な過失がない限り、サービスの利用で生じた損害や、X、Googleなど外部サービスの障害について責任を負いません。'] },
  { h: '10. 規約の変更', p: ['規約を変更した場合は、このページに掲載し施行日を表示します。'] },
  { h: '11. お問い合わせ', p: ['サービスに関するお問い合わせや通報は、問い合わせページをご利用ください。', E] },
 ] },
 privacy: { title: 'プライバシーポリシー', lead: '本サービスが実際にどの情報をどのように扱うかを説明します。まだ提供していない機能を提供しているとは記載していません。', blocks: [
  { h: '1. 取得する情報', li: ['ログイン時(GoogleまたはXから受け取る情報): アカウント識別子、メールアドレス(提供される場合)、表示名、プロフィール画像のURL、Xのユーザー名(Xログイン)。ログインとアカウントの識別にのみ使用し、メールアドレスは画面に表示しません。', 'プロフィール(会員が入力): ニックネーム、ユーザー名、自己紹介、プロフィール画像。最初のプロフィールではソーシャルアカウントの名前とXのユーザー名を入力済みで表示しますが、会員が確認して保存した場合にのみ保存・公開されます。', '個人設定(非公開): 表示言語、翻訳言語、自動翻訳の設定。本人だけが見られます。', 'キュレーション(会員が入力): Xの投稿ID・URL・アカウント名、コメント、トピック、公開設定、作成・更新日時。Xの投稿本文は保存しません。', 'アクセス記録: IPアドレス、ブラウザ情報、リクエスト日時は、ホスティング事業者(Vercel、Cloudflare)が運営とセキュリティのために処理します。本サービスはアクセス解析ツールを使用しません。'] },
  { h: '2. 利用目的', p: ['ログイン、プロフィールとキュレーションの提供、公開・非公開の区別、セキュリティと安定した運営のために使用します。マーケティングや広告の目的には使用しません。'] },
  { h: '3. 保存期間と削除', li: ['会員が削除するか、アカウントが削除されるまで保管します。', 'キュレーションの削除・非公開化、プロフィール項目の修正、プロフィール画像の削除は、ログイン後にご自身で行えます。', 'アカウント削除の自動退会機能はまだ提供していません。問い合わせページから依頼いただければ、本人確認のうえ運営者がアカウント、プロフィール、設定、キュレーション、プロフィール画像を削除します。', 'ホスティングのアクセス記録は、各事業者のポリシーに従って保管されます。'] },
  { h: '4. Cookieとブラウザストレージ', li: ['ログインセッションCookie(Supabase、ファーストパーティ): ログインの維持に必要で、ログアウトすると削除されます。', 'ブラウザストレージ: サンプル画面の反応・保存リスト・X画面の列配置を、このブラウザ内にのみ保存します。サーバーには送信しません。', '広告、分析、トラッキング目的のCookieは使用しません。'] },
  { h: '5. 外部サービスと国外での処理', li: ['Supabase: 認証、データベース、画像ストレージ。サーバーは韓国(ソウル)リージョンにあります。', 'Vercel(公式ホスティング)とCloudflare(並行テスト用ホスティング): 世界中のネットワークでサービスを提供します。', 'Google: ログイン。また、フォント(Google Fonts)の読み込み時にIPアドレスがGoogleに送信されます。', 'X: ログイン。また、キュレーションで「投稿を表示」を押すとX公式の埋め込みスクリプトを読み込みます。その際Xが独自のポリシーに従って情報を処理し、本サービスは「トラッキングしない」オプションを要求します。Xでシェアするボタンは、押したときにXの投稿画面を開くだけで、本サービスが代わりに投稿することはありません。', 'これらの事業者のサーバーは国外にある場合があり、各事業者のプライバシーポリシーが適用されます。'] },
  { h: '6. 公開される情報', p: ['公開プロフィール(ニックネーム、ユーザー名、自己紹介、プロフィール画像)と、公開に設定したキュレーションのみ誰でも見られます。メールアドレス、ログイン情報、個人設定、非公開のキュレーションは他の人には表示されません。'] },
  { h: '7. 利用者の権利', li: ['閲覧・訂正: プロフィール画面でご自身で確認・修正できます。', '削除: キュレーションとプロフィール画像はご自身で削除でき、アカウントの削除は問い合わせページから依頼できます。', '処理の停止、同意の撤回、その他の個人情報に関するご依頼も問い合わせページで受け付けます。'] },
  { h: '8. 安全管理措置', p: ['データベースの行単位のアクセスポリシーにより本人のデータのみ変更でき、非公開の項目は本人にだけ表示されます。通信はHTTPSで暗号化され、秘密鍵はブラウザやリポジトリに置きません。'] },
  { h: '9. 広告', p: ['現在、広告は掲載しておらず、広告用のCookieもありません。広告を導入する前に、このポリシーを先に改定し、必要な同意手続きを整えます。'] },
  { h: '10. 運営者と個人情報のお問い合わせ', p: ['個人情報の取扱いおよび閲覧・訂正・削除のご依頼は、下記の運営者が受け付けて対応します。運営者名はこのページの上部に表示されます。', E] },
  { h: '11. ポリシーの変更', p: ['ポリシーを変更した場合は、このページに掲載し施行日を表示します。'] },
 ] },
 contact: { title: 'お問い合わせ', lead: 'サービスに関するお問い合わせ、不具合の報告、コンテンツの通報、個人情報とアカウント削除のご依頼を受け付けます。', blocks: [
  { h: 'お問い合わせ方法', p: [E] },
  { h: 'ご自身でできること', li: ['プロフィールの修正、プロフィール画像の削除: ログイン後、プロフィール → プロフィールを編集', 'キュレーションの非公開化、削除: ログイン後、キュレーション画面'] },
  { h: '個人情報・アカウント削除のご依頼時にお知らせいただく内容', li: ['ログインに使用した方法(GoogleまたはX)とプロフィールのユーザー名', 'ご依頼内容(閲覧、訂正、削除、処理の停止など)', 'パスワードや認証トークンなどの秘密情報は送らないでください。'], p: ['本人確認のうえ対応し、結果をご連絡します。'] },
  { h: 'コンテンツの通報', p: ['権利を侵害する、または不適切なコンテンツは、該当ページのURLと理由をお知らせください。確認のうえ、非公開または削除することがあります。'] },
 ] },
};

const en: Record<PolicyPage, Doc> = {
 terms: { title: 'Terms of Service', lead: 'Please read this before using TANUKI TABLE (the "Service"). The Service is a personal project in trial operation.', blocks: [
  { h: '1. About the Service', p: ['The Service lets you organize and share posts about food and food culture that you find on X (formerly Twitter), using a link and your own note.', 'Posts shown on the Community, Explore, Topics and Recipes screens are "sample content", not posts by real members.'] },
  { h: '2. Accounts', p: ['You sign in with a Google or X account. You are responsible for activity under your account. Account data is handled as described in the Privacy Policy.'] },
  { h: '3. Member content and visibility', li: ['Your nickname, username, bio, profile image and curation notes are member content.', 'Curations are private by default. Items you choose to share with other members, and your profile information, are visible to visitors who are not signed in and may appear in search engines.', 'When you make an item private or delete it, it stops being shown in the Service right away. Posts already shared on X, and copies stored by search engines or browsers, cannot be removed by the Service.'] },
  { h: '4. X posts', p: ['The Service does not store the text or images of X posts. It shows only a link and the official X embed. Rights in a post belong to its author, and X’s terms and policies apply. The Service is not affiliated with or endorsed by X.'] },
  { h: '5. Prohibited conduct', li: ['Infringing others’ copyright, portrait rights, privacy or other rights', 'Illegal, harmful or false content, spam, or impersonation', 'Interfering with the Service (excessive requests, exploiting vulnerabilities, etc.)', 'Automated bulk collection without the operator’s consent'] },
  { h: '6. Content management and restrictions', p: ['Content that violates these terms, or is suspected of doing so, may be made private or deleted, and repeated violations may lead to restricted use. Reports and objections are accepted on the Contact page.'] },
  { h: '7. Changes and suspension', p: ['Because the Service is in trial operation, features may change or stop and data may be reset. Important changes will be announced in the Service.'] },
  { h: '8. Ads and payments', p: ['The Service currently shows no ads and has no payment features. If either is introduced, we will announce it first and update these terms and the Privacy Policy beforehand.'] },
  { h: '9. Limitation of liability', p: ['The Service is provided free of charge and "as is". Unless the operator acts intentionally or with gross negligence, the operator is not liable for damage arising from use of the Service or for outages of external services such as X or Google.'] },
  { h: '10. Changes to these terms', p: ['If we change these terms, we will post them on this page and show the effective date.'] },
  { h: '11. Contact', p: ['For questions and reports, please use the Contact page.', E] },
 ] },
 privacy: { title: 'Privacy Policy', lead: 'This page explains what information the Service actually handles and how. It does not describe features that are not provided yet.', blocks: [
  { h: '1. Information we handle', li: ['When you sign in (received from Google or X): account identifier, e-mail (when provided), display name, profile image URL, and X username (X sign-in). It is used only for sign-in and identifying your account, and your e-mail is not shown anywhere in the Service.', 'Profile (entered by you): nickname, username, bio, profile image. For a first profile we pre-fill your social account’s name and X username, but they are saved and made public only after you confirm and save.', 'Private settings: interface language, translation language and auto-translate. Only you can see them.', 'Curations (entered by you): X post ID, URL and handle, your note, topic, public/private flag, created and updated times. The text of X posts is not stored.', 'Access records: IP address, browser information and request time are processed by the hosting providers (Vercel, Cloudflare) for operation and security. The Service uses no analytics tools.'] },
  { h: '2. Purposes', p: ['We use the information to sign you in, provide profiles and curations, separate public from private content, and keep the Service secure and running. We do not use it for marketing or advertising.'] },
  { h: '3. Retention and deletion', li: ['We keep information until you delete it or your account is deleted.', 'After signing in, you can delete a curation or make it private, edit your profile fields, and remove your profile image yourself.', 'An automatic account-deletion feature is not available yet. If you ask through the Contact page, the operator will verify your identity and delete your account, profile, settings, curations and profile image.', 'Hosting access records are kept according to each provider’s policy.'] },
  { h: '4. Cookies and browser storage', li: ['Sign-in session cookie (Supabase, first-party): needed to keep you signed in; removed when you sign out.', 'Browser storage: reactions, saved list and X column layout on the sample screens are stored only in your browser and are not sent to the server.', 'We do not use advertising, analytics or tracking cookies.'] },
  { h: '5. External services and processing abroad', li: ['Supabase: authentication, database and image storage. Its servers are in the South Korea (Seoul) region.', 'Vercel (official hosting) and Cloudflare (parallel test hosting): deliver the Service through global networks.', 'Google: sign-in, and your IP address is sent to Google when fonts (Google Fonts) are loaded.', 'X: sign-in, and when you press "Show post" on a curation the official X embed script is loaded. X then processes information under its own policy, and the Service requests the "do not track" option. The share button only opens X’s compose screen when you press it; the Service never posts for you.', 'These providers’ servers may be located abroad, and each provider’s privacy policy applies.'] },
  { h: '6. What is public', p: ['Only your public profile (nickname, username, bio, profile image) and curations you set to public are visible to everyone. Your e-mail, sign-in information, private settings and private curations are not shown to others.'] },
  { h: '7. Your rights', li: ['Access and correction: you can view and edit your profile yourself.', 'Deletion: you can delete curations and your profile image yourself; to delete your account, ask through the Contact page.', 'Requests to restrict processing, withdraw consent or other privacy requests are also accepted on the Contact page.'] },
  { h: '8. Security measures', p: ['Row-level access policies in the database let only you change your data and show private items only to you. Traffic is encrypted with HTTPS, and secret keys are never placed in the browser or the repository.'] },
  { h: '9. Advertising', p: ['The Service currently shows no ads and sets no advertising cookies. Before introducing ads, we will update this policy and set up any required consent.'] },
  { h: '10. Operator and privacy inquiries', p: ['Requests about personal information, including access, correction and deletion, are received and handled by the operator below. The operator name is shown at the top of this page.', E] },
  { h: '11. Changes to this policy', p: ['If we change this policy, we will post it on this page and show the effective date.'] },
 ] },
 contact: { title: 'Contact', lead: 'We accept questions, bug reports, content reports, and privacy and account-deletion requests.', blocks: [
  { h: 'How to contact us', p: [E] },
  { h: 'What you can do yourself', li: ['Edit your profile or remove your profile image: sign in, then Profile → Edit profile', 'Make a curation private or delete it: sign in, then the Curations screen'] },
  { h: 'What to include in a privacy or account-deletion request', li: ['How you sign in (Google or X) and your profile username', 'What you are asking for (access, correction, deletion, restriction, etc.)', 'Do not send secrets such as passwords or authentication tokens.'], p: ['We will verify your identity, handle the request and reply with the result.'] },
  { h: 'Reporting content', p: ['If content infringes rights or is inappropriate, tell us the page address and the reason. After review we may make it private or delete it.'] },
 ] },
};

const docs = { ko, ja, en } as const;
const meta = {
 ko: { updated: '시행일', pending: '문의용 이메일은 서비스를 정식으로 공개하기 전에 이 페이지에 게시됩니다. 그 전에는 아래 "직접 처리할 수 있는 것"을 이용해 주세요.', mail: '이메일', operator: '운영자', others: '다른 안내' },
 ja: { updated: '施行日', pending: 'お問い合わせ用のメールアドレスは、サービスを正式に公開する前にこのページに掲載します。それまでは、下記「ご自身でできること」をご利用ください。', mail: 'メール', operator: '運営者', others: 'その他のご案内' },
 en: { updated: 'Effective', pending: 'A contact e-mail address will be posted on this page before the Service is formally launched. Until then, please use "What you can do yourself" below.', mail: 'E-mail', operator: 'Operator', others: 'See also' },
} as const;

// Contact details come from the director through environment variables; none are invented here.
const contactEmail = () => (process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? '').trim();
const operatorName = () => (process.env.NEXT_PUBLIC_OPERATOR_NAME ?? '').trim();

export const policyTitle = (locale: Locale, page: PolicyPage) => docs[locale][page].title;

export function PolicyView({ locale, page }: { locale: Locale; page: PolicyPage }) {
 const doc = docs[locale][page], m = meta[locale], email = contactEmail(), operator = operatorName();
 return <main className="account-panel policy-page">
  <h1>{doc.title}</h1>
  <p className="policy-meta">{m.updated}: {POLICY_UPDATED}{operator && ` · ${m.operator}: ${operator}`}</p>
  <p className="policy-lead">{doc.lead}</p>
  {doc.blocks.map(b => <section key={b.h} className="policy-block"><h2>{b.h}</h2>
   {b.li && <ul>{b.li.map(x => <li key={x}>{x}</li>)}</ul>}
   {b.p?.map(x => x === E
    ? (email ? <p key={x}>{m.mail}: <a href={`mailto:${email}`}>{email}</a></p> : <p key={x} className="policy-notice">{m.pending}</p>)
    : <p key={x}>{x}</p>)}
  </section>)}
  <nav className="policy-others" aria-label={m.others}>{policyPages.filter(p => p !== page).map(p => <Link key={p} href={`/${locale}/${p}`}>{docs[locale][p].title}</Link>)}</nav>
 </main>;
}

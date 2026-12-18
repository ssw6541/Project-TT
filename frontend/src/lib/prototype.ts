import type { Locale } from '@/i18n/locales';
export type { Locale } from '@/i18n/locales';
export type Food = { id: string; country: string; name: Record<Locale,string>; tags: string[]; author: string; originalLanguage: Locale; original: string; translations: Record<Locale,string>; image: string; size?: [number, number] };
import extra from '@/content/extra-foods.json';
import { topics } from './routes';
export { topics };
export const labels: Record<Locale, Record<string,string>> = {
 ko:{home:'가정식',street:'길거리 음식',tradition:'전통 음식',dessert:'디저트',coffee:'커피와 차',noodles:'면 요리',bread:'빵과 곡물',seafood:'해산물',recipes:'레시피',travel:'미식 여행',japan:'일본',korea:'한국',china:'중국',taiwan:'대만',italy:'이탈리아',mexico:'멕시코',turkey:'튀르키예',usa:'미국',vietnam:'베트남',thailand:'태국',india:'인도',indonesia:'인도네시아',lebanon:'레바논',morocco:'모로코',ethiopia:'에티오피아',egypt:'이집트',france:'프랑스',spain:'스페인',greece:'그리스',portugal:'포르투갈',germany:'독일',peru:'페루',brazil:'브라질',argentina:'아르헨티나',georgia:'조지아',uk:'영국'},
 ja:{home:'家庭料理',street:'屋台グルメ',tradition:'伝統料理',dessert:'デザート',coffee:'コーヒーとお茶',noodles:'麺料理',bread:'パンと穀物',seafood:'海の幸',recipes:'レシピ',travel:'食の旅',japan:'日本',korea:'韓国',china:'中国',taiwan:'台湾',italy:'イタリア',mexico:'メキシコ',turkey:'トルコ',usa:'アメリカ',vietnam:'ベトナム',thailand:'タイ',india:'インド',indonesia:'インドネシア',lebanon:'レバノン',morocco:'モロッコ',ethiopia:'エチオピア',egypt:'エジプト',france:'フランス',spain:'スペイン',greece:'ギリシャ',portugal:'ポルトガル',germany:'ドイツ',peru:'ペルー',brazil:'ブラジル',argentina:'アルゼンチン',georgia:'ジョージア',uk:'イギリス'},
 en:{home:'Home cooking',street:'Street food',tradition:'Traditions',dessert:'Desserts',coffee:'Coffee & tea',noodles:'Noodles',bread:'Bread & grains',seafood:'Seafood',recipes:'Recipes',travel:'Food journeys',japan:'Japan',korea:'Korea',china:'China',taiwan:'Taiwan',italy:'Italy',mexico:'Mexico',turkey:'Türkiye',usa:'United States',vietnam:'Vietnam',thailand:'Thailand',india:'India',indonesia:'Indonesia',lebanon:'Lebanon',morocco:'Morocco',ethiopia:'Ethiopia',egypt:'Egypt',france:'France',spain:'Spain',greece:'Greece',portugal:'Portugal',germany:'Germany',peru:'Peru',brazil:'Brazil',argentina:'Argentina',georgia:'Georgia',uk:'United Kingdom'},
};
const items: [string,string,string,string,string,Locale,string,string,string,string[]][] = [
 ['japan','豚汁','돈지루','Tonjiru','Hana', 'ja','寒い日の豚汁。いつもの野菜をたっぷり入れました。','추운 날에는 채소를 듬뿍 넣은 따뜻한 돈지루 한 그릇.','A warm bowl of tonjiru, full of vegetables for a cold day.',['home','tradition']],
 ['korea','キムチチゲ','김치찌개','Kimchi jjigae','Soo','ko','오늘은 푹 익은 김치로 따뜻한 찌개를 끓였어요.','今日はよく熟したキムチで温かいチゲを作りました。','Today’s comforting stew starts with well-fermented kimchi.',['home','recipes']],
 ['china','家庭料理','중국 가정식','A home-cooked plate','Lin','en','A simple lunch, shared slowly around the table.','천천히 둘러앉아 나누는 소박한 점심입니다.','食卓を囲んでゆっくり分け合う、素朴なお昼ごはん。',['home','tradition']],
 ['taiwan','台湾の屋台','대만 길거리 음식','Taiwan street snacks','Mei','en','A little snack on the way home from the market.','시장에서 돌아오는 길에 만난 작은 간식.','市場からの帰り道に出会った小さなおやつ。',['street','travel']],
 ['italy','家庭のパスタ','집에서 만든 파스타','Pasta at home','Luca','en','A little pasta and a long conversation with friends.','친구들과 긴 이야기를 나누며 먹는 파스타.','友人との長いおしゃべりと、ひと皿のパスタ。',['home','noodles','recipes']],
 ['mexico','タコス','타코','Tacos to share','Sol','en','Tacos taste even better when everyone makes their own.','각자 취향대로 만들어 나누는 타코.','それぞれ好きな具をのせて楽しむタコス。',['street','travel']],
 ['turkey','トルコの朝食','튀르키예의 아침','A Turkish breakfast','Deniz','en','A slow breakfast with bread, tea and good company.','빵과 차, 좋은 사람들과 함께하는 느긋한 아침.','パンとお茶、そして大切な人たちとのゆっくりした朝。',['bread','coffee','tradition']],
 ['usa','バーベキュー','바비큐','A backyard barbecue','Alex','en','Something smoky and something fresh for the whole table.','온 식탁이 함께 즐기는 훈연 요리와 신선한 곁들임.','みんなで囲む、香ばしい料理と新鮮な付け合わせ。',['home','travel']],
];
const baseSizes: Record<string, [number, number]> = { japan: [879, 659], korea: [800, 600], china: [960, 475], taiwan: [960, 636], italy: [960, 960], mexico: [960, 720], turkey: [960, 962], usa: [960, 720] };
// One representative post per original country (landing gallery and country tiles).
export const foods: Food[] = items.map(([id,ja,ko,en,author,lang,original,tr1,tr2,tags]) => ({ id, country:id, name:{ko,ja,en}, tags, author, originalLanguage:lang, original, translations: lang === 'ja' ? {ja:original,ko:tr1,en:tr2} : lang === 'ko' ? {ko:original,ja:tr1,en:tr2} : {en:original,ko:tr1,ja:tr2}, image:`/food/${id}.jpg`, size: baseSizes[id] }));
// Operator-written example posts (author "TANUKI TABLE"): food-culture notes, no personal visits, ratings or activity.
// Photos are openly licensed (Wikimedia Commons), resized to WebP; credits live in food-credits.json.
export const extraFoods: Food[] = (extra as Omit<Food, 'author'>[]).map(f => ({ ...f, author: 'TANUKI TABLE', size: f.size as [number, number] }));

// Clearly labeled local prototype posts exercise text-only and multilingual layouts.
export const feedFoods:Food[]=[...foods,...extraFoods,{id:'sample-conversation',country:'korea',name:{ko:'식탁 이야기',ja:'食卓の話',en:'At the table'},tags:['home','tradition','travel'],author:'Minji Kim · Table Stories',originalLanguage:'ko',original:'집집마다 같은 음식도 만드는 방법이 조금씩 다르지요. 저는 할머니가 끓여 주시던 국을 떠올리면 계절과 함께 그날의 식탁이 생각나요.\n\n여러분의 식탁에는 어떤 음식이 자주 오르나요? 다른 나라의 비슷한 음식 이야기도 듣고 싶어요.',translations:{ko:'집집마다 같은 음식도 만드는 방법이 조금씩 다르지요. 저는 할머니가 끓여 주시던 국을 떠올리면 계절과 함께 그날의 식탁이 생각나요.\n\n여러분의 식탁에는 어떤 음식이 자주 오르나요? 다른 나라의 비슷한 음식 이야기도 듣고 싶어요.',ja:'同じ料理でも、家庭ごとに作り方が少しずつ違います。祖母のスープを思い出すと、その季節の食卓が浮かびます。\n\n皆さんの食卓によく並ぶ料理は何ですか？ほかの国の似た料理についても聞いてみたいです。',en:'Even familiar dishes can be different in every home. When I think of my grandmother’s soup, I remember the season and the table we shared.\n\nWhat appears often on your table? I would love to hear about similar dishes from other places, too.'},image:''}];

export const photoFoods: Food[] = feedFoods.filter(f => f.image);
export const countries: string[] = [...new Set(photoFoods.map(f => f.country))];

# 초기 콘텐츠와 이미지 기록 (2026-12-18)

## 1. 화면 조사 결과 (보강 전, 운영 Vercel)
| 화면 | 콘텐츠 | 진단 |
| --- | --- | --- |
| 랜딩 | 사진 8장(나라별 1장), 통계 "8 나라" | 디자인 완성도는 충분. 같은 8장이 모든 화면에 반복 |
| 커뮤니티(세계의 식탁) | 게시물 9개(사진 8, 글 1) | 스크롤 몇 번이면 끝. **콘텐츠 부족** |
| 탐색 | 8개, 나라 칩 8개 | 같은 8개 반복 |
| 토픽 상세 | 토픽당 1~3개(면 요리 1개) | 빈 화면에 가까움 |
| 레시피 | 2개 | 빈약 |
| X 화면 | 샘플 8개 반복 | 같은 게시물 반복 |
| 공개 큐레이션·공개 프로필 | 회원이 만든 실제 데이터 | 회원 수에 비례(운영자가 임의로 늘리지 않음) |
| 저장 목록 | 사용자가 저장한 것만 | 빈 상태 안내 있음(정상) |

**결론:** 카드 디자인·여백·정보 계층은 기존 디자인 시스템으로 충분했다. 밋밋함의 원인은 **콘텐츠 수량과 다양성 부족**(같은 8개 사진 반복)이었고, 기능 부족은 아니다. 따라서 UI 개편 없이 콘텐츠만 보강했다.

## 2. 추가한 콘텐츠
- 운영자 예제 게시물 **38개** (작성자 표기 "TANUKI TABLE", 모든 카드에 "샘플 콘텐츠 · 프로토타입" 표시 유지). 기존 9개와 합쳐 피드 47개, 사진 게시물 46개, 나라 8 → **24개**.
- 내용은 음식 문화 설명이며, 방문 후기·평점·좋아요 수·댓글 수 같은 가짜 활동은 만들지 않았다. 원문 1개 언어 + 운영자가 쓴 나머지 2개 언어 번역.
- 나라별: india 3, korea 3, vietnam 2, thailand 2, japan 2, china 2, taiwan 2, turkey 2, morocco 2, italy 2, france 2, mexico 2, indonesia 1, lebanon 1, ethiopia 1, egypt 1, spain 1, greece 1, peru 1, brazil 1, usa 1, argentina 1, georgia 1, uk 1
- 토픽별(중복 포함): tradition 16, home 14, street 13, bread 8, coffee 6, noodles 4, recipes 4, seafood 4, dessert 3
- 데이터 위치: `frontend/src/content/extra-foods.json` (DB 변경 없음, 기존 샘플 데이터 구조 재사용). 기존 회원 데이터는 건드리지 않았다.

## 3. 이미지 확보
- **AI 생성 이미지:** 사용 가능한 무료 생성 환경이 이 작업 환경에 없어 사용하지 않았다.
- **공개 라이선스(Wikimedia Commons):** API로 검색 → 라이선스가 CC0, Public domain, CC BY, CC BY-SA(2.0~4.0)이고 제한(Restrictions) 표기가 없는 파일만 선택 → 전부 육안 검토. 상업 이용·수정 모두 허용되는 라이선스만 썼다.
  - 육안 검토에서 제외: 식당 간판·상호가 보이는 사진, 상표가 있는 그릇·진열대, 맥주병, 지역이 맞지 않는 사진(키프로스 사진), 음식이 아닌 사진(칠판), 식당 이름이 파일명에 들어간 스시 사진 등 11건.
  - 크레딧 제목은 실제 방문 기록처럼 보이지 않도록 요리명으로 표기하고, 원본 파일 페이지 링크·작성자·라이선스를 그대로 표시한다(랜딩 하단 Photo credits). CC BY-SA 조건에 따라 "800px로 축소, WebP 변환"을 변경 사항으로 표시한다.
- 최적화: 폭 800px WebP(품질 72), 38장 합계 약 2.3 MB(장당 평균 약 60 KB). `next/image`의 지연 로딩, 대체 텍스트(요리명), 고정 가로세로 크기로 레이아웃 이동 방지. 사전 최적화한 WebP는 `unoptimized`로 제공해 Vercel 이미지 최적화 무료 한도를 쓰지 않는다.
- **실제 X 게시물:** 새로 추가하지 않았다. 유료 X API 없이 게시물 존재를 검증할 방법을 찾지 못했고, 운영 DB에 큐레이션을 넣으려면 운영자 계정 로그인이 필요하다. 실제 게시물은 기존 큐레이션 기능(링크 + 공식 임베드)으로 디렉터가 직접 추가하는 것이 맞다. 존재하지 않는 게시물·계정은 만들지 않았다.

## 4. 이미지 사용 기록
| 콘텐츠 | 원본 파일 | 작성자 | 라이선스 |
| --- | --- | --- | --- |
| `vietnam-pho` | [File:First bite of the pho in The Big Bowl.jpg](https://commons.wikimedia.org/wiki/File:First_bite_of_the_pho_in_The_Big_Bowl.jpg) | Andy Li | CC0 |
| `vietnam-banhmi` | [File:Banh mi - vietnamese bread - (cut out from flickr5607479129).jpg](https://commons.wikimedia.org/wiki/File:Banh_mi_-_vietnamese_bread_-_(cut_out_from_flickr5607479129).jpg) | Chris Conway, Hilleary Osheroff (flickr user "chrisandhilleary") | CC BY 2.0 |
| `thailand-padthai` | [File:Pad Thai at Good Catch Thai Urban Bistro, New Orleans.jpg](https://commons.wikimedia.org/wiki/File:Pad_Thai_at_Good_Catch_Thai_Urban_Bistro,_New_Orleans.jpg) | pelican | CC BY-SA 2.0 |
| `thailand-mango` | [File:Mango sticy rice (3859549574).jpg](https://commons.wikimedia.org/wiki/File:Mango_sticy_rice_(3859549574).jpg) | Dennis Wong from Hong Kong, Hong Kong | CC BY 2.0 |
| `india-thali` | [File:Darjeeling, India, Indian Thali meal.jpg](https://commons.wikimedia.org/wiki/File:Darjeeling,_India,_Indian_Thali_meal.jpg) | Vyacheslav Argenberg | CC BY 4.0 |
| `india-chai` | [File:Masala Chiya.jpg](https://commons.wikimedia.org/wiki/File:Masala_Chiya.jpg) | Gaurav Dhwaj Khadka | CC BY-SA 4.0 |
| `india-dosa` | [File:Masala Dosa and Vada.jpg](https://commons.wikimedia.org/wiki/File:Masala_Dosa_and_Vada.jpg) | Gannu03 | CC BY-SA 4.0 |
| `indonesia-nasigoreng` | [File:Gili Meno Island, Nasi goreng, Fried rice with juice, Indonesia.jpg](https://commons.wikimedia.org/wiki/File:Gili_Meno_Island,_Nasi_goreng,_Fried_rice_with_juice,_Indonesia.jpg) | Vyacheslav Argenberg | CC BY 4.0 |
| `japan-onigiri` | [File:Japanese rice balls (onigiri).jpg](https://commons.wikimedia.org/wiki/File:Japanese_rice_balls_(onigiri).jpg) | tednmiki | CC BY-SA 3.0 |
| `japan-matcha` | [File:Matcha chawan and wagashi at teahouse in Japanese garden.jpg](https://commons.wikimedia.org/wiki/File:Matcha_chawan_and_wagashi_at_teahouse_in_Japanese_garden.jpg) | Laitche | CC BY-SA 4.0 |
| `korea-bibimbap` | [File:Hot stone pot bibimbap with beef (Bulgogi dolsot bibimbap) - Kogi 2023-10-16.jpg](https://commons.wikimedia.org/wiki/File:Hot_stone_pot_bibimbap_with_beef_(Bulgogi_dolsot_bibimbap)_-_Kogi_2023-10-16.jpg) | Andy Li | CC0 |
| `korea-tteokbokki` | [File:Korean.snacks-Tteokbokki-08.jpg](https://commons.wikimedia.org/wiki/File:Korean.snacks-Tteokbokki-08.jpg) | by jetalone (flickr) | CC BY 2.0 |
| `korea-kimjang` | [File:Triple White Kimchi 05.jpg](https://commons.wikimedia.org/wiki/File:Triple_White_Kimchi_05.jpg) | korea.net | CC BY-SA 2.0 |
| `china-jiaozi` | [File:Mushroom pork dumplings for lunch.jpg](https://commons.wikimedia.org/wiki/File:Mushroom_pork_dumplings_for_lunch.jpg) | Geoffreyrabbit | CC BY-SA 4.0 |
| `china-lamian` | [File:Lamian Noodle Soup.jpg](https://commons.wikimedia.org/wiki/File:Lamian_Noodle_Soup.jpg) | PenPineapplePinniped | CC0 |
| `taiwan-bubbletea` | [File:Pearl Milk Tea in Chun Shui Tang.jpg](https://commons.wikimedia.org/wiki/File:Pearl_Milk_Tea_in_Chun_Shui_Tang.jpg) | Battlesnake1 | CC0 |
| `taiwan-beefnoodle` | [File:Taiwanese Beef Noodle Soup.jpg](https://commons.wikimedia.org/wiki/File:Taiwanese_Beef_Noodle_Soup.jpg) | Jjj84206 | CC BY-SA 4.0 |
| `turkey-baklava` | [File:Baklava - Turkish special, 80-ply.JPEG](https://commons.wikimedia.org/wiki/File:Baklava_-_Turkish_special,_80-ply.JPEG) | Kultigin | Public domain |
| `turkey-simit` | [File:Simit-2x.JPG](https://commons.wikimedia.org/wiki/File:Simit-2x.JPG) | Unknown | CC BY-SA 3.0 |
| `lebanon-mezze` | [File:Mezze platter.jpg](https://commons.wikimedia.org/wiki/File:Mezze_platter.jpg) | Shreya13jain | CC BY-SA 4.0 |
| `morocco-tagine` | [File:Tajines in a pottery shop in Morocco.jpg](https://commons.wikimedia.org/wiki/File:Tajines_in_a_pottery_shop_in_Morocco.jpg) | Jafri Ali | CC BY-SA 4.0 |
| `morocco-tea` | [File:Moroccan Mint Tea - 1.jpg](https://commons.wikimedia.org/wiki/File:Moroccan_Mint_Tea_-_1.jpg) | Sarkar Sayantan | CC BY-SA 4.0 |
| `ethiopia-injera` | [File:Ethiopian fasting platter.jpg](https://commons.wikimedia.org/wiki/File:Ethiopian_fasting_platter.jpg) | Jbinthecity | CC0 |
| `egypt-koshari` | [File:Egyptian food Koshary.jpg](https://commons.wikimedia.org/wiki/File:Egyptian_food_Koshary.jpg) | Dina Said | CC BY-SA 4.0 |
| `italy-pizza` | [File:Margherita Originale.JPG](https://commons.wikimedia.org/wiki/File:Margherita_Originale.JPG) | Mario56 | CC BY-SA 3.0 |
| `italy-espresso` | [File:Gray espresso cup with amaretto.jpg](https://commons.wikimedia.org/wiki/File:Gray_espresso_cup_with_amaretto.jpg) | Friedrich Haag | CC BY-SA 4.0 |
| `france-croissant` | [File:Croissants au beurre (18953292873).jpg](https://commons.wikimedia.org/wiki/File:Croissants_au_beurre_(18953292873).jpg) | Herry Wibisono (herryway) | CC0 |
| `france-ratatouille` | [File:Ratatouille.jpg](https://commons.wikimedia.org/wiki/File:Ratatouille.jpg) | Marcus Guimarães | CC BY 2.0 |
| `spain-paella` | [File:Paella de fruit de mer.jpg](https://commons.wikimedia.org/wiki/File:Paella_de_fruit_de_mer.jpg) | Wilfredo Rodríguez (Wilfredor) | CC0 |
| `greece-salad` | [File:Flickr - cyclonebill - Græsk salat.jpg](https://commons.wikimedia.org/wiki/File:Flickr_-_cyclonebill_-_Gr%C3%A6sk_salat.jpg) | cyclonebill | CC BY-SA 2.0 |
| `mexico-mole` | [File:Mole Poblano.jpg](https://commons.wikimedia.org/wiki/File:Mole_Poblano.jpg) | Melissa Doroquez | CC BY-SA 2.0 |
| `mexico-elote` | [File:Elote asándose.jpg](https://commons.wikimedia.org/wiki/File:Elote_as%C3%A1ndose.jpg) | ProtoplasmaKid | CC BY-SA 3.0 |
| `peru-ceviche` | [File:Ceviche del Perú.jpg](https://commons.wikimedia.org/wiki/File:Ceviche_del_Per%C3%BA.jpg) | No machine-readable author provided. Manuel González Olaechea assumed (based on copyright claims). | CC BY 3.0 |
| `brazil-feijoada` | [File:Feijoada à brasileira -02.jpg](https://commons.wikimedia.org/wiki/File:Feijoada_%C3%A0_brasileira_-02.jpg) | Bradleyzm | CC BY-SA 4.0 |
| `usa-chowder` | [File:Bread Bowl & Clam Chowder Soup (29842842338).jpg](https://commons.wikimedia.org/wiki/File:Bread_Bowl_%26_Clam_Chowder_Soup_(29842842338).jpg) | Prayitno / Thank you for (12 millions +) view from Los Angeles, USA | CC BY 2.0 |
| `argentina-empanadas` | [File:Empanadas salteñas (al paso).jpg](https://commons.wikimedia.org/wiki/File:Empanadas_salte%C3%B1as_(al_paso).jpg) | Leonardovillada | CC BY-SA 4.0 |
| `georgia-khachapuri` | [File:Making of Adjarian Khachapuri (2).jpg](https://commons.wikimedia.org/wiki/File:Making_of_Adjarian_Khachapuri_(2).jpg) | Aleksandr Zykov | CC BY-SA 2.0 |
| `uk-fishandchips` | [File:Fish and chips plate with peas.jpg](https://commons.wikimedia.org/wiki/File:Fish_and_chips_plate_with_peas.jpg) | Grendelkhan | CC BY-SA 4.0 |

## 5. 비교 화면
`docs/screenshots/content/`: `before-topic-noodles.png` / `after-topic-noodles.png` (면 요리 1 → 5개), `before-explore-mobile.png` / `after-explore-mobile.png`, `settings-signed-in-ko.png`, `plus-price-ja.png`.

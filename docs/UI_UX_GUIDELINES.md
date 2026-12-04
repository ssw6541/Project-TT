# UI/UX — TT-DEV-02 프로토타입

확정 방향: 미식 매거진의 여백과 편집형 타이포그래피, 세계의 식탁과 상호 존중을 강조한다. 랜딩과 실용적인 커뮤니티 피드는 동일한 의미 기반 토큰을 공유한다. `frontend/src/app/globals.css`의 ivory #FAF9F6, white #FFFFFF, soft gray #E8E4DE, tanuki brown #967452, charcoal #292724, forest green #849578 및 의미 토큰을 사용한다.

구현: 반응형 헤더, 검색, 토픽, 카드, 버튼, 선택, 메뉴, 모달, 드로어, 빈 상태 및 토스트. 모션은 CSS 기반이며 reduced-motion을 지원한다. Google Fonts의 Noto Sans KR/JP와 Inter를 UI 글꼴로 사용하며 네트워크가 차단되면 시스템 글꼴로 대체된다. 세리프는 편집 제목에 사용한다.

`frontend/public/tanuki-editorial.png`는 AI로 생성한 교체 가능한 프로토타입 타누키 일러스트이며 랜딩의 X 안내에 작게 사용한다. 국적에 따른 캐릭터 강제는 없다. 음식 사진은 Wikimedia Commons에서 가져온 실제 사진이며 원본, 저작자 및 CC 라이선스는 `frontend/src/food-credits.json`과 랜딩 하단에 표시한다. 사진을 샘플 게시물에 배치했으며 실제 작성자 또는 이용자 사진으로 주장하지 않는다. 상업적 출시 전 각 이미지의 라이선스·변경 사항 표기와 적합성을 재검토한다.

ko/ja/en 경로와 샘플 데이터는 분리되어 있다. 토픽 팔로우·정렬·숨김, 좋아요·북마크는 로컬 프로토타입 상태다. 번역문과 원문은 미리 작성한 예시이며 실제 번역·언어 감지 또는 제공자 출처를 표시하지 않는다. X는 원문을 복제하지 않은 명시적 예시이고 공식 임베드와 실제 개별 게시물 연결은 미구현이다. 서비스 정책·인증·서버 저장은 준비 중이다.

PC 3열, 태블릿 축소 사이드바, 모바일 하단 내비게이션을 CSS로 구성했다. 화면 크기별 전체 시각 검증과 키보드 포커스 관리·모달 접근성, 요청 중 로딩 상태 및 자동화 스크린샷은 후속 확인이 필요하다. 캐릭터·사진·카피·색상 및 레이아웃은 디렉터 검수 후 조정할 수 있다.


## TT-DEV-02B 방향

랜딩은 음식 사진과 검색·토픽 중심 진입 허브이며 핵심 X 화면은 데스크톱 3열과 모바일 단일 피드다. X 검색 링크는 개별 원문 링크가 아니다. 언어 목록은 frontend/src/i18n/locales.ts에서 관리하며 새 언어의 번역은 별도 작성해야 한다. 이미지와 카피는 디렉터 검수 전이다.

## 다중 타임라인 추가
/x의 단일/덱 컬럼 설정은 브라우저에만 저장된다. X 공개 리스트는 미연결 상태이며 X 샘플 링크는 검색 링크다. 샘플에는 작성 시각이 없어서 최신순은 샘플 배열 순서다. 전체 콘텐츠 필터와 모바일 필터는 프로토타입이며 실제 데이터 및 접근성 검증이 필요하다.

Google Fonts: Noto Sans KR/JP 및 Noto Sans는 언어별로 선택해 불러오고 Inter는 UI, Newsreader는 편집 제목에 사용한다. 각각 SIL Open Font License 1.1이며 상업적 사용을 포함한 사용이 가능하고 폰트 재배포·수정 시 라이선스 조건을 확인해야 한다. 원문: https://github.com/google/fonts/tree/main/ofl/notosanskr , https://github.com/google/fonts/tree/main/ofl/notosansjp , https://github.com/google/fonts/tree/main/ofl/notosans , https://github.com/google/fonts/tree/main/ofl/inter , https://github.com/google/fonts/tree/main/ofl/newsreader . Google Fonts 접근이 막히면 시스템 글꼴로 대체된다.

## 공통 앱 셸
서비스 경로는 언어별 상위 레이아웃의 AppFrame과 AppShell에서 헤더·검색·언어 선택·내비게이션을 공유한다. X 단일 보기는 일반 내비게이션, 데스크톱 덱 보기는 같은 항목의 아이콘 내비게이션을 사용하고 모바일에서는 상단 메뉴와 하단 이동을 사용한다. 랜딩은 기존 전용 헤더를 유지한다. 덱과 관심 설정은 브라우저 로컬 상태이며 실제 회원 설정은 구현되지 않았다.

## Professional App Shell 및 반경 기준
내부 화면은 아이보리·딥그린 기반 전역 헤더, 서비스 아이콘 레일, 보조 탐색, 본문 및 필요한 우측 패널을 사용한다. 데스크톱 덱은 보조 탐색을 감추고 같은 메뉴를 레일에서 제공한다. X 단일 보기의 기존 필터는 넓은 화면에서 우측 분할 패널이며 모바일에서는 기존 인라인 필터를 유지한다. 연결되는 패널 경계는 직선으로 맞추고 독립 오버레이는 6~8px, 버튼·입력과 선택 상태는 4~6px를 기본으로 한다. CSS 반경 토큰은 none 0, xs 2, sm 4, md 6, lg 8, xl 12, full 9999px이다. 원형은 아바타 등 필요한 요소에만 사용한다. 랜딩의 편집형 아치 사진은 유지한다. Slack의 탐색 레일과 사이드바 구분을 참고했다: https://slack.com/help/articles/212596808-Adjust-your-sidebar-preferences .

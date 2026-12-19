# Milkis Original — 제품 광고 콘셉트
- 정적 HTML/CSS 기반 반응형 랜딩 페이지입니다. 빌드 과정 없이 GitHub Pages에서 동작합니다.
- 상품별 광고는 새 디렉터리에 구성하세요. index.html의 상품명, 문구, 구매 링크, 제품 정보를 바꾸고 style.css의 변수 및 색상을 새 상품에 맞게 조정합니다. assets 폴더에는 해당 상품 이미지(광고 연출/실물)를 구별하여 넣습니다.
- 판매 가격·재고 등 변동 정보는 판매처 링크로 확인하도록 설계했습니다.
- 출처: [공식 제품 정보](https://mall.lottechilsung.co.kr/product-detail?productNo=138220704), [롯데칠성음료 2024년 보도자료](https://company.lottechilsung.co.kr/kor/company/news/view.do?detailsKey=1349&f=&q=)
- 설계 참고: [스프라이트](https://www.coca-cola.com/kr/ko/brands/sprite), [환타](https://www.coca-cola.com/kr/ko/brands/fanta). 레이아웃과 문구는 독립적으로 제작했습니다.
- 비공식 디자인 콘셉트이며 상품명 및 상표는 해당 권리자에게 귀속됩니다.

## v2 — 인터랙티브 캠페인
- 대형 브랜드 타이포그래피, 제품 부유 모션, 기포 연출과 커서 패럴랙스.
- 스크롤 진행에 연결된 3장면 sticky scrollytelling, 이미지 크로스페이드, 챕터 직접 이동 및 메뉴 진행 상태.
- CSS/브라우저 기본 JS만 사용. 외부 애니메이션 CDN 의존성 없음. 동작 줄이기 설정 및 자바스크립트 비사용 시에도 콘텐츠를 표시합니다.
- 추가 레퍼런스: [La Revoltosa](https://www.cssdesignawards.com/sites/la-revoltosa/50143/), [Epione Signature Series](https://www.cssdesignawards.com/sites/epione-signature-series/50784/), [Driscoll's Berries](https://www.cssdesignawards.com/sites/driscolls-berries/47770/), [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/). 스크롤 연출 원칙만 참고한 독립 구현입니다.
- v2.1: 실제 브라우저에서 확인된 세로 제품 이미지의 그리드 높이 확장 문제를 수정하고, 투명 제품 이미지의 크기를 표시 프레임에 고정했습니다.

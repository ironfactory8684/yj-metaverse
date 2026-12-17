# 구읍뱃터와 영종하늘도시

[지역별 안내](README.md) · [프로젝트 홈](../../README.md)

## 구읍뱃터 은하수로

[구읍뱃터에서 시작](http://127.0.0.1:8092/?port). V 또는 거리 보기 버튼으로 상가 입구, 어시장, 광장, 바다 순으로 이동한다. 화면을 드래그해 사방을 살피고 W, 가속 버튼 또는 Esc로 주행에 복귀한다. 게임 내 3D 시점이며 파노라마 사진을 전송하지 않는다.

2026년 12월 16일 확인한 네이버 거리뷰의 다음 지점은 모두 2026년 3월 촬영분이 최신으로 표시됐다.

- [진입도로와 양측 상가](https://map.naver.com/p/search/구읍뱃터어시장?c=15.00,0,0,0,adh&p=sQA9WM71OiVRrLYHOV4lLA,88.94,10,80,Float)
- [상가 횡단보도와 동쪽 해안](https://map.naver.com/p/search/구읍뱃터어시장?c=15.00,0,0,0,adh&p=LUVvcHQtYcWqdZIMt-f_rg,83.72,10,80,Float)
- [은하수광장과 바다](https://map.naver.com/p/search/구읍뱃터어시장?c=15.00,0,0,0,adh&p=UgW5WgRbUZibwCVYvybP2w,83.72,10,80,Float)

src/regions/harbor.js는 관찰한 상가 순서와 주요 간판 문구, 도로 폭 변화, 광장 파도 조형물을 수작업으로 재구성한다. 상호는 촬영일 당시 표기를 참고했고 글꼴, 색상과 위치, 점포 내부, 구조물 치수, 해안선 주변 시설과 원경은 근사치다. assets/textures/waterfront.png는 생성한 외벽과 쇼윈도 재질이다. 현행 업체 목록이나 측량 자료로 쓸 수 없다. 기존 지도 경로는 유지하며 이 구간의 3D 도로 및 일부 건물은 별도 모델로 대체한다.

## 영종하늘도시 중심상가

[자연대로에서 시작](http://127.0.0.1:8092/?city). 영종하늘도시 중심에서 V 또는 거리 보기 버튼으로 비젼프라자 II, 스카이가든, 그랜드블루, 상가 뒷길, 하늘별빛로65번길, 하늘중앙로를 차례로 둘러본다. 드래그로 시선을 바꾸고 W, 가속 버튼 또는 Esc로 차량에 복귀한다.

아래 네이버 거리뷰에서 확인 당시 최신으로 표시된 2026년 3월 촬영분을 참고했다.

- [자연대로 비젼프라자 II 앞과 맞은편](https://map.naver.com/p/search/영종하늘도시%20비젼프라자2?c=15.00,0,0,0,adh&p=ZQ5w_a9AqrEs3VOtJvslvA,31.25,10,80,Float)
- [그랜드블루 호텔 앞](https://map.naver.com/p/search/영종하늘도시%20비젼프라자2?c=15.00,0,0,0,adh&p=CAZlQrl55qctWyQ8dj2iMg,31.25,10,80,Float)
- [상가 이면도로](https://map.naver.com/p/search/영종하늘도시%20비젼프라자2?c=15.00,0,0,0,adh&p=goADwhfJTbV2tOSgLmcOzw,-13.94,10,80,Float)
- [하늘별빛로65번길 교차로](https://map.naver.com/p/search/영종하늘도시%20비젼프라자2?c=15.00,0,0,0,adh&p=knQ6UCLWOYnnosMBH7Cu3Q,-41.77,10,80,Float)
- [광장과 공사 펜스](https://map.naver.com/p/search/영종하늘도시%20비젼프라자2?c=15.00,0,0,0,adh&p=CGMSYGck2syM4XbWBwzURg,114.5,10,80,Float)
- [하늘중앙로 상가](https://map.naver.com/p/search/영종하늘도시%20비젼프라자2?c=15.00,0,0,0,adh&p=e6yTteN0uLz5S8nlQy1spQ,70.46,10,80,Float)

src/regions/district.js의 상세 모델은 자연대로 약 250m 구간과 인근 상가 일부에 적용된다. assets/textures/skycity.png는 새로 생성한 창문과 쇼윈도 재질이다. 실제 거리뷰 사진은 포함하지 않았다. 눈에 보이는 상호는 촬영 시점의 표기를 참고하고 판독이 어려운 곳은 업종명 등으로 재구성했다. 개별 세입자 위치와 영업 여부, 건축물 치수 및 보도 폭은 보증하지 않는다. src/map/district-roads.js에서 OSM 기반 도로의 일부 폭과 명칭을 보정하고 광장 쪽 길을 연결한다. 실제 길 안내에 사용하지 않는다.

서버 실행 후 `node tests/browser/city-test.cjs`로 6개 시점과 주행 복귀를 점검한다. `node tests/browser/waterfront-test.cjs`는 구읍뱃터 회귀 테스트다.

[지도와 자동차 조작](../actions/drive.md) · [거리 경관 출처](../reference.md)

## 영종하늘도서관

[정문](https://yj-metaverse.vercel.app/?library) · [1층 어린이자료실](https://yj-metaverse.vercel.app/?library&inside) · [2층 종합자료실](https://yj-metaverse.vercel.app/?library&inside&floor=2)

전체 지도에서 영종하늘도서관을 선택하고 정문까지 걷거나 E로 입장한다. 1층에는 어린이 서가와 북카페가 있고 2층에는 종합자료실과 디지털 코너, 열람석이 있다. F로 올라가고 G로 내려온다. 서가나 열람석 가까이에서 Q를 누르면 게임용으로 작성한 짧은 동화, 소설, 시, 산문을 읽을 수 있다. 모바일에서는 화면의 입장, 층 이동, 책 읽기 버튼을 사용한다.

[도서관 공식 시설현황과 층별 평면도](https://incheonlib.go.kr/yjs/conts/view.do?mnidx=503)와 [인천광역시교육청 마을교육자원지도](https://edu-i.ice.go.kr/cmm/fms/FileDown.do?atchFileId=FILE_000000000106225&bbsId=BBSMSTR_000000004169&fileSn=1&nttId=103674&trgetId=SYSTEM_DEFAULT_BOARD)를 참고했다. 실내 동선과 크기, 가구는 게임용으로 단순화했고 업무 공간과 세미나실은 입구만 표현했다.

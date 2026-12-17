# 영종 드라이브

Node.js 22 이상에서 `npm ci`, `npm run build`, `npm start` 후 http://127.0.0.1:8092 을 연다.
기존 가상 순환 코스는 /loop.html 에서 실행한다.

## 프로젝트 구조

모든 실행 명령은 프로젝트 루트 기준이다.

| 경로 | 내용 |
| --- | --- |
| `index.html`, `loop.html` | 메인 게임과 순환 코스 진입점 |
| `src/game.js`, `src/loop.js` | 게임 실행 및 화면 제어 |
| `src/player/`, `src/network/` | 캐릭터, 조작, 멀티플레이 클라이언트 |
| `src/map/`, `src/regions/`, `src/landmarks/` | 지도, 도로, 지역별 풍경과 주요 시설 |
| `src/airport/`, `src/transport/` | 공항, 공항철도, 레일바이크와 교량 |
| `assets/data/`, `assets/textures/` | 지도 JSON과 게임용 텍스처 |
| `pedestrian/` | 캐릭터 모델과 애니메이션 생성 도구 |
| `server/`, `api/` | 로컬 서버, 공유 상태와 Vercel 진입점 |
| `scripts/` | 빌드 및 지도 데이터 추출 |
| `tests/unit/`, `tests/browser/` | 단위 테스트와 Chrome 시나리오 |
| `tests/` | 도로 연결, 교량 병합과 서버 간 동기화 검사 |
| `dist/`, `artifacts/screenshots/` | 배포용 빌드와 로컬 화면 캡처 |

## 함께 접속하기

서버를 켜 두고 같은 네트워크의 다른 기기에서 시작 로그에 표시된 LAN 주소에 접속한다. 접속 인원은 본인을 포함한 연결된 게임 탭 수다. 방문객 번호는 연결마다 새로 부여한다. 같은 공간에서 주변 110m 이내의 방문객을 표시한다. Vercel은 서울 리전에서 Runtime Cache로 서버 간 위치, 탑승 정보와 인원을 공유한다. 최초 연결과 서버 간 이동은 짧은 동기화 지연이 있다. 비정상 종료된 서버의 마지막 정보는 약 10초 뒤 만료한다. 자체 호스팅에서 여러 서버를 쓸 때는 각 서버에 같은 전용 Redis 주소를 YJ_REDIS_URL로 설정한다.

[하늘체육공원](https://yj-metaverse.vercel.app/?sports) · [텐트캠핑장](https://yj-metaverse.vercel.app/?camp) · [제방 입구](https://yj-metaverse.vercel.app/?seawall)

하늘달빛로 주변의 운동장과 큰말로 주변의 텐트 구역은 도로와 시설 주소를 기준으로 배치했다. 트랙 레인, 텐트 수와 내부 배치는 체험용 근사치다. 제방에서 E 또는 화면 버튼으로 담을 넘고 바다 쪽 끝에서 같은 버튼으로 앉거나 일어선다.


## 공개 소스와 배포

직접 작성한 코드는 ISC 라이선스를 따른다. 지도 데이터는 아래 ODbL 조건을 따르며 외부 모델과 라이브러리는 각각의 원래 조건을 따른다. Mixamo 캐릭터 원본과 가공 모델은 저장소에 포함하지 않는다. 빌드 시 Three.js r170 예제의 Michelle과 Xbot을 내려받아 해시를 확인한 뒤 동작을 적용한다. 다운로드에 실패하면 기본 캐릭터로 실행한다.

Vercel은 `dist`의 정적 파일과 `api/live.js`의 WebSocket 서버를 사용한다. 로컬 서버를 켜고 `npm run test:multiplayer`로 Chrome 두 창에서 동승을 확인한다.

## 걷기와 레일바이크

기본 화면은 [씨사이드파크 승강장](http://127.0.0.1:8092/) 앞 도보 시점이다. W/S로 앞뒤 이동, A/D로 회전, 드래그로 상하좌우를 둘러본다. Shift를 누르거나 W, ↑, 걷기 버튼을 빠르게 두 번 누르고 있으면 달린다. 모바일에서는 화면 하단의 화살표와 걷기 버튼을 사용한다.

- 승강장에서 E나 바로 타기 버튼으로 출발한다. 지나가는 바이크에 빈자리가 있으면 함께 타기(E)로 동승할 수 있다. 4명 만석일 때는 다음 차를 기다린다. 뒷차가 앞차에 닿으면 두 차량이 함께 움직인다. 운행 중 E를 누르면 현재 위치 옆 산책로에 내린다. 마지막 사람이 내린 빈 차량은 승강장으로 복귀한다.
- [영종진 입구](http://127.0.0.1:8092/?jin)로 이동하면 태평루를 바라보고 시작한다. 나무 난간을 따라 약 300m 올라가면 누각 마루와 성벽 전망을 둘러볼 수 있다.
- M 지도에서 바로 이동하면 도보로 시작한다. C로 자동차와 도보를 전환한다. 자동차 길안내를 선택하면 주행 모드로 바뀐다. V는 지정된 관람 시점을 순환하고 Esc로 돌아온다.
- 산책로 경사와 회차 선로는 체험용으로 구성했다. 도보 충돌 판정은 지도상 육지와 건물, 일부 공원 구조물에 적용하며 나무와 소품 등은 통과할 수 있다.

## 자동차 조작

- M 또는 미니맵으로 전체 지도를 연다. 지역 버튼이나 도로를 선택해 바로 이동하거나 경로 안내를 시작한다.
- W/S로 가속·후진하고 Space로 제동한다. 좌우 조작 전에는 도로를 따라간다.
- A/D 또는 ←/→를 누르는 동안 직접 조향한다. 키를 놓으면 핸들이 중앙으로 돌아오며 바뀐 차선을 유지할 수 있다. 직접 조향하면 경로 안내가 종료된다.
- P로 일시정지하고 R로 가까운 도로에 복귀한다.

## 데이터

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
Geofabrik [South Korea](https://download.geofabrik.de/asia/south-korea.html) 2026-12-15 추출본을 사용했다.
가공한 데이터베이스 assets/data/island.json은 ODbL 1.0으로 배포한다. Python 3.10에 osmium과 shapely를 설치하고
`python scripts/extract.py south-korea-261215.osm.pbf`를 실행하면 생성된다.
기준점은 126.5°E, 37.49°N이며 동쪽과 남쪽을 양수로 하는 미터 좌표를 쓴다.

추정한 도로 폭과 겹치는 건물은 주행 공간을 확보하도록 일부 잘랐다. 도로 중심선, 해안선, 건물 외곽은 지도에 등록된 범위로 제한된다. 건물 높이 누락 시 층수 또는 용도별 기본값을 적용했다.
교량 주탑·케이블과 외벽, 가로수, 교통은 게임용으로 모델링했다. 고가도로, 터널, 교량은 평면에 표시한다.
고도와 교통 규제, 출입 제한, 공사 현황을 완전히 반영하지 않으므로 실제 길찾기에는 사용할 수 없다.

## 확인

서버를 실행한 상태에서 `npm test`로 지점 간 경로와 Chrome 화면을 확인한다. 브라우저 테스트에는 Google Chrome이 필요하다.

## 거리 경관 자료와 재구성 범위

- [구읍뱃터 은하수로](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=37.4919,126.5813&heading=100)와 [영종하늘도시](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=37.4889,126.5612&heading=320)는 2018년 5월 Google 스트리트뷰, [운서역](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=37.4931,126.493&heading=140)은 2019년 10월 촬영분을 참고했다. 링크에서 보이는 사진은 시점에 따라 달라질 수 있다.
- [구읍뱃터 현장 사진](https://invitetour.tistory.com/2104)과 [운서역 광장](https://invitetour.tistory.com/2102)을 보조 자료로 삼았다. 미단시티는 거리뷰 미확인으로 지도상 미단금산로와 미단시티골든아르테를 기준으로 외관을 추정했다.
- assets/data/names.json은 scripts/names.py로 지도 원본에서 추출한 건물 이름이며 ODbL 1.0이 적용된다. src/map/streets.js의 업종 간판, 어시장 점포 배치, 광장과 역사는 게임을 위해 재구성했다. 운서역 앞 진입로 확보를 위해 버터플라이 시티 외곽을 3D 화면에서 축소했다.
- assets/textures/facades.png와 assets/textures/tree.png는 생성한 재질이다. 거리뷰 사진은 게임에 포함하지 않았다.

## 구읍뱃터 은하수로 업데이트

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

서버 실행 후 node tests/browser/city-test.cjs로 6개 시점과 주행 복귀를 점검한다. node tests/browser/waterfront-test.cjs는 구읍뱃터 회귀 테스트다.

## 영종진과 씨사이드파크

[영종진 전경](http://127.0.0.1:8092/?jin=overview)에서 공원 배치를 살펴볼 수 있다. V로 8개 관람 시점을 순환한다. 공중 전경을 제외한 7곳에서는 E 또는 **여기서 걷기**로 현재 보는 위치에 내려선다. Esc는 관람 전 위치로 돌아간다.

- [영종역사관 외관](http://127.0.0.1:8092/?jin=museum)과 [선사문화마당](http://127.0.0.1:8092/?jin=pottery)에서 입구 표석과 빗살무늬토기, 고인돌 모형을 볼 수 있다.
- [야외공연장](http://127.0.0.1:8092/?jin=stage)의 중앙 통로는 원형 무대로 이어진다. [영종진기념비](http://127.0.0.1:8092/?jin=monument)는 태평루 북서쪽 원형 광장에 있다.
- [태평루](http://127.0.0.1:8092/?jin=pavilion)의 서쪽 계단을 따라 올라가면 [마루 전망](http://127.0.0.1:8092/?jin=sea)을 볼 수 있다. 아래 돌기둥 사이로도 걸어갈 수 있다. [성곽 산책길](http://127.0.0.1:8092/?jin=wall)은 바다 쪽에 있다.

제공된 배치도와 [위기브 영종진 소개 및 한국관광공사 사진](https://prd-test.wegive.co.kr/contents/wetownDetail/2753108)을 참고했다. 시설 크기, 고도, 공연장 좌석과 산책로는 게임용 추정치다. `node --test tests/unit/jin-layout.test.js`로 산책로의 연속성을, 로컬 서버에서 `node tests/browser/jin-test.cjs`로 각 시점과 계단, 모바일 걷기 전환을 확인한다.

[영종진](http://127.0.0.1:8092/?jin)과 [씨사이드파크](http://127.0.0.1:8092/?seaside)는 각각 산책로 입구와 승강장 앞에서 시작한다. 전체 지도에서 목적지를 선택하거나 해당 구간에서 V를 눌러 주요 시점을 둘러본다. Esc로 주행에 복귀한다.

- [네이버 거리뷰 영종진공원](https://map.naver.com/p/search/영종진공원?c=15.00,0,0,0,adh&p=yePPPQVRJ7RcnYdEBcQKuw,127,10,80,Float), [해변](https://map.naver.com/p/search/영종진공원?c=15.00,0,0,0,adh&p=Yr50OKNqPRBiyRoiik3SyA,-154.08,10,80,Float), [현장 사진](https://funaeasy.tistory.com/3126)에서 본 수목과 경사, 해안에서 보이는 태평루와 성벽을 참고했다.
- [구읍로 거리뷰](https://map.naver.com/p/search/영종씨사이드레일바이크?c=15.00,0,0,0,adh&p=p2lbgEyCtOEsEKAgNH7LKw,149,10,80,Float)와 [레일바이크 방문 사진](https://rayblog.tistory.com/377)을 참고해 승강장과 해안 선로, 가로수, 산책로와 방벽을 구현했다.
- src/regions/parks.js의 고도, 건축 세부, 시설 위치와 배색은 게임용 추정치다. 해안 전경은 가상 공중 시점이다. 승강장 앞 한 대에 탑승해 송산공원까지 왕복한다. 참고 사진은 게임에 포함하지 않았다.

## 서해안 둘러보기

[왕산마리나항](http://127.0.0.1:8092/?wangsan)과 [을왕리해수욕장](http://127.0.0.1:8092/?eulwang)은 M 지도에서도 선택할 수 있다. V로 관람 지점을 순환하고 Esc로 도보 시점에 돌아온다. 네이버 거리뷰에서 확인한 왕산마리나길과 을왕리 백사장 풍경을 참고했다. 요트와 상가, 계절 시설은 게임용으로 재구성했다. 로컬 서버에서 `node tests/browser/west-test.cjs`로 두 장소를 점검한다.


## 씨사이드 레일바이크 전 구간

[탑승장](http://127.0.0.1:8092/?seaside)에서 E로 탑승한다. A/D나 드래그로 좌우를 볼 수 있다. 주행 중에는 화면 왼쪽 위에 가까운 시설을 표시한다. 탑승 전 V를 누르면 [하늘구름광장](http://127.0.0.1:8092/?cloud), [카페](http://127.0.0.1:8092/?railview=CAFE%20GEON), [광장](http://127.0.0.1:8092/?railview=물놀이장과%20야외무대), [폭포](http://127.0.0.1:8092/?railview=경관폭포) 등 관람 시점을 순환한다.

- [인천시설공단 노선 안내](https://www.insiseol.or.kr/park/seaside/facility/railbike.jsp)에서 왕복 거리와 주요 시설 순서를 확인했다. [공원 시설 배치 안내](https://www.insiseol.or.kr/park/seaside/introduce/facility.jsp), 네이버 위성지도 [물놀이장 주변](https://map.naver.com/p/search/씨사이드파크어린이물놀이장?c=17.00,0,0,2,dh)과 [송산공원](https://map.naver.com/p/search/영종송산공원?c=15.00,0,0,2,dh)을 지도상의 해안선과 도로에 맞춰 대조했다.
- 네이버 거리뷰 [광장 앞 선로](https://map.naver.com/p/search/씨사이드파크물놀이장?c=15.00,0,0,0,adh&p=Fr4Qban_56TVKQfuEzR8YQ,107,10,80,Float), [해안 자전거길](https://map.naver.com/p/search/씨사이드파크물놀이장?c=16.00,0,0,2,adh&p=fWjRpLCmF3otbHqq3UlRmg,134,10,80,Float), [송산공원 수림](https://map.naver.com/p/search/영종송산공원?c=17.00,0,0,2,adh&p=XTWYHi84TVWmfAcYb8Gh7w,-18,10,80,Float)과 제공된 사진 6장을 참고했다.
- src/transport/rail.js의 선형과 시설 좌표는 게임용 근사치다. 탑승장부터 회차 곡선 중앙까지 2,800m로 설정했다. 회차 방식, 쌍아치의 정확한 위치와 크기, 수목 배치, 폭포 수량은 추정했고 인천대교 원경은 축소했다. CAFE GEON은 제공 사진의 간판을 반영했다. 계절별 운영 상태와 현재 상호는 반영하지 않는다.
- 서버를 실행하고 `node tests/browser/walk-test.cjs`로 관람 시점과 왕복, 자동 하차, 영종진 등산, 모바일 버튼을 확인할 수 있다.

[왕산해수욕장](http://127.0.0.1:8092/?wangsan-beach)과 [마시안해변](http://127.0.0.1:8092/?masian)에서도 V로 각 세 곳을 둘러볼 수 있다. 네이버 거리뷰의 왕산 해변 진입로와 마시란로를 참고했다. 마시안 갯벌은 썰물 풍경을 가정한 고정 지형이며 실제 조석을 반영하지 않는다.


## 하늘구름광장과 영종해안남로

- [하늘구름광장](http://127.0.0.1:8092/?cloud)은 제공된 시설 배치도를 따라 레일바이크 선로 시내 쪽에 두었다. 구름 조형물, 분수, 파도 벤치, 낮은 광장전망대를 배치했다.
- [씨사이드파크 스카이데크](http://127.0.0.1:8092/?skydeck)는 해맞이길 남쪽 영종해안남로가 굽는 지점의 [네이버 거리뷰](https://map.naver.com/p/search/영종둘레길3코스?c=16.00,0,0,0,adh&p=zDQMtwZVkAu_MSDes_VJpg,160,10,80,Float)를 참고했다. 쌍아치와 굽은 보행 데크는 레일바이크 노선 밖에 있다.
- [인천대교 기념관](http://127.0.0.1:8092/?memorial)은 [네이버 지도](https://map.naver.com/p/search/인천대교기념관/place/13341745)와 OSM 건물 윤곽, [기념관 안내](https://www.incheonbridge.com/company/memorial), [영종구청 시설 설명](https://www.yeongjong.go.kr/tour/theme_tour/view.do?trspt_sn=216)을 참고했다. 곡면 유리 외관과 금속 상부의 형태·치수는 추정했다. V로 4층 높이에서 바라보는 전망을 볼 수 있다. 정문으로 걸어 들어가거나 E를 누르면 1층에서 관람을 시작한다.
- M에서 각각 선택할 수 있다. 바로 이동은 도보 관람 지점으로, 자동차 길안내는 인접 도로로 연결된다. 서버를 실행하고 `node tests/browser/coast-test.cjs`로 세 목적지와 관람 시점을 확인할 수 있다.

## 무의도 일대와 남쪽 해안

M 지도에서 목적지를 선택하거나 다음 링크로 바로 걷기를 시작한다. V는 관람 지점을 순환한다.

- [선녀바위해수욕장](http://127.0.0.1:8092/?seonnyeo)과 [거잠포선착장](http://127.0.0.1:8092/?geojam)은 네이버 거리뷰에서 확인한 접근 도로와 해안 풍경을 참고했다. 바위, 배와 접안 시설의 크기 및 위치는 근사값이다.
- [무의도 하나개해변](http://127.0.0.1:8092/?muui)에 자동차로 가면 무의대교를 건넌다. 지도를 확대하면 산책로도 보인다.
- [소무의도](http://127.0.0.1:8092/?somuui)와 [실미도](http://127.0.0.1:8092/?silmi)의 자동차 목적지는 무의도 쪽 진입로다. 이후 각각 인도교와 썰물 모래길로 걷는다. 게임 속 모래길은 항상 열려 있고 실제 물때와 무관하다.
- 기존 지도와 같은 PBF에 `python scripts/extract-south.py south-korea-261215.osm.pbf`를 실행하면 `assets/data/south.json`이 생성된다. OpenStreetMap의 도로, 해안선, 해변, 보행로와 인도교를 사용했다. 언덕 높이, 마을 건물과 모래길은 체험용으로 구성했다.

## 인천공항 실내

| 일반구역 | 출발층 | 도착층 |
| --- | --- | --- |
| 제1여객터미널 | [3F](http://127.0.0.1:8092/?t1&inside) | [1F](http://127.0.0.1:8092/?t1&inside&arrival) |
| 제2여객터미널 | [3F](http://127.0.0.1:8092/?t2&inside) | [1F](http://127.0.0.1:8092/?t2&inside&arrival) |

터미널 근처에서 E 또는 터미널 입장 버튼으로 들어간다. W/S는 이동, A/D는 회전, 드래그는 시선 변경, Shift는 달리기다. F 또는 층 이동 버튼으로 반대 층 중앙으로 이동한다. E나 Esc로 입장 전 위치로 복귀한다.

[공항 실내 지도](https://www.airport.kr/geomap/ap_ko/view.do)와 [공식 사진 갤러리](https://www.airport.kr/co_ko/587/subview.do)를 참고해 일반구역을 축약했다. 층 전환과 입장은 장면 전환 방식이며 면세구역, 탑승동 및 그 외 층은 포함하지 않는다. 전광판 정보, 카운터 번호와 매장 배치는 게임용이며 실제 운항·길찾기에 사용할 수 없다.

로컬 서버에서 `node tests/browser/hall-test.cjs`, `node tests/browser/south-test.cjs`로 화면과 조작을 점검한다. `node --test tests/unit/south.test.js`는 출발점, 섬 연결과 차도 높이를 검증한다.


## 인천대교 기념관 실내 관람

[기념관 앞](http://127.0.0.1:8092/?memorial)에서 정문으로 걷거나 E를 누른다. [실내 바로 입장](http://127.0.0.1:8092/?memorial&inside)은 1층 안내 공간에서 시작한다.

- 1인칭으로 W/S 이동, A/D 회전, 드래그로 둘러보기, Shift로 빠르게 이동한다. 미니맵의 노란 번호는 전시 위치다. 가까이에서 Q 또는 해설을 누르면 설명이 열린다.
- F로 한 층 올라가고 G로 한 층 내려간다. 현재 위치에서 중앙 계단까지의 경로를 찾아 나선형 계단을 자동으로 이동한다. 휴대폰은 화면 하단의 층 버튼을 사용한다.
- 1층에는 안내 데스크, 교량 소개, 영상실이 있다. 2층은 지반 조사, 설계와 시공, 자재, 유지관리 및 교량 모형을 전시한다. 3층은 사업의 역사와 포토존, 4층은 주변 지역 안내와 전망대다.
- 4층 창가로 걸어가 Q를 누르면 망원경으로 인천대교를 볼 수 있다. 드래그로 방향을 바꾼다. Q 또는 Esc로 해설과 망원경을 닫는다. E나 밖으로 버튼을 누르거나 1층 출구로 걸어 나가면 기념관 앞으로 돌아간다.

[인천대교 공식 기념관 층별 안내](https://www.incheonbridge.com/company/memorial)의 안내도 4장과 실내 사진 17장을 참고했다. [사업 소개](https://www.incheonbridge.com/company/business)를 참고해 교량 수치와 해설을 작성했다. 공식 사진과 홍보 영상은 게임에 포함하지 않았다. 각 층의 공간 비율과 계단 치수, 전시 패널, 모형, 주행 애니메이션, 바다와 도시 원경은 게임용으로 재구성했다. 실제 관내 AR 기기, 카페 영업과 화장실 내부는 재현하지 않았다.

로컬 서버 실행 중 `node tests/browser/memorial-test.cjs`로 정문 진입, 해설, 계단 왕복, 망원경, 모바일 버튼과 퇴장을 확인한다.

### 영종역사관 실내

[정문](http://127.0.0.1:8092/?jin=museum)에서 E 또는 입장 버튼을 누르거나 유리문으로 걸어 들어간다. W/S로 걷고 A/D로 회전하며 드래그로 시선을 돌린다. 전시물 근처에서 Q로 해설을 읽는다. F/G는 위층과 아래층 로비로 바로 이동한다. E로 정문 밖으로 나가거나 3층 출구로 걸어 나가 선사문화마당을 둘러볼 수 있다.

- [1층](http://127.0.0.1:8092/?jin=museum&inside) 선사시대부터 고려까지의 전시, 어린이 체험 공간과 교육실
- [2층](http://127.0.0.1:8092/?jin=museum&inside&floor=2) 영종진과 근현대 생활, 공항
- [3층](http://127.0.0.1:8092/?jin=museum&inside&floor=3) [김찬삼 세계여행 기획전](https://www.yeongjong.go.kr/tour/pst/view.do?pst_id=culture_history&pst_sn=338380&search=c2xUTFRHb29DZVZtaUxhRGVtSk1XQT09)을 주제로 구성한 전시

[층별 시설표](https://www.yeongjong.go.kr/tour/content/view.do?sn=827), [상설전시 입구의 안내도](https://www.yeongjong.go.kr/tour/pst/view.do?pst_id=culture_history&pst_sn=332343&search=c2xUTFRHb29DZVZtaUxhRGVtSk1XQT09), [문화재단 실내 사진](https://www.jcf.or.kr/main/space/museum7.jsp)을 참고했다. 통로 폭과 진열 위치는 추정했고 전시물은 주제를 보여주는 게임용 모형이다. 로컬 서버 실행 후 `node tests/browser/history-test.cjs`로 각 층 해설 접근성, 입장과 퇴장, 모바일 화면 전환을 확인한다.

### 모바일 도보 조작과 영종역

오른쪽 스틱을 조금 밀면 걷고 바깥까지 밀면 달린다. 스틱을 누른 상태에서 다른 손으로 점프할 수 있다. 화면을 드래그하면 시선이 돌아간다. 3인칭에서는 인사, 앉기, 춤을 선택할 수 있다. 앉기는 다시 누르거나 움직이면 해제된다. PC에서는 Shift로 달리고 Space로 점프하며 숫자 1, 2, 3으로 각각 인사, 앉기, 춤을 실행한다. 운전할 때는 기존 조향 버튼과 제동 키를 사용한다.

전체 지도에는 공항 터미널당 목적지 하나만 표시한다. 층 이동은 입장 후 실내 버튼을 사용한다.

[영종역 앞 광장](http://127.0.0.1:8092/?yeongjong-station)에서 중앙 계단을 따라 3층 대합실과 연결통로를 지나 반대편 출구로 갈 수 있다. [공항철도 역 안내](https://www.airportrailroad.com/train/normal/info/077/0)와 [국가철도공단 역사 소개](https://www.kr.or.kr/boardCnts/view.do?boardID=52&boardSeq=1104247)를 참고했다. 치수와 배치는 게임용으로 조정했다.

### 공항철도 일반열차

[영종](http://127.0.0.1:8092/?arex=yeongjong) ↔ [운서](http://127.0.0.1:8092/?arex=unseo) ↔ [공항화물청사](http://127.0.0.1:8092/?arex=cargo) ↔ [인천공항1터미널](http://127.0.0.1:8092/?arex=t1) ↔ [인천공항2터미널](http://127.0.0.1:8092/?arex=t2)

역 근처나 공항 일반구역에서 T로 승강장에 들어간다. 열린 문으로 걷거나 E로 표시된 방향에 탑승한다. 중간역에서 F는 반대 방향이다. 운행 중 E로 다음 역 하차를 예약하거나 취소할 수 있다. 정차 중 E 또는 열린 문으로 하차하고 승강장에서 G로 나간다. 공항역은 각 터미널 1층과 연결된다.

탑승 5초 후 출발하고 역간 12~16초, 중간 정차 9초로 전 구간은 게임 시간 87초다. 사용자별로 출발하며 실제 시간표와 동기화하지 않는다. 지상과 터널 풍경은 연출이다. 로컬 서버에서 `node tests/browser/arex-test.cjs`로 양방향 탑승, 하차 예약, 역 출입과 연속 운행을 점검한다.

사진 참고 자료는 [영종역](https://ko.wikipedia.org/wiki/영종역), [운서역](https://ko.wikipedia.org/wiki/운서역), [공항화물청사역](https://ko.wikipedia.org/wiki/공항화물청사역), [인천공항1터미널역](https://ko.wikipedia.org/wiki/인천공항1터미널역), [인천공항2터미널역](https://ko.wikipedia.org/wiki/인천공항2터미널역)의 위키백과 사진이다.

서버 실행 후 `node tests/browser/mobile-test.cjs`로 Chrome에서 두 손가락 입력, 모션, 역사 횡단, 지도 목적지와 가로 화면 조작을 확인한다.

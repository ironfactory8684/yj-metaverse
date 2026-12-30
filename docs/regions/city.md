# 구읍뱃터와 영종하늘도시

[지역별 안내](README.md) · [프로젝트 홈](../../README.md)

## 구읍뱃터 은하수로

[구읍뱃터에서 시작](http://127.0.0.1:8092/?port). V 또는 거리 보기 버튼으로 상가 입구, 어시장, 광장, 바다, 카페리, 어시장 입구, 해상 전망, 영종관광어시장, 바다앞테라스 순으로 이동한다. 화면을 드래그해 사방을 살피고 W, 가속 버튼 또는 Esc로 주행에 복귀한다. 게임 내 3D 시점이며 파노라마 사진을 전송하지 않는다.

2026년 12월 16일 확인한 네이버 거리뷰의 다음 지점은 모두 2026년 3월 촬영분이 최신으로 표시됐다.

- [진입도로와 양측 상가](https://map.naver.com/p/search/구읍뱃터어시장?c=15.00,0,0,0,adh&p=sQA9WM71OiVRrLYHOV4lLA,88.94,10,80,Float)
- [상가 횡단보도와 동쪽 해안](https://map.naver.com/p/search/구읍뱃터어시장?c=15.00,0,0,0,adh&p=LUVvcHQtYcWqdZIMt-f_rg,83.72,10,80,Float)
- [은하수광장과 바다](https://map.naver.com/p/search/구읍뱃터어시장?c=15.00,0,0,0,adh&p=UgW5WgRbUZibwCVYvybP2w,83.72,10,80,Float)

src/regions/harbor.js는 관찰한 상가 순서와 주요 간판 문구, 도로 폭 변화, 광장 파도 조형물을 수작업으로 재구성한다. 상호는 촬영일 당시 표기를 참고했고 글꼴, 색상과 위치, 점포 내부, 구조물 치수, 해안선 주변 시설과 원경은 근사치다. assets/textures/waterfront.webp는 생성한 외벽과 쇼윈도 재질이다. 현행 업체 목록이나 측량 자료로 쓸 수 없다. 기존 지도 경로는 유지하며 이 구간의 3D 도로 및 일부 건물은 별도 모델로 대체한다.

## 월미도 왕복과 어시장 보행

`?port`에서 은하수로 교차점 북동쪽을 바라보고 시작한다. 왼쪽 매표소를 지나 방파제 끝으로 직진하면 월미도행 승선교가 나온다. [네이버 위성지도](https://map.naver.com/p/search/구읍뱃터선착장?c=18.00,0,0,2,dh)와 [네이버 거리뷰](https://map.naver.com/p/search/구읍뱃터선착장?c=17.00,0,0,2,adh&isMini=true&p=AMB6pg3EJ0TfRC5YinEOgQ,19.39,10.38,80,Float)로 방향과 상대 배치를 확인했다. 게임 도로의 끝점을 고정 접안 기준으로 사용하며 매표소 치수와 승선교 길이는 근사값이다.

전체 지도에서 월미도행 카페리 또는 구읍뱃터 어시장 내부를 선택하면 입구로 이동한다. 구읍뱃터 거리 보기에서도 V를 4·5회 누른 바다와 카페리 시점에서 승선할 수 있다. 2·6회 누르면 구읍뱃터어시장, 8회 누르면 영종관광어시장에 들어갈 수 있다.

- [월미도행 카페리](http://127.0.0.1:8092/?ferry)에서 E를 눌러 갑판에 오르고 다시 E를 눌러 출항한다. V로 선외, 조타실, 갑판 보행 시점을 바꾼다. 항해 중 F로 1배속, 3배속, 6배속을 순환한다. 편도는 기본 84초다.
- 도착하면 E로 내린다. 월미도 부두와 산책로를 둘러본 뒤 E로 귀항편에 타고 다시 E로 출항한다. 구읍뱃터에 도착하면 E로 하선한다. Esc나 구읍뱃터 복귀 버튼은 체험을 중단한다.
- [어시장](http://127.0.0.1:8092/?market)에서 E로 입장한다. 두 통로가 양 끝에서 이어진다. E로 가까운 쪽 출입구에 복귀한다.
- 보행은 WASD, 회전은 좌우 방향키와 화면 드래그를 쓴다. 터치 화면에서는 왼쪽 조이스틱과 오른쪽 버튼을 이용한다.

[인천투어 월미도 선착장](https://itour.incheon.go.kr/ssst/ssst/detail.do?cotId=ITD21122715441263012)과 [구읍뱃터 수산 매대 사진](https://www.diningcode.com/profile.php?rid=yaafUv9noO6l)을 참고했다. 약 2.23km의 게임 항로와 운항 시간, 월미도 상점과 놀이시설, 시장의 점포 이름과 배치는 체험용으로 재구성했다. 운항은 각 브라우저에서 독립적이며 개인 차량 선적이나 멀티플레이 동승은 지원하지 않는다. 월미도 보행은 선착장 주변만 가능하다.

서버를 켜고 `node tests/browser/wolmi.cjs`를 실행하면 시장 진입, 왕복 승하선, 시점과 배속 변경을 검증한다. `node --test tests/unit/wolmi.test.js`로 왕복 경로와 지도상의 해안선을 검사한다.

## 영종하늘도시 중심상가

[자연대로에서 시작](http://127.0.0.1:8092/?city). 영종하늘도시 중심에서 V 또는 거리 보기 버튼으로 비젼프라자 II, 스카이가든, 그랜드블루, 상가 뒷길, 하늘별빛로65번길, 하늘중앙로를 차례로 둘러본다. 드래그로 시선을 바꾸고 W, 가속 버튼 또는 Esc로 차량에 복귀한다.

아래 네이버 거리뷰에서 확인 당시 최신으로 표시된 2026년 3월 촬영분을 참고했다.

- [자연대로 비젼프라자 II 앞과 맞은편](https://map.naver.com/p/search/영종하늘도시%20비젼프라자2?c=15.00,0,0,0,adh&p=ZQ5w_a9AqrEs3VOtJvslvA,31.25,10,80,Float)
- [그랜드블루 호텔 앞](https://map.naver.com/p/search/영종하늘도시%20비젼프라자2?c=15.00,0,0,0,adh&p=CAZlQrl55qctWyQ8dj2iMg,31.25,10,80,Float)
- [상가 이면도로](https://map.naver.com/p/search/영종하늘도시%20비젼프라자2?c=15.00,0,0,0,adh&p=goADwhfJTbV2tOSgLmcOzw,-13.94,10,80,Float)
- [하늘별빛로65번길 교차로](https://map.naver.com/p/search/영종하늘도시%20비젼프라자2?c=15.00,0,0,0,adh&p=knQ6UCLWOYnnosMBH7Cu3Q,-41.77,10,80,Float)
- [광장과 공사 펜스](https://map.naver.com/p/search/영종하늘도시%20비젼프라자2?c=15.00,0,0,0,adh&p=CGMSYGck2syM4XbWBwzURg,114.5,10,80,Float)
- [하늘중앙로 상가](https://map.naver.com/p/search/영종하늘도시%20비젼프라자2?c=15.00,0,0,0,adh&p=e6yTteN0uLz5S8nlQy1spQ,70.46,10,80,Float)

src/regions/district.js의 상세 모델은 자연대로 약 250m 구간과 인근 상가 일부에 적용된다. assets/textures/skycity.webp는 새로 생성한 창문과 쇼윈도 재질이다. 실제 거리뷰 사진은 포함하지 않았다. 눈에 보이는 상호는 촬영 시점의 표기를 참고하고 판독이 어려운 곳은 업종명 등으로 재구성했다. 개별 세입자 위치와 영업 여부, 건축물 치수 및 보도 폭은 보증하지 않는다. src/map/district-roads.js에서 OSM 기반 도로의 일부 폭과 명칭을 보정하고 광장 쪽 길을 연결한다. 실제 길 안내에 사용하지 않는다.

서버 실행 후 `node tests/browser/city-test.cjs`로 6개 시점과 주행 복귀를 점검한다. `node tests/browser/waterfront-test.cjs`는 구읍뱃터 회귀 테스트다.

[지도와 자동차 조작](../actions/drive.md) · [거리 경관 출처](../reference.md)

## 영종하늘도서관

[정문](https://yj-metaverse.vercel.app/?library) · [1층 어린이자료실](https://yj-metaverse.vercel.app/?library&inside) · [2층 종합자료실](https://yj-metaverse.vercel.app/?library&inside&floor=2)

전체 지도에서 영종하늘도서관을 선택하고 정문까지 걷거나 E로 입장한다. 1층에는 어린이 서가와 북카페가 있고 2층에는 종합자료실과 디지털 코너, 열람석이 있다. F로 올라가고 G로 내려온다. 서가나 열람석 가까이에서 Q를 누르면 게임용으로 작성한 짧은 동화, 소설, 시, 산문을 읽을 수 있다. 모바일에서는 화면의 입장, 층 이동, 책 읽기 버튼을 사용한다.

[도서관 공식 시설현황과 층별 평면도](https://incheonlib.go.kr/yjs/conts/view.do?mnidx=503)와 [인천광역시교육청 마을교육자원지도](https://edu-i.ice.go.kr/cmm/fms/FileDown.do?atchFileId=FILE_000000000106225&bbsId=BBSMSTR_000000004169&fileSn=1&nttId=103674&trgetId=SYSTEM_DEFAULT_BOARD)를 참고했다. 실내 동선과 크기, 가구는 게임용으로 단순화했고 업무 공간과 세미나실은 입구만 표현했다.

### 구읍뱃터 어시장과 전망 카페

[은하수로](http://127.0.0.1:8092/?port)에서 V를 두 번 누르면 어시장, 네 번 누르면 선착장이 보인다. 전체 지도에서 [구읍뱃터 전망 카페](http://127.0.0.1:8092/?meal=harbor)를 선택하고 입장 버튼이나 E를 누른다. 커피와 빵을 선택할 수 있으며 Esc로 거리로 돌아온다. 카페는 게임용 가상 매장으로 창가 좌석 체험을 제공한다.

[인천투어 어시장 안내](https://itour.incheon.go.kr/ssst/ssst/detail.do?cotId=APD21120810001456379)의 은하수로 12 주소와 [건축물 정보](https://heyzip.kr/building/2815510100119480001)의 지상 10층을 적용했다. 매표소에서 선착장으로 가는 길 오른쪽 두 번째 건물에 두 출입구를 배치했다. 층고와 상층부 외곽선, 실내, 정박 선박, 가로수, 매대와 보행 동선은 연출용 추정이다. 주변 상가 전체의 높이는 검증하지 않았다. 차량은 시장 중심 175m 안에서 목표 속도를 최대 30km/h로 제한한다.

환경광은 절차적으로 만든 HDR 파노라마를 사전 필터링한다. 유리창은 환경 반사와 야간 발광을 사용한다. 유리창에 주변 건물이 실시간으로 비치지는 않는다. 수면은 아래의 별도 반사 카메라를 사용한다. 아파트는 공통 외관에 띠와 설비를 추가했다.

로컬 서버에서 `node tests/browser/port-profile.cjs artifacts/port-after`로 데스크톱 및 세로 뷰포트 화면을 저장한다. ready는 거리 보기 버튼이 나타나기까지의 밀리초다. 프레임 수치는 로딩 뒤 10프레임을 제외한 35개 requestAnimationFrame 간격으로 계산해 장시간 주행 성능이나 실제 모바일 GPU 성능을 대표하지 않는다. `node tests/browser/harbor-cafe.cjs`로 카페, 야경, 예보 누락과 세로 화면 배치를 확인한다.

### 선착장과 어시장 사진 대조

[인천투어 구읍뱃터어시장 첫 사진](https://itour.incheon.go.kr/ssst/ssst/detail.do?cotId=APD21120810001456379)의 분할 간판, 검은 문틀, 노란 GATE 3·4 표지, 실외기와 매대를 참고했다. [코네스트 세종1호 사진](https://www.konest.com/varimg/photogallery/Article_Photo/5329/big_323015.jpg)을 바탕으로 개방된 차량 갑판과 양측 계단, 조타실, 아치형 선수 구조를 만들었다. 원본 사진을 게임에 넣지 않았다. 건물 치수와 선박 제원은 추정치이고 선박은 게임 조석에 따라 오르내린다. 시장 출입구에서 E를 누르면 전용 실내 장면으로 전환한다.

구읍뱃터에서 V를 5회 누르면 카페리, 6회는 시장 정면, 7회는 바다 쪽에서 바라본 거리다. 8회는 영종관광어시장, 9회는 바다앞테라스다. 해상 시점은 감상용이며 플레이어 위치는 이동하지 않는다. 수면은 게임 수위에 맞춰 카메라를 뒤집고 수면 아래 부분을 잘라 구읍뱃터 그룹만 다시 그린다. 인근 208m 안과 항해 체험 중에 데스크톱은 너비 704픽셀, 작은 화면이나 터치 환경에서는 384픽셀로 반사를 계산한다. 반사 화면 갱신 간격은 각각 최소 32ms와 64ms다. 전체 섬과 멀티플레이 캐릭터의 반사는 생략한다.

하늘도시 자연대로 북쪽의 고층 주거 건물은 도로 축에 따라 세 구역으로 나눠 색과 옥상 구조를 달리했다. 실제 단지명이나 동별 도색을 검증한 결과는 아니다. 비교 화면은 `node tests/browser/port-profile.cjs artifacts/port-stage2`와 `node tests/browser/harbor-cafe.cjs`로 생성한다.

### 구읍뱃터 진입로 건물

[매표소 도로변](https://map.naver.com/p/search/구읍뱃터선착장?c=17.69,0,0,2,adh&isMini=true&p=NVlvtDR7lWYUNNlidqm96A,-100.58,8.86,80,Float), [선착장 쪽 창구](https://map.naver.com/p/search/구읍뱃터선착장?c=17.69,0,0,2,adh&isMini=true&p=A-W9y2PpNUELhqVnwkURAw,-112.6,-5.6,80,Float), [맞은편 상가](https://map.naver.com/p/search/구읍뱃터선착장?c=17.69,0,0,2,adh&isMini=true&p=NVlvtDR7lWYUNNlidqm96A,104.56,10.38,80,Float)의 네이버 거리뷰와 위성지도 축척을 참고했다. 매표소와 상가 두 동의 평면은 port-layout.js에서 지도, 보행 판정, 외관에 공통으로 적용한다. 건물 높이와 가려진 면, 일부 점포 간판은 추정해 재구성했다.


### 갯벌과 물양장, 세븐일레븐 건물

2026년 12월 30일에 OpenStreetMap 건물·부두 윤곽, 네이버 위성지도, 2026년 3월 촬영 거리뷰를 다시 대조했다.

- 세븐일레븐 건물(13층, 45m)을 은하수로29번길 쪽 실제 자리로 옮기고, 서쪽은 울타리를 친 자갈 공터로 바꿨다. 건물 앞면의 도로 이격은 거리뷰로 추정했다.
- 선착장 양쪽 만은 게임 조석에 따라 갯벌이 드러나고 잠긴다. 갯벌 높이와 경사는 추정이다. 간조에는 가까운 어선이 갯벌에 얹힌다.
- 동쪽 물양장 두 곳은 OpenStreetMap 윤곽의 위치와 폭을 쓴다. 보행은 할 수 없다. 파란 크레인과 어선의 위치, 크기, 척수는 근사값이다.
- 선착장 난간은 하늘색 아치와 물결형 윗난간으로 바꿨다.

모델은 src/regions/port-shore.js, 좌표는 port-layout.js에 있다.

은하수로 모서리의 델마르 건물은 [매표소 맞은편 상가](https://map.naver.com/p/search/구읍뱃터선착장?c=17.69,0,0,2,adh&isMini=true&p=NVlvtDR7lWYUNNlidqm96A,104.56,10.38,80,Float) 거리뷰를 보고 src/regions/del-mar.js로 다시 만들었다. 7층, 둥근 유리 모서리, 짙은 석재의 은하수로 쪽 벽, 밝은 석재와 발코니가 있는 선착장 쪽 벽을 옮겼다. 건물 평면과 모서리 반지름, 가려진 뒷면은 추정이며 일부 작은 간판은 업종명으로 바꿨다.

바다앞테라스 건물의 바다 쪽은 [선착장 진입로](https://map.naver.com/p/search/인천%20은하수로%2012?c=17.68,0,0,2,adh&p=oJ7JVnCCefMktLJwWXASkQ,100,10,80,Float) 거리뷰를 보고 src/regions/terrace-cafe.js로 만들었다. 층마다 길이가 다른 데크, 판재 마감 띠, 유리 난간, 옥상 파라솔을 옮겼다. 데크 깊이와 탁자, 화분 배치는 추정이며 테라스에는 올라갈 수 없다.

선착장 입구 간판은 같은 진입로 거리뷰를 보고 src/regions/port-gate.js로 만들었다. 붉은 바닥과 남색 선체, 노란 선실과 WELCOME 글자, 갑판의 가로살, 초록 판의 노란 '구읍뱃터' 글자, 기둥 두 개를 옮겼다. 글자는 도로 양쪽에서 모두 바로 읽힌다. 크기와 곡선은 사진으로 어림한 값이다.

### 시장 두 곳과 은하수광장

[은하수로 12의 구읍뱃터어시장](https://map.naver.com/p/search/인천%20은하수로%2012)과 [은하수로 3의 영종관광어시장](https://map.naver.com/p/search/인천%20은하수로%203)을 분리했다. 두 시장 모두 각자 실내로 연결된다. [선착장 진입로](https://map.naver.com/p/search/인천%20은하수로%2012?c=17.68,0,0,2,adh&p=oJ7JVnCCefMktLJwWXASkQ,23.58,10,80,Float), [메가커피와 CU](https://map.naver.com/p/search/구읍뱃터어시장?c=17.66,0,0,2,adh&p=aQPY0gdjCtJZVaPHS1o0PA,-7.54,10,80,Float), [광장에서 본 영종관광어시장](https://map.naver.com/p/search/구읍뱃터어시장?c=15.00,0,0,0,adh&p=UgW5WgRbUZibwCVYvybP2w,-143.9,10,80,Float)을 참고했다. 간판은 촬영 당시 읽히는 글자를 중심으로 다시 그렸다. 작은 글씨와 배색, 문 위치와 보도 폭은 근사값이다.

### 수산시장과 주말 장터

- [구읍뱃터어시장](http://127.0.0.1:8092/?market)에는 두 통로와 양쪽 출구가 있다. [영종수산 윤미네 사진](https://www.diningcode.com/profile.php?rid=yaafUv9noO6l)에서 노란 수조와 붉은 조개 바구니, 색으로 구분한 세트 메뉴판을 참고했다.
- [영종관광어시장](http://127.0.0.1:8092/?tourist-market)에서는 중앙 통로를 따라 걸을 수 있다. [인천광역시의 영종관광어시장 사진](https://www.welfarehello.com/community/hometownNews/6f785f29-fef6-4a27-92c8-358043b56cbc)을 참고해 파란 바닥의 활어 수조와 광어가 담긴 얕은 아래 수조를 만들었다. 두 시장의 점포 구성과 일부 상호, 통로 배치는 게임용 추정이다. E 또는 화면 버튼으로 입장하고 나간다.
- [자연도소금빵](http://127.0.0.1:8092/?bakery)은 CU와 달임빵 사이에 있다. [플리마켓 광장](http://127.0.0.1:8092/?flea)은 달임빵 옆이다. 게임은 한국 시간 토요일 0시부터 월요일 0시 직전까지 천막 12동을 표시한다. 게임 안의 조명 설정과 무관하며 실제 행사 취소나 날씨에 따른 변동은 반영하지 않는다.

### 은하수로 10 매장 방문

전체 지도에서 매장을 선택하거나 매장 앞 보도까지 걸어가 E 또는 화면의 들어가기 버튼으로 입장한다. WASD나 조이스틱으로 걷고 드래그로 시선을 바꾼다. E와 Esc 또는 매장 나가기를 누르면 해당 점포 앞으로 돌아온다. 상품은 관람용이다.

- [자연도소금빵](http://127.0.0.1:8092/?bakery)은 [본점 방문 사진](https://neoplats.com/22)과 [나무 진열판 사진](https://kr.trip.com/moments/detail/incheon-1385-119536246/)을 참고했다. 실제 테이크아웃 매장에 방문자용 실내 공간을 추가했다.
- [달임빵](http://127.0.0.1:8092/?dalim)은 [영종도 매장 사진](https://www.diningcode.com/profile.php?rid=3TsXjC6kBHgj)을 바탕으로 곰돌이 팥빵과 꿀, 카이막 선물 상자를 구성했다.
- [CU](http://127.0.0.1:8092/?cu)는 [영종구읍뱃터점 위치](https://oncorner.co.kr/s/awnondgmseiy)를 확인하고 [다른 영종도 CU의 진열 사진](https://lovegaram.tistory.com/163)을 참고했다. 매대 배치와 상품 포장은 게임용이다.

보행 경계와 출입구는 src/regions/shop-layout.js에 있다. node tests/browser/terrace-shops.cjs로 매장별 입장, 진열대 접근, 퇴장과 모바일 화면을 확인한다.

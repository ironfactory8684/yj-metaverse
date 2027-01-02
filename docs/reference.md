# 자료와 배포

[프로젝트 홈](../README.md) · [지역별 안내](regions/README.md) · [행동별 안내](actions/README.md)

## 라이선스와 캐릭터 모델

직접 작성한 코드는 ISC 라이선스를 따른다. 지도 데이터는 아래 ODbL 조건을 따르며 외부 모델과 라이브러리는 각각의 원래 조건을 따른다. Mixamo 캐릭터 원본과 가공 모델은 저장소에 포함하지 않는다. 빌드 시 Three.js r170 예제의 Michelle과 Xbot을 내려받아 해시를 확인한 뒤 동작을 적용한다. 다운로드에 실패하면 기본 캐릭터로 실행한다.

## 데이터

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
Geofabrik [South Korea](https://download.geofabrik.de/asia/south-korea.html) 2026-12-15 추출본을 사용했다.
가공한 데이터베이스 assets/data/island.json은 ODbL 1.0으로 배포한다. Python 3.10에 osmium과 shapely를 설치하고
`python scripts/extract.py south-korea-261215.osm.pbf`를 실행하면 생성된다.
기준점은 126.5°E, 37.49°N이며 동쪽과 남쪽을 양수로 하는 미터 좌표를 쓴다.

추정한 도로 폭과 겹치는 건물은 주행 공간을 확보하도록 일부 잘랐다. 도로 중심선, 해안선, 건물 외곽은 지도에 등록된 범위로 제한된다. 건물 높이 누락 시 층수 또는 용도별 기본값을 적용했다.
교량 주탑·케이블과 외벽, 가로수, 교통은 게임용으로 모델링했다. 일반 도로는 [실측 자료를 보정한 지형](regions/terrain.md)을 따르며 공항 고가도로와 주요 해상 교량은 별도 높이를 사용한다. 일부 교차로와 터널의 입체 구조는 생략했다.
고도와 교통 규제, 출입 제한, 공사 현황을 완전히 반영하지 않으므로 실제 길찾기에는 사용할 수 없다.

## 거리 경관 자료와 재구성 범위

- [구읍뱃터 은하수로](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=37.4919,126.5813&heading=100)와 [영종하늘도시](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=37.4889,126.5612&heading=320)는 2018년 5월 Google 스트리트뷰, [운서역](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=37.4931,126.493&heading=140)은 2019년 10월 촬영분을 참고했다. 링크에서 보이는 사진은 시점에 따라 달라질 수 있다.
- [구읍뱃터 현장 사진](https://invitetour.tistory.com/2104)과 [운서역 광장](https://invitetour.tistory.com/2102)을 보조 자료로 삼았다. 미단시티는 거리뷰 미확인으로 지도상 미단금산로와 미단시티골든아르테를 기준으로 외관을 추정했다.
- assets/models/unseo.glb의 외관은 카카오맵 로드뷰(2025년 7월)와 위키미디어 공용의 [운서역 1번 출구](https://commons.wikimedia.org/wiki/File:AREX-Unseo_Station-Exit_1.jpg) 사진, 한국관광공사의 세계평화의숲 사진을 눈으로 참고했다. 사진은 게임에 포함하지 않았다.
- assets/data/unseo.json은 scripts/unseo.py로 OpenStreetMap에서 추출한 운서동 가게와 세계평화의숲 자료이며 ODbL 1.0이 적용된다.
- assets/data/names.json은 scripts/names.py로 지도 원본에서 추출한 건물 이름이며 ODbL 1.0이 적용된다. src/map/streets.js의 업종 간판, 어시장 점포 배치, 광장과 역사는 게임을 위해 재구성했다. 운서역 앞 진입로 확보를 위해 버터플라이 시티 외곽을 3D 화면에서 축소했다.
- assets/textures/facades.webp와 assets/textures/tree.webp는 생성한 재질이다. 거리뷰 사진은 게임에 포함하지 않았다.

## 배포와 동기화

Vercel은 `dist`의 정적 파일과 `api/live.js`의 WebSocket 서버를 사용한다. 로컬 서버를 켜고 `npm run test:multiplayer`로 Chrome 두 창에서 동승을 확인한다.

Vercel은 서울 리전에서 Runtime Cache로 서버 간 위치, 탑승 정보와 인원을 공유한다. 최초 연결과 서버 간 이동은 짧은 동기화 지연이 있다. 비정상 종료된 서버의 마지막 정보는 약 10초 뒤 만료한다. 자체 호스팅에서 여러 서버를 쓸 때는 각 서버에 같은 전용 Redis 주소를 YJ_REDIS_URL로 설정한다.

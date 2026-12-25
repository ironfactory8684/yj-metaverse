# 구읍뱃터·운서역·하늘도시 상권 재현

[지역별 안내](README.md) · [상가 거리와 촬영 자료](city.md) · [지도 원본과 라이선스](../reference.md)

## 상권별 기준점

[구읍뱃터 은하수로](http://127.0.0.1:8092/?port)에서는 [인천투어의 구읍뱃터어시장 안내](https://itour.incheon.go.kr/ssst/ssst/detail.do?cotId=APD21120810001456379)를 통해 은하수로 12의 1층 회센터와 2·3층 식당 구성을 확인했다. [인천투어의 차덕분 소개](https://itour.incheon.go.kr/thmtour/rcmdtour/detail.do?cotId=ITA21120115360428198)에도 같은 주소의 구읍뱃터프라자 8층이 나온다. 이 거리는 지도 파일에 상가 이름이 없어 `src/regions/harbor.js`에서 현장 자료를 참고해 별도로 구성한다.

[운서역에서 시작](http://127.0.0.1:8092/?unseo)하거나 전체 지도에서 운서역으로 이동한다. V 또는 거리 보기 버튼으로 광장, 메가스타 영종, 상권 전경을 차례로 본다. Esc로 돌아온다. [하늘도시 자연대로](http://127.0.0.1:8092/?city)의 비젼프라자 II 등 중심부는 `src/regions/district.js`에서 별도 모델로 재현한다.

## 건물 이름과 주소 대조

건물 위치는 [OpenStreetMap 기여자](https://www.openstreetmap.org/copyright)의 지도에서 가공한 `assets/data/island.json`의 건물 외곽선에 따른다. 아래 좌표는 `assets/data/names.json`에서 해당 외곽선을 식별하는 첫 꼭짓점의 X, Z 값이다. 단위는 미터이며 출입구나 건물 중심 좌표와 다르다. 도로명주소는 공공기관의 입점 시설 및 사업장 주소 자료에서 건물 이름과 함께 확인했다.

| 권역 | 건물 | 좌표 키 | 도로명주소와 대조 자료 |
|---|---|---|---|
| 운서역 | 롯데마트 영종도점 | `-823.5,-341.2` | [흰바위로 51][health] |
| 운서역 | 메가스타 영종 | `-677.4,-413.1` | [신도시남로142번길 6][health] |
| 운서역 | 버터플라이 시티 | `-665.3,-317.2` | [흰바위로59번길 8](https://www.incheon.go.kr/jobs/main/support/volunteer/view.do?vltr_sn=3453) |
| 운서역 | 영종 수린나 오피스텔 | `-421.6,-69.6` | [흰바위로 97](https://www.data.go.kr/data/15038716/fileData.do) |
| 하늘도시 | 비젼프라자 II | `5343.8,116.1` | [자연대로 40][health] |
| 하늘도시 | 영종S타워 | `5105.1,226.3` | [하늘중앙로225번길 4][health] |
| 하늘도시 | 스카이 메디컬 프라자 | `5328.2,468.3` | [하늘달빛로64번길 6-3][health] |

[health]: https://www.yeongjong.go.kr/health/medical/search/list.do

## 게임에 반영하는 범위

`src/map/commerce.js`의 `verifiedName(p)`는 이 표의 건물에만 대조한 이름을 반환한다. 운서역 진입로를 위해 외곽을 축소한 버터플라이 시티에는 보정 후 좌표 키 `-697,-241`도 허용한다. 지도를 다시 추출하면 좌표 키와 이름을 다시 대조해야 한다. `districtAt(x,z)`의 권역 경계는 거리별 간판과 업종 표현을 위한 게임 내부 범위다.

건물 이름 확인과 점포별 영업 여부 확인은 별개다. 상가의 창문과 차양, 간판의 크기와 색, 층별 점포 구성은 게임용으로 재구성했다. 일반 업종 간판은 해당 건물의 실제 입점 목록을 나타내지 않는다.


## 건물 표현과 검사

가까운 일반 건물은 외곽선과 높이를 이용해 처마·발코니·옥상 설비를 생성한다. 105m 단위 구역 중심으로부터 285m 안으로 들어가면 세부 모델을 만들고 355m 밖으로 나가면 해제한다. 창 안의 진열대와 조명은 텍스처로 표현하며 점포 내부 이동은 지원하지 않는다.

`node --test tests/unit/architecture.test.js tests/unit/commerce.test.js`로 건물 형상과 이름 연결을 검사한다. 로컬 서버를 실행하고 `node tests/browser/commerce-test.cjs`를 실행하면 세 권역의 고정 시점 화면과 렌더링 통계를 `artifacts/commerce/after/`에 저장한다.

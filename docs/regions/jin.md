# 영종진과 영종역사관

[지역별 안내](README.md) · [프로젝트 홈](../../README.md)

[영종진 입구](http://127.0.0.1:8092/?jin)로 이동하면 태평루를 바라보고 시작한다. 나무 난간을 따라 약 300m 올라가면 누각 마루와 성벽 전망을 둘러볼 수 있다.

[영종진 전경](http://127.0.0.1:8092/?jin=overview)에서 공원 배치를 살펴볼 수 있다. V로 8개 관람 시점을 순환한다. 공중 전경을 제외한 7곳에서는 E 또는 **여기서 걷기**로 현재 보는 위치에 내려선다. Esc는 관람 전 위치로 돌아간다.

- [영종역사관 외관](http://127.0.0.1:8092/?jin=museum)과 [선사문화마당](http://127.0.0.1:8092/?jin=pottery)에서 입구 표석과 빗살무늬토기, 고인돌 모형을 볼 수 있다.
- [야외공연장](http://127.0.0.1:8092/?jin=stage)의 중앙 통로는 원형 무대로 이어진다. [영종진기념비](http://127.0.0.1:8092/?jin=monument)는 태평루 북서쪽 원형 광장에 있다.
- [태평루](http://127.0.0.1:8092/?jin=pavilion) 양 끝 칸 마루 아래에 있는 계단을 공원 쪽에서 올라가면 [마루 전망](http://127.0.0.1:8092/?jin=sea)을 볼 수 있다. 아래 돌기둥 사이로도 걸어갈 수 있다. [성곽 산책길](http://127.0.0.1:8092/?jin=wall)은 바다 쪽에 있다.

태평루는 `scripts/taepyeongnu-kit.py`가 만드는 `assets/models/taepyeongnu.glb`이다. 정면 5칸, 측면 4칸이며 치수는 현장 사진에서 추정했고 단청은 새로 그렸다. 난간 위 유리벽은 넣지 않았다.

제공된 배치도와 [위기브 영종진 소개 및 한국관광공사 사진](https://prd-test.wegive.co.kr/contents/wetownDetail/2753108)을 참고했다. 시설 크기, 고도, 공연장 좌석과 산책로는 게임용 추정치다. `node --test tests/unit/jin-layout.test.js`로 산책로의 연속성을, 로컬 서버에서 `node tests/browser/jin-test.cjs`로 각 시점과 계단, 모바일 걷기 전환을 확인한다.

[영종진](http://127.0.0.1:8092/?jin)과 [씨사이드파크](http://127.0.0.1:8092/?seaside)는 각각 산책로 입구와 승강장 앞에서 시작한다. 전체 지도에서 목적지를 선택하거나 해당 구간에서 V를 눌러 주요 시점을 둘러본다. Esc로 주행에 복귀한다.

- [네이버 거리뷰 영종진공원](https://map.naver.com/p/search/영종진공원?c=15.00,0,0,0,adh&p=yePPPQVRJ7RcnYdEBcQKuw,127,10,80,Float), [해변](https://map.naver.com/p/search/영종진공원?c=15.00,0,0,0,adh&p=Yr50OKNqPRBiyRoiik3SyA,-154.08,10,80,Float), [현장 사진](https://funaeasy.tistory.com/3126)에서 본 수목과 경사, 해안에서 보이는 태평루와 성벽을 참고했다.
- [구읍로 거리뷰](https://map.naver.com/p/search/영종씨사이드레일바이크?c=15.00,0,0,0,adh&p=p2lbgEyCtOEsEKAgNH7LKw,149,10,80,Float)와 [레일바이크 방문 사진](https://rayblog.tistory.com/377)을 참고해 승강장과 해안 선로, 가로수, 산책로와 방벽을 구현했다.
- src/regions/parks.js의 고도, 건축 세부, 시설 위치와 배색은 게임용 추정치다. 해안 전경은 가상 공중 시점이다. 승강장 앞 한 대에 탑승해 송산공원까지 왕복한다. 참고 사진은 게임에 포함하지 않았다.

## 영종역사관 실내

[정문](http://127.0.0.1:8092/?jin=museum)에서 E 또는 입장 버튼을 누르거나 유리문으로 걸어 들어간다. W/S로 걷고 A/D로 회전하며 드래그로 시선을 돌린다. 전시물 근처에서 Q로 해설을 읽는다. F/G는 위층과 아래층 로비로 바로 이동한다. E로 정문 밖으로 나가거나 3층 출구로 걸어 나가 선사문화마당을 둘러볼 수 있다.

- [1층](http://127.0.0.1:8092/?jin=museum&inside) 선사시대부터 고려까지의 전시, 어린이 체험 공간과 교육실
- [2층](http://127.0.0.1:8092/?jin=museum&inside&floor=2) 영종진과 근현대 생활, 공항
- [3층](http://127.0.0.1:8092/?jin=museum&inside&floor=3) [김찬삼 세계여행 기획전](https://www.yeongjong.go.kr/tour/pst/view.do?pst_id=culture_history&pst_sn=338380&search=c2xUTFRHb29DZVZtaUxhRGVtSk1XQT09)을 주제로 구성한 전시

[층별 시설표](https://www.yeongjong.go.kr/tour/content/view.do?sn=827), [상설전시 입구의 안내도](https://www.yeongjong.go.kr/tour/pst/view.do?pst_id=culture_history&pst_sn=332343&search=c2xUTFRHb29DZVZtaUxhRGVtSk1XQT09), [문화재단 실내 사진](https://www.jcf.or.kr/main/space/museum7.jsp)을 참고했다. 통로 폭과 진열 위치는 추정했고 전시물은 주제를 보여주는 게임용 모형이다. 로컬 서버 실행 후 `node tests/browser/history-test.cjs`로 각 층 해설 접근성, 입장과 퇴장, 모바일 화면 전환을 확인한다.

[실내 관람 방법](../actions/visit.md) · [씨사이드파크](seaside.md)

# 영종역과 인천공항

[지역별 안내](README.md) · [프로젝트 홈](../../README.md)

## 영종역

[영종역 앞 광장](http://127.0.0.1:8092/?yeongjong-station)에서 중앙 계단을 따라 3층 대합실과 연결통로를 지나 반대편 출구로 갈 수 있다. [공항철도 역 안내](https://www.airportrailroad.com/train/normal/info/077/0)와 [국가철도공단 역사 소개](https://www.kr.or.kr/boardCnts/view.do?boardID=52&boardSeq=1104247)를 참고했다. 치수와 배치는 게임용으로 조정했다.

## 공항철도 승강장

[영종](http://127.0.0.1:8092/?arex=yeongjong) ↔ [운서](http://127.0.0.1:8092/?arex=unseo) ↔ [공항화물청사](http://127.0.0.1:8092/?arex=cargo) ↔ [인천공항1터미널](http://127.0.0.1:8092/?arex=t1) ↔ [인천공항2터미널](http://127.0.0.1:8092/?arex=t2)

[열차 탑승과 하차 예약](../actions/arex.md)

사진 참고 자료는 [영종역](https://ko.wikipedia.org/wiki/영종역), [운서역](https://ko.wikipedia.org/wiki/운서역), [공항화물청사역](https://ko.wikipedia.org/wiki/공항화물청사역), [인천공항1터미널역](https://ko.wikipedia.org/wiki/인천공항1터미널역), [인천공항2터미널역](https://ko.wikipedia.org/wiki/인천공항2터미널역)의 위키백과 사진이다.

## 인천공항 실내

| 일반구역 | 출발층 | 편의시설 | 도착층 | 교통센터 |
| --- | --- | --- | --- | --- |
| 제1여객터미널 | [3F](http://127.0.0.1:8092/?t1&inside) | [2F](http://127.0.0.1:8092/?t1&inside&floor=2) | [1F](http://127.0.0.1:8092/?t1&inside&arrival) | [B1](http://127.0.0.1:8092/?t1&inside&floor=b1) |
| 제2여객터미널 | [3F](http://127.0.0.1:8092/?t2&inside) | [2F](http://127.0.0.1:8092/?t2&inside&floor=2) | [1F](http://127.0.0.1:8092/?t2&inside&arrival) | [B1](http://127.0.0.1:8092/?t2&inside&floor=b1) |

터미널 근처에서 E 또는 터미널 입장 버튼으로 들어간다. W/S는 이동, A/D는 회전, 드래그는 시선 변경, Shift는 달리기다. 실내 지도에서 ↕ 표시를 찾아 중앙 에스컬레이터의 녹색선으로 걸어가면 자동으로 탑승한다. 2층에서 내리면 뒤를 돌아 다음 목적층이 적힌 옆 통로로 이동한다. 1층과 3층 출구 앞에서 E나 Esc로 입장 전 위치로 복귀한다.

엘리베이터 단축키 F는 1층과 3층을 연결하고 G는 2층으로 이동한다. 2층에서는 F로 3층, G로 1층에 간다. 모바일에서는 목적층 버튼을 누른다.

[공항 실내 지도](https://www.airport.kr/geomap/ap_ko/view.do)와 [공식 사진 갤러리](https://www.airport.kr/co_ko/587/subview.do)를 참고해 일반구역을 축약했다. B1 교통센터의 개찰구와 상가, 2층 식당가와 휴게공간은 게임용 구성이다. 면세구역, 탑승동 및 그 외 층은 포함하지 않는다. 전광판 정보, 카운터 번호와 매장 배치는 게임용이며 실제 운항·길찾기에 사용할 수 없다.

로컬 서버에서 `node tests/browser/hall-test.cjs`로 두 터미널의 입장과 층 이동을 확인한다. `node tests/browser/escalator-test.cjs`로 양쪽 터미널의 상·하행 8개 구간을 확인한다.

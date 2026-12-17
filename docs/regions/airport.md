# 영종역과 인천공항

[지역별 안내](README.md) · [프로젝트 홈](../../README.md)

## 영종역

[영종역 앞 광장](http://127.0.0.1:8092/?yeongjong-station)에서 중앙 계단을 따라 3층 대합실과 연결통로를 지나 반대편 출구로 갈 수 있다. [공항철도 역 안내](https://www.airportrailroad.com/train/normal/info/077/0)와 [국가철도공단 역사 소개](https://www.kr.or.kr/boardCnts/view.do?boardID=52&boardSeq=1104247)를 참고했다. 치수와 배치는 게임용으로 조정했다.

## 공항철도 승강장

[영종](http://127.0.0.1:8092/?arex=yeongjong) ↔ [운서](http://127.0.0.1:8092/?arex=unseo) ↔ [공항화물청사](http://127.0.0.1:8092/?arex=cargo) ↔ [인천공항1터미널](http://127.0.0.1:8092/?arex=t1) ↔ [인천공항2터미널](http://127.0.0.1:8092/?arex=t2)

[열차 탑승과 하차 예약](../actions/arex.md)

사진 참고 자료는 [영종역](https://ko.wikipedia.org/wiki/영종역), [운서역](https://ko.wikipedia.org/wiki/운서역), [공항화물청사역](https://ko.wikipedia.org/wiki/공항화물청사역), [인천공항1터미널역](https://ko.wikipedia.org/wiki/인천공항1터미널역), [인천공항2터미널역](https://ko.wikipedia.org/wiki/인천공항2터미널역)의 위키백과 사진이다.

## 인천공항 실내

| 일반구역 | 출발층 | 도착층 |
| --- | --- | --- |
| 제1여객터미널 | [3F](http://127.0.0.1:8092/?t1&inside) | [1F](http://127.0.0.1:8092/?t1&inside&arrival) |
| 제2여객터미널 | [3F](http://127.0.0.1:8092/?t2&inside) | [1F](http://127.0.0.1:8092/?t2&inside&arrival) |

터미널 근처에서 E 또는 터미널 입장 버튼으로 들어간다. W/S는 이동, A/D는 회전, 드래그는 시선 변경, Shift는 달리기다. F 또는 층 이동 버튼으로 반대 층 중앙으로 이동한다. E나 Esc로 입장 전 위치로 복귀한다.

[공항 실내 지도](https://www.airport.kr/geomap/ap_ko/view.do)와 [공식 사진 갤러리](https://www.airport.kr/co_ko/587/subview.do)를 참고해 일반구역을 축약했다. 층 전환과 입장은 장면 전환 방식이며 면세구역, 탑승동 및 그 외 층은 포함하지 않는다. 전광판 정보, 카운터 번호와 매장 배치는 게임용이며 실제 운항·길찾기에 사용할 수 없다.

로컬 서버에서 `node tests/browser/hall-test.cjs`로 두 터미널의 입장과 층 이동을 확인한다.

# 레일바이크 타기

[행동별 안내](README.md) · [프로젝트 홈](../../README.md)

승강장에서 E나 바로 타기 버튼으로 출발한다. 지나가는 바이크에 빈자리가 있으면 함께 타기(E)로 동승할 수 있다. 4명 만석일 때는 다음 차를 기다린다. 뒷차가 앞차에 닿으면 두 차량이 함께 움직인다. 운행 중 E를 누르면 현재 위치 옆 산책로에 내린다. 마지막 사람이 내린 빈 차량은 승강장으로 복귀한다.

[탑승장](http://127.0.0.1:8092/?seaside)에서 E로 탑승한다. A/D나 드래그로 좌우를 볼 수 있다. 주행 중에는 화면 왼쪽 위에 가까운 시설을 표시한다. 탑승 전 V를 누르면 [하늘구름광장](http://127.0.0.1:8092/?cloud), [카페](http://127.0.0.1:8092/?railview=CAFE%20GEON), [광장](http://127.0.0.1:8092/?railview=물놀이장과%20야외무대), [폭포](http://127.0.0.1:8092/?railview=경관폭포) 등 관람 시점을 순환한다.

- [인천시설공단 노선 안내](https://www.insiseol.or.kr/park/seaside/facility/railbike.jsp)에서 왕복 거리와 주요 시설 순서를 확인했다. [공원 시설 배치 안내](https://www.insiseol.or.kr/park/seaside/introduce/facility.jsp), 네이버 위성지도 [물놀이장 주변](https://map.naver.com/p/search/씨사이드파크어린이물놀이장?c=17.00,0,0,2,dh)과 [송산공원](https://map.naver.com/p/search/영종송산공원?c=15.00,0,0,2,dh)을 지도상의 해안선과 도로에 맞춰 대조했다.
- 네이버 거리뷰 [광장 앞 선로](https://map.naver.com/p/search/씨사이드파크물놀이장?c=15.00,0,0,0,adh&p=Fr4Qban_56TVKQfuEzR8YQ,107,10,80,Float), [해안 자전거길](https://map.naver.com/p/search/씨사이드파크물놀이장?c=16.00,0,0,2,adh&p=fWjRpLCmF3otbHqq3UlRmg,134,10,80,Float), [송산공원 수림](https://map.naver.com/p/search/영종송산공원?c=17.00,0,0,2,adh&p=XTWYHi84TVWmfAcYb8Gh7w,-18,10,80,Float)과 제공된 사진 6장을 참고했다.
- src/transport/rail.js의 선형과 시설 좌표는 게임용 근사치다. 탑승장부터 회차 곡선 중앙까지 2,800m로 설정했다. 회차 방식, 쌍아치의 정확한 위치와 크기, 수목 배치, 폭포 수량은 추정했고 인천대교 원경은 축소했다. CAFE GEON은 제공 사진의 간판을 반영했다. 계절별 운영 상태와 현재 상호는 반영하지 않는다.
- 서버를 실행하고 `node tests/browser/walk-test.cjs`로 관람 시점과 왕복, 자동 하차, 영종진 등산, 모바일 버튼을 확인할 수 있다.

[씨사이드파크와 영종해안남로](../regions/seaside.md)

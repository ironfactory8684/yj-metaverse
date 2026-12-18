# 백운산과 용궁사

[용궁사](http://127.0.0.1:8092/?yonggungsa) 마당에서 왼쪽 흙길을 따라 [백운산 정상](http://127.0.0.1:8092/?baegunsan)으로 올라갈 수 있다. [하늘고 방면](http://127.0.0.1:8092/?baegunsan&hike=haneul)과 [운서초 방면](http://127.0.0.1:8092/?baegunsan&hike=unseo)에서도 출발할 수 있다. [남릉 갈림길](http://127.0.0.1:8092/?baegunsan&hike=south)에서 북쪽으로 오르면 [백운산전망대](http://127.0.0.1:8092/?baegunsan&hike=lookout)와 정상으로 갈라진다.

M으로 지도를 열고 확대하면 25m 간격 등고선과 노란 등산로가 보인다. V로 경내와 정상, 능선 전경을 볼 수 있다. 등산로 주변에서는 경로를 따라 정상까지 남은 평면 거리를, 길에서 벗어나면 직선거리를 표시한다.

## 지형과 자료

- [네이버 지형지도](https://map.naver.com/p/entry/place/16582047?c=14.32,0,0,3,dh)에서 확인한 능선과 분기 형태를 게임의 도로와 건물에 맞춰 재구성했다. 등산로는 GPS 실측 경로가 아니며 실제 산행 안내용으로 사용할 수 없다.
- [인천투어 백운산](https://itour.incheon.go.kr/ssst/ssst/detail.do?cotId=ITD21121611305636874)의 정상 255m와 산행 코스, [용궁사](https://itour.incheon.go.kr/ssst/ssst/detail.do?cotId=ITD21122714413216128)와 [전망대](https://itour.incheon.go.kr/ssst/ssst/detail.do?cotId=APD21112609134178098) 사진을 참고했다.
- 표고는 [Mapzen Terrain Tiles on AWS](https://registry.opendata.aws/terrain-tiles/)의 Skadi N37E126 1초각 자료를 게임 좌표계의 10m 격자에 보간했다. [원자료 및 저작자 표시](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). 정상과 전망 데크, 용궁사 마당은 평탄화했고 기존 도로와 건물 경계에서는 표고를 낮췄다. 전망대와 용궁사 높이는 게임 내 보정값이다.
- 원본 N37E126.hgt.gz를 내려받은 뒤 프로젝트 루트에서 `node scripts/baegun-dem.mjs /path/to/N37E126.hgt.gz`로 표고 격자를 다시 만들 수 있다. 실행 중 외부 지도 요청은 없다.

## 용궁사 경내

[영종구 문화관광](https://www.yeongjong.go.kr/tour/theme_tour/view.do?trspt_sn=110)과 인천투어의 사진을 참고해 대웅보전의 꽃살문과 기단, 중앙 돌계단과 미륵불, 범종각과 느티나무 지지대를 모델링했다. [국가유산청 용궁사 자료](https://digital.khs.go.kr/heri/heriDetail.do?ctptNo=2112300150000&ctptUid=13898859736752806017)를 참고해 미륵불은 좌대를 포함한 게임 모델 높이를 11m로 설정했다. 전각 간 거리와 세부 치수, 단청 문양과 현판 글씨는 사진을 바탕으로 추정한 표현이다.

## 용궁사 진입로

[용궁사로 시작 지점](http://127.0.0.1:8092/?baegunsan&hike=approach)에서 포장도로를 따라가면 범종각 앞을 지나 마당으로 진입한다. 네이버 거리뷰의 [숲길](https://map.naver.com/p/?p=BuPM4whMjQRHKZIi3oVARg,-95,10,80,Float), [쉼터](https://map.naver.com/p/?p=h80EulwXfdVnWwVXXfNq5A,-95,10,80,Float), [경내 입구](https://map.naver.com/p/?p=xqWklENIfaAywgGrirQaxw,-95,10,80,Float)를 참고했다. 길의 폭과 길이, 경사는 게임의 기존 도로와 마당 높이에 맞췄다.

## 백운사와 정상 전망 시설

[백운사 마당](http://127.0.0.1:8092/?baegunsa)에서 V로 대웅전, 관세음보살상과 종각, 지장전 순서로 둘러볼 수 있다. [백운사 답사 사진](https://blog.naver.com/pregov/223883091712)의 숲쟁이로 97-47 주소와 0.3km 이정표를 참고해 숲쟁이로 끝 건물군을 재구성하고 운서초 방면 갈림길과 연결했다. 건물 배치와 숲길은 추정이며 지장전은 바깥에서 불상 벽을 볼 수 있도록 앞면을 열었다.

[인천투어 백운산](https://itour.incheon.go.kr/ssst/ssst/detail.do?cotId=ITD21121611305636874)과 [전망대](https://itour.incheon.go.kr/ssst/ssst/detail.do?cotId=APD21112609134178098) 사진을 참고해 돌길, 계단과 난간, 망원경, 조망 안내판을 모델링했다. 게임의 두 조망 지점에 공통 디자인을 적용했다. 안내판 그림은 게임용 일러스트이며 망원경은 경관용이다.

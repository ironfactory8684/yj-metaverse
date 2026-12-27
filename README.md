# 영종 드라이브

Three.js로 영종도의 도로와 해안, 공항을 탐험하는 멀티플레이 웹 게임입니다.

[지역별 안내](docs/regions/README.md) · [행동별 안내](docs/actions/README.md) · [데이터 출처와 배포](docs/reference.md)

## 프로젝트 구조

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
| `docs/` | 지역별·행동별 안내와 기술 자료 |
| `dist/`, `artifacts/screenshots/` | 배포용 빌드와 로컬 화면 캡처 |

## 개발 기여 방법

1. 저장소를 복제하고 작업용 브랜치를 만듭니다. Node.js 22 이상을 사용합니다.
2. 프로젝트 루트에서 아래 명령을 실행합니다.

   ```sh
   npm ci
   npm run build
   npm start
   ```

3. [메인 게임](http://127.0.0.1:8092/) 또는 [순환 코스](http://127.0.0.1:8092/loop.html)에서 변경 사항을 확인합니다.
4. `npm test`를 실행합니다. 단위 테스트를 모두 돌린 뒤 핵심 브라우저 시나리오를 병렬로 실행합니다. 테스트가 전용 서버를 직접 띄우므로 게임 서버를 켜 둘 필요가 없습니다. Google Chrome이 필요합니다.

   | 명령 | 범위 |
   | --- | --- |
   | `npm run test:unit` | 단위 테스트와 도로 연결 검사 |
   | `npm run test:browser` | 핵심 브라우저 시나리오 |
   | `node tests/run.mjs bus-test tide` | 이름을 지정한 시나리오만 |
   | `npm run test:all` | 모든 시나리오 |

   GitHub에서는 단위 테스트와 빌드를 자동으로 확인합니다.
5. 풀 리퀘스트에 변경 이유와 확인 방법을 적습니다. 화면이 달라졌다면 전후 스크린샷을 첨부합니다.

## 스타일 지침

- JavaScript는 ES 모듈을 사용하고 기존 파일의 들여쓰기, 작은따옴표, 세미콜론 생략 방식을 따릅니다.
- 파일명은 소문자와 하이픈으로, 함수와 변수는 `camelCase`로 작성합니다.
- 화면과 입력 연결은 `src/game.js`에 두고, 지역별 모델과 이동 규칙은 해당 기능 모듈에 작성합니다.
- 좌표계나 단위처럼 코드만으로 알기 어려운 가정은 주석으로 남깁니다.
- 새 장소나 조작법은 `docs/regions/` 또는 `docs/actions/`에 추가하고 해당 목록에도 연결합니다.

### 시내버스

`/?bus=station`은 17개 노선이 서는 영종역 하늘도시 방면 정류장에서 시작합니다. `/?bus`로 열면 영종하늘도서관 정류장 앞에서 시작합니다. 정류장 근처에서 다음 버스 도착 시간을 확인할 수 있습니다. 버스가 멈추면 원하는 노선의 타기 버튼을 누르세요. 같은 차에 탄 인원과 다음 정류장이 표시됩니다. 하차벨 버튼이나 E를 누르면 신청한 승객만 다음 정류장에서 자동으로 내립니다. 미니맵의 파란 번호는 운행 중인 버스, 녹색 번호는 정차 중인 버스입니다.

[타고버스 203번](https://tagobus.com/route/23/ICB365000060), [204번](https://tagobus.com/route/23/ICB365000445), [205번](https://tagobus.com/route/23/ICB368000003)과 [206번](https://tagobus.com/route/23/ICB368000041)의 국토교통부 TAGO 정류장 정보에서 순서와 위치를 가져와 게임 좌표로 변환했습니다. 정류장 사이 경로는 게임 도로망에서 계산하며 실제 운행 경로와 다를 수 있습니다. 기존 203~206번은 96초 간격으로 운행합니다. 정류장 정차는 8초입니다.

[타고버스 인천 목록](https://tagobus.com/city/23)에서 추가한 34개 노선은 `assets/data/bus-local.json`에 노선 ID와 영종·무의도 구간 정류장 좌표를 보관합니다. 노선별 원문은 `https://tagobus.com/route/23/{id}`에서 확인할 수 있습니다. 섬 밖 구간과 미정차 지점은 제외하고 게임 도로에서 순환합니다. M버스와 영종 마을버스는 480초, 나머지 추가 노선은 336초 간격입니다. 삼목선착장의 동인천행은 환승 안내만 제공합니다. ‘도착 정보’ 버튼으로 전체 도착 순서와 다음 정류장을 확인할 수 있습니다. 실시간 차량 데이터는 사용하지 않습니다.

도로망이나 `assets/data/bus*.json`을 바꾼 경우 `node scripts/bus-paths.mjs`으로 경로를 다시 생성하고 `node --test tests/unit/bus.test.js tests/unit/park-signals.test.js`로 검증합니다.

## 영종도 방명록 운영

노트플러스 호스트(ironfactory-1.tail9dd850.ts.net)에 별도 Compose 프로젝트를 실행한다. 노트플러스 DB나 로그인 정보는 사용하지 않는다. 로컬 npm start는 현재 폴더의 .guestbook.json을 사용한다.

1. 서버에 이 저장소의 server/guestbook*.mjs와 deploy/guestbook/을 같은 디렉터리 구조로 복사한다.
2. openssl rand -hex 32로 생성한 동일한 YJ_GUESTBOOK_SECRET 값을 서버의 deploy/guestbook/.env(권한 600)와 영종도 Vercel Production 환경 변수에 저장한다. 공개 변수로 지정하지 않는다.
3. deploy/guestbook에서 docker compose up -d --force-recreate를 실행한다. 127.0.0.1:18093 포트를 사용한다. 단일 인스턴스로 유지하며 글은 최대 10,000건까지 yeongjong_posts 볼륨의 .guestbook.json에 저장된다. 백업 시 해당 볼륨을 포함한다.
4. 전용 Nginx는 127.0.0.1:18094에서 실행된다. docker compose exec -T nginx nginx -t로 확인하고 최초 1회 tailscale funnel --bg --set-path=/yeongjong http://127.0.0.1:18094 를 실행한다. 기존 루트는 3201을 유지한다.
5. 작성 제한은 접속 주소별로 글·댓글 10분 5건, 하루 30건, 좋아요 10분 60건이다. 주소는 Vercel 프록시가 전달하므로 프록시와 방명록 서버를 함께 배포한다. 한도를 넘은 요청은 거절하며 기존 글은 지우지 않는다. 부적절한 글은 컨테이너를 멈춘 뒤 볼륨의 .guestbook.json에서 해당 항목을 지운다.
6. 영종도 사이트를 재배포하고 /api/guestbook의 GET 응답이 200인지 확인한다. 서로 다른 브라우저에서 작성·열람 및 본인 삭제를 확인한다.

9.81파크 전체 기록도 같은 서버의 `/api/race981`이 맡고, `yeongjong_posts` 볼륨의 `.race981.json`에 저장한다. 처음 배포할 때는 `server/race981.mjs`도 복사한 뒤 3번 명령을 다시 실행하고 `/api/race981`의 GET 응답이 200인지 확인한다. 로컬에서는 현재 폴더의 `.race981.json`을 사용한다.

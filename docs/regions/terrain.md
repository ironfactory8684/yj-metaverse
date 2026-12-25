# 영종도와 무의도의 지형과 도로 경사

[지역별 안내](README.md) · [백운산과 용궁사](baegun.md) · [남쪽 해안](south.md) · [자료와 배포](../reference.md)

## 고도 자료

[Mapzen Terrain Tiles on AWS](https://registry.opendata.aws/terrain-tiles/)의 Skadi N37E126 타일에서 영종도와 무의도, 소무의도, 실미도 등 지도에 포함된 육지를 감싸는 범위를 추출했다. [원자료와 저작자 표시](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)를 참고할 수 있다.

- 기준점은 동경 126.5°, 북위 37.49°다. 게임 안에서 동쪽이 +X, 남쪽이 +Z이고 단위는 미터다.
- 원본의 표본 간격은 1초각으로 게임 좌표계에서 동서 약 24.6m, 남북 약 30.8m다. 추출한 격자는 1,097열 × 734행이다.
- `src/terrain/island-dem.js`의 `rawHeight(x,z)`는 인접한 네 표본 사이를 쌍선형으로 보간한다. 음수와 결측 표본은 0으로 저장하고, 격자 밖의 좌표에도 0을 반환한다.
- 게임 실행 시 이 파일을 읽으므로 외부 표고 서비스에 접속할 필요가 없다.

## 게임 내 높이

`src/terrain/elevation.js`의 `terrainHeight(x,z)`는 도로와 기존 시설을 고려해 보정한 높이다. 게임은 X축 −13,000~7,600m, Z축 −6,800~14,000m 구간에 20m 간격의 삼각형 격자를 만든다. 범위 밖의 공통 지형 높이는 0이다. 육지 표고에서 4m를 빼고 최솟값을 0으로 정해 해안 저지대를 게임 기준면에 맞췄다. 물과 해변에 인접한 격자점도 0으로 유지한다.

일반 도로 주변은 가로·세로 20m마다 높이 차이를 1.6m 이내로 제한해 대각선 방향에서도 경사가 약 11.32%를 넘지 않게 설계했다. 공항, 주요 시설과 해안은 기존 구조물에 맞춰 지면을 낮춘다. 공항 고가도로와 [백운산](baegun.md)의 등산로·전망대에는 별도 높이 처리가 있다. 따라서 백운산 정상에서 공통 지형의 높이가 0이어도 개별 산 모델은 유지된다.

원본 표고는 개별 도로의 노면 높이나 경사를 직접 측량한 자료가 아니다. 급경사 완화와 시설 주변 평탄화 때문에 지형과 도로의 높이는 실제 값과 달라질 수 있다. 좁은 절개지와 제방, 최신 매립지의 세부 형태는 정확히 재현되지 않는다. 길찾기나 산행 안내에는 사용할 수 없다.

## 재생성 및 검증

프로젝트 루트에서 다음 명령을 실행한다. 지도 범위는 `assets/data/island.json`과 `assets/data/south.json`의 육지 외곽선으로 결정된다.

```sh
curl -fLsS https://s3.amazonaws.com/elevation-tiles-prod/skadi/N37/N37E126.hgt.gz -o /tmp/N37E126.hgt.gz
node scripts/island-dem.mjs /tmp/N37E126.hgt.gz
node --test tests/unit/terrain.test.js
```

생성 파일 상단에 원본 압축 파일의 SHA-256을 기록한다. 테스트는 고도 표본과 보간값, 공항과 백운산의 기준 높이, 무의도 산지와 도로 경사를 검사한다.

# 지역 대장 그림 · guardians-v1

[그림 확인](https://gpt-art.animal2.pages.dev/tools/guardians) · [기준 데이터](https://github.com/mundeok/animal2/blob/edd80dc6e55e8b3c5602701e03bb74a552475cf6/static/team-battle/team-data.js)

new-art의 LEADERS에서 team의 마지막 동물과 badge를 가져왔다. manifest.json의 경로는 저장소 루트 기준이다. 이번 묶음에는 새 이미지 23개가 있다. 본판 통합은 보류한다.

| 지역 키 | 동물 | 배지 |
|---|---|---|
| garden | 장수하늘소 | 꽃잎 배지 |
| underground | 맹꽁이 | 흙덩이 배지 |
| pond | 황쏘가리 | 물방울 배지 |
| desert | 설표범 | 모래바람 배지 |
| polar | 일각고래 | 얼음꽃 배지 |
| sea | 흰수염고래 | 파도 배지 |
| deepsea | 돌고래 | 산호 배지 |
| jungle | 수마트라 호랑이 | 줄무늬 배지 |
| forest | 반달가슴곰 | 도토리 배지 |

## 연결 방법

- animals 폴더의 지역 키별 투명 PNG는 768×768이며 왼쪽을 향한다. 전신의 긴 변을 720px에 맞추고 가운데에 배치했다. 정사각형 전체를 기준으로 발이나 왕관을 정렬하면 고래처럼 가로로 긴 동물에 여백이 생긴다. 기존 measure 방식으로 불투명 영역을 재고, 대장 그림은 이미 왼쪽을 향하므로 기존 FACES_RIGHT 반전을 중복 적용하지 않는다.
- crown.png와 badges 폴더의 PNG는 각각 256×256이다. 왕관은 별도 레이어로 표시한다. 실루엣은 Claude 쪽 코드에서 대장 PNG의 투명도를 유지한 채 처리한다. 야생 포획용 이미지와 수집 데이터는 그대로 둔다.
- backgrounds 폴더의 garden, underground, pond, champion은 756×504 WebP다. 대장전일 때만 새 배경을 지정한다. 화단과 땅속의 상대 발 위치는 화면 왼쪽에서 약 72%, 위에서 약 46% 지점이다. 연못은 오른쪽 수면에 배치한다. 기존 여섯 곳은 static/arena-v1의 배경을 재사용한다.
- 챔피언전은 manifest.champion을 우선한다. 다음 일반 대결을 시작할 때 별도로 넣은 배경과 위치를 초기화한다. 이 묶음은 이미지와 독립 미리보기만 제공한다.

```js
const assets = await fetch('static/guardians-v1/manifest.json').then(r => r.json());
const leader = assets.leaders[job.area];
const specialBackground = job.champion ? assets.champion : job.leader ? leader?.background : null;
```

종별 그림은 게임용 표현으로 실제 동물 사이의 크기 비율을 나타내지 않는다. 돌고래는 LEADERS의 표기를 유지하고 병코돌고래 형태로 묘사했다. 일각고래는 엄니가 발달한 수컷, 황쏘가리는 무늬가 엷은 성체 모습이다.

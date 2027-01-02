# 백두산·철원 평야·설악산 이동 지도

[한반도 지도](https://gpt-art.animal2.pages.dev/tools/korea)에서 지역을 고르거나 아래 링크로 바로 이동합니다. 위쪽 지역 이름을 누르면 세 지도를 차례로 볼 수 있습니다.

| 미리보기 | 이동 자료 | 출발 | 도보 | 관찰 지점 |
|---|---|---|---|---|
| [백두산](https://gpt-art.animal2.pages.dev/tools/north?area=baekdu) | [좌표](../baekdu-v1/layout.json) · [그림](../baekdu-v1/map.webp) | (10,18) | 190칸 | 천지, 꽃밭, 바위 언덕 |
| [철원 평야](https://gpt-art.animal2.pages.dev/tools/north?area=cheorwon) | [좌표](../cheorwon-v1/layout.json) · [그림](../cheorwon-v1/map.webp) | (11,18) | 265칸 | 마을 어귀, 갈대 물가, 추수한 논 |
| [설악산](https://gpt-art.animal2.pages.dev/tools/north?area=seorak) | [좌표](../seorak-v1/layout.json) · [그림](../seorak-v1/map.webp) | (9,18) | 147칸 | 바위산, 나무다리, 단풍 숲 |

## Claude 연결 메모

- 세 지역의 1344×1120 그림은 각각 24열 20행입니다. 왼쪽 위 (0,0)부터 56px 단위로 tiles[y][x]의 문자 0은 도보, 3은 차단입니다. 발은 칸 중앙입니다. 출발점에서 상하좌우로 602칸 모두 연결됩니다. 설악산 계곡은 y=8 다리로만 건넙니다.
- lamp가 null이면 밤에 조명을 그리지 않습니다. stops는 관찰 안내입니다. 실제 탐방로와 다른 게임용 풍경이며 계절은 시각적 표현입니다. 실제 조우 타일과 대장 위치는 별도로 정합니다.
- 시험판에서는 선택한 지역만 불러오고 [확정 동물 목록](../../docs/korea-v1/plan.json)을 사용합니다. 설악산 다람쥐는 기존 도감을 공유합니다. 추가 출현 동물은 지역 완주에 요구하지 않습니다. 백두산 물가 동물은 천지에 산다고 설명하지 않습니다.
- 브라우저에서 320·768·1100px 너비로 지역 이동, 목적지 도착, 탐험가 변경, 밤 전환과 출발점 복귀를 확인했습니다. 실제 기기와 동물 조우, 퀴즈, 저장, 대결은 별도 검수 대상입니다.

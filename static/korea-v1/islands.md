# 울릉도와 독도 · 이동 지도 1판

[울릉도 걷기](https://gpt-art.animal2.pages.dev/tools/islands?area=ulleung) · [독도 걷기](https://gpt-art.animal2.pages.dev/tools/islands?area=dokdo) · [확정 기획](../../docs/korea-v1/README.md)

| 지역 | 좌표 | 출발 | 도보 | 관찰 지점 |
|---|---|---|---|---|
| [울릉도](../ulleung-v1/map.webp) | [layout.json](../ulleung-v1/layout.json) | (10,18) | 158칸 | 숲속 집, 폭포, 바다 전망대 |
| [독도](../dokdo-v1/map.webp) | [layout.json](../dokdo-v1/layout.json) | (4,15) | 119칸 | 동도 등대, 서도 전망, 바위 아치 |

## Claude 연결 메모

- 각 그림은 1344×1120, 24열 20행, 칸당 56px입니다. 왼쪽 위 (0,0)에서 tiles[y][x]의 문자 0은 도보, 3은 차단입니다. 발은 칸 중앙에 둡니다. 모든 도보 칸은 출발점에서 상하좌우로 연결됩니다.
- 실제 탐방로를 재현하지 않은 게임용 풍경입니다. 독도는 동도에서만 이동합니다. stops는 관찰 안내, lamp는 야간 조명 중심입니다. 두 섬을 바로 오가는 링크는 미리보기용입니다.
- 시험판에서 선택한 지역만 불러오고 기존 무작위 조우 규칙을 유지해 주세요. [동물 목록](../../docs/korea-v1/plan.json)의 others, leader, alsoAppears를 구분합니다. 울릉도 칡소는 목장 수첩 전용입니다. 독도 강치는 독도 대장전 승리 후 이야기에서만 만납니다.
- [공용 걷기 코드](../homigot-v1/walk.js)는 지도 검수용입니다. 동물, 대결, 저장, 본판 통합은 포함하지 않습니다.

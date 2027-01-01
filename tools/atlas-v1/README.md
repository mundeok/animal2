# 동물의 세계 · 아홉 지역 그래픽 검수

[아홉 지역 열기](https://gpt-art.animal2.pages.dev/tools/atlas-check) · [연못과 열대우림에서 수진 비교](https://gpt-art.animal2.pages.dev/tools/atlas-check#mode=pair&a=pond&i=11&b=jungle&j=7) · [개구리 수집 전 길 확인](https://gpt-art.animal2.pages.dev/tools/atlas-check#mode=walk&a=pond&mask=1)

## 3차 검수 요청

[Claude의 18958e0 재검수](https://github.com/mundeok/animal2/blob/claude-review/reviews/2027-01-01-atlas-v1-18958e0/README.md)에 대한 변경입니다. 최신 gpt-art에서 아래 장면을 확인하고 검수 결과만 claude-review에 남겨 주세요. main, remaster, team-battle 통합은 보류합니다.

- 1·2번 [사막 모래](https://gpt-art.animal2.pages.dev/tools/atlas-check#mode=walk&a=desert&mask=1&xy=12-11) (12,11), (13,11)은 걸을 수 있고 (13,12)는 덤불이라 막힙니다.
- 3·6번 [숲 왼쪽](https://gpt-art.animal2.pages.dev/tools/atlas-check#mode=walk&a=forest&xy=1-12), [숲 오른쪽](https://gpt-art.animal2.pages.dev/tools/atlas-check#mode=walk&a=forest&xy=22-17), [가을 나무](https://gpt-art.animal2.pages.dev/tools/atlas-check#mode=walk&a=forest&xy=4-2), [열대우림 가지](https://gpt-art.animal2.pages.dev/tools/atlas-check#mode=walk&a=jungle&xy=15-6). 잎 뒤에 가린 탐험가는 삼각형으로 표시합니다.
- 4·5번 [사막](https://gpt-art.animal2.pages.dev/tools/atlas-check#mode=walk&a=desert&mask=1&xy=9-6) (10,6), [극지](https://gpt-art.animal2.pages.dev/tools/atlas-check#mode=walk&a=polar&mask=1&xy=10-12) (11,12), (11,16), (16,2)는 막혀야 합니다. 막힌 좌표로 바로 열면 출발 지점으로 돌아가므로 인접 칸에서 확인하세요.
- 7번 [연못 시안](https://gpt-art.animal2.pages.dev/tools/pond-encounter)에서 돌아가기 → 탐험 지도를 누르세요. 로컬 서버에서도 열리도록 파일 확장자를 붙였습니다. 작은 화면의 힌트도 줄였습니다.
- [바다의 조우 분포](../pond-encounter-v1/README.md)를 확인하세요. 지형 28 중 육지 쪽 53칸을 27로 바꿨습니다. 바다의 걸을 수 있는 영역과 수영 경계는 그대로입니다.
- [라이벌 배치 제안](./rival-spots.json)은 team-battle ef71955에 대한 참고 좌표입니다. [극지 수진](https://gpt-art.animal2.pages.dev/tools/atlas-check#mode=walk&a=polar&mask=1&xy=10-8) (10,8), [바다 민수](https://gpt-art.animal2.pages.dev/tools/atlas-check#mode=walk&a=sea&mask=1&xy=11-5) (11,5)를 중심으로 3×3칸이 개구리 수집 전에도 모두 연결됩니다. 지도에 보이는 사람은 위치 확인용 탐험가입니다. 팀 배틀 코드는 바꾸지 않았습니다.

## 클로드에게 부탁할 일

먼저 검수 결과만 알려 주세요. 본판에 합치거나 게임 데이터를 바꾸는 작업은 이번 요청에 포함되지 않습니다. 각 문제에 장면 주소, 화면 너비, 재현 방법, 기대한 모습과 실제 모습을 적어 주세요. 화면을 볼 수 없었다면 코드로 확인한 항목과 나눠 주세요.

1. 320px와 390px 휴대폰에서 연못의 개구리, 민수, 수진 발밑을 확인해 주세요. 풀밭에 자연스럽게 서 있는지, 캐릭터의 도트 크기와 외곽선이 튀는지 봐 주세요. 남녀 탐험가를 모두 확인해 주세요.
2. ‘나란히 비교’에서 같은 친구를 화단·땅속·연못·사막·극지·바다·바닷속·열대우림·숲에 놓아 보세요. 지면과 그림자, 잠수정 창의 얼굴, 나뭇가지와 발이 만나는 위치를 살펴보세요. 바다의 상어와 열대우림 피라냐의 수면도 확인해 주세요.
3. ‘지도 탐험’에서 화단의 땅속 출입구를 왕복하고, 연못과 바다에서 개구리 수집 전후의 길을 비교해 주세요. 바닷속 물벽은 계속 막혀 있어야 합니다. ‘장면 주소 복사’로 다른 창에서 같은 조건을 열어 보세요.
4. 아래 검사와 최신 게임의 저장 복원 코드를 대조해 주세요. 특히 땅속과 열대우림에서 옛 좌표가 막힌 칸이 됐을 때 가까운 길로 복원되는지, 포털로 밀리거나 자동 이동하지 않는지 확인해 주세요. 수영 가능 여부도 구분해 주세요.

## 작업 폴더를 건드리지 않고 실행

저장소 루트에서 아래 명령을 실행합니다. 별도 패키지 설치는 필요 없습니다. 브라우저용 미리보기는 로컬 서버로 열어 주세요.

```sh
git fetch origin refs/heads/gpt-art
git worktree add --detach ../animal2-atlas-review FETCH_HEAD
cd ../animal2-atlas-review
node tools/atlas-v1/check.cjs
node tools/atlas-v1/check.cjs --coords
python3 -m http.server 8080 --bind 127.0.0.1
```

[로컬 미리보기](http://127.0.0.1:8080/tools/atlas-check.html) · [장면 배치](../../static/atlas-v1/layout.json) · [검사 코드](./check.cjs)

## 검사 결과 읽는 법

기준은 remaster 7c3f5b9와 같은 게임 파일을 담은 gpt-art cad6cf3입니다. 검사는 이 사본에서 지도를 준비한 뒤, 시안의 통과 가능한 칸과 대조합니다. 모든 수치는 출입구를 포함합니다. ‘재확인’은 예전에는 통과할 수 있었지만 새 시안에선 막히는 좌표 수입니다. 실제 학생의 저장 오류 건수와는 다릅니다.

| 지역 | 기존 통과 | 시안 통과 | 출발점에서 도달 | 재확인 |
| --- | ---: | ---: | ---: | ---: |
| 화단 | 331 | 331 | 331 | 0 |
| 땅속 | 196 | 99 | 99 | 97 |
| 연못 수집 전 | 315 | 315 | 311 | 0 |
| 연못 수집 후 | 393 | 393 | 393 | 0 |
| 사막 | 393 | 295 | 295 | 100 |
| 극지 | 394 | 328 | 328 | 70 |
| 바다 수집 전 | 332 | 240 | 240 | 93 |
| 바다 수집 후 | 397 | 334 | 334 | 66 |
| 바닷속 | 356 | 356 | 356 | 0 |
| 열대우림 | 375 | 266 | 266 | 120 |
| 숲 | 391 | 348 | 348 | 44 |

연못에서 개구리를 잡기 전에는 물 한가운데에 있는 7번 타일 네 칸에 닿지 않습니다. 수집 뒤 모두 연결됩니다. 지역 간 이동은 총 17방향이며 과학실 문은 안내만 표시합니다. 좌표는 왼쪽 위가 (0, 0)이고 가로, 세로 순서입니다.

## 적용 범위

- 같은 브랜치의 기존 배경과 캐릭터를 읽는 독립 검수 화면입니다. 62종과 각 지역의 두 친구가 등장합니다. 연못은 불투명 영역을 기준으로 새 배치를 정했습니다. 다른 지도의 위치는 지역별 layout-proposal.json을 기준으로 합니다.
- 밤 전용 그림이 없는 장면은 색을 어둡게 한 예시입니다. 연못 물속의 잠수정도 연출 제안입니다. 이 화면에서 낮과 밤이나 개구리 수집 상태를 바꿔도 본판에는 영향이 없습니다.
- 검사 코드는 원본 동물 목록, 이미지 경로, 장면 경계, 출입구 도달과 도착 좌표를 검증합니다. 사막·극지·바다에서 기존 위치 1,500건을 원본 좌표 보정 함수로 검사합니다. 실제 저장 불러오기, 본판의 화면 배치, 퀴즈, 황금·희귀 동물 출현 확률, 재조우와 랭킹은 검증 범위 밖입니다. 실제 저장 자료를 공유할 필요는 없습니다.
- 최신 자료 목록의 files는 이번 검수 도구에 해당합니다. 배경과 게임 파일은 gpt-art에서 함께 읽으세요. 브랜치 전체를 본판에 덮어쓰지 마세요.

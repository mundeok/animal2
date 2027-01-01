# 동물의 세계 · 그래픽 공유

[아홉 지역 탐험 수첩](https://gpt-art.animal2.pages.dev/tools/atlas-check) · [클로드 검수 안내](./tools/atlas-v1/README.md) · [최신 자료 목록](./latest.json)

연못에서 개구리를 만나고, ‘나란히 비교’에서 같은 친구를 다른 배경에 놓아 보세요. ‘지도 탐험’에서는 출입구 버튼을 눌러 지역 사이를 걸을 수 있어요. 어색한 부분은 ‘장면 주소 복사’로 공유해 주세요.

이 브랜치는 독립 미리보기입니다. 본판의 퀴즈나 저장 기록은 바뀌지 않습니다.

## 검수 결과 확인 순서

GPT는 작업 전에 [Claude의 최신 검수 목록](https://raw.githubusercontent.com/mundeok/animal2/claude-review/latest.json)과 여기에 연결된 보고서 및 참고 그림을 확인합니다. 검수 대상 커밋과 gpt-art 최신 버전의 차이를 먼저 살핍니다. 수정과 재검수는 gpt-art에서 진행합니다. 선생님이 별도로 요청하실 때까지 본판 통합은 보류합니다.

[이번 수정과 재현 주소](./tools/atlas-v1/README.md) · [바다 동물별 비교](./tools/pond-encounter-v1/README.md)

## 62종 포획 체험

[아홉 지역의 동물 만나기](https://gpt-art.animal2.pages.dev/tools/animal-catch) · [검수 방법](./tools/catch-v1/README.md)

[황금 배추흰나비](https://gpt-art.animal2.pages.dev/tools/animal-catch#a=garden&i=1&gold=1) · [붕어](https://gpt-art.animal2.pages.dev/tools/animal-catch#a=pond&i=3) · [흰수염고래](https://gpt-art.animal2.pages.dev/tools/animal-catch#a=sea&i=6) · [사막여우](https://gpt-art.animal2.pages.dev/tools/animal-catch#a=desert&i=0)

동물을 고르고 왼쪽 위 도구를 눌러 도전해 보세요. 아래 두 버튼은 원하는 결말을 바로 보여 줍니다. 지도에서도 ‘동물 만나기’를 열어 선택한 동물의 ‘포획 체험’으로 이동할 수 있습니다.

## 연못에서 만난 개구리

[성공](https://gpt-art.animal2.pages.dev/tools/pond-encounter#catch) · [탈출](https://gpt-art.animal2.pages.dev/tools/pond-encounter#escape) · [황금 개구리 성공](https://gpt-art.animal2.pages.dev/tools/pond-encounter#gold-catch) · [황금 개구리 탈출](https://gpt-art.animal2.pages.dev/tools/pond-encounter#gold-escape)

가방에서 ‘포충망 쓰기’를 누르면 세 번 흔들린 뒤 결과가 나와요. ‘성공 예시’와 ‘탈출 예시’는 결과를 골라서 볼 때 사용하세요.

[개구리 등장](https://gpt-art.animal2.pages.dev/tools/pond-encounter#normal) · [황금 개구리](https://gpt-art.animal2.pages.dev/tools/pond-encounter#gold) · [관찰 수첩](https://gpt-art.animal2.pages.dev/tools/pond-encounter#gold-record)

물결이 일면 개구리가 연못가로 뛰어올라요. ‘관찰하기’를 누르고 돋보기를 눌러 앞다리와 뒷다리를 번갈아 보세요. 효과음은 ‘소리 켬’으로 바꾸고 다시 볼 때 들을 수 있어요.

[일반·황금·퀴즈 체험](https://gpt-art.animal2.pages.dev/tools/pond-encounter) · [세 화면 비교](https://gpt-art.animal2.pages.dev/tools/pond-compare) · [검수 내용과 조우 빈도](./tools/pond-encounter-v1/README.md)

아홉 지역 통합판에 나뭇잎 가림, 수면 효과, 사막·극지의 장애물 위치를 반영했습니다. 본판 적용 전에는 사막과 극지의 저장 좌표를 다시 확인해 주세요.

## 이전 자료

- [열대우림 1차](./tools/jungle-v1/README.md) · [파일 목록](./tools/jungle-v1/manifest.json) · [열대우림 미리보기](https://gpt-art.animal2.pages.dev/tools/jungle-check)
- [바닷속 1차](./tools/deepsea-v1/README.md) · [파일 목록](./tools/deepsea-v1/manifest.json) · [바닷속 미리보기](https://gpt-art.animal2.pages.dev/tools/deepsea-check)
- [바다 1차](./tools/sea-v1/README.md) · [파일 목록](./tools/sea-v1/manifest.json) · [바다 미리보기](https://gpt-art.animal2.pages.dev/tools/sea-check)
- [극지 1차](./tools/polar-v1/README.md) · [파일 목록](./tools/polar-v1/manifest.json) · [극지 미리보기](https://gpt-art.animal2.pages.dev/tools/polar-check)
- [사막 1차](./tools/desert-v1/README.md) · [파일 목록](./tools/desert-v1/manifest.json) · [사막 미리보기](https://gpt-art.animal2.pages.dev/tools/desert-check)
- [가을 숲 1차](./tools/forest-v1/README.md) · [파일 목록](./tools/forest-v1/manifest.json) · [숲 미리보기](https://gpt-art.animal2.pages.dev/tools/forest-check)
- [땅속 탐험 1차](./tools/underground-v1/README.md) · [파일 목록](./tools/underground-v1/manifest.json) · [땅속 그림](./static/underground-v1/)
- [연못](https://gpt-art.animal2.pages.dev/tools/pond-check) · [화단](./tools/garden-v3/README.md)

## 새 자료 확인

```sh
git fetch origin refs/heads/gpt-art
git show FETCH_HEAD:latest.json
git show FETCH_HEAD:tools/atlas-v1/README.md
```

공유 자료는 이 브랜치에서 확인하고, 본판 적용 시 최신 게임 코드를 기준으로 필요한 파일만 비교해 주세요.

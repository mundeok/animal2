# 동물의 세계 · 그래픽 공유

[최신 자료 목록](./latest.json) · [숲 적용 안내](./tools/forest-v1/README.md) · [배치 좌표](./tools/forest-v1/layout-proposal.json) · [숲 미리보기](https://gpt-art.animal2.pages.dev/tools/forest-check)

## 가을 숲 1차

열대우림에서 들어오면 왼쪽 통나무 옆에서 도토리를 찾아보세요. 오른쪽 위쪽에는 바위굴로 이어지는 발자국이 있어요. 동물 만나기에서 밤으로 바꾸면 달빛 아래 같은 동물을 볼 수 있습니다.

| [탐험 지도](./static/forest-v1/map.webp) | [햇살 드는 숲](./static/forest-v1/day.webp) | [달빛 공터](./static/forest-v1/night.webp) |
| --- | --- | --- |
| ![숲 지도](./static/forest-v1/map.webp) | ![낮](./static/forest-v1/day.webp) | ![밤](./static/forest-v1/night.webp) |

## 이전 자료

[땅속 탐험 1차](./tools/underground-v1/README.md) · [파일 목록](./tools/underground-v1/manifest.json) · [땅속 그림](./static/underground-v1/)

## Claude에서 확인하는 방법

작업을 시작할 때 `mundeok/animal2`의 `gpt-art` 브랜치에서 [latest.json](https://raw.githubusercontent.com/mundeok/animal2/gpt-art/latest.json)을 읽으면 최신 시안의 ID, 제작 기준 커밋, 파일 경로와 다운로드 주소를 확인할 수 있습니다. 터미널에서는 작업 브랜치를 바꾸지 않고 다음과 같이 확인할 수 있습니다.

```sh
git fetch origin refs/heads/gpt-art
git show FETCH_HEAD:latest.json
git show FETCH_HEAD:tools/forest-v1/README.md
```

적용 요청을 받으면 최신 `remaster`에서 목록에 있는 파일만 비교하세요. 이 브랜치의 다른 게임 파일은 시안을 제작할 당시의 사본입니다. 브랜치 전체를 병합하면 작업 중인 변경과 겹칠 수 있습니다.


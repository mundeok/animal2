# 동물의 세계 · 그래픽 공유

[최신 자료 목록](./latest.json) · [극지 적용 안내](./tools/polar-v1/README.md) · [배치 좌표](./tools/polar-v1/layout-proposal.json) · [극지 미리보기](https://gpt-art.animal2.pages.dev/tools/polar-check)

## 극지 1차

얼음 동굴 앞의 작은 발자국과 얼음 구멍, 두 갈래 발굽 자국을 눌러 보세요. ‘동물 만나기’를 열면 단서와 어울리는 동물이 나와요. ‘밤으로’를 누르면 오로라가 펼쳐지고 일각고래를 선택하면 빙하 사이 바다로 이동해요.

| [지도](./static/polar-v1/map.webp) | [얼음 동굴](./static/polar-v1/day.webp) | [오로라](./static/polar-v1/night.webp) | [북극해](./static/polar-v1/channel.webp) |
| --- | --- | --- | --- |
| ![극지 지도](./static/polar-v1/map.webp) | ![낮](./static/polar-v1/day.webp) | ![밤](./static/polar-v1/night.webp) | ![북극해](./static/polar-v1/channel.webp) |

## 이전 자료

- [사막 1차](./tools/desert-v1/README.md) · [파일 목록](./tools/desert-v1/manifest.json) · [사막 미리보기](https://gpt-art.animal2.pages.dev/tools/desert-check)
- [가을 숲 1차](./tools/forest-v1/README.md) · [파일 목록](./tools/forest-v1/manifest.json) · [숲 미리보기](https://gpt-art.animal2.pages.dev/tools/forest-check)
- [땅속 탐험 1차](./tools/underground-v1/README.md) · [파일 목록](./tools/underground-v1/manifest.json) · [땅속 그림](./static/underground-v1/)

## 통합할 때 확인할 점

`mundeok/animal2`의 `gpt-art` 브랜치에서 [latest.json](https://raw.githubusercontent.com/mundeok/animal2/gpt-art/latest.json)을 확인하세요. 최신 시안 정보는 files, 이전 시안 목록은 previous에 있습니다. 터미널에서 작업 브랜치 변경 없이 확인할 수 있습니다.

```sh
git fetch origin refs/heads/gpt-art
git show FETCH_HEAD:latest.json
git show FETCH_HEAD:tools/polar-v1/README.md
```

적용 요청을 받으면 최신 `remaster`와 목록에 있는 파일만 비교하세요. 이 브랜치의 다른 게임 파일은 이전 사본이므로 브랜치 전체를 병합하면 작업 중인 변경과 겹칠 수 있습니다.


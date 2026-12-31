# 동물의 세계 · 그래픽 공유

[바다 미리보기](https://gpt-art.animal2.pages.dev/tools/sea-check) · [최신 자료 목록](./latest.json) · [적용 안내](./tools/sea-v1/README.md) · [배치 좌표](./tools/sea-v1/layout-proposal.json)

## 바다 1차

모래 위의 작은 구멍, 세 갈래 발자국, 갯벌에 난 물길을 눌러 보세요. 동물마다 다른 장소에서 만날 수 있어요. ‘개구리 동행’을 켜면 바다에서 헤엄칠 수 있어요.

| [바닷가 지도](./static/sea-v1/map.webp) | [갯벌](./static/sea-v1/mudflat.webp) | [모래사장](./static/sea-v1/beach.webp) | [바위 해안](./static/sea-v1/channel.webp) |
| --- | --- | --- | --- |
| ![지도](./static/sea-v1/map.webp) | ![갯벌](./static/sea-v1/mudflat.webp) | ![모래사장](./static/sea-v1/beach.webp) | ![바위 해안](./static/sea-v1/channel.webp) |

## 이전 자료

- [극지 1차](./tools/polar-v1/README.md) · [파일 목록](./tools/polar-v1/manifest.json) · [극지 미리보기](https://gpt-art.animal2.pages.dev/tools/polar-check)
- [사막 1차](./tools/desert-v1/README.md) · [파일 목록](./tools/desert-v1/manifest.json) · [사막 미리보기](https://gpt-art.animal2.pages.dev/tools/desert-check)
- [가을 숲 1차](./tools/forest-v1/README.md) · [파일 목록](./tools/forest-v1/manifest.json) · [숲 미리보기](https://gpt-art.animal2.pages.dev/tools/forest-check)
- [땅속 탐험 1차](./tools/underground-v1/README.md) · [파일 목록](./tools/underground-v1/manifest.json) · [땅속 그림](./static/underground-v1/)

## 통합할 때 확인할 점

`mundeok/animal2`의 `gpt-art` 브랜치에서 [latest.json](https://raw.githubusercontent.com/mundeok/animal2/gpt-art/latest.json)을 확인하세요. 최신 시안 정보는 files, 이전 시안 목록은 previous에 있습니다. 터미널에서 작업 브랜치 변경 없이 확인할 수 있습니다.

```sh
git fetch origin refs/heads/gpt-art
git show FETCH_HEAD:latest.json
git show FETCH_HEAD:tools/sea-v1/README.md
```

적용 요청을 받으면 최신 `remaster`와 목록에 있는 파일만 비교하세요. 이 브랜치의 다른 게임 파일은 이전 사본이므로 브랜치 전체를 병합하면 작업 중인 변경과 겹칠 수 있습니다.


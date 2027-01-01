# 동물의 세계 · 그래픽 공유

[열대우림 미리보기](https://gpt-art.animal2.pages.dev/tools/jungle-check) · [최신 자료 목록](./latest.json) · [적용 안내](./tools/jungle-v1/README.md) · [배치 좌표](./tools/jungle-v1/layout-proposal.json)

## 열대우림 1차

커다란 나무뿌리와 주황색 열매, 물이 떨어지는 곳을 눌러 보세요. 지도에서 동물 여섯 종을 찾을 수 있어요. ‘돋보기로 관찰’을 누르면 꼬리나 발톱처럼 작은 부분이 크게 보여요.

[열대우림 전체 지도](./static/jungle-v1/map.webp)

| [숲 바닥](./static/jungle-v1/floor.webp) | [나무 위](./static/jungle-v1/canopy.webp) | [강가](./static/jungle-v1/river.webp) | [해 질 녘 숲](./static/jungle-v1/dusk.webp) |
| --- | --- | --- | --- |
| ![큰 뿌리가 있는 숲](./static/jungle-v1/floor.webp) | ![숲을 내려다보는 언덕](./static/jungle-v1/canopy.webp) | ![강가](./static/jungle-v1/river.webp) | ![해 질 녘 숲](./static/jungle-v1/dusk.webp) |

## 이전 자료

- [바닷속 1차](./tools/deepsea-v1/README.md) · [파일 목록](./tools/deepsea-v1/manifest.json) · [바닷속 미리보기](https://gpt-art.animal2.pages.dev/tools/deepsea-check)
- [바다 1차](./tools/sea-v1/README.md) · [파일 목록](./tools/sea-v1/manifest.json) · [바다 미리보기](https://gpt-art.animal2.pages.dev/tools/sea-check)
- [극지 1차](./tools/polar-v1/README.md) · [파일 목록](./tools/polar-v1/manifest.json) · [극지 미리보기](https://gpt-art.animal2.pages.dev/tools/polar-check)
- [사막 1차](./tools/desert-v1/README.md) · [파일 목록](./tools/desert-v1/manifest.json) · [사막 미리보기](https://gpt-art.animal2.pages.dev/tools/desert-check)
- [가을 숲 1차](./tools/forest-v1/README.md) · [파일 목록](./tools/forest-v1/manifest.json) · [숲 미리보기](https://gpt-art.animal2.pages.dev/tools/forest-check)
- [땅속 탐험 1차](./tools/underground-v1/README.md) · [파일 목록](./tools/underground-v1/manifest.json) · [땅속 그림](./static/underground-v1/)

## 통합할 때 확인할 점

`mundeok/animal2`의 `gpt-art` 브랜치에서 [latest.json](https://raw.githubusercontent.com/mundeok/animal2/gpt-art/latest.json)을 확인하세요. 최신 시안 정보는 files, 이전 시안 목록은 previous에 있습니다. 터미널에서 작업 브랜치 변경 없이 확인할 수 있습니다.

```sh
git fetch origin refs/heads/gpt-art
git show FETCH_HEAD:latest.json
git show FETCH_HEAD:tools/jungle-v1/README.md
```

적용 요청을 받으면 최신 `remaster`와 목록에 있는 파일만 비교하세요. 이 브랜치의 다른 게임 파일은 이전 사본이므로 브랜치 전체를 병합하면 작업 중인 변경과 겹칠 수 있습니다.


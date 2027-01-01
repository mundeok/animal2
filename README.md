# 동물의 세계 · 그래픽 공유

[바닷속 미리보기](https://gpt-art.animal2.pages.dev/tools/deepsea-check) · [최신 자료 목록](./latest.json) · [적용 안내](./tools/deepsea-v1/README.md) · [배치 좌표](./tools/deepsea-v1/layout-proposal.json)

## 바닷속 1차

노란 잠수정을 타고 산호 동굴에서 출발해 해초 숲과 깊은 바다를 찾아가 보세요. 지도에서 단서를 따라 찾은 동물은 5종까지 표시돼요. ‘동물 만나기’로 장면을 바로 고를 수도 있어요.

| [지도](./static/deepsea-v1/map.webp) | [산호초](./static/deepsea-v1/reef.webp) | [해초 숲](./static/deepsea-v1/kelp.webp) | [심해](./static/deepsea-v1/abyss.webp) |
| --- | --- | --- | --- |
| ![바닷속 지도](./static/deepsea-v1/map.webp) | ![산호초](./static/deepsea-v1/reef.webp) | ![해초 숲](./static/deepsea-v1/kelp.webp) | ![심해](./static/deepsea-v1/abyss.webp) |

[잠수정 원화](./static/deepsea-v1/sub.webp)

## 이전 자료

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
git show FETCH_HEAD:tools/deepsea-v1/README.md
```

적용 요청을 받으면 최신 `remaster`와 목록에 있는 파일만 비교하세요. 이 브랜치의 다른 게임 파일은 이전 사본이므로 브랜치 전체를 병합하면 작업 중인 변경과 겹칠 수 있습니다.


# 동물의 세계 · 그래픽 공유

[최신 자료 목록](./latest.json) · [작업 안내](./tools/underground-v1/README.md) · [배치 좌표](./tools/underground-v1/layout-proposal.json)

## 땅속 탐험 1차

화단 아래에서 만나는 동물에 따라 두 가지 배경을 준비했습니다. 아래 그림은 게임에 적용하기 전 시안입니다.

| [탐험 지도](./static/underground-v1/map.webp) | [나무뿌리 아래](./static/underground-v1/roots.webp) | [젖은 낙엽 아래](./static/underground-v1/leaves.webp) |
| --- | --- | --- |
| ![땅속 지도](./static/underground-v1/map.webp) | ![나무뿌리](./static/underground-v1/roots.webp) | ![낙엽](./static/underground-v1/leaves.webp) |

## Claude에서 확인하는 방법

작업을 시작할 때 `mundeok/animal2`의 `gpt-art` 브랜치에서 [latest.json](https://raw.githubusercontent.com/mundeok/animal2/gpt-art/latest.json)을 읽으면 최신 시안의 ID, 제작 기준 커밋, 파일 경로와 다운로드 주소를 확인할 수 있습니다. 터미널에서는 작업 브랜치를 바꾸지 않고 다음과 같이 확인할 수 있습니다.

```sh
git fetch origin refs/heads/gpt-art
git show FETCH_HEAD:latest.json
git show FETCH_HEAD:tools/underground-v1/README.md
```

적용 요청을 받으면 최신 `remaster`에서 목록에 있는 파일만 비교하세요. 이 브랜치의 다른 게임 파일은 시안을 제작할 당시의 사본입니다. 브랜치 전체를 병합하면 작업 중인 변경과 겹칠 수 있습니다.

이번 시안에서 `previewWalkMask`는 그림을 살펴보는 용도입니다. 화단 출입구, 저장 위치, 기존 동물 출현 및 수집 규칙은 유지해 주세요.

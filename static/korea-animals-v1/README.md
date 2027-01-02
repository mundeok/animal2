# 한반도 동물 그림 · 캐릭터 6종 비교

[6종 수정 전후](https://gpt-art.animal2.pages.dev/tools/korea-animals#six) · [신규 동물 47종](https://gpt-art.animal2.pages.dev/tools/korea-animals) · [기존 그림과 7쌍 비교](https://gpt-art.animal2.pages.dev/tools/korea-animals#compare) · [그림 좌표](manifest.json) · [번호표](../../docs/korea-v1/catalog.md)

그림을 누르면 확대됩니다. 배경을 바꿔 가장자리를 살피고 PNG 저장으로 한 마리씩 받을 수 있습니다. 두 그림을 비교할 때는 긴 쪽을 같은 길이로 맞춥니다. 실제 크기 비교용으로 쓰지 않습니다.

## 수정 범위

청설모 104, 섬참새 89, 토종여우 98, 두루미 70, 한국호랑이 100, 열목어 73만 새 그림으로 표시합니다. 나머지 41종은 그대로입니다. 6종의 previous에 첫 시안 좌표가 남아 있습니다. six.webp는 768×512, 3열 2행이며 같은 256px 규격입니다.

## Claude 시험판 검토

- 63~109번의 신규 야생 44종과 이야기 3종입니다. 앞 62종을 수정하지 않았습니다. 칡소와 제주마는 목장 수첩 전용이라 포함하지 않았습니다.
- 첫 시안은 기존 다람쥐나 참새보다 눈과 머리 비율이 작고 옆모습과 세부 명암이 많습니다. 기존 그림과의 조화, 섬참새 뺨 무늬, 칠게와 흰발농게의 다리 표현, 울도하늘소 더듬이와 무늬는 적용 전에 재검토해 주세요. 특히 다리 수를 세는 문제에는 이 시안을 사용하지 않습니다.
- 도감·조우용 정지 그림입니다. 검수 화면은 전부 공개됩니다. 게임에서는 미발견 정보 보호와 [이야기 및 편성 규칙](../../docs/korea-v1/README.md)을 유지해 주세요. 게임 연결과 본판 통합은 보류합니다.
- 시트 5장의 경로는 저장소 루트 기준입니다. 첫 네 장은 768×1024 투명 WebP 한 장에 256×256칸이 3열 4행으로 들어갑니다. 마지막 빈칸은 무시합니다. 필요한 시트만 로드하고 번호로 그림을 공유합니다.

```js
const animal = manifest.animals.find(a => a.no === dexNumber)
const image = await load(manifest.sheets[animal.sheet])
ctx.drawImage(image, ...animal.rect, x, y, size, size)
```

rect는 시트 기준, visibleRectPx는 개별 칸 기준 [왼쪽, 위, 너비, 높이]입니다. 바닥에 닿는 동물은 visibleRectPx 아래쪽을 발 위치에 맞춥니다. 지역별 출현, 대장, 이야기 판단에는 [게임 기획 데이터](../../docs/korea-v1/plan.json)를 사용합니다.

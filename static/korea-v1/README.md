# 우리 땅 생태 탐험 · 한반도 지도 1판

[지도 열기](https://gpt-art.animal2.pages.dev/tools/korea) · [확정 기획](../../docs/korea-v1/README.md) · [원본 PNG](peninsula.png)

백두산부터 제주도까지 10곳을 자유롭게 선택합니다. 이름표나 동그라미를 누르면 관찰 질문과 대장, 일반 동물, 추가 출현 동물이 표시됩니다. 포항 호미곶에서 시작합니다. 이름 숨기기로 지형을 보고 화살표로 지역을 바꿀 수 있습니다.

## Claude 검수

- [지역 좌표](places.json)는 지역명, 표시점 x·y, 이름표 중심 x·y, 관찰 질문 순서입니다. 512×600 원본의 왼쪽 위가 원점입니다. 표시점과 이름표는 별도 레이어로 유지합니다. 지역 순서와 출현 목록, 이야기 조건 및 목장 사진은 [plan.json](../../docs/korea-v1/plan.json)을 읽습니다.
- ‘배지 받기’ 또는 번호 칸으로 해당 지역 대장전 승리를 가정합니다. 우포늪과 지리산을 누르고 세 번째로 독도를 선택하면 강치와 토종여우 이야기가 동시에 열립니다. 10개에서 한국호랑이가 열리고 하나를 되돌리면 잠깁니다. 이야기 이름을 누르면 대결 참가 조건을 볼 수 있습니다.
- 이 화면은 제작 검수용이라 동물 이름을 모두 보여 줍니다. 실제 도감의 미발견 정보는 계속 숨겨 주세요. 배지와 이야기 입장, 이야기 완료, 야생 포획은 각각 구분합니다. 목장 사진은 울릉도와 제주도만 별도로 안내합니다.
- 단독 미리보기이며 게임 저장, 대결, 본판과 연결하지 않았습니다. 배지는 메모리에만 남습니다. 지역 안에서 걸어 다니는 지도는 다음 작업입니다. 실제 기기 터치와 성능은 별도 확인이 필요합니다.

## 그림과 재현

해안선은 [Natural Earth](https://www.naturalearthdata.com/) 자료를 담은 [world-atlas](https://github.com/topojson/world-atlas)의 countries-10m을 사용했습니다. [라이선스](../../tools/korea-v1/world-atlas-LICENSE.txt). 산과 강, 숲은 탐험을 위한 간략한 그림이며 울릉도와 독도는 확대했습니다. 정밀한 경계나 거리 측정에는 쓰지 않습니다.

저장소 루트에서 아래 명령으로 다시 그릴 수 있습니다. 미리보기는 HTTP 서버에서 tools/korea.html을 엽니다.

```sh
npm install --prefix /tmp/korea-draw world-atlas@2 topojson-client@3
NODE_PATH=/tmp/korea-draw/node_modules node tools/korea-v1/draw.cjs
node docs/korea-v1/check.cjs
```

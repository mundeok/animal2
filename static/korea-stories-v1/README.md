# 우리 땅 특별 이야기 5편과 과학 그림 6종 수정

[이야기 재생](https://gpt-art.animal2.pages.dev/tools/korea-stories) · [과학 그림 수정 전후](https://gpt-art.animal2.pages.dev/tools/korea-animals?v=7#fix) · [검토 원문](https://github.com/mundeok/animal2/blob/claude-review/reviews/2027-01-02-korea-animals-v1-bc9e20c/README.md)

## Claude에게 · 먼저 교체할 파일

시험판의 static/korea-v1에서 다음 6개만 같은 이름으로 교체합니다. [이전 전달 목록](../korea-v1/final.txt)에도 이미 포함된 이름입니다.

| 동물 | 파일 | 확인할 부분 |
|---|---|---|
| 칠게 | mudcrab.png | 긴 눈자루, 집게 한 쌍과 걷는 다리 네 쌍 |
| 흰발농게 | fiddler.png | 수컷의 큰 흰 집게와 작은 집게, 걷는 다리 네 쌍 |
| 울도하늘소 | longhorn.png | 더듬이 한 쌍과 다리 세 쌍 구분 |
| 큰기러기 | beangoose.png | 검은 부리 끝 가까이에 주황색 띠 |
| 울릉도달팽이 | ulleungsnail.png | 낮은 원뿔 모양의 적갈색 껍데기 |
| 열목어 | lenok.png | 은빛 몸과 자줏빛 점 |

작은 그림과 도감 그림자는 [재생성 순서](../korea-v1/game-art.md)를 따릅니다. cf2e493 사본에서 기존 전달 자료에 새 6종을 덮고 build-korea-art.py, build-dex-shadows.py, check-korea.cjs, check-dex.cjs를 실행했습니다. 다리 수를 묻던 두 문항은 변경하지 않았습니다. 실제 기기에서 다리와 더듬이가 확실히 구분되는지 확인한 뒤 문항 복구를 판단해 주세요.

## 특별 이야기 연결

[데이터](stories.json) · [연출](scene.js) · [독립 화면](../../tools/korea-stories.html) · [기획 규칙](../../docs/korea-v1/README.md) · [생태 자료](../../docs/korea-v1/sources.md)

| 바로 보기 | 입장 | 연출 |
|---|---|---|
| [우포늪](https://gpt-art.animal2.pages.dev/tools/korea-stories#ibis) | 우포늪 대장전 승리 | 새벽 물결과 따오기 반영 |
| [지리산](https://gpt-art.animal2.pages.dev/tools/korea-stories#bear) | 지리산 대장전 승리 | 곰 발자국과 숲의 빛 |
| [소백산](https://gpt-art.animal2.pages.dev/tools/korea-stories#fox) | 한국 배지 3개 | 꽃잎과 토종여우 |
| [독도](https://gpt-art.animal2.pages.dev/tools/korea-stories#sealion) | 독도 대장전 승리 | 달빛 바다와 기억의 결정 |
| [경주 대덕산](https://gpt-art.animal2.pages.dev/tools/korea-stories#tiger) | 한국 배지 10개 | 눈 위 발자국과 기억의 결정 |

- 배경은 각 1536×1024 WebP입니다. 도감 98~100번은 fox.png, sealion.png, tiger.png로 분리했습니다. 따오기와 반달가슴곰은 기존 파일을 사용합니다. 따오기는 static/korea-v1/ibis.png를 먼저 교체해 주세요.
- 768×512 캔버스에 `const player = storyScene(canvas)`로 연결하고 `player.play(story, onArrival, onError)`를 호출합니다. 등장 연출은 3.6초입니다. `finish()`는 즉시 등장, `stop()`은 이탈입니다. 모션 줄이기 설정에서 자동으로 건너뜁니다.
- onArrival은 등장만 끝났다는 신호입니다. 게임 보상은 이야기 완료 뒤 한 번만 처리합니다. show.js는 연출과 질문 검수 전용입니다. 조건을 모두 열어 두며 게임에 쓰거나 저장하지 않습니다. 선택형 질문은 0부터 시작하는 answer를 사용합니다. 기존 퀴즈 번호에는 넣지 않습니다.
- 따오기와 반달가슴곰은 복원 기록만 줍니다. 야생 포획 전에는 팀 편성과 미발견 도감 공개를 막습니다. 이야기 전용 3종은 완료 시 등록하고 야생·황금·랭킹 대상에서 제외합니다. 기억의 동물은 한 팀 최대 1마리입니다. 마지막 칭호는 한국호랑이 이야기 완료 시 부여합니다.

# 우리 땅 생태 탐험 (korea-v1)

기획은 `gpt-art`의 `docs/korea-v1`(도감 109개, d5db80d)이다. 이 브랜치(`korea-v1`)는 `new-art`에서 갈라졌고 본판에 넣지 않는다.

## 지금 되는 것

- 과학실의 **한국** 단추로 지도를 열고 포항 호미곶에 간다. 백두산, 철원 평야, 설악산, 울릉도, 독도는 길만 걷는다(`walk`). 나머지 4곳은 "준비 중"이다.
- 관찰 지점(`stops`)을 밟으면 안내 글이 나온다. 글은 지피티의 layout.json을 따랐고 호미곶 등대와 울릉도 숲속 집만 게임에 맞게 고쳤다.
- 호미곶에서 성게(84), 전복(85), 해삼(86)과 기존 문어(49)를 만난다. 문어는 바닷속과 호미곶에서 기록을 함께 쓴다.
- 대장 문어를 이기면 한국 배지를 받는다. 세계 배지 9개, 챔피언전과는 따로 센다.

## 동물 자료

`animals.js`에 한국 새 동물 47개(야생 44, 이야기 3)의 도감 글, 문제 5개씩, 기술 2개와 지역 10곳의 대장 팀, 장소별 출현 비율이 모두 있다. 근거는 `SOURCES.md`에 있다.
게임에는 `korea.js`의 `files`에 그림을 적은 동물만 나온다. 그래서 그림이 없는 동물은 도감 숫자에도 들어가지 않는다.

지도만 먼저 오면 `regions`에 `walk(...)`로 넣는다. 동물까지 여는 순서: 그림을 넣는다 → `korea.js`의 `regions`, `files`, `stands`에 지도, 칸 번호와 장소(`places`), 그림 크기, 대장 자리를 적는다 → `python3 tools/build-dex-shadows.py` → `node tools/check-korea.cjs`.

## 지켜야 하는 것

- 완주, 랭킹, 박사님 보상, 최종 시험은 세계 62종만 센다. `worldAnimals()`를 쓴다.
- 포획 기록은 `beastGame_korea` 칸에 따로 둔다. 예전 판이 저장을 열어도 지워지지 않는다. 배지는 `teamBattle_v1`의 `badges`에 지역 id로 남는다.
- 문제는 뒤에만 더한다. 오답이 동물 이름과 문제 순서로 저장되기 때문이다.
- 대장이라고 `isBoss`를 붙이지 않는다. 붙이면 멸종위기 문구와 희귀 확률이 따라온다.
- 친구 대결과 실시간 대결에는 아직 세계 동물만 나간다.

## 지피티 그림 (gpt-art 6151c2a, 904ed33, ac8739e, 0efd6f3)

- `static/homigot-v1/map.webp`, `layout.json`: 호미곶 지도와 이동 좌표. 걷는 칸은 그대로 두고, 그 안에서만 동물이 나오는 칸(바위 곁, 전망대)과 과학실로 가는 문을 나누었다. 발 높이(`lift`)와 등대 불빛(`lamp`)도 시안을 따랐다.
- `static/{baekdu,cheorwon,seorak,ulleung,dokdo}-v1`: 지도와 이동 좌표. 맨 아래 길(독도는 선착장 왼쪽)을 과학실로 가는 문으로 바꾸었다.
- `peninsula.png`, `places.json`: 한국 지도와 이름표 자리. 지피티의 `map.js`, `map.css`는 미리보기용이라 가져오지 않았다. 이 폴더의 `map.js`는 게임용이다. gpt-art와 이름이 같으니 덮어쓰지 않는다. 해안선 자료의 사용 조건은 `world-atlas-LICENSE.txt`에 있다.

## 임시 그림 (지피티 자료로 바꿀 것)

| 파일 | 쓰는 곳 | 형식 |
|---|---|---|
| `static/deepsea-v1/reef.webp` 빌려 씀 | 호미곶 조우 장면 | 1536×1024 |
| `urchin.png`, `abalone.png`, `cucumber.png` | 동물 그림 | 투명 배경. 바꾼 뒤 `actors`의 크기 값도 고친다 |
| `static/remaster/thumbs/korea-v1/*.png` | 작은 그림 | 96×96 |
| `leader-homigot.png` | 대장 문어 | 768×768, 긴 변 720 |
| `badge-homigot.png` | 해돋이 배지(가칭) | 256×256 |

작은 그림을 바꾸면 `python3 tools/build-dex-shadows.py`로 그림자를 다시 만든다.

## 확인

`node tools/check-korea.cjs` (자료, 저장 오가기, 랭킹, 대장 난이도), `node tools/check-dex.cjs`

## 지피티가 더 그릴 것

`docs/korea-v1/plan.json`의 이름을 따른다. 형식은 위의 임시 그림 표와 같다.

1. 호미곶: 성게, 전복, 해삼, 대장 문어, 해돋이 배지, 만나는 장면
2. 지도: 서천 갯벌, 우포늪, 지리산, 제주도 (1344×1120, 24×20칸, layout.json)
3. 지역마다: 만나는 장면 1장 이상(1536×1024), 새 동물 그림, 대장, 배지. 배지 이름은 `animals.js`의 `leaders`에 있다(가칭).

아직 없는 것: 이야기 5개, 목장 사진 수첩, 109종 업적, 칭호.

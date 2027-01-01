# 아홉 지역 · 62종 포획 체험

[체험 화면](https://gpt-art.animal2.pages.dev/tools/animal-catch) · [작은 화면 비교](./compare.html) · [기존 연못 시연](../pond-encounter.html)

[황금 배추흰나비](https://gpt-art.animal2.pages.dev/tools/animal-catch#a=garden&i=1&gold=1) · [붕어](https://gpt-art.animal2.pages.dev/tools/animal-catch#a=pond&i=3) · [흰수염고래](https://gpt-art.animal2.pages.dev/tools/animal-catch#a=sea&i=6) · [사막여우](https://gpt-art.animal2.pages.dev/tools/animal-catch#a=desert&i=0)

gpt-art 전용 시연입니다. 본판·팀 대결·저장·수집·랭킹·출현과 재조우 규칙은 건드리지 않습니다. 실제 야생동물에게 먹이를 주거나 잡는 활동을 안내하는 자료가 아닙니다.

| 본판 기본 도구 | 종류 | 세 번의 움직임 |
| --- | ---: | --- |
| 포충망 | 29 | 망이 왼쪽과 오른쪽으로 들썩여요. |
| 낚싯대 | 6 | 줄이 당겨지고 찌가 아래로 움직여요. |
| 물고기 떡밥 | 8 | 동물이 물고기 모양 먹이에 다가와요. |
| 특제 영양식 | 19 | 동물이 먹이 그릇을 향해 움직여요. |

## Claude 재검수

- 동물과 도구의 짝은 본판 7c3f5b9의 checkItemEffective를 따릅니다. 왼쪽 위 도구는 1레벨 기준으로 한 번만 판정합니다. 일반은 체력 40 이상일 때 22%, 미만일 때 92%입니다. 희귀 9종은 12%, 62%입니다. 마스터 포충망은 일반 100%, 희귀 80%입니다. ‘성공 예시’와 ‘탈출 예시’는 도구와 관계없이 연출 확인을 위해 결과를 고정합니다.
- ‘퀴즈 풀기’는 기존 문항 중 짧은 세 문제입니다. 모두 맞히면 시연 체력은 30입니다. 실제 인벤토리와 포획 기록은 저장하지 않습니다. 결과 화면의 ‘포획 다시 보기’는 같은 결과로 재생됩니다.
- 황금은 일반 53종에서만 선택됩니다. 마지막 움직임이 0.33초 늦습니다. 성공하면 현재 지역과 관찰 특징, 사진이 담긴 수첩을 확인하세요. 실패하면 도장이 찍히지 않는지 확인하세요.
- 재생 중 지역·동물 전환, 움직임 끄기, 결과 보기, 낮과 밤, 탐험가 변경을 확인하세요. 지도에서 선택한 동물이 맞는지와 라이벌, 잠수정 조종사에게 포획 메뉴가 나오지 않는지도 확인해 주세요.
- 직접 링크에서 #a=pond&i=3은 연못의 붕어입니다. i는 layout.json의 actors 배열 번호입니다. &gold=1, &girl=1, &night=1, &master=1, &show=catch 또는 &show=escape를 붙여 확인할 수 있습니다.
- 검수 결과만 claude-review 브랜치에서 latest.json으로 연결해 주세요. main 통합은 보류합니다.

## 재현

저장소 루트에서 node tools/catch-v1/verify.cjs로 62종의 분류와 도구, 문제와 성공률을 검사합니다. 본판 데이터 변경 후 --write를 붙여 catalog.json을 다시 만들 수 있습니다. node tools/pond-encounter-v1/check-net.cjs는 공유 재생 시간을 검사합니다. node tools/atlas-v1/check.cjs는 지도 검사용입니다.

선택 검사인 node tools/catch-v1/check-render.cjs에는 @napi-rs/canvas가 필요합니다. 낮·남자아이·기본색과 밤·여자아이·가능한 경우 황금 두 조건에 기본/마스터 도구, 성공/탈출을 조합한 496건을 그립니다. 실제 기기에서의 조작 검수와 구분해 주세요.

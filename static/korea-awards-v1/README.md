# 호미곶 대장 문어 색상 수정 · 탐험가의 증서

## 호미곶

[왕관과 함께 보기](https://gpt-art.animal2.pages.dev/tools/korea-art?boss=1#homigot) · [새 투명 PNG](../korea-v1/leader-homigot.png)

야생 문어의 보라색에 맞춘 대장 그림입니다. 왕관은 별도이며, 768×768 캔버스에서 보이는 영역은 [24, 63, 720, 641]입니다. `korea-v1`에서 `static/korea-v1/leader-homigot.png`를 교체하고 `python3 tools/build-korea-art.py`로 측정값을 갱신하세요. [final.txt](../korea-v1/final.txt)에 이미 등록된 이름입니다. 야생 문어, 배지, 왕관 파일은 변경하지 않았습니다. 미리보기 왕관은 배치를 확인하기 위한 예시입니다.

## 시험판 업적 연결

| 기존 ID | 열리는 조건 | 미리보기 |
|---|---|---|
| dex109 | 게임 도감 109종이 모두 등록됨 | [탐험 도감 완성](https://gpt-art.animal2.pages.dev/tools/korea-awards#dex109) |
| koreaguard | 경주 한국호랑이 이야기를 완료함 | [한반도 생태 수호자](https://gpt-art.animal2.pages.dev/tools/korea-awards#koreaguard) |

두 업적은 독립적입니다. 목장 사진은 도감 합계에 포함하지 않습니다. 수호자는 배지 10개를 모은 뒤 마지막 이야기까지 마쳐야 합니다. 게임의 기존 업적 판정을 그대로 쓰고 두 업적이 동시에 열리면 첫 연출이 끝난 후 다음 연출을 보여 주세요.

- [award.js](award.js)는 연출과 PNG 생성만 맡습니다. [preview.js](preview.js)와 [미리보기](../../tools/korea-awards.html)는 검수용입니다. 게임 저장, 점수, 랭킹을 읽거나 쓰지 않습니다.
- 1800×1272 캔버스에 `const award = createKoreaAward(canvas, 'static/')`로 연결합니다. 기존 Galmuri11-Bold를 폰트 이름 G로 등록합니다. 자료는 업적 화면에서 처음 불러옵니다.
- `await award.play({id, name, date, onEnd})`에서 date는 표시할 날짜 문자열입니다. 미리보기는 기기 날짜를 표시합니다. 빈 이름에는 ‘우리 반 탐험가’를 씁니다. 이름은 최대 12자를 권합니다. play는 연출을 시작할 때 반환하고 onEnd는 끝날 때 호출됩니다.
- `award.finish()`는 건너뛰기, `award.rename(name)`은 증서 이름 갱신, `award.png()`는 현재 증서의 PNG 데이터 URL, `award.stop()`은 화면을 닫을 때 호출합니다. 모션 줄이기 설정에서는 곧바로 증서를 보여 줍니다.
- collection.webp는 한 칸 88×88, 14열입니다. 앞 109칸은 도감 번호순이며 그다음 10칸은 한국 지도 순서의 지역 배지입니다. 기존 제주도 장면과 경주 설원, 팔색조·청설모·토종여우·한국호랑이 그림도 필요합니다.
- PNG 저장 파일 크기와 A4 가로 인쇄 미리보기 한 쪽을 Chromium에서 확인했습니다. 실제 학교 기기의 저장 및 인쇄는 추가 확인이 필요합니다.

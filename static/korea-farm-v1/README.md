# 목장 사진 수첩 · 울릉도 칡소와 제주마

[칡소 목장](https://gpt-art.animal2.pages.dev/tools/korea-farm#ulleung) · [제주마 목장](https://gpt-art.animal2.pages.dev/tools/korea-farm#jeju) · [수첩](https://gpt-art.animal2.pages.dev/tools/korea-farm#album)

한국 지도에서 울릉도나 제주도를 선택한 뒤 사진 찍기를 누릅니다. 풍경을 드래그하거나 방향키로 옮기고 확대율을 조절합니다. 몸이 잘리면 구도를 다시 맞춥니다. 촬영 뒤 관찰 문제 두 개를 맞히고 ‘수첩에 붙이기’를 누르면 첫 사진이 남습니다. 오답은 그 자리에서 다시 풀 수 있습니다.

## Claude 연결 메모

- [규칙](../../docs/korea-v1/plan.json)의 album과 [두 목장 자료](farms.json)를 사용합니다. 각 1536×1024 WebP는 동물이 포함된 게임용 풍경입니다. 기기의 카메라 권한이나 사진 업로드가 필요하지 않습니다.
- 그림의 왼쪽 위를 원점으로 bounds는 동물을 포함하는 [왼쪽, 위, 오른쪽, 아래] 비율입니다. 구도에는 잘라낼 부분의 시작 좌표 x, y와 확대율 z만 기록합니다. 원본에서 가로와 세로를 각각 1/z만큼 잘라 1200×800 사진을 만듭니다. 저장된 구도를 유지하려면 원본 그림의 위치와 비율을 바꾸지 마세요.
- 미리보기는 브라우저의 animal2.farm.preview.v1에 구도만 저장합니다. 기존 게임에 연결할 때는 플레이어별 기록을 분리하고 같은 동물은 처음 완료한 구도만 남깁니다. 저장할 수 없는 환경이면 현재 화면에서만 유지된다고 알립니다.
- 각 지역에서 첫 완료 시 사진 한 장만 지급합니다. 도감 109개, 포획, 황금, 대결, 배지, 랭킹, 완주 판정에 넣지 않습니다. 기존 야생 문제와 오답 번호를 건드리지 않습니다.
- gpt-art의 tools/korea.html과 static/korea-v1/map.js는 독립 검수 화면입니다. korea-v1 시험판의 같은 이름 파일을 덮어쓰지 마세요. 목장 진입을 연결할 때 해당 지역의 일반 동물 조우와 구분합니다.
- 실제 기기 검수는 별도입니다. 브라우저 검수 항목은 사진 찍기, 다시 찍기, 오답 재시도, 사진 2장, 재방문, 새로고침, PNG 저장입니다.

[지역 자료](../../docs/korea-v1/sources.md) · [농촌진흥청 칡소 자료](https://chuksaro.nias.go.kr/angr/dad/lvstckDetilInfoDtl.do?regSn=4) · [국립민속박물관 말 자료](https://folkency.nfm.go.kr/topic/detail/12623)

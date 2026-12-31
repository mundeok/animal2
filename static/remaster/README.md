# 리마스터 레이어

게임 규칙과 저장 형식은 `index.html`에 그대로 두고, 보이고 들리는 부분만 여기서 덧입힌다.

- `remaster.css`: 전체 화면 지도, 배틀, 도감, 타이틀 화면 스타일
- `remaster.js`: 시간대 조명, 날씨 입자, 전환 효과, 배틀 연출, 효과음 연결
- `audio.js`: 브라우저에서 합성하는 배경음악과 효과음 (음원 파일 없음)
- `scenes/`, `thumbs/`, `rival-*.png`: 저장소의 기존 그림으로 `python3 tools/build-remaster-art.py`가 생성
- `font/`: Galmuri11 (SIL OFL 1.1, https://github.com/quiple/galmuri)

## 주인공 그림

`static/characters/{boy,girl}/{방향}-{프레임}.png` (방향 0 앞, 1 왼쪽, 2 오른쪽, 3 뒤). 지금 그림은 기존 탐험가의 색을 바꾼 임시 그림이다.
새 그림은 투명 배경 한 장에 윗줄 남자, 아랫줄 여자를 앞, 뒤, 왼쪽, 오른쪽 순서로 놓고 `python3 tools/import-characters.py 그림.png`를 실행하면 걷는 동작까지 만들어진다.

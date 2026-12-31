# 리마스터 레이어

게임 규칙과 저장 형식은 `index.html`에 그대로 두고, 보이고 들리는 부분만 여기서 덧입힌다.

- `remaster.css`: 전체 화면 지도, 배틀, 도감, 타이틀 화면 스타일
- `remaster.js`: 시간대 조명, 날씨 입자, 전환 효과, 배틀 연출, 효과음 연결
- `audio.js`: 브라우저에서 합성하는 배경음악과 효과음 (음원 파일 없음)
- `scenes/`, `thumbs/`, `rival-*.png`: 저장소의 기존 그림으로 `python3 tools/build-remaster-art.py`가 생성
- `font/`: Galmuri11 (SIL OFL 1.1, https://github.com/quiple/galmuri)

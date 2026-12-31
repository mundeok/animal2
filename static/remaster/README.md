# 리마스터 레이어

게임 규칙과 저장 형식은 `index.html`에 그대로 두고, 보이고 들리는 부분만 여기서 덧입힌다.

- `remaster.css`: 전체 화면 지도, 배틀, 도감, 타이틀 화면 스타일
- `remaster.js`: 시간대 조명, 날씨 입자, 전환 효과, 배틀 연출, 효과음 연결
- `audio.js`: 브라우저에서 합성하는 배경음악과 효과음 (음원 파일 없음)
- `scenes/`, `thumbs/`, `rival-*.png`: 저장소의 기존 그림으로 `python3 tools/build-remaster-art.py`가 생성
- `font/`: Galmuri11 (SIL OFL 1.1, https://github.com/quiple/galmuri)

## 주인공과 연못

- 시작할 때 고른 탐험가는 기록 창에서 바꿀 수 있다. 기존 저장의 `explorerId`와 `playerChar`를 모두 읽고 함께 저장한다.
- `static/eco-v1/walk.webp`는 두 탐험가의 방향별 걷기 동작, `portraits.webp`는 선택창과 조우 장면에 쓰는 앞뒤 모습이다.
- `static/pond-v1/pond.js`와 `pond.css`가 연못 지도와 물가·수면·물속 장면을 표시한다. 물속에서는 탐험가를 작은 관찰창에 표시한다.
- 지도는 `static/world-art.js`의 24×20칸과 맞춘다. 0부터 세어 다리는 x=2~6, y=17이고 출입구는 x=7~8, y=0과 19다. 그림이 준비되지 않으면 기존 타일을 그린다. 충돌, 출현, 점수 판정은 기존 로직을 그대로 쓴다.

### 연못 화면 확인

서버에서 `/tools/pond-check.html`을 열면 저장이나 랭킹 등록 없이 연못의 개구리, 두 라이벌, 다리 위 탐험가를 볼 수 있다. 연못에서만 걷기와 뒷모습을 작은 픽셀 격자에 한 번씩 그려 재사용한다. 원본 선택창과 물속 관찰창은 그대로 둔다.

## 화단

- `static/garden-v3/garden.js`와 `garden.css`가 학교 화단 2안의 지도와 조우 장면을 표시한다. `map.webp`(24×20칸, 칸당 56px)와 이동 경계 `layout`은 항상 함께 쓴다. 그림이 준비되지 않으면 기존 타일과 기존 장애물을 함께 쓴다.
- `layout`을 고치면 `tools/garden-v3/layout-proposal.json`도 같이 고치고 `node tools/check-garden.cjs`로 확인한다.
- `front/`는 탐험가 앞에 오는 아치, 나무, 텃밭 조각이다. `map.webp`가 바뀌면 `python3 tools/build-garden-front.py`로 다시 만든다.
- 새 배치에서 막힌 칸에 있던 저장은 가장 가까운 일반 칸에서 시작한다. 출현 규칙, 랭킹, 저장 형식은 기존 로직을 그대로 쓴다.
- 서버에서 `/tools/garden-check.html`을 열면 저장 없이 지도와 12개 장면을 볼 수 있다.

## 땅속

- `static/underground-v1/`이 땅속 지도(`map.webp`, 16×16칸)와 조우 장면(`roots.webp`, `leaves.webp`)을 표시한다. 그림만 바꾸며 이동 칸, 출현 규칙, 출구, 저장 위치는 기존 땅속 지도를 그대로 쓴다. 그래서 탐험가는 뿌리와 개미집 위로도 걸을 수 있다.
- 동물별 장면과 발 위치는 `underground.js`의 `actors`에 있고, 배치 계산은 화단의 `GardenView.place`와 `garden.css`를 함께 쓴다. 땅속 라이벌전은 수진이면 낙엽, 그 밖에는 뿌리 장면이다.
- 그림이 준비되지 않으면 기존 타일과 배경을 쓴다. 고친 뒤 `node tools/check-underground.cjs`로 확인한다. 원본 안내는 `tools/underground-v1/README.md`에 있다.

## 라이벌 팀 배틀

- 라이벌전은 `static/team-battle/`에 있다. `team-data.js`(동물 62종의 서식지, 능력치, 기술), `team-rules.js`(피해, 순서, 라이벌의 선택), `team-battle.js`와 `team-battle.css`(팀 고르기, 배틀 화면, 지도 위 라이벌).
- 상성은 하늘 ▶ 풀숲 ▶ 땅속 ▶ 물 ▶ 극한 ▶ 하늘. 화살표 쪽 공격은 1.5배, 반대쪽은 0.7배다.
- 작은 기술은 기운을 1 모으고, 큰 기술은 2를 쓴다. 큰 기술을 쓸 때 그 동물의 문제가 나오고, 맞히면 1.5배 결정타가 된다.
- 팀, 승리 횟수, 보상을 받은 지역은 `teamBattle_v1`에 따로 저장한다. `beastGame_*` 저장 형식, 포획, 도감, 야생 동물 출현 확률은 그대로다.
- 우연히 만난 라이벌을 이기면 예전과 같은 보상(마스터 포충망 1개, 경험치 150)을 받는다. 지도에 서 있는 라이벌은 지역마다 처음 한 번만 같은 보상을 주고, 그다음부터는 경험치 30만 준다.
- 동물이나 자리를 고치면 `node tools/check-team-battle.cjs`로 확인한다.

## 친구 대결장

- 지도 메뉴의 ⚔️ 대결장에서 친구가 등록한 팀을 골라 겨룬다. 친구 팀은 컴퓨터가 움직이고, 규칙은 라이벌전과 같다. 레벨 차이는 반영하지 않는다.
- 이긴 친구와 내 등록 팀은 `teamBattle_v1`에 남긴다. 경험치, 아이템, 랭킹은 바뀌지 않는다. 이긴 친구가 팀을 바꾸면 "새 팀!"으로 다시 도전할 수 있다.
- 등록한 팀은 Firestore `arenaTeams/{uid}`에 이름, 탐험가, 동물 3마리, 한마디 번호, 레벨만 저장한다. 최근 60팀을 보여 준다. 기기마다 한 팀이라서 같은 기기에서 다시 등록하면 앞 팀을 덮는다.
- **학생용에 올리기 전에** Firebase 콘솔에 `tools/arena.rules`를 더해야 한다. 없으면 등록과 불러오기가 막히고 안내문과 연습 상대만 보인다.

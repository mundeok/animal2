# 팀 배틀·서식지 대장전 배경

`tools/arena-compare.html`에서 지역별 배경과 동물 배치 예시를 비교한다. 시험판에서 사용하는 캐릭터 데이터와 대결 규칙은 변경하지 않는다.

## 시험판에 연결하기

1. `static/arena-v1` 폴더를 복사하고 기존 `team-battle.css` 다음에 아래 스타일을 불러온다.

```html
<link rel="stylesheet" href="static/arena-v1/arena.css">
```

2. `static/team-battle/team-battle.js`의 대결 시작 부분에서 `$('#tb-stage').dataset.area = job.area;` 바로 다음에 다음 줄을 추가한다. 매 대결마다 설정해야 대장전 다음에 일반 배경이 복원된다.

```js
$('#tb-stage').dataset.arena = job.leader ? 'leader' : 'team';
```

3. 화단·연못·땅속은 기존 스타일을 유지한다. 챔피언전에는 별도 배경이 없는 경우 팀 배틀 그림이 표시된다. 별도 배경을 유지하려면 해당 대결에서 `delete $('#tb-stage').dataset.arena;`로 속성을 지운다.

## 그림과 검수

- 지역 키는 desert, polar, sea, deepsea, jungle, forest다. 파일 이름은 지역 키에 -team.webp 또는 -leader.webp를 붙인다. 각 756×504이고 한 장씩 불러온다.
- 대장전의 경우 설표범·일각고래·흰수염고래·돌고래·수마트라 호랑이·반달가슴곰을 예시로 배치했다. 동물 그림과 수면 효과는 원본 배경에 포함되지 않는다.
- 실제 시험판에서 가로·세로 전환, 대장전 직후 재대결, 두 기기 랜덤 대결, 기존 세 지역의 배경 유지 여부를 확인한다. 비교 화면은 대결을 실행하거나 저장하지 않는다.

## 대장 등장 효과

`tools/leader-show.html`에서 아홉 지역을 시연한다. 기존 세 지역도 arena.css와 entrance.js가 필요하다. 스타일은 앞에서 연결한 파일을 그대로 쓴다. team-battle.js보다 먼저 아래 스크립트를 불러온다.

```html
<script src="static/arena-v1/entrance.js"></script>
```

habitat-leaders 6549ff4 기준으로 change 함수의 기존 if (boss) 블록을 아래처럼 교체한다. enter(i) 직후 실행하며, 전투 시작이나 첫 두 동물에게는 호출하지 않는다.

```js
if (boss) {
  sfx('encounter');
  const stage = $('#tb-stage');
  if (!window.LeaderEntrance?.play(stage, job.area, f.name)) pulse(stage, 'shake', 420);
}
```

전투 종료나 새 전투 시작 시 즉시 정리하려면 `window.LeaderEntrance?.stop($('#tb-stage'));`를 호출한다. 연출은 900ms 후 자동으로 사라지며 기존 950ms 대기와 동시에 실행된다. 추가 대기, 난수, 소리, 전투 상태 변경은 없다. 움직임 줄이기 환경에서는 정적인 이름표만 표시한다.

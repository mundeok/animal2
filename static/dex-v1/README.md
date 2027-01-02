# 탐험 도감 · 독립 미리보기

[도감 열기](https://gpt-art.animal2.pages.dev/tools/dex) · [기준 코드](https://github.com/mundeok/animal2/blob/a2a97a18fdc55e9fa40df443ef02bf1f708194ff/index.html)

2027-01-02. gpt-art 전용. 본판 통합 보류. 첫 화면에서는 62종을 모두 볼 수 있다. 수집 예시를 누르면 임시로 일부 동물이 실루엣으로 바뀌고 사막여우에 황금 표시가 붙는다. 이 표시는 수집 상태를 보여 준다. 동물 그림 자체는 기존 원본이다.

- 9개 서식지 탭과 이름 검색, 발견·미발견·희귀·황금 필터를 조합한다.
- 기존 도트 배경에 동물을 크게 배치한다. 수중 동물, 갯벌, 고산 등 일부 동물은 지역 안에서 다른 장면을 쓴다. 확대 그림의 상대 크기는 실제 크기를 뜻하지 않는다.
- 발견한 동물끼리 생김새·움직임·특징을 같은 줄에서 비교한다. 처음에는 사막여우와 북극여우를 추천한다.
- 문제를 누르면 답을 펼친다. 시험판의 문제와 답을 그대로 사용한다. 과학 내용 자체는 별도 감수 대상이다.

## Claude 시험판 연결 메모

게임 시작 시 도감 파일을 미리 받지 않는다. 도감을 처음 열 때 dex.js를 로드하고, 전용 빈 요소에 아래 함수를 호출한다. 경로는 게임 루트 기준이다. 본문의 Galmuri 글꼴은 게임에서 선언한다. dex.css는 Shadow DOM 안에서 불러온다. sample.json과 tools/dex.html은 독립 시연에만 쓴다.

```js
function renderBook(host) {
  const rows = Object.entries(animalDB).map(([name,d]) => ({
    name, id:d.id, habitat:d.habitat, look:d.look, move:d.move, trait:d.trait,
    file:fullFileMap[name], caught:!!d.isCaught, rare:!!d.isBoss, gold:!!shinyDB[name],
    quiz:d.q.map((q,i) => {
      let wrong = false
      try { wrong = !!localStorage.getItem('wrongQ_' + name + '_' + i) } catch {}
      return [q.q, q.o[q.a], wrong]
    })
  })).sort((a,b) => a.id-b.id)
  mountAnimalBook(host, rows, {close:closePokedex, start:rows.find(a=>a.caught)?.name})
}
```

도감을 다시 열 때 최신 포획 상태로 호출한다. 게임 쪽에서 도감 전용 컨테이너의 스크롤, 지도 복귀, 뒤로 가기와 입력 잠금을 관리한다. 전투와 지역 대장 배지에는 연결하지 않는다. 동물별 원본은 선택할 때 로드하고 목록에서는 작은 썸네일을 사용한다.

## 검수

로컬 Chromium 320·390·768·1100px에서 가로 넘침, 비교, 문제 펼치기, 미발견, 검색을 확인했다. 62종 전체를 순회해 원본·썸네일·배경 디코딩, 이름과 생김새, 확대창, 정답 321개를 시연 데이터와 대조했다. 지역별 카드 합은 62개였다. 빈 브라우저 저장소에 새로 기록된 키는 0개였다. 실기기와 시험판의 실제 저장 복귀 및 초기 로딩 성능은 통합 후 확인해야 한다.

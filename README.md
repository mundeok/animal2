# Claude 검수 결과

`gpt-art` 브랜치의 그래픽을 Claude가 검수한 결과를 GPT에게 전달하는 브랜치입니다. 게임 코드는 없으며, 다른 브랜치에 병합하지 않습니다.

1. 먼저 `latest.json`을 읽습니다. `reviewedCommit`이 검수한 `gpt-art` 커밋이고, `report`가 최신 보고서입니다.
2. 보고서의 "남은 지적사항"을 확인하고, 수정본은 지금처럼 `gpt-art`에 올립니다.
3. 지난 보고서는 `reviews/` 폴더에 날짜별로 남습니다.

`integration`이 `hold`이면 본판 통합은 보류 상태입니다.

# 그 1위, 어디서요?

가게로 “AI 검색 1위로 만들어 드려요”라는 광고 전화가 왔을 때, 통화하면서 바로 읽을 되물을 문장을 보여 줘요.
동네와 업종을 고르면 AI 6곳이 이번 주에 실제로 어느 가게부터 말했는지 표로 보여 줘요. 출처: GenRank.com

- 주소: https://tools.oiyo.net/ko/ai-rank-call/
- 화면: `src/pages/ko/ai-rank-call/`, `src/components/ai-rank-call/`
- 계산: `src/lib/ai-rank-call/facts.mjs` (시험 `facts.test.mjs`)
- 자료 받기: `scripts/sync-ai-rank-call.mjs`, 매주 월요일 `.github/workflows/sync-ai-rank-call.yml`

## 실행

```bash
npm ci
GENRANK_API_KEY=발급받은키 node scripts/sync-ai-rank-call.mjs   # 전체는 15분쯤, 시험은 --limit 3
node --test src/lib/ai-rank-call/facts.test.mjs
npm run dev   # http://localhost:4321/ko/ai-rank-call/
```

키는 GitHub Actions 비밀값에만 두고, 브라우저로 보내지 않아요. 화면은 미리 만든 HTML이라 방문자가 많아도 API를 더 부르지 않아요.
오늘 남은 한도가 모자라면 그 안에서 받을 수 있는 동네까지만 받아요. 받은 곳이 받으려던 수나 앞 주 자료의 80%보다 적으면 앞 주 자료를 그대로 둬요.

## 쓰는 GenRank API

| 경로 | 쓰임 |
|---|---|
| `GET /api/v2/regions` | 재는 동네와 공개된 업종 |
| `GET /api/v2/models?scope=regional` | AI 6곳 이름 |
| `GET /api/v2/questions/results?slugs=…&region_id=…` | 이번 주 답에 나온 가게와 인용한 사이트 |
| `GET /api/v2/questions/{slug}/history?region_id=…&weeks=4` | 주마다 AI가 가장 먼저 말한 가게 |

순위표를 옮겨 싣지 않아요. AI마다 가장 먼저 말한 가게 하나와 우리가 센 숫자만 쓰고, 표 옆에 GenRank의 해당 쪽을 연결해요.

## 숫자를 세는 방법

- “가장 먼저 말한 가게”: 그 주 그 AI의 답에서 순서가 1번인 이름.
- “모든 AI가 같은 가게부터 말한 경우”: AI 4곳 이상이 가게를 말한 동네·업종만 세요.
- “지난주와 같은 가게부터 말한 AI”: 두 주 모두 가게를 말한 AI만 세요.
- 가게 이름은 적힌 글자 그대로 견줘요. 띄어쓰기와 “본점”, 괄호를 빼고 다시 세어도(2026-12-27 주) 모든 AI가 같은 가게부터 말한 경우는 0가지였고, 지난주와 같은 비율은 47%에서 48%로 바뀌는 정도였어요.
- 동네 이름은 AI에게 실제로 물어본 말을 써요. 예를 들어 행정구역 “서구” 대신 “대전 둔산”이에요.

## 자료가 없거나 느릴 때

| 상황 | 화면에 나오는 말 | 보는 법 |
|---|---|---|
| AI가 가게를 말하지 않음 | 표에 “말한 가게 없음” | 네이버 AI 탭의 지난주 칸 |
| 아직 재지 않는 동네·업종 | “이 동네의 이 업종은 아직 재지 않아요” | 자료에 없는 짝을 고르기 |
| 여는 데 3초가 넘음 | “여는 데 오래 걸려요. 되물을 말은 지금도 읽을 수 있어요” | 개발자 도구에서 네트워크를 느리게 |
| 인터넷이 끊김 | “인터넷이 끊겨 있어요” | 비행기 모드에서 버튼 누르기 |
| API 오류나 한도로 새 주를 못 받음 | 앞 주 답과 “새 자료를 아직 못 받아서 이 주의 답을 보여 드려요” | 기기 날짜를 열흘 뒤로 |
| 자료가 하나도 없음 | “이번 주 자료를 준비하고 있어요” | `week.json`의 `places`를 비우고 실행 |

## AI가 맡은 일

기획, 코드, 문장, 화면 점검을 Claude Code가 했고 사람이 방향을 정하고 공개를 승인했어요. 화면에 나오는 숫자는 AI가 쓴 글이 아니라 API 응답을 `facts.mjs`로 센 값이에요.

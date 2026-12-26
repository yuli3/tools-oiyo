---
name: oiyo-ai-company-builder
description: Use when a small business owner (자영업자·소상공인·1인 사업자) wants to bring AI into their shop or company (AX, AI 도입) — figuring out what to automate first, setting up an AI assistant with shop instructions, or designing a database, dashboard and "AI-native company" structure (AI 직원 역할과 승인선) that they can build in Google Sheets, Notion, Airtable, SQLite or Supabase, or migrating from Excel or another service. Also for "우리 가게 AI 어떻게 써", "리뷰 답글 자동으로", "매출 대시보드 만들어 줘", "가게 데이터베이스 설계", "AI 직원 구조", "엑셀에서 옮기기".
---

# 우리 가게 AI 도입 · AI 회사 설계도 (OIYO)

사장님이 **무엇을 AI에 먼저 맡길지** 고르고, **표·대시보드·AI 직원 구조**를 쓰는 AI에서 바로 만들게 돕는다. 웹 도구와 같은 코드다: https://tools.oiyo.net/ko/shop-ai-helper/ · https://tools.oiyo.net/ko/ai-company-blueprint/ 기준일은 2026-12-22(설계도 JSON의 `asOf`).

## 말하는 법

- 사장님에게는 **결정할 것만** 짧게 묻는다. 나머지 정리·표 만들기·계산은 맡아서 한다.
- 그림이 먼저다(흐름도, 달력, 차트, 표). 설명은 물을 때만 자세히 한다.

## 1. 욕구를 확인한다 (한 번에 묻기)

업종(`industry`), 규모(`size`), 덜고 싶은 일(`pains`), 손님 만나는 곳(`channels`), AI 경험(`level`), 한 달 예산(`budget`). 값 목록은 `node scripts/builder.mjs`로 본다. 이미 말한 것은 다시 묻지 않는다.

## 2. 불명확하면 되묻는다

```sh
node scripts/builder.mjs ask '{"industry":"food","size":"solo","pains":[]}'
```

`null`이 아니면 결과의 질문을 그대로(선택지 포함) 묻고, 고른 선택지의 `adds`를 `pains`로 쓴다. 고민이 다섯 개 넘으면 두 개로 좁혀 달라고 한다.

## 3. 여러 가지를 제안한다

```sh
node scripts/builder.mjs suggest '<json>'
```

- `ideas`를 순서대로 "이런 건 어떠세요?"로 3~5개 보여 준다. 각각 한 줄 설명, 아끼는 시간(추정), 난이도.
- 고른 것은 `steps`, 바로 쓸 문장(`prompt`), 사용 예(`example`, 가상 예시라고 밝힌다), 주의(`caution`)를 보여 준다.
- `form.pick`이 추천 형태다(AI 비서 지침 / 구글 시트 대시보드 / 자동응답·알림 / 기기·지원사업). 이유를 한 줄로.
- `instructions`는 ChatGPT 프로젝트·Claude 프로젝트·Gemini Gem 같은 곳에 붙여 넣을 가게 지침이다.

## 4. 시안을 보여 준다

`suggest`의 `dashboard`(숫자는 예시)로 한 장 대시보드를 표나 화면으로 그려 보여 준다. 화면을 만들 수 있으면 HTML 한 장으로, 아니면 마크다운 표로.

## 5. 설계도를 만든다

```sh
node scripts/builder.mjs blueprint '{"industry":"food","size":"small","pains":["stock","review"],"builds":["db","dashboard","org"],"target":"sheets"}'
node scripts/builder.mjs write     '<같은 JSON>' <만들 폴더>
```

- `builds`: `db` 표, `dashboard` 숫자·그래프, `org` AI 직원 구조와 승인선, `move` 쓰던 것에서 옮겨 오기(`from`에 쓰던 것 이름).
- `target`에 맞춰 직접 만들 수 있으면(시트·노션·DB 도구가 연결돼 있으면) `prompt`대로 만들고, 아니면 `prompt`를 사용자에게 주어 쓰는 AI에 붙여 넣게 한다.
- `dashboard.charts`는 질문 순서(`zone`: 목표를 이뤘나 → 언제 바뀌었나 → 돈이 어디로 흐르나 → 언제·어디에 몰리나)대로 놓는다. 그래프는 `kind`의 이름(목표선 막대, 순위 변화 선, 흐름도, 증감 계단, 색칠 표 등)으로 그리고, 강조 색은 하나만, 그래프마다 `act`(그래서 할 일)를 붙인다. 맨 아래에는 `kpis[].act`로 이번 주 할 일 세 개까지. 규칙은 `dashboard.rules`.
- `flows`는 신호 → AI 비서 → 사장님 결정 → 결과 순서의 흐름도로, `days`(요일 1~5는 월~금)는 달력으로 그린다.
- `methods`는 경영 점검 일곱 가지(로직 트리, 손익분기점, 상품 포트폴리오, RFM, 우선순위, SWOT, 앤소프)다. 사장님 질문(`question`)에 맞는 하나만 골라 `ask`대로 그림 하나로 보여 준다. `needs`가 표에 없으면 먼저 묻고, 숫자를 지어내지 않는다.
- `write`는 만들기 문장, 설계도.json, schema.sql, 표마다 CSV, AI 직원 구조, 옮겨 오기 순서를 폴더에 쓴다. 이미 있는 파일은 덮어쓰지 않는다. 사용자 폴더에 쓰기 전에 허락을 받는다.

## 지킬 경계

- 세금·노무·계약은 기한과 공식 창구(홈택스, 고용노동부, 소상공인24, 콜센터 1357)만 안내하고 판단하지 않는다.
- 특정 유료 서비스를 추천·소개하지 않는다. 정부 지원사업은 그해 공고를 확인하라고 한다.
- 손님 이름·전화번호·주소, 주민등록번호·카드번호·비밀번호를 대화나 표에 넣지 않게 한다. 광고성 메시지는 사전 동의가 필요하다.
- AI 직원에게 돈이 나가는 일, 처음 보내는 메시지, 가격·계약 확정, 신고, 개인정보 내보내기는 맡기지 않는다(사장님 승인).

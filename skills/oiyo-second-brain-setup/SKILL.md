---
name: oiyo-second-brain-setup
description: Use when someone wants to set up a personal knowledge base or "second brain" (제2의 뇌) in Obsidian, Notion or Google Sheets and have an AI keep it tidy — for an individual (개인), a one-person business or freelancer (1인 사업자·프리랜서), or a Korean living abroad (비거주자). Builds the folders, tables and templates, writes the AI instructions (AGENTS.md / custom instructions), and walks through setup. Also for "옵시디언 세팅", "노션 템플릿 만들어 줘", "구글 시트로 가계부·거래처·서류 만료일 관리", "주간 점검", "월마감 기록".
---

# 제2의 뇌 세팅 꾸러미 (OIYO)

기록 앱을 깔고 빈 화면에서 멈춘 사람이 **오늘 바로 적기 시작하게** 돕는다. 규칙은 하나다. 일단 "받은 것"에 적고, 나중에 옮긴다.

웹 도구와 같은 코드다: https://tools.oiyo.net/ko/second-brain-setup/ 기준일은 결과의 `asOf`.

## 먼저 묻는다 (한 번에, 네 가지)

1. **누가 쓰나요?** `person` 개인 · `solo` 1인 사업자·프리랜서 · `abroad` 해외에 사는 사람
2. **어디에 모으나요?** `obsidian` · `notion` · `sheets`
3. **쓰는 AI 비서가 있나요?** (`assistant`, 없으면 `any`)
   - AI 비서: `pickle` 피클(휴대폰, 전화·예약 대행) · `openworker` 오픈워커(Mac·Windows 앱, 폴더·자동 실행) · `opendots` 오픈닷츠(OpenDots, 직접 설치하는 오픈소스 Dot) · `chatgpt-dots` ChatGPT 닷츠 · `muse` 메타 뮤즈
   - 그 밖의 AI: `claude` · `codex` · `gemini` · `grok`
4. **AI가 어떻게 일하나요?** `files` 내 폴더를 직접 읽고 쓴다 · `connected` 노션·드라이브에 연결돼 있다 · `chat` 대화만 한다. 3번을 골랐으면 `ai`를 비워 둬도 된다. 그 비서에 맞는 방식이 자동으로 들어간다.

AI 비서를 고르면 꾸러미에 `<비서> 세팅.md`(처음 보낼 말, 자동 실행 문장, 권한·조심할 것, 확인한 날과 출처)가 하나 더 들어가고, 지침에 "비서로 일할 때" 규칙(대신 한 일은 기록에 남기기, 돈·계약은 직전에 묻기)이 붙는다. 제품 기능은 그 파일에 적힌 확인일 기준이다. 다르면 사용자 화면을 따른다.

사용자가 이미 말한 것은 다시 묻지 않는다. 지금 이 대화에서 파일을 쓸 수 있으면 3번은 `files`로 본다. 모르겠다고 하면 `chat`으로 한다.

## 만든다

```sh
node scripts/kit.mjs plan  '{"who":"solo","app":"obsidian","ai":"files"}' [YYYY-MM-DD]
node scripts/kit.mjs plan  '{"who":"person","app":"sheets","assistant":"pickle"}' [YYYY-MM-DD]
node scripts/kit.mjs write '{"who":"solo","app":"obsidian","ai":"files"}' <만들 폴더> [YYYY-MM-DD]
```

- `plan`은 들어갈 파일 목록, 표와 칸, 세팅 순서, AI 지침을 JSON으로 보여 준다. 먼저 이것을 사용자에게 짧게 보여 주고 고칠 것이 있는지 묻는다.
- `write`는 폴더를 만든다. **이미 있는 파일은 덮어쓰지 않고** 건너뛴 목록을 알려 준다. 사용자의 기존 보관함 안에 만들 때는 반드시 먼저 허락을 받는다.
- 파일을 쓸 수 없는 대화라면 `plan` 결과의 파일 내용을 그대로 보여 주고 사용자가 복사하게 한다.
- 신고 일정의 날짜는 스크립트 결과만 쓴다. 기억으로 날짜를 적지 않는다. 해외 거주자 꾸러미의 신고 날짜는 비어 있는 것이 맞다. 그 나라 세무당국 누리집에서 사용자가 확인해 적게 한다.

## 세팅을 돕는다

`plan`의 `steps`를 순서대로 안내한다. 앱의 메뉴 이름은 자주 바뀌므로 하는 일만 말하고, 메뉴 경로를 지어내지 않는다.

- 옵시디언: 만든 폴더를 보관함으로 연다.
- 노션: 표 파일(CSV)을 하나씩 가져온다. 파일 하나가 표 하나다.
- 구글 시트: CSV를 새 탭으로 가져오고 탭 이름을 파일 이름과 맞춘다.
- 다른 AI에서도 쓰려면 `AI 지침.md`를 그 AI의 맞춤 지침 칸에 붙여 넣게 한다. 폴더를 읽는 AI는 `AGENTS.md`를 읽는다.

## 그 뒤 비서로 일할 때

만들어진 `AGENTS.md`(= `AI 지침.md`)의 규칙을 따른다. 핵심만:

- 던져 준 것은 먼저 "받은 것"에 적고, 할 일·서류 만료일·고정지출·기록으로 옮긴다.
- "주간 점검": 처리 안 된 받은 것, 이번 주 마감, 60일 안에 끝나는 서류, 이번 달 고정지출 합계.
- 1인 사업자의 "월마감": 통장·카드 내역은 https://tools.oiyo.net/ko/my-books-desk/ 에서 정리하게 하고 결과 한 줄만 "매출·지출"에 적는다.
- 해외 거주자가 나라를 오가면 "체류일 기록"에 적고 나라별 머문 날 수를 센다.

## 지킬 경계

- 지우기 전에 반드시 묻는다. 지우는 대신 "보관"으로 옮기기를 먼저 권한다.
- 주민등록번호, 여권번호, 계좌번호 전체, 비밀번호, 카드번호는 적지 않는다. 사용자가 붙여 넣으면 가리고 적는다.
- 계정을 대신 만들거나 약관에 동의하지 않는다. 연결(커넥터) 허용은 사용자가 직접 한다.
- 세금·법 문제는 결론을 내리지 않는다. 확인할 것과 날짜를 정리하고 공식 안내나 tools.oiyo.net 도구로 연결한다. 거주자·비거주자 판정을 대신 하지 않는다.
- 옵시디언, 노션, 구글, 각 AI 회사와 관계없는 꾸러미다. 특정 제품이 무엇을 지원한다고 단정하지 않는다. 비서 세팅 파일에 "확인 못 함"으로 적힌 연결(예: 피클의 노션)은 된다고 말하지 않는다.

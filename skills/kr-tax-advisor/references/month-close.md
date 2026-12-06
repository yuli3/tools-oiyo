# 한국 1인 사업자 월마감과 신고 준비

은행·카드 명세서의 월별 거래와 명세서에 표시된 유출·유입 합계를 사용합니다. 카드 이용은 유출, 취소·환불은 유입으로 입력합니다. 파일마다 명세서 하나를 입력하고, 계좌번호 대신 짧은 식별자를 지정하세요. 월마감은 선택한 명세서의 합계를 대조합니다. 사업의 전체 장부나 실제 계좌잔액을 확인하려면 금융사 명세서, 매출 자료와 기초·기말 잔액을 따로 대조해야 합니다.

## 로컬 실행

Node.js 22.13 이상을 설치합니다. 아래는 이름과 계좌번호가 없는 예시입니다.

```json
{
  "input": {
    "month": "2026-10",
    "statements": [
      {
        "id": "bank1",
        "source": "bank",
        "csv": "날짜,내용,금액\n2026-10-02,정산 입금,100000\n2026-10-03,임차료,-30000",
        "statementOut": 30000,
        "statementIn": 100000
      }
    ],
    "filing": {"today": "2026-11-20", "vat": true, "employer": false}
  }
}
```

```sh
node scripts/month-close.mjs review packet.json
node scripts/month-close.mjs export approved-packet.json --csv > reviewed-journal.csv
```

1. 첫 명령의 `accounts`에서 명세서별 차액과 거부 행을 확인하세요. 머리글을 추정한 경우에는 명시적인 머리글을 제공하세요. `rows`의 ID는 명세서와 원본 행을 나타냅니다.
2. 같은 날짜·금액·내용은 중복 후보입니다. 카드대금 결제와 계좌 이체는 매입·매출로 두 번 잡히지 않게 원본·반대쪽 거래를 대조하세요. 부가세와 사업용 지출 여부는 증빙에서 확인하세요.
3. `approved-packet.json`에는 처음의 `input`, 결과의 `reviewId`와 `decisions`를 넣습니다. 포함 거래는 `{"id":"bank1:2","action":"include","debit":"보통예금","credit":"외상매출금"}`처럼 확정한 차·대변을 적습니다. 제외 거래는 `{"id":"bank1:3","action":"exclude","reason":"개인 지출 확인"}`처럼 근거를 적습니다.
4. 회계 프로그램의 일반전표 업로드 샘플이 있으면 `header`에 머리글을 입력하세요. 예시는 `"전표일자,차변,대변,합계금액,적요"`입니다. 내보낸 CSV를 사용 중인 프로그램의 공식 양식에 옮기세요. 제품·버전별 필수 코드, XLSX 양식과 실제 가져오기는 테스트 회사에서 확인하세요.

업로드 경로는 각 제품의 안내를 확인하세요. [세무사랑Pro 전표 도움말](https://www.newzensolution.co.kr/common/download.jsp?dirNm=data&fNm=20161202_%ED%86%B5%ED%95%A9%EB%B3%B8%EC%84%B8%EB%AC%B4%EC%82%AC%EB%9E%91_%ED%9A%8C%EA%B3%84%EA%B4%80%EB%A6%AC%28%EB%B6%80%EA%B0%80%EC%84%B8%ED%8F%AC%ED%95%A8%29.pdf#page=168) · [WEHAGO T 세금계산서합계표 도움말](https://wehagothelp.zendesk.com/hc/ko/articles/58914071896217)

## 신고 준비

`filing`을 넣으면 자료 체크리스트, 기존 신고 시즌 일정과 홈택스 연결을 제공합니다. 이 일정은 사용자가 표시한 업무의 준비용이고 세목·사업장별 실제 신고 대상, 과세기간, 연장 여부는 홈택스에서 확인하세요. 이 흐름의 결과는 확인할 자료와 전표입니다. 신고서 작성·제출과 납부는 사용자가 공식 화면에서 진행합니다. [국세청 부가가치세 신고 안내](https://s.nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=&nttSn=1352987)

## 홈택스에서 매출·매입 자료 가져오기

[홈택스 조회 경로와 공식 출처](hometax-download.json)를 참고하세요. 연결한 MCP에 `get_kr_hometax_download_guide`를 요청하면 원하는 자료 한 종류 또는 전체 메뉴를 안내합니다. 사업자 본인이 홈택스에 로그인하고 사업장과 기간을 선택합니다. 카드 매출과 카드 매입은 조회 경로가 다릅니다. 현금영수증 매출·매입 목록도 전체 현금 거래와 대조해야 합니다.

## AI 비서 연결

장부 원본은 로컬 CLI에 입력하세요. 로컬 MCP도 도구 인자와 응답이 연결된 모델 서비스에 전달될 수 있으므로, 도구를 호출할 때는 이름·계좌번호·거래처 식별정보를 지운 예시나 최소한의 거래 정보를 사용하세요.

| 실행 환경 | 사용할 방법 |
| --- | --- |
| Codex, Claude Code, Gemini CLI, Grok Build | `uv`와 Node.js를 설치하고 로컬 STDIO 도구를 등록합니다. `get_kr_hometax_download_guide`로 홈택스 자료 받는 법을 찾고 `review_kr_month_close`로 대사 현황을 확인합니다. 전표 승인과 내보내기는 로컬 CLI에서 합니다. |
| ChatGPT·Claude 웹 | 맞춤 원격 MCP 연결이 허용된 계정에서 기존 공개 OIYO 계산 MCP의 `get_kr_business_tax_calendar`로 신고 일정을 확인할 수 있습니다. 월마감 결과는 로컬에서 만든 뒤 필요한 집계만 공유하세요. |
| Gemini 앱, Muse, Grok Bot, Pickle, Dot | 아래 요청문과 식별정보를 지운 요약으로 시작할 수 있습니다. 해당 앱 안에서 월마감 MCP 직접 연결은 실기 검증이 필요합니다. Grok Build 지원은 Grok Bot 검증과 별개입니다. |

로컬 MCP 연결 명령은 사용하는 도구 하나만 실행하세요. 아래는 이 스킬 폴더에서 실행하는 예입니다.

```sh
codex mcp add oiyo-kr-month-close -- uv run --script "$PWD/scripts/month-close-mcp.py"
claude mcp add oiyo-kr-month-close -- uv run --script "$PWD/scripts/month-close-mcp.py"
gemini mcp add oiyo-kr-month-close -- uv run --script "$PWD/scripts/month-close-mcp.py"
grok mcp add oiyo-kr-month-close -- uv run --script "$PWD/scripts/month-close-mcp.py"
```

공개 일정 MCP 주소는 `https://api.oiyo.net/mcp`입니다. [ChatGPT 맞춤 MCP](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt) · [Claude 원격 MCP](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp) · [Gemini CLI MCP](https://geminicli.com/docs/tools/mcp-server/) · [Grok Build MCP](https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/07-mcp-servers.md)

> 한국 개인사업자의 월마감 결과를 검토해줘. 명세서별 차액, 거부 행, 중복 후보와 미확정 거래를 먼저 표로 보여줘. 확인된 집계만 쓰고, 부가세·종합소득세 준비에 빠진 자료와 홈택스에서 본인이 확인할 항목을 알려줘.

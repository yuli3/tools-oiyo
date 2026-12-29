결과: 일부
PR 또는 worktree 경로: /Volumes/Samsung9100Pro1TB/coding/_worktrees/codex-tools-oiyo-year-end-settlement-ui
바꾼 것: 기존 연말정산 화면을 질문 하나씩·큰 결과·도표 하나·펼치는 근거로 바꿨어요. 계산 엔진은 그대로예요.
돌린 검사와 결과: 136개 계산 조합 동일, 관련 시험 42개·6개 언어 렌더링 시험·lint·카드 겹침 검사 통과
못 한 것·확인 못 한 것: 375px·1280px 전후 촬영과 실제 사용 검증 못 돌림. draft PR은 runner 몫이에요.
다음 사람이 할 일: 브라우저 검증·화면 비교와 3회 수정·Claude 검수를 마친 뒤 runner가 커밋·draft PR을 진행해요.

## 바꾼 화면

- 기존 `/ko/year-end-settlement-preview-2026/`에 기존 `KrYearEndScenario` 계산기를 바로 넣었어요. 긴 일정은 펼쳐 보도록 옮겼어요. 새 주소는 만들지 않았고 검색 메타·canonical·FAQ·세법 안내 값은 유지했어요.
- 쉬운 설명은 9개 입력을 하나씩 물어요. 전문가는 같은 입력과 결과를 한꺼번에 봐요. 데스크톱은 질문 옆에 결과를 두는 배치예요.
- 예시·가정 경고, 빈 입력 시 결과 숨김, 오류 항목으로 돌아가기, 국세청 홈택스·국세청 링크, 공용 요율 기준일 표시를 넣었어요.
- 연금 납입액에 따른 변화 도표 하나와 펼치는 계산 근거를 뒀어요. 세금 계산은 기존 `yearEndResult`, `yearEndRefund`, `estimateWithheld`를 호출해요.
- 새 질문·힌트·결과 문구는 한국어·영어·일본어·중국어·프랑스어·스페인어예요. 모두 한국 세법을 설명해요. 기존 전체 항목 계산기는 한/영, PDF 가져오기와 일정 안내는 한국어 그대로예요. 전체 항목 계산기는 별도 입력과 결과라는 안내를 뒀어요.

## 검사 근거

- [계산 시험 결과](calculation-tests.txt): 관련 시험 42개 통과. 수정 전에 128개 조합의 전체 결과를 저장했어요. 추가 납부를 확인하는 8개 조합도 추가했어요. 추가할 때 계산 엔진이 HEAD와 같은지 확인했어요. 총급여 0~1억 2천만 원, 가족 1·3명, 연금 0·300·900·1,200만 원, 월세 유무를 비교해요. 국세·지방세 환급과 공제 내역까지 전체 출력이 같아요. 실제 사용자 자료는 쓰지 않았어요.
- [6개 언어 렌더링 결과](render-tests.txt): 실제 컴포넌트의 첫 질문 하나, 같은 결과 숫자, 도표 하나, 근거 펼침, 공식 링크, 예시 표시를 검사해요. 새 시험은 CI가 부르는 `test:utility`에 연결했어요.
- [lint와 나머지 검사](checks.txt): 최종 `npm run lint` 종료 코드 0. 카드 겹침 후보 42개/기준 42개로 통과했어요. 검사 기준선은 그대로예요. 전체 시험·전체 빌드는 지시대로 못 돌림(CI 몫).
- [겹침 검사](dup-check.txt): company-brain origin/main의 dup-check.py를 `/tmp/dup-check.py`로 꺼내 실행했어요. 설치 경로에 tools-oiyo 폴더가 없어 임시 읽기용 심볼릭 링크를 OIYO_REPOS로 지정했어요. 112개 도구 중 기존 연말정산 계산기를 찾았고, 별도로 한국어 페이지도 검색했어요. [한국어·slug 검색](overlap.txt). 새 계산기·페이지 대신 기존 것을 고쳤어요.

## 화면 검증이 남은 이유

[목표 화면 3개](targets.md)를 먼저 정했어요. 코드는 세 차례 손봤어요: ① 질문·결과·도표 배치, ② 언어 컨텍스트·가족 수 오류에서 다음 질문으로 이동·별도 전체 계산기 표시, ③ 오류 복구·PDF 채우기 보존·펼쳤을 때만 상세 계산기 표시.

다만 [브라우저 실행 실패](browser-blocked.txt) 때문에 실제 그림을 보며 비교한 3회 수정은 못 했어요. 전후 그림 경로는 **없어요**. 가로 넘침·새 사용자 끝까지 사용·키보드 이동·PDF 가져오기도 미확인이에요. 서버 렌더링 시험만으로 화면 확인을 마쳤다고 보지 않아요.

`scripts/capture-year-end-ui.mjs`를 남겼어요. runner가 로컬 Astro 서버를 띄운 뒤 heavy-slot.sh로 감싸 실행하면 375px·1280px 첫 질문/중간/결과 그림과 조작 검사를 남겨요. 수정 전 체크아웃에는 `before`, 수정 후에는 `after`를 넘겨요. Playwright Chromium을 쓰고 실제 Chrome 앱은 막아요. 필요하면 `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`에 설치된 테스트용 Chromium을 지정해요. 이 새 촬영 스크립트는 문법만 검사했고 실제 실행은 못 돌림이에요.

```sh
/Volumes/Samsung9100Pro1TB/coding/_codex-queue/heavy-slot.sh node --experimental-strip-types scripts/capture-year-end-ui.mjs http://127.0.0.1:4327 after
```

성공하면 이 폴더에 `before-{375|1280}-{slug}.png`, `after-{375|1280}-01-first.png`, `02-middle.png`, `03-result.png`와 검사 JSON이 생겨요. 아직 생성된 파일은 아니에요.

커밋·push·gh·PR·queue.md 변경은 하지 않았어요. 바깥 reports 폴더도 쓰지 않았으니 runner가 이 보고서를 `reports/16.md`로 옮기면 돼요.

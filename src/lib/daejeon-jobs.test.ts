import { test } from "node:test";
import assert from "node:assert/strict";
import { bucketOf, classify, daysLeft, decodePicks, encodePicks, isJobTitle, isOpen, jobIcs, mergeJobs, mightFit, parseAlio, parseDaedeok, parseDjCity, parseNec, necListUrl, NEC_SITES, parseSaeolBoard, stageOf, targetsOf, ymd } from "./daejeon-jobs.ts";

const DJ = `<table class="board_table_list"><tbody><tr>
<td class="num2 t_end">3065</td><td class="org">[중구]</td><td class="division3">채용정보</td>
<td class="al_left subject"><a href="#" onClick="popupCenterNew('djjunggu','48979')">2027년도 대전광역시 중구보건소 국가암관리사업 기간제근로자 채용 공고</a></td>
<td class="date">2026-12-09</td></tr>
<tr><td>3064</td><td>[서구]</td><td>채용정보</td><td><a href="#" onClick="popupCenterNew('seogu','53053')">월평3동 주민자치회 사무국장 자원봉사자 모집 공고</a></td><td>2026-12-09</td></tr></tbody></table>`;

const ALIO = `<table><tbody><tr><td><input value="307930"/></td><td>45</td><td class="left"><a href="/recruitview.do?idx=307930" target="_blank"/>[한국수자원공사] 대청댐지사 단기계약근로자(물문화관 운영지원) 채용 공고(장애인 제한채용)</a></td>
<td>한국수자원공사</td><td> 대전 </td><td> 비정규직 </td><td>2026.12.09</td><td> 26.12.16</br> <span>D-6</span></td><td>진행중</td></tr></tbody></table>`;

const JG = `<table><tbody><tr><td>1412</td><td>대전광역시 중구 보건소 공고 제2026-37호</td>
<td><a href="#view" onclick="javascript: fn_search_detail('48979'); return false;">2027년도 중구보건소 국가암관리사업 기간제근로자 채용 공고</a> 새글</td>
<td>건강증진과</td><td>2026-12-09</td><td>2026-12-09 ~ 2026-12-16</td></tr></tbody></table>`;

const DD = `<table><tbody><tr><td>2368</td><td>지역경제 취업·구인</td><td class="title"><a href="/dpt/dpt04/DPT040202_cmmBoardView.do?boardId=DPT_000008&amp;pageIndex=1&amp;ntatcSeq=1109951000"><p class="mobile_con">2026-12-09 | 박영욱 | 2027년 국가금연지원서비스사업 기간제근로자 채용공고</p> 2027년 국가금연지원서비스사업 기간제근로자 채용공고 </a></td>
<td>박영욱</td><td>2026-12-15</td><td>첨부</td><td>2026-12-09</td><td>51</td></tr></tbody></table>`;

test("대전시 타기관 채용정보: 자치구 글은 새올 원문으로", () => {
  const r = parseDjCity(DJ);
  assert.equal(r.length, 2);
  assert.equal(r[0].org, "대전 중구청");
  assert.match(r[0].url, /eminwon\.djjunggu\.go\.kr\/.*not_ancmt_mgt_no=48979$/);
  assert.equal(r[0].postedAt, "2026-12-09");
  assert.equal(isJobTitle(r[1].title), false, "자원봉사 모집은 일자리가 아님");
});

test("잡알리오: 근무지·마감일", () => {
  const [a] = parseAlio(ALIO);
  assert.equal(a.org, "한국수자원공사");
  assert.equal(a.applyEnd, "2026-12-16");
  const j = classify(a);
  assert.equal(j.bucket, "B");
  assert.deepEqual(j.targets, ["장애인"]);
});

test("중구 새올 게시판: 게재기간을 접수 기간으로", () => {
  const [a] = parseSaeolBoard(JG, "junggu", "https://www.djjunggu.go.kr/prog/saeolGosi/GOSI_05/sub03_08/list.do");
  assert.equal(a.applyEnd, "2026-12-16");
  assert.match(a.url, /view\.do\?notAncmtMgtNo=48979$/);
  assert.equal(classify(a).district, "중구");
});

test("대덕구: 모바일용 글을 빼고 제목만", () => {
  const [a] = parseDaedeok(DD);
  assert.equal(a.title, "2027년 국가금연지원서비스사업 기간제근로자 채용공고");
  assert.equal(a.applyEnd, "2026-12-15");
  assert.equal(a.postedAt, "2026-12-09");
});

test("분류: 묶음·대상·결과 공고", () => {
  assert.equal(bucketOf("2027년 상반기 공공근로사업 참여자 모집", "대전 동구청"), "C");
  assert.equal(bucketOf("박사후연구원(분자활성 촉매반응 연구단) 채용", "기초과학연구원"), "A", "분자활성의 '자활'은 자활근로가 아님");
  assert.equal(bucketOf("교육공무직원 채용", "대전광역시교육청"), "D");
  assert.equal(stageOf("기간제근로자 서류전형 합격자 및 면접일정 공고"), "결과");
  assert.equal(stageOf("기간제근로자 채용 공고"), "모집");
  assert.deepEqual(targetsOf("2027 노인일자리 참여자 모집", "시니어클럽"), ["어르신"]);
  assert.equal(ymd("26.12.24"), "2026-12-24");
});

test("마감·접수 중·할 수 있는", () => {
  const j = classify({ source: "djcity", url: "u", org: "대전 서구청", title: "노인일자리 공익활동 참여자 모집", postedAt: "2026-12-01", applyEnd: "2026-12-10", idKey: "1" });
  assert.equal(daysLeft(j, "2026-12-09"), 1);
  assert.equal(isOpen(j, "2026-12-11"), false);
  assert.equal(mightFit(j, { age: 45 }), false);
  assert.equal(mightFit(j, { age: 70, basicPension: true }), true);
  assert.equal(mightFit(j, { age: 70, gu: "유성구" }), false, "구 단위 재정지원 일자리는 그 구 주민");
  const noEnd = { ...j, applyEnd: undefined };
  assert.equal(isOpen(noEnd, "2026-12-20"), true);
  assert.equal(isOpen(noEnd, "2026-12-30"), false);
});

test("같은 공고는 하나로, 마감일 있는 쪽을 남김", () => {
  const a = classify({ source: "djcity", url: "http://eminwon.x/1", org: "[중구]", title: "민원접견실 기간제근로자 채용 공고", postedAt: "2026-12-08", idKey: "1" });
  const b = classify({ source: "junggu", url: "https://www.djjunggu.go.kr/list.do", org: "대전 중구청 행정지원과", title: "민원접견실 기간제근로자 채용 공고", postedAt: "2026-12-08", applyEnd: "2026-12-15", idKey: "2" });
  const m = mergeJobs([a, b]);
  assert.equal(m.length, 1);
  assert.equal(m[0].applyEnd, "2026-12-15");
  assert.equal(m[0].url, "http://eminwon.x/1", "목록 주소보다 원문 주소");
});

test("고른 기록 옮기기 링크와 달력", () => {
  const p = { want: ["djcity:a"], can: [], cannot: [], hideKinds: ["대덕구 · 기간제"], hideIds: [] };
  assert.deepEqual(decodePicks(encodePicks(p)), p);
  assert.equal(decodePicks("!!!"), undefined);
  const j = classify({ source: "alio", url: "https://job.alio.go.kr/recruitview.do?idx=1", org: "한국수자원공사", title: "채용, 공고; 테스트", postedAt: "2026-12-09", applyEnd: "2026-12-16", idKey: "1" });
  const ics = jobIcs(j, "2026-12-09T06:00:00.000Z");
  assert.match(ics, /DTSTART;VALUE=DATE:20261216/);
  assert.ok(ics.includes("채용\\, 공고\\; 테스트"));
});

test("노인일자리 '담당자' 채용은 참여자 모집이 아님", () => {
  assert.equal(bucketOf("2027년 노인일자리 담당자(구 전담인력) 채용 공고", "대전 중구청 은행선화동"), "A");
  assert.deepEqual(targetsOf("2027년 노인일자리 담당자(구 전담인력) 채용 공고", "대전 중구청"), ["누구나"]);
});

test("전국: 근무지 칸·기관 이름으로 시도·시군구를 고른다", async () => {
  const { regionOf } = await import("./kr-regions.ts");
  assert.deepEqual(regionOf("경기도 광주시 공무직"), { sido: "gyeonggi", sigungu: "광주시" });
  assert.deepEqual(regionOf("광주광역시 북구 공공근로"), { sido: "gwangju-jeonnam", sigungu: "북구" });
  assert.deepEqual(regionOf("강남구청 기간제"), { sido: "seoul", sigungu: "강남구" });
  assert.equal(regionOf("고성군 기간제").sido, undefined); // 강원·경남 둘 다 있어 시도 없이는 못 고름
  const a = classify({ source: "alio", url: "u", org: "한국수자원공사", title: "2026년 하반기 체험형 인턴 채용 공고", postedAt: "2026-12-09", idKey: "9", place: "서울,경기" });
  assert.deepEqual(a.sidos, ["seoul", "gyeonggi"]);
  assert.equal(a.district, "여러 지역");
  const k = classify({ source: "koreakr", url: "u", org: "수원시", title: "기간제근로자 채용 공고", postedAt: "2026-12-09", idKey: "8" });
  assert.deepEqual([k.sidos, k.district], [["gyeonggi"], "수원시"]);
  const n = classify({ source: "koreakr", url: "u", org: "인사혁신처", title: "2027년도 국가공무원 공개경쟁채용시험 계획 공고", postedAt: "2026-12-09", idKey: "7" });
  assert.deepEqual([n.sidos, n.district], [[], "전국"]);
  const d = classify({ source: "junggu", url: "u", org: "대전 중구청", title: "문화동 행정복지센터 기간제 채용", postedAt: "2026-12-09", idKey: "6" });
  assert.deepEqual([d.sidos, d.district], [["daejeon"], "중구"]);
});

test("인사혁신처 API: 시군구 코드로 시도를 고른다", async () => {
  const { parseMpmApi } = await import("./daejeon-jobs.ts");
  const xml = `<response><body><items>
<item><areacode>47230</areacode><begindate>20261210</begindate><enddate>20261217</enddate><idx>401252</idx><insttname>경상북도 영천시 보건소</insttname><regdate>20261207</regdate><title>2027년도 영천시보건소 기간제근로자(의사) 채용 재공고</title></item>
<item><areacode>11110,36110</areacode><begindate>20261211</begindate><enddate>20261217</enddate><idx>401309</idx><insttname>인구전략위원회 사무처</insttname><regdate>20261207</regdate><title>인구전략위원회 전문임기제공무원 경력경쟁채용시험 공고</title></item>
<item><areacode>00000</areacode><begindate> </begindate><enddate>20270104</enddate><idx>401311</idx><insttname>통일부 국립평화통일민주교육원</insttname><regdate>20261207</regdate><title>[공고] 국립평화통일민주교육원 공무직근로자(전기) 채용공고</title></item>
</items></body></response>`;
  const jobs = parseMpmApi(xml).map(classify);
  assert.equal(jobs.length, 3);
  assert.deepEqual([jobs[0].sidos, jobs[0].district, jobs[0].applyEnd], [["gyeongbuk"], "영천시", "2026-12-17"]);
  assert.deepEqual(jobs[1].sidos, ["seoul", "sejong"]);
  assert.deepEqual([jobs[2].sidos, jobs[2].applyStart], [[], undefined]);
  assert.match(jobs[0].url, /empmnsn=401252$/);
});

test("선관위 공지사항: 구 위원회 이름·근무 시도", () => {
  // 2026-12-17 dj.nec.go.kr 공지사항 목록의 실제 한 줄 모양
  const html = `<ul><li> <span class="num">1</span> <span class="title"> <a href="/dj/bbs/B0000265/view.do?nttId=143999&amp;menuNo=700007&amp;category1=dj&amp;category2=&amp;deleteCd=0&amp;pageIndex=1" class="btn_bbsDetail"> <em class="cateItem">[대덕구]</em> [대덕구] 제4회 전국동시조합장선거 공정선거지원단 모집 안내 </a> </span> <span class="fileDown"> <a href="/dj/cmmn/file/fileDown.do?atchFileId=x&amp;fileSn=1" title="공고.pdf 다운로드"><img src="/images/n24/common/icon_file_pdf.png" alt="pdf파일"></a> </span> <span class="date">2026-11-25</span> </li>
<li> <span class="num">2</span> <span class="title"> <a href="/dj/bbs/B0000265/view.do?nttId=140001&amp;menuNo=700007" class="btn_bbsDetail"> <em class="cateItem">[대전광역시]</em> 대전광역시선거관리위원회 기간제근로자 [행정지원전문직(비서)] 채용 공고 </a> </span> <span class="date">2026-06-01</span> </li>
<li> <span class="num">3</span> <span class="title"> <a href="/dj/bbs/B0000265/view.do?nttId=140002&amp;menuNo=700007" class="btn_bbsDetail"> <em class="cateItem">[유성구]</em> 공정선거지원단 최종합격자 안내 </a> </span> <span class="date">2026-12-16</span> </li></ul>`;
  const r = parseNec(html, "dj", "daejeon");
  assert.equal(r.length, 3);
  assert.equal(r[0].org, "대전광역시 대덕구선거관리위원회");
  assert.equal(r[0].title, "제4회 전국동시조합장선거 공정선거지원단 모집 안내");
  assert.equal(r[0].url, "https://dj.nec.go.kr/dj/bbs/B0000265/view.do?nttId=143999&menuNo=700007&category1=dj&category2=&deleteCd=0&pageIndex=1");
  assert.equal(r[0].postedAt, "2026-11-25");
  assert.equal(r[1].org, "대전광역시선거관리위원회");
  assert.equal(isJobTitle(r[2].title), false, "합격자 안내는 모집 공고가 아님");
  const j = classify(r[0]);
  assert.deepEqual(j.sidos, ["daejeon"]);
  assert.equal(j.district, "대덕구");
  const g = classify(parseNec(html.replace("[대덕구]", "[수원시장안구]"), "gg", "gyeonggi")[0]);
  assert.deepEqual(g.sidos, ["gyeonggi"]);
  assert.match(g.org, /^경기도 수원시장안구선거관리위원회$/);
  assert.equal(necListUrl("jg", "2000641", 2), "https://jg.nec.go.kr/jg/bbs/B0000265/list.do?menuNo=2000641&pageIndex=2");
  assert.equal(NEC_SITES.length, 16);
});

// ---------- 2026-12-24 고용형태·인원·직렬·본사 ----------
import { empTypeOf, empTypeOfLabel, headcountOf, parseAlioDetail, parseGojobsDetail, withDetail } from "./daejeon-jobs.ts";
import { homeOfOrg } from "./kr-org-homes.ts";

test("고용형태: 잡알리오 칸이 먼저, 없으면 제목으로", () => {
  assert.equal(empTypeOfLabel("무기계약직"), "permanent");
  assert.equal(empTypeOfLabel("비정규직"), "contract");
  assert.equal(empTypeOfLabel("청년인턴(체험형)"), "intern");
  assert.equal(empTypeOfLabel("정규직"), "regular");
  const [a] = parseAlio(ALIO);
  assert.equal(classify(a).empType, "contract", "목록의 '비정규직' 칸을 읽는다");
  const e = (title: string, bucket: "A" | "B" | "C" | "D" = "A") => empTypeOf({ title, bucket });
  assert.equal(e("한국폴리텍대학 구미캠퍼스 업무직(대학운영직_운전원) 채용"), "permanent");
  assert.equal(e("대전 서구청 공무직(환경공무관) 채용"), "permanent");
  assert.equal(e("2026년 제6회 금정구 임기제공무원 채용"), "term");
  assert.equal(e("보건복지부 과장급 공모직위(자활정책과장) 공개모집"), "term");
  assert.equal(e("휴직대체 기간제근로자(사무원) 채용"), "contract");
  assert.equal(e("2027학년도 시간강사(국어) 채용공고"), "contract");
  assert.equal(e("2027년 지방공무원 경력경쟁임용시험 시행계획"), "regular");
  assert.equal(e("2026년 하반기 경력직 채용공고"), "regular");
  assert.equal(e("2027 공공근로사업 참여자 모집", "C"), "public");
  assert.equal(e("국립생태원 임원 모집 공고"), "term", "임원은 임기가 있다");
  assert.equal(e("대전관광공사 2026년 하반기 통합채용 공고"), "other");
});

test("인원: 제목의 총 N명·N명, '각 1명'은 모름", () => {
  assert.equal(headcountOf("기간제교사 (수학, 진로 총 6명) 채용"), 6);
  assert.equal(headcountOf("기간제교원 채용공고(연극영화 2명, 음악 2명, 체육 1명)"), 5);
  assert.equal(headcountOf("기간제교사 채용 공고(과학,미술 각1명)"), undefined);
  assert.equal(headcountOf("기간제근로자 채용 공고"), undefined);
});

const ALIO_DETAIL = `<table><tr><th>표준직무(NCS)</th><td>보건.의료</td><th>학력정보</th><td>학력무관</td></tr>
<tr><th>근무분야</th><td>기타(전산지원)</td><th>채용구분</th><td>신입</td></tr>
<tr><th>고용형태</th><td>청년인턴(체험형)</td><th>대체인력여부</th><td>아니오</td></tr>
<tr><th>근무지</th><td>경남</td><th>급여정보</th><td>신입 / 평균</td></tr>
<tr><th>채용인원</th><td>2명</td></tr></table>`;
const GOJOBS_DETAIL = `<table><tr> <th scope="row">채용직급</th> <td style="text-align:left;"> 지방시간선택제 임기제 마급(주20)&nbsp;1명<br> 지방시간선택제 임기제 가급(주35)&nbsp;1명<br> </td> </tr>
<tr> <th scope="row">근무지역</th> <td colspan="3"> 부산광역시 금정구 </td> </tr></table>`;

test("상세: 잡알리오 인원·근무분야, 나라일터 채용직급 줄 합계", () => {
  const a = parseAlioDetail(ALIO_DETAIL);
  assert.deepEqual(a, { headcount: 2, series: "전산지원", empLabel: "청년인턴(체험형)", place: "경남" });
  const g = parseGojobsDetail(GOJOBS_DETAIL);
  assert.equal(g.headcount, 2);
  assert.equal(g.series, "지방시간선택제 임기제 마급(주20), 지방시간선택제 임기제 가급(주35)");
  assert.equal(g.place, "부산광역시 금정구");
  const job = classify({ source: "alio", url: "u", org: "부산대학교병원", title: "청년인턴 공개채용 모집 공고", postedAt: "2026-12-24", idKey: "1", place: "경남" });
  const j = withDetail(job, a);
  assert.equal(j.headcount, 2);
  assert.ok(j.fields?.includes("it"), "근무분야 '전산지원'으로 직무를 다시 고른다");
  assert.equal(j.empType, "intern");
});

test("본사: 공공기관 목록 + 출연연·정부대전청사, 앞머리 일치", () => {
  assert.equal(homeOfOrg("한국수자원공사"), "daejeon");
  assert.equal(homeOfOrg("(주)한국가스기술공사"), "daejeon");
  assert.equal(homeOfOrg("한국가스기술공사"), "daejeon", "법인 꼬리표 없이도");
  assert.equal(homeOfOrg("한국전자통신연구원"), "daejeon");
  assert.equal(homeOfOrg("관세청 부산본부세관"), "daejeon", "기관 본사는 대전(근무지는 따로 부산)");
  assert.equal(homeOfOrg("국민건강보험공단"), "gangwon");
  assert.equal(homeOfOrg("국민건강보험공단 일산병원"), "gyeonggi", "더 긴 이름이 먼저");
  assert.equal(homeOfOrg("한국전력공사"), "gwangju-jeonnam");
  assert.equal(homeOfOrg("대전 중구청"), undefined);
  const j = classify({ source: "alio", url: "u", org: "한국철도공사", title: "2027년 상반기 신입사원 채용", postedAt: "2026-12-24", idKey: "2", place: "서울" });
  assert.equal(j.home, "daejeon");
  assert.deepEqual(j.sidos, ["seoul"]);
});

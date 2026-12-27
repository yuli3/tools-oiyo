// 세금 사건 파일의 쉬운 화면 (2026-12-27). 세운: 어르신과 세금을 모르는 분에게 버거움 → 「한 번에 하나씩 묻고 할 일 통장으로 정리」.
// 기한은 여기서 계산하지 않아요. 법령 길잡이(caseView)와 사망 후 할 일(afterDeathTimeline)이 낸 날짜를 옮겨 적기만 해요.
import { afterDeathTimeline } from "./after-death-timeline-2026.ts";
import { TOPICS, visibleQuestions, type Answers, type Question } from "./kr-expert-guide-2026.ts";
import type { TaxCase, caseView } from "./tax-case.ts";

export interface EasyOption { value: string; label: string; hint?: string }
export interface EasyQuestion { key: string; kind: Question["kind"]; unit?: string; ask: string; tip?: string; why: string; options?: EasyOption[] }
type Words = { ask: string; tip?: string; why?: string; options?: Record<string, [label: string, hint?: string]> };

const TAX: Words["options"] = {
  income: ["5월에 신고하는 소득세", "종합소득세"], vat: ["장사하면서 내는 세금", "부가가치세"], capital: ["집·땅을 팔고 내는 세금", "양도소득세"],
  gift: ["재산을 받고 내는 세금", "상속세·증여세"], corp: ["회사가 내는 세금", "법인세"], local: ["시청·구청에 내는 세금", "취득세·재산세"],
};
const WORDS: Record<string, (a: Answers) => Words> = {
  "tax-estate.kind": () => ({ ask: "어떻게 받으셨어요?", why: "돌아가셔서 받은 것과 살아 계실 때 받은 것은 신고하는 날과 빼 주는 금액이 달라요.", options: { inherit: ["가족이 돌아가셨어요", "상속"], gift: ["살아 계신 분이 주셨어요", "증여"] } }),
  "tax-estate.eventDate": (a) => ({ ask: a.kind === "gift" ? "언제 받으셨어요?" : "언제 돌아가셨어요?", why: "신고하는 마지막 날을 이날로 세요." }),
  "tax-estate.relation": (a) => ({ ask: a.kind === "gift" ? "누가 주셨어요?" : "돌아가신 분이 누구세요?", why: "나와 어떤 사이인지에 따라 세금에서 빼 주는 금액이 달라요.", options: { spouse: ["남편·아내"], parent: ["부모님·할머니·할아버지"], child: ["아들·딸"], other: ["다른 친척이나 남"] } }),
  "tax-estate.value": () => ({ ask: "받은 재산이 모두 얼마쯤 되나요?", tip: "집, 땅, 예금을 더해 대략 적으면 돼요.", why: "세금을 낼 만큼인지 어림해 드리려고요." }),
  "tax-estate.realEstate": () => ({ ask: "그중에 집이나 땅이 있나요?", why: "집이나 땅은 시청·구청에 내는 취득세가 따로 있어요." }),
  "tax-estate.abroad": () => ({ ask: "물려받는 가족이 모두 외국에 사나요?", why: "그러면 상속세를 신고할 시간을 3개월 더 줘요." }),
  "tax-home-sale.saleDate": () => ({ ask: "마지막 돈(잔금)을 받은 날이 언제예요?", tip: "아직 안 받았으면 받기로 한 날을 누르세요.", why: "신고하는 마지막 날을 이날로 세요." }),
  "tax-home-sale.homes": () => ({ ask: "집이 모두 몇 채예요?", tip: "파는 집과 같이 사는 가족의 집까지 세세요.", why: "한 채뿐이면 세금이 없는 경우가 많아요." }),
  "tax-home-sale.holdYears": () => ({ ask: "몇 년 동안 가지고 있었어요?", why: "2년이 안 되면 세금이 많아져요." }),
  "tax-home-sale.price": () => ({ ask: "얼마에 파세요?", why: "한 채뿐이어도 12억 원이 넘으면 넘는 만큼 세금이 있어요." }),
  "tax-fix.direction": () => ({ ask: "어떤 일이 있었어요?", why: "돌려받는 일과 더 내는 일은 하는 방법이 달라요.", options: { over: ["세금을 더 낸 것 같아요", "돌려받기"], under: ["덜 낸 것 같아요", "고쳐서 신고하기"], none: ["신고를 못 했어요", "늦게라도 신고하기"] } }),
  "tax-fix.taxType": () => ({ ask: "어떤 세금이에요?", why: "세금마다 물어볼 곳이 달라요.", options: TAX }),
  "tax-fix.dueDate": () => ({ ask: "원래 언제까지 신고하는 거였어요?", why: "이날부터 얼마나 지났는지에 따라 할 수 있는 일과 가산세가 달라져요." }),
  "tax-fix.amount": () => ({ ask: "차이 나는 세금이 얼마쯤 되나요?", why: "돌려받거나 더 낼 돈을 어림해 두려고요." }),
  "tax-fix.fraud": () => ({ ask: "일부러 숨긴 돈이나 거짓 서류가 있나요?", why: "있으면 가산세가 커서 전문가와 먼저 상의해야 해요. 답은 이 기기에만 남아요." }),
  "tax-dispute.stage": () => ({ ask: "어떤 종이를 받으셨어요?", why: "세금이 정해지기 전인지 뒤인지에 따라 할 일이 달라요.", options: { pre: ["곧 세금을 매기겠다는 안내예요", "세무조사 결과·과세예고 통지"], notice: ["세금을 내라는 고지서예요", "납부고지서"] } }),
  "tax-dispute.noticeDate": () => ({ ask: "그 종이를 언제 받으셨어요?", why: "받은 날부터 날짜를 세요. 하루만 늦어도 못 할 수 있어요." }),
  "tax-dispute.taxType": () => ({ ask: "어떤 세금이에요?", why: "세금마다 찾아갈 곳이 달라요.", options: TAX }),
  "tax-dispute.amount": () => ({ ask: "잘못됐다고 생각하는 세금이 얼마예요?", why: "금액이 작으면 무료로 도와줄 사람을 부를 수 있어요." }),
  "tax-dispute.reason": () => ({ ask: "무엇이 잘못됐다고 보세요?", why: "이유에 따라 모을 서류가 달라요.", options: { fact: ["있었던 일과 달라요", "거래나 사는 곳이 다름"], law: ["나는 해당되지 않는 것 같아요", "법 적용이 다름"], calc: ["계산이 틀렸어요"] } }),
  "tax-dispute.evidence": () => ({ ask: "내 말이 맞다는 것을 보여 줄 서류가 있나요?", tip: "계약서, 통장 내역, 문자 같은 것이에요.", why: "말보다 서류를 보고 판단해요. 없으면 지금부터 모으면 돼요." }),
  "acc-books.entity": () => ({ ask: "누구 이름으로 장사하세요?", why: "회사(법인)와 개인은 써야 하는 장부가 달라요.", options: { person: ["내 이름으로 해요", "개인사업자·프리랜서"], corp: ["회사 이름으로 해요", "법인"] } }),
  "acc-books.industry": () => ({ ask: "어떤 일을 하세요?", why: "하는 일마다 기준 금액이 달라요.", options: { retail: ["물건을 팔아요", "도소매·농업·부동산 매매"], manufacturing: ["만들거나 요리하거나 실어 날라요", "제조·음식·숙박·건설·운수"], service: ["서비스를 하거나 빌려줘요", "서비스·임대·전문직·프리랜서"] } }),
  "acc-books.revenue": () => ({ ask: "작년에 번 돈이 모두 얼마예요?", tip: "쓴 돈을 빼기 전 금액이에요.", why: "이 금액으로 어떤 장부를 쓸지 정해져요." }),
  "acc-books.newBiz": () => ({ ask: "올해 새로 시작하셨어요?", why: "첫해에는 쉬운 장부를 쓸 수 있는 경우가 많아요." }),
};

export const easyWords = (topic: string, key: string, a: Answers): Words | undefined => WORDS[`${topic}.${key}`]?.(a);
export function easyQuestions(topicId: string, a: Answers): EasyQuestion[] {
  const topic = TOPICS.find((t) => t.id === topicId);
  if (!topic) return [];
  return visibleQuestions(topic, a).map((q) => {
    const w = easyWords(topicId, q.key, a);
    const options = q.kind === "yesno" ? [{ value: "yes", label: "네" }, { value: "no", label: "아니요" }]
      : q.options?.map((o) => ({ value: o.value, label: w?.options?.[o.value]?.[0] ?? o.label, hint: w?.options?.[o.value]?.[1] }));
    return { key: q.key, kind: q.kind, unit: q.unit, ask: w?.ask ?? q.ask, tip: w?.tip, why: w?.why ?? q.why, options };
  });
}

export interface EasyStep {
  id: string;
  label: string;
  /** 어려운 정식 이름 */
  formal?: string;
  due?: string;
  /** 날짜가 없을 때 날짜 자리에 적는 말 */
  soon?: string;
  /** 이 질문에 답하면 날짜가 나와요 */
  needs?: string;
  what: string;
  where?: string;
  say?: string;
  bring: string[];
  /** 날짜가 지났을 때 */
  late?: string;
  call: { name: string; tel: string };
}
const NTS = { name: "국세상담센터", tel: "126" };
const LAW = { name: "대한법률구조공단", tel: "132" };
const GOV = { name: "정부민원안내", tel: "110" };
export const EASY_PHONES = [{ ...NTS, for: "세금" }, { ...LAW, for: "빚·상속 포기" }, { ...GOV, for: "어디에 물을지 모를 때" }];
const LATE_TAX = "늦었어도 신고하세요. 빨리 할수록 더 붙는 돈이 줄어요.";

/** 길잡이가 알려 주는 말을 쉬운 말로. 언제 보여 줄지와 숫자는 길잡이가 정하고, 여기서는 말만 바꿔요. */
const PLAIN: [RegExp, string][] = [
  [/^10년 합산 공제\(([\d,]+만 원)\)/, "10년 동안 받은 것을 모두 더해 $1까지는 세금이 없어요. 그래도 신고해 두면 나중에 집을 살 때 돈이 어디서 났는지 설명하기 쉬워요."],
  [/^공제를 넘는 부분/, "빼 주는 금액을 넘는 만큼 10~50%를 세금으로 내요. 10년 안에 같은 분에게 받은 것은 합쳐요."],
  [/^재산이 5억 원 이하면/, "재산이 5억 원 이하면 낼 상속세가 없는 경우가 많아요. 남편이나 아내가 있으면 더 많이 빼 줘요."],
  [/^기한 안에 신고하면/, "날짜 안에 신고하면 세금을 3% 깎아 줘요."],
  [/^1세대 1주택 비과세 요건이면 12억/, "우리 가족 집이 한 채뿐이고 조건에 맞으면 12억 원까지는 세금이 없어요. 넘는 만큼만 세금을 계산해요."],
  [/^1세대 1주택 비과세 요건\(2년/, "우리 가족 집이 한 채뿐이고 2년 넘게 가지고 있었으면 세금이 없을 수 있어요. 조정지역에서 산 집은 2년 살아야 해요."],
  [/^새 집을 산 지 3년/, "이사하려고 새 집을 먼저 샀다면, 3년 안에 옛집을 팔 때 세금이 없을 수 있어요."],
  [/^2년 미만 보유/, "2년이 안 되어 파는 집은 세금이 많아요. 남은 이익의 60~70%예요."],
  [/신고 관련 가산세를 (\d+)%/, "지금 신고하면 신고를 안 했거나 덜 해서 더 붙는 돈을 $1% 줄여 줘요. 늦을수록 덜 줄여 줘요."],
  [/^가산세 감면 기간이 지났어요/, "더 붙는 돈을 줄여 주는 때는 지났어요. 그래도 하루마다 0.022%씩 늘어나니 빨리 신고하세요."],
  [/^부정행위가 있으면/, "숨긴 돈이나 거짓 서류가 있으면 더 붙는 돈이 40%예요. 혼자 하지 말고 세무사와 먼저 상의하세요."],
  [/^청구세액이 5천만/, "세금이 5천만 원 이하이고 소득과 재산이 많지 않으면 나라에서 무료로 도와줄 사람을 붙여 줘요. 신청할 때 「국선대리인」을 물어보세요."],
  [/^증빙이 없으면/, "서류가 없으면 이기기 어려워요. 계약서, 통장 내역, 문자를 지금부터 모으세요."],
  [/^법인은 규모와/, "회사(법인)는 크든 작든 정식 장부(복식부기)를 써야 해요. 혼자 쓰기 어려우니 세무사에게 맡기는 곳이 많아요."],
  [/^신규 사업자는/, "첫해에는 쉬운 장부(간편장부)를 쓰면 돼요. 첫해부터 아주 많이 벌었다면 정식 장부(복식부기)를 써야 할 수 있어요."],
  [/^수입금액이 (\d+(?:\.\d+)?억 원) 이상이라/, "작년에 번 돈이 $1 이상이라 정식 장부(복식부기)를 쓰고, 세무사나 회계사의 확인서를 붙여 6월 30일까지 신고해야 해요."],
  [/^수입금액이 기준\(([\d,]+만 원)\) 이상/, "작년에 번 돈이 $1 이상이라 정식 장부(복식부기)를 써야 해요. 안 쓰면 세금의 20%를 더 내요."],
  [/^수입금액이 기준\(([\d,]+만 원)\) 미만/, "작년에 번 돈이 $1보다 적어서 쉬운 장부(간편장부)면 충분해요."],
  [/^불복해도 납부/, "다시 봐 달라고 신청해도 세금은 날짜에 맞춰 내야 해요. 안 내면 돈이 더 붙어요."],
];
export function plainNote(text: string): string {
  const hit = PLAIN.find(([re]) => re.test(text));
  if (!hit) return text;
  const m = hit[0].exec(text)!;
  return hit[1].replace(/\$1/g, m[1] ?? "");
}
const PAPERS: Record<string, string[]> = {
  "tax-home-sale": ["살 때 쓴 계약서와 팔 때 쓴 계약서", "취득세, 부동산 수수료, 집 고친 영수증", "주민등록초본(어디서 얼마나 살았는지 나와요)"],
  "tax-fix": ["처음 낸 신고서", "빠뜨린 돈이나 공제를 보여 줄 서류", "홈택스에서 찾은 내 소득 내역"],
  "tax-dispute": ["전에 낸 신고서", "계약서, 세금계산서, 통장 내역", "세무서와 주고받은 종이나 문자"],
  "acc-books": ["작년에 번 돈 자료(부가세 신고서, 카드 매출)", "사업자등록증", "통장·카드 내역"],
};

/** 할 일 통장에 적을 줄. 날짜가 지난 일이 맨 위, 먼저 할 일이 위, 그다음 날짜순 */
export function easySteps(c: TaxCase, view: ReturnType<typeof caseView>): EasyStep[] {
  const a = c.answers;
  const at = (id: string, key: string) => {
    const due = view.deadlines.find((d) => d.id === id)?.due;
    return due ? { due } : { soon: "날짜 몰라요", needs: key };
  };
  const steps: EasyStep[] = [];
  if (c.topic === "tax-estate" && a.kind === "gift") {
    steps.push({ id: "past", label: "예전에 받은 것이 있는지 찾아보기", soon: "먼저", what: "10년 동안 같은 분에게 받은 것은 합쳐서 세금을 계산해요. 부모님 두 분은 한 분으로 봐요.", where: "홈택스나 세무서", say: "예전에 증여세를 신고한 것이 있는지 알고 싶어요.", bring: ["신분증"], call: NTS });
    steps.push({ id: "gift-tax", label: "증여세 신고하기", formal: "증여세 신고·납부", ...at("gift-tax", "eventDate"), what: "받은 사람이 신고해요. 날짜 안에 하면 세금을 3% 깎아 줘요.", where: "홈택스나 받은 사람 집 근처 세무서", say: "증여세를 신고하러 왔어요.", bring: ["신분증", "가족관계증명서", "받은 것을 보여 줄 서류(계약서·통장 내역)"], late: LATE_TAX, call: NTS });
    if (a.realEstate === "yes") steps.push({ id: "acq-gift", label: "집·땅 취득세 내기", formal: "증여 취득세 신고·납부", ...at("acq-gift", "eventDate"), what: "증여세와 다른 세금이에요. 따로 내야 해요.", where: "집이나 땅이 있는 시청·구청·군청", say: "증여받은 집의 취득세를 신고하러 왔어요.", bring: ["신분증", "증여계약서"], late: LATE_TAX, call: GOV });
  } else if (c.topic === "tax-estate") {
    const report = typeof a.eventDate === "string" ? afterDeathTimeline({ deathDate: a.eventDate }).tasks.find((t) => t.id === "death-report")?.due : undefined;
    steps.push({ id: "report", label: "사망신고하고 재산과 빚 알아보기", formal: "사망신고, 안심상속 원스톱 서비스", ...(report ? { due: report } : { soon: "날짜 몰라요", needs: "eventDate" }), what: "주민센터에 한 번 가면 두 가지를 같이 할 수 있어요. 예금, 빚, 땅, 자동차, 밀린 세금을 한꺼번에 찾아 줘요.", where: "가까운 주민센터", say: "사망신고하고 안심상속 원스톱 서비스도 신청할게요.", bring: ["사망진단서", "신고하는 사람 신분증"], late: "사망신고를 아직 안 했으면 지금이라도 하세요. 과태료는 5만 원까지예요. 재산과 빚 알아보기는 돌아가신 달이 끝나고 1년 안이면 돼요.", call: GOV });
    steps.push({ id: "renounce", label: "빚이 더 많으면 물려받지 않기", formal: "상속 포기, 한정승인", ...at("renounce", "eventDate"), what: "빚이 재산보다 많으면 이날까지 법원에 신청하세요. 정하기 전에는 재산을 팔거나 예금을 꺼내 쓰지 마세요. 빚이 더 적으면 할 일이 없으니 「했어요」를 누르세요.", where: "돌아가신 분이 살던 곳의 가정법원", say: "상속 포기나 한정승인을 하려고 해요.", bring: ["돌아가신 분의 기본증명서·가족관계증명서·말소된 주민등록초본", "물려받는 사람의 가족관계증명서·인감증명서"], late: "빚이 더 많은 것을 큰 잘못 없이 늦게 알았다면, 안 날부터 3개월 안에 할 수 있는 방법이 있어요. 132에 먼저 물어보세요.", call: LAW });
    if (a.realEstate === "yes") steps.push({ id: "acq-inherit", label: "집·땅 취득세 내기", formal: "상속 취득세 신고·납부", ...at("acq-inherit", "eventDate"), what: "상속세를 안 내는 집도 이 세금은 따로 있어요. 낸 다음에 등기소에서 이름을 바꿔요.", where: "집이나 땅이 있는 시청·구청·군청", say: "상속받은 집의 취득세를 신고하러 왔어요.", bring: ["신분증", "가족관계증명서·기본증명서", "가족끼리 나누기로 한 서류(있으면)"], late: LATE_TAX, call: GOV });
    steps.push({ id: "inherit-tax", label: "상속세 신고하기", formal: "상속세 신고·납부", ...at(a.abroad === "yes" ? "inherit-tax-abroad" : "inherit-tax", "eventDate"), what: "재산에서 빼 주는 금액이 커서 낼 세금이 없는 집도 많아요. 낼 세금이 있는지 126에 먼저 물어보세요.", where: "홈택스나 돌아가신 분이 살던 곳의 세무서", say: "상속세를 신고해야 하는지 알고 싶어요.", bring: ["신분증", "재산과 빚을 찾아본 결과", "장례비 영수증"], late: LATE_TAX, call: NTS });
  } else if (c.topic === "tax-home-sale") {
    steps.push({ id: "papers", label: "계약서와 영수증 모으기", soon: "먼저", what: "살 때와 팔 때 쓴 돈을 증명하면 세금이 줄어요. 집을 고친 영수증도 찾아보세요.", bring: PAPERS[c.topic], call: NTS });
    steps.push({ id: "cgt", label: "집·땅 판 세금 신고하기", formal: "양도소득세 예정신고·납부", ...at("cgt-prelim", "saleDate"), what: "세무서에 판 것을 알리고 세금이 있으면 내요. 내야 하는지 모르겠으면 126에 물어보세요.", where: "홈택스나 내가 사는 곳의 세무서", say: "집을 팔아서 양도소득세를 신고하러 왔어요.", bring: ["신분증", "모아 둔 계약서와 영수증"], late: LATE_TAX, call: NTS });
  } else if (c.topic === "tax-fix") {
    const local = a.taxType === "local";
    const office = local ? "세금을 낸 시청·구청·군청" : "홈택스나 세무서";
    const call = local ? GOV : NTS;
    const over = a.direction === "over";
    steps.push({ id: "papers", label: over ? "더 냈다는 서류 찾기" : "빠뜨린 것 찾기", soon: "먼저", what: over ? "처음 신고한 것과 다른 점을 보여 줄 서류가 있어야 돌려받아요." : "무엇을 빠뜨렸는지 알아야 고쳐서 신고할 수 있어요.", bring: PAPERS[c.topic], call });
    steps.push(over
      ? { id: "refund", label: "돌려 달라고 신청하기", formal: "경정청구", ...at("refund-5y", "dueDate"), what: "더 낸 세금을 돌려 달라고 신청하는 일이에요.", where: office, say: "세금을 더 내서 돌려받으려고 해요. 경정청구를 하고 싶어요.", bring: ["신분증", "처음 낸 신고서", "찾아 둔 서류"], late: `5년이 지나 돌려받기 어려워요. ${call.tel}에 다른 방법이 있는지 물어보세요.`, call }
      : { id: "file", label: "스스로 신고하기", formal: a.direction === "none" ? "기한 후 신고" : "수정신고", soon: "되도록 빨리", what: "먼저 신고하면 더 붙는 돈을 줄여 줘요. 늦을수록 덜 줄여 주니 서두르세요.", where: office, say: a.direction === "none" ? "신고를 놓쳐서 지금 하러 왔어요." : "덜 낸 세금이 있어서 고치러 왔어요.", bring: ["신분증", "빠뜨린 것을 보여 줄 서류"], call });
  } else if (c.topic === "tax-dispute") {
    const local = a.taxType === "local", pre = a.stage === "pre" && !local;
    const call = local ? GOV : NTS;
    steps.push({ id: "keep", label: "받은 날을 남겨 두기", soon: "먼저", what: "봉투와 종이를 버리지 마세요. 휴대폰으로 사진도 찍어 두세요. 받은 날부터 날짜를 세요.", bring: ["받은 종이", "봉투나 문자"], call });
    steps.push({ id: "papers", label: "내 말이 맞다는 서류 모으기", soon: "먼저", what: "말보다 서류가 중요해요. 계약서, 통장 내역, 문자를 모으세요.", bring: PAPERS[c.topic], call });
    steps.push({ id: "appeal", label: "다시 봐 달라고 신청하기", formal: pre ? "과세전적부심사 청구" : "이의신청, 심사청구, 심판청구", ...at(local ? "local-appeal" : pre ? "pre-review" : "appeal-90", "noticeDate"), what: pre ? "세금을 매기기 전에 맞는지 한 번 더 봐 달라고 하는 일이에요." : "신청해도 세금을 내는 날은 미뤄지지 않아요. 안 내면 돈이 더 붙으니 먼저 내고 신청하는 방법도 있어요.", where: local ? "세금을 매긴 시청·구청·군청" : pre ? "그 종이를 보낸 세무서나 지방국세청" : "고지서를 보낸 세무서", say: "이 세금이 맞는지 다시 봐 달라고 신청하고 싶어요.", bring: ["신분증", "받은 종이", "모아 둔 서류"], late: pre ? "이날이 지났어도 고지서를 받은 뒤 90일 안에 다시 신청할 수 있어요." : `날짜가 지나면 신청하기 어려워요. 받은 날이 맞는지 다시 보고 ${call.tel}에 물어보세요.`, call });
  } else {
    steps.push({ id: "papers", label: "번 돈과 쓴 돈 자료 모으기", soon: "먼저", what: "카드와 통장 내역이 장부의 재료예요. 내려받아 한곳에 두세요.", bring: PAPERS[c.topic], call: NTS });
    steps.push({ id: "write", label: "날마다 한 줄씩 적기", formal: a.entity === "corp" ? "복식부기" : undefined, soon: "그다음", what: "날짜, 누구와, 얼마, 무엇에 썼는지 적어요. 어떤 장부를 써야 하는지는 아래 「알아 두세요」에 있어요.", bring: [], call: NTS });
  }
  const order = (s: EasyStep) => (s.due && s.due < view.asOf ? "" : null) ?? s.due ?? (s.soon === "먼저" ? "0" : "9");
  return steps.map((s, i) => ({ s, i })).sort((x, y) => order(x.s).localeCompare(order(y.s)) || x.i - y.i).map(({ s }) => s);
}

export const koDate = (iso: string) => `${+iso.slice(5, 7)}월 ${+iso.slice(8, 10)}일`;
export const koDay = (iso: string) => "일월화수목금토"[new Date(`${iso}T00:00:00Z`).getUTCDay()];
/** 해가 바뀌면 연도도 적어요. */
export const koFull = (iso: string, today: string) => `${iso.slice(0, 4) === today.slice(0, 4) ? "" : `${+iso.slice(0, 4)}년 `}${koDate(iso)} (${koDay(iso)})`;

/** 가족에게 문자로 보낼 글 */
export function easyMessage(steps: EasyStep[], done: string[], today: string): string {
  const left = steps.filter((s) => !done.includes(s.id));
  return [
    "우리 집 세금 할 일이에요.",
    ...left.map((s, i) => `${i + 1}. ${s.label}: ${s.due ? `${koFull(s.due, today)}까지` : s.soon}${s.where ? ` / ${s.where}` : ""}`),
    `모르는 것은 전화로 물어보면 돼요. 세금 126, 빚과 상속 포기 132.`,
    "만든 곳: https://tools.oiyo.net/ko/tax-case-file/",
  ].join("\n");
}

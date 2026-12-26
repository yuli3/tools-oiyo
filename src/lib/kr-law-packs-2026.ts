// 법령 길잡이 분야 팩: 관세·지식재산·감정평가·부동산 중개 (2026-11-17), 건축·보건·가사·복지급여·소비자 (11-20).
// WHY: 세운 "지식전문가를 더 늘릴 수 있어야 해요". 새 분야는 이 파일 같은 팩 하나(PACK)를 만들고
//   kr-expert-guide-2026.ts의 PACKS에 넣으면 화면(LawGuide)·스킬 references·MCP(api-oiyo)가 함께 늘어나요.
//   새 분야 체크리스트: ① DomainId에 id 추가 ② Profession(자격법 업무·독점·유사명칭 조문) ③ 조문 색인(확인한 조문만)
//   ④ 주제(결론을 바꾸는 질문, 기한 규칙, 경고, 맡길 일, 서류) ⑤ SCOPE_MATRIX 줄 ⑥ src/data/law-guides.ts 페이지
//   ⑦ src/data/pro-competencies.ts 직업 ⑧ skills·api 재생성(build-law-guide-skill.mjs, api sync-tools-tax.mjs).
// 조문 확인(2026-11-17): 관세사법 제2·3·12·25조(nepla.ai), 변리사법 제2·21·22조(KLRI 영문 목차), 감정평가법 제10·21·22조(nepla.ai),
//   공인중개사법 제8·9·18·25·30·32·33조(nepla.ai). 관세법·특허법·토지보상법·부동산공시법·거래신고법 기한은 널리 알려진 현행 규정이고,
//   원문 링크를 함께 줘요.
// 경계: 관세사·변리사·감정평가사·공인중개사 명칭을 쓰지 않고, 통관 대행·출원 대리·감정평가·중개를 하지 않아요.
import type { Answers, DomainId, Flag, Profession, Statute, Topic } from "./kr-expert-guide-2026.ts";

export interface LawPack {
  profession: Profession;
  statutes: Statute[];
  topics: Topic[];
  scope: { task: string; who: Partial<Record<DomainId | "lawyer", "yes" | "partial">>; cite: string }[];
}

const s = (id: string, domain: DomainId, law: string, article: string, title: string, plain: string, keywords: string[]): Statute => ({ id, domain, law, article, title, plain, keywords });
const yes = (v: unknown) => v === true || v === "yes";
const num = (v: unknown) => (typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN);
const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;

/* ---------- 관세 ---------- */

const customs: LawPack = {
  profession: {
    domain: "customs",
    name: "관세·통관 법령 길잡이",
    licensed: "관세사",
    act: "관세사법",
    scopeCite: { law: "관세사법", article: "제2조" },
    scope: ["수출입 신고 등 통관 절차의 대리", "관세 납부, 세액 보정·경정청구와 관세 관련 불복(이의신청·심사청구·심판청구)의 대리", "품목분류·관세평가·원산지 확인 등 통관 관련 상담·자문"],
    exclusive: [
      { text: "관세사·관세법인·통관취급법인이 아니면 남의 의뢰를 받아 통관업을 할 수 없어요.", cite: { law: "관세사법", article: "제3조" } },
      { text: "관세사 이름·자격증을 빌려주거나 빌려 쓸 수 없어요.", cite: { law: "관세사법", article: "제12조" } },
      { text: "관세사·관세법인이나 비슷한 명칭을 쓸 수 없어요.", cite: { law: "관세사법", article: "제25조" } },
    ],
    guideDoes: ["납부·보정·경정청구·불복 기한을 날짜로 계산해요.", "해외직구 면세 기준과 합산과세를 설명해요.", "세관이나 관세사에게 가져갈 서류와 질문을 정리해요."],
    guideDoesNot: ["수입신고·경정청구서를 대신 작성·제출하지 않아요.", "품목분류(HS 코드)를 확정하지 않아요.", "특정 관세사를 소개하지 않아요."],
    handOffWhen: ["세관 조사·추징 통지를 받았을 때", "품목분류·관세평가가 쟁점일 때", "FTA 원산지 검증을 받을 때"],
    freeHelp: [
      { name: "관세청 고객지원센터", how: "☎ 125", what: "통관·관세 일반 상담, 밀수 신고" },
      { name: "유니패스(UNI-PASS)", how: "unipass.customs.go.kr", what: "통관 진행 조회, 전자 신고" },
      { name: "FTA 종합지원센터", how: "☎ 1380", what: "중소기업 FTA 원산지 무료 컨설팅" },
    ],
  },
  statutes: [
    s("cu-9", "customs", "관세법", "제9조", "관세의 납부기한", "수입자가 신고하고 내는 관세(신고납부)는 납세신고를 수리한 날부터 15일 안에 내요.", ["납부기한", "15일", "관세 납부", "수입신고 수리"]),
    s("cu-38-2", "customs", "관세법", "제38조의2", "보정", "신고납부한 세액이 모자라거나 잘못된 것을 알면 신고납부한 날부터 6개월 안에 보정을 신청할 수 있어요. 보정하면 가산세 없이 이자 성격의 보정이자만 붙어요.", ["보정", "6개월", "세액 정정", "덜 냈"]),
    s("cu-38-3", "customs", "관세법", "제38조의3", "관세 수정신고·환급(경정)", "보정기간이 지나면 수정신고를 하고, 더 낸 세금은 최초 신고납부한 날부터 5년 안에 경정을 청구해 돌려받을 수 있어요.", ["관세 경정청구", "관세 환급", "더 낸 관세", "관세 수정신고"]),
    s("cu-94", "customs", "관세법", "제94조, 시행규칙 제45조", "소액물품 등의 면세", "자가사용 물품으로 물품가격이 미화 150달러(미국에서 오는 물품은 200달러) 이하이면 관세가 면제돼요. 같은 날 들어온 물품은 합쳐서 보기도 해요.", ["해외직구", "직구 면세", "150달러", "200달러", "합산과세", "자가사용"]),
    s("cu-119", "customs", "관세법", "제119조·제121조·제132조", "관세 불복(이의신청·심사청구·심판청구)", "관세 처분에 이의가 있으면 처분을 안 날(통지를 받은 날)부터 90일 안에 세관에 이의신청하거나, 관세청에 심사청구, 조세심판원에 심판청구를 할 수 있어요.", ["관세 불복", "이의신청", "심사청구", "심판청구", "90일", "관세 추징"]),
    s("cbl-2", "customs", "관세사법", "제2조·제3조", "관세사의 직무와 통관업 제한", "관세사는 의뢰를 받아 통관 신고, 불복 대리, 품목분류·관세평가 상담을 해요. 관세사·관세법인·통관취급법인이 아니면 남의 의뢰로 통관업을 할 수 없어요.", ["관세사", "통관 대행", "통관업"]),
    s("cbl-25", "customs", "관세사법", "제25조", "유사명칭 사용 금지", "관세사가 아니면 관세사·관세법인이나 비슷한 명칭을 쓸 수 없어요.", ["유사명칭", "관세사 명칭"]),
  ],
  topics: [
    {
      id: "customs-direct",
      domain: "customs",
      label: "해외직구 물건에 세금이 붙을지 확인해요",
      plain: "자가사용 물품은 물품가격 150달러(미국발 200달러) 이하면 관세가 면제돼요. 같은 날 들어온 물건은 합쳐서 판단할 수 있고, 판매할 물건이면 면세가 안 돼요.",
      questions: [
        { key: "price", ask: "물품가격은 미화로 얼마인가요(배송비 제외)?", why: "면세 기준이 150달러(미국발 200달러)예요.", kind: "number", required: true },
        { key: "fromUs", ask: "미국에서 보낸 물건인가요?", why: "한미 FTA에 따라 미국발은 기준이 200달러예요.", kind: "yesno", required: true },
        { key: "resale", ask: "되팔 생각이 있나요?", why: "판매용은 자가사용이 아니라 면세 대상이 아니에요.", kind: "yesno", required: true },
        { key: "sameDay", ask: "같은 날 들어오는 다른 직구 물건이 있나요?", why: "같은 날 입항한 물건은 합쳐서 기준을 넘는지 볼 수 있어요.", kind: "yesno" },
      ],
      statutes: ["cu-94", "cu-38-3"],
      deadlines: [],
      tools: [],
      flags: (a: Answers) => {
        const f: Flag[] = [];
        const price = num(a.price);
        const limit = yes(a.fromUs) ? 200 : 150;
        if (yes(a.resale)) f.push({ tone: "warn", text: "되팔 물건은 자가사용이 아니어서 소액 면세를 받을 수 없고, 반복하면 밀수입·관세포탈로 처벌될 수 있어요.", cite: "관세법 제94조" });
        else if (Number.isFinite(price)) f.push(price <= limit ? { tone: "good", text: `물품가격 ${price}달러는 면세 기준 ${limit}달러 이하예요.`, cite: "관세법 시행규칙 제45조" } : { tone: "warn", text: `물품가격 ${price}달러는 면세 기준 ${limit}달러를 넘어 관세·부가세가 붙어요.`, cite: "관세법 제94조" });
        if (yes(a.sameDay)) f.push({ tone: "warn", text: "같은 날 들어오는 물건은 합쳐서 면세 기준을 넘는지 볼 수 있어요. 나눠 사도 합산될 수 있어요.", cite: "관세법 시행규칙 제45조" });
        return f;
      },
      handOff: () => null,
      documents: ["주문 내역(물품가격·배송비)", "운송장 번호", "개인통관고유부호"],
    },
    {
      id: "customs-correct",
      domain: "customs",
      label: "수입 관세를 잘못 냈어요(보정·경정·불복)",
      plain: "덜 냈으면 신고납부일부터 6개월 안에 보정, 더 냈으면 5년 안에 경정청구를 해요. 세관이 추징했으면 통지를 받은 날부터 90일 안에 불복할 수 있어요.",
      questions: [
        { key: "situation", ask: "어떤 상황인가요?", why: "덜 낸 경우·더 낸 경우·추징받은 경우 쓰는 절차가 달라요.", kind: "choice", required: true, options: [{ value: "under", label: "덜 냈어요" }, { value: "over", label: "더 냈어요" }, { value: "assessed", label: "세관이 추징(경정)했어요" }] },
        { key: "payDate", ask: "처음 신고납부한 날은 언제인가요?", why: "보정 6개월, 경정청구 5년이 이날부터 시작해요.", kind: "date", required: true, askIf: (a) => a.situation !== "assessed" },
        { key: "noticeDate", ask: "추징 통지를 받은 날은 언제인가요?", why: "불복 90일이 이날부터 시작해요.", kind: "date", required: true, askIf: (a) => a.situation === "assessed" },
        { key: "amount", ask: "차이 나는 세액은 얼마인가요?", why: "금액이 크면 관세사 상담을 권해요.", kind: "number", unit: "won" },
      ],
      statutes: ["cu-9", "cu-38-2", "cu-38-3", "cu-119"],
      deadlines: [
        { id: "correct", label: "보정 신청", from: "payDate", months: 6, cite: "관세법 제38조의2", when: (a) => a.situation === "under" },
        { id: "refund", label: "경정청구(환급)", from: "payDate", years: 5, cite: "관세법 제38조의3", when: (a) => a.situation === "over" },
        { id: "appeal", label: "이의신청·심사청구·심판청구", from: "noticeDate", days: 90, cite: "관세법 제121조·제132조", when: (a) => a.situation === "assessed" },
      ],
      tools: [],
      flags: (a: Answers) => {
        const f: Flag[] = [];
        if (a.situation === "under") f.push({ tone: "info", text: "보정기간(6개월) 안에 스스로 고치면 가산세 대신 보정이자만 붙어요. 지나면 수정신고를 하고 가산세가 붙을 수 있어요.", cite: "관세법 제38조의2·제42조" });
        if (a.situation === "assessed") f.push({ tone: "warn", text: "불복 기한 90일은 지나면 다툴 수 없어요. 과세전 통지를 받았다면 그 단계의 과세전적부심사도 확인하세요.", cite: "관세법 제118조·제121조" });
        return f;
      },
      handOff: (a) => (num(a.amount) >= 10_000_000 || a.situation === "assessed" ? `차이 세액${Number.isFinite(num(a.amount)) ? ` ${won(num(a.amount))}` : ""}이 크거나 추징 처분을 다투면 관세사 상담을 권해요.` : null),
      documents: ["수입신고필증", "인보이스·계약서·송금 내역", "세관 통지서"],
    },
  ],
  scope: [{ task: "수출입 통관 신고·관세 불복 대리", who: { customs: "yes", lawyer: "partial" }, cite: "관세사법 제2조·제3조" }],
};

/* ---------- 지식재산(특허·상표) ---------- */

const ip: LawPack = {
  profession: {
    domain: "ip",
    name: "특허·상표 법령 길잡이",
    licensed: "변리사",
    act: "변리사법",
    scopeCite: { law: "변리사법", article: "제2조" },
    scope: ["특허·실용신안·디자인·상표의 출원과 특허청·특허심판원 절차의 대리", "그에 관한 감정(침해 여부 판단 등)과 상담", "특허 등에 관한 소송 대리(심결취소소송)"],
    exclusive: [
      { text: "변리사가 아니면 특허청·법원에 대한 특허 등 사무의 대리를 업으로 할 수 없어요.", cite: { law: "변리사법", article: "제21조" } },
      { text: "변리사나 비슷한 명칭을 쓸 수 없어요.", cite: { law: "변리사법", article: "제22조" } },
    ],
    guideDoes: ["공지예외 12개월, 거절결정 불복 3개월 같은 기한을 계산해요.", "특허·상표 권리 기간과 침해 경고장 대응 순서를 설명해요.", "변리사·특허청에 가져갈 사실과 자료를 정리해요."],
    guideDoesNot: ["명세서·의견서를 대신 쓰거나 출원하지 않아요.", "특허 가능성이나 침해 여부를 판정하지 않아요."],
    handOffWhen: ["출원서·명세서를 쓸 때", "거절이유통지에 의견서를 낼 때", "침해 경고장을 받았거나 보낼 때"],
    freeHelp: [
      { name: "특허고객상담센터", how: "☎ 1544-8080", what: "출원 절차·수수료 상담" },
      { name: "공익변리사 특허상담센터", how: "☎ 02-6006-4300", what: "개인·소기업 무료 특허·상표 상담과 심판·소송 지원" },
      { name: "특허로·키프리스", how: "patent.go.kr · kipris.or.kr", what: "전자출원, 선행기술·등록상표 검색" },
    ],
  },
  statutes: [
    s("pa-29", "ip", "특허법", "제29조", "특허요건(신규성·진보성)", "출원 전에 공개된 발명과 같거나, 그 분야 사람이 쉽게 만들 수 있으면 특허를 받을 수 없어요.", ["신규성", "진보성", "특허 요건", "선행기술"]),
    s("pa-30", "ip", "특허법", "제30조", "공지 예외", "발명자 스스로 공개(논문·전시·판매·SNS)했더라도 공개한 날부터 12개월 안에 출원하면 그 공개 때문에 거절되지 않아요.", ["공지예외", "12개월", "먼저 공개", "논문 발표", "전시회"]),
    s("pa-63", "ip", "특허법", "제63조", "거절이유통지", "심사관이 거절하려면 먼저 이유를 알리고 기간을 정해 의견서를 낼 기회를 줘요. 기간은 연장을 신청할 수 있어요.", ["거절이유통지", "의견제출통지", "의견서", "보정서"]),
    s("pa-132-17", "ip", "특허법", "제132조의17·제67조의2", "거절결정 불복심판·재심사", "거절결정 등본을 받은 날부터 3개월 안에 거절결정 불복심판을 청구하거나 보정과 함께 재심사를 청구할 수 있어요.", ["거절결정", "불복심판", "재심사", "3개월"]),
    s("pa-88", "ip", "특허법", "제88조", "특허권 존속기간", "특허권은 설정등록한 날부터 출원일 뒤 20년이 되는 날까지예요.", ["존속기간", "20년", "특허 만료"]),
    s("pa-126", "ip", "특허법", "제126조", "침해 금지청구", "특허권자는 침해하거나 침해할 우려가 있는 사람에게 침해의 금지·예방을 청구할 수 있어요.", ["특허 침해", "경고장", "금지청구"]),
    s("ta-83", "ip", "상표법", "제83조", "상표권 존속기간", "상표권은 설정등록일부터 10년이고, 10년마다 갱신할 수 있어요.", ["상표 갱신", "10년", "상표권"]),
    s("ta-107", "ip", "상표법", "제107조", "상표권 침해 금지청구", "상표권자는 침해하는 사람에게 침해의 금지·예방을 청구할 수 있어요.", ["상표 침해", "상표 경고장", "상호", "브랜드"]),
    s("pal-21", "ip", "변리사법", "제2조·제21조·제22조", "변리사 업무와 비변리사 금지·유사명칭", "출원·심판 대리, 감정은 변리사 업무예요. 변리사가 아니면 이를 업으로 할 수 없고, 변리사나 비슷한 명칭을 쓸 수 없어요.", ["변리사", "출원 대행", "유사명칭"]),
  ],
  topics: [
    {
      id: "ip-disclosed",
      domain: "ip",
      label: "출원 전에 발명을 공개해 버렸어요",
      plain: "스스로 공개했다면 공개한 날부터 12개월 안에 출원하면서 공지예외를 주장하면 그 공개로는 거절되지 않아요. 남이 먼저 출원하거나 공개하면 소용없으니 빨리 출원하세요.",
      questions: [
        { key: "discloseDate", ask: "처음 공개한 날은 언제인가요(논문·전시·판매·SNS)?", why: "공지예외 12개월이 이날부터 시작해요.", kind: "date", required: true },
        { key: "byInventor", ask: "본인(발명자)이 공개했나요?", why: "남이 몰래 공개한 경우와 요건이 같아도 증명 자료가 달라요.", kind: "yesno", required: true },
        { key: "abroad", ask: "해외에도 출원할 계획인가요?", why: "나라마다 공지예외 기간과 요건이 달라 국내 기준만 믿으면 안 돼요.", kind: "yesno" },
      ],
      statutes: ["pa-29", "pa-30"],
      deadlines: [{ id: "grace", label: "공지예외 주장하며 출원", from: "discloseDate", months: 12, cite: "특허법 제30조" }],
      tools: [],
      flags: (a: Answers) => {
        const f: Flag[] = [];
        if (yes(a.abroad)) f.push({ tone: "warn", text: "유럽 등은 공지예외가 거의 없어 공개만으로 특허를 못 받을 수 있어요. 해외 출원은 공개 전에 상담하세요.", cite: "특허법 제30조(국내 기준)" });
        f.push({ tone: "info", text: "출원서에 공지예외 주장 취지를 적고, 공개 사실을 증명할 서류를 기간 안에 내야 해요.", cite: "특허법 제30조 제2항" });
        return f;
      },
      handOff: () => "명세서와 청구범위는 권리 범위를 정하니 변리사와 상의하세요. 공익변리사 상담센터는 개인·소기업에 무료예요.",
      documents: ["공개 자료(논문·전시 사진·게시물 캡처)와 날짜 증명", "발명 설명서·도면"],
    },
    {
      id: "ip-rejected",
      domain: "ip",
      label: "특허·상표 거절 통지를 받았어요",
      plain: "거절이유통지에는 정해진 기간 안에 의견서·보정서를 내요. 거절결정이 나면 등본을 받은 날부터 3개월 안에 재심사나 불복심판을 청구할 수 있어요.",
      questions: [
        { key: "stage", ask: "어떤 통지를 받았나요?", why: "거절이유통지와 거절결정은 쓰는 절차와 기한이 달라요.", kind: "choice", required: true, options: [{ value: "notice", label: "거절이유통지(의견제출통지)" }, { value: "decision", label: "거절결정" }] },
        { key: "noticeDate", ask: "통지서(등본)를 받은 날은 언제인가요?", why: "기한이 이날부터 시작해요.", kind: "date", required: true },
        { key: "kind", ask: "무엇을 출원했나요?", why: "상표는 같은 절차라도 쟁점(유사 상표, 식별력)이 달라요.", kind: "choice", options: [{ value: "patent", label: "특허·실용신안" }, { value: "trademark", label: "상표" }, { value: "design", label: "디자인" }] },
      ],
      statutes: ["pa-63", "pa-132-17", "pa-29"],
      deadlines: [{ id: "appeal", label: "재심사 청구 또는 거절결정 불복심판", from: "noticeDate", months: 3, cite: "특허법 제132조의17·제67조의2", when: (a) => a.stage === "decision" }],
      tools: [],
      flags: (a: Answers) => {
        const f: Flag[] = [];
        if (a.stage === "notice") f.push({ tone: "info", text: "의견서 제출 기한은 통지서에 적혀 있어요(보통 2개월). 기간 연장을 신청할 수 있으니 통지서의 날짜를 먼저 확인하세요.", cite: "특허법 제63조" });
        if (a.kind === "trademark") f.push({ tone: "info", text: "상표는 거절 이유가 유사 상표인지 식별력 부족인지에 따라 대응이 달라요. 키프리스에서 인용 상표를 확인하세요.", cite: "상표법" });
        return f;
      },
      handOff: () => "의견서·보정서는 권리 범위를 바꾸므로 변리사에게 맡기는 게 안전해요.",
      documents: ["통지서·거절결정 등본", "출원서·명세서", "인용된 선행기술·상표"],
    },
  ],
  scope: [{ task: "특허·상표 출원과 특허청 절차 대리", who: { ip: "yes", lawyer: "partial" }, cite: "변리사법 제2조·제21조" }],
};

/* ---------- 감정평가 ---------- */

const appraisal: LawPack = {
  profession: {
    domain: "appraisal",
    name: "감정평가·보상 법령 길잡이",
    licensed: "감정평가사",
    act: "감정평가 및 감정평가사에 관한 법률",
    scopeCite: { law: "감정평가 및 감정평가사에 관한 법률", article: "제10조" },
    scope: ["공시지가·표준주택가격 조사·평가", "토지 수용 보상, 법원 소송·경매, 금융기관 담보를 위한 감정평가", "감정평가에 관한 상담·자문"],
    exclusive: [
      { text: "감정평가 업무는 감정평가사사무소·감정평가법인 소속 감정평가사가 해야 해요.", cite: { law: "감정평가 및 감정평가사에 관한 법률", article: "제21조·제29조" } },
      { text: "감정평가사가 아니면 감정평가사나 비슷한 명칭을 쓸 수 없어요.", cite: { law: "감정평가 및 감정평가사에 관한 법률", article: "제22조 제2항" } },
    ],
    guideDoes: ["수용 보상금 이의신청·소송과 공시가격 이의신청 기한을 계산해요.", "보상 절차 순서와 준비할 자료를 정리해요."],
    guideDoesNot: ["가격을 감정하거나 보상금을 산정하지 않아요.", "특정 감정평가사를 소개하지 않아요."],
    handOffWhen: ["수용 재결 보상금을 다툴 때", "상속·증여 신고에 감정가를 쓸 때", "경매·소송에서 시가가 쟁점일 때"],
    freeHelp: [
      { name: "중앙토지수용위원회", how: "oclt.molit.go.kr", what: "수용 재결·이의재결 절차 안내" },
      { name: "부동산 공시가격 알리미", how: "realtyprice.kr", what: "공시가격 열람과 이의신청" },
      { name: "대한법률구조공단", how: "☎ 132", what: "보상금 소송 무료 법률구조(요건 충족 시)" },
    ],
  },
  statutes: [
    s("lca-83", "appraisal", "공익사업을 위한 토지 등의 취득 및 보상에 관한 법률", "제83조", "수용 재결에 대한 이의신청", "토지수용위원회 재결에 불복하면 재결서 정본을 받은 날부터 30일 안에 중앙토지수용위원회에 이의신청할 수 있어요.", ["수용", "보상금", "재결", "이의신청", "30일"]),
    s("lca-85", "appraisal", "공익사업을 위한 토지 등의 취득 및 보상에 관한 법률", "제85조", "보상금 행정소송", "재결서를 받은 날부터 90일, 이의재결서를 받은 날부터 60일 안에 행정소송을 낼 수 있어요. 보상금 증액은 사업시행자를 상대로 해요.", ["보상금 증액", "행정소송", "90일", "60일"]),
    s("rpa-11", "appraisal", "부동산 가격공시에 관한 법률", "제7조·제11조", "공시지가 이의신청", "표준지공시지가는 공시일부터, 개별공시지가는 결정·공시일부터 30일 안에 서면으로 이의신청할 수 있어요.", ["공시지가", "개별공시지가", "이의신청", "30일", "공시가격"]),
    s("aa-10", "appraisal", "감정평가 및 감정평가사에 관한 법률", "제10조·제22조", "감정평가 업무와 명칭 제한", "공시지가 평가, 보상·소송·경매·담보 감정, 감정 상담이 감정평가법인등의 업무예요. 감정평가사가 아니면 그 명칭을 쓸 수 없어요.", ["감정평가", "감정평가사", "유사명칭", "탁상감정"]),
  ],
  topics: [
    {
      id: "appr-expropriation",
      domain: "appraisal",
      label: "수용 보상금이 너무 적어요",
      plain: "재결서를 받은 날부터 30일 안에 이의신청, 90일 안에 행정소송을 낼 수 있어요. 이의재결을 거쳤다면 이의재결서를 받은 날부터 60일 안에 소송해요.",
      questions: [
        { key: "decisionDate", ask: "수용 재결서(정본)를 받은 날은 언제인가요?", why: "이의신청 30일, 소송 90일이 이날부터 시작해요.", kind: "date", required: true },
        { key: "reDecisionDate", ask: "이의재결서를 받았다면 그날은 언제인가요?", why: "이의재결 뒤 소송은 60일 안이에요.", kind: "date" },
        { key: "gap", ask: "생각하는 금액과 보상금 차이는 얼마인가요?", why: "감정 비용과 소송 비용을 따져 볼 기준이에요.", kind: "number", unit: "won" },
      ],
      statutes: ["lca-83", "lca-85", "aa-10"],
      deadlines: [
        { id: "objection", label: "중앙토지수용위원회 이의신청", from: "decisionDate", days: 30, cite: "토지보상법 제83조" },
        { id: "suit", label: "행정소송(재결 뒤 바로)", from: "decisionDate", days: 90, cite: "토지보상법 제85조" },
        { id: "suit2", label: "행정소송(이의재결 뒤)", from: "reDecisionDate", days: 60, cite: "토지보상법 제85조" },
      ],
      tools: [],
      flags: (a: Answers) => {
        const f: Flag[] = [{ tone: "info", text: "이의신청이나 소송을 해도 수용 절차는 멈추지 않아요. 보상금은 이의를 남기고(이의유보) 받을 수 있어요.", cite: "토지보상법 제88조" }];
        const gap = num(a.gap);
        if (Number.isFinite(gap) && gap < 5_000_000) f.push({ tone: "warn", text: `차이가 ${won(gap)}이면 감정·소송 비용이 더 클 수 있어요. 이의신청(비용 적음)부터 검토하세요.` });
        return f;
      },
      handOff: () => "보상금 증액은 재감정 결과가 핵심이라 감정평가사·변호사와 상의하세요.",
      documents: ["재결서·이의재결서 정본", "보상 감정평가서", "토지·건물 등기부, 영업 자료"],
    },
    {
      id: "appr-official-price",
      domain: "appraisal",
      label: "공시지가·공시가격이 이상해요",
      plain: "개별공시지가는 결정·공시일부터 30일 안에 시·군·구청에, 표준지공시지가는 공시일부터 30일 안에 국토교통부에 이의신청할 수 있어요. 공시가격은 세금과 건강보험료의 기준이 돼요.",
      questions: [
        { key: "priceType", ask: "어떤 가격인가요?", why: "이의신청할 기관이 달라요.", kind: "choice", required: true, options: [{ value: "individual", label: "개별공시지가" }, { value: "standard", label: "표준지공시지가" }, { value: "house", label: "주택 공시가격" }] },
        { key: "publishDate", ask: "공시(결정)일은 언제인가요?", why: "이의신청 30일이 이날부터 시작해요.", kind: "date", required: true },
      ],
      statutes: ["rpa-11"],
      deadlines: [{ id: "objection", label: "공시가격 이의신청", from: "publishDate", days: 30, cite: "부동산 가격공시에 관한 법률 제7조·제11조" }],
      tools: [{ label: "상속 주택 감정가 vs 공시가격", href: "/ko/inherited-house-appraisal-vs-official-price-calculator/" }],
      flags: (a: Answers) => (a.priceType === "house" ? [{ tone: "info", text: "주택 공시가격도 공시일부터 30일 안에 부동산 공시가격 알리미에서 이의신청할 수 있어요.", cite: "부동산 가격공시에 관한 법률" }] : []),
      handOff: () => null,
      documents: ["공시가격 확인서", "주변 거래 사례·감정 자료"],
    },
  ],
  scope: [{ task: "토지·건물 가격 감정평가(보상·소송·담보)", who: { appraisal: "yes" }, cite: "감정평가법 제10조·제21조" }],
};

/* ---------- 부동산 중개 ---------- */

const realty: LawPack = {
  profession: {
    domain: "realty",
    name: "부동산 거래·중개 법령 길잡이",
    licensed: "공인중개사",
    act: "공인중개사법",
    scopeCite: { law: "공인중개사법", article: "제9조" },
    scope: ["등록한 중개사무소에서 부동산 매매·임대차 중개", "중개대상물 확인·설명과 거래계약서·확인설명서 작성", "부동산 거래신고 대행(거래 당사자 대신)"],
    exclusive: [
      { text: "중개업을 하려면 중개사무소 개설등록을 해야 해요.", cite: { law: "공인중개사법", article: "제9조" } },
      { text: "공인중개사가 아니면 공인중개사나 비슷한 명칭을, 개업공인중개사가 아니면 '공인중개사사무소'·'부동산중개' 같은 명칭을 쓸 수 없어요.", cite: { law: "공인중개사법", article: "제8조·제18조" } },
    ],
    guideDoes: ["중개보수 상한과 거래·임대차 신고 기한을 계산해요.", "중개사고 때 손해배상·보증 청구 순서를 정리해요."],
    guideDoesNot: ["매물을 소개하거나 중개하지 않아요.", "계약서를 대신 작성하지 않아요."],
    handOffWhen: ["중개사 설명과 달라 손해가 났을 때", "보증금을 못 돌려받을 때(법무사·변호사)"],
    freeHelp: [
      { name: "한국공인중개사협회 공제", how: "kar.or.kr", what: "중개사고 공제금 청구 안내" },
      { name: "시·군·구청 부동산 담당", how: "관할 지자체", what: "중개보수 초과 수수·무등록 중개 신고" },
      { name: "부동산거래관리시스템", how: "rtms.molit.go.kr", what: "매매·임대차 거래신고" },
    ],
  },
  statutes: [
    s("bra-25", "realty", "공인중개사법", "제25조", "중개대상물의 확인·설명", "중개사는 계약 전에 권리관계·상태·보수 등을 확인해 근거 자료와 함께 성실하고 정확하게 설명해야 해요.", ["확인설명서", "설명의무", "중개사 설명"]),
    s("bra-30", "realty", "공인중개사법", "제30조", "손해배상책임과 보증", "중개사의 고의·과실로 거래 당사자가 재산상 손해를 입으면 배상해야 해요. 그래서 업무 시작 전에 보증보험·공제에 가입하거나 공탁해요.", ["중개사고", "손해배상", "공제", "보증보험"]),
    s("bra-32", "realty", "공인중개사법", "제32조", "중개보수", "중개보수는 주택이면 시·도 조례, 그 밖의 부동산은 국토교통부령이 정한 한도 안에서 받아요. 중개사 잘못으로 계약이 무효·취소되면 보수를 안 받아요.", ["중개보수", "복비", "수수료", "상한요율"]),
    s("bra-33", "realty", "공인중개사법", "제33조", "중개사 금지행위", "법정 보수를 넘는 금품을 받거나, 의뢰인과 직접 거래하거나, 쌍방을 대리하면 안 돼요.", ["초과 수수료", "직접거래", "쌍방대리", "금지행위"]),
    s("bra-8", "realty", "공인중개사법", "제8조·제9조·제18조", "등록과 명칭 제한", "중개업은 개설등록을 한 사람만 할 수 있고, 자격이 없으면 공인중개사 명칭을, 개업하지 않았으면 중개사무소 명칭을 쓸 수 없어요.", ["무등록 중개", "유사명칭", "중개사무소"]),
    s("rta-3", "realty", "부동산 거래신고 등에 관한 법률", "제3조·제6조의2", "거래신고·임대차 신고", "매매계약은 계약일부터 30일 안에 신고해요. 일정 금액을 넘는 주택 임대차도 계약일부터 30일 안에 신고해요.", ["거래신고", "실거래가 신고", "임대차 신고", "전월세 신고", "30일"]),
    s("civ-766", "realty", "민법", "제766조", "손해배상청구권의 소멸시효", "불법행위 손해배상은 손해와 가해자를 안 날부터 3년, 불법행위가 있은 날부터 10년이 지나면 청구할 수 없어요.", ["손해배상 시효", "3년", "10년"]),
  ],
  topics: [
    {
      id: "realty-fee",
      domain: "realty",
      label: "중개보수(복비)와 신고 기한을 확인해요",
      plain: "중개보수는 거래 금액과 종류별 상한요율 안에서 정해요. 상한을 넘게 받았다면 돌려받을 수 있고, 매매·임대차 신고는 계약일부터 30일 안이에요.",
      questions: [
        { key: "dealType", ask: "어떤 거래인가요?", why: "매매·전세·월세마다 상한요율이 달라요.", kind: "choice", required: true, options: [{ value: "sale", label: "매매" }, { value: "jeonse", label: "전세" }, { value: "monthly", label: "월세" }] },
        { key: "contractDate", ask: "계약일은 언제인가요?", why: "거래·임대차 신고 30일이 이날부터 시작해요.", kind: "date", required: true },
        { key: "price", ask: "거래 금액(보증금)은 얼마인가요?", why: "상한요율 구간을 정해요.", kind: "number", unit: "won" },
        { key: "paidFee", ask: "중개사가 요구한(받은) 보수는 얼마인가요?", why: "상한을 넘었는지 비교해요.", kind: "number", unit: "won" },
      ],
      statutes: ["bra-32", "bra-33", "rta-3"],
      deadlines: [{ id: "report", label: "거래신고(매매) 또는 임대차 신고", from: "contractDate", days: 30, cite: "부동산 거래신고 등에 관한 법률 제3조·제6조의2" }],
      tools: [{ label: "중개보수 계산기", href: "/ko/brokerage-calculator/" }],
      flags: (a: Answers) => {
        const f: Flag[] = [{ tone: "info", text: "정확한 상한은 중개보수 계산기로 확인하세요. 상한요율 안에서도 협의할 수 있어요.", cite: "공인중개사법 제32조" }];
        if (num(a.paidFee) > 0) f.push({ tone: "info", text: "계산기 상한보다 많이 냈다면 초과분은 금지행위라 돌려받을 수 있고, 시·군·구청에 신고할 수 있어요.", cite: "공인중개사법 제33조" });
        return f;
      },
      handOff: () => null,
      documents: ["계약서", "중개대상물 확인·설명서", "보수 영수증"],
    },
    {
      id: "realty-accident",
      domain: "realty",
      label: "중개사 설명과 달라 손해를 봤어요",
      plain: "중개사가 확인·설명을 제대로 하지 않아 손해가 나면 배상 책임이 있고, 중개사가 가입한 공제·보증보험에 청구할 수 있어요. 손해를 안 날부터 3년이 지나기 전에 청구하세요.",
      questions: [
        { key: "knewDate", ask: "손해(설명과 다른 점)를 안 날은 언제인가요?", why: "손해배상 시효 3년이 이날부터 시작해요.", kind: "date", required: true },
        { key: "explained", ask: "확인·설명서를 받았나요?", why: "설명서 내용이 책임을 따지는 핵심 증거예요.", kind: "yesno", required: true },
        { key: "loss", ask: "손해액은 얼마인가요?", why: "공제 한도와 비교해요.", kind: "number", unit: "won" },
      ],
      statutes: ["bra-25", "bra-30", "civ-766"],
      deadlines: [{ id: "claim", label: "손해배상 청구(시효)", from: "knewDate", years: 3, cite: "민법 제766조" }],
      tools: [{ label: "전세보증 진단", href: "/ko/jeonse-guarantee-calculator/" }],
      flags: (a: Answers) => (a.explained === "no" || a.explained === false ? [{ tone: "warn", text: "확인·설명서를 받지 못했다면 중개사의 설명의무 위반을 따질 수 있어요. 문자·녹음 등 설명 내용을 모아 두세요.", cite: "공인중개사법 제25조" }] : []),
      handOff: () => "공제금 청구가 거절되거나 손해가 크면 변호사·법률구조공단(132)과 상의하세요.",
      documents: ["계약서·확인설명서", "등기부등본", "중개사와 나눈 문자·녹음"],
    },
  ],
  scope: [{ task: "부동산 매매·임대차 중개", who: { realty: "yes" }, cite: "공인중개사법 제9조" }],
};


/* ---------- 건축·인허가 (11-20) ---------- */
// 조문: 건축법 제11·14·19·22·23·79·80조, 건축사법 제19조. 건축사 명칭 조문은 번호를 확인하지 못해 쓰지 않아요.

const building: LawPack = {
  profession: {
    domain: "building",
    name: "건축·인허가 법령 길잡이",
    licensed: "건축사",
    act: "건축사법",
    scopeCite: { law: "건축사법", article: "제19조" },
    scope: ["건축물의 설계와 공사감리", "건축허가·신고·사용승인 등 건축 행정 절차의 대행", "건축물 조사·감정과 건축 상담"],
    exclusive: [{ text: "건축허가를 받거나 신고해야 하는 건축물(소규모 예외 제외)은 건축사가 아니면 설계할 수 없어요.", cite: { law: "건축법", article: "제23조" } }],
    guideDoes: ["허가·신고·용도변경 중 어느 절차인지 질문으로 가려요.", "시정명령·이행강제금 불복 기한과 착공 기한을 날짜로 계산해요.", "건축물대장·도면처럼 구청이나 건축사에게 가져갈 자료를 정리해요."],
    guideDoesNot: ["도면을 그리거나 허가 신청서를 대신 내지 않아요.", "특정 건물이 허가될지 확정하지 않아요(지구단위계획·조례에 따라 달라져요).", "특정 건축사를 소개하지 않아요."],
    handOffWhen: ["증축·대수선·용도변경 설계가 필요할 때", "위반건축물로 시정명령을 받았을 때", "사용승인 전에 공사 내용이 바뀌었을 때"],
    freeHelp: [
      { name: "세움터", how: "cloud.eais.go.kr", what: "건축물대장 열람·발급, 건축 인허가 전자 신청" },
      { name: "시·군·구청 건축과", how: "☎ 120(다산콜, 서울) 또는 해당 구청", what: "허가·신고 대상 여부, 위반건축물 상담" },
      { name: "온라인 행정심판", how: "simpan.go.kr", what: "시정명령·이행강제금 행정심판 청구" },
    ],
  },
  statutes: [
    s("bld-11", "building", "건축법", "제11조", "건축허가", "건축물을 짓거나 대수선하려면 시장·군수·구청장의 허가를 받아요. 허가를 받은 날부터 2년(공장은 3년) 안에 공사를 시작하지 않으면 허가가 취소돼요(1년 연장 가능).", ["건축허가", "착공", "2년", "허가 취소"]),
    s("bld-14", "building", "건축법", "제14조", "건축신고", "바닥면적 85㎡ 이내 증축·개축·재축, 소규모 대수선 같은 일은 허가 대신 신고로 해요. 신고하고 1년 안에 공사를 시작하지 않으면 신고 효력이 없어져요.", ["건축신고", "85㎡", "소규모 증축", "1년"]),
    s("bld-19", "building", "건축법", "제19조", "용도변경", "건물 쓰임을 바꿀 때 위 시설군으로 올리면 허가, 아래 시설군으로 내리면 신고, 같은 시설군 안에서는 건축물대장 기재내용 변경을 신청해요.", ["용도변경", "시설군", "근린생활시설", "건축물대장 변경"]),
    s("bld-22", "building", "건축법", "제22조", "사용승인", "허가·신고한 공사를 마치면 사용승인을 받아야 건물을 쓸 수 있어요.", ["사용승인", "준공", "입주"]),
    s("bld-23", "building", "건축법", "제23조", "건축물의 설계", "허가·신고 대상 건축물의 설계는 건축사가 해야 해요. 바닥면적 85㎡ 미만 증축처럼 작은 공사는 예외가 있어요.", ["설계", "건축사 설계", "도면"]),
    s("bld-79", "building", "건축법", "제79조", "위반 건축물 등에 대한 조치", "허가·신고 없이 짓거나 바꾼 건물에는 철거·사용금지 같은 시정명령을 내리고, 건축물대장에 위반건축물로 적어요.", ["위반건축물", "불법 증축", "시정명령", "불법건축물"]),
    s("bld-80", "building", "건축법", "제80조", "이행강제금", "시정명령을 지키지 않으면 이행강제금을 매기고, 고칠 때까지 1년에 2번 이내로 되풀이해 매길 수 있어요. 고치면 새로 매기지 않지만 이미 매긴 것은 내야 해요.", ["이행강제금", "1년 2회", "위반건축물 벌금"]),
    s("arch-19", "building", "건축사법", "제19조", "건축사의 업무", "건축사는 설계·공사감리와 건축물 조사·감정, 건축 행정 대행을 해요.", ["건축사 업무", "감리"]),
  ],
  topics: [
    {
      id: "bld-violation",
      domain: "building",
      label: "위반건축물·이행강제금 통지를 받았어요",
      plain: "허가·신고 없이 증축하거나 용도를 바꾸면 시정명령이 나오고, 지키지 않으면 이행강제금이 1년에 2번까지 되풀이돼요. 처분을 다투려면 통지를 받은 날부터 90일 안에 행정심판을 청구해요.",
      questions: [
        { key: "stage", ask: "지금 어떤 통지를 받았나요?", why: "의견제출·시정명령·이행강제금 단계마다 할 일이 달라요.", kind: "choice", required: true, options: [{ value: "notice", label: "처분 전 의견제출 안내" }, { value: "order", label: "시정명령" }, { value: "fine", label: "이행강제금 부과" }] },
        { key: "noticeDate", ask: "통지를 받은 날은 언제인가요?", why: "행정심판 90일이 이날부터 시작해요.", kind: "date", required: true },
        { key: "cause", ask: "무엇이 문제라고 하나요?", why: "고칠 방법(철거·추인 허가·용도 되돌림)이 달라요.", kind: "choice", required: true, options: [{ value: "extension", label: "무단 증축(베란다·옥탑 등)" }, { value: "use", label: "무단 용도변경" }, { value: "other", label: "기타" }] },
        { key: "boughtAsIs", ask: "이미 위반 상태인 건물을 사거나 빌렸나요?", why: "이행강제금은 지금 소유자에게 나와요. 전 주인과의 계약을 확인해야 해요.", kind: "yesno" },
      ],
      statutes: ["bld-79", "bld-80", "bld-14", "bld-19", "aaa-27"],
      deadlines: [{ id: "trial", label: "행정심판 청구", from: "noticeDate", days: 90, cite: "행정심판법 제27조", when: (a) => a.stage === "order" || a.stage === "fine" }],
      tools: [{ label: "건폐율·용적률 계산기(증축 여유 확인)", href: "/ko/building-coverage-floor-area-ratio-calculator/" }, { label: "과태료 감경·가산금 계산기", href: "/ko/fine-reduction-calculator/" }],
      flags: (a: Answers) => {
        const f: Flag[] = [];
        if (a.stage === "notice") f.push({ tone: "info", text: "처분 전 의견제출 기간에 고치겠다는 계획이나 사정을 내면 처분 내용에 반영될 수 있어요.", cite: "행정절차법 제21조·제22조" });
        if (a.stage === "fine") f.push({ tone: "warn", text: "고치지 않으면 이행강제금은 1년에 2번까지 계속 나와요. 원상복구하거나 허가·신고로 바로잡으면 새로 매기지 않아요.", cite: "건축법 제80조" });
        if (a.cause === "extension") f.push({ tone: "info", text: "바닥면적 85㎡ 이내 증축은 신고 대상일 수 있어요. 건폐율·용적률 여유가 있으면 추인(사후 신고·허가)으로 바로잡을 수 있는지 구청에 물어보세요.", cite: "건축법 제14조" });
        if (a.cause === "use") f.push({ tone: "info", text: "용도변경은 위 시설군이면 허가, 아래 시설군이면 신고, 같은 시설군이면 대장 변경이에요. 어느 경우인지부터 확인하세요.", cite: "건축법 제19조" });
        if (yes(a.boughtAsIs)) f.push({ tone: "warn", text: "위반 상태로 넘겨받으면 지금 소유자가 시정 의무와 이행강제금을 져요. 매매·임대 계약서의 위반건축물 특약과 확인·설명서를 확인하세요.", cite: "건축법 제79조·제80조" });
        return f;
      },
      handOff: (a) => (a.stage === "fine" || a.cause === "use" ? "설계 변경으로 바로잡거나 용도변경 허가가 필요하면 건축사와 상의하고, 처분 자체를 다투면 행정사·변호사와 상의하세요." : null),
      documents: ["시정명령·이행강제금 통지서", "건축물대장(세움터)", "현황 사진", "매매·임대차 계약서"],
    },
    {
      id: "bld-permit",
      domain: "building",
      label: "증축·용도변경, 허가가 필요한지 알고 싶어요",
      plain: "공사 규모와 바꾸려는 용도에 따라 허가·신고·대장 변경으로 나뉘어요. 허가 뒤 2년(신고는 1년) 안에 공사를 시작해야 하고, 다 지으면 사용승인을 받아요.",
      questions: [
        { key: "work", ask: "어떤 공사인가요?", why: "신축·증축·용도변경마다 절차가 달라요.", kind: "choice", required: true, options: [{ value: "new", label: "새로 짓기" }, { value: "extend", label: "증축" }, { value: "use", label: "용도변경(가게 열기 등)" }] },
        { key: "area", ask: "늘리는 바닥면적은 몇 ㎡인가요?", why: "85㎡ 이내 증축은 신고로 할 수 있어요.", kind: "number", unit: "sqm", askIf: (a) => a.work === "extend" },
        { key: "direction", ask: "바꾸려는 용도가 지금보다 위 시설군인가요?", why: "위로 가면 허가, 아래면 신고, 같으면 대장 변경이에요.", kind: "choice", options: [{ value: "up", label: "위 시설군" }, { value: "down", label: "아래 시설군" }, { value: "same", label: "같은 시설군" }, { value: "unknown", label: "잘 모르겠어요" }], askIf: (a) => a.work === "use" },
        { key: "approvedDate", ask: "허가·신고를 받은 날이 있나요?", why: "착공 기한(허가 2년, 신고 1년)을 계산해요.", kind: "date" },
      ],
      statutes: ["bld-11", "bld-14", "bld-19", "bld-22", "bld-23"],
      deadlines: [
        { id: "start-permit", label: "착공(허가 취소 전)", from: "approvedDate", years: 2, cite: "건축법 제11조", when: (a) => a.work === "new" || (a.work === "extend" && !(num(a.area) <= 85)) },
        { id: "start-report", label: "착공(신고 효력 상실 전)", from: "approvedDate", years: 1, cite: "건축법 제14조", when: (a) => a.work === "extend" && num(a.area) <= 85 },
      ],
      tools: [{ label: "건폐율·용적률 계산기", href: "/ko/building-coverage-floor-area-ratio-calculator/" }, { label: "영업신고·허가 준비 서류 점검표", href: "/ko/permit-document-checklist/" }],
      flags: (a: Answers) => {
        const f: Flag[] = [];
        const area = num(a.area);
        if (a.work === "extend" && Number.isFinite(area)) f.push(area <= 85 ? { tone: "good", text: `증축 ${area}㎡는 85㎡ 이내라 신고로 할 수 있는 범위예요(지역·구조에 따라 달라요).`, cite: "건축법 제14조" } : { tone: "info", text: `증축 ${area}㎡는 85㎡를 넘어 허가 대상이에요.`, cite: "건축법 제11조" });
        if (a.work === "use") f.push({ tone: "info", text: a.direction === "up" ? "위 시설군으로 바꾸면 용도변경 허가를 받아요." : a.direction === "down" ? "아래 시설군으로 바꾸면 신고해요." : a.direction === "same" ? "같은 시설군 안이면 건축물대장 기재내용 변경을 신청해요." : "건축물대장에서 지금 용도를 확인하고 바꿀 용도의 시설군을 구청에 물어보세요.", cite: "건축법 제19조" });
        f.push({ tone: "info", text: "공사를 마치면 사용승인을 받아야 써요. 영업신고 때 건축물 용도가 맞는지도 함께 봐요.", cite: "건축법 제22조" });
        return f;
      },
      handOff: (a) => (a.work === "new" || a.direction === "up" || num(a.area) > 85 ? "허가 대상 설계는 건축사가 해야 해요. 대장·도면을 들고 건축사와 상의하세요." : null),
      documents: ["건축물대장·토지이용계획확인원", "현황 도면·사진", "토지·건물 등기부"],
    },
  ],
  scope: [{ task: "건축물 설계·감리, 건축허가·사용승인 대행", who: { building: "yes", admin: "partial" }, cite: "건축법 제23조, 건축사법 제19조" }],
};

/* ---------- 보건·의료 이용 (11-20) ---------- */
// 조문: 의료법 제17·21·27조, 시행규칙 제15조, 약사법 제44조, 의료분쟁조정법 제27조, 국민건강보험법 제48조, 민법 제766조.

const health: LawPack = {
  profession: {
    domain: "health",
    name: "보건·의료 이용 길잡이",
    licensed: "의료인·약사",
    act: "의료법",
    scopeCite: { law: "의료법", article: "제2조" },
    scope: ["의사·치과의사·한의사의 진료와 진단서 발급", "간호·조산", "약사의 조제와 의약품 판매(약사법)"],
    exclusive: [
      { text: "의료인이 아니면 의료행위를 할 수 없어요.", cite: { law: "의료법", article: "제27조" } },
      { text: "약국 개설자가 아니면 의약품을 팔 수 없어요.", cite: { law: "약사법", article: "제44조" } },
    ],
    guideDoes: ["진료기록 사본·진단서를 받는 방법과 보존기간을 알려 줘요.", "의료분쟁 조정 신청과 손해배상 시효를 날짜로 계산해요.", "비급여 진료비가 맞는지 확인하는 절차를 정리해요."],
    guideDoesNot: ["진단·치료 방법을 판단하거나 약을 권하지 않아요.", "의료과실이 있는지 판정하지 않아요.", "특정 병원·변호사를 소개하지 않아요."],
    handOffWhen: ["몸이 아프거나 증상이 바뀔 때(먼저 진료를 받으세요)", "의료사고로 큰 손해가 났을 때", "병원이 기록 제공을 거부할 때"],
    freeHelp: [
      { name: "한국의료분쟁조정중재원", how: "☎ 1670-2545 · k-medi.or.kr", what: "의료사고 무료 상담, 감정·조정·중재" },
      { name: "건강보험심사평가원", how: "☎ 1644-2000 · hira.or.kr", what: "진료비 확인 요청, 비급여 진료비 비교" },
      { name: "응급의료 상담", how: "☎ 119", what: "응급 상황, 가까운 응급실 안내" },
    ],
  },
  statutes: [
    s("med-17", "health", "의료법", "제17조", "진단서 등", "직접 진찰한 의사·치과의사·한의사만 진단서·소견서를 발급하고, 정당한 이유 없이 거부할 수 없어요.", ["진단서", "소견서", "발급 거부"]),
    s("med-21", "health", "의료법", "제21조", "기록 열람 등", "환자 본인은 진료기록 열람과 사본 발급을 요청할 수 있고, 의료기관은 정당한 이유 없이 거부할 수 없어요. 가족·대리인은 동의서·위임장이 있어야 해요.", ["진료기록", "의무기록 사본", "열람", "차트"]),
    s("med-15r", "health", "의료법 시행규칙", "제15조", "진료기록부 등의 보존", "진료기록부·수술기록은 10년, 검사기록·방사선 사진·간호기록부는 5년, 진단서 부본은 3년, 처방전은 2년 보존해요.", ["보존기간", "10년", "처방전 2년"]),
    s("med-27", "health", "의료법", "제27조", "무면허 의료행위 등 금지", "의료인이 아니면 의료행위를 할 수 없고, 돈을 주고 환자를 소개·유인하는 것도 금지예요.", ["무면허", "불법 시술", "환자 유인", "알선"]),
    s("pha-44", "health", "약사법", "제44조", "의약품 판매", "약국 개설자 등이 아니면 의약품을 팔거나 팔려고 가지고 있을 수 없어요.", ["의약품 판매", "약 판매", "약국"]),
    s("mdr-27", "health", "의료사고 피해구제 및 의료분쟁 조정 등에 관한 법률", "제27조", "조정의 신청", "의료사고 피해자는 한국의료분쟁조정중재원에 조정을 신청할 수 있어요. 손해와 가해자를 안 날부터 3년, 의료행위가 끝난 날부터 10년 안에 해요.", ["의료분쟁", "의료사고", "조정 신청", "중재원"]),
    s("nhi-48", "health", "국민건강보험법", "제48조", "요양급여 대상 여부의 확인", "낸 비급여 진료비가 건강보험 대상인지 건강보험심사평가원에 확인을 요청할 수 있고, 잘못 받은 돈은 돌려받아요.", ["진료비 확인", "비급여", "과다 청구", "환불"]),
    s("civ-766h", "health", "민법", "제766조", "손해배상청구권의 소멸시효", "의료사고 손해배상도 손해와 가해자를 안 날부터 3년, 사고가 있은 날부터 10년이 지나면 청구할 수 없어요.", ["의료소송", "손해배상 시효", "3년"]),
  ],
  topics: [
    {
      id: "health-records",
      domain: "health",
      label: "진료기록·진단서를 받고 싶어요",
      plain: "환자 본인은 진료기록 사본과 진단서를 요청할 수 있고 병원은 정당한 이유 없이 거부하지 못해요. 진료기록부는 10년, 처방전은 2년 보존해요.",
      questions: [
        { key: "who", ask: "누가 요청하나요?", why: "본인이 아니면 동의서·위임장 등 서류가 필요해요.", kind: "choice", required: true, options: [{ value: "self", label: "환자 본인" }, { value: "family", label: "가족" }, { value: "proxy", label: "대리인" }] },
        { key: "what", ask: "무엇이 필요한가요?", why: "기록마다 보존기간과 발급 방식이 달라요.", kind: "choice", required: true, options: [{ value: "chart", label: "진료기록 사본" }, { value: "cert", label: "진단서·소견서" }, { value: "rx", label: "처방전" }, { value: "image", label: "영상(CT·MRI 등)" }] },
        { key: "visitDate", ask: "진료받은 날은 언제인가요?", why: "보존기간이 지났는지 확인해요.", kind: "date" },
        { key: "refused", ask: "병원이 발급을 거부했나요?", why: "정당한 이유 없는 거부는 의료법 위반이에요.", kind: "yesno" },
      ],
      statutes: ["med-21", "med-17", "med-15r"],
      deadlines: [
        { id: "keep-chart", label: "진료기록부 보존 끝", from: "visitDate", years: 10, cite: "의료법 시행규칙 제15조", when: (a) => a.what === "chart" || a.what === "cert" },
        { id: "keep-rx", label: "처방전 보존 끝", from: "visitDate", years: 2, cite: "의료법 시행규칙 제15조", when: (a) => a.what === "rx" },
        { id: "keep-image", label: "방사선 사진 등 보존 끝", from: "visitDate", years: 5, cite: "의료법 시행규칙 제15조", when: (a) => a.what === "image" },
      ],
      tools: [{ label: "의료비 세액공제 계산기", href: "/ko/medical-expense-tax-credit-calculator/" }],
      flags: (a: Answers) => {
        const f: Flag[] = [];
        if (a.who === "family") f.push({ tone: "info", text: "가족은 환자 동의서와 가족관계증명서, 신분증을 가져가요. 환자가 사망·의식불명 등이면 동의서 없이 받을 수 있는 경우가 있어요.", cite: "의료법 제21조" });
        if (a.who === "proxy") f.push({ tone: "info", text: "대리인은 환자 동의서·위임장과 환자 신분증 사본이 필요해요.", cite: "의료법 제21조" });
        if (yes(a.refused)) f.push({ tone: "warn", text: "환자 본인의 요청을 정당한 이유 없이 거부하면 의료법 위반이에요. 관할 보건소에 민원을 낼 수 있어요.", cite: "의료법 제21조" });
        return f;
      },
      handOff: () => null,
      documents: ["신분증", "가족관계증명서·동의서·위임장(대리 시)", "진료 날짜·진료과 메모"],
    },
    {
      id: "health-dispute",
      domain: "health",
      label: "의료사고가 의심되거나 진료비가 이상해요",
      plain: "의료사고는 한국의료분쟁조정중재원에 무료 상담·조정을 신청할 수 있고, 손해를 안 날부터 3년이 시효예요. 비급여 진료비가 이상하면 심평원에 진료비 확인을 요청해요.",
      questions: [
        { key: "issue", ask: "어떤 문제인가요?", why: "의료사고와 진료비 문제는 창구가 달라요.", kind: "choice", required: true, options: [{ value: "injury", label: "치료 뒤 나빠졌어요(의료사고 의심)" }, { value: "bill", label: "진료비가 너무 많이 나왔어요" }] },
        { key: "knewDate", ask: "손해(악화)를 알게 된 날은 언제인가요?", why: "조정 신청과 손해배상 시효 3년이 이날부터 시작해요.", kind: "date", required: true, askIf: (a) => a.issue === "injury" },
        { key: "treatEnd", ask: "그 진료가 끝난 날은 언제인가요?", why: "진료가 끝난 날부터 10년이 지나면 조정을 신청할 수 없어요.", kind: "date", askIf: (a) => a.issue === "injury" },
        { key: "records", ask: "진료기록 사본을 받아 두었나요?", why: "조정·소송 모두 진료기록이 핵심 증거예요.", kind: "yesno", askIf: (a) => a.issue === "injury" },
        { key: "amount", ask: "의심되는 진료비는 얼마인가요?", why: "확인 요청 결과 돌려받을 금액을 메모해요.", kind: "number", unit: "won", askIf: (a) => a.issue === "bill" },
      ],
      statutes: ["mdr-27", "civ-766h", "med-21", "nhi-48"],
      deadlines: [
        { id: "mediate", label: "의료분쟁 조정 신청·손해배상 청구(안 날부터)", from: "knewDate", years: 3, cite: "의료분쟁조정법 제27조, 민법 제766조", when: (a) => a.issue === "injury" },
        { id: "mediate-long", label: "의료분쟁 조정 신청(진료 끝난 날부터)", from: "treatEnd", years: 10, cite: "의료분쟁조정법 제27조", when: (a) => a.issue === "injury" },
      ],
      tools: [{ label: "건강보험료 계산기", href: "/ko/health-insurance-calculator/" }],
      flags: (a: Answers) => {
        const f: Flag[] = [];
        if (a.issue === "injury" && !yes(a.records)) f.push({ tone: "warn", text: "진료기록 사본부터 받아 두세요. 환자 본인은 바로 요청할 수 있어요.", cite: "의료법 제21조" });
        if (a.issue === "injury") f.push({ tone: "info", text: "조정은 병원이 참여에 동의해야 시작되지만, 사망·중상해 등은 자동으로 시작돼요. 조정 중에도 소송 시효는 따로 챙기세요.", cite: "의료분쟁조정법 제27조" });
        if (a.issue === "bill") f.push({ tone: "info", text: "심평원 진료비 확인 요청은 무료이고, 건강보험 대상인데 비급여로 받은 돈은 돌려받아요.", cite: "국민건강보험법 제48조" });
        return f;
      },
      handOff: (a) => (a.issue === "injury" ? "중상해·사망 등 손해가 크면 의료소송 경험이 있는 변호사나 대한법률구조공단(132)과 상의하세요." : null),
      documents: ["진료기록 사본·영상", "진료비 영수증·세부 내역서", "증상 경과 메모·사진"],
    },
  ],
  scope: [{ task: "진료·진단서 발급, 의약품 조제·판매", who: { health: "yes" }, cite: "의료법 제27조, 약사법 제44조" }],
};

/* ---------- 가사·이혼 (11-20) ---------- */
// 조문: 민법 제836조의2·제839조의2·제840조·제841조·제842조·제837조, 가족관계등록법 제75조, 가사소송법 제64·68조, 변호사법 제109조.

const family: LawPack = {
  profession: {
    domain: "family",
    name: "가사·이혼 법령 길잡이",
    licensed: "변호사(가정법원 제출 서류 작성은 법무사)",
    act: "변호사법",
    scopeCite: { law: "변호사법", article: "제3조" },
    scope: ["이혼·양육비·재산분할 소송과 조정의 대리", "가사 법률상담", "법무사는 가정법원에 내는 서류 작성(법무사법 제2조)"],
    exclusive: [{ text: "변호사가 아닌 사람이 대가를 받고 이혼 상담·소송 서류 작성·대리를 하면 처벌돼요.", cite: { law: "변호사법", article: "제109조" } }],
    guideDoes: ["협의이혼 숙려기간, 이혼신고 3개월, 재산분할 2년 같은 기한을 날짜로 계산해요.", "양육비를 안 줄 때 쓰는 이행명령·감치 순서를 설명해요.", "가정법원·양육비이행관리원에 가져갈 서류를 정리해요."],
    guideDoesNot: ["이혼 여부나 소송 승패를 판단하지 않아요.", "협의서·소장을 대신 쓰지 않아요.", "특정 변호사를 소개하지 않아요."],
    handOffWhen: ["재판상 이혼이나 재산분할 다툼이 있을 때", "폭력이 있어 보호가 급할 때(112·1366)", "상대가 재산을 숨기거나 처분할 때"],
    freeHelp: [
      { name: "대한법률구조공단", how: "☎ 132", what: "가사 무료 법률상담, 소득 요건에 맞으면 소송 지원" },
      { name: "양육비이행관리원", how: "☎ 1644-6621", what: "양육비 상담·협의·추심 지원, 한시적 긴급 지원" },
      { name: "여성긴급전화", how: "☎ 1366", what: "가정폭력 긴급 상담·보호(24시간)" },
    ],
  },
  statutes: [
    s("fam-836-2", "family", "민법", "제836조의2", "이혼의 절차(숙려기간)", "협의이혼은 가정법원 안내를 받고 양육할 미성년 자녀가 있으면 3개월, 없으면 1개월이 지나야 의사확인을 받아요. 폭력 등 급한 사정이 있으면 줄이거나 면제할 수 있어요. 자녀가 있으면 양육·친권 협의서를 내요.", ["협의이혼", "숙려기간", "3개월", "1개월", "이혼 절차"]),
    s("fam-75", "family", "가족관계의 등록 등에 관한 법률", "제75조", "협의이혼의 신고", "가정법원 확인을 받은 날부터 3개월 안에 이혼신고를 해야 하고, 지나면 확인의 효력이 없어져요.", ["이혼신고", "3개월", "확인서"]),
    s("fam-839-2", "family", "민법", "제839조의2", "재산분할청구권", "이혼한 날부터 2년이 지나면 재산분할을 청구할 수 없어요.", ["재산분할", "2년", "이혼 재산"]),
    s("fam-840", "family", "민법", "제840조", "재판상 이혼원인", "부정행위, 악의의 유기, 심히 부당한 대우, 3년 이상 생사불명, 혼인을 계속하기 어려운 중대한 사유가 있으면 재판으로 이혼할 수 있어요.", ["재판상 이혼", "이혼 사유", "외도", "이혼소송"]),
    s("fam-841", "family", "민법", "제841조·제842조", "이혼청구권의 소멸", "부정행위는 안 날부터 6개월, 있은 날부터 2년 안에 이혼을 청구해요. 중대한 사유는 안 날부터 6개월, 있은 날부터 2년이 지나면 청구할 수 없어요(사유가 계속되면 예외).", ["이혼 청구 기간", "6개월", "부정행위"]),
    s("fam-837", "family", "민법", "제837조·제837조의2", "자녀의 양육책임과 면접교섭", "이혼할 때 양육자·양육비·면접교섭을 정하고, 정하지 못하면 가정법원이 정해요. 양육하지 않는 부모는 자녀를 만날 권리가 있어요.", ["양육비", "양육권", "면접교섭"]),
    s("fls-64", "family", "가사소송법", "제64조·제68조", "이행명령과 감치", "양육비를 안 주면 가정법원에 이행명령을 신청하고, 그래도 정당한 이유 없이 3기 이상 안 주면 30일 이내 감치를 신청할 수 있어요.", ["이행명령", "감치", "양육비 미지급"]),
    s("civ-766f", "family", "민법", "제766조", "위자료(손해배상) 시효", "외도 상대방 등에 대한 위자료는 손해와 가해자를 안 날부터 3년, 그 일이 있은 날부터 10년 안에 청구해요.", ["위자료", "상간자", "3년"]),
  ],
  topics: [
    {
      id: "fam-divorce",
      domain: "family",
      label: "협의이혼 절차와 기한을 알고 싶어요",
      plain: "가정법원에 함께 신청하고 안내를 받은 뒤, 자녀가 있으면 3개월(없으면 1개월) 숙려기간이 지나 의사확인을 받아요. 확인받은 날부터 3개월 안에 이혼신고를 하고, 재산분할은 이혼한 날부터 2년 안에 청구해요.",
      questions: [
        { key: "kids", ask: "양육할 미성년 자녀가 있나요?", why: "숙려기간이 3개월과 1개월로 달라요.", kind: "yesno", required: true },
        { key: "applyDate", ask: "가정법원에 이혼의사확인을 신청(안내)한 날은 언제인가요?", why: "숙려기간이 이날부터 시작해요.", kind: "date" },
        { key: "confirmDate", ask: "의사확인을 받은 날이 있나요?", why: "이혼신고 3개월 기한이 이날부터예요.", kind: "date" },
        { key: "divorceDate", ask: "이혼이 확정(신고)된 날이 있나요?", why: "재산분할 청구 2년이 이날부터예요.", kind: "date" },
        { key: "violence", ask: "폭력 등 급박한 사정이 있나요?", why: "숙려기간을 줄이거나 면제받을 수 있어요.", kind: "yesno" },
      ],
      statutes: ["fam-836-2", "fam-75", "fam-839-2", "fam-837"],
      deadlines: [
        { id: "cooling", label: "숙려기간 끝(의사확인 가능)", from: "applyDate", months: 3, cite: "민법 제836조의2", when: (a) => yes(a.kids) },
        { id: "cooling-1", label: "숙려기간 끝(의사확인 가능)", from: "applyDate", months: 1, cite: "민법 제836조의2", when: (a) => a.kids === "no" || a.kids === false },
        { id: "report", label: "이혼신고", from: "confirmDate", months: 3, cite: "가족관계등록법 제75조" },
        { id: "split", label: "재산분할 청구", from: "divorceDate", years: 2, cite: "민법 제839조의2" },
      ],
      tools: [],
      flags: (a: Answers) => {
        const f: Flag[] = [];
        if (yes(a.kids)) f.push({ tone: "info", text: "자녀가 있으면 양육자·양육비·면접교섭을 정한 협의서(또는 법원 심판)를 의사확인 때 내야 해요. 양육비는 법원 양육비 산정기준표를 참고해요.", cite: "민법 제836조의2·제837조" });
        if (yes(a.violence)) f.push({ tone: "warn", text: "폭력이 있으면 숙려기간 단축·면제를 신청할 수 있어요. 지금 위험하면 112나 1366에 먼저 연락하세요.", cite: "민법 제836조의2" });
        if (a.confirmDate) f.push({ tone: "warn", text: "확인받고 3개월 안에 신고하지 않으면 확인이 효력을 잃어 처음부터 다시 해야 해요.", cite: "가족관계등록법 제75조" });
        return f;
      },
      handOff: () => "재산분할·위자료 액수를 다투거나 상대가 협의를 거부하면 변호사나 대한법률구조공단(132)과 상의하세요.",
      documents: ["협의이혼의사확인신청서", "가족관계증명서·혼인관계증명서", "양육 및 친권자 결정 협의서(자녀가 있을 때)", "재산 목록(등기부·통장·보험·연금)"],
    },
    {
      id: "fam-support",
      domain: "family",
      label: "양육비를 안 줘요",
      plain: "양육비가 정해졌는데 안 주면 가정법원에 이행명령을 신청하고, 그래도 3기 이상 안 주면 감치를 신청할 수 있어요. 양육비이행관리원(1644-6621)이 상담·추심을 도와줘요.",
      questions: [
        { key: "decided", ask: "양육비가 판결·조정·협의서로 정해져 있나요?", why: "정해져 있어야 이행명령·강제집행을 할 수 있어요.", kind: "yesno", required: true },
        { key: "missed", ask: "몇 달 밀렸나요?", why: "3기 이상 밀리면 감치를 신청할 수 있어요.", kind: "number", unit: "months", required: true },
        { key: "monthly", ask: "한 달 양육비는 얼마인가요?", why: "밀린 금액을 계산해요.", kind: "number", unit: "won" },
        { key: "order", ask: "이행명령을 이미 받았나요?", why: "감치는 이행명령을 어긴 뒤에 신청해요.", kind: "yesno" },
      ],
      statutes: ["fls-64", "fam-837"],
      deadlines: [],
      tools: [],
      flags: (a: Answers) => {
        const f: Flag[] = [];
        const missed = num(a.missed);
        const monthly = num(a.monthly);
        if (!yes(a.decided)) f.push({ tone: "warn", text: "양육비가 아직 정해지지 않았다면 가정법원에 양육비 심판(또는 조정)부터 청구해요. 과거 양육비도 함께 청구할 수 있어요.", cite: "민법 제837조" });
        if (Number.isFinite(missed) && Number.isFinite(monthly)) f.push({ tone: "info", text: `밀린 양육비는 대략 ${won(missed * monthly)}이에요.` });
        if (yes(a.decided) && !yes(a.order)) f.push({ tone: "info", text: "먼저 가정법원에 이행명령을 신청하세요. 양육비이행관리원이 신청을 도와줘요.", cite: "가사소송법 제64조" });
        if (yes(a.order) && missed >= 3) f.push({ tone: "warn", text: "이행명령을 받고도 3기 이상 안 줬으면 30일 이내 감치를 신청할 수 있어요. 운전면허 정지·출국금지·명단 공개 같은 제재도 양육비이행관리원에 문의하세요.", cite: "가사소송법 제68조" });
        return f;
      },
      handOff: (a) => (yes(a.decided) ? null : "양육비 심판·조정 청구는 변호사나 대한법률구조공단(132)과 상의하세요. 법무사는 서류 작성을 도울 수 있어요."),
      documents: ["판결문·조정조서·협의서", "입금 내역(통장)", "가족관계증명서"],
    },
  ],
  scope: [
    { task: "이혼·양육비·재산분할 소송 대리와 상담", who: { family: "yes", lawyer: "yes" }, cite: "변호사법 제3조·제109조" },
    { task: "가정법원 제출 서류 작성", who: { court: "yes", lawyer: "yes" }, cite: "법무사법 제2조" },
  ],
};

/* ---------- 복지급여 (11-20) ---------- */
// 조문: 국민기초생활 보장법 제21·26·38조, 긴급복지지원법 제7·9조, 사회보장급여법 제5조, 사회복지사업법 제11조, 행정사법 제2·3조.

const welfare: LawPack = {
  profession: {
    domain: "welfare",
    name: "복지급여 길잡이",
    licensed: "사회복지사(신청 서류 대행은 행정사)",
    act: "사회복지사업법",
    scopeCite: { law: "사회복지사업법", article: "제11조" },
    scope: ["사회복지 상담과 사례관리(사회복지사)", "읍·면·동 사회복지전담공무원의 급여 신청 접수와 직권 신청", "행정기관에 내는 신청서 작성·제출 대행(행정사)"],
    exclusive: [{ text: "다른 법률이 허용하는 경우 말고는 행정사가 아닌 사람이 남의 행정 서류 작성·제출을 업으로 대행할 수 없어요.", cite: { law: "행정사법", article: "제3조 제1항" } }],
    guideDoes: ["기초생활·긴급복지 신청 순서와 결정 30일, 이의신청 90일을 날짜로 계산해요.", "가족이 대신 신청할 수 있는지, 무엇을 가져갈지 정리해요.", "다른 지원(복지 찾기 도구)으로 이어 줘요."],
    guideDoesNot: ["수급 자격을 확정하지 않아요(소득인정액 조사는 지자체가 해요).", "신청서를 대신 내지 않아요.", "특정 대행업체를 소개하지 않아요."],
    handOffWhen: ["급여가 거절·중지돼 이의신청할 때", "재산·부양의무자 판단이 복잡할 때", "당장 생계가 위급할 때(129)"],
    freeHelp: [
      { name: "보건복지상담센터", how: "☎ 129", what: "복지 제도 상담, 긴급지원 요청(24시간)" },
      { name: "복지로", how: "bokjiro.go.kr", what: "온라인 복지급여 신청·모의계산" },
      { name: "읍·면·동 행정복지센터", how: "주소지 센터 방문", what: "기초생활·긴급복지 신청 접수, 사례관리" },
    ],
  },
  statutes: [
    s("nbl-21", "welfare", "국민기초생활 보장법", "제21조", "급여의 신청", "본인·친족·관계인이 주소지 시장·군수·구청장(읍·면·동)에 신청해요. 사회복지 전담공무원이 직권으로 신청할 수도 있어요.", ["기초생활수급", "수급 신청", "생계급여", "의료급여", "주거급여"]),
    s("nbl-26", "welfare", "국민기초생활 보장법", "제26조", "급여의 결정", "신청한 날부터 30일 안에 급여 여부를 정해 알려 줘요. 조사가 늦어지는 등 특별한 사유가 있으면 60일까지 걸릴 수 있어요.", ["결정 기간", "30일", "60일", "수급 결과"]),
    s("nbl-38", "welfare", "국민기초생활 보장법", "제38조", "시·도지사에 대한 이의신청", "급여 결정·변경·중지에 이의가 있으면 통지를 받은 날부터 90일 안에 시장·군수·구청장을 거쳐 시·도지사에게 이의신청해요.", ["수급 탈락", "이의신청", "90일", "급여 중지"]),
    s("ews-7", "welfare", "긴급복지지원법", "제7조", "지원요청 및 신고", "갑자기 생계가 어려워진 사람과 친족·이웃은 시장·군수·구청장이나 129에 긴급지원을 요청할 수 있어요.", ["긴급복지", "긴급지원", "129", "위기가구"]),
    s("ews-9", "welfare", "긴급복지지원법", "제9조", "긴급지원의 종류", "생계·의료·주거·교육·연료비 등을 먼저 지원하고 나중에 조사해요.", ["긴급 생계비", "긴급 의료비", "선지원"]),
    s("ssa-5", "welfare", "사회보장급여의 이용·제공 및 수급권자 발굴에 관한 법률", "제5조", "사회보장급여의 신청", "사회보장급여는 본인·친족·후견인 등이 신청하고, 담당 공무원은 지원이 필요한 사람을 직권으로 신청할 수 있어요.", ["복지 신청", "직권 신청", "복지로"]),
    s("swa-11", "welfare", "사회복지사업법", "제11조", "사회복지사 자격증의 발급", "보건복지부장관이 사회복지사 자격증을 발급해요. 사회복지사는 상담·사례관리를 맡아요.", ["사회복지사", "사례관리"]),
  ],
  topics: [
    {
      id: "welfare-basic",
      domain: "welfare",
      label: "기초생활수급을 신청하거나 탈락했어요",
      plain: "주소지 행정복지센터에 신청하면 30일(길면 60일) 안에 결과가 나와요. 탈락·중지에 이의가 있으면 통지를 받은 날부터 90일 안에 이의신청해요.",
      questions: [
        { key: "stage", ask: "지금 어떤 단계인가요?", why: "신청 전·결과 대기·탈락마다 할 일이 달라요.", kind: "choice", required: true, options: [{ value: "before", label: "신청하려고 해요" }, { value: "waiting", label: "신청하고 기다려요" }, { value: "denied", label: "탈락·중지 통지를 받았어요" }] },
        { key: "applyDate", ask: "신청한 날은 언제인가요?", why: "결정 기한 30일을 계산해요.", kind: "date", required: true, askIf: (a) => a.stage === "waiting" },
        { key: "noticeDate", ask: "통지를 받은 날은 언제인가요?", why: "이의신청 90일이 이날부터예요.", kind: "date", required: true, askIf: (a) => a.stage === "denied" },
        { key: "byFamily", ask: "본인 대신 가족이나 이웃이 신청하나요?", why: "친족·관계인도 신청할 수 있어요.", kind: "yesno", askIf: (a) => a.stage === "before" },
      ],
      statutes: ["nbl-21", "nbl-26", "nbl-38", "ssa-5"],
      deadlines: [
        { id: "decide", label: "급여 결정(통상)", from: "applyDate", days: 30, cite: "국민기초생활 보장법 제26조", when: (a) => a.stage === "waiting" },
        { id: "objection", label: "이의신청", from: "noticeDate", days: 90, cite: "국민기초생활 보장법 제38조", when: (a) => a.stage === "denied" },
      ],
      tools: [{ label: "복지 혜택 찾기", href: "/ko/benefit-finder/" }, { label: "복지·권리 도구 모음", href: "/ko/benefit-rights-toolkit/" }],
      flags: (a: Answers) => {
        const f: Flag[] = [];
        if (yes(a.byFamily)) f.push({ tone: "info", text: "친족·관계인도 신청할 수 있고, 행정복지센터 담당 공무원이 직권으로 신청해 줄 수도 있어요.", cite: "국민기초생활 보장법 제21조" });
        if (a.stage === "waiting") f.push({ tone: "info", text: "30일이 지나도 연락이 없으면 행정복지센터에 조사 진행 상황을 물어보세요. 특별한 사유가 있으면 60일까지 걸릴 수 있어요.", cite: "국민기초생활 보장법 제26조" });
        if (a.stage === "denied") f.push({ tone: "warn", text: "이의신청은 결정 통지서에 적힌 사유(소득인정액·부양의무자·재산)를 반박할 자료를 붙여 내요. 생계가 급하면 긴급복지(129)를 함께 요청하세요.", cite: "국민기초생활 보장법 제38조, 긴급복지지원법 제7조" });
        return f;
      },
      handOff: (a) => (a.stage === "denied" ? "재산·부양의무자 판단을 다투기 어렵다면 대한법률구조공단(132)이나 행정사와 상의하세요." : null),
      documents: ["신분증", "통장 사본·임대차계약서", "소득·재산 자료(급여명세서 등)", "결정 통지서(이의신청 때)"],
    },
    {
      id: "welfare-emergency",
      domain: "welfare",
      label: "갑자기 생계가 막막해요(긴급복지)",
      plain: "실직·질병·화재처럼 갑자기 위기가 오면 129나 행정복지센터에 긴급지원을 요청해요. 생계·의료·주거비를 먼저 지원하고 나중에 조사해요.",
      questions: [
        { key: "cause", ask: "무슨 일이 있었나요?", why: "위기 사유에 해당해야 긴급지원을 받아요.", kind: "choice", required: true, options: [{ value: "job", label: "주 소득자 실직·폐업" }, { value: "ill", label: "중한 질병·부상" }, { value: "home", label: "화재·퇴거로 집을 잃음" }, { value: "violence", label: "가정폭력·방임" }, { value: "other", label: "기타" }] },
        { key: "urgentNow", ask: "오늘 먹을 것·잘 곳이 없나요?", why: "급하면 129에 바로 전화해요(24시간).", kind: "yesno", required: true },
        { key: "eventDate", ask: "그 일이 생긴 날은 언제인가요?", why: "위기 상황을 설명할 때 써요.", kind: "date" },
      ],
      statutes: ["ews-7", "ews-9", "ssa-5"],
      deadlines: [],
      tools: [{ label: "복지 혜택 찾기", href: "/ko/benefit-finder/" }, { label: "실업급여 계산기", href: "/ko/unemployment-benefits-calculator/" }],
      flags: (a: Answers) => {
        const f: Flag[] = [];
        if (yes(a.urgentNow)) f.push({ tone: "warn", text: "지금 바로 129(보건복지상담센터)에 전화하세요. 먼저 지원하고 나중에 조사해요.", cite: "긴급복지지원법 제7조·제9조" });
        if (a.cause === "violence") f.push({ tone: "warn", text: "위험하면 112, 가정폭력 상담은 1366(24시간)이에요." });
        if (a.cause === "job") f.push({ tone: "info", text: "고용보험에 가입했다면 실업급여도 함께 신청하세요.", cite: "고용보험법 제40조" });
        return f;
      },
      handOff: () => null,
      documents: ["신분증", "위기 사유를 보여 주는 자료(해고 통지·진단서·화재 증명 등)", "통장 사본"],
    },
  ],
  scope: [
    { task: "복지 상담·사례관리", who: { welfare: "yes" }, cite: "사회복지사업법 제11조" },
    { task: "복지급여 신청서 작성·제출 대행", who: { admin: "yes", lawyer: "yes" }, cite: "행정사법 제2조·제3조" },
  ],
};

/* ---------- 소비자·온라인 구매 (11-20) ---------- */
// 조문: 전자상거래법 제17·18조, 방문판매법 제8·31조, 할부거래법 제8·16조, 소비자기본법 제55조, 변호사법 제109조.

const consumer: LawPack = {
  profession: {
    domain: "consumer",
    name: "소비자·온라인 구매 법령 길잡이",
    licensed: "변호사(분쟁 대리) · 한국소비자원(피해구제)",
    act: "소비자기본법",
    scopeCite: { law: "소비자기본법", article: "제55조" },
    scope: ["한국소비자원의 피해구제(상담·합의 권고)와 소비자분쟁조정위원회의 조정", "소송·분쟁 대리는 변호사", "판매자 신고·제재는 공정거래위원회·지자체"],
    exclusive: [{ text: "변호사가 아닌 사람이 대가를 받고 환불 분쟁을 대리하거나 소송 서류를 쓰면 처벌돼요.", cite: { law: "변호사법", article: "제109조" } }],
    guideDoes: ["청약철회 7일·3개월, 방문·전화판매 14일, 할부 7일 기한을 날짜로 계산해요.", "환불이 안 되는 경우와 반품 비용을 누가 내는지 설명해요.", "1372 상담과 피해구제 신청에 가져갈 자료를 정리해요."],
    guideDoesNot: ["판매자와 대신 협상하거나 내용증명을 쓰지 않아요.", "환불 여부를 확정하지 않아요.", "특정 변호사를 소개하지 않아요."],
    handOffWhen: ["판매자가 연락을 끊었거나 사기가 의심될 때(경찰 182·사이버범죄 신고)", "피해 금액이 크고 조정이 결렬됐을 때", "같은 피해자가 많을 때(집단분쟁조정)"],
    freeHelp: [
      { name: "1372 소비자상담센터", how: "☎ 1372 · ccn.go.kr", what: "환불·해지 상담, 판매자에게 처리 요청" },
      { name: "한국소비자원", how: "kca.go.kr", what: "피해구제 신청, 소비자분쟁조정" },
      { name: "전자거래분쟁조정위원회", how: "ecmc.or.kr", what: "온라인 거래 분쟁 무료 조정" },
    ],
  },
  statutes: [
    s("ecom-17", "consumer", "전자상거래 등에서의 소비자보호에 관한 법률", "제17조", "청약철회 등", "온라인·통신판매로 산 물건은 계약서를 받은 날(물건이 늦게 오면 받은 날)부터 7일 안에 청약을 철회할 수 있어요. 광고·계약 내용과 다르면 받은 날부터 3개월, 그 사실을 안 날부터 30일 안에 할 수 있어요. 소비자 잘못으로 훼손됐거나, 써서 가치가 크게 줄었거나, 복제 가능한 물건의 포장을 뜯었으면 안 될 수 있어요.", ["청약철회", "환불", "반품", "7일", "단순변심", "온라인 쇼핑", "택배"]),
    s("ecom-18", "consumer", "전자상거래 등에서의 소비자보호에 관한 법률", "제18조", "청약철회 등의 효과", "판매자는 물건을 돌려받은 날부터 3영업일 안에 돈을 돌려줘야 하고, 늦으면 지연이자를 내요. 단순변심 반품 비용은 소비자가, 광고와 달라서 반품하면 판매자가 내요.", ["환불 기한", "3영업일", "반품 배송비", "지연이자"]),
    s("door-8", "consumer", "방문판매 등에 관한 법률", "제8조", "방문·전화권유판매 청약철회", "방문판매·전화권유판매는 계약서를 받은 날부터 14일 안에 청약을 철회할 수 있어요.", ["방문판매", "전화권유", "14일", "텔레마케팅"]),
    s("door-31", "consumer", "방문판매 등에 관한 법률", "제31조·제32조", "계속거래의 해지", "헬스장·학습지처럼 1개월 넘게 이어지는 계속거래는 소비자가 언제든 해지할 수 있고, 판매자는 지나친 위약금을 받을 수 없어요.", ["헬스장 환불", "학습지 해지", "중도 해지", "위약금", "계속거래"]),
    s("inst-8", "consumer", "할부거래에 관한 법률", "제8조", "할부계약 청약철회", "할부로 산 물건은 계약서를 받은 날(물건이 늦게 오면 받은 날)부터 7일 안에 청약을 철회할 수 있어요.", ["할부 철회", "7일", "할부계약"]),
    s("inst-16", "consumer", "할부거래에 관한 법률", "제16조", "소비자의 항변권", "할부 물건이 안 오거나 하자를 안 고쳐 주면 카드사에 남은 할부금 지급을 거절할 수 있어요. 할부가격 20만 원 이상(카드는 3개월 이상 할부)일 때예요.", ["항변권", "할부 중단", "카드사", "20만 원"]),
    s("cba-55", "consumer", "소비자기본법", "제55조", "피해구제의 신청", "소비자는 한국소비자원에 피해구제를 신청할 수 있어요. 합의가 안 되면 소비자분쟁조정위원회 조정으로 넘어가요.", ["피해구제", "한국소비자원", "분쟁조정", "1372"]),
  ],
  topics: [
    {
      id: "cons-online",
      domain: "consumer",
      label: "온라인으로 산 물건을 환불받고 싶어요",
      plain: "받은 날부터 7일 안에는 이유 없이도 청약철회할 수 있어요. 광고와 다르면 받은 날부터 3개월(안 날부터 30일)까지 돼요. 판매자는 물건을 돌려받고 3영업일 안에 환불해야 해요.",
      questions: [
        { key: "deliveredDate", ask: "물건을 받은 날은 언제인가요?", why: "청약철회 7일·3개월이 이날부터 시작해요.", kind: "date", required: true },
        { key: "reason", ask: "왜 환불하려고 하나요?", why: "단순변심과 광고·불량은 기한과 반품비 부담이 달라요.", kind: "choice", required: true, options: [{ value: "change", label: "마음이 바뀌었어요" }, { value: "differs", label: "광고·설명과 달라요" }, { value: "defect", label: "불량·파손이에요" }] },
        { key: "knewDate", ask: "광고와 다르다는 걸 안 날은 언제인가요?", why: "안 날부터 30일 기한이 있어요.", kind: "date", askIf: (a) => a.reason === "differs" || a.reason === "defect" },
        { key: "used", ask: "포장을 뜯었거나 사용했나요?", why: "써서 가치가 크게 줄었거나 복제 가능한 물건의 포장을 뜯으면 철회가 안 될 수 있어요.", kind: "choice", options: [{ value: "no", label: "안 뜯었어요" }, { value: "opened", label: "확인하려고 뜯기만 했어요" }, { value: "used", label: "사용했어요" }] },
        { key: "custom", ask: "주문 제작 물건인가요?", why: "개별 주문 제작품은 미리 알렸다면 철회가 제한될 수 있어요.", kind: "yesno" },
      ],
      statutes: ["ecom-17", "ecom-18", "cba-55"],
      deadlines: [
        { id: "withdraw", label: "청약철회(단순변심)", from: "deliveredDate", days: 7, cite: "전자상거래법 제17조 제1항" },
        { id: "differs", label: "청약철회(광고·계약과 다름, 받은 날부터)", from: "deliveredDate", months: 3, cite: "전자상거래법 제17조 제3항", when: (a) => a.reason === "differs" || a.reason === "defect" },
        { id: "differs-knew", label: "청약철회(광고·계약과 다름, 안 날부터)", from: "knewDate", days: 30, cite: "전자상거래법 제17조 제3항", when: (a) => a.reason === "differs" || a.reason === "defect" },
      ],
      tools: [],
      flags: (a: Answers) => {
        const f: Flag[] = [];
        if (a.reason === "change") f.push({ tone: "info", text: "단순변심 반품 배송비는 소비자가 내요. 위약금이나 손해배상은 받을 수 없어요.", cite: "전자상거래법 제18조" });
        if (a.reason === "differs" || a.reason === "defect") f.push({ tone: "good", text: "광고와 다르거나 불량이면 반품 비용은 판매자가 내요. 사진·광고 화면을 저장해 두세요.", cite: "전자상거래법 제18조" });
        if (a.used === "opened") f.push({ tone: "info", text: "내용을 확인하려고 포장만 뜯은 것은 철회를 막는 사유가 아니에요.", cite: "전자상거래법 제17조 제2항" });
        if (a.used === "used") f.push({ tone: "warn", text: "사용해서 가치가 크게 줄었으면 단순변심 철회가 거절될 수 있어요. 불량이면 사용 여부와 관계없이 다툴 수 있어요.", cite: "전자상거래법 제17조 제2항" });
        if (yes(a.custom)) f.push({ tone: "warn", text: "주문 제작품은 판매자가 미리 알리고 동의를 받았다면 철회가 제한될 수 있어요. 불량·광고와 다름은 별개예요.", cite: "전자상거래법 제17조 제2항" });
        f.push({ tone: "info", text: "판매자가 거부하면 1372에 상담하고, 결제한 카드사에 결제 취소·이의 신청도 함께 하세요." });
        return f;
      },
      handOff: () => null,
      documents: ["주문 내역·결제 영수증", "상품 페이지 화면(광고)", "받은 물건 사진", "판매자와 주고받은 메시지"],
    },
    {
      id: "cons-contract",
      domain: "consumer",
      label: "헬스장·학습지·방문판매·할부 계약을 그만두고 싶어요",
      plain: "방문·전화권유판매는 14일, 할부는 7일 안에 철회할 수 있어요. 헬스장·학습지처럼 1개월 넘게 이어지는 계약은 언제든 해지할 수 있고 지나친 위약금은 안 돼요.",
      questions: [
        { key: "type", ask: "어떤 계약인가요?", why: "계약 방식마다 철회·해지 규칙이 달라요.", kind: "choice", required: true, options: [{ value: "visit", label: "방문·전화권유로 샀어요" }, { value: "installment", label: "할부로 샀어요" }, { value: "continuing", label: "헬스장·학습지·PT 같은 기간 계약" }] },
        { key: "contractDate", ask: "계약서를 받은 날(물건을 받은 날)은 언제인가요?", why: "철회 기한이 이날부터예요.", kind: "date", required: true, askIf: (a) => a.type !== "continuing" },
        { key: "price", ask: "할부로 낸 금액(할부가격)은 얼마인가요?", why: "20만 원 이상이면 카드사에 할부금 지급을 거절할 수 있어요.", kind: "number", unit: "won", askIf: (a) => a.type === "installment" },
        { key: "months", ask: "몇 개월 할부인가요?", why: "카드 할부는 3개월 이상이어야 항변권이 있어요.", kind: "number", unit: "months", askIf: (a) => a.type === "installment" },
        { key: "problem", ask: "물건이 안 왔거나 하자가 있나요?", why: "그러면 항변권을 쓸 수 있어요.", kind: "yesno", askIf: (a) => a.type === "installment" },
      ],
      statutes: ["door-8", "door-31", "inst-8", "inst-16", "cba-55"],
      deadlines: [
        { id: "visit", label: "방문·전화권유판매 청약철회", from: "contractDate", days: 14, cite: "방문판매법 제8조", when: (a) => a.type === "visit" },
        { id: "installment", label: "할부계약 청약철회", from: "contractDate", days: 7, cite: "할부거래법 제8조", when: (a) => a.type === "installment" },
      ],
      tools: [],
      flags: (a: Answers) => {
        const f: Flag[] = [];
        if (a.type === "continuing") f.push({ tone: "good", text: "기간 계약은 언제든 해지할 수 있어요. 남은 기간 이용료에서 공정위 기준의 위약금(보통 총액의 10% 안팎)만 빼고 돌려받는지 확인하세요.", cite: "방문판매법 제31조·제32조" });
        if (a.type === "installment") {
          const p = num(a.price);
          const m = num(a.months);
          if (yes(a.problem) && p >= 200_000 && (!Number.isFinite(m) || m >= 3)) f.push({ tone: "good", text: "할부가격 20만 원 이상이고 물건이 안 왔거나 하자가 있으면, 카드사에 서면으로 항변권을 행사해 남은 할부금을 멈출 수 있어요.", cite: "할부거래법 제16조" });
          else if (yes(a.problem)) f.push({ tone: "info", text: "항변권은 할부가격 20만 원 이상, 카드 3개월 이상 할부일 때 써요. 아니면 1372 상담부터 하세요.", cite: "할부거래법 제16조" });
        }
        f.push({ tone: "info", text: "철회·해지는 문자·이메일 등 기록이 남는 방법으로 보내세요." });
        return f;
      },
      handOff: () => null,
      documents: ["계약서", "결제 내역(카드 할부 명세)", "철회·해지 요청을 보낸 기록"],
    },
  ],
  scope: [{ task: "소비자 피해구제·분쟁조정 신청", who: { consumer: "yes", lawyer: "yes" }, cite: "소비자기본법 제55조" }],
};

const privacy: LawPack = {
  profession: {
    domain: "privacy",
    name: "개인정보 법령 길잡이",
    licensed: "국가자격 없음 · 변호사(분쟁·소송 대리) · 개인정보보호위원회(조사·처분)",
    act: "개인정보 보호법",
    scopeCite: { law: "개인정보 보호법", article: "제7조의8·제40조" },
    scope: ["개인정보보호위원회의 조사·시정명령·과징금, 개인정보 분쟁조정위원회의 조정", "한국인터넷진흥원(KISA) 개인정보침해신고센터의 신고·상담(118)", "손해배상 소송·분쟁 대리는 변호사"],
    exclusive: [{ text: "변호사가 아닌 사람이 대가를 받고 손해배상 분쟁을 대리하거나 소송 서류를 쓰면 처벌돼요.", cite: { law: "변호사법", article: "제109조" } }],
    guideDoes: ["유출을 알게 된 시각부터 72시간 통지·신고 마감을 계산하고, 신고 대상인지(1천 명·민감정보·해킹) 가려요.", "통지문에 꼭 들어갈 다섯 가지와 처리방침 필수 항목을 점검표로 보여 줘요.", "피해를 입은 사람이 할 일과 무료 상담처(118, 분쟁조정)를 정리해요."],
    guideDoesNot: ["유출 신고서나 처리방침을 대신 쓰거나 제출하지 않아요.", "과징금·손해배상액을 확정하지 않아요.", "특정 보안업체나 변호사를 소개하지 않아요."],
    handOffWhen: ["해킹으로 시스템이 계속 침해되고 있을 때(KISA 118, 경찰청 사이버수사)", "보호위원회 조사나 과징금 처분 통지를 받았을 때", "피해자가 많아 집단분쟁조정·소송이 예상될 때"],
    freeHelp: [
      { name: "개인정보침해신고센터(KISA)", how: "☎ 118 · privacy.kisa.or.kr", what: "침해 신고·상담, 유출 신고 안내" },
      { name: "개인정보 포털", how: "privacy.go.kr", what: "사업자 유출 신고, 처리방침 작성 지원 자료" },
      { name: "개인정보 분쟁조정위원회", how: "kopico.go.kr", what: "손해배상 무료 조정(집단분쟁조정 포함)" },
    ],
  },
  statutes: [
    s("pipa-34", "privacy", "개인정보 보호법", "제34조", "개인정보 유출등의 통지·신고", "유출(분실·도난 포함)을 알게 되면 72시간 안에 정보주체에게 유출 항목, 시점과 경위, 피해를 줄이는 방법, 대응 조치와 구제 절차, 신고 접수 부서·연락처를 알려야 해요. 1천 명 이상이거나 민감정보·고유식별정보이거나 해킹 같은 외부 불법 접근이면 72시간 안에 보호위원회나 한국인터넷진흥원에 신고해요(시행령 제39조·제40조). 연락처를 모르면 홈페이지에 30일 이상 게시해요.", ["개인정보 유출", "72시간", "유출 통지", "유출 신고", "해킹", "고객정보 유출", "분실"]),
    s("pipa-29", "privacy", "개인정보 보호법", "제29조", "안전조치의무", "개인정보가 분실·도난·유출·위조·변조·훼손되지 않게 내부 관리계획, 접근 통제, 접속기록 보관, 암호화 같은 안전성 확보 조치를 해야 해요.", ["안전조치", "암호화", "접근통제", "접속기록"]),
    s("pipa-30", "privacy", "개인정보 보호법", "제30조", "개인정보 처리방침의 수립 및 공개", "처리 목적, 보유 기간, 제3자 제공, 파기, 처리 위탁, 정보주체 권리와 행사 방법, 보호책임자 연락처, 쿠키 같은 자동 수집 장치와 거부 방법 등을 담은 처리방침을 정해 홈페이지 등에 공개해야 해요. 처리 항목, 안전성 확보 조치, 권익침해 구제 방법도 시행령 제31조에 따라 적어요.", ["개인정보 처리방침", "처리방침", "필수 항목", "쿠키", "보유 기간"]),
    s("pipa-31", "privacy", "개인정보 보호법", "제31조", "개인정보 보호책임자의 지정", "개인정보 처리를 책임질 보호책임자를 정해야 해요. 소상공인 등은 사업주나 대표자가 맡을 수 있어요(시행령 제32조).", ["보호책임자", "CPO", "개인정보 책임자"]),
    s("pipa-15", "privacy", "개인정보 보호법", "제15조", "개인정보의 수집·이용", "동의를 받았거나, 법률에 특별한 규정이 있거나, 계약 체결·이행에 필요하거나, 급박한 생명·신체 보호, 정당한 이익 등 법이 정한 경우에만 수집·이용할 수 있어요.", ["개인정보 수집", "동의", "수집 근거"]),
    s("pipa-17", "privacy", "개인정보 보호법", "제17조", "개인정보의 제공", "다른 회사에 개인정보를 주려면 받는 자, 목적, 항목, 보유 기간, 거부할 권리를 알리고 동의를 받는 등 법이 정한 근거가 있어야 해요.", ["제3자 제공", "개인정보 제공", "정보 공유"]),
    s("pipa-26", "privacy", "개인정보 보호법", "제26조", "업무위탁에 따른 개인정보의 처리 제한", "택배·결제·호스팅처럼 업무를 맡기면 문서로 계약하고, 맡긴 업무와 수탁자를 처리방침 등에 공개해야 해요. 수탁자를 관리·감독할 책임은 맡긴 회사에 있어요.", ["처리위탁", "수탁자", "위탁 공개", "택배 위탁"]),
    s("pipa-21", "privacy", "개인정보 보호법", "제21조", "개인정보의 파기", "보유 기간이 끝나거나 목적을 이루면 지체 없이 파기해요. 다른 법령으로 보존해야 하면 따로 분리해 보관해요.", ["파기", "개인정보 삭제", "분리 보관"]),
    s("pipa-35", "privacy", "개인정보 보호법", "제35조", "개인정보의 열람", "정보주체는 자기 개인정보의 열람을 요구할 수 있고, 처리자는 10일 안에 열람하게 해야 해요(시행령 제41조). 정정·삭제(제36조), 처리정지(제37조)도 요구할 수 있어요.", ["열람 청구", "정정", "삭제 요구", "처리정지", "10일"]),
    s("pipa-39-2", "privacy", "개인정보 보호법", "제39조의2", "법정손해배상의 청구", "고의·과실로 개인정보가 유출되면, 손해액을 증명하지 않아도 300만 원 이하의 범위에서 상당한 금액을 손해배상으로 청구할 수 있어요.", ["손해배상", "300만 원", "법정손해배상", "유출 피해 보상"]),
    s("pipa-64-2", "privacy", "개인정보 보호법", "제64조의2", "과징금의 부과", "유출 등 법 위반이 있으면 보호위원회가 전체 매출액의 3% 이하 과징금을 매길 수 있어요(위반과 관련 없는 매출은 빼요).", ["과징금", "매출액 3%", "개인정보 과징금"]),
    s("pipa-40", "privacy", "개인정보 보호법", "제40조·제49조", "개인정보 분쟁조정", "개인정보 분쟁조정위원회에 무료로 조정을 신청할 수 있어요. 피해자가 50명 이상이면 집단분쟁조정도 있어요.", ["분쟁조정", "집단분쟁조정", "개인정보 분쟁"]),
  ],
  topics: [
    {
      id: "privacy-breach",
      domain: "privacy",
      label: "고객 개인정보가 유출됐어요(사업자)",
      plain: "유출을 알게 된 때부터 72시간 안에 정보주체에게 알리고, 1천 명 이상·민감정보·해킹이면 같은 72시간 안에 보호위원회나 KISA에 신고해요. 먼저 더 새지 않게 막고 기록을 남겨요.",
      questions: [
        { key: "knownDate", ask: "유출을 알게 된 날은 언제인가요?", why: "통지·신고 72시간이 이때부터 시작해요(시각까지 계산하려면 점검 도구를 쓰세요).", kind: "date", required: true },
        { key: "count", ask: "몇 명의 정보가 관련됐나요(추정)?", why: "1천 명 이상이면 신고해야 해요.", kind: "number", unit: "people", required: true },
        { key: "sensitive", ask: "주민등록번호·여권번호나 건강 같은 민감한 정보가 들어 있나요?", why: "고유식별정보·민감정보면 인원과 관계없이 신고해요.", kind: "yesno" },
        { key: "hacking", ask: "해킹 같은 외부 공격 때문인가요?", why: "외부의 불법 접근이면 인원과 관계없이 신고해요.", kind: "yesno" },
        { key: "contact", ask: "영향받은 사람들의 연락처를 알고 있나요?", why: "모르면 홈페이지에 30일 이상 게시해요.", kind: "yesno" },
      ],
      statutes: ["pipa-34", "pipa-29", "pipa-64-2", "pipa-39-2"],
      deadlines: [
        { id: "notify", label: "정보주체에게 유출 통지(72시간, 휴일에도 미뤄지지 않아요)", from: "knownDate", hours: 72, cite: "개인정보 보호법 제34조①, 시행령 제39조" },
        { id: "report", label: "보호위원회·KISA 유출 신고(72시간)", from: "knownDate", hours: 72, cite: "개인정보 보호법 제34조③, 시행령 제40조", when: (a) => num(a.count) >= 1000 || yes(a.sensitive) || yes(a.hacking) },
      ],
      tools: [{ label: "유출 72시간·처리방침 점검", href: "/ko/privacy-breach-policy-check/" }],
      flags: (a: Answers) => {
        const f: Flag[] = [];
        const n = num(a.count);
        if (n >= 1000 || yes(a.sensitive) || yes(a.hacking)) f.push({ tone: "warn", text: "신고 대상이에요. 개인정보 포털(privacy.go.kr)에서 72시간 안에 신고하고, 모르는 내용은 확인되는 대로 추가로 알려요.", cite: "개인정보 보호법 제34조③" });
        else if (Number.isFinite(n)) f.push({ tone: "info", text: "인원·정보 종류로는 신고 의무 기준 아래예요. 그래도 정보주체 통지는 꼭 해야 해요.", cite: "개인정보 보호법 제34조①" });
        f.push({ tone: "info", text: "통지문에는 ①유출 항목 ②시점과 경위 ③피해를 줄이는 방법 ④회사의 대응과 구제 절차 ⑤신고 접수 부서·연락처를 넣어요.", cite: "개인정보 보호법 제34조①" });
        if (a.contact === "no") f.push({ tone: "info", text: "연락처를 모르는 사람에게는 홈페이지에 30일 이상 게시해 알려요.", cite: "시행령 제39조" });
        f.push({ tone: "warn", text: "유출 원인이 안전조치 소홀이면 과징금(전체 매출액의 3% 이하)과 손해배상 책임이 생길 수 있어요. 접속기록·로그를 지우지 말고 보존해요.", cite: "개인정보 보호법 제29조·제64조의2" });
        return f;
      },
      handOff: (a: Answers) => (yes(a.hacking) ? "공격이 계속되면 KISA 118(사이버 침해 대응)과 경찰청 사이버수사에 바로 알리고, 보안 전문가의 침해 분석을 받으세요." : null),
      documents: ["유출 경위 기록(언제·어떻게 알았는지)", "영향받은 사람 수와 항목 목록", "접속기록·로그", "통지문과 발송 기록"],
    },
    {
      id: "privacy-victim",
      domain: "privacy",
      label: "내 개인정보가 유출됐다는 연락을 받았어요",
      plain: "비밀번호를 바꾸고 명의도용 방지를 신청한 뒤, 피해가 생기면 118 상담과 분쟁조정(무료)을 써요. 유출만으로도 300만 원 이하 법정손해배상을 청구할 수 있어요.",
      questions: [
        { key: "noticeDate", ask: "유출 통지를 받은 날은 언제인가요?", why: "손해배상은 손해와 가해자를 안 날부터 3년 안에 청구해요.", kind: "date", required: true },
        { key: "what", ask: "어떤 정보가 새어 나갔나요?", why: "정보 종류마다 먼저 할 일이 달라요.", kind: "choice", options: [{ value: "account", label: "아이디·비밀번호" }, { value: "id", label: "주민등록번호·신분증" }, { value: "card", label: "카드·계좌" }, { value: "contact", label: "이름·연락처·주소" }] },
        { key: "damage", ask: "이미 돈이 빠져나가거나 명의도용 같은 피해가 생겼나요?", why: "실제 피해가 있으면 신고와 손해배상 청구가 달라져요.", kind: "yesno" },
      ],
      statutes: ["pipa-34", "pipa-39-2", "pipa-40", "pipa-35"],
      deadlines: [{ id: "claim", label: "손해배상 청구(안 날부터 3년)", from: "noticeDate", years: 3, cite: "민법 제766조" }],
      tools: [],
      flags: (a: Answers) => {
        const f: Flag[] = [];
        if (a.what === "account") f.push({ tone: "warn", text: "같은 비밀번호를 쓰는 모든 사이트의 비밀번호를 바꾸고 2단계 인증을 켜세요." });
        if (a.what === "id") f.push({ tone: "warn", text: "명의도용 방지 서비스(엠세이퍼 msafer.or.kr)로 휴대폰 새 가입을 막고, 주민등록번호 변경이 필요한지 주민센터에 문의하세요." });
        if (a.what === "card") f.push({ tone: "warn", text: "카드사·은행에 바로 알려 카드를 재발급하고, 해외 결제 차단을 켜세요." });
        if (a.what === "contact") f.push({ tone: "info", text: "스미싱·보이스피싱에 주의하세요. 유출을 핑계로 링크나 앱 설치를 요구하면 의심해요." });
        if (yes(a.damage)) f.push({ tone: "warn", text: "돈이 빠져나갔으면 은행에 지급정지를 요청하고 경찰(112)·KISA(118)에 신고하세요." });
        f.push({ tone: "good", text: "유출 사실만으로도 손해액을 증명하지 않고 300만 원 이하의 법정손해배상을 청구할 수 있어요. 개인정보 분쟁조정위원회 조정은 무료예요.", cite: "개인정보 보호법 제39조의2·제40조" });
        f.push({ tone: "info", text: "회사에 내 정보가 무엇이 있는지 열람을 요구할 수 있고, 회사는 10일 안에 보여 줘야 해요.", cite: "개인정보 보호법 제35조" });
        return f;
      },
      handOff: (a: Answers) => (yes(a.damage) ? "실제 금전 피해가 크거나 피해자가 많으면 집단분쟁조정이나 변호사 상담을 고려하세요." : null),
      documents: ["회사가 보낸 유출 통지 문자·메일", "피해 내역(입출금·결제 기록)", "신고 접수 번호"],
    },
    {
      id: "privacy-policy",
      domain: "privacy",
      label: "가게·쇼핑몰 개인정보 처리방침을 점검하고 싶어요",
      plain: "처리방침에는 목적, 항목, 보유 기간, 파기, 정보주체 권리, 보호책임자 연락처, 안전성 확보 조치, 구제 방법이 꼭 있어야 해요. 다른 회사에 주거나(제3자 제공) 맡기거나(위탁) 쿠키를 쓰면 그 내용도 넣어요.",
      questions: [
        { key: "website", ask: "홈페이지·앱으로 고객 정보를 받나요?", why: "쿠키 같은 자동 수집 장치와 거부 방법을 적어야 해요.", kind: "yesno", required: true },
        { key: "outsource", ask: "택배·결제·호스팅·상담을 다른 회사에 맡기나요?", why: "맡긴 업무와 수탁자를 공개해야 해요.", kind: "yesno" },
        { key: "thirdParty", ask: "고객 정보를 다른 회사에 넘기나요(제휴 이벤트 등)?", why: "받는 자·목적·항목·기간을 적고 동의를 받아야 해요.", kind: "yesno" },
        { key: "overseas", ask: "해외 서버나 해외 회사로 정보가 옮겨지나요?", why: "국외 이전 사항을 공개해야 해요.", kind: "yesno" },
        { key: "rrn", ask: "주민등록번호를 받나요?", why: "법령 근거가 있을 때만 받을 수 있어요.", kind: "yesno" },
      ],
      statutes: ["pipa-30", "pipa-31", "pipa-26", "pipa-17", "pipa-21", "pipa-29"],
      deadlines: [],
      tools: [{ label: "유출 72시간·처리방침 점검", href: "/ko/privacy-breach-policy-check/" }],
      flags: (a: Answers) => {
        const f: Flag[] = [];
        const need = ["처리 목적", "처리 항목", "보유 기간", "파기 절차·방법", "정보주체 권리와 행사 방법", "보호책임자(이름 또는 부서, 연락처)", "안전성 확보 조치", "권익침해 구제 방법", "변경·시행일"];
        if (yes(a.website)) need.push("쿠키 등 자동 수집 장치와 거부 방법");
        if (yes(a.outsource)) need.push("처리 위탁(수탁자, 맡긴 업무)");
        if (yes(a.thirdParty)) need.push("제3자 제공(받는 자, 목적, 항목, 기간)");
        if (yes(a.overseas)) need.push("국외 이전(나라, 받는 자, 항목, 시기·방법)");
        f.push({ tone: "info", text: `꼭 들어갈 항목 ${need.length}가지: ${need.join(", ")}.`, cite: "개인정보 보호법 제30조①, 시행령 제31조①" });
        if (yes(a.rrn)) f.push({ tone: "warn", text: "주민등록번호는 법령에 구체적 근거가 있을 때만 처리할 수 있어요. 본인 확인만 필요하면 다른 방법(휴대폰 인증 등)을 써요.", cite: "개인정보 보호법 제24조의2" });
        f.push({ tone: "good", text: "지금 쓰는 처리방침을 붙여 넣으면 빠진 항목을 점검 도구가 찾아 줘요." });
        return f;
      },
      handOff: () => null,
      documents: ["현재 처리방침", "수집하는 항목 목록", "위탁·제공 계약서"],
    },
  ],
  scope: [{ task: "개인정보 침해 신고·분쟁조정 신청", who: { privacy: "yes", lawyer: "yes" }, cite: "개인정보 보호법 제40조·제62조" }],
};

const traffic: LawPack = {
  profession: {
    domain: "traffic",
    name: "교통사고 법령 길잡이",
    licensed: "변호사(형사·민사 대리) · 손해사정사(손해액 산정)",
    act: "교통사고처리 특례법·자동차손해배상 보장법",
    scopeCite: { law: "교통사고처리 특례법", article: "제3조·제4조" },
    scope: ["형사 절차(수사·재판)와 합의·소송 대리는 변호사", "보험금 손해액 산정은 손해사정사(대리 아님)", "과실비율 다툼은 손해보험협회 과실비율분쟁심의위원회(보험사 사이)"],
    exclusive: [{ text: "변호사가 아닌 사람이 대가를 받고 합의를 대신하거나 소송 서류를 쓰면 처벌돼요. 이른바 '합의 브로커'를 조심하세요.", cite: { law: "변호사법", article: "제109조" } }],
    guideDoes: ["사고 직후 할 일 순서(구호·신고·보험 접수)와 손해배상 청구 3년 기한을 날짜로 보여 줘요.", "12대 중과실·사망·도주·중상해처럼 종합보험이 있어도 형사처벌을 피하지 못하는 경우를 가려요.", "상대 보험사 직접 청구·가불금, 뺑소니·무보험이면 정부보장사업을 안내해요."],
    guideDoesNot: ["과실비율이나 합의금을 정하지 않아요.", "합의를 대신하거나 형사 절차를 대리하지 않아요.", "특정 변호사·손해사정사를 소개하지 않아요."],
    handOffWhen: ["사람이 크게 다치거나 숨졌을 때(형사 절차, 형사합의)", "12대 중과실에 해당하거나 도주로 조사받을 때", "보험사 제시액과 실제 손해 차이가 클 때"],
    freeHelp: [
      { name: "대한법률구조공단", how: "☎ 132 · klac.or.kr", what: "교통사고 법률상담, 소송 지원(소득 기준)" },
      { name: "과실비율 분쟁심의위원회(손해보험협회)", how: "knia.or.kr", what: "보험사 사이 과실비율 다툼 심의" },
      { name: "정부보장사업(자동차손해배상)", how: "각 손해보험사 창구", what: "뺑소니·무보험 차 사고 피해 보상" },
    ],
  },
  statutes: [
    s("rta-54", "traffic", "도로교통법", "제54조", "사고발생 시의 조치", "사고가 나면 바로 멈추고 다친 사람을 구호하고 연락처를 주고, 경찰에 사고를 신고해야 해요. 운행 중인 차만 부서졌고 위험 방지 조치를 했으면 신고하지 않아도 돼요.", ["교통사고 신고", "사고 후 조치", "구호", "물피도주", "뺑소니"]),
    s("tsa-3", "traffic", "교통사고처리 특례법", "제3조", "처벌의 특례(12대 중과실)", "업무상 과실로 사람을 다치게 해도 피해자와 합의하면 공소를 제기하지 않아요. 다만 신호위반, 중앙선 침범, 제한속도 20km/h 초과, 앞지르기·끼어들기 위반, 철길건널목 위반, 횡단보도 보행자 보호 위반, 무면허, 음주·약물, 보도 침범, 승객 추락 방지 위반, 어린이보호구역 안전 위반, 화물 고정 위반(12대 중과실)과 도주·사망은 예외예요.", ["12대 중과실", "형사처벌", "합의", "신호위반", "중앙선", "횡단보도", "음주운전", "어린이보호구역"]),
    s("tsa-4", "traffic", "교통사고처리 특례법", "제4조", "보험 등에 가입된 경우의 특례", "종합보험(공제)에 가입했으면 합의한 것으로 봐 공소를 제기하지 않아요. 12대 중과실, 도주, 피해자가 생명이 위험하거나 불구·난치병이 된 중상해는 예외예요.", ["종합보험", "공소권 없음", "중상해", "보험 특례"]),
    s("capa-3", "traffic", "자동차손해배상 보장법", "제3조", "자동차손해배상책임", "자기를 위해 자동차를 운행하는 사람은 그 운행으로 다른 사람이 죽거나 다치면 손해를 배상해야 해요(운행자 책임).", ["운행자 책임", "대인 배상", "손해배상"]),
    s("capa-10", "traffic", "자동차손해배상 보장법", "제10조", "보험회사등에 대한 직접청구", "피해자는 가해 차의 보험회사에 보험금을 직접 청구할 수 있어요.", ["직접 청구", "상대 보험사", "대인 접수"]),
    s("capa-11", "traffic", "자동차손해배상 보장법", "제11조", "피해자에 대한 가불금", "치료비 등 당장 필요한 돈은 보험회사에 가불금(책임보험금의 일부)을 먼저 청구할 수 있고, 보험회사는 10일 안에 줘야 해요.", ["가불금", "치료비 먼저", "10일"]),
    s("capa-30", "traffic", "자동차손해배상 보장법", "제30조·제41조", "자동차손해배상 보장사업(정부보장사업)", "뺑소니로 가해자를 모르거나 무보험 차에 다치면 정부보장사업으로 책임보험 한도 안에서 보상받아요. 청구권은 3년이 지나면 사라져요.", ["정부보장사업", "뺑소니 보상", "무보험차", "3년"]),
  ],
  topics: [
    {
      id: "traffic-victim",
      domain: "traffic",
      label: "교통사고를 당했어요(피해자)",
      plain: "다쳤으면 상대 보험사에 직접 대인 접수하고, 치료비가 급하면 가불금을 청구해요. 뺑소니·무보험이면 정부보장사업으로 보상받아요. 손해배상은 손해와 가해자를 안 날부터 3년 안에 청구해요.",
      questions: [
        { key: "accidentDate", ask: "사고가 난 날은 언제인가요?", why: "손해배상·보상 청구 3년이 이때부터예요.", kind: "date", required: true },
        { key: "injured", ask: "다쳤나요?", why: "대인 배상(치료비·위자료·휴업손해) 여부가 갈려요.", kind: "yesno", required: true },
        { key: "other", ask: "상대 차의 보험은 어떤가요?", why: "보험이 없거나 도망갔으면 정부보장사업으로 가요.", kind: "choice", options: [{ value: "insured", label: "보험이 있어요" }, { value: "uninsured", label: "보험이 없어요" }, { value: "hitrun", label: "도망가서 몰라요" }] },
        { key: "reported", ask: "경찰에 신고했나요?", why: "사고 사실 확인원과 블랙박스가 과실 다툼의 근거가 돼요.", kind: "yesno" },
        { key: "faultDispute", ask: "과실비율에 동의하지 않나요?", why: "보험사 사이 분쟁은 심의위원회가 있어요.", kind: "yesno" },
      ],
      statutes: ["capa-10", "capa-11", "capa-30", "civ-766", "rta-54"],
      deadlines: [
        { id: "claim", label: "손해배상 청구(안 날부터 3년)", from: "accidentDate", years: 3, cite: "민법 제766조" },
        { id: "gov", label: "정부보장사업 보상 청구(3년)", from: "accidentDate", years: 3, cite: "자동차손해배상 보장법 제41조", when: (a) => a.other === "uninsured" || a.other === "hitrun" },
      ],
      tools: [{ label: "장해·과실 보험금 계산기", href: "/ko/disability-fault-claim-calculator/" }],
      flags: (a: Answers) => {
        const f: Flag[] = [];
        if (yes(a.injured)) f.push({ tone: "good", text: "상대 보험사에 직접 대인 접수를 요청할 수 있어요. 치료비가 급하면 가불금을 청구하면 10일 안에 줘야 해요.", cite: "자동차손해배상 보장법 제10조·제11조" });
        if (a.other === "hitrun" || a.other === "uninsured") f.push({ tone: "warn", text: "뺑소니·무보험이면 경찰 신고 뒤 손해보험사 창구에서 정부보장사업을 청구해요. 내 자동차보험의 무보험차 상해 담보도 확인하세요.", cite: "자동차손해배상 보장법 제30조" });
        if (a.reported === "no") f.push({ tone: "info", text: "다쳤다면 지금이라도 경찰에 사고를 신고하고, 블랙박스·사진·목격자 연락처를 보관하세요." });
        if (yes(a.faultDispute)) f.push({ tone: "info", text: "과실비율은 보험사가 정하는 게 아니라 다툴 수 있어요. 보험사 사이라면 과실비율분쟁심의위원회, 아니면 소송·조정으로 가요." });
        f.push({ tone: "info", text: "합의서에 서명하면 다시 청구하기 어려워요. 후유장해가 남을 수 있으면 치료가 끝난 뒤 합의하세요." });
        return f;
      },
      handOff: (a: Answers) => (yes(a.injured) ? "후유장해가 남거나 보험사 제시액과 차이가 크면 손해사정사(산정)나 변호사(소송) 상담을 고려하세요. 무료 상담은 132예요." : null),
      documents: ["교통사고 사실 확인원(경찰)", "진단서·치료비 영수증", "블랙박스·사진", "휴업손해 증빙(급여명세서 등)"],
    },
    {
      id: "traffic-driver",
      domain: "traffic",
      label: "교통사고를 냈어요(가해자)",
      plain: "바로 멈춰 다친 사람을 돕고 경찰과 보험사에 알려요. 종합보험이 있으면 대부분 형사처벌 없이 끝나지만, 12대 중과실·도주·사망·중상해는 예외라 형사 절차가 진행돼요.",
      questions: [
        { key: "accidentDate", ask: "사고가 난 날은 언제인가요?", why: "보험금 청구 3년이 이때부터예요.", kind: "date", required: true },
        { key: "harm", ask: "상대방은 어떻게 됐나요?", why: "물건만 부서졌는지, 다쳤는지에 따라 형사 절차가 달라요.", kind: "choice", required: true, options: [{ value: "property", label: "차·물건만 부서졌어요" }, { value: "injury", label: "다쳤어요" }, { value: "serious", label: "크게 다쳤어요(생명 위험·장애)" }, { value: "death", label: "숨졌어요" }] },
        { key: "comprehensive", ask: "종합보험(대인배상Ⅱ 무한)에 가입했나요?", why: "가입했으면 형사처벌 특례가 적용될 수 있어요.", kind: "yesno", required: true },
        { key: "gross", ask: "신호위반·중앙선 침범·과속(20km/h 초과)·횡단보도·음주·무면허·어린이보호구역 등에 해당하나요?", why: "12대 중과실이면 보험이 있어도 처벌 특례가 없어요.", kind: "yesno" },
        { key: "left", ask: "조치 없이 현장을 떠났나요?", why: "도주는 특례가 없고 처벌이 무거워요.", kind: "yesno" },
      ],
      statutes: ["rta-54", "tsa-3", "tsa-4", "capa-3", "com-662"],
      deadlines: [{ id: "insclaim", label: "내 보험금 청구(3년)", from: "accidentDate", years: 3, cite: "상법 제662조" }],
      tools: [],
      flags: (a: Answers) => {
        const f: Flag[] = [];
        const hurt = a.harm === "injury" || a.harm === "serious" || a.harm === "death";
        if (yes(a.left)) f.push({ tone: "warn", text: "조치 없이 떠난 것은 도주로 보아 보험·합의와 관계없이 형사처벌 대상이에요. 지금이라도 경찰에 연락하세요.", cite: "도로교통법 제54조" });
        if (hurt && yes(a.gross)) f.push({ tone: "warn", text: "12대 중과실이면 종합보험이 있어도 형사 절차가 진행돼요. 피해자와의 형사합의나 공탁이 양형에 영향을 줘요.", cite: "교통사고처리 특례법 제3조②" });
        else if (a.harm === "death") f.push({ tone: "warn", text: "사망 사고는 처벌 특례가 없어요. 형사 절차를 변호사와 상의하세요.", cite: "교통사고처리 특례법 제3조" });
        else if (a.harm === "serious") f.push({ tone: "warn", text: "피해자가 생명 위험·불구·난치병의 중상해이면 종합보험이 있어도 공소가 제기될 수 있어요.", cite: "교통사고처리 특례법 제4조①" });
        else if (a.harm === "injury" && yes(a.comprehensive)) f.push({ tone: "good", text: "12대 중과실이 아니고 종합보험이 있으면 공소를 제기하지 않는 것이 원칙이에요(보험 처리로 마무리).", cite: "교통사고처리 특례법 제4조" });
        else if (a.harm === "injury") f.push({ tone: "warn", text: "종합보험이 없으면 피해자와 합의해야 처벌을 피할 수 있어요.", cite: "교통사고처리 특례법 제3조②" });
        if (a.harm === "property") f.push({ tone: "info", text: "물건만 부서졌으면 보험 처리로 끝나는 게 보통이에요. 운행 중인 차만 부서졌고 위험 방지 조치를 했으면 경찰 신고 의무가 없어요.", cite: "도로교통법 제54조②" });
        f.push({ tone: "info", text: "운전자보험이 있으면 형사합의금·변호사 비용·벌금 담보를 확인하세요. 보험사에는 사고를 바로 알려요." });
        return f;
      },
      handOff: (a: Answers) => (a.harm === "death" || a.harm === "serious" || yes(a.gross) || yes(a.left) ? "형사 절차가 진행될 수 있어요. 조사 전에 변호사 상담을 받고, 소득 기준에 맞으면 대한법률구조공단 132를 이용하세요." : null),
      documents: ["보험 가입 증명서", "블랙박스·사진", "사고 경위 메모(시각·장소·신호)", "피해자 연락처"],
    },
  ],
  scope: [
    { task: "교통사고 합의·손해배상 소송 대리", who: { lawyer: "yes" }, cite: "변호사법 제109조" },
    { task: "교통사고 피해 상담·보상 안내(정부보장사업·법률구조)", who: { traffic: "yes", lawyer: "yes" }, cite: "자동차손해배상 보장법 제30조" },
    { task: "보험금 손해액 산정(대리 아님)", who: { insurance: "yes", lawyer: "partial" }, cite: "보험업법 제188조" },
  ],
};

/* ---------- 금융·자산 (2026-12-09) ---------- */
// 세운 12-09 "전문직 범위도 넓혀주세요" → 카드에서 "돈·자산" 선택. 조문 확인(2026-12-09):
//   자본시장법 제17조·제52조①·제101조·제101조의2(korea.legal), 금융소비자보호법 제2조·제11조·제12조·제27조(nepla.ai, 현행 2026-01-02),
//   대부업법 제2조·제3조·제8조·제11조·제11조의2(nepla.ai, 시행 2026-01-02), 유사수신행위법 제2조·제3조·제4조·제6조(nepla.ai),
//   채무자회생법 제579조(korea.legal), 서민금융법 제71조·제72조(korea.legal).
//   읽지 못해 넣지 않은 것: 자본시장법 제445조·금소법 제67조·대부업법 제19조 벌칙 수치, 대부업법 시행령의 실제 최고이자율, 서민금융법 제74조(채무조정 효력).
// 경계: 투자자문·재무설계 자격 이름을 쓰지 않고, 종목·상품을 추천하지 않으며, 대출을 중개하지 않아요.

const finance: LawPack = {
  profession: {
    domain: "finance",
    name: "금융·자산 법령 길잡이",
    licensed: "투자자문업자·투자일임업자(등록) · 금융상품자문업자·판매대리중개업자(등록) · 대부업자·대부중개업자(등록)",
    act: "자본시장과 금융투자업에 관한 법률·금융소비자 보호에 관한 법률·대부업법",
    scopeCite: { law: "금융소비자 보호에 관한 법률", article: "제2조·제11조·제12조" },
    scope: ["개별 투자자에게 맞춘 투자 자문과 투자 일임(금융투자업 등록)", "금융상품 자문, 금융상품 계약 체결의 대리·중개(금융위원회 등록)", "불특정 다수에게 대가를 받고 하는 투자 조언(유사투자자문업 신고)", "금전 대부와 대부 중개(시·도지사 또는 금융위원회 등록)"],
    exclusive: [
      { text: "금융투자업 등록 없이 투자자문업이나 투자일임업을 하면 안 돼요.", cite: { law: "자본시장과 금융투자업에 관한 법률", article: "제17조" } },
      { text: "등록한 금융상품판매업자·자문업자가 아니면 금융상품 판매업이나 자문업을 하면 안 돼요.", cite: { law: "금융소비자 보호에 관한 법률", article: "제11조·제12조" } },
      { text: "누구든지 유사수신행위(인가·등록 없이 원금 이상을 약속하고 여러 사람에게 돈을 받는 일)를 하면 안 돼요.", cite: { law: "유사수신행위의 규제에 관한 법률", article: "제3조" } },
    ],
    guideDoes: ["조언·권유를 하는 상대가 어떤 등록·신고를 해야 하는 사람인지 질문으로 가려요.", "원금·수익 보장 약속, 빌리는 사람에게 받는 중개수수료처럼 법이 금지한 신호를 알려 줘요.", "빚을 갚기 어려울 때 개인회생 금액 기준과 신용회복위원회 채무조정 절차를 안내해요."],
    guideDoesNot: ["종목·펀드·보험·대출 상품을 추천하지 않아요.", "투자 자문·일임, 대출 중개, 채무조정 신청 대리를 하지 않아요.", "특정 자문사·대부업체·법률사무소를 소개하지 않아요."],
    handOffWhen: ["이미 돈을 보냈고 원금·수익 보장을 약속받았을 때(수사기관 신고, 변호사)", "개인회생·파산 신청서를 법원에 낼 때(변호사·법무사)", "큰 금액의 자산 운용을 맡기려 할 때(등록 여부를 확인한 투자자문·일임업자)"],
    freeHelp: [
      { name: "금융감독원", how: "☎ 1332 · fss.or.kr", what: "금융 민원·분쟁조정, 불법사금융·유사수신 신고, 제도권 금융회사 조회" },
      { name: "서민금융통합지원센터·신용회복위원회", how: "☎ 1397 · 1600-5500", what: "채무조정 상담·신청, 서민금융 상품 안내" },
      { name: "대한법률구조공단", how: "☎ 132 · klac.or.kr", what: "개인회생·파산 법률상담과 소송 지원(소득 기준)" },
    ],
  },
  statutes: [
    s("fsm-17", "finance", "자본시장과 금융투자업에 관한 법률", "제17조", "미등록 영업행위의 금지", "금융투자업 등록을 하지 않고는 누구도 투자자문업이나 투자일임업을 할 수 없어요.", ["투자자문", "투자일임", "미등록", "자문업 등록"]),
    s("fsm-52", "finance", "자본시장과 금융투자업에 관한 법률", "제52조 제1항", "투자권유대행인", "금융투자업자는 투자권유대행인이 아닌 사람에게 투자 권유를 대신하게 할 수 없어요.", ["투자권유대행인", "투자 권유", "펀드 권유"]),
    s("fsm-101", "finance", "자본시장과 금융투자업에 관한 법률", "제101조", "유사투자자문업의 신고", "불특정 다수에게 간행물·방송 등으로 대가를 받고 투자 조언을 하는 일(개별 맞춤 자문이 아닌 것)은 금융위원회에 신고해야 해요. 신고의 유효기간은 5년이에요.", ["유사투자자문", "리딩방", "주식 방송", "유료 구독", "신고"]),
    s("fsm-101-2", "finance", "자본시장과 금융투자업에 관한 법률", "제101조의2", "유사투자자문업자의 표시·광고 금지", "금융회사로 오인하게 하거나, 손실 보전·이익 보장으로 오인하게 하거나, 수익률을 사실과 다르게 또는 실현되지 않은 수익률로 내세우거나, 근거 없이 자기 조언이 유리하다고 하는 표시·광고를 할 수 없어요.", ["수익률 광고", "이익 보장", "손실 보전", "리딩방 광고"]),
    s("fcp-2", "finance", "금융소비자 보호에 관한 법률", "제2조", "금융상품자문업·판매대리중개업의 뜻", "이익을 얻을 목적으로 계속·반복해서 금융상품의 가치나 취득·처분 결정에 관한 자문에 응하는 것이 금융상품자문업이에요. 여러 사람에게 간행물·방송으로 하는 일방적 조언은 빠져요. 금융상품 계약 체결을 대리하거나 중개하는 영업은 판매대리·중개업이에요.", ["금융상품자문업", "판매대리", "중개업", "정의"]),
    s("fcp-11", "finance", "금융소비자 보호에 관한 법률", "제11조·제12조", "등록하지 않은 영업의 금지", "이 법에 따른 금융상품판매업자·자문업자가 아니면 금융상품 판매업이나 자문업을 할 수 없고, 하려면 금융위원회에 등록해야 해요(다른 법에 따라 등록 없이 할 수 있는 경우는 예외).", ["등록", "미등록 판매", "자문업 등록", "대출모집"]),
    s("fcp-27", "finance", "금융소비자 보호에 관한 법률", "제27조", "금융상품자문업자의 영업행위준칙", "자문업자는 독립 자문업자인지, 판매업자에게서 받는 재산상 이익이 있는지, 자문 범위가 어디까지인지 알려야 해요. 독립 자문업자가 아니면 '독립'이라는 글자를 이름이나 광고에 쓸 수 없고, 독립 자문업자는 판매업자에게서 재산상 이익을 받을 수 없어요.", ["독립 자문", "IFA", "수수료 고지", "이해상충"]),
    s("loan-3", "finance", "대부업 등의 등록 및 금융이용자 보호에 관한 법률", "제2조·제3조", "대부업·대부중개업의 등록", "이익을 얻을 목적으로 계속·반복해서 돈을 빌려주는 일과 그 대부를 알선·중개하는 일을 하려면 영업소마다 시·도지사에게 등록해야 해요. 둘 이상 시·도에 영업소를 두는 경우 등은 금융위원회에 등록해요.", ["대부업 등록", "대부중개", "사채", "등록 대부업체"]),
    s("loan-8", "finance", "대부업 등의 등록 및 금융이용자 보호에 관한 법률", "제8조 제1항", "대부업자의 이자율 제한", "대부업자가 개인이나 소기업에 빌려줄 때 이자율은 연 27.9% 이하의 범위에서 대통령령으로 정하는 율을 넘을 수 없어요. 실제 적용 율은 시행령이 정해요.", ["최고이자율", "법정 최고금리", "이자 제한"]),
    s("loan-11", "finance", "대부업 등의 등록 및 금융이용자 보호에 관한 법률", "제11조", "불법사금융업자와의 계약", "등록하지 않고 사실상 대부업을 하는 불법사금융업자는 그 대부계약의 이자를 받을 수 없고, 이자 약정은 무효예요.", ["불법사금융", "미등록 대부", "이자 무효"]),
    s("loan-11-2", "finance", "대부업 등의 등록 및 금융이용자 보호에 관한 법률", "제11조의2", "중개수수료의 제한", "대부중개업자는 돈을 빌리는 사람에게서 중개수수료를 받을 수 없어요. 수수료는 대부업자가 내고, 대부금액의 5% 범위에서 대통령령이 정한 율을 넘을 수 없어요.", ["중개수수료", "대출 수수료", "선입금", "작업비"]),
    s("usu-3", "finance", "유사수신행위의 규제에 관한 법률", "제2조·제3조", "유사수신행위의 금지", "인가·허가·등록·신고 없이 불특정 다수에게서 자금(가상자산 포함)을 모으는 일을 업으로 하면서, 출자금·원금 전액 이상을 돌려주겠다고 약정하거나 손실을 보전해 주겠다고 약정하고 돈을 받는 것이 유사수신행위예요. 누구든지 하면 안 돼요.", ["유사수신", "원금 보장", "고수익 보장", "투자 사기", "가상자산 예치"]),
    s("usu-6", "finance", "유사수신행위의 규제에 관한 법률", "제4조·제6조", "유사수신 광고 금지와 벌칙", "유사수신행위를 하려고 불특정 다수에게 표시·광고하는 것도 금지예요. 유사수신행위는 5년 이하 징역 또는 5천만원 이하 벌금, 표시·광고는 2년 이하 징역 또는 2천만원 이하 벌금이에요.", ["유사수신 광고", "벌칙", "모집책"]),
    s("drb-579", "finance", "채무자 회생 및 파산에 관한 법률", "제579조", "개인회생을 신청할 수 있는 사람", "급여처럼 정기적이고 확실한 수입이 있거나 사업·임대 등으로 계속 수입을 얻을 수 있는 사람으로서, 신청 때 담보 있는 빚이 15억원 이하이고 그 밖의 빚이 10억원 이하여야 해요.", ["개인회생", "신청 자격", "15억", "10억", "급여소득자", "영업소득자"]),
    s("mfa-71", "finance", "서민의 금융생활 지원에 관한 법률", "제71조", "채무조정의 신청", "채무조정을 받으려는 개인채무자는 신용회복위원회에 신청할 수 있어요. 협약 대상이 아니거나 요청받은 서류를 내지 않거나 거짓으로 내면 거절될 수 있어요.", ["채무조정", "신용회복위원회", "워크아웃", "신청"]),
    s("mfa-72", "finance", "서민의 금융생활 지원에 관한 법률", "제72조", "채무조정의 절차", "신청을 받으면 위원회가 채권 금융회사에 바로 알리고, 금융회사는 빚 내용을 신고해요. 조정안은 무담보 채권 총액과 담보 채권 총액 각각의 과반을 가진 채권자가 동의하면 확정돼요.", ["채무조정 절차", "채권자 동의", "과반"]),
  ],
  topics: [
    {
      id: "fin-advice-check",
      domain: "finance",
      label: "투자 조언·리딩방·상품 권유를 믿어도 될까요",
      plain: "나에게 맞춘 투자 자문은 등록한 자문업자만 할 수 있고, 여러 사람에게 파는 유료 조언은 신고한 유사투자자문업자만 할 수 있어요. 원금이나 수익을 보장한다는 약속은 가장 큰 위험 신호예요.",
      questions: [
        { key: "kind", ask: "어떤 서비스인가요?", why: "종류마다 상대가 갖춰야 할 등록·신고가 달라요.", kind: "choice", required: true, options: [{ value: "personal", label: "나에게 맞춰 1:1로 조언해 줘요" }, { value: "mass", label: "여러 사람에게 같은 조언을 줘요(리딩방·유료 구독·방송)" }, { value: "product", label: "특정 금융상품 가입을 권해요" }, { value: "pool", label: "돈을 맡기면 불려 준다고 해요" }] },
        { key: "guarantee", ask: "원금이나 수익을 보장한다고 하나요?", why: "보장 약속은 법이 금지한 광고이거나 유사수신일 수 있어요.", kind: "yesno", required: true },
        { key: "checked", ask: "금융감독원에서 상대의 등록·신고를 조회해 봤나요?", why: "제도권 금융회사·신고 업체인지가 출발점이에요.", kind: "yesno" },
        { key: "sent", ask: "이미 돈을 보냈나요?", why: "보냈다면 신고와 증거 보관이 먼저예요.", kind: "yesno" },
      ],
      statutes: ["fsm-17", "fsm-101", "fsm-101-2", "fcp-11", "fcp-27", "usu-3", "usu-6", "fcp-21"],
      deadlines: [],
      tools: [{ label: "빚·사기 위기 상담 준비", href: "/ko/debt-crisis-consult-prep/" }],
      flags: (a: Answers) => {
        const f: Flag[] = [];
        if (a.kind === "personal") f.push({ tone: "info", text: "개인에게 맞춘 투자 자문과 돈을 맡아 굴리는 투자 일임은 금융투자업 등록을 한 곳만 할 수 있어요.", cite: "자본시장법 제17조" });
        if (a.kind === "mass") f.push({ tone: "info", text: "여러 사람에게 대가를 받고 하는 투자 조언은 금융위원회에 신고한 유사투자자문업자만 할 수 있고, 1:1 맞춤 자문은 할 수 없는 업종이에요.", cite: "자본시장법 제101조" });
        if (a.kind === "product") f.push({ tone: "info", text: "금융상품 판매를 대리·중개하거나 자문하는 사람은 등록해야 해요. 자문업자는 판매회사에서 받는 이익이 있는지 알려야 해요.", cite: "금융소비자보호법 제11조·제12조·제27조" });
        if (a.kind === "pool") f.push({ tone: "warn", text: "인가·등록 없이 여러 사람에게서 돈을 모으며 원금 이상을 약속하면 유사수신행위예요. 누구든지 하면 안 되는 일이에요.", cite: "유사수신행위법 제2조·제3조" });
        if (yes(a.guarantee)) f.push({ tone: "warn", text: "원금·수익 보장 약속은 위험 신호예요. 유사투자자문업자는 이익 보장으로 오인하게 하는 광고를 할 수 없고, 원금 이상을 약속하고 돈을 모으면 유사수신이에요.", cite: "자본시장법 제101조의2, 유사수신행위법 제3조" });
        if (a.checked === "no") f.push({ tone: "info", text: "금융감독원(1332, fss.or.kr)에서 제도권 금융회사와 유사투자자문업 신고 현황을 조회할 수 있어요. 조회되지 않으면 돈을 보내지 마세요." });
        if (yes(a.sent)) f.push({ tone: "warn", text: "이미 보냈다면 대화 기록·이체 내역·광고 화면을 보관하고 금융감독원 1332나 경찰에 바로 신고하세요." });
        return f;
      },
      handOff: (a: Answers) => (yes(a.sent) && (yes(a.guarantee) || a.kind === "pool") ? "돈을 돌려받는 절차(고소, 손해배상)는 변호사와 상의하세요. 소득 기준에 맞으면 대한법률구조공단 132를 이용할 수 있어요." : null),
      documents: ["대화·문자 기록", "이체 내역", "광고·홍보 화면 캡처", "계약서·약관(있으면)"],
    },
    {
      id: "fin-loan-check",
      domain: "finance",
      label: "대출 중개·사금융이 걱정돼요",
      plain: "돈을 빌려주거나 대출을 중개하는 곳은 등록해야 해요. 중개인이 빌리는 사람에게 수수료를 달라고 하면 불법이고, 등록하지 않은 곳과 맺은 이자 약정은 무효예요.",
      questions: [
        { key: "registered", ask: "상대가 등록한 대부업체·대부중개업체인가요?", why: "등록하지 않았다면 이자 약정이 무효예요.", kind: "choice", required: true, options: [{ value: "yes", label: "등록을 확인했어요" }, { value: "no", label: "등록하지 않은 곳이에요" }, { value: "unknown", label: "모르겠어요" }] },
        { key: "fee", ask: "대출을 받게 해 준다며 수수료·선입금을 달라고 하나요?", why: "빌리는 사람에게 중개수수료를 받는 것은 금지예요.", kind: "yesno", required: true },
        { key: "borrowed", ask: "이미 빌렸나요?", why: "빌렸다면 낸 이자와 계약서를 정리해야 해요.", kind: "yesno" },
      ],
      statutes: ["loan-3", "loan-8", "loan-11", "loan-11-2"],
      deadlines: [],
      tools: [{ label: "빚·사기 위기 상담 준비", href: "/ko/debt-crisis-consult-prep/" }, { label: "못 받은 돈 상담 준비", href: "/ko/unpaid-loan-consult-prep/" }],
      flags: (a: Answers) => {
        const f: Flag[] = [];
        if (yes(a.fee)) f.push({ tone: "warn", text: "대부중개업자는 돈을 빌리는 사람에게서 중개수수료를 받을 수 없어요. 수수료·선입금·작업비 요구는 응하지 말고 신고하세요.", cite: "대부업법 제11조의2" });
        if (a.registered === "no") f.push({ tone: "warn", text: "등록하지 않고 사실상 대부업을 하는 곳은 이자를 받을 수 없고, 이자 약정은 무효예요.", cite: "대부업법 제11조" });
        if (a.registered === "unknown") f.push({ tone: "info", text: "대부업·대부중개업은 영업소마다 시·도지사(일부는 금융위원회)에 등록해야 해요. 금융감독원 1332에서 등록 대부업체를 조회할 수 있어요.", cite: "대부업법 제3조" });
        if (a.registered === "yes") f.push({ tone: "info", text: "등록 대부업자도 법이 정한 최고이자율(연 27.9% 이하 범위에서 시행령이 정한 율)을 넘겨 받을 수 없어요. 계약서의 이자율을 확인하세요.", cite: "대부업법 제8조" });
        if (yes(a.borrowed) && a.registered !== "yes") f.push({ tone: "info", text: "계약서, 받은 돈과 갚은 돈의 이체 내역, 독촉 문자·통화 기록을 모아 금융감독원 1332 불법사금융 신고센터에 상담하세요." });
        return f;
      },
      handOff: (a: Answers) => (yes(a.borrowed) && a.registered === "no" ? "이미 낸 이자를 돌려받거나 불법 추심에 대응하려면 변호사 도움이 필요할 수 있어요. 대한법률구조공단 132에서 무료 상담을 받을 수 있어요." : null),
      documents: ["대부계약서", "이체 내역(받은 돈·갚은 돈)", "문자·통화 기록", "상대 업체 이름·등록번호"],
    },
    {
      id: "fin-debt-relief",
      domain: "finance",
      label: "빚을 갚기 어려워요(채무조정·개인회생)",
      plain: "법원 밖에서는 신용회복위원회 채무조정, 법원에서는 개인회생·파산이 있어요. 개인회생은 계속 수입이 있고 빚이 담보 15억원·무담보 10억원 이하일 때 신청할 수 있어요.",
      questions: [
        { key: "income", ask: "급여·사업·임대처럼 계속 들어오는 수입이 있나요?", why: "개인회생은 계속 수입이 있어야 해요.", kind: "yesno", required: true },
        { key: "secured", ask: "담보가 있는 빚(주택담보대출 등)은 얼마인가요?", why: "15억원을 넘으면 개인회생 대상이 아니에요.", kind: "number", unit: "won" },
        { key: "unsecured", ask: "담보가 없는 빚(신용대출·카드 등)은 얼마인가요?", why: "10억원을 넘으면 개인회생 대상이 아니에요.", kind: "number", unit: "won", required: true },
        { key: "lenders", ask: "빚이 은행·카드사·대부업체 같은 금융회사 빚인가요?", why: "신용회복위원회 채무조정은 협약에 든 금융회사 빚이 대상이에요.", kind: "yesno" },
      ],
      statutes: ["drb-579", "mfa-71", "mfa-72"],
      deadlines: [],
      tools: [{ label: "빚·사기 위기 상담 준비", href: "/ko/debt-crisis-consult-prep/" }],
      flags: (a: Answers) => {
        const f: Flag[] = [];
        const sec = num(a.secured);
        const uns = num(a.unsecured);
        const over = (Number.isFinite(sec) && sec > 1_500_000_000) || (Number.isFinite(uns) && uns > 1_000_000_000);
        if (over) f.push({ tone: "warn", text: `빚이 개인회생 기준(담보 ${won(1_500_000_000)}, 무담보 ${won(1_000_000_000)})을 넘어요. 일반 회생이나 파산을 검토해야 해요.`, cite: "채무자회생법 제579조" });
        else if (yes(a.income) && Number.isFinite(uns)) f.push({ tone: "good", text: "계속 수입이 있고 빚이 기준 금액 이하라 개인회생 신청 대상에 들 수 있어요. 실제 인가 여부는 법원이 정해요.", cite: "채무자회생법 제579조" });
        if (a.income === "no") f.push({ tone: "info", text: "계속 수입이 없으면 개인회생은 어렵고, 파산·면책이나 신용회복위원회 상담부터 알아보세요.", cite: "채무자회생법 제579조" });
        if (yes(a.lenders)) f.push({ tone: "info", text: "금융회사 빚은 신용회복위원회(1600-5500)에 채무조정을 신청할 수 있어요. 신청하면 위원회가 채권 금융회사에 바로 알리고, 무담보·담보 채권 각각 과반 동의로 조정안이 확정돼요.", cite: "서민금융법 제71조·제72조" });
        if (a.lenders === "no") f.push({ tone: "info", text: "개인 간 빚이나 협약에 들지 않은 곳의 빚은 신용회복위원회 조정 대상이 아닐 수 있어요. 법원 절차를 함께 알아보세요.", cite: "서민금융법 제71조" });
        f.push({ tone: "info", text: "돈을 받고 채무조정을 대신 신청해 준다는 곳은 조심하세요. 신용회복위원회와 서민금융통합지원센터(1397) 상담은 무료예요." });
        return f;
      },
      handOff: () => "개인회생·파산 신청서 작성과 법원 절차는 변호사나 법무사에게 맡길 수 있어요. 소득 기준에 맞으면 대한법률구조공단 132가 무료로 도와줘요.",
      documents: ["부채증명서(금융회사별)", "소득 자료(급여명세서·소득금액증명)", "재산 목록(부동산·차량·예금·보험)", "최근 1년 통장 거래내역"],
    },
    {
      id: "fin-pro-scope",
      domain: "finance",
      label: "재무 상담·투자 콘텐츠를 일로 하려는 종사자",
      plain: "무엇을 하느냐에 따라 필요한 등록·신고가 달라요. 개별 맞춤 투자 자문은 등록, 여러 사람 대상 유료 조언은 신고, 상품 판매 대리·중개와 대출 중개도 각각 등록이 필요해요.",
      questions: [
        { key: "work", ask: "어떤 일을 하려 하나요?", why: "일마다 근거 법과 등록 기관이 달라요.", kind: "choice", required: true, options: [{ value: "personal", label: "고객에게 맞춘 투자 자문·일임" }, { value: "mass", label: "유료 구독·방송·리딩방 운영" }, { value: "product", label: "금융상품 자문 또는 판매 대리·중개" }, { value: "loan", label: "대출 중개·모집" }, { value: "coach", label: "가계부·예산·제도 설명(상품 추천 없음)" }] },
        { key: "independent", ask: "'독립 자문'이라고 알리려 하나요?", why: "독립 자문업자만 쓸 수 있는 표현이에요.", kind: "yesno", askIf: (a) => a.work === "product" || a.work === "personal" },
        { key: "returns", ask: "광고에 수익률이나 수익 보장을 넣으려 하나요?", why: "금지된 표시·광고에 해당할 수 있어요.", kind: "yesno" },
      ],
      statutes: ["fsm-17", "fsm-52", "fsm-101", "fsm-101-2", "fcp-2", "fcp-11", "fcp-27", "loan-3", "loan-11-2", "fcp-17", "fcp-19"],
      deadlines: [],
      tools: [{ label: "보험 모집 준수 점검", href: "/ko/insurance-sales-compliance-checker/" }, { label: "전문 직업 역량 지도", href: "/ko/pro-competency-map/" }],
      flags: (a: Answers) => {
        const f: Flag[] = [];
        if (a.work === "personal") f.push({ tone: "warn", text: "개별 고객에게 맞춘 투자 자문과 투자 일임은 금융투자업 등록 없이는 할 수 없어요.", cite: "자본시장법 제17조" });
        if (a.work === "mass") f.push({ tone: "warn", text: "불특정 다수에게 대가를 받고 투자 조언을 하려면 금융위원회에 유사투자자문업 신고를 해야 하고(유효기간 5년), 개별 상담으로 넘어가면 투자자문업 등록 대상이 돼요.", cite: "자본시장법 제101조·제17조" });
        if (a.work === "product") f.push({ tone: "warn", text: "금융상품 자문업과 판매 대리·중개업은 금융위원회 등록이 필요해요. 자문업자는 독립 여부, 판매회사에서 받는 이익, 자문 범위를 고객에게 알려야 해요.", cite: "금융소비자보호법 제11조·제12조·제27조" });
        if (a.work === "loan") f.push({ tone: "warn", text: "대부 중개는 등록이 필요하고, 빌리는 사람에게서 중개수수료를 받을 수 없어요.", cite: "대부업법 제3조·제11조의2" });
        if (a.work === "coach") f.push({ tone: "good", text: "특정 금융상품의 가치나 가입·처분 결정에 관한 자문에 응하지 않고 가계 정리와 제도 설명에 머무르면 금융상품자문업의 정의에 들지 않아요. 상품을 짚어 권하는 순간 경계를 넘어요.", cite: "금융소비자보호법 제2조" });
        if (yes(a.independent)) f.push({ tone: "warn", text: "독립 금융상품자문업자가 아니면 '독립'이라는 글자를 이름이나 광고에 쓸 수 없어요. 독립 자문업자는 판매회사에서 재산상 이익을 받을 수 없어요.", cite: "금융소비자보호법 제27조" });
        if (yes(a.returns)) f.push({ tone: "warn", text: "이익 보장으로 오인하게 하거나 실현되지 않은 수익률을 내세우는 표시·광고는 금지예요.", cite: "자본시장법 제101조의2" });
        return f;
      },
      handOff: (a: Answers) => (a.work && a.work !== "coach" ? "등록·신고 요건(자기자본, 인력, 교육)은 금융위원회·금융감독원 안내와 법률 전문가에게 확인하세요." : null),
      documents: ["사업 계획(누구에게 무엇을 어떻게 제공하는지)", "보수·수수료 구조", "광고 문구 초안", "고객에게 줄 설명서·계약서 초안"],
    },
  ],
  scope: [
    { task: "개별 맞춤 투자 자문·투자 일임", who: { finance: "yes" }, cite: "자본시장법 제17조(금융투자업 등록)" },
    { task: "금융상품 자문, 판매 대리·중개", who: { finance: "yes", insurance: "partial" }, cite: "금융소비자보호법 제11조·제12조" },
    { task: "대부·대부 중개", who: { finance: "yes" }, cite: "대부업법 제3조" },
    { task: "개인회생·파산 신청 대리, 신청서 작성", who: { lawyer: "yes", court: "partial" }, cite: "변호사법 제109조, 법무사법 제2조" },
  ],
};

export const PACKS: LawPack[] = [customs, ip, appraisal, realty, building, health, family, welfare, consumer, privacy, traffic, finance];

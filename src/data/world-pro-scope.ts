// 주요 나라 전문가 업무 범위 지도 (2026-12-08). 세운 요청: "주요 나라의 전문가들의 업무 범위 지도".
// 줄은 직업이 아니라 "일" 17개, 칸은 나라 12곳. 칸마다 누가 할 수 있는지, 근거, 읽은 곳을 적어요.
// 규칙: 직접 읽은 법령·공식 안내만 적어요. 읽지 못한 칸은 넣지 않아요(= 미확인). 기억으로 채우지 않아요.
// 표 쪽(/ko/world-pro-scope-map/), 나라별 쪽(/ko/pro-scope-<나라>/), 스킬·MCP가 이 파일 하나를 읽어요.
// 검증: src/data/world-pro-scope.test.ts.

export const SCOPE_AS_OF = "2026-12-16";

export type CountryId = "kr" | "jp" | "us" | "uk" | "de" | "fr" | "es" | "cn" | "tw" | "sg" | "ca" | "au";
export type TaskId = "taxFiling" | "taxAdvice" | "audit" | "bookkeeping" | "payroll" | "labor" | "litigation" | "registry" | "visa" | "patent" | "customs" | "realty" | "appraisal" | "adjusting" | "adminDocs" | "finAdvice" | "insSales";
/** licensed 자격·등록자만 / partial 조건부·일부만 / open 자격 없이 가능 / half 범위만 확인(독점 여부는 못 읽음) */
export type Status = "licensed" | "partial" | "open" | "half";
/** new 2026-12-08에 원문·공식 안내를 읽음 / pack 나라별 세무 자료(이미 검증해 쓰는 값) / kr 한국 법령 길잡이 자료 */
export type ReadFrom = "new" | "pack" | "kr";

export const COUNTRIES: { id: CountryId; name: string; flag: string }[] = [
  { id: "kr", name: "한국", flag: "🇰🇷" },
  { id: "jp", name: "일본", flag: "🇯🇵" },
  { id: "us", name: "미국", flag: "🇺🇸" },
  { id: "uk", name: "영국", flag: "🇬🇧" },
  { id: "de", name: "독일", flag: "🇩🇪" },
  { id: "fr", name: "프랑스", flag: "🇫🇷" },
  { id: "es", name: "스페인", flag: "🇪🇸" },
  { id: "cn", name: "중국", flag: "🇨🇳" },
  { id: "tw", name: "대만", flag: "🇹🇼" },
  { id: "sg", name: "싱가포르", flag: "🇸🇬" },
  { id: "ca", name: "캐나다", flag: "🇨🇦" },
  { id: "au", name: "호주", flag: "🇦🇺" },
];

export const TASKS: { id: TaskId; name: string; group: "세무·회계" | "노무" | "법무" | "행정·체류" | "재산·보험"; desc: string }[] = [
  { id: "taxFiling", name: "세금 신고 대리", group: "세무·회계", desc: "남의 세금 신고서를 대신 만들거나 세무서에 대신 나서는 일" },
  { id: "taxAdvice", name: "세무 상담", group: "세무·회계", desc: "남의 구체적인 세금 문제에 답하고 의견을 주는 일" },
  { id: "audit", name: "법정 감사", group: "세무·회계", desc: "법이 요구하는 재무제표 감사와 감사 의견" },
  { id: "bookkeeping", name: "장부 작성", group: "세무·회계", desc: "남의 장부를 대신 적고 결산하는 일" },
  { id: "payroll", name: "급여·사회보험 신고", group: "노무", desc: "급여 계산과 원천세·사회보험 신고를 대신하는 일" },
  { id: "labor", name: "노동 분쟁 대리", group: "노무", desc: "노동위원회·노동청 같은 기관에서 근로자나 사업주를 대리하는 일" },
  { id: "litigation", name: "소송 대리", group: "법무", desc: "법원에서 남을 대리해 소송을 하는 일" },
  { id: "registry", name: "등기", group: "법무", desc: "부동산·법인 등기 신청을 대신하는 일" },
  { id: "visa", name: "체류·비자 신청", group: "행정·체류", desc: "돈을 받고 체류·이민 신청을 돕거나 대리하는 일" },
  { id: "adminDocs", name: "행정 서류 대행", group: "행정·체류", desc: "행정기관에 내는 서류를 대신 만들고 내는 일" },
  { id: "patent", name: "특허 출원", group: "재산·보험", desc: "특허·상표 출원을 대리하는 일" },
  { id: "customs", name: "통관", group: "재산·보험", desc: "수출입 통관 신고를 대리하는 일" },
  { id: "realty", name: "부동산 중개", group: "재산·보험", desc: "매매·임대차를 중개하는 일" },
  { id: "appraisal", name: "감정평가", group: "재산·보험", desc: "토지·건물 값을 공식으로 평가하는 일" },
  { id: "adjusting", name: "보험 손해사정", group: "재산·보험", desc: "보험 사고의 손해액과 보험금을 사정하는 일" },
  { id: "finAdvice", name: "투자·금융상품 자문", group: "재산·보험", desc: "돈을 받고 남에게 맞춘 투자나 금융상품 선택을 조언하는 일" },
  { id: "insSales", name: "보험 모집", group: "재산·보험", desc: "보험 계약 체결을 중개하거나 대리하는 일" },
];

export const STATUS_LABEL: Record<Status | "none", string> = {
  licensed: "자격·등록자만",
  partial: "조건부·일부만",
  open: "자격 없이 가능",
  half: "범위만 확인",
  none: "미확인",
};

export type Cell = {
  s: Status;
  /** 그 나라 말로 쓴 자격·등록 이름 */
  who: string[];
  /** 쉬운 말 요약 */
  ko: string;
  /** 근거 조문 또는 공식 안내 이름 */
  cite: string;
  from: ReadFrom;
  /** 읽지 못해 남긴 부분 */
  gap?: string;
};

type Row = Partial<Record<TaskId, Cell>>;

const kr = (who: string[], ko: string, cite: string, s: Status = "licensed"): Cell => ({ s, who, ko, cite, from: "kr" });

export const CELLS: Record<CountryId, Row> = {
  kr: {
    taxFiling: kr(["세무사", "공인회계사(등록)", "변호사(등록)"], "세금 신고·불복 대리는 세무대리 등록을 한 사람만 해요.", "세무사법 제2조·제20조"),
    taxAdvice: kr(["세무사", "공인회계사(등록)"], "조세에 관한 상담·자문도 세무대리 업무에 들어가요.", "세무사법 제2조·제20조"),
    audit: kr(["공인회계사", "회계법인"], "회계에 관한 감사·증명과 외부감사는 공인회계사의 직무예요.", "공인회계사법 제2조, 외부감사법 제9조"),
    bookkeeping: kr(["세무사", "공인회계사(등록)"], "세금 신고를 위한 장부 작성 대행은 세무대리 업무예요.", "세무사법 제2조 제3호·제20조"),
    payroll: kr(["공인노무사", "세무사(원천세)"], "노동·사회보험 기관에 하는 신고·신청 대행은 공인노무사, 원천세 신고는 세무대리 영역이에요.", "공인노무사법 제2조 제1항, 세무사법 제2조", "partial"),
    labor: kr(["공인노무사", "변호사"], "노동위원회 구제신청 같은 노동 사건 대리는 공인노무사와 변호사가 해요.", "공인노무사법 제2조·제27조"),
    litigation: kr(["변호사"], "법정 소송 대리는 변호사만 해요.", "변호사법 제3조·제109조"),
    registry: kr(["법무사", "변호사"], "등기·공탁 신청 대리와 법원 제출 서류 작성은 법무사와 변호사가 해요.", "법무사법 제2조·제3조"),
    visa: kr(["행정사", "변호사"], "행정기관에 내는 체류 민원 서류의 작성·제출 대행은 행정사 업무예요.", "행정사법 제2조 제1항"),
    adminDocs: kr(["행정사"], "행정기관 제출 서류 작성·제출 대행은 행정사 업무예요.", "행정사법 제2조 제1항·제3조"),
    patent: kr(["변리사", "변호사(일부)"], "특허·상표 출원과 특허청 절차 대리는 변리사가 해요.", "변리사법 제2조·제21조"),
    customs: kr(["관세사", "변호사(일부)"], "수출입 통관 신고와 관세 불복 대리는 관세사가 해요.", "관세사법 제2조·제3조"),
    realty: kr(["개업공인중개사"], "등록한 중개사무소만 매매·임대차를 중개해요.", "공인중개사법 제9조"),
    appraisal: kr(["감정평가사"], "보상·소송·담보를 위한 감정평가는 감정평가사가 해요.", "감정평가법 제10조·제21조"),
    adjusting: kr(["손해사정사"], "손해액·보험금 사정은 손해사정사가 해요. 피해자를 대리한 합의·소송은 변호사 영역이에요.", "보험업법 제185조·제188조, 변호사법 제109조"),
    finAdvice: kr(["투자자문업자(등록)", "금융상품자문업자(등록)", "유사투자자문업자(신고)"], "개별 고객에게 맞춘 투자 자문은 등록, 여러 사람에게 파는 유료 조언은 신고가 필요해요. 가계 정리와 제도 설명에 머무르면 자문업 정의에 들지 않아요.", "자본시장법 제17조·제101조, 금융소비자보호법 제2조·제12조", "partial"),
    insSales: kr(["보험설계사", "보험대리점", "보험중개사", "보험회사 임직원"], "보험 모집은 등록한 설계사·대리점·중개사와 보험회사 임직원만 해요.", "보험업법 제83조·제84조"),
  },
  jp: {
    taxFiling: { s: "licensed", who: ["税理士", "税理士法人"], ko: "세무 대리와 세무 서류 작성은 税理士만 해요. 돈을 받지 않아도 반복하면 금지에 걸려요.", cite: "税理士法第2条第1項・第52条, 基本通達2-1", from: "pack" },
    taxAdvice: { s: "licensed", who: ["税理士", "税理士法人"], ko: "구체적인 질문에 답하고 의견을 주는 세무 상담도 税理士 업무예요. 일반적인 제도 설명은 여기에 들지 않아요.", cite: "税理士法第2条第1項・第52条, 基本通達2-6", from: "pack" },
    audit: { s: "licensed", who: ["公認会計士", "監査法人"], ko: "남의 요청으로 돈을 받고 재무서류를 감사·증명하는 일은 公認会計士와 監査法人만 해요.", cite: "公認会計士法第2条第1項・第47条の2", from: "new" },
    payroll: { s: "partial", who: ["社会保険労務士", "社会保険労務士法人"], ko: "돈을 받고 노동·사회보험 신청서를 만들고 대신 내는 일은 社会保険労務士만 업으로 해요. 다른 법률이 정한 경우와 정령이 정한 업무에 딸린 경우는 예외예요.", cite: "社会保険労務士法第2条第1項・第27条", from: "new", gap: "급여 계산만 맡는 경우와 원천세 신고 쪽 규칙은 읽지 못했어요." },
    litigation: { s: "licensed", who: ["弁護士", "弁護士法人"], ko: "돈을 받을 목적으로 소송·비송·행정 불복 같은 법률 사건의 대리·감정·화해를 업으로 하는 일은 弁護士만 해요. 다른 법률에 따로 정한 경우는 예외예요.", cite: "弁護士法第3条第1項・第72条", from: "new" },
    registry: { s: "licensed", who: ["司法書士", "司法書士法人"], ko: "등기·공탁 절차 대리와 법무국에 내는 서류 작성은 司法書士会에 든 司法書士만 해요.", cite: "司法書士法第3条第1項・第73条第1項", from: "new", gap: "第73条 단서(다른 법률이 허용하는 경우)는 읽지 못했어요." },
    adminDocs: { s: "licensed", who: ["行政書士", "行政書士法人"], ko: "돈을 받고 관공서에 내는 서류를 만드는 일은 行政書士만 업으로 해요. 어떤 이름으로 받든 대가를 받으면 해당하고, 다른 법률이 정한 경우는 예외예요.", cite: "行政書士法第1条の3・第19条第1項", from: "new", gap: "체류 신청 대행(申請取次) 규칙은 읽지 못했어요." },
    realty: { s: "licensed", who: ["宅地建物取引業者(免許)"], ko: "면허를 받지 않으면 宅地建物取引業을 할 수 없어요.", cite: "宅地建物取引業法第3条第1項・第12条第1項", from: "new" },
    appraisal: { s: "licensed", who: ["不動産鑑定士"], ko: "不動産鑑定士가 아니면 감정업자의 업무로 부동산 감정평가를 할 수 없어요.", cite: "不動産の鑑定評価に関する法律第36条第1項", from: "new" },
    insSales: { s: "licensed", who: ["生命保険募集人(登録)", "損害保険代理店(登録)", "少額短期保険募集人", "保険仲立人(登録)"], ko: "법이 정한 사람 말고는 누구도 보험 모집을 할 수 없어요. 생명보험 모집인과 손해보험 대리점은 내각총리대신에게 등록해야 해요.", cite: "保険業法第275条第1項・第276条", from: "new" },
    finAdvice: { s: "licensed", who: ["金融商品取引業者(投資助言・代理業の登録)"], ko: "보수를 받기로 하고 유가증권의 가치나 투자 판단을 조언하는 계약(投資顧問契約)을 맺어 조언하는 일은 등록한 사람만 해요. 누구나 살 수 있는 신문·잡지·책은 빠져요.", cite: "金融商品取引法第2条第8項第11号・第28条第3項・第29条", from: "new" },
    bookkeeping: { s: "open", who: ["税理士(부수 업무)"], ko: "장부 기장 대행은 税理士만 하는 일(세무 대리·세무 서류 작성·세무 상담)에 들지 않아요. 税理士는 부수 업무로 할 수 있고, 税理士가 아닌 사람에게 막힌 것은 税理士 업무뿐이에요.", cite: "税理士法第2条第1項・第2項・第52条", from: "new" },
    labor: { s: "licensed", who: ["特定社会保険労務士", "弁護士"], ko: "개별 노동분쟁 알선(노동국 분쟁조정위원회 등)에서 당사자를 대리하는 일은 시험에 붙고 등록에 덧붙인 特定社会保険労務士가 해요. 민간 분쟁해결 절차는 다투는 값이 120만 엔을 넘으면 변호사와 함께 맡은 경우만이에요. 소송 대리는 弁護士 몫이에요.", cite: "社会保険労務士法第2条第1項第1号の4〜6・第2項, 弁護士法第72条", from: "new", gap: "社会保険労務士法第27条(자격 없는 사람 금지)는 이번에 다시 읽지 않았어요." },
    customs: { s: "licensed", who: ["通関業者(財務大臣の許可)"], ko: "通関業을 하려면 재무대신의 허가를 받아야 해요.", cite: "通関業法第3条第1項", from: "new", gap: "허가 없이 한 경우의 벌칙과 通関士를 둬야 하는 규칙은 읽지 못했어요." },
    patent: { s: "licensed", who: ["弁理士", "弁理士法人"], ko: "돈을 받고 특허·실용신안·디자인·상표의 특허청 절차를 대리하는 일은 弁理士만 업으로 해요. 특허료 납부 대리처럼 정령이 뺀 일은 예외예요.", cite: "弁理士法第75条", from: "new" },
  },
  us: {
    taxFiling: { s: "partial", who: ["PTIN holder", "Enrolled Agent", "CPA", "Attorney"], ko: "돈을 받고 연방 신고서를 만들려면 PTIN만 있으면 되고 자격증은 요구하지 않아요. IRS 앞에서 제한 없이 대리하는 것은 변호사·CPA·Enrolled Agent뿐이에요.", cite: "IRS PTIN requirements for tax return preparers (2026-10-29), 31 CFR 10.3 (Circular 230)", from: "new", gap: "주마다 따로 두는 신고 대행인 등록 제도는 읽지 못했어요." },
    audit: { s: "partial", who: ["registered public accounting firm (PCAOB)"], ko: "상장회사와 증권 브로커·딜러의 감사 보고서는 공개회사회계감독위원회(PCAOB)에 등록한 회계법인만 만들 수 있어요.", cite: "15 U.S.C. § 7212(a) (Sarbanes-Oxley Act § 102)", from: "new", gap: "비상장 회사 감사를 정하는 주별 공인회계사법은 읽지 못했어요." },
    finAdvice: { s: "licensed", who: ["registered investment adviser (SEC)", "state-registered investment adviser"], ko: "투자 자문업자는 등록하지 않으면 업무를 할 수 없어요. 고객이 모두 같은 주에 사는 소규모 자문업자 같은 예외는 주에 등록해요.", cite: "15 U.S.C. § 80b-3(a)·(b), § 80b-3a (Investment Advisers Act § 203)", from: "new", gap: "주 등록 기준(운용 자산 규모)의 세부는 읽지 못했어요." },
    visa: { s: "partial", who: ["Attorney", "Accredited representative (recognized organization)"], ko: "이민 절차에서 남을 대리할 수 있는 사람은 규정이 정해 둬요. 미국 변호사, 감독을 받는 로스쿨 학생·졸업생, 인정된 단체의 공인 대리인 등이에요.", cite: "8 CFR 292.1(a)", from: "new", gap: "(a)(3)과 서류 작성만 돕는 사람에 대한 주별 규칙은 읽지 못했어요." },
    patent: { s: "licensed", who: ["Registered patent attorney", "Registered patent agent", "Attorney (trademark)"], ko: "특허 사건에서 남을 대리하는 일은 USPTO에 등록한 사람만 해요. 상표 사건은 변호사가 등록 없이 대리할 수 있어요.", cite: "37 CFR 11.5, 11.10(a), 11.14(a)", from: "new" },
    customs: { s: "licensed", who: ["Licensed customs broker"], ko: "남을 위해 통관 업무를 하려면 면허를 받아야 해요. 자기 물건을 직접 통관하는 수입자·수출자와 브로커의 직원은 면허가 필요 없어요.", cite: "19 CFR 111.2(a)", from: "new" },
  },
  uk: {
    taxFiling: { s: "partial", who: ["tax adviser (HMRC agent services account)"], ko: "자격증 요건은 안내에 없어요. 다만 돈을 받고 남의 세금으로 HMRC와 일하면 HMRC에 등록해야 해요. 가족·친구를 무료로 돕는 것은 빠져요.", cite: "gov.uk Check if and when you need to register as a tax adviser with HMRC (2026-11-17)", from: "pack" },
    audit: { s: "licensed", who: ["statutory auditor (recognised supervisory body member)"], ko: "법정 감사인은 인정된 감독 단체의 회원이고 그 단체 규칙으로 자격이 있어야 해요.", cite: "Companies Act 2006 s.1212(1)", from: "new" },
    bookkeeping: { s: "partial", who: ["accountancy service provider"], ko: "자격증 요건은 안내에 없어요. 장부 작성·결산 서비스를 하면 자금세탁방지 감독을 받아야 해서 HMRC나 전문 단체에 등록해요.", cite: "gov.uk Money laundering regulations: accountancy service provider registration", from: "new" },
    payroll: { s: "partial", who: ["payroll agent"], ko: "회계 서비스나 세무 조언을 함께 하는 급여 대행은 자금세탁방지 감독 등록 대상이에요.", cite: "gov.uk Money laundering regulations: accountancy service provider registration", from: "new", gap: "급여 대행만 할 때의 규칙은 일부 예외만 읽었어요." },
    litigation: { s: "licensed", who: ["authorised person (solicitor, barrister 등)"], ko: "소송 수행과 법정 변론권은 법이 정한 '유보된 법률 활동'이에요. 인가받은 사람이나 면제된 사람만 할 수 있고, 자격 없이 하면 범죄예요.", cite: "Legal Services Act 2007 s.12(1), s.13(2), s.14(1), Schedule 2 para 4", from: "new" },
    registry: { s: "licensed", who: ["authorised person"], ko: "토지 등기법에 따른 이전·담보 서류 작성과 등기 신청은 '유보된 법률 활동'이에요. 인가받은 사람이나 면제된 사람만 할 수 있어요.", cite: "Legal Services Act 2007 s.12(1), s.13(2), s.14(1), Schedule 2 para 5", from: "new" },
    visa: { s: "licensed", who: ["IAA registered adviser", "solicitor", "barrister"], ko: "이민 상담을 하는 사람은 모두 IAA에 등록했거나 승인된 전문 단체 회원이어야 해요.", cite: "gov.uk Find an immigration adviser", from: "new" },
    patent: { s: "open", who: ["registered patent attorney (이름 사용만 제한)"], ko: "특허 출원 대리 일 자체는 누구나 할 수 있어요. 다만 등록하지 않은 사람은 patent agent나 patent attorney라는 이름을 쓸 수 없어요.", cite: "Copyright, Designs and Patents Act 1988 s.274(1), s.276(1)", from: "new", gap: "Legal Services Act 2007과 유럽특허조약에 따른 제한은 읽지 못했어요." },
    realty: { s: "open", who: ["estate agent (면허 없음, 부적격자는 금지 명령)"], ko: "부동산 중개에 면허 제도가 없어요. 사기·폭력 같은 범죄나 차별을 한 사람은 감독 기관이 중개 일을 못 하게 금지 명령을 내려요. 최소 역량 기준을 정할 수 있는 조항은 아직 시행되지 않았어요.", cite: "Estate Agents Act 1979 s.3(1), s.22(1) (prospective)", from: "new", gap: "분쟁 조정 제도 가입 의무와 자금세탁방지 등록은 읽지 못했어요." },
    finAdvice: { s: "licensed", who: ["authorised person (FCA)", "exempt person"], ko: "투자자에게 하는 투자 조언은 규제 대상 활동이고, 인가받았거나 면제된 사람만 규제 대상 활동을 할 수 있어요.", cite: "Financial Services and Markets Act 2000 s.19, Regulated Activities Order 2001 art.53(1)", from: "new", gap: "art.53의 세부 요건과 면제 범위는 읽지 못했어요." },
  },
  de: {
    audit: { s: "licensed", who: ["Wirtschaftsprüfer", "Wirtschaftsprüfungsgesellschaft", "vereidigter Buchprüfer (mittelgroße GmbH)"], ko: "법정 결산 감사인은 공인회계사(Wirtschaftsprüfer)와 그 법인만 될 수 있어요. 중간 규모 유한회사·인적회사는 vereidigter Buchprüfer도 돼요. 직업 명부에 감사인으로 올라 있어야 해요.", cite: "HGB § 319 Abs. 1", from: "new" },
    litigation: { s: "licensed", who: ["Rechtsanwalt", "registrierter Inkassodienstleister (일부 절차)"], ko: "주 법원 이상에서는 반드시 변호사를 세워야 해요. 구법원에서도 남을 대리할 수 있는 사람은 변호사와 법이 꼽은 사람뿐이에요. 회사 직원, 돈을 받지 않는 성인 가족, 소비자 단체, 등록한 채권 추심업자(일부 절차) 같은 경우예요.", cite: "ZPO § 78 Abs. 1, § 79 Abs. 1·2", from: "new" },
    realty: { s: "licensed", who: ["Immobilienmakler (Erlaubnis nach § 34c GewO)"], ko: "업으로 토지·건물·주택 계약을 중개하거나 계약 기회를 알려 주려면 관할 관청의 허가를 받아야 해요.", cite: "GewO § 34c Abs. 1 Nr. 1", from: "new" },
    insSales: { s: "licensed", who: ["Versicherungsvertreter", "Versicherungsmakler (Erlaubnis der IHK)"], ko: "업으로 보험 계약을 중개하려면 상공회의소(IHK)의 허가를 받아야 해요. 보험회사의 대리인과 고객 편에 서는 중개인 모두 해당해요.", cite: "GewO § 34d Abs. 1", from: "new", gap: "허가가 필요 없는 예외(§ 34d Abs. 6~8)는 읽지 못했어요." },
    patent: { s: "half", who: ["Patentanwalt", "Rechtsanwalt"], ko: "특허·실용신안·디자인·상표에 관해 남에게 조언하고 대리하는 일은 변리사(Patentanwalt)의 직무예요. 법원 밖 법률 서비스는 법이 허락한 사람만 할 수 있어요.", cite: "PatAnwO § 3 Abs. 1·2, RDG § 3", from: "new", gap: "특허청 출원 서류 작성만 돕는 일이 RDG § 2의 법률 서비스에 드는지는 읽지 못했어요." },
    finAdvice: { s: "partial", who: ["Finanzanlagenvermittler (§ 34f GewO)", "Honorar-Finanzanlagenberater (§ 34h GewO)"], ko: "펀드 지분 같은 일부 금융상품만 다루는 투자 자문·중개는 영업법의 허가(§ 34f·§ 34h)로 할 수 있어요. 이 조항은 은행법(KWG)의 예외 범위 안에서만 적용돼요.", cite: "GewO § 34f Abs. 1, § 34h Abs. 1", from: "new", gap: "그 밖의 투자 자문에 필요한 은행법(KWG § 32) 인가 조문은 읽지 못했어요." },
    taxFiling: { s: "licensed", who: ["Steuerberater", "Rechtsanwalt", "Wirtschaftsprüfer", "vereidigter Buchprüfer"], ko: "업으로 세무를 돕는 일은 법이 허락한 사람만 해요. 돈을 받지 않는 도움은 예외지만, 가족이 아닌 사람을 도울 때는 자격자의 지도가 있어야 해요.", cite: "StBerG § 2 Abs. 1, § 3, § 6 Abs. 1 Nr. 2, Abs. 2", from: "new" },
    taxAdvice: { s: "licensed", who: ["Steuerberater", "Rechtsanwalt", "Wirtschaftsprüfer"], ko: "세무 상담도 '세무 도움'에 들어가 같은 사람만 해요.", cite: "StBerG § 2 Abs. 1, § 3", from: "new" },
    bookkeeping: { s: "partial", who: ["Buchhalter (kaufmännische Ausbildung + 3 Jahre)"], ko: "계정과목표 만들기와 일상 거래 기장은 상업 직업교육 시험을 통과하고 3년 넘게(주 16시간 이상) 부기 일을 한 사람이 책임지면 할 수 있어요. 결산과 세금 신고는 여기에 없어요.", cite: "StBerG § 6 Abs. 1 Nr. 1", from: "new" },
    payroll: { s: "partial", who: ["Buchhalter (kaufmännische Ausbildung + 3 Jahre)"], ko: "일상 급여 계산과 급여세 신고서 작성도 같은 조건으로 할 수 있어요.", cite: "StBerG § 6 Abs. 1 Nr. 1", from: "new" },
  },
  fr: {
    taxAdvice: { s: "partial", who: ["avocat", "expert-comptable (accessoire)"], ko: "돈을 받고 계속해서 법률·세무 자문을 하는 것은 허락된 직업만 해요. 자료 성격의 정보 제공은 자유예요.", cite: "Loi n° 71-1130, art. 54, 56, 59, 60, 66-1 ; ordonnance n° 45-2138, art. 22", from: "pack" },
    audit: { s: "licensed", who: ["commissaire aux comptes (liste H2A)"], ko: "감사인 일을 하려면 H2A(감사 고등 기관)가 만든 명부에 먼저 등록해야 해요.", cite: "Code de commerce art. L821-53 et s. (Bpifrance Création 안내, 2026-09-04)", from: "new", gap: "법전 원문이 아니라 공공기관 안내 쪽에서 읽었어요." },
    bookkeeping: { s: "licensed", who: ["expert-comptable"], ko: "고용 관계가 없는 회사의 장부를 적고 결산하는 일은 명부에 오른 expert-comptable만 해요.", cite: "Ordonnance n° 45-2138, art. 2", from: "pack" },
  },
  es: {
    taxFiling: { s: "half", who: ["representante (asesor fiscal)"], ko: "납세자는 대리인을 세울 수 있고 세무 자문가도 될 수 있어요. 직능 단체는 국세청과 협약을 맺고 전자 신고를 대신할 수 있어요.", cite: "LGT art. 46, art. 92", from: "pack", gap: "어떤 일이 특정 직업에만 허락되는지는 읽지 못했어요." },
  },
  cn: {
    taxFiling: { s: "partial", who: ["税务师事务所", "会计师事务所", "律师事务所", "代理记账机构", "税务代理公司"], ko: "납세자는 세무 대리인에게 맡길 수 있고, 신고 대행은 여러 종류의 기관이 해요. 税务师은 실력 평가형 자격이에요.", cite: "税收征收管理法第89条, 国家税务总局令第58号, 人社部发〔2015〕90号", from: "pack" },
    taxAdvice: { s: "partial", who: ["涉税专业服务机构"], ko: "일반 세무 상담과 전문 세무 고문도 같은 기관들이 하는 '세무 전문 서비스'에 들어가요.", cite: "国家税务总局令第58号", from: "pack" },
  },
  tw: {
    taxFiling: { s: "half", who: ["記帳士", "會計師"], ko: "記帳士는 등록 지역에서 세금 신고를 대리해요(소득세 감사 인증 신고와 불복은 빠져요). 會計師는 세무 사건 대리와 불복까지 해요.", cite: "記帳士法第13條, 會計師法第39條, 第69條", from: "pack", gap: "영리사업소득세 신고의 인증(簽證)은 會計師만 해요(제69조). 일반 신고 대리를 자격 없는 사람에게 금지하는 조문은 읽지 못했어요." },
    taxAdvice: { s: "half", who: ["記帳士", "會計師"], ko: "세무 상담은 두 자격의 업무 범위에 모두 들어 있어요.", cite: "記帳士法第13條, 會計師法第39條", from: "pack", gap: "자격 없는 사람을 금지하는 조문은 읽지 못했어요." },
    audit: { s: "licensed", who: ["會計師"], ko: "재무 보고서 인증(簽證)은 會計師 업무예요. 자격 없이 하면 5년 이하 징역이나 60만~300만 대만달러 벌금이에요.", cite: "會計師法第39條, 第69條", from: "new" },
    bookkeeping: { s: "half", who: ["記帳士", "會計師"], ko: "상업 회계 사무 처리는 記帳士 업무 범위에 들어 있어요.", cite: "記帳士法第13條", from: "pack", gap: "자격 없는 사람을 금지하는 조문은 읽지 못했어요." },
  },
  sg: {
    taxFiling: { s: "half", who: [], ko: "세금 신고 준비와 조언은 공인회계사(PA) 등록이 필요 없는 일이라고 ACRA가 안내해요.", cite: "ACRA Public accountant requirements & eligibility (2026-01-29)", from: "new", gap: "국세청(IRAS) 쪽 세무 대리인 규칙은 읽지 못했어요." },
    audit: { s: "licensed", who: ["public accountant (ACRA)"], ko: "재무제표 감사와 보고는 ACRA에 등록한 공인회계사(PA)만 해요. 등록 없이 하면 벌금 5,000달러 이하나 12개월 이하 징역(첫 위반)이에요.", cite: "Accountants Act (ACRA 안내, 2026-01-29)", from: "new", gap: "법 조문 번호는 안내에 없었어요." },
    bookkeeping: { s: "open", who: [], ko: "일반 회계 일과 장부 작성은 PA 등록이 필요 없어요.", cite: "ACRA Public accountant requirements & eligibility (2026-01-29)", from: "new" },
  },
  ca: {
    taxFiling: { s: "open", who: ["representative"], ko: "국세청 대리인은 회계사·장부 담당자·가족·친구 누구든 될 수 있고 자격 요건은 안내에 없어요. 전자 신고(EFILE)를 쓰려면 적합성 심사를 받아요. 돈을 받고 한 해 5건 넘게 만들면 전자 신고가 의무예요.", cite: "canada.ca Representative authorization (2026-06-30), EFILE eligibility (2026-10-30)", from: "new", gap: "퀘벡주 규칙은 읽지 못했어요." },
    visa: { s: "licensed", who: ["lawyer", "paralegal (law society)", "notaire (Québec)", "RCIC (College of Immigration and Citizenship Consultants)"], ko: "돈을 받는 대리인은 법률가 단체 회원, 퀘벡 공증인, 이민 컨설턴트 협회 회원이어야 해요. 무자격 유료 대리인을 쓰면 신청서가 반려되거나 거절될 수 있어요. 가족·친구의 무료 도움은 괜찮아요.", cite: "Immigration and Refugee Protection Act s.91, canada.ca Learn about representatives (2026-12-03)", from: "new" },
  },
  au: {
    taxFiling: { s: "licensed", who: ["registered tax agent (TPB)"], ko: "돈을 받고 세무 대리 서비스를 하려면 세무사 위원회(TPB)에 등록해야 해요. 등록 없이 하면 민사 벌금이 개인 91만 호주달러까지예요.", cite: "Tax Agent Services Act 2009 (tpb.gov.au 안내, 2026-11-12)", from: "new", gap: "법 조문 번호는 안내에 없었어요." },
    taxAdvice: { s: "licensed", who: ["registered tax agent (TPB)"], ko: "세법상 의무·권리를 계산하거나 조언하는 일도 '세무 대리 서비스'라 등록이 필요해요.", cite: "Tax Agent Services Act 2009 (tpb.gov.au 안내, 2026-11-12)", from: "new" },
    audit: { s: "licensed", who: ["registered company auditor", "authorised audit company"], ko: "회사 감사인은 ASIC에 등록한 감사인이나 인가 감사 회사여야 해요.", cite: "Corporations Act 2001 Pt 2D.6, s 1280 (ASIC 안내, 2026-09-15)", from: "new" },
    bookkeeping: { s: "partial", who: ["registered BAS agent (TPB)"], ko: "돈을 받고 BAS(사업 활동 신고) 서비스를 하려면 BAS 대리인으로 등록해야 해요.", cite: "Tax Agent Services Act 2009 (tpb.gov.au 안내, 2026-11-12)", from: "new", gap: "BAS와 상관없는 일반 장부 작성 규칙은 읽지 못했어요." },
    visa: { s: "licensed", who: ["registered migration agent", "Australian legal practitioner"], ko: "이민 지원은 등록 이민 대리인, 면제 대상자, 호주 법률가만 적법하게 해요.", cite: "Migration Act 1958 Part 3 (Home Affairs fact sheet)", from: "new", gap: "면제 대상자 범위와 벌칙은 읽지 못했어요." },
  },
};

/** 나라별로 이어 볼 우리 도구(쪽 주소). 테스트가 쪽이 있는지 확인해요. */
export const COUNTRY_LINKS: Record<CountryId, { href: string; label: string }[]> = {
  kr: [
    { href: "/ko/law-guide/", label: "법령 길잡이" },
    { href: "/ko/pro-competency-map/", label: "전문 직업 역량 지도" },
    { href: "/ko/tax-law-guide/", label: "세무 법령 길잡이" },
  ],
  jp: [
    { href: "/ja/zeirishi-law-scope/", label: "税理士法と業務範囲" },
    { href: "/en/japan-highly-skilled-professional-points-calculator/", label: "일본 고도전문직 점수" },
  ],
  us: [{ href: "/en/irs-representation-scope/", label: "IRS 대리 범위와 무료 도움" }],
  uk: [
    { href: "/en/uk-tax-adviser-registration-free-help/", label: "영국 세무 자문 등록과 무료 도움" },
    { href: "/en/uk-skilled-worker-visa-salary-check/", label: "영국 Skilled Worker 급여 기준" },
  ],
  de: [{ href: "/de/steuerkalender-2026/", label: "독일 세금 달력 2026" }],
  fr: [{ href: "/fr/conseil-fiscal-qui-peut/", label: "프랑스 세무 자문은 누가" }],
  es: [{ href: "/es/quien-puede-asesorar-impuestos/", label: "스페인 세무 자문은 누가" }],
  cn: [{ href: "/zh/china-tax-agent-scope/", label: "중국 세무 대리 범위" }],
  tw: [{ href: "/zh/taiwan-tax-agent-scope/", label: "대만 세무 대리 범위" }],
  sg: [],
  ca: [{ href: "/en/canada-express-entry-crs-calculator/", label: "캐나다 Express Entry CRS 점수" }],
  au: [{ href: "/en/australia-skilled-visa-points-calculator/", label: "호주 기술이민 점수" }],
};

/**
 * 칸마다 공식 원문 주소 (2026-12-16, 세운 "공식 출처 항상 밝히기").
 * 정부 법령 사이트(국가법령정보센터·e-Gov·gesetze-im-internet·legislation.gov.uk·eCFR·govinfo)와 정부 안내 쪽만, 열어서 확인한 주소만.
 * 아직 주소를 확인하지 못한 칸은 cite 글만 있어요.
 */
export type Source = { label: string; url: string };
const krLaw = (law: string, art: string): Source => ({ label: `${law} ${art}`, url: `https://www.law.go.kr/법령/${law}/${art}` });
const egov = (name: string, id: string): Source => ({ label: name, url: `https://laws.e-gov.go.jp/law/${id}` });
const gii = (label: string, path: string): Source => ({ label, url: `https://www.gesetze-im-internet.de/${path}.html` });
const leg = (label: string, path: string): Source => ({ label, url: `https://www.legislation.gov.uk/${path}` });
const ecfr = (label: string, title: number, sec: string): Source => ({ label, url: `https://www.ecfr.gov/current/title-${title}/section-${sec}` });
const usc = (label: string, title: number, sec: string): Source => ({ label, url: `https://www.govinfo.gov/link/uscode/${title}/${sec}?link-type=html` });
const moj = (label: string, pcode: string, no: number): Source => ({ label, url: `https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=${pcode}&flno=${no}` });
const CN58: Source = { label: "涉税专业服务管理办法（试行）国家税务总局令第58号", url: "https://www.gov.cn/zhengce/202505/content_7022513.htm" };
const ACRA_PA: Source = { label: "ACRA PA requirements & eligibility", url: "https://www.acra.gov.sg/register/public-accountant/requirements-eligibility/" };
const AU_TASA: Source = { label: "Tax Agent Services Act 2009", url: "https://www.legislation.gov.au/C2009A00013/latest/text" };
const J = {
  zeirishi: egov("税理士法", "326AC1000000237"), cpa: egov("公認会計士法", "323AC0000000103"), sharoushi: egov("社会保険労務士法", "343AC1000000089"),
  bengoshi: egov("弁護士法", "324AC1000000205"), shihou: egov("司法書士法", "325AC1000000197"), gyousei: egov("行政書士法", "326AC1000000004"),
  takken: egov("宅地建物取引業法", "327AC1000000176"), kantei: egov("不動産の鑑定評価に関する法律", "338AC0000000152"), hoken: egov("保険業法", "407AC0000000105"),
  kinsho: egov("金融商品取引法", "323AC0000000025"), tsukan: egov("通関業法", "342AC0000000122"), benri: egov("弁理士法", "412AC0000000049"),
};
const GOVUK_ASP: Source = { label: "GOV.UK: accountancy service provider registration", url: "https://www.gov.uk/guidance/money-laundering-regulations-accountancy-service-provider-registration" };
export const SOURCES: Partial<Record<CountryId, Partial<Record<TaskId, Source[]>>>> = {
  kr: {
    taxFiling: [krLaw("세무사법", "제2조"), krLaw("세무사법", "제20조")],
    taxAdvice: [krLaw("세무사법", "제2조"), krLaw("세무사법", "제20조")],
    audit: [krLaw("공인회계사법", "제2조"), krLaw("주식회사등의외부감사에관한법률", "제9조")],
    bookkeeping: [krLaw("세무사법", "제2조"), krLaw("세무사법", "제20조")],
    payroll: [krLaw("공인노무사법", "제2조"), krLaw("세무사법", "제2조")],
    labor: [krLaw("공인노무사법", "제2조"), krLaw("공인노무사법", "제27조")],
    litigation: [krLaw("변호사법", "제3조"), krLaw("변호사법", "제109조")],
    registry: [krLaw("법무사법", "제2조"), krLaw("법무사법", "제3조")],
    visa: [krLaw("행정사법", "제2조")],
    adminDocs: [krLaw("행정사법", "제2조"), krLaw("행정사법", "제3조")],
    patent: [krLaw("변리사법", "제2조"), krLaw("변리사법", "제21조")],
    customs: [krLaw("관세사법", "제2조"), krLaw("관세사법", "제3조")],
    realty: [krLaw("공인중개사법", "제9조")],
    appraisal: [krLaw("감정평가및감정평가사에관한법률", "제10조"), krLaw("감정평가및감정평가사에관한법률", "제21조")],
    adjusting: [krLaw("보험업법", "제185조"), krLaw("보험업법", "제188조"), krLaw("변호사법", "제109조")],
    finAdvice: [krLaw("자본시장과금융투자업에관한법률", "제17조"), krLaw("자본시장과금융투자업에관한법률", "제101조"), krLaw("금융소비자보호에관한법률", "제12조")],
    insSales: [krLaw("보험업법", "제83조"), krLaw("보험업법", "제84조")],
  },
  jp: {
    taxFiling: [J.zeirishi], taxAdvice: [J.zeirishi], bookkeeping: [J.zeirishi], audit: [J.cpa], payroll: [J.sharoushi], labor: [J.sharoushi, J.bengoshi],
    litigation: [J.bengoshi], registry: [J.shihou], adminDocs: [J.gyousei], realty: [J.takken], appraisal: [J.kantei], insSales: [J.hoken],
    finAdvice: [J.kinsho], customs: [J.tsukan], patent: [J.benri],
  },
  us: {
    taxFiling: [ecfr("31 CFR 10.3", 31, "10.3")],
    audit: [usc("15 U.S.C. § 7212", 15, "7212")],
    finAdvice: [usc("15 U.S.C. § 80b-3", 15, "80b-3"), usc("15 U.S.C. § 80b-3a", 15, "80b-3a")],
    visa: [ecfr("8 CFR 292.1", 8, "292.1")],
    patent: [ecfr("37 CFR 11.5", 37, "11.5"), ecfr("37 CFR 11.10", 37, "11.10"), ecfr("37 CFR 11.14", 37, "11.14")],
    customs: [ecfr("19 CFR 111.2", 19, "111.2")],
  },
  uk: {
    taxFiling: [{ label: "GOV.UK: register as a tax adviser with HMRC", url: "https://www.gov.uk/guidance/check-if-and-when-you-need-to-register-as-a-tax-adviser-with-hmrc" }],
    audit: [leg("Companies Act 2006 s.1212", "ukpga/2006/46/section/1212")],
    bookkeeping: [GOVUK_ASP], payroll: [GOVUK_ASP],
    litigation: [leg("Legal Services Act 2007 s.12", "ukpga/2007/29/section/12"), leg("Legal Services Act 2007 Sch 2", "ukpga/2007/29/schedule/2")],
    registry: [leg("Legal Services Act 2007 s.12", "ukpga/2007/29/section/12"), leg("Legal Services Act 2007 Sch 2", "ukpga/2007/29/schedule/2")],
    visa: [{ label: "GOV.UK: Find an immigration adviser", url: "https://www.gov.uk/find-an-immigration-adviser" }],
    patent: [leg("CDPA 1988 s.274", "ukpga/1988/48/section/274")],
    realty: [leg("Estate Agents Act 1979 s.3", "ukpga/1979/38/section/3")],
    finAdvice: [leg("FSMA 2000 s.19", "ukpga/2000/8/section/19"), leg("RAO 2001 art.53", "uksi/2001/544/article/53")],
  },
  de: {
    audit: [gii("HGB § 319", "hgb/__319")],
    litigation: [gii("ZPO § 78", "zpo/__78"), gii("ZPO § 79", "zpo/__79")],
    realty: [gii("GewO § 34c", "gewo/__34c")],
    insSales: [gii("GewO § 34d", "gewo/__34d")],
    finAdvice: [gii("GewO § 34f", "gewo/__34f"), gii("GewO § 34h", "gewo/__34h")],
    patent: [gii("PatAnwO § 3", "patanwo/__3"), gii("RDG § 3", "rdg/__3")],
    taxFiling: [gii("StBerG § 2", "stberg/__2"), gii("StBerG § 3", "stberg/__3"), gii("StBerG § 6", "stberg/__6")],
    taxAdvice: [gii("StBerG § 2", "stberg/__2"), gii("StBerG § 3", "stberg/__3")],
    bookkeeping: [gii("StBerG § 6", "stberg/__6")],
    payroll: [gii("StBerG § 6", "stberg/__6")],
  },
  es: {
    taxFiling: [{ label: "Ley 58/2003 General Tributaria art. 46", url: "https://www.boe.es/buscar/act.php?id=BOE-A-2003-23186#a46" }, { label: "Ley 58/2003 General Tributaria art. 92", url: "https://www.boe.es/buscar/act.php?id=BOE-A-2003-23186#a92" }],
  },
  cn: {
    taxFiling: [{ label: "税收征收管理法 第八十九条", url: "https://fgk.chinatax.gov.cn/zcfgk/c100009/c5195081/content.html" }, CN58],
    taxAdvice: [CN58],
  },
  tw: {
    taxFiling: [moj("記帳士法 第13條", "G0340110", 13), moj("會計師法 第39條", "G0400067", 39), moj("會計師法 第69條", "G0400067", 69)],
    taxAdvice: [moj("記帳士法 第13條", "G0340110", 13), moj("會計師法 第39條", "G0400067", 39)],
    audit: [moj("會計師法 第39條", "G0400067", 39), moj("會計師法 第69條", "G0400067", 69)],
    bookkeeping: [moj("記帳士法 第13條", "G0340110", 13)],
  },
  sg: {
    taxFiling: [ACRA_PA],
    audit: [{ label: "Accountants Act 2004", url: "https://sso.agc.gov.sg/Act/AA2004" }, ACRA_PA],
    bookkeeping: [ACRA_PA],
  },
  ca: {
    taxFiling: [{ label: "CRA Representative authorization", url: "https://www.canada.ca/en/revenue-agency/services/tax/representative-authorization.html" }, { label: "CRA EFILE for electronic filers", url: "https://www.canada.ca/en/revenue-agency/services/e-services/digital-services-individuals/efile-electronic-filers.html" }],
    visa: [{ label: "IRPA s.91", url: "https://laws-lois.justice.gc.ca/eng/acts/i-2.5/section-91.html" }, { label: "IRCC Learn about representatives", url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/immigration-citizenship-representative/learn-about-representatives.html" }],
  },
  au: {
    taxFiling: [AU_TASA],
    taxAdvice: [AU_TASA],
    audit: [{ label: "Corporations Act 2001", url: "https://www.legislation.gov.au/C2004A00818/latest/text" }],
    bookkeeping: [AU_TASA],
    visa: [{ label: "Migration Act 1958", url: "https://www.legislation.gov.au/C1958A00062/latest/text" }],
  },
};
export const sourcesFor = (c: CountryId, t: TaskId): Source[] => SOURCES[c]?.[t] ?? [];

/**
 * 맡기기 전에 "진짜 등록자인지" 확인하는 공식 명부 (2026-12-16, 세운 "불편 해결·공익·수익").
 * 규칙: 감독기관·법정 등록 단체가 운영하는 명부만, 직접 열어 본 주소만 적어요. 민간 소개 사이트는 넣지 않아요.
 */
export type Register = { c: CountryId; tasks: TaskId[]; name: string; by: string; url: string; checked: string };
export const REGISTERS: Register[] = [
  { c: "kr", tasks: ["litigation"], name: "변호사 검색", by: "대한변호사협회", url: "https://www.koreanbar.or.kr/pages/search/search1.asp", checked: "2026-12-16" },
  { c: "kr", tasks: ["litigation"], name: "변호사 징계내역", by: "대한변호사협회", url: "https://www.koreanbar.or.kr/pages/discipline/list.asp", checked: "2026-12-16" },
  { c: "kr", tasks: ["taxFiling", "taxAdvice"], name: "세무사 찾기", by: "한국세무사회", url: "https://www.kacta.or.kr/kacpta_view/kac_search/taxaccountant_n.asp", checked: "2026-12-16" },
  { c: "kr", tasks: ["realty"], name: "부동산 중개업 조회", by: "국토교통부 브이월드(전국 지자체 등록 정보)", url: "https://www.vworld.kr/dtld/broker/dtld_list_s001.do", checked: "2026-12-16" },
  { c: "kr", tasks: ["finAdvice"], name: "제도권 금융회사 조회", by: "금융감독원 금융소비자 포털 파인", url: "https://fine.fss.or.kr/fine/fncco/systemFncCo/list.do?menuNo=900038", checked: "2026-12-16" },
  { c: "jp", tasks: ["taxFiling", "taxAdvice"], name: "税理士情報検索サイト", by: "日本税理士会連合会", url: "https://www.zeirishikensaku.jp/", checked: "2026-12-16" },
  { c: "jp", tasks: ["litigation"], name: "弁護士検索", by: "日本弁護士連合会", url: "https://member.nichibenren.or.jp/general_search", checked: "2026-12-16" },
  { c: "jp", tasks: ["realty"], name: "宅地建物取引業者 検索", by: "国土交通省", url: "https://etsuran2.mlit.go.jp/TAKKEN/", checked: "2026-12-16" },
  { c: "jp", tasks: ["finAdvice"], name: "免許・許可・登録等を受けている事業者一覧", by: "金融庁", url: "https://www.fsa.go.jp/menkyo/menkyo.html", checked: "2026-12-16" },
  { c: "us", tasks: ["finAdvice"], name: "Investment Adviser Public Disclosure", by: "SEC", url: "https://adviserinfo.sec.gov/", checked: "2026-12-16" },
  { c: "us", tasks: ["finAdvice"], name: "BrokerCheck", by: "FINRA", url: "https://brokercheck.finra.org/", checked: "2026-12-16" },
  { c: "uk", tasks: ["litigation", "registry"], name: "Solicitors Register", by: "Solicitors Regulation Authority", url: "https://www.sra.org.uk/consumers/register/", checked: "2026-12-16" },
  { c: "uk", tasks: ["finAdvice"], name: "Financial Services Register", by: "Financial Conduct Authority", url: "https://register.fca.org.uk/s/", checked: "2026-12-16" },
  { c: "de", tasks: ["litigation"], name: "Bundesweites Amtliches Anwaltsverzeichnis", by: "Bundesrechtsanwaltskammer", url: "https://bravsearch.bea-brak.de/bravsearch/", checked: "2026-12-16" },
  { c: "us", tasks: ["patent"], name: "Patent Practitioner Finder", by: "USPTO Office of Enrollment and Discipline", url: "https://oedci.uspto.gov/OEDCI/", checked: "2026-12-16" },
  { c: "uk", tasks: ["visa"], name: "Find an immigration adviser", by: "GOV.UK (Immigration Advice Authority 등록 확인)", url: "https://www.gov.uk/find-an-immigration-adviser", checked: "2026-12-16" },
  { c: "ca", tasks: ["visa"], name: "Find an Immigration Consultant", by: "College of Immigration and Citizenship Consultants", url: "https://college-ic.ca/protecting-the-public/find-an-immigration-consultant", checked: "2026-12-16" },
  { c: "au", tasks: ["taxFiling", "taxAdvice"], name: "TPB Register", by: "Tax Practitioners Board", url: "https://www.tpb.gov.au/public-register", checked: "2026-12-16" },
  { c: "au", tasks: ["visa"], name: "Search for registered migration agents", by: "OMARA", url: "https://portal.mara.gov.au/search-the-register-of-migration-agents/", checked: "2026-12-16" },
  { c: "de", tasks: ["insSales", "finAdvice"], name: "Vermittlerregister", by: "DIHK (Versicherungs- und Finanzanlagenvermittler)", url: "https://www.vermittlerregister.info/", checked: "2026-12-16" },
];
export const registersFor = (c: CountryId, t: TaskId) => REGISTERS.filter((r) => r.c === c && r.tasks.includes(t));

/**
 * 「맡긴 뒤 문제가 생기면」 (2026-12-16). 세운 요청: "시민들의 실제 불편함과 전문가들의 실제 불편함을 해결".
 * 왜: 한국소비자원에 들어온 법률서비스 피해 구제 신청은 사건 방치, 상담과 다른 계약, 보수 분쟁이 많았다(법률신문 보도, AFTER_HIRE_WHY).
 * 법령 원문이나 기관 쪽에서 직접 읽은 창구만 적어요. tasks가 비면 그 나라의 모든 일에 보여요.
 */
export type AfterHire = { c: CountryId; tasks: TaskId[]; name: string; by: string; url: string; what: string; checked: string; cite?: Source; channels?: Channel[] };
export const AFTER_HIRE_WHY: Source = { label: "법률신문 2026 보도: 한국소비자원 법률서비스 피해 구제 신청 유형", url: "https://www.lawtimes.co.kr/news/articleView.html?idxno=216090" };
export const AFTER_HIRE: AfterHire[] = [
  { c: "kr", tasks: ["litigation"], name: "수임료 분쟁 조정 신청", by: "각 지방변호사회 분쟁조정위원회", url: "https://www.koreanbar.or.kr/pages/introduce/role_5.asp", what: "착수금·성공보수 같은 수임료 다툼은 의뢰인이 지방변호사회에 조정을 신청할 수 있어요. 위원회가 양쪽을 조사해 조정안을 권고해요.", checked: "2026-12-16" },
  { c: "kr", tasks: ["litigation"], name: "징계개시 청원", by: "소속 지방변호사회장 → 대한변호사협회장", url: "https://www.law.go.kr/법령/변호사법/제97조의3", what: "의뢰인과 그 가족은 맡긴 변호사에게 징계 사유가 있으면 소속 지방변호사회장에게 징계개시 신청을 청원할 수 있어요. 기각되거나 3개월이 지나도 결정이 없으면 대한변호사협회장에게 다시 청원해요.", checked: "2026-12-16", cite: krLaw("변호사법", "제97조의3"),
    channels: [{ kind: "related", label: "변호사 징계내역 보기", url: "https://www.koreanbar.or.kr/pages/discipline/list.asp" }] },
  { c: "kr", tasks: [], name: "1372소비자상담센터", by: "공정거래위원회", url: "https://www.ccn.go.kr/", what: "돈을 내고 맡긴 서비스로 피해를 입었으면 전화나 인터넷으로 소비자 상담을 신청해요. 상담 사례와 소비자 분쟁 해결 기준도 찾아볼 수 있어요.", checked: "2026-12-16",
    channels: [
      { kind: "phone", label: "국번 없이 1372", note: "통화료는 거는 사람이 내요" },
      { kind: "online", label: "인터넷 상담신청", url: "https://www.ccn.go.kr/contents/view.ccn?gSiteCode=2&gMenuCode=3&nMenuCode=54" },
      { kind: "related", label: "손말이음센터(청각·언어 장애인 중계)", url: "https://107.relaycall.or.kr/user/main" },
    ] },
];
export const afterHireFor = (c: CountryId, t: TaskId) => (CELLS[c]?.[t] ? AFTER_HIRE.filter((r) => r.c === c && (r.tasks.length === 0 || r.tasks.includes(t))) : []);

/**
 * 「법원이 그은 선」 (2026-12-16). 전문가의 실제 불편: 자격 사이 경계를 넘어 형사 처벌까지 가는 일.
 * 판례 원문(국가법령정보센터)에서 판시사항을 직접 읽은 것만 적어요.
 */
export type Boundary = { c: CountryId; tasks: TaskId[]; court: string; date: string; caseNo: string; url: string; ko: string; checked: string };
export const BOUNDARY: Boundary[] = [
  { c: "kr", tasks: ["labor", "litigation"], court: "대법원", date: "2022-01-13", caseNo: "2015도6329", url: "https://www.law.go.kr/판례/(2015도6329)", checked: "2026-12-16",
    ko: "근로감독관에게 처벌을 구하는 고소·고발장을 대신 써서 내거나, 그걸 위한 법률상담을 하는 일은 공인노무사 직무가 아니에요. 고소당한 쪽이 수사 단계에서 내는 답변서를 대신 써 주는 일도 마찬가지예요. 이런 일은 변호사 영역이라 노무사가 돈을 받고 하면 변호사법 위반이 될 수 있어요." },
  { c: "kr", tasks: ["labor", "litigation"], court: "대법원", date: "2022-01-13", caseNo: "2015도6326", url: "https://www.law.go.kr/판례/(2015도6326)", checked: "2026-12-16",
    ko: "근로감독관이 특별사법경찰관으로서 중대재해를 수사하는 절차는 원칙적으로 형사소송법 절차예요. 노무사가 노동 관계 법령을 넘어 수사 절차(형사소송법)까지 상담하면 직무 범위를 벗어난 것이 될 수 있어요." },
  { c: "kr", tasks: ["patent", "litigation"], court: "대법원", date: "2012-10-25", caseNo: "2010다108104", url: "https://www.law.go.kr/판례/(2010다108104)", checked: "2026-12-16",
    ko: "변리사가 법원에서 대리할 수 있는 소송은 특허심판원 심결에 대한 심결취소소송뿐이에요. 특허·상표 침해를 이유로 금지나 손해배상을 구하는 민사소송은 변리사가 대리할 수 없고, 변리사 이름으로 낸 상고는 부적법하다고 했어요." },
  { c: "kr", tasks: ["realty", "litigation"], court: "대법원", date: "2006-05-11", caseNo: "2003두14888", url: "https://www.law.go.kr/판례/(2003두14888)", checked: "2026-12-16",
    ko: "변호사의 일반 법률사무에 부동산 중개가 당연히 들어가지 않아요. 변호사라도 중개사무소를 열려면 중개사무소 개설등록 기준을 따라야 한다고 했어요(옛 부동산중개업법 때 판결이에요)." },
];
export const boundaryFor = (c: CountryId, t: TaskId) => (CELLS[c]?.[t] ? BOUNDARY.filter((r) => r.c === c && r.tasks.includes(t)) : []);

/**
 * "내 일을 직접 하기" 공식 창구 (2026-12-16). 본인이 직접 하거나 무료로 도움받는 정부·공공 창구만, 직접 열어 읽은 내용만 적어요.
 * what은 그 쪽에서 읽은 것만 쉬운 말로. 조건(소득 기준 등)은 읽은 그대로.
 */
/** 그 기관이 직접 운영하는 창구. 기관 쪽에서 읽은 것만 적어요. */
export type Channel = { kind: "phone" | "online" | "visit" | "chat" | "find" | "foreign" | "related"; label: string; url?: string; note?: string };
export const CHANNEL_KIND: Record<Channel["kind"], string> = { phone: "전화", online: "온라인 상담·접수", visit: "방문", chat: "채팅·AI", find: "가까운 곳 찾기", foreign: "외국어", related: "함께 운영" };
/** fee: 공식 누리집에 적힌 수수료(읽은 날 기준). lookalike: 사칭·대행 사이트 피해를 알린 공식 주의보. */
export type SelfHelp = { c: CountryId; tasks: TaskId[]; name: string; by: string; url: string; what: string; free: boolean; checked: string; channels?: Channel[]; fee?: string; lookalike?: Source };
/** 한국소비자원 피해예방주의보(2026-09-03): 1372 전자여행허가 상담 51건 중 35건이 대행 사이트, 수수료 과다 30건, 공식보다 최대 30배. */
export const ETA_WARN: Source = { label: "한국소비자원 피해예방주의보: 전자여행허가는 방문국 정부 공식 누리집에서 (2026-09-03)", url: "https://www.kca.go.kr/home/sub.do?menukey=4002&mode=view&no=1004556088" };
const ETA_WHAT = "비자 없이 여행 가기 전에 받는 전자여행허가는 본인이 공식 누리집이나 공식 앱에서 직접 신청해요. 검색 맨 위에 뜨는 대행 사이트는 공식 수수료의 몇 배를 받아요.";
export const SELF_HELP: SelfHelp[] = [
  { c: "us", tasks: ["visa"], name: "ESTA 공식 신청", by: "미국 세관국경보호청(CBP)", url: "https://esta.cbp.dhs.gov/esta", what: ETA_WHAT, free: false, fee: "USD 40.62", checked: "2026-12-16", lookalike: ETA_WARN },
  { c: "uk", tasks: ["visa"], name: "UK ETA 공식 신청", by: "GOV.UK (Home Office)", url: "https://www.gov.uk/eta", what: ETA_WHAT, free: false, fee: "£20", checked: "2026-12-16", lookalike: ETA_WARN },
  { c: "ca", tasks: ["visa"], name: "eTA 공식 신청", by: "캐나다 이민부(IRCC)", url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/eta/apply.html", what: ETA_WHAT, free: false, fee: "CAN$7", checked: "2026-12-16", lookalike: ETA_WARN,
    channels: [{ kind: "foreign", label: "한국어 안내", url: "https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/eta/apply-ko.html" }] },
  { c: "au", tasks: ["visa"], name: "Australian ETA 앱", by: "호주 내무부(Home Affairs)", url: "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/electronic-travel-authority-601", what: ETA_WHAT, free: false, fee: "AUD 20 (앱 사용 서비스 요금, 다른 요금 없음)", checked: "2026-12-16", lookalike: ETA_WARN },
  { c: "kr", tasks: ["visa"], name: "K-ETA 공식 신청 (한국에 오는 외국인)", by: "법무부 출입국·외국인정책본부", url: "https://www.k-eta.go.kr/", what: "비자 없이 한국에 오는 외국인은 K-ETA 누리집이나 K-ETA 앱에서만 신청해요. 고액 수수료를 받는 유사 대행·피싱 사이트를 누리집이 직접 경고해요. 한시 면제 국가는 누리집 공지를 보세요.", free: false, fee: "KRW 10,000", checked: "2026-12-16", lookalike: ETA_WARN },
  { c: "kr", tasks: ["taxFiling"], name: "홈택스", by: "국세청", url: "https://www.hometax.go.kr/", what: "본인 세금 신고와 연말정산 자료 조회, 소득금액증명 발급을 직접 해요.", free: true, checked: "2026-12-16",
    channels: [
      { kind: "phone", label: "국세상담센터 126", url: "https://call.nts.go.kr/", note: "국번 없이 126, 통화료는 거는 사람이 내요" },
      { kind: "find", label: "지방청·세무서 찾기", url: "https://www.nts.go.kr/nts/taxSrch/taxSrchPage.do?mi=6761" },
      { kind: "visit", label: "세무서 민원실 대기 인원 보기", url: "https://teht.hometax.go.kr/websquare/websquare.html?w2xPath=/ui/ca/e/c/UTECAECA05.xml" },
    ] },
  { c: "kr", tasks: ["litigation"], name: "전자소송포털", by: "대법원", url: "https://ecfs.scourt.go.kr/", what: "대리인 없이 본인 사건의 서류를 내고, 송달 문서와 사건 진행을 직접 확인해요.", free: true, checked: "2026-12-16" },
  { c: "kr", tasks: ["litigation", "labor"], name: "대한법률구조공단", by: "법무부 산하 공단", url: "https://www.klac.or.kr/", what: "전화·방문·화상·사이버 상담과 법률 서식, 「혼자하는 소송」 안내가 있어요.", free: true, checked: "2026-12-16",
    channels: [
      { kind: "phone", label: "132 법률상담 콜센터", url: "https://www.klac.or.kr/legalstruct/telephoneConsultation.do", note: "국번 없이 132, 해외 82-54-132, 평일 9:00~11:50·13:00~17:50, 통화료는 거는 사람이 내요" },
      { kind: "online", label: "사이버 상담", url: "https://www.klac.or.kr/legalstruct/cyberConsultation.do" },
      { kind: "visit", label: "방문 상담 예약", url: "https://www.klac.or.kr/legalstruct/visitingConsultation.do" },
      { kind: "online", label: "화상 상담 예약", url: "https://www.klac.or.kr/legalstruct/remoteConsultation.do" },
      { kind: "chat", label: "법률똑똑이(AI 질의응답)", url: "https://www.klac.or.kr/legalsmart/legalSmartGuide.do" },
      { kind: "find", label: "전국 사무소", url: "https://www.klac.or.kr/visit/mainOfficeList.do" },
      { kind: "related", label: "전자접수·혼자하는 소송", url: "https://support.klac.or.kr/" },
      { kind: "related", label: "주택·상가건물임대차분쟁조정위원회", url: "https://www.hldcc.or.kr/" },
    ] },
  { c: "jp", tasks: ["taxFiling"], name: "確定申告書等作成コーナー", by: "国税庁", url: "https://www.keisan.nta.go.jp/", what: "본인 확정신고서와 결산서를 국세청 작성 코너에서 직접 만들어요. 2026년분 코너는 2027년 1월 상순에 열 예정이에요.", free: true, checked: "2026-12-16" },
  { c: "jp", tasks: ["litigation", "registry", "labor"], name: "法テラス 無料法律相談", by: "日本司法支援センター", url: "https://www.houterasu.or.jp/site/soudan-tatekae/goriyounonagare.html", what: "수입과 자산이 기준 이하인 사람은 변호사·司法書士 무료 법률상담을 한 번에 30분, 같은 문제로 3번까지 받아요. 미리 예약해요.", free: true, checked: "2026-12-16",
    channels: [
      { kind: "phone", label: "法テラス・サポートダイヤル 0570-078374", url: "https://www.houterasu.or.jp/site/soudanmadoguchi-houseido/support-dial.html", note: "평일 9~21시, 토요일 9~17시" },
      { kind: "online", label: "メールで問い合わせ", url: "https://www.houterasu.or.jp/site/soudanmadoguchi-houseido/mail-form.html", note: "24시간 받아요" },
      { kind: "find", label: "お近くの法テラス", url: "https://www.houterasu.or.jp/chihoujimusho/index.html" },
      { kind: "foreign", label: "For Foreign Nationals", url: "https://www.houterasu.or.jp/site/foreign-nationals/" },
    ] },
  { c: "us", tasks: ["taxFiling"], name: "VITA / TCE", by: "IRS", url: "https://www.irs.gov/individuals/free-tax-return-preparation-for-qualifying-taxpayers", what: "기본 세금 신고서를 무료로 만들어 줘요. 대체로 소득이 약 70,244달러 이하인 사람, 장애가 있는 사람, 영어가 서툰 사람이 대상이고, TCE는 60세 이상을 도와요.", free: true, checked: "2026-12-16",
    channels: [
      { kind: "find", label: "VITA/TCE Locator Tool", url: "https://freetaxassistance.for.irs.gov/s/sitelocator" },
      { kind: "phone", label: "VITA/TCE 찾기 800-906-9887" },
      { kind: "phone", label: "AARP Tax-Aide(TCE) 찾기 888-227-7669", note: "1~4월" },
    ] },
  { c: "uk", tasks: ["taxFiling"], name: "File your Self Assessment tax return online", by: "HMRC (GOV.UK)", url: "https://www.gov.uk/log-in-file-self-assessment-tax-return", what: "자영업자나 임대 소득이 있는 사람은 Self Assessment 신고서를 온라인으로 직접 내요. 기한을 넘기면 벌금이 있어요.", free: true, checked: "2026-12-16" },
  { c: "ca", tasks: ["taxFiling"], name: "Free tax clinics (CVITP)", by: "Canada Revenue Agency", url: "https://www.canada.ca/en/revenue-agency/services/tax/individuals/community-volunteer-income-tax-program.html", what: "소득이 많지 않고 세금 상황이 단순한 사람은 지역 무료 세무 클리닉에서 자원봉사자가 신고서를 만들어 줘요. 퀘벡은 ITAVP예요.", free: true, checked: "2026-12-16",
    channels: [
      { kind: "find", label: "무료 세무 클리닉 찾기", url: "https://apps.cra-arc.gc.ca/ebci/oecv/external/prot/startClinicSearch.action?request_locale=en_CA" },
      { kind: "phone", label: "개인 세금 상담 1-800-959-8281", url: "https://www.canada.ca/en/revenue-agency/corporate/contact-information.html", note: "유콘·노스웨스트·누나부트는 1-866-426-1527, 캐나다·미국 밖에서는 1-613-940-8495 수신자 부담" },
      { kind: "phone", label: "청각장애인 문자 전화(TTY) 1-800-267-7622", url: "https://www.canada.ca/en/revenue-agency/corporate/contact-information.html" },
      { kind: "chat", label: "CRA 계정 안 실시간 채팅", url: "https://www.canada.ca/en/revenue-agency/corporate/contact-information/online-chat.html", note: "평일 오전 8시~오후 8시(미국 동부 시간)" },
    ] },
  { c: "au", tasks: ["taxFiling"], name: "How to lodge your tax return", by: "Australian Taxation Office", url: "https://www.ato.gov.au/individuals-and-families/your-tax-return/how-to-lodge-your-tax-return", what: "myTax로 온라인에서 직접 내거나, 종이 신고서로 내거나, 등록한 세무 대리인에게 맡기는 방법을 골라요.", free: true, checked: "2026-12-16" },
  { c: "es", tasks: ["taxFiling"], name: "Campaña de Renta (Renta WEB)", by: "Agencia Tributaria", url: "https://sede.agenciatributaria.gob.es/Sede/Renta.html", what: "소득세 신고서 초안을 Renta WEB에서 직접 확인하고 내요. 가상 도우미와 상담 채팅도 있어요. 2025년분 신고는 2026년 4월 8일에 시작했어요.", free: true, checked: "2026-12-16" },
  { c: "tw", tasks: ["taxFiling"], name: "財政部電子申報繳稅服務網", by: "財政部", url: "https://tax.nat.gov.tw/", what: "종합소득세를 5월 1일부터 6월 1일 사이에 온라인으로 직접 신고하고, 세액 시산 서비스도 써요. 외국인용 신고도 있어요.", free: true, checked: "2026-12-16" },
  { c: "de", tasks: ["taxFiling"], name: "ELSTER", by: "Finanzverwaltung (온라인 세무서)", url: "https://www.elster.de/eportal/start", what: "계정을 만들고 세금 신고를 온라인으로 직접 내요. 인쇄와 우편이 필요 없어요.", free: true, checked: "2026-12-16" },
];
export const selfHelpFor = (c: CountryId, t: TaskId) => SELF_HELP.filter((r) => r.c === c && r.tasks.includes(t));

export const cell = (c: CountryId, t: TaskId): Cell | undefined => CELLS[c][t];
export const statusOf = (c: CountryId, t: TaskId): Status | "none" => CELLS[c][t]?.s ?? "none";
export const filledCount = (c?: CountryId) => (c ? Object.keys(CELLS[c]).length : COUNTRIES.reduce((n, x) => n + Object.keys(CELLS[x.id]).length, 0));
export const totalCells = COUNTRIES.length * TASKS.length;
export const FROM_LABEL: Record<ReadFrom, string> = {
  new: `${SCOPE_AS_OF}에 원문·공식 안내를 읽음`,
  pack: "나라별 세무 자료에서 검증해 쓰는 값",
  kr: "한국 법령 길잡이 자료",
};

// 공식 자료로 확인한 문구만 둔다. 2026-12-26 확인.
export const SOURCES = {
  ftc: { label: "공정위 2026-12-16 수사 의뢰 발표", url: "https://eiec.kdi.re.kr/policy/materialView.do?num=291459" },
  google: { label: "구글 검색 센터 안내", url: "https://developers.google.com/search/docs/fundamentals/do-i-need-seo?hl=ko" },
  mss: { label: "중소벤처기업부 2026-11-16 안내", url: "https://www.korea.kr/multi/mediaNewsView.do?newsId=148975707" },
  kiaf: { label: "한국인터넷광고재단 신고 안내", url: "https://www.kiaf.kr/new/bbs/content.php?co_id=dec_budang" },
  kakao: { label: "카카오비즈니스 피해 예방 안내", url: "https://kakaobusiness.gitbook.io/main/ad/ads-safety/user-guard/adspolicy/damage" },
} as const

export const SAYINGS: { id: string; heard: string; reply: string; why: string; source: keyof typeof SOURCES }[] = [
  {
    id: "first", heard: "AI 검색 1위로 만들어 드려요",
    reply: "그 1위, 어디서요? 어느 AI에 뭐라고 물었을 때인지 문자로 보내 주세요.",
    why: "같은 질문을 해도 AI마다 먼저 말하는 가게가 달라요. 구글도 검색 1위를 보장할 수 있는 업체는 없다고 안내해요.", source: "google",
  },
  {
    id: "official", heard: "구글·네이버 공식 업체예요",
    reply: "회사 이름과 담당자 이름을 문자로 보내 주세요. 제가 고객센터에 물어볼게요.",
    why: "수사 의뢰된 업체 가운데 구글 광고 담당자라며 ‘공식 파트너’ 명함을 보여 준 곳이 있었어요.", source: "ftc",
  },
  {
    id: "government", heard: "정부 지원 대상에 뽑히셨어요",
    reply: "어느 기관, 무슨 사업이에요? 공고 주소를 보내 주세요.",
    why: "지원 사업에 뽑혔다는 전화로 시작하는 광고대행 사기를 정부가 따로 주의하라고 했어요.", source: "mss",
  },
  {
    id: "cheap", heard: "한 달에 만 원대예요",
    reply: "몇 달 계약이고, 오늘 빠져나가는 돈은 모두 얼마예요?",
    why: "월 1만 1천 원이라더니 196만 원을 한 번에 결제한 사례가 있었어요.", source: "ftc",
  },
  {
    id: "refund", heard: "매출 안 오르면 전액 돌려드려요",
    reply: "그 말을 계약서에 그대로 적어 주세요. 기준 금액과 날짜도요.",
    why: "말로 한 매출 약속을 계약서에 넣지 않는 것은 신고 센터가 적어 둔 대표 피해예요.", source: "kiaf",
  },
  {
    id: "card", heard: "카드 번호만 불러 주세요",
    reply: "전화로는 카드 번호를 안 드려요. 끊을게요.",
    why: "정부는 계약 전에 결제 정보를 먼저 주지 말라고 해요. 동의 없이 결제한 업체가 수사 의뢰됐어요.", source: "ftc",
  },
]

/** AI가 자주 인용하는 곳 가운데 사장님이 돈 내지 않고 직접 고칠 수 있는 곳. */
export const OWN_PAGES: { match: RegExp; name: string; where: string; url: string }[] = [
  { match: /^(map|place|m\.place|pcmap\.place)\.naver\.com$/, name: "네이버 지도", where: "네이버 스마트플레이스", url: "https://smartplace.naver.com/" },
  { match: /blog\.naver\.com$/, name: "네이버 블로그", where: "내 가게 블로그", url: "https://section.blog.naver.com/" },
  { match: /(^|\.)google\.(com|co\.kr)$/, name: "구글 지도", where: "구글 비즈니스 프로필", url: "https://business.google.com/" },
  { match: /(place\.map|map)\.kakao\.com$/, name: "카카오맵", where: "카카오맵 매장 관리", url: "https://mapstore.kakao.com/" },
  { match: /(^|\.)daangn\.com$/, name: "당근", where: "당근 비즈프로필", url: "https://business.daangn.com/" },
  { match: /(^|\.)instagram\.com$/, name: "인스타그램", where: "내 가게 계정", url: "https://www.instagram.com/" },
]
export const ownPage = (domain: string) => OWN_PAGES.find((p) => p.match.test(domain))

const hasBatchim = (word: string) => {
  const code = word.charCodeAt(word.length - 1) - 0xac00
  return code >= 0 && code < 11172 && code % 28 > 0
}
export const josa = (word: string, withBatchim: string, without: string) => word + (hasBatchim(word) ? withBatchim : without)

export const slugOf = (p: { trade: string; region: string }) => `${p.trade.split("-").at(-1)}-${p.region}`

export const GENRANK = "https://www.genrank.com/ko-kr"
export const genrankPage = (p: { trade: string; region: string }) => `${GENRANK}/c/${p.trade}/r/${p.region}`
/** 한국 화면에 뜨는 이름으로 바꾼다. 목록에 없는 AI는 GenRank가 준 이름 그대로. */
const AI_KO: Record<string, string> = { "Naver AI Briefing": "네이버 AI 브리핑", "Naver AI Tab": "네이버 AI 탭", "Google AI Overviews": "구글 AI 개요", "GPT-6 Luna": "챗GPT 모델 GPT-6 Luna" }
export const aiName = (name: string) => AI_KO[name] ?? name
export const dateKo = (iso: string) => { const [, m, d] = iso.split("-").map(Number); return `${m}월 ${d}일` }

/** 동네 쪽 첫 문장. 이번 주 표에서 바로 읽은 사실만 말한다. */
export function headline(p: { regionName: string; tradeName: string; facts: { answered: number; distinct: number; topName: string | null; topCount: number } }) {
  const { answered, distinct, topName, topCount } = p.facts
  if (answered < 2) return `이번 주에는 ${josa(p.tradeName, "을", "를")} 콕 집어 말한 AI가 거의 없었어요.`
  if (distinct === answered) return `AI ${answered}곳이 가장 먼저 말한 ${josa(p.tradeName, "이", "가")} 모두 달랐어요.`
  if (distinct === 1) return `이번 주에는 AI ${answered}곳이 모두 ‘${topName}’부터 말했어요. 다음 주에도 같을지는 아무도 약속할 수 없어요.`
  return `AI ${answered}곳이 가장 먼저 말한 ${josa(p.tradeName, "이", "가")} ${distinct}곳이나 돼요. 가장 많이 겹친 곳도 AI ${topCount}곳뿐이에요.`
}

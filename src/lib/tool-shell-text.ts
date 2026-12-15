// ToolShell 화면 문구 다듬기 (2026-12-15). 검색용 제목·설명 원문은 그대로 두고 화면에서만 쓴다.

/** "짧은 이름 — 검색용 꼬리"를 화면 H1(짧은 이름)과 부제로 나눈다. */
export function splitToolTitle(title: string, shortTitle?: string): { head: string; sub?: string } {
  if (shortTitle) {
    const rest = title.startsWith(shortTitle) ? title.slice(shortTitle.length).replace(/^\s*[—–:|-]\s*/, '').trim() : '';
    return rest ? { head: shortTitle, sub: rest } : { head: shortTitle };
  }
  const m = title.match(/^(.{2,}?)\s+[—–]\s+(.+)$/);
  if (!m) return { head: title };
  return { head: m[1].trim(), sub: m[2].trim() };
}

const BASIS_LABEL: Record<string, (y: string) => string> = {
  ko: (y) => (y ? `${y}년 요율 기준` : '요율 기준'),
  en: (y) => (y ? `${y} rates` : 'Rates used'),
  ja: (y) => (y ? `${y}年の料率` : '料率'),
  zh: (y) => (y ? `${y}年费率` : '费率'),
  fr: (y) => (y ? `Taux ${y}` : 'Taux utilisés'),
  es: (y) => (y ? `Tasas ${y}` : 'Tasas usadas'),
};

/**
 * 설명 안에서 퍼센트가 2개 이상 든 첫 괄호를 떼어 배지로 보낸다.
 * 괄호 하나에 요율 하나("(6.50%)")는 짧아서 그대로 둔다.
 */
export function foldRates(description: string, locale: string): { text: string; rates?: string; label?: string } {
  const re = /\s?[(（]([^()（）]*)[)）]/g;
  for (const m of description.matchAll(re)) {
    const inner = m[1];
    if ((inner.match(/\d[\d.,]*\s?%/g) ?? []).length < 2) continue;
    const text = (description.slice(0, m.index) + description.slice(m.index! + m[0].length)).replace(/\s{2,}/g, ' ').trim();
    const year = description.match(/20\d\d/)?.[0] ?? '';
    const label = (BASIS_LABEL[locale] ?? BASIS_LABEL.ko)(year);
    return { text, rates: inner.trim(), label };
  }
  return { text: description };
}

// 2026-11-11: Grok Build 그림(도구 아이콘 154·묶음 공유 이미지 10)을 경로로만 찾는다. 그림이 없는 도구는 undefined.
import toolArt from './tool-art.json';
import { utilityCatalog } from './utility-catalog';

const icons = new Set<string>(toolArt.icons);
const groupOg = new Set<string>(toolArt.groupOg);

/** /ko/loan-calculator/ → loan-calculator */
export function toolSlugFromPath(pathname: string): string | undefined {
  const parts = pathname.split('/').filter(Boolean);
  return parts.length >= 2 ? parts[1] : undefined;
}

export function toolIcon(slug: string | undefined): string | undefined {
  return slug && icons.has(slug) ? `/images/tool-icons/${slug}.webp` : undefined;
}

// 2026-12-14: 시즌 허브처럼 공유가 많은 쪽은 묶음 그림 대신 자기 공유 이미지를 써요(public/images/og/<slug>.jpg).
// 2026-12-29: 1월 대표 3쪽(연말정산·자동차세 연납·2027 청년 혜택)은 소셜에서 도구로 보낼 때 숫자가 보이는 그림을 써요.
const ownOg = new Set<string>(['year-end-settlement-preview-2026', 'auto-tax-calculator', 'kkok-2027-youth']);

export function toolOgImage(slug: string | undefined): string | undefined {
  if (slug && ownOg.has(slug)) return `https://tools.oiyo.net/images/og/${slug}.jpg`;
  const group = utilityCatalog.find((t) => t.slug === slug)?.group;
  return group && groupOg.has(group) ? `https://tools.oiyo.net/images/og/tools-${group}.jpg` : undefined;
}

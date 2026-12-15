// AI 비서가 읽는 가족용 상금헌터 지시문. 빌드할 때 후보 표를 넣는다(noindex, 사이트맵 제외는 _headers·astro.config).
import type { APIRoute } from "astro";
import { kstToday, prizeGuideMarkdown } from "../../lib/family-guide";

export const GET: APIRoute = () =>
  new Response(prizeGuideMarkdown(kstToday()), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });

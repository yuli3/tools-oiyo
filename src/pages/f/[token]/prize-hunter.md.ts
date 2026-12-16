// 가족용 공모전 후보 목록(자료만, 지시문 아님). 주소의 [token] 은 Pages 환경변수 FAMILY_TOKEN (저장소에 없음).
import type { APIRoute } from "astro";
import { familyPaths, kstToday, prizeGuideMarkdown } from "../../../lib/family-guide";

export const getStaticPaths = familyPaths;
export const GET: APIRoute = ({ params }) =>
  new Response(prizeGuideMarkdown(kstToday(), params.token!), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });

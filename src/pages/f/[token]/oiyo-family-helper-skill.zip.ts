// Claude 스킬 zip. 가족 주소가 들어가므로 빌드할 때 만든다(공개 /downloads/ 에 두지 않는다).
import type { APIRoute } from "astro";
import { strToU8, zipSync } from "fflate";
import { familyPaths, skillMarkdown } from "../../../lib/family-guide";

export const getStaticPaths = familyPaths;
export const GET: APIRoute = ({ params }) => {
  const zip = zipSync({ "oiyo-family-helper/SKILL.md": strToU8(skillMarkdown(params.token!)) });
  return new Response(zip, { headers: { "Content-Type": "application/zip" } });
};

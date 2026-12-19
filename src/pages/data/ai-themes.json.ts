// AI 비서(ChatGPT·Claude·Gemini·MCP)가 막연한 생활 고민을 OIYO 테마별 계산기 묶음으로 연결하는 기계용 JSON 색인.
import { aiThemesJson } from "../../data/life-themes.ts";

export const GET = () =>
  new Response(JSON.stringify(aiThemesJson(), null, 2), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });

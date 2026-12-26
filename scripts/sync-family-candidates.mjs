// 가족용 상금헌터 후보 (2026-12-15). 세운: "가족들한테는 링크 주고 스킬만 설치하는 식. 셋업은 저절로."
// 원본은 company-brain projects/prize-hunter/candidates.md (Hermes contest-scout, 월·목). 이 스크립트는 그 표를
// src/data/family-prize-candidates.json 으로 옮긴다. 공개된 공모 정보만 담고 사람 정보는 없다.
// 쓰기: node scripts/sync-family-candidates.mjs <candidates.md> [out.json]
import { readFileSync, writeFileSync } from "node:fs";
import { existsSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/** "2027-01-01 (금)" · "12/24 (목)" · "12/26 (토) 무렵(…)" → "2027-01-01". 연도 없는 날짜는 그 절의 실행 연도.
 *  runMonth 를 주면 해 넘김을 본다: 12월 실행에 "1/5" 는 다음 해 1월 5일(2026-12-26 더함). */
export function parseDeadline(cell, runYear, runMonth) {
  const full = cell.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (full) return `${full[1]}-${full[2]}-${full[3]}`;
  const md = cell.match(/(\d{1,2})\/(\d{1,2})/);
  if (!md) return null;
  const year = runMonth && Number(md[1]) + 6 < runMonth ? Number(runYear) + 1 : runYear;
  return `${year}-${md[1].padStart(2, "0")}-${md[2].padStart(2, "0")}`;
}

/** 경품 설문 (2026-12-26). 원본 company-brain projects/prize-hunter/surveys.md (Hermes survey-scout, 월·목).
 *  가장 최근 실행 절의 표만 쓴다. 칸: 순위 | 마감 | 설문 | 경품 | 걸리는 시간 | 비고 | 링크. */
export function parseSurveys(md) {
  const items = [];
  let runDate = null;
  for (const line of md.split("\n")) {
    const h = line.match(/^## (\d{4})-(\d{2})-(\d{2}) 실행/);
    if (h) { if (runDate) break; runDate = `${h[1]}-${h[2]}-${h[3]}`; continue; }
    if (!runDate || !/^\| \d+ \|/.test(line)) continue;
    const cells = line.split("|").slice(1, -1).map((s) => s.trim());
    if (cells.length < 7) continue;
    const link = cells[6].match(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/);
    if (!link) continue;
    const deadline = parseDeadline(cells[1], runDate.slice(0, 4), Number(runDate.slice(5, 7)));
    if (!deadline) continue;
    items.push({ deadline, deadlineNote: cells[1].replace(/\s*(D-\d+|오늘)$/, ""), title: cells[2], prize: cells[3], minutes: cells[4], note: cells[5], site: link[1], url: link[2] });
  }
  return { updated: runDate ?? "", items };
}

export function parseCandidates(md) {
  const items = [];
  const seen = new Set();
  let runDate = null;
  for (const line of md.split("\n")) {
    const h = line.match(/^## (\d{4})-(\d{2})-(\d{2}) 실행/);
    if (h) { runDate = `${h[1]}-${h[2]}-${h[3]}`; continue; }
    if (!runDate || !/^\| (\d|\d{4}-)/.test(line)) continue;
    const cells = line.split("|").slice(1, -1).map((s) => s.trim());
    if (cells.length < 6) continue;
    const link = cells[4].match(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/);
    if (!link || seen.has(link[2])) continue;
    const deadline = parseDeadline(cells[0], runDate.slice(0, 4), Number(runDate.slice(5, 7)));
    if (!deadline) continue;
    seen.add(link[2]);
    items.push({ deadline, deadlineNote: cells[0], name: cells[1], prize: cells[2], field: cells[3], site: link[1], url: link[2], note: cells[5], found: runDate });
  }
  items.sort((a, b) => a.deadline.localeCompare(b.deadline) || a.name.localeCompare(b.name));
  const updated = items.reduce((m, i) => (i.found > m ? i.found : m), "");
  return { updated, items };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const src = process.argv[2];
  if (!src) { console.error("usage: node scripts/sync-family-candidates.mjs <candidates.md> [out.json]"); process.exit(2); }
  const out = resolve(process.argv[3] ?? resolve(root, "src/data/family-prize-candidates.json"));
  const data = parseCandidates(readFileSync(src, "utf8"));
  if (data.items.length === 0) { console.error("후보 0건: 원본 형식이 바뀌었는지 확인. 기존 파일은 그대로 둠."); process.exit(1); }
  // 같은 폴더의 surveys.md 가 있으면 경품 설문도 함께 옮긴다(Hermes 스크립트는 그대로 둬도 됨).
  const surveysPath = join(dirname(resolve(src)), "surveys.md");
  let surveys = { updated: "", items: [] };
  if (existsSync(surveysPath)) surveys = parseSurveys(readFileSync(surveysPath, "utf8"));
  else if (existsSync(out)) surveys = JSON.parse(readFileSync(out, "utf8")).surveys ?? surveys;
  writeFileSync(out, JSON.stringify({ ...data, surveys }, null, 1) + "\n");
  console.log(`family candidates: ${data.items.length}건, 갱신 ${data.updated} · 설문 ${surveys.items.length}건`);
}

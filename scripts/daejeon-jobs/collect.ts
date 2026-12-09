// 대전 공공일자리 수집기 (2026-12-09). GitHub Actions에서 하루 4번 돈다(.github/workflows/daejeon-jobs.yml).
// 클라우드 개발 환경에서는 정부 누리집이 막혀 있어 Actions(미국 IP)에서 돌린다. 0단계 시험에서 아래 출처는 열렸다.
// - robots.txt의 "*" 규칙을 지킨다. 출처마다 1~6쪽만, 요청 사이 1초 쉰다.
// - 한 출처가 실패하면 그 출처의 지난 공고를 그대로 두고 나머지만 갱신한다.
// 실행: node --experimental-strip-types scripts/daejeon-jobs/collect.ts [--fixtures 폴더] [--out public/data/daejeon-jobs.json]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { SOURCE_NAMES, classify, isJobTitle, mergeJobs, parseAlio, parseDaedeok, parseDjCity, parseGojobs, parseKoreaKr, parseNts, parseSaeolBoard, type Feed, type Job, type SourceId } from "../../src/lib/daejeon-jobs.ts";

const args = process.argv.slice(2);
const opt = (k: string) => {
  const i = args.indexOf(k);
  return i >= 0 ? args[i + 1] : undefined;
};
const OUT = opt("--out") ?? "public/data/daejeon-jobs.json";
const UA = "Mozilla/5.0 (compatible; OiyoJobsBot/1.0; +https://tools.oiyo.net/ko/daejeon-public-jobs/)";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const robotsCache = new Map<string, string[]>();
/** robots.txt에서 "User-agent: *" 묶음의 Disallow만 읽는다(Allow가 더 길면 허용). */
async function allowed(url: string): Promise<boolean> {
  const u = new URL(url);
  if (!robotsCache.has(u.origin)) {
    let rules: string[] = [];
    try {
      const res = await fetch(`${u.origin}/robots.txt`, { headers: { "user-agent": UA }, signal: AbortSignal.timeout(10000) });
      if (res.ok && (res.headers.get("content-type") ?? "").includes("text/plain")) {
        const lines = (await res.text()).split(/\r?\n/).map((l) => l.replace(/#.*/, "").trim());
        let inStar = false;
        let lastWasAgent = false;
        for (const l of lines) {
          const m = l.match(/^([a-z-]+)\s*:\s*(.*)$/i);
          if (!m) continue;
          const key = m[1].toLowerCase();
          if (key === "user-agent") {
            if (!lastWasAgent) inStar = false;
            if (m[2].trim() === "*") inStar = true;
            lastWasAgent = true;
            continue;
          }
          lastWasAgent = false;
          if (inStar && (key === "disallow" || key === "allow") && m[2]) rules.push(`${key === "allow" ? "+" : "-"}${m[2].trim()}`);
        }
      }
    } catch {
      rules = [];
    }
    robotsCache.set(u.origin, rules);
  }
  const path = u.pathname + u.search;
  let best = { len: -1, allow: true };
  for (const r of robotsCache.get(u.origin)!) {
    const p = r.slice(1).replace(/\*/g, "");
    const exactEnd = p.endsWith("$");
    const pp = exactEnd ? p.slice(0, -1) : p;
    const hit = exactEnd ? path === pp : path.startsWith(pp);
    if (hit && pp.length > best.len) best = { len: pp.length, allow: r[0] === "+" };
  }
  return best.allow;
}

async function get(url: string, init: { method?: string; body?: string } = {}): Promise<string> {
  if (!(await allowed(url))) throw new Error(`robots.txt가 막음: ${url}`);
  const res = await fetch(url, {
    method: init.method ?? "GET",
    body: init.body,
    headers: { "user-agent": UA, "accept-language": "ko-KR,ko;q=0.9", ...(init.body ? { "content-type": "application/x-www-form-urlencoded" } : {}) },
    redirect: "follow",
    signal: AbortSignal.timeout(25000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  const buf = new Uint8Array(await res.arrayBuffer());
  const head = new TextDecoder("latin1").decode(buf.slice(0, 2000));
  const enc = /charset=["']?(euc-kr|ks_c_5601)/i.test((res.headers.get("content-type") ?? "") + head) ? "euc-kr" : "utf-8";
  await sleep(1000);
  return new TextDecoder(enc).decode(buf);
}

type Raw = Parameters<typeof classify>[0];
interface Plan {
  id: SourceId;
  run: () => Promise<Raw[]>;
}

const pages = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
async function many(urls: string[], parse: (h: string) => Raw[], init?: (u: string) => { method?: string; body?: string }): Promise<Raw[]> {
  const out: Raw[] = [];
  for (const u of urls) {
    const got = parse(await get(u, init?.(u)));
    out.push(...got);
    if (!got.length) break;
  }
  return out;
}

const PLANS: Plan[] = [
  {
    id: "djcity",
    run: () => many(pages(6).map((p) => `https://www.daejeon.go.kr/drh/MediaList.do?notiType=NOTI_05&menuSeq=2563&pageIndex=${p}`), parseDjCity),
  },
  {
    id: "alio",
    run: async () => {
      const out: Raw[] = [];
      for (const p of pages(3)) {
        const got = parseAlio(await get("https://job.alio.go.kr/recruit.do", { method: "POST", body: `pageNo=${p}&location=R3012&ing=2&pageSet=50` }));
        out.push(...got);
        if (got.length < 50) break;
      }
      return out;
    },
  },
  {
    id: "gojobs",
    // 나라일터는 세션 쿠키가 있어야 검색 POST를 받는다. 목록을 한 번 열어 쿠키·폼 주소를 받은 뒤 채용지역 대전(30000)으로 검색한다.
    run: async () => {
      const base = "https://www.gojobs.go.kr/apmList.do?menuNo=401&mngrMenuYn=N&selMenuNo=400&upperMenuNo=";
      if (!(await allowed(base))) throw new Error("robots.txt가 막음");
      const first = await fetch(base, { headers: { "user-agent": UA }, signal: AbortSignal.timeout(25000) });
      const cookie = (first.headers.getSetCookie?.() ?? []).map((c) => c.split(";")[0]).join("; ");
      const html = await first.text();
      const action = html.match(/<form id="listForm"[^>]*action="([^"]+)"/)?.[1]?.replace(/&amp;/g, "&") ?? "/apmList.do?menuNo=401";
      const csrf = html.match(/name="_csrf"\s+value="([^"]*)"/)?.[1];
      const out: Raw[] = [];
      for (const p of pages(4)) {
        await sleep(1000);
        const body = new URLSearchParams({ menuNo: "401", selMenuNo: "400", mngrMenuYn: "N", searchJobsecode: "020", prgl: "apmList", serachAreaClassCd: "30000", searchWorkareacode: "30000", pageIndex: String(p), ...(csrf ? { _csrf: csrf } : {}) }).toString();
        const res = await fetch(new URL(action, "https://www.gojobs.go.kr/").toString(), { method: "POST", body, headers: { "user-agent": UA, cookie, referer: base, "content-type": "application/x-www-form-urlencoded" }, signal: AbortSignal.timeout(25000) });
        if (!res.ok) throw new Error(`HTTP ${res.status} 나라일터 검색`);
        const got = parseGojobs(await res.text());
        // 검색이 무시되고 전국 목록이 오면 기관 이름에 대전이 있는 것만 남긴다.
        const dj = got.filter((r) => /대전/.test(`${r.org} ${r.title}`));
        out.push(...(dj.length === got.length ? got : dj));
        if (got.length < 10) break;
      }
      return out;
    },
  },
  {
    id: "koreakr",
    // 지역 필터가 없어 최근 10쪽(약 200건)에서 기관·제목에 대전이 있는 것만 남긴다.
    run: async () => {
      const out: Raw[] = [];
      for (const p of pages(10)) out.push(...parseKoreaKr(await get(`https://www.korea.kr/archive/recruitInfoList.do?pageIndex=${p}`)));
      return out;
    },
  },
  {
    id: "junggu",
    run: () => many(pages(2).map((p) => `https://www.djjunggu.go.kr/prog/saeolGosi/GOSI_05/sub03_08/list.do?pageIndex=${p}`), (h) => parseSaeolBoard(h, "junggu", "https://www.djjunggu.go.kr/prog/saeolGosi/GOSI_05/sub03_08/list.do")),
  },
  {
    id: "seogu",
    run: () => many(pages(2).map((p) => `https://www.seogu.go.kr/prog/saeolGosi/05/kor/sub04_02_05/list.do?pageIndex=${p}`), (h) => parseSaeolBoard(h, "seogu", "https://www.seogu.go.kr/prog/saeolGosi/05/kor/sub04_02_05/list.do")),
  },
  {
    id: "daedeok",
    run: () => many(pages(2).map((p) => `https://www.daedeok.go.kr/dpt/dpt04/DPT040202_cmmBoardList.do?pageIndex=${p}`), parseDaedeok),
  },
  {
    id: "nts",
    run: () => many(pages(2).map((p) => `https://www.nts.go.kr/nts/na/ntt/selectNttList.do?mi=2206&bbsId=1122&currPage=${p}`), parseNts),
  },
];

async function main() {
  const prev: Feed | undefined = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : undefined;
  const sources: Feed["sources"] = [];
  const all: Job[] = [];
  for (const plan of PLANS) {
    const meta = SOURCE_NAMES[plan.id];
    try {
      const raws = await plan.run();
      const jobs = raws.filter((r) => isJobTitle(r.title)).map(classify);
      all.push(...jobs);
      sources.push({ id: plan.id, name: meta.name, url: meta.home, ok: true, count: jobs.length });
      console.log(`${plan.id}: ${raws.length}줄 → 일자리 ${jobs.length}건`);
    } catch (e) {
      const kept = prev?.jobs.filter((j) => j.source === plan.id) ?? [];
      all.push(...kept);
      const error = String((e as Error).message ?? e).slice(0, 200);
      sources.push({ id: plan.id, name: meta.name, url: meta.home, ok: false, count: kept.length, error });
      console.log(`${plan.id}: 실패 (${error}) — 지난 공고 ${kept.length}건 유지`);
    }
  }
  // 60일보다 오래된 공고는 버린다(마감 지난 공고는 화면에서 7일만 보인다).
  const cutoff = new Date(Date.now() - 60 * 86400000).toISOString().slice(0, 10);
  const jobs = mergeJobs(all.filter((j) => (j.applyEnd ?? j.postedAt) >= cutoff));
  const feed: Feed = { updatedAt: new Date().toISOString(), sources, jobs };
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, `${JSON.stringify(feed, null, 1)}\n`);
  console.log(`합계 ${jobs.length}건 → ${OUT}`);
  if (!sources.some((s) => s.ok && s.count > 0)) process.exitCode = 1;
}

main();

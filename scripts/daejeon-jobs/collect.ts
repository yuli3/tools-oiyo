// 공공일자리 수집기 (2026-12-09). GitHub Actions에서 하루 4번 돈다(.github/workflows/daejeon-jobs.yml).
// 처음엔 대전만, 같은 날 전국으로 넓혔다: 잡알리오·나라일터·정책브리핑은 전국을 읽어 근무 시도별로 나누고, 대전은 구청 게시판까지 더 읽는다.
// 결과: public/data/public-jobs/<시도코드>.json (+ etc.json = 근무지를 모르는 전국 공고, index.json = 시도별 건수)
// 클라우드 개발 환경에서는 정부 누리집이 막혀 있어 Actions(미국 IP)에서 돌린다. 0단계 시험에서 아래 출처는 열렸다.
// - robots.txt의 "*" 규칙을 지킨다. 출처마다 1~6쪽만, 요청 사이 1초 쉰다.
// - 한 출처가 실패하면 그 출처의 지난 공고를 그대로 두고 나머지만 갱신한다.
// 실행: node --experimental-strip-types scripts/daejeon-jobs/collect.ts [--out public/data/public-jobs]
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from "node:fs";
import { SIDO, type SidoCode } from "../../src/lib/kr-regions.ts";
import { homeOfOrg, setOrgHomes } from "../../src/lib/kr-org-homes.ts";
import {
  SOURCE_NAMES,
  classify,
  isJobTitle,
  mergeJobs,
  parseAlio,
  parseDaedeok,
  parseDjCity,
  parseGojobs,
  parseKoreaKr,
  stageOf,
  parseMpmApi,
  parseNts,
  parseNec,
  NEC_SITES,
  necListUrl,
  parseSaeolBoard,
  parseAlioDetail,
  parseGojobsDetail,
  withDetail,
  isOpen,
  type Feed,
  type Job,
  type SourceId,
} from "../../src/lib/daejeon-jobs.ts";

const args = process.argv.slice(2);
const opt = (k: string) => {
  const i = args.indexOf(k);
  return i >= 0 ? args[i + 1] : undefined;
};
const OUT = opt("--out") ?? "public/data/public-jobs";
const UA =
  "Mozilla/5.0 (compatible; OiyoJobsBot/1.0; +https://tools.oiyo.net/ko/public-jobs/)";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const robotsCache = new Map<string, string[]>();
/** robots.txt에서 "User-agent: *" 묶음의 Disallow만 읽는다(Allow가 더 길면 허용). */
async function allowed(url: string): Promise<boolean> {
  const u = new URL(url);
  if (!robotsCache.has(u.origin)) {
    let rules: string[] = [];
    try {
      const res = await fetch(`${u.origin}/robots.txt`, {
        headers: { "user-agent": UA },
        signal: AbortSignal.timeout(10000),
      });
      if (
        res.ok &&
        (res.headers.get("content-type") ?? "").includes("text/plain")
      ) {
        const lines = (await res.text())
          .split(/\r?\n/)
          .map((l) => l.replace(/#.*/, "").trim());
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
          if (inStar && (key === "disallow" || key === "allow") && m[2])
            rules.push(`${key === "allow" ? "+" : "-"}${m[2].trim()}`);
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
    if (hit && pp.length > best.len)
      best = { len: pp.length, allow: r[0] === "+" };
  }
  return best.allow;
}

async function get(
  url: string,
  init: { method?: string; body?: string; json?: boolean } = {},
): Promise<string> {
  if (!(await allowed(url))) throw new Error(`robots.txt가 막음: ${url}`);
  const res = await fetch(url, {
    method: init.method ?? "GET",
    body: init.body,
    headers: {
      "user-agent": UA,
      "accept-language": "ko-KR,ko;q=0.9",
      ...(init.body
        ? {
            "content-type": init.json
              ? "application/json"
              : "application/x-www-form-urlencoded",
          }
        : {}),
    },
    redirect: "follow",
    signal: AbortSignal.timeout(25000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  const buf = new Uint8Array(await res.arrayBuffer());
  const head = new TextDecoder("latin1").decode(buf.slice(0, 2000));
  const enc = /charset=["']?(euc-kr|ks_c_5601)/i.test(
    (res.headers.get("content-type") ?? "") + head,
  )
    ? "euc-kr"
    : "utf-8";
  await sleep(1000);
  return new TextDecoder(enc).decode(buf);
}

type Raw = Parameters<typeof classify>[0];
interface Plan {
  id: SourceId;
  run: () => Promise<Raw[]>;
}

const pages = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
async function many(
  urls: string[],
  parse: (h: string) => Raw[],
  init?: (u: string) => { method?: string; body?: string },
): Promise<Raw[]> {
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
    run: () =>
      many(
        pages(6).map(
          (p) =>
            `https://www.daejeon.go.kr/drh/MediaList.do?notiType=NOTI_05&menuSeq=2563&pageIndex=${p}`,
        ),
        parseDjCity,
      ),
  },
  {
    id: "alio",
    run: async () => {
      const out: Raw[] = [];
      // 근무지 칸이 있어 지역을 걸지 않고 진행 중 공고를 모두 읽는다(쪽당 50건, 많아야 40쪽).
      for (const p of pages(40)) {
        const got = parseAlio(
          await get("https://job.alio.go.kr/recruit.do", {
            method: "POST",
            body: `pageNo=${p}&ing=2&pageSet=50`,
          }),
        );
        out.push(...got);
        if (got.length < 50) break;
      }
      return out;
    },
  },
  {
    id: "gojobs",
    // 나라일터 검색(POST)은 브라우저 세션이 있어야 받아 줘서(400) 최근 공고 목록을 쪽마다 읽고 기관·제목으로 시도를 고른다.
    // 인사혁신처 공공취업정보 API 키(DATA_GO_KR_KEY, GitHub 비밀값)가 있으면 API로 최근 45일 등록 공고를 모두 읽는다(시군구 코드가 붙어 있음).
    run: async () => {
      const key = process.env.DATA_GO_KR_KEY;
      if (key) {
        const out: Raw[] = [];
        const day = (n: number) =>
          new Date(Date.now() + 9 * 3600000 - n * 86400000)
            .toISOString()
            .slice(0, 10);
        for (const p of pages(20)) {
          const url = `https://apis.data.go.kr/1760000/PblJobService/getList?serviceKey=${encodeURIComponent(key)}&pageNo=${p}&numOfRows=500&Begin_de=${day(45)}&End_de=${day(0)}`;
          const res = await fetch(url, {
            headers: { "user-agent": UA },
            signal: AbortSignal.timeout(30000),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status} 인사혁신처 API`);
          const xml = await res.text();
          const code = xml.match(/<resultCode>(\d+)<\/resultCode>/)?.[1];
          if (code && code !== "00")
            throw new Error(`인사혁신처 API 오류 ${code}`);
          const got = parseMpmApi(xml);
          // 45일 안에 등록됐어도 마감이 7일 넘게 지났거나 합격자 발표면 뺀다(화면은 지난 7일 마감까지만 보여 준다).
          const keepFrom = day(7);
          out.push(
            ...got.filter(
              (r) =>
                (!r.applyEnd || r.applyEnd >= keepFrom) &&
                stageOf(r.title) !== "결과",
            ),
          );
          if (got.length < 500) break;
          await sleep(500);
        }
        return out;
      }
      const out: Raw[] = [];
      const seen = new Set<string>();
      for (const p of pages(10)) {
        const got = parseGojobs(
          await get(
            `https://www.gojobs.go.kr/apmList.do?menuNo=401&mngrMenuYn=N&selMenuNo=400&upperMenuNo=&pageIndex=${p}`,
          ),
        );
        const fresh = got.filter((r) => !seen.has(r.idKey));
        if (!fresh.length) break;
        for (const r of fresh) seen.add(r.idKey);
        out.push(...fresh);
      }
      return out;
    },
  },
  {
    id: "koreakr",
    // 지역 필터가 없어 최근 30쪽을 읽고 기관·제목으로 시도를 고른다.
    run: async () => {
      const out: Raw[] = [];
      for (const p of pages(30))
        out.push(
          ...parseKoreaKr(
            await get(
              `https://www.korea.kr/archive/recruitInfoList.do?pageIndex=${p}`,
            ),
          ),
        );
      return out;
    },
  },
  {
    id: "junggu",
    run: () =>
      many(
        pages(2).map(
          (p) =>
            `https://www.djjunggu.go.kr/prog/saeolGosi/GOSI_05/sub03_08/list.do?pageIndex=${p}`,
        ),
        (h) =>
          parseSaeolBoard(
            h,
            "junggu",
            "https://www.djjunggu.go.kr/prog/saeolGosi/GOSI_05/sub03_08/list.do",
          ),
      ),
  },
  {
    id: "seogu",
    run: () =>
      many(
        pages(2).map(
          (p) =>
            `https://www.seogu.go.kr/prog/saeolGosi/05/kor/sub04_02_05/list.do?pageIndex=${p}`,
        ),
        (h) =>
          parseSaeolBoard(
            h,
            "seogu",
            "https://www.seogu.go.kr/prog/saeolGosi/05/kor/sub04_02_05/list.do",
          ),
      ),
  },
  {
    id: "daedeok",
    run: () =>
      many(
        pages(2).map(
          (p) =>
            `https://www.daedeok.go.kr/dpt/dpt04/DPT040202_cmmBoardList.do?pageIndex=${p}`,
        ),
        parseDaedeok,
      ),
  },
  {
    id: "nts",
    run: () =>
      many(
        pages(2).map(
          (p) =>
            `https://www.nts.go.kr/nts/na/ntt/selectNttList.do?mi=2206&bbsId=1122&currPage=${p}`,
        ),
        parseNts,
      ),
  },
  {
    id: "nec",
    // 17개 시도 선관위 누리집 공지사항(구·시·군 위원회 글 포함)을 2쪽씩. 공정선거지원단·기간제근로자 채용이 여기 올라온다.
    // 한 누리집이 실패해도 나머지는 읽는다. 모두 실패하면 출처 실패로 지난 공고를 유지한다.
    run: async () => {
      const out: Raw[] = [];
      let fails = 0;
      for (const s of NEC_SITES) {
        try {
          out.push(
            ...(await many(
              pages(2).map((p) => necListUrl(s.site, s.menuNo, p)),
              (h) => parseNec(h, s.site, s.sido),
            )),
          );
        } catch (e) {
          fails++;
          console.log(`nec ${s.site}: ${(e as Error).message}`);
        }
      }
      if (fails === NEC_SITES.length)
        throw new Error("선관위 누리집 모두 실패");
      return out;
    },
  },
];

/** ALIO 기관별 공시 목록의 소재지(addrCd)로 공공기관 본사 시도를 새로 읽는다. 실패하면 kr-org-homes.ts에 둔 목록을 쓴다. */
const ADDR: Record<string, SidoCode> = {
  서울특별시: "seoul",
  부산광역시: "busan",
  대구광역시: "daegu",
  인천광역시: "incheon",
  광주광역시: "gwangju-jeonnam",
  전라남도: "gwangju-jeonnam",
  전남광주통합특별시: "gwangju-jeonnam",
  대전광역시: "daejeon",
  울산광역시: "ulsan",
  세종특별자치시: "sejong",
  경기도: "gyeonggi",
  강원도: "gangwon",
  강원특별자치도: "gangwon",
  충청북도: "chungbuk",
  충청남도: "chungnam",
  전라북도: "jeonbuk",
  전북특별자치도: "jeonbuk",
  경상북도: "gyeongbuk",
  경상남도: "gyeongnam",
  제주특별자치도: "jeju",
};
async function refreshOrgHomes(): Promise<number> {
  const map: Partial<Record<SidoCode, string[]>> = {};
  let n = 0;
  for (const p of pages(30)) {
    const body = await get("https://alio.go.kr/organ/findOrganApbaList.json", {
      method: "POST",
      json: true,
      body: JSON.stringify({ apbaType: [], jidtDptm: [], area: [], pageNo: p }),
    });
    const list = (JSON.parse(body)?.data?.organList?.result ?? []) as {
      apbaNa?: string;
      addrCd?: string;
    }[];
    if (!list.length) break;
    for (const o of list) {
      const code = o.addrCd ? ADDR[o.addrCd] : undefined;
      if (!o.apbaNa || !code) continue;
      (map[code] ??= []).push(o.apbaNa);
      n += 1;
    }
  }
  if (n > 100) setOrgHomes(map);
  return n;
}

/** 잡알리오·나라일터 상세에서 인원·직렬을 읽는다. 지난번에 읽은 공고는 다시 읽지 않고, 한 번에 많아야 limit건. */
async function addDetails(
  jobs: Job[],
  prev: Job[],
  limit: number,
): Promise<Job[]> {
  const before = new Map(prev.filter((j) => j.detail).map((j) => [j.id, j]));
  const today = new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
  let fetched = 0;
  let failed = 0;
  const out: Job[] = [];
  for (const j of jobs) {
    const old = before.get(j.id);
    if (old) {
      out.push({
        ...j,
        detail: true,
        headcount: old.headcount,
        series: old.series,
        fields: old.fields ?? j.fields,
        empType: old.empType ?? j.empType,
      });
      continue;
    }
    const canRead =
      (j.source === "alio" || j.source === "gojobs") &&
      isOpen(j, today) &&
      fetched < limit &&
      failed < 5;
    if (!canRead) {
      out.push(j);
      continue;
    }
    try {
      fetched += 1;
      const html = await get(j.url);
      const d =
        j.source === "alio" ? parseAlioDetail(html) : parseGojobsDetail(html);
      out.push({ ...withDetail(j, d), detail: true });
    } catch {
      failed += 1;
      out.push(j);
    }
  }
  console.log(
    `상세: 새로 ${fetched}건 읽음(실패 ${failed}), 지난번 것 ${before.size}건 재사용`,
  );
  return out;
}

/** 지난번에 쓴 시도별 파일을 모두 읽어 한 목록으로(출처가 실패하면 그 출처의 지난 공고를 쓴다). */
function previous(): Job[] {
  if (!existsSync(OUT)) return [];
  const seen = new Map<string, Job>();
  for (const f of readdirSync(OUT)) {
    if (!f.endsWith(".json") || f === "index.json") continue;
    try {
      const feed = JSON.parse(readFileSync(`${OUT}/${f}`, "utf8")) as Feed;
      for (const j of feed.jobs)
        seen.set(j.id, { ...j, sidos: j.sidos ?? ["daejeon"] });
    } catch {
      /* 깨진 파일은 건너뜀 */
    }
  }
  return [...seen.values()];
}

async function main() {
  const prev = previous();
  try {
    console.log(`기관 본사: ALIO ${await refreshOrgHomes()}곳`);
  } catch (e) {
    console.log(
      `기관 본사: ALIO 목록 못 읽음 (${String(e).slice(0, 120)}) — 저장해 둔 목록 사용`,
    );
  }
  const sources: Feed["sources"] = [];
  const all: Job[] = [];
  for (const plan of PLANS) {
    const meta = SOURCE_NAMES[plan.id];
    try {
      const raws = await plan.run();
      const jobs = raws.filter((r) => isJobTitle(r.title)).map(classify);
      all.push(...jobs);
      sources.push({
        id: plan.id,
        name: meta.name,
        url: meta.home,
        ok: true,
        count: jobs.length,
      });
      console.log(`${plan.id}: ${raws.length}줄 → 일자리 ${jobs.length}건`);
    } catch (e) {
      const kept = prev.filter((j) => j.source === plan.id);
      all.push(...kept);
      const error = String((e as Error).message ?? e).slice(0, 200);
      sources.push({
        id: plan.id,
        name: meta.name,
        url: meta.home,
        ok: false,
        count: kept.length,
        error,
      });
      console.log(
        `${plan.id}: 실패 (${error}) — 지난 공고 ${kept.length}건 유지`,
      );
    }
  }
  // 60일보다 오래된 공고는 버린다(마감 지난 공고는 화면에서 7일만 보인다).
  const cutoff = new Date(Date.now() - 60 * 86400000)
    .toISOString()
    .slice(0, 10);
  const merged = mergeJobs(
    all.filter((j) => (j.applyEnd ?? j.postedAt) >= cutoff),
  ).map((j) => ({ ...j, home: homeOfOrg(j.org) }));
  // 세운 12-24 "인원수 직렬 직군": 목록에 없어서 공고 상세를 읽는다(처음 한 번만, 1초 간격).
  const jobs = await addDetails(merged, prev, Number(opt("--details") ?? 250));
  const updatedAt = new Date().toISOString();
  mkdirSync(OUT, { recursive: true });
  const counts: Record<string, number> = {};
  for (const region of [
    ...SIDO.map((s) => s.code),
    "etc" as const,
    "all" as const,
  ]) {
    const mine = jobs.filter((j) =>
      region === "all"
        ? true
        : region === "etc"
          ? j.sidos.length === 0
          : // 세운 12-24: 그 지역에 본사가 있는 기관의 공고도 그 지역 파일에 넣는다(화면에서 「본사」로 표시·거르기).
            j.sidos.includes(region) || j.home === region,
    );
    // 출처 건수는 이 시도 파일 안에서 센다(대전 구청 게시판은 대전 파일에만 나온다).
    const srcs = sources
      .map((s) => ({
        ...s,
        count: mine.filter((j) => j.source === s.id).length,
      }))
      .filter(
        (s) =>
          s.count > 0 ||
          region === "daejeon" ||
          region === "all" ||
          !["djcity", "junggu", "seogu", "daedeok", "donggu", "nts"].includes(
            s.id,
          ),
      );
    const feed: Feed = { updatedAt, region, sources: srcs, jobs: mine };
    writeFileSync(`${OUT}/${region}.json`, `${JSON.stringify(feed)}\n`);
    counts[region] = mine.length;
  }
  writeFileSync(
    `${OUT}/index.json`,
    `${JSON.stringify({ updatedAt, counts, sources }, null, 1)}\n`,
  );
  console.log(`합계 ${jobs.length}건 → ${OUT}`, counts);
  if (!sources.some((s) => s.ok && s.count > 0)) process.exitCode = 1;
}

main();

// 다른 나라 공공일자리 수집 (2026-12-09). GitHub Actions(.github/workflows/world-jobs.yml)에서 돈다.
// node --experimental-strip-types scripts/world-jobs/collect.ts --country us|fr --out public/data/world-jobs
// 출처가 실패하면 지난 파일을 그대로 두고(덮어쓰지 않음) 실패로 끝낸다.
import {
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import {
  parseFrCsp,
  parseSemicolonCsv,
  parseUsJoa,
  splitByRegion,
  type Country,
  type JoaRecord,
  type WorldIndex,
  type WorldJob,
} from "../../src/lib/world-public-jobs.ts";

const arg = (k: string) => {
  const i = process.argv.indexOf(k);
  return i > 0 ? process.argv[i + 1] : undefined;
};
const country = arg("--country") as Country;
const OUT = `${arg("--out") ?? "public/data/world-jobs"}/${country}`;
const UA =
  "Mozilla/5.0 (compatible; oiyo-public-jobs/1.0; +https://tools.oiyo.net)";
const today = new Date().toISOString().slice(0, 10);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// USAJOBS는 30쪽 가까이 넘기는 도중 한 쪽만 503을 내는 일이 잦다(2026-12-12·13 실패).
// 처음부터 다시 받지 않도록 쪽마다 5xx·네트워크 오류를 6번까지 기다렸다 다시 묻는다(5·10·20·40·60초).
const TRIES = 6;
async function get(url: string, timeout = 60000): Promise<Response> {
  for (let t = 0; ; t++) {
    let err: unknown;
    try {
      const res = await fetch(url, {
        headers: { "user-agent": UA },
        signal: AbortSignal.timeout(timeout),
      });
      if (res.ok) return res;
      err = new Error(`HTTP ${res.status} ${url}`);
      if (res.status < 500) throw err;
    } catch (e) {
      if (e === err) throw e;
      err = e;
    }
    if (t >= TRIES - 1) throw err;
    await sleep(Math.min(60000, 5000 * 2 ** t));
  }
}

async function collectUs(): Promise<WorldJob[]> {
  const mdy = (d: Date) =>
    `${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}-${d.getUTCFullYear()}`;
  const now = new Date();
  const far = new Date(now.getTime() + 400 * 86400000);
  let next: string | undefined =
    `/api/historicjoa?StartPositionCloseDate=${mdy(now)}&EndPositionCloseDate=${mdy(far)}`;
  const jobs: WorldJob[] = [];
  const statuses = new Map<string, number>();
  let read = 0;
  for (let page = 0; next && page < 80; page++) {
    const body = (await (
      await get(`https://data.usajobs.gov${next}`)
    ).json()) as {
      paging?: { next?: string | null; metadata?: { totalCount?: number } };
      data?: JoaRecord[];
    };
    for (const r of body.data ?? []) {
      read++;
      statuses.set(
        r.positionOpeningStatus ?? "(none)",
        (statuses.get(r.positionOpeningStatus ?? "(none)") ?? 0) + 1,
      );
      const j = parseUsJoa(r, today);
      if (j) jobs.push(j);
    }
    if (page === 0)
      console.log(`us: total ${body.paging?.metadata?.totalCount}`);
    next = body.paging?.next ?? undefined;
    if (!body.data?.length) break;
    await sleep(400);
  }
  console.log(
    `us: read ${read} → open ${jobs.length}`,
    Object.fromEntries(statuses),
  );
  return jobs;
}

async function collectFr(): Promise<WorldJob[]> {
  const meta = (await (
    await get(
      "https://www.data.gouv.fr/api/1/datasets/les-offres-diffusees-sur-choisir-le-service-public/",
    )
  ).json()) as {
    resources: {
      title: string;
      format: string;
      url: string;
      last_modified: string;
    }[];
  };
  const csv = meta.resources
    .filter(
      (r) => r.format === "csv" && /offres-datagouv-\d{8}\.csv$/.test(r.title),
    )
    .sort((a, b) => b.title.localeCompare(a.title))[0];
  if (!csv) throw new Error("fr: CSV 자원을 못 찾음");
  console.log(`fr: ${csv.title} (${csv.last_modified})`);
  const text = await (await get(csv.url, 300000)).text();
  const rows = parseSemicolonCsv(text);
  const head = rows[0].map((h) => h.trim());
  const jobs: WorldJob[] = [];
  const seen = new Set<string>();
  for (const cells of rows.slice(1)) {
    if (cells.length < 10) continue;
    const row: Record<string, string> = {};
    head.forEach((h, i) => (row[h] = cells[i] ?? ""));
    const j = parseFrCsp(row, today);
    if (j && !seen.has(j.id)) {
      seen.add(j.id);
      jobs.push(j);
    }
  }
  console.log(`fr: rows ${rows.length - 1} → open ${jobs.length}`);
  return jobs;
}

const SOURCES: Record<Country, WorldIndex["source"]> = {
  us: {
    name: "USAJOBS Historic JOA API",
    url: "https://developer.usajobs.gov/api-reference/get-api-historicjoa",
    license: "U.S. federal government data",
  },
  fr: {
    name: "Choisir le Service Public — les offres diffusées (data.gouv.fr)",
    url: "https://www.data.gouv.fr/datasets/les-offres-diffusees-sur-choisir-le-service-public",
    license: "Licence Ouverte 2.0",
  },
};

async function main() {
  if (country !== "us" && country !== "fr") throw new Error("--country us|fr");
  const jobs = country === "us" ? await collectUs() : await collectFr();
  if (jobs.length < 100)
    throw new Error(
      `${country}: 공고가 너무 적어요(${jobs.length}). 지난 파일을 둬요.`,
    );
  const updatedAt = new Date().toISOString();
  const byRegion = splitByRegion(jobs);
  mkdirSync(OUT, { recursive: true });
  for (const f of readdirSync(OUT))
    if (f.endsWith(".json")) rmSync(`${OUT}/${f}`);
  const counts: Record<string, number> = {};
  for (const [region, list] of byRegion) {
    counts[region] = list.length;
    writeFileSync(
      `${OUT}/${region}.json`,
      `${JSON.stringify({ country, region, updatedAt, jobs: list })}\n`,
    );
  }
  const index: WorldIndex = {
    country,
    updatedAt,
    counts,
    total: jobs.length,
    source: SOURCES[country],
  };
  writeFileSync(`${OUT}/index.json`, `${JSON.stringify(index, null, 1)}\n`);
  console.log(
    `${country}: ${jobs.length} jobs, ${byRegion.size} regions → ${OUT}`,
    existsSync(OUT),
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

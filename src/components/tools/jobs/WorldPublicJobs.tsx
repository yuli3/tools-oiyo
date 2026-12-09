// 다른 나라 공공일자리 (2026-12-09). 세운: "다른 나라도 바로 가능한 것은 진행."
// 한국판(/ko/public-jobs/)처럼 지역을 고르면 그 지역 공고를 마감순으로 보여 준다. 목록은 /data/world-jobs/<나라>/<지역>.json
// (scripts/world-jobs/collect.ts가 GitHub Actions에서 하루 1번 만든다). 고른 지역·저장·숨김은 이 기기(localStorage)에만 둔다.
import { useEffect, useMemo, useState } from "react";
import {
  FR_REGIONS,
  US_REGIONS,
  daysUntil,
  type Country,
  type WorldFeed,
  type WorldIndex,
  type WorldJob,
} from "../../../lib/world-public-jobs";
import { track } from "../viz/track";

interface Copy {
  region: string;
  pick: string;
  search: string;
  searchPh: string;
  publicOnly?: string;
  tabAll: string;
  tabSaved: string;
  save: string;
  saved: string;
  hide: string;
  unhide: string;
  showHidden: string;
  open: string;
  posted: string;
  closes: string;
  noClose: string;
  today: string;
  daysLeft: (n: number) => string;
  count: (shown: number, total: number) => string;
  more: string;
  loading: string;
  failed: string;
  empty: string;
  updated: (d: string) => string;
  unknown: string;
}

const COPY: Record<Country, Copy> = {
  us: {
    region: "State",
    pick: "Pick a state",
    search: "Search",
    searchPh: "Title, agency or city",
    publicOnly: "Only jobs open to the public",
    tabAll: "All jobs",
    tabSaved: "Saved",
    save: "☆ Save",
    saved: "★ Saved",
    hide: "Hide",
    unhide: "Show again",
    showHidden: "Show hidden jobs",
    open: "Open on USAJOBS",
    posted: "Opened",
    closes: "Closes",
    noClose: "Closing date in posting",
    today: "Closes today",
    daysLeft: (n) => (n === 1 ? "1 day left" : `${n} days left`),
    count: (s, t) =>
      `Showing ${s.toLocaleString("en-US")} of ${t.toLocaleString("en-US")} jobs`,
    more: "Show 50 more",
    loading: "Loading jobs…",
    failed: "Could not load the list. Try again later.",
    empty: "No jobs match. Clear the search or pick another state.",
    updated: (d) =>
      `List updated ${d} (UTC). Always check the posting on USAJOBS.`,
    unknown: "Location not given",
  },
  fr: {
    region: "Département",
    pick: "Choisissez un département",
    search: "Rechercher",
    searchPh: "Intitulé, employeur ou ville",
    tabAll: "Toutes les offres",
    tabSaved: "Mes offres",
    save: "☆ Garder",
    saved: "★ Gardée",
    hide: "Masquer",
    unhide: "Réafficher",
    showHidden: "Afficher les offres masquées",
    open: "Voir l'offre sur Choisir le Service Public",
    posted: "En ligne depuis le",
    closes: "Fin de publication",
    noClose: "Date limite dans l'offre",
    today: "Dernier jour",
    daysLeft: (n) => (n === 1 ? "Encore 1 jour" : `Encore ${n} jours`),
    count: (s, t) =>
      `${s.toLocaleString("fr-FR")} offres affichées sur ${t.toLocaleString("fr-FR")}`,
    more: "Afficher 50 de plus",
    loading: "Chargement des offres…",
    failed: "Impossible de charger la liste. Réessayez plus tard.",
    empty:
      "Aucune offre ne correspond. Effacez la recherche ou changez de département.",
    updated: (d) =>
      `Liste mise à jour le ${d} (UTC) à partir des données ouvertes. L'offre publiée fait foi.`,
    unknown: "Lieu non précisé",
  },
};

interface Saved {
  region?: string;
  saved: string[];
  savedJobs: Record<string, WorldJob>;
  hidden: string[];
  publicOnly?: boolean;
}
const EMPTY: Saved = { saved: [], savedJobs: {}, hidden: [] };

export default function WorldPublicJobs({
  country,
  pagePath,
}: {
  country: Country;
  pagePath: string;
}) {
  const t = COPY[country];
  const regions = country === "us" ? US_REGIONS : FR_REGIONS;
  const key = `oiyo.worldJobs.${country}.v1`;
  const base = `/data/world-jobs/${country}`;
  const [index, setIndex] = useState<WorldIndex>();
  const [state, setState] = useState<Saved>(EMPTY);
  const [ready, setReady] = useState(false);
  const [feed, setFeed] = useState<WorldFeed>();
  const [error, setError] = useState(false);
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<"all" | "saved">("all");
  const [showHidden, setShowHidden] = useState(false);
  const [limit, setLimit] = useState(50);
  const today = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    let s = EMPTY;
    try {
      s = {
        ...EMPTY,
        ...(JSON.parse(localStorage.getItem(key) ?? "null") ?? {}),
      };
    } catch {
      /* 저장값이 깨졌으면 새로 시작 */
    }
    const fromUrl = new URLSearchParams(location.search)
      .get("region")
      ?.toLowerCase();
    const code = regions.find((r) => r.code.toLowerCase() === fromUrl)?.code;
    if (code) s = { ...s, region: code };
    setState(s);
    setReady(true);
    fetch(`${base}/index.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setIndex)
      .catch(() => setError(true));
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(key, JSON.stringify(state));
  }, [state, ready]);

  useEffect(() => {
    if (!state.region) return;
    setFeed(undefined);
    setError(false);
    setLimit(50);
    fetch(`${base}/${state.region}.json`)
      .then((r) =>
        r.ok ? r.json() : r.status === 404 ? { jobs: [] } : Promise.reject(),
      )
      .then((f) => setFeed(f))
      .catch(() => setError(true));
    const u = new URL(location.href);
    u.searchParams.set("region", state.region);
    history.replaceState(null, "", u);
  }, [state.region]);

  const list = useMemo(() => {
    const src =
      tab === "saved"
        ? state.saved.map((id) => state.savedJobs[id]).filter(Boolean)
        : (feed?.jobs ?? []);
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return src.filter(
      (j) =>
        (tab === "saved" || showHidden || !state.hidden.includes(j.id)) &&
        (!state.publicOnly || country !== "us" || j.publicOpen) &&
        words.every((w) =>
          `${j.title} ${j.org} ${j.place}`.toLowerCase().includes(w),
        ),
    );
  }, [feed, tab, q, state, showHidden]);

  const toggleSave = (j: WorldJob) =>
    setState((s) => {
      const on = s.saved.includes(j.id);
      const savedJobs = { ...s.savedJobs };
      if (on) delete savedJobs[j.id];
      else savedJobs[j.id] = j;
      track("world_jobs_pick", { country, pick: on ? "unsave" : "save" });
      return {
        ...s,
        saved: on ? s.saved.filter((x) => x !== j.id) : [...s.saved, j.id],
        savedJobs,
      };
    });
  const toggleHide = (j: WorldJob) =>
    setState((s) => ({
      ...s,
      hidden: s.hidden.includes(j.id)
        ? s.hidden.filter((x) => x !== j.id)
        : [...s.hidden, j.id],
    }));

  const lang = country === "fr" ? "fr-FR" : "en-US";
  const fmt = (d?: string) =>
    d
      ? new Date(`${d}T00:00:00Z`).toLocaleDateString(lang, {
          timeZone: "UTC",
          year: "numeric",
          month: "short",
          day: "numeric",
        })
      : "";
  const btn =
    "inline-flex min-h-11 items-center justify-center rounded-md border px-3 text-sm font-semibold";

  return (
    <section
      className="space-y-4"
      data-world-jobs={country}
      data-page={pagePath}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-semibold text-foreground">
          {t.region}
          <select
            className="min-h-11 rounded-md border border-border bg-background px-3 text-base text-foreground"
            value={state.region ?? ""}
            onChange={(e) => {
              setState((s) => ({ ...s, region: e.target.value || undefined }));
              setTab("all");
              track("world_jobs_region", { country, region: e.target.value });
            }}
          >
            <option value="">{t.pick}</option>
            {regions.map((r) => (
              <option key={r.code} value={r.code}>
                {r.name}
                {index
                  ? ` — ${(index.counts[r.code] ?? 0).toLocaleString(lang)}`
                  : ""}
              </option>
            ))}
            {index?.counts.unknown || index?.counts.inconnu ? (
              <option value={country === "us" ? "unknown" : "inconnu"}>
                {t.unknown} —{" "}
                {(
                  index.counts.unknown ??
                  index.counts.inconnu ??
                  0
                ).toLocaleString(lang)}
              </option>
            ) : null}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-semibold text-foreground">
          {t.search}
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t.searchPh}
            className="min-h-11 rounded-md border border-border bg-background px-3 text-base text-foreground"
          />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {(["all", "saved"] as const).map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab === id}
            onClick={() => setTab(id)}
            className={`${btn} ${tab === id ? "border-primary bg-primary text-primary-foreground" : "border-border text-foreground hover:bg-muted"}`}
          >
            {id === "all" ? t.tabAll : `${t.tabSaved} (${state.saved.length})`}
          </button>
        ))}
        {t.publicOnly ? (
          <label className="inline-flex min-h-11 items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              className="size-5"
              checked={!!state.publicOnly}
              onChange={(e) =>
                setState((s) => ({ ...s, publicOnly: e.target.checked }))
              }
            />
            {t.publicOnly}
          </label>
        ) : null}
        {state.hidden.length ? (
          <label className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground">
            <input
              type="checkbox"
              className="size-5"
              checked={showHidden}
              onChange={(e) => setShowHidden(e.target.checked)}
            />
            {t.showHidden} ({state.hidden.length})
          </label>
        ) : null}
      </div>

      {tab === "all" && !state.region ? null : tab === "all" && error ? (
        <p className="text-sm text-destructive" role="alert">
          {t.failed}
        </p>
      ) : tab === "all" && !feed ? (
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {t.loading}
        </p>
      ) : list.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t.empty}</p>
      ) : (
        <>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {t.count(Math.min(limit, list.length), list.length)}
          </p>
          <ul className="space-y-3">
            {list.slice(0, limit).map((j) => {
              const d = daysUntil(j.close, today);
              const soon = d !== undefined && d >= 0 && d <= 3;
              const on = state.saved.includes(j.id);
              const hidden = state.hidden.includes(j.id);
              return (
                <li
                  key={j.id}
                  className={`rounded-md border bg-background p-3 ${soon ? "border-primary" : "border-border"} ${hidden ? "opacity-60" : ""}`}
                >
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span
                      className={`rounded px-2 py-0.5 text-xs font-bold ${soon ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}
                    >
                      {d === undefined
                        ? t.noClose
                        : d <= 0
                          ? t.today
                          : t.daysLeft(d)}
                    </span>
                    <span className="text-sm font-semibold text-foreground">
                      {j.org}
                    </span>
                  </div>
                  <a
                    href={j.url}
                    target="_blank"
                    rel="noopener"
                    onClick={() =>
                      track("world_jobs_action", { country, action: "open" })
                    }
                    className="mt-1 block break-words text-base font-semibold text-foreground underline-offset-2 hover:underline"
                  >
                    {j.title}
                  </a>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {j.place}
                  </p>
                  {j.tags.length ? (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {j.tags.join(" · ")}
                    </p>
                  ) : null}
                  <p className="mt-1 text-xs text-muted-foreground">
                    {j.open ? `${t.posted} ${fmt(j.open)}` : ""}
                    {j.close
                      ? `${j.open ? " · " : ""}${t.closes} ${fmt(j.close)}`
                      : ""}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggleSave(j)}
                      className={`${btn} ${on ? "border-primary bg-primary text-primary-foreground" : "border-border text-foreground hover:bg-muted"}`}
                    >
                      {on ? t.saved : t.save}
                    </button>
                    {tab === "all" ? (
                      <button
                        type="button"
                        aria-pressed={hidden}
                        onClick={() => toggleHide(j)}
                        className={`${btn} border-border text-foreground hover:bg-muted`}
                      >
                        {hidden ? t.unhide : t.hide}
                      </button>
                    ) : null}
                    <a
                      href={j.url}
                      target="_blank"
                      rel="noopener"
                      className={`${btn} border-border text-primary hover:bg-muted`}
                    >
                      {t.open}
                    </a>
                  </div>
                </li>
              );
            })}
          </ul>
          {list.length > limit ? (
            <button
              type="button"
              onClick={() => setLimit((n) => n + 50)}
              className={`${btn} w-full border-border text-foreground hover:bg-muted`}
            >
              {t.more}
            </button>
          ) : null}
        </>
      )}
      {index ? (
        <p className="text-xs text-muted-foreground">
          {t.updated(index.updatedAt.slice(0, 16).replace("T", " "))}
        </p>
      ) : null}
    </section>
  );
}

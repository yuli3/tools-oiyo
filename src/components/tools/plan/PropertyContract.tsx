import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  KIND_LABEL, MODE_LABEL, REGION_LIMIT, TYPE_LABEL, buildPropertyContract, clausesFor, koreanAmount, roles, stripForShare,
  type ContractInput, type ContractKind, type DocSection, type LeaseMode, type Party, type PropertyType, type ShopRegion,
} from "../../../lib/property-contract-2026";

// 부동산 계약서 작성 도우미 화면 (2026-12-25). 넣은 값은 이 브라우저 안에서만 쓰여요.
// 저장은 이용자가 누를 때만 localStorage, 보내기는 주소 # 뒤(서버로 가지 않음)에 압축해 담고 주민등록번호는 뺍니다.

const STORE = "oiyo-property-contract-v1";
const field = "mt-1 min-h-11 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-base";
const chip = (on: boolean) => `min-h-11 rounded-full border px-4 text-sm ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background"}`;
const btn = "min-h-11 rounded-md border border-border bg-background px-4 text-sm font-semibold";
const btnPrimary = "min-h-11 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground";
const STEPS = [
  { id: "what", label: "무슨 계약" },
  { id: "property", label: "부동산" },
  { id: "money", label: "돈·날짜" },
  { id: "people", label: "사람" },
  { id: "clauses", label: "특약" },
  { id: "done", label: "완성" },
] as const;

const empty = (kind: ContractKind = "sale"): ContractInput => ({
  kind, propertyType: kind === "shop-lease" ? "shop" : "apartment", leaseMode: "jeonse",
  contractDate: new Date().toISOString().slice(0, 10),
  property: {}, money: {}, sale: {}, lease: { contractType: "new" }, seller: {}, buyer: {},
  clauses: clausesFor(kind).filter((c) => c.recommended).map((c) => c.id), clauseValues: {}, customClauses: [""],
});

const toNum = (s: string) => { const n = Number(s.replace(/[^\d.]/g, "")); return Number.isFinite(n) && n > 0 ? n : undefined; };
const showNum = (n?: number) => (n ? n.toLocaleString("ko-KR") : "");

// ── 보내기 링크: JSON → deflate → base64url, 주소 # 뒤에만 ──
async function pack(x: ContractInput): Promise<string> {
  const bytes = new TextEncoder().encode(JSON.stringify(stripForShare(x)));
  let out = bytes;
  if (typeof CompressionStream !== "undefined") {
    const s = new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate-raw"));
    out = new Uint8Array(await new Response(s).arrayBuffer());
  }
  let bin = ""; out.forEach((b) => (bin += String.fromCharCode(b)));
  return (typeof CompressionStream !== "undefined" ? "z" : "j") + btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
async function unpack(s: string): Promise<ContractInput | null> {
  try {
    const mode = s[0]; const b64 = s.slice(1).replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64); const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    let text: string;
    if (mode === "z") {
      const st = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
      text = await new Response(st).text();
    } else text = new TextDecoder().decode(bytes);
    const v = JSON.parse(text) as ContractInput;
    return v && typeof v === "object" && ["sale", "house-lease", "shop-lease"].includes(v.kind) ? v : null;
  } catch { return null; }
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function docHtml(title: string, sections: DocSection[], source: string): string {
  const parts = sections.map((s) => {
    let h = "";
    if (s.heading) h += `<h2>${esc(s.heading)}</h2>`;
    if (s.note) h += `<p class="note">${esc(s.note)}</p>`;
    s.paras?.forEach((p) => (h += `<p>${esc(p)}</p>`));
    if (s.rows) h += `<table>${s.rows.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</table>`;
    if (s.list) h += `<ol>${s.list.map((t) => `<li>${esc(t)}</li>`).join("")}</ol>`;
    s.signers?.forEach(({ role, person }) => {
      h += `<table><tr><th rowspan="${person.agent?.name ? 3 : 2}">${esc(role)}</th><td>성명 ${esc(person.name || "")}</td><td>(서명 또는 날인)</td></tr><tr><td>주소 ${esc(person.address || "")}</td><td>주민등록번호 ${esc(person.idNo || "")} · 전화 ${esc(person.phone || "")}</td></tr>${person.agent?.name ? `<tr><td>대리인 ${esc(person.agent.name)} · 주소 ${esc(person.agent.address || "")}</td><td>주민등록번호 ${esc(person.agent.idNo || "")}</td></tr>` : ""}</table>`;
    });
    if (s.brokerBlock) { const b = s.brokerBlock; h += `<table><tr><th>사무소</th><td>${esc(b.office || "")} · ${esc(b.address || "")}</td></tr><tr><th>대표</th><td>${esc(b.rep || "")} (서명 및 날인) · 등록번호 ${esc(b.regNo || "")} · 전화 ${esc(b.phone || "")}</td></tr></table>`; }
    return h;
  }).join("\n");
  return `<html><head><meta charset="utf-8"><title>${esc(title)}</title><style>body{font-family:'Malgun Gothic','Apple SD Gothic Neo',sans-serif;font-size:10.5pt;line-height:1.6}h1{text-align:center;font-size:18pt}h2{font-size:11pt;margin:12pt 0 4pt}table{border-collapse:collapse;width:100%;margin:4pt 0}th,td{border:1px solid #000;padding:4pt;vertical-align:top;text-align:left}th{width:22%;background:#f2f2f2}.note,.src{font-size:9pt;color:#444}</style></head><body><h1>${esc(title)}</h1>${parts}<p class="src">${esc(source)} · tools.oiyo.net 부동산 계약서 작성 도우미로 만든 초안</p></body></html>`;
}

function Doc({ title, sections, source }: { title: string; sections: DocSection[]; source: string }) {
  return (
    <article id="contract-doc" className="rounded-xl border border-border bg-background p-4 text-sm leading-7 sm:p-8">
      <h2 className="text-center text-2xl font-bold tracking-widest">{title}</h2>
      {sections.map((s, i) => (
        <section key={i} className="mt-4 break-inside-avoid-page">
          {s.heading && <h3 className="font-bold">{s.heading}</h3>}
          {s.note && <p className="text-xs text-muted-foreground">{s.note}</p>}
          {s.paras?.map((p, j) => <p key={j} className="break-words">{p}</p>)}
          {s.rows && (
            <table className="mt-1 w-full border-collapse text-left">
              <tbody>{s.rows.map(([k, v]) => <tr key={k}><th scope="row" className="w-28 border border-border bg-muted px-2 py-1 align-top font-semibold sm:w-36">{k}</th><td className="break-words border border-border px-2 py-1">{v}</td></tr>)}</tbody>
            </table>
          )}
          {s.list && <ol className="mt-1 list-decimal space-y-1 pl-5">{s.list.map((t, j) => <li key={j} className="break-words">{t}</li>)}</ol>}
          {s.signers && (
            <table className="mt-2 w-full border-collapse text-left">
              <tbody>
                {s.signers.map(({ role, person }) => (
                  <SignerRows key={role} role={role} p={person} />
                ))}
              </tbody>
            </table>
          )}
          {s.brokerBlock && (
            <table className="mt-1 w-full border-collapse text-left"><tbody>
              <tr><th scope="row" className="w-28 border border-border bg-muted px-2 py-1 sm:w-36">사무소</th><td className="break-words border border-border px-2 py-1">{s.brokerBlock.office} · {s.brokerBlock.address}</td></tr>
              <tr><th scope="row" className="border border-border bg-muted px-2 py-1">대표</th><td className="break-words border border-border px-2 py-1">{s.brokerBlock.rep} (서명 및 날인) · 등록번호 {s.brokerBlock.regNo} · 전화 {s.brokerBlock.phone}</td></tr>
            </tbody></table>
          )}
        </section>
      ))}
      <p className="mt-6 text-xs text-muted-foreground">{source}</p>
    </article>
  );
}

const BAR_TONE = ["bg-primary", "bg-primary/60", "bg-primary/30"];
function PayBar({ total, parts }: { total: number; parts: [string, number, string | undefined][] }) {
  const shown = parts.map((p, i) => ({ label: p[0], amount: p[1], date: p[2], tone: BAR_TONE[i] })).filter((p) => p.amount > 0);
  return (
    <figure className="space-y-2" aria-label="돈 내는 순서">
      <figcaption className="text-sm font-semibold">돈 내는 순서</figcaption>
      <div className="flex h-4 w-full overflow-hidden rounded-full bg-muted">
        {shown.map((p) => <span key={p.label} className={`${p.tone} block h-full w-(--w)`} style={{ "--w": `${(p.amount / total) * 100}%` } as CSSProperties} />)}
      </div>
      <ol className="grid gap-1 text-sm sm:grid-cols-3">
        {shown.map((p) => <li key={p.label} className="flex items-center gap-2"><span className={`${p.tone} inline-block size-3 shrink-0 rounded-full`} aria-hidden="true" />{p.label} ₩{p.amount.toLocaleString("ko-KR")} ({Math.round((p.amount / total) * 100)}%){p.date ? ` · ${p.date}` : ""}</li>)}
      </ol>
    </figure>
  );
}

function SignerRows({ role, p }: { role: string; p: Party }) {
  const cell = "break-words border border-border px-2 py-1";
  return (
    <>
      <tr><th scope="row" rowSpan={p.agent?.name ? 3 : 2} className="w-20 border border-border bg-muted px-2 py-1 align-top">{role}</th><td className={cell}>성명 {p.name || "              "}</td><td className={`${cell} w-32 text-right text-muted-foreground`}>(서명 또는 날인)</td></tr>
      <tr><td className={cell}>주소 {p.address || ""}</td><td className={cell}>주민등록번호 {p.idNo || ""}<br />전화 {p.phone || ""}</td></tr>
      {p.agent?.name && <tr><td className={cell}>대리인 {p.agent.name} · 주소 {p.agent.address || ""}</td><td className={cell}>주민등록번호 {p.agent.idNo || ""}</td></tr>}
    </>
  );
}


export default function PropertyContract() {
  const [x, setX] = useState<ContractInput>(() => empty());
  const [step, setStep] = useState(0);
  const [saved, setSaved] = useState(false);
  const [msg, setMsg] = useState("");
  const [fromLink, setFromLink] = useState(false);
  const [expert, setExpert] = useState(false);
  const box = useRef<HTMLElement>(null);
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } const el = box.current; if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" }); }, [step]);

  useEffect(() => {
    (async () => {
      const h = location.hash.match(/^#c=(.+)$/);
      if (h) { const v = await unpack(h[1]); if (v) { setX({ ...empty(v.kind), ...v }); setFromLink(true); setStep(5); return; } }
      try { const s = localStorage.getItem(STORE); if (s) { setX(JSON.parse(s)); setSaved(true); } } catch { /* 저장소를 못 쓰는 브라우저 */ }
    })();
  }, []);
  useEffect(() => { if (saved) try { localStorage.setItem(STORE, JSON.stringify(x)); } catch { /* 무시 */ } }, [x, saved]);

  const r = useMemo(() => buildPropertyContract(x), [x]);
  const [rA, rB] = roles(x.kind);
  const isSale = x.kind === "sale";
  const hasRent = !isSale && x.leaseMode !== "jeonse";
  const clauseList = clausesFor(x.kind, x.propertyType);

  const up = (patch: Partial<ContractInput>) => { setX((o) => ({ ...o, ...patch })); setMsg(""); };
  const upP = (k: keyof ContractInput["property"], v: string | number | undefined) => up({ property: { ...x.property, [k]: v } });
  const upM = (k: keyof ContractInput["money"], v: string | number | undefined) => up({ money: { ...x.money, [k]: v } });
  const upL = (patch: Partial<NonNullable<ContractInput["lease"]>>) => up({ lease: { ...x.lease, ...patch } });
  const upParty = (who: "seller" | "buyer", patch: Partial<Party>) => up({ [who]: { ...x[who], ...patch } } as Partial<ContractInput>);
  const setKind = (k: ContractKind) => setX((o) => ({ ...empty(k), seller: o.seller, buyer: o.buyer, property: o.property, contractDate: o.contractDate }));

  const text = (label: string, value: string | undefined, on: (v: string) => void, ph = "", hint = "") => (
    <label className="block text-sm">{label}<input type="text" className={field} value={value ?? ""} placeholder={ph} onChange={(e) => on(e.target.value)} />{hint && <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>}</label>
  );
  const date = (label: string, value: string | undefined, on: (v: string) => void, hint = "") => (
    <label className="block text-sm">{label}<input type="date" className={field} value={value ?? ""} onChange={(e) => on(e.target.value)} />{hint && <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>}</label>
  );
  const money = (label: string, value: number | undefined, on: (v: number | undefined) => void, hint = "") => (
    <label className="block text-sm">{label}
      <input type="text" inputMode="numeric" className={field} value={showNum(value)} placeholder="0" onChange={(e) => on(toNum(e.target.value))} />
      <span className="mt-1 block text-xs text-muted-foreground">{value ? `${koreanAmount(value)}원` : hint}</span>
    </label>
  );
  const number = (label: string, value: number | undefined, on: (v: number | undefined) => void, ph = "") => (
    <label className="block text-sm">{label}<input type="text" inputMode="decimal" className={field} value={value ?? ""} placeholder={ph} onChange={(e) => on(toNum(e.target.value))} /></label>
  );
  const yesNo = (label: string, value: boolean | undefined, on: (v: boolean) => void, yes = "있음", no = "없음") => (
    <fieldset className="text-sm"><legend>{label}</legend><div className="mt-1 flex gap-2">
      <button type="button" className={chip(value === false)} aria-pressed={value === false} onClick={() => on(false)}>{no}</button>
      <button type="button" className={chip(value === true)} aria-pressed={value === true} onClick={() => on(true)}>{yes}</button>
    </div></fieldset>
  );

  async function shareLink() {
    const url = `${location.origin}${location.pathname}#c=${await pack(x)}`;
    const shareData = { title: r.title, text: `${r.title} 초안이에요. 링크를 열면 같은 내용을 보고 고칠 수 있어요(주민등록번호는 빠져 있어요).`, url };
    if (navigator.share) { try { await navigator.share(shareData); setMsg("보냈어요."); return; } catch { /* 취소 */ } }
    await navigator.clipboard?.writeText(url).catch(() => undefined);
    setMsg("링크를 복사했어요. 링크 안에 이름·주소·연락처·금액이 들어 있으니 계약 상대에게만 보내세요.");
  }
  async function mail() {
    const url = `${location.origin}${location.pathname}#c=${await pack(x)}`;
    location.href = `mailto:?subject=${encodeURIComponent(r.title + " 초안")}&body=${encodeURIComponent(`${r.title} 초안을 보내요. 아래 링크를 열면 내용을 보고 고칠 수 있어요(주민등록번호는 빠져 있어요).\n\n${url}`)}`;
  }
  function downloadDoc() {
    const blob = new Blob(["\ufeff" + docHtml(r.title, r.sections, r.source)], { type: "application/msword" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${r.title}-${x.contractDate ?? ""}.doc`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    setMsg("워드 형식(.doc) 파일을 내려받았어요. 워드나 한글에서 열어 고칠 수 있어요.");
  }

  const cur = STEPS[step].id;
  const show = (id: string) => expert || cur === id;
  const missingHere = (id: string) => r.missing.filter((m) => m.step === id).length;

  return (
    <div className="space-y-4">
      {fromLink && <p className="rounded-lg border border-border bg-muted p-3 text-sm">받은 링크로 연 초안이에요. 고친 뒤 다시 보낼 수 있어요. 주민등록번호는 링크에 들어 있지 않아 직접 적어야 해요.</p>}

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="보기 방식">
        <button type="button" className={chip(!expert)} aria-pressed={!expert} onClick={() => setExpert(false)}>차근차근 (쉬운 보기)</button>
        <button type="button" className={chip(expert)} aria-pressed={expert} onClick={() => setExpert(true)}>한 화면에 다 (전문가 보기)</button>
      </div>

      {!expert && <nav aria-label="작성 단계" className="flex gap-1 overflow-x-auto pb-1">
        {STEPS.map((s, i) => {
          const n = s.id === "done" ? 0 : missingHere(s.id);
          return (
            <button key={s.id} type="button" onClick={() => setStep(i)} aria-current={i === step ? "step" : undefined}
              className={`min-h-11 shrink-0 rounded-full border px-3 text-sm ${i === step ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background"}`}>
              {i + 1}. {s.label}{n > 0 && i !== step ? <span className="ml-1 text-xs">·{n}</span> : null}
            </button>
          );
        })}
      </nav>}

      <section ref={box} className="scroll-mt-20 space-y-4 rounded-xl border border-border bg-card p-4" aria-live="polite">
        {show("what") && (
          <>
            <h2 className="text-lg font-bold">어떤 계약서를 쓸까요?</h2>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(KIND_LABEL) as ContractKind[]).map((k) => <button key={k} type="button" className={chip(x.kind === k)} aria-pressed={x.kind === k} onClick={() => setKind(k)}>{KIND_LABEL[k]}</button>)}
            </div>
            {x.kind !== "shop-lease" && (
              <fieldset><legend className="text-sm">부동산 종류</legend><div className="mt-1 flex flex-wrap gap-2">
                {(Object.keys(TYPE_LABEL) as PropertyType[]).filter((t) => x.kind === "sale" || !["shop", "land"].includes(t)).map((t) => <button key={t} type="button" className={chip(x.propertyType === t)} aria-pressed={x.propertyType === t} onClick={() => up({ propertyType: t, clauses: (x.clauses ?? []).filter((id) => clausesFor(x.kind, t).some((c) => c.id === id)) })}>{TYPE_LABEL[t]}</button>)}
              </div></fieldset>
            )}
            {!isSale && (
              <fieldset><legend className="text-sm">보증금·월세 방식</legend><div className="mt-1 flex flex-wrap gap-2">
                {(Object.keys(MODE_LABEL) as LeaseMode[]).map((m) => <button key={m} type="button" className={chip(x.leaseMode === m)} aria-pressed={x.leaseMode === m} onClick={() => up({ leaseMode: m })}>{MODE_LABEL[m]}</button>)}
              </div></fieldset>
            )}
            {x.kind === "house-lease" && (
              <fieldset><legend className="text-sm">계약의 종류</legend><div className="mt-1 flex flex-wrap gap-2">
                {([["new", "새 계약"], ["renew-agreed", "합의해서 다시 계약"], ["renew-right", "갱신요구권 써서 연장"]] as const).map(([v, l]) => <button key={v} type="button" className={chip(x.lease?.contractType === v)} aria-pressed={x.lease?.contractType === v} onClick={() => upL({ contractType: v })}>{l}</button>)}
              </div></fieldset>
            )}
            {date("계약일", x.contractDate, (v) => up({ contractDate: v }))}
            <p className="text-sm text-muted-foreground">{r.source}</p>
          </>
        )}

        {show("property") && (
          <>
            <h2 className="text-lg font-bold">부동산 표시</h2>
            <p className="text-sm text-muted-foreground">등기사항증명서(인터넷등기소)와 건축물대장(정부24)을 옆에 펴 두고 그대로 옮겨 적으면 가장 정확해요.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">{text("소재지(도로명주소)", x.property.address, (v) => upP("address", v), "예: 서울특별시 ○○구 ○○로 12, 101동 1001호")}</div>
              {text("토지 지목", x.property.landCategory, (v) => upP("landCategory", v), "예: 대")}
              {number("토지 면적(㎡)", x.property.landArea, (v) => upP("landArea", v), "대지권 면적 또는 토지 면적")}
              {x.propertyType !== "land" && (
                <>
                  {(x.propertyType === "apartment" || x.propertyType === "officetel") && text("대지권 비율(선택)", x.property.landShare, (v) => upP("landShare", v), "예: 12345.6분의 40.5")}
                  {text("건물 구조", x.property.structure, (v) => upP("structure", v), "예: 철근콘크리트구조")}
                  {text("건물 용도", x.property.use, (v) => upP("use", v), "예: 공동주택(아파트)")}
                  {number(isSale ? "건물(전용) 면적(㎡)" : "건물 면적(㎡)", x.property.buildingArea, (v) => upP("buildingArea", v), "예: 84.97")}
                </>
              )}
              {!isSale && (
                <>
                  {text("임차할 부분", x.property.part, (v) => upP("part", v), "예: 3층 301호 전부")}
                  {number("임차할 부분 면적(㎡)", x.property.partArea, (v) => upP("partArea", v))}
                </>
              )}
              {x.kind === "shop-lease" && (
                <>
                  {text("업종(임차 목적)", x.lease?.business, (v) => upL({ business: v }), "예: 일반음식점")}
                  <label className="block text-sm">지역(환산보증금 기준)
                    <select className={field} value={x.lease?.region ?? ""} onChange={(e) => upL({ region: (e.target.value || undefined) as ShopRegion | undefined })}>
                      <option value="">고르기</option>
                      {(Object.keys(REGION_LIMIT) as ShopRegion[]).map((k) => <option key={k} value={k}>{REGION_LIMIT[k].label}</option>)}
                    </select>
                  </label>
                </>
              )}
            </div>
          </>
        )}

        {show("money") && (
          <>
            <h2 className="text-lg font-bold">돈과 날짜</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {money(isSale ? "매매대금" : "보증금", x.money.total, (v) => upM("total", v), isSale ? "서로 합의한 전체 금액" : "전세금 또는 월세 보증금")}
              {money("계약금", x.money.down, (v) => upM("down", v), "흔히 10% 안팎")}
              {money("중도금(없으면 비워 두기)", x.money.middle, (v) => upM("middle", v))}
              {date("중도금 날짜", x.money.middleDate, (v) => upM("middleDate", v))}
              <div className="text-sm"><span>잔금(자동 계산)</span><p className="mt-1 flex min-h-11 items-center rounded-lg border border-border bg-muted px-3 font-semibold">₩{r.numbers.balance.toLocaleString("ko-KR")}</p></div>
              {date("잔금 날짜", x.money.balanceDate, (v) => upM("balanceDate", v))}
              {hasRent && money("월 차임(월세)", x.money.monthlyRent, (v) => upM("monthlyRent", v))}
              {hasRent && number("월세 내는 날(매월 며칠)", x.money.rentDay, (v) => upM("rentDay", v ? Math.min(31, Math.round(v)) : undefined), "예: 25")}
              {(x.propertyType === "shop" || x.kind === "shop-lease") && (
                <label className="block text-sm">부가가치세{isSale ? "(건물분)" : "(월세)"}
                  <select className={field} value={x.money.vat ?? ""} onChange={(e) => upM("vat", e.target.value || undefined)}>
                    <option value="">정하지 않음</option><option value="excluded">별도</option><option value="included">포함</option>{isSale && <option value="none">해당 없음</option>}
                  </select>
                </label>
              )}
              {text("입금 계좌(선택)", x.money.account, (v) => upM("account", v), "○○은행 000-0000 (예금주: 소유자 본인)", "등기부상 소유자 본인 명의 계좌만 쓰세요.")}
              {isSale && date("인도일(비우면 잔금일)", x.sale?.handoverDate, (v) => up({ sale: { ...x.sale, handoverDate: v } }))}
              {!isSale && (
                <>
                  {date("인도일(입주일)", x.lease?.handoverDate, (v) => upL({ handoverDate: v }))}
                  {date("임대차 끝나는 날", x.lease?.endDate, (v) => upL({ endDate: v }), x.kind === "house-lease" ? "주택은 보통 2년" : "상가는 1년 이상")}
                  {money("관리비(정액이면, 월)", x.money.mgmtFee, (v) => upM("mgmtFee", v))}
                  {text("관리비 메모(선택)", x.money.mgmtNote, (v) => upM("mgmtNote", v), "예: 전기·수도는 사용량대로 별도")}
                </>
              )}
              {x.kind === "house-lease" && (
                <>
                  {yesNo("입주 전 수리할 곳", x.lease?.repair?.need, (v) => upL({ repair: { ...x.lease?.repair, need: v } }))}
                  {x.lease?.repair?.need && text("수리할 내용", x.lease?.repair?.what, (v) => upL({ repair: { ...x.lease?.repair, what: v } }), "예: 욕실 수전 교체")}
                  {yesNo("미납 국세·지방세", x.lease?.unpaidTax === undefined ? undefined : x.lease.unpaidTax === "some", (v) => upL({ unpaidTax: v ? "some" : "none" }))}
                  {yesNo("먼저 들어온 세입자(선순위 확정일자)", x.lease?.priorFixedDate === undefined ? undefined : x.lease.priorFixedDate === "some", (v) => upL({ priorFixedDate: v ? "some" : "none" }))}
                  {yesNo("철거·재건축 계획", x.lease?.rebuild?.plan, (v) => upL({ rebuild: { ...x.lease?.rebuild, plan: v } }))}
                  {yesNo("상세주소 부여 신청 동의(다가구 등)", x.lease?.detailAddressConsent, (v) => upL({ detailAddressConsent: v }), "동의", "미동의")}
                </>
              )}
              {isSale && yesNo("어기면 계약금만큼 물어 주기(위약금)", x.sale?.penaltyIsDown !== false, (v) => up({ sale: { ...x.sale, penaltyIsDown: v } }), "예", "아니요")}
            </div>
            {r.numbers.total > 0 && <PayBar total={r.numbers.total} parts={[["계약금", r.numbers.down, x.contractDate], ["중도금", r.numbers.middle, x.money.middleDate], ["잔금", r.numbers.balance, x.money.balanceDate]]} />}
          </>
        )}

        {show("people") && (
          <>
            <h2 className="text-lg font-bold">계약하는 사람</h2>
            <p className="text-sm text-muted-foreground">주민등록번호는 비워 두고 서명할 때 손으로 적어도 돼요. 넣어도 이 기기 화면과 인쇄물에만 쓰이고, 보내기 링크에는 들어가지 않아요.</p>
            {(["seller", "buyer"] as const).map((who, i) => (
              <fieldset key={who} className="grid gap-3 border-t border-border pt-3 sm:grid-cols-2">
                <legend className="font-semibold">{i === 0 ? rA : rB}{i === 0 ? " (등기부상 소유자)" : ""}</legend>
                {text("성명(법인명)", x[who].name, (v) => upParty(who, { name: v }))}
                {text("전화", x[who].phone, (v) => upParty(who, { phone: v }), "010-0000-0000")}
                <div className="sm:col-span-2">{text("주소", x[who].address, (v) => upParty(who, { address: v }))}</div>
                <label className="block text-sm">주민등록번호(선택)<input type="text" inputMode="numeric" autoComplete="off" className={field} value={x[who].idNo ?? ""} onChange={(e) => upParty(who, { idNo: e.target.value })} placeholder="비워 두고 손으로 적어도 돼요" /></label>
                {text("대리인 이름(있을 때만)", x[who].agent?.name, (v) => upParty(who, { agent: { ...x[who].agent, name: v } }))}
                {x[who].agent?.name && <div className="sm:col-span-2">{text("대리인 주소", x[who].agent?.address, (v) => upParty(who, { agent: { ...x[who].agent, address: v } }))}</div>}
              </fieldset>
            ))}
            <details className="border-t border-border pt-3">
              <summary className="min-h-11 cursor-pointer py-2 font-semibold">중개사무소를 통해 계약해요</summary>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {text("사무소 이름", x.broker?.office, (v) => up({ broker: { ...x.broker, office: v } }))}
                {text("대표", x.broker?.rep, (v) => up({ broker: { ...x.broker, rep: v } }))}
                {text("등록번호", x.broker?.regNo, (v) => up({ broker: { ...x.broker, regNo: v } }))}
                {text("전화", x.broker?.phone, (v) => up({ broker: { ...x.broker, phone: v } }))}
                <div className="sm:col-span-2">{text("사무소 소재지", x.broker?.address, (v) => up({ broker: { ...x.broker, address: v } }))}</div>
                {number("중개보수 요율(%)", x.broker?.feeRate, (v) => up({ broker: { ...x.broker, feeRate: v } }))}
                {money("중개보수(원)", x.broker?.fee, (v) => up({ broker: { ...x.broker, fee: v } }), "상한은 중개보수 계산기에서 확인")}
              </div>
              <p className="mt-2 text-xs text-muted-foreground">중개사가 있으면 보통 중개사 양식으로 써요. 이 초안은 미리 조건을 맞춰 보거나 중개사 계약서와 비교하는 데 쓰세요.</p>
            </details>
          </>
        )}

        {show("clauses") && (
          <>
            <h2 className="text-lg font-bold">특약 고르기</h2>
            <p className="text-sm text-muted-foreground">고른 문장이 그대로 들어가요. ★는 대부분 넣는 것, 「상대 동의 필요」는 서로 합의해야 하는 것이에요.</p>
            <ul className="space-y-3">
              {clauseList.map((c) => {
                const on = (x.clauses ?? []).includes(c.id);
                return (
                  <li key={c.id} className="border-t border-border pt-3">
                    <label className="flex min-h-11 items-start gap-3">
                      <input type="checkbox" className="mt-1 size-5 shrink-0" checked={on} onChange={() => up({ clauses: on ? (x.clauses ?? []).filter((i) => i !== c.id) : [...(x.clauses ?? []), c.id] })} />
                      <span><span className="font-semibold">{c.recommended ? "★ " : ""}{c.title}</span>{c.needsAgreement && <span className="ml-2 text-xs text-muted-foreground">상대 동의 필요</span>}<span className="block text-sm text-muted-foreground">{c.why}</span></span>
                    </label>
                    {on && c.vars && (
                      <div className="mt-2 grid gap-2 pl-8 sm:grid-cols-2">
                        {c.vars.map((v) => {
                          const key = `${c.id}.${v.key}`; const val = x.clauseValues?.[key] ?? "";
                          const set = (s: string) => up({ clauseValues: { ...x.clauseValues, [key]: s } });
                          return v.kind === "date" ? <div key={key}>{date(v.label, val, set)}</div>
                            : v.kind === "money" ? <div key={key}>{money(v.label, toNum(val), (n) => set(n ? String(n) : ""))}</div>
                              : <div key={key}>{text(v.label, val, set)}</div>;
                        })}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
            <div className="space-y-2 border-t border-border pt-3">
              <p className="font-semibold">직접 적는 특약</p>
              {(x.customClauses ?? [""]).map((s, i) => (
                <textarea key={i} className={`${field} min-h-20 py-2`} value={s} placeholder="예: 에어컨 2대는 그대로 두고 간다." onChange={(e) => { const arr = [...(x.customClauses ?? [""])]; arr[i] = e.target.value; up({ customClauses: arr }); }} />
              ))}
              <button type="button" className={btn} onClick={() => up({ customClauses: [...(x.customClauses ?? []), ""] })}>한 줄 더</button>
            </div>
          </>
        )}

        {show("done") && (
          <>
            <h2 className="text-lg font-bold">완성: {r.title}</h2>
            {r.missing.length > 0 ? (
              <div>
                <p className="font-semibold">비어 있는 칸 {r.missing.length}개는 밑줄로 남아요. 손으로 적어도 되고, 눌러서 채워도 돼요.</p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {r.missing.map((m) => <li key={m.field}><button type="button" className={btn} title={m.hint} onClick={() => setStep(STEPS.findIndex((s) => s.id === m.step))}>{m.field}</button></li>)}
                </ul>
              </div>
            ) : <p className="font-semibold">빠진 칸 없이 다 채웠어요.</p>}
            {r.warnings.length > 0 && <ul className="list-disc space-y-1 pl-5 text-sm">{r.warnings.map((w) => <li key={w}>{w}</li>)}</ul>}
            <div className="flex flex-wrap gap-2">
              <button type="button" className={btnPrimary} onClick={() => window.print()}>인쇄하기</button>
              <button type="button" className={btn} onClick={() => { window.print(); setMsg("인쇄 창에서 대상(프린터)을 「PDF로 저장」으로 고르면 PDF가 돼요."); }}>PDF로 저장</button>
              <button type="button" className={btn} onClick={downloadDoc}>워드 파일(.doc)</button>
              <button type="button" className={btn} onClick={shareLink}>보내기(카톡·문자)</button>
              <button type="button" className={btn} onClick={mail}>메일로 보내기</button>
              <button type="button" className={btn} onClick={() => navigator.clipboard?.writeText(r.text).then(() => setMsg("글을 복사했어요.")).catch(() => setMsg("복사하지 못했어요."))}>글 복사</button>
            </div>
            <p className="text-sm text-muted-foreground">보내기 링크에는 이름·주소·연락처·금액이 담겨요(주민등록번호는 빠져요). 저희 서버엔 남지 않지만 받는 사람과 메신저는 볼 수 있으니 계약 상대에게만 보내세요.</p>
            {msg && <p className="text-sm font-semibold" role="status">{msg}</p>}
          </>
        )}

        {!expert && <div className="flex flex-wrap justify-between gap-2 border-t border-border pt-3">
          <button type="button" className={btn} disabled={step === 0} onClick={() => setStep(step - 1)}>이전</button>
          {step < STEPS.length - 1 && <button type="button" className={btnPrimary} onClick={() => setStep(step + 1)}>다음: {STEPS[step + 1].label}</button>}
        </div>}
      </section>

      <Doc title={r.title} sections={r.sections} source={r.source} />

      <section className="space-y-3">
        <h2 className="text-lg font-bold">놓치기 쉬운 기한</h2>
        {r.deadlines.length ? (
          <table className="w-full border-collapse text-left text-sm">
            <thead><tr><th className="border-b border-border py-2">할 일</th><th className="border-b border-border py-2">언제까지</th><th className="border-b border-border py-2">근거</th></tr></thead>
            <tbody>{r.deadlines.map((d) => (
              <tr key={d.label} className="align-top"><td className="border-b border-border py-2 pr-2 font-semibold">{d.link ? <a className="text-primary underline underline-offset-4" href={d.link} rel="noopener">{d.label}</a> : d.label}</td><td className="border-b border-border py-2 pr-2 whitespace-nowrap">{d.date}</td><td className="border-b border-border py-2 text-muted-foreground">{d.basis}{d.note ? <span className="block">{d.note}</span> : null}</td></tr>
            ))}</tbody>
          </table>
        ) : <p className="text-sm text-muted-foreground">계약일·잔금일을 넣으면 신고·세금·갱신 기한을 날짜로 보여 줘요.</p>}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">서명 전에 확인하기</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {r.checklist.map((g) => (
            <div key={g.when}>
              <h3 className="font-semibold">{g.when}</h3>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">{g.items.map((it) => <li key={it.text}>{it.text}{it.link && <> <a className="text-primary underline underline-offset-4" href={it.link} rel="noopener">{it.linkLabel}</a></>}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-wrap items-center gap-2 border-t border-border pt-4 text-sm">
        <label className="flex min-h-11 items-center gap-2"><input type="checkbox" className="size-5" checked={saved} onChange={(e) => { setSaved(e.target.checked); if (!e.target.checked) try { localStorage.removeItem(STORE); } catch { /* 무시 */ } }} />이 기기에 쓰던 내용 저장하기</label>
        <button type="button" className={btn} onClick={() => { setX(empty(x.kind)); try { localStorage.removeItem(STORE); } catch { /* 무시 */ } history.replaceState(null, "", location.pathname); setFromLink(false); setStep(0); }}>처음부터 새로 쓰기</button>
        <span className="text-muted-foreground">{r.disclaimer}</span>
      </section>
    </div>
  );
}

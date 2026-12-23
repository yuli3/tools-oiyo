// 3D 출력비·시간 계산기 (2026-12-23). 계산: lib/print-cost.ts. 화면 글자는 ko/en 두 벌(dev/common 규칙).
import { useState } from "react";
import type { Locale } from "../../../lib/i18n";
import { EXAMPLE_PRICES, MATERIALS, PRINTERS, gramsFromVolume, printCost, swings, type Currency, type Material, type PrintJob, type Printer } from "../../../lib/print-cost";
import { ELECTRICITY_AS_OF } from "../../../lib/kr-electricity-2026";
import BarTrack from "../viz/BarTrack";
import { Chips, CopyButton, Field, ModeSwitch, inputCls, langOf, t } from "../dev/common";

const CURRENCY_OF: Record<string, Currency> = { ko: "KRW", en: "USD", ja: "JPY", zh: "CNY", fr: "EUR", es: "EUR", de: "EUR" };
const SYMBOL: Record<Currency, string> = { KRW: "₩", USD: "$", JPY: "¥", CNY: "¥", EUR: "€" };
const SIZES = [
  { g: 20, ko: "열쇠고리 (약 20g)", en: "Keychain (~20 g)" },
  { g: 60, ko: "작은 피규어·거치대 (약 60g)", en: "Small figure or stand (~60 g)" },
  { g: 150, ko: "화분·정리함 (약 150g)", en: "Planter or organizer (~150 g)" },
  { g: 400, ko: "큰 케이스·소품 (약 400g)", en: "Large case or prop (~400 g)" },
];
const PRINTER_LABEL: Record<Printer, { ko: string; en: string }> = {
  basic: { ko: "보통 FDM 프린터", en: "Typical FDM printer" },
  fast: { ko: "빠른 프린터 (CoreXY)", en: "Fast printer (CoreXY)" },
  resin: { ko: "레진(광경화) 프린터", en: "Resin printer" },
};
const SWING_LABEL: Record<string, { ko: string; en: string }> = {
  "weight×2": { ko: "무게 2배", en: "Twice the weight" },
  "filament×1.5": { ko: "재료값 1.5배", en: "Filament ×1.5" },
  "electricity×2": { ko: "전기요금 2배", en: "Electricity ×2" },
  "fail+20pt": { ko: "실패율 +20%p", en: "Failure rate +20 pts" },
  "labor+30min": { ko: "손질 30분 더", en: "30 more minutes of work" },
};

export default function PrintCostCalculator({ locale }: { locale: Locale }) {
  const lang = langOf(locale);
  const [easy, setEasy] = useState(true);
  const [cur, setCur] = useState<Currency>(CURRENCY_OF[locale] ?? "USD");
  const ex = EXAMPLE_PRICES[cur];
  const [byVolume, setByVolume] = useState(false);
  const [volume, setVolume] = useState(120);
  const [sell, setSell] = useState(false);
  const [j, setJ] = useState<PrintJob>(() => {
    const e = EXAMPLE_PRICES[CURRENCY_OF[locale] ?? "USD"];
    return { material: "pla", printer: "basic", grams: 60, hours: 0, pricePerKg: e.perKg.pla, kwhPrice: e.kwh, waste: 0.1, printerPrice: e.printer, printerLifeHours: 5000, laborRate: e.labor, laborMinutes: 10, failRate: 0.1, markup: 1 };
  });
  const set = (patch: Partial<PrintJob>) => setJ((prev) => ({ ...prev, ...patch }));
  const job: PrintJob = byVolume && !easy ? { ...j, grams: gramsFromVolume(volume, j.material) } : j;
  const c = printCost(job);
  const sw = swings(job);
  const swMax = Math.max(1e-9, ...sw.map((s) => Math.abs(s.delta)));

  const money = (n: number) => {
    const d = cur === "KRW" || cur === "JPY" ? 0 : 2;
    return `${SYMBOL[cur]}${n.toLocaleString(lang === "ko" ? "ko-KR" : "en-US", { minimumFractionDigits: d, maximumFractionDigits: d })}`;
  };
  const hm = (h: number) => {
    const m = Math.round(h * 60);
    return lang === "ko" ? `${Math.floor(m / 60)}시간 ${m % 60}분` : `${Math.floor(m / 60)} h ${m % 60} min`;
  };
  const num = (v: string) => Math.max(0, Number(v) || 0);
  const pickMaterial = (m: Material) => set({ material: m, pricePerKg: ex.perKg[m], printer: m === "resin" ? "resin" : j.printer === "resin" ? "basic" : j.printer, printerPrice: m === "resin" ? ex.resinPrinter : ex.printer });
  const pickCurrency = (k: Currency) => {
    setCur(k);
    const e = EXAMPLE_PRICES[k];
    set({ pricePerKg: e.perKg[j.material], kwhPrice: e.kwh, printerPrice: j.printer === "resin" ? e.resinPrinter : e.printer, laborRate: e.labor });
  };

  const parts = [
    { key: "material", ko: "재료", en: "Material", v: c.material, tone: "primary" as const },
    { key: "failure", ko: "실패 대비", en: "Failed prints", v: c.failure, tone: "warning" as const },
    { key: "wear", ko: "프린터 마모", en: "Printer wear", v: c.wear, tone: "foreground" as const },
    { key: "electricity", ko: "전기", en: "Electricity", v: c.electricity, tone: "muted" as const },
    { key: "labor", ko: "손질 시간", en: "Hands-on time", v: c.labor, tone: "destructive" as const },
  ];
  let acc = 0;
  const stack = parts.map((p) => {
    const from = acc;
    acc += c.total > 0 ? (p.v / c.total) * 100 : 0;
    return { from, to: acc, tone: p.tone };
  });
  const top = [...parts].sort((a, b) => b.v - a.v)[0];

  const headline = t(
    lang,
    `${MATERIALS[j.material].label} ${Math.round(job.grams)}g짜리는 약 ${hm(c.hours)} 걸리고, 한 개에 약 ${money(c.total)} 들어요 (추정).`,
    `A ${Math.round(job.grams)} g ${MATERIALS[j.material].label} print takes about ${hm(c.hours)} and costs about ${money(c.total)} each (estimate).`,
  );
  const memo = () =>
    [
      `[3D print cost] ${MATERIALS[j.material].label}, ${Math.round(job.grams)} g, ${hm(c.hours)}${c.hoursEstimated ? " (est.)" : ""}`,
      `material ${money(c.material)} · electricity ${money(c.electricity)} (${c.kwh.toFixed(2)} kWh) · wear ${money(c.wear)} · labor ${money(c.labor)} · failures ${money(c.failure)}`,
      `total ${money(c.total)}${sell ? ` · price ×${(1 + j.markup).toFixed(1)} = ${money(c.sellPrice)}` : ""}`,
      `https://tools.oiyo.net/${locale}/3d-print-cost-calculator/`,
    ].join("\n");

  return (
    <div className="space-y-5">
      <ModeSwitch easy={easy} onChange={setEasy} lang={lang} />
      <section aria-label={t(lang, "입력", "Inputs")} className="space-y-4">
        <Chips<Material> legend={t(lang, "무엇으로 뽑나요?", "Material")} value={j.material} onChange={pickMaterial} options={(Object.keys(MATERIALS) as Material[]).map((m) => ({ value: m, label: m === "resin" ? t(lang, "레진", "Resin") : MATERIALS[m].label }))} />
        {easy ? (
          <>
            <Chips<string> legend={t(lang, "얼마나 큰가요?", "How big is it?")} value={String(j.grams)} onChange={(v) => set({ grams: Number(v), hours: 0 })} options={SIZES.map((s) => ({ value: String(s.g), label: s[lang] }))} />
            {j.material !== "resin" && (
              <Chips<Printer> legend={t(lang, "어떤 프린터인가요?", "Which printer?")} value={j.printer} onChange={(p) => set({ printer: p, hours: 0 })} options={(["basic", "fast"] as Printer[]).map((p) => ({ value: p, label: PRINTER_LABEL[p][lang] }))} />
            )}
            <Field label={t(lang, `무게 ${Math.round(j.grams)}g — 끌어서 바꿔 보세요 (슬라이서에 나온 g을 넣으면 정확해요)`, `Weight ${Math.round(j.grams)} g — drag, or use the grams your slicer shows`)}>
              <input type="range" min={5} max={1000} step={5} value={j.grams} onChange={(e) => set({ grams: Number(e.target.value), hours: 0 })} className="mt-2 w-full" />
            </Field>
          </>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <Chips<string> legend={t(lang, "크기를 무엇으로 넣을까요?", "Enter size as")} value={byVolume ? "v" : "g"} onChange={(v) => setByVolume(v === "v")} options={[{ value: "g", label: t(lang, "무게(g)", "Weight (g)") }, { value: "v", label: t(lang, "부피(cm³)", "Volume (cm³)") }]} />
            {byVolume ? (
              <Field label={t(lang, "부피(cm³)", "Volume (cm³)")} hint={t(lang, `채움 반영된 실제 부피. ${MATERIALS[j.material].density}g/cm³로 바꿔 ${Math.round(job.grams)}g`, `Actual extruded volume. At ${MATERIALS[j.material].density} g/cm³ that is ${Math.round(job.grams)} g`)}><input type="number" min={0} value={volume} onChange={(e) => setVolume(num(e.target.value))} className={inputCls} /></Field>
            ) : (
              <Field label={t(lang, "무게(g)", "Weight (g)")} hint={t(lang, "슬라이서(Bambu Studio·PrusaSlicer·Cura)가 보여 주는 값", "As shown by your slicer")}><input type="number" min={0} value={j.grams} onChange={(e) => set({ grams: num(e.target.value) })} className={inputCls} /></Field>
            )}
            <Field label={t(lang, "출력 시간(시간)", "Print time (hours)")} hint={t(lang, `비우면 ${PRINTERS[j.printer].gramsPerHour}g/시간으로 어림`, `Leave 0 to estimate at ${PRINTERS[j.printer].gramsPerHour} g/h`)}><input type="number" min={0} step="0.1" value={j.hours} onChange={(e) => set({ hours: num(e.target.value) })} className={inputCls} /></Field>
            <Chips<Printer> legend={t(lang, "프린터", "Printer")} value={j.printer} onChange={(p) => set({ printer: p })} options={(Object.keys(PRINTERS) as Printer[]).map((p) => ({ value: p, label: PRINTER_LABEL[p][lang] }))} />
            <Chips<Currency> legend={t(lang, "통화", "Currency")} value={cur} onChange={pickCurrency} options={(Object.keys(EXAMPLE_PRICES) as Currency[]).map((k) => ({ value: k, label: k }))} />
            <Field label={t(lang, `재료값 (1kg, ${cur})`, `Filament or resin per kg (${cur})`)}><input type="number" min={0} value={j.pricePerKg} onChange={(e) => set({ pricePerKg: num(e.target.value) })} className={inputCls} /></Field>
            <Field label={t(lang, `전기요금 (1kWh, ${cur})`, `Electricity per kWh (${cur})`)} hint={t(lang, `평균 ${PRINTERS[j.printer].watts}W로 계산`, `Assumes ${PRINTERS[j.printer].watts} W average draw`)}><input type="number" min={0} step="0.01" value={j.kwhPrice} onChange={(e) => set({ kwhPrice: num(e.target.value) })} className={inputCls} /></Field>
            <Field label={t(lang, `버리는 재료 ${Math.round(j.waste * 100)}% (서포트·브림)`, `Waste ${Math.round(j.waste * 100)}% (supports, brim)`)}><input type="range" min={0} max={60} step={5} value={Math.round(j.waste * 100)} onChange={(e) => set({ waste: Number(e.target.value) / 100 })} className="mt-3 w-full" /></Field>
            <Field label={t(lang, `실패해서 다시 뽑을 확률 ${Math.round(j.failRate * 100)}%`, `Chance of a failed print ${Math.round(j.failRate * 100)}%`)}><input type="range" min={0} max={50} step={5} value={Math.round(j.failRate * 100)} onChange={(e) => set({ failRate: Number(e.target.value) / 100 })} className="mt-3 w-full" /></Field>
            <Field label={t(lang, `프린터 값 (${cur})`, `Printer price (${cur})`)}><input type="number" min={0} value={j.printerPrice} onChange={(e) => set({ printerPrice: num(e.target.value) })} className={inputCls} /></Field>
            <Field label={t(lang, "프린터 수명(출력 시간)", "Printer life (print hours)")}><input type="number" min={0} value={j.printerLifeHours} onChange={(e) => set({ printerLifeHours: num(e.target.value) })} className={inputCls} /></Field>
            <Field label={t(lang, `내 시간값 (1시간, ${cur})`, `Your hourly rate (${cur})`)} hint={lang === "ko" && cur === "KRW" ? "예시는 2026년 최저시급" : undefined}><input type="number" min={0} value={j.laborRate} onChange={(e) => set({ laborRate: num(e.target.value) })} className={inputCls} /></Field>
            <Field label={t(lang, "손질 시간(분): 준비·서포트 떼기·다듬기", "Hands-on minutes: setup, support removal, finishing")}><input type="number" min={0} value={j.laborMinutes} onChange={(e) => set({ laborMinutes: num(e.target.value) })} className={inputCls} /></Field>
          </div>
        )}
        <label className="flex min-h-11 items-center gap-2 text-sm text-foreground">
          <input type="checkbox" checked={sell} onChange={(e) => setSell(e.target.checked)} className="size-5" />
          {t(lang, "팔 거예요 (판매가도 보기)", "I want to sell it (show a price)")}
        </label>
        {sell && (
          <Field label={t(lang, `원가의 ${(1 + j.markup).toFixed(1)}배로 팔기`, `Sell at ${(1 + j.markup).toFixed(1)}× cost`)}>
            <input type="range" min={0} max={400} step={10} value={Math.round(j.markup * 100)} onChange={(e) => set({ markup: Number(e.target.value) / 100 })} className="mt-2 w-full" />
          </Field>
        )}
      </section>

      <div className="space-y-4 rounded-md border border-border bg-card px-4 py-4" aria-live="polite">
        <p className="text-base font-semibold text-foreground">{headline}</p>
        <p className="text-sm text-muted-foreground">{t(lang, `가장 큰 몫은 ${top.ko}${top.key === "labor" ? "이에요" : "예요"}.`, `The biggest share is ${top.en.toLowerCase()}.`)}{sell && t(lang, ` 판매가는 약 ${money(c.sellPrice)}예요.`, ` Suggested price: about ${money(c.sellPrice)}.`)}</p>

        <figure>
          <figcaption className="text-sm font-semibold text-foreground">{t(lang, "한 개 원가가 어디로 가나", "Where the cost of one print goes")}</figcaption>
          <div className="mt-2"><BarTrack segments={stack} /></div>
          <dl className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-5">
            {parts.map((p) => (
              <div key={p.key}>
                <dt className="text-xs text-muted-foreground">{p[lang]}</dt>
                <dd className="font-mono font-semibold text-foreground">{money(p.v)}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-xs text-muted-foreground">{t(lang, `막대 순서: 재료 → 실패 대비 → 마모 → 전기 → 손질. 전기 ${c.kwh.toFixed(2)}kWh, 1g당 ${money(c.perGram)}.`, `Bar order: material → failed prints → wear → electricity → hands-on. ${c.kwh.toFixed(2)} kWh, ${money(c.perGram)} per gram.`)}</p>
        </figure>

        <figure>
          <figcaption className="text-sm font-semibold text-foreground">{t(lang, "무엇이 원가를 가장 크게 바꾸나", "What moves the cost most")}</figcaption>
          <ul className="mt-2 space-y-2">
            {sw.map((s) => (
              <li key={s.key}>
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="text-muted-foreground">{SWING_LABEL[s.key][lang]}</span>
                  <span className="font-mono text-foreground">+{money(Math.abs(s.delta))}</span>
                </div>
                <BarTrack segments={[{ from: 0, to: (Math.abs(s.delta) / swMax) * 100, tone: "warning" }]} />
              </li>
            ))}
          </ul>
        </figure>

        <ul className="list-disc space-y-1 pl-5 text-xs leading-5 text-muted-foreground">
          <li>{t(lang, "재료값·프린터 값·속도·전력은 흔한 값으로 넣은 예시예요. 영수증과 슬라이서 값을 넣으면 정확해져요.", "Filament, printer price, speed and power are typical example values. Use your receipts and slicer numbers for accuracy.")}</li>
          {cur === "KRW" && <li>{`전기 예시 단가는 한전 주택용(저압) 201~400kWh 구간에서 1kWh를 더 쓸 때 값이에요(전력량·기후환경·연료비조정 요금에 부가세·전력기금 포함, ${ELECTRICITY_AS_OF} 확인).`}</li>}
          <li>{t(lang, "실패 대비는 '실패하면 재료·전기·마모를 한 번 더 쓴다'는 기댓값이에요.", "Failed prints is the expected cost of re-running material, power and wear.")}</li>
        </ul>
        <CopyButton text={memo} lang={lang} label={t(lang, "결과 메모 복사", "Copy summary")} />
      </div>

      <section aria-labelledby="no-printer" className="space-y-3 border-t border-border pt-5">
        <h2 id="no-printer" className="text-lg font-bold text-foreground">{t(lang, "프린터가 없다면: 공공 메이커스페이스", "No printer? Use a public makerspace")}</h2>
        {lang === "ko" ? (
          <>
            <p className="text-sm leading-6 text-muted-foreground">중소벤처기업부와 창업진흥원이 지원하는 메이커스페이스에서 3D 프린터를 빌리거나 교육을 받을 수 있어요. 2026년 운영 중인 곳은 47곳으로 줄었으니(중기부 자료, 2026-09 보도) 가기 전에 꼭 전화로 확인하세요. 동네 공공도서관·대학·과학관에도 장비실이 있는 곳이 많아요.</p>
            <ul className="divide-y divide-border border-y border-border text-sm">
              <li className="py-3"><a className="font-semibold text-primary underline" href="https://www.makeall.com/" rel="noopener" target="_blank">메이크올 (makeall.com)</a><span className="block text-muted-foreground">창업진흥원 메이커 스페이스 사업 안내에 걸린 관련 사이트(메이커 포털)</span></li>
              <li className="py-3"><a className="font-semibold text-primary underline" href="https://www.kised.or.kr/menu.es?mid=a10211010000" rel="noopener" target="_blank">창업진흥원 메이커 스페이스 사업 안내</a><span className="block text-muted-foreground">운영 기관 공식 안내. 창업진흥원 지역전략실 044-410-1959</span></li>
              <li className="py-3"><a className="font-semibold text-primary underline" href="https://www.k-startup.go.kr/" rel="noopener" target="_blank">K-Startup 창업지원포털</a><span className="block text-muted-foreground">중소벤처기업부 창업 지원 공고. 중소기업통합콜센터 국번 없이 1357</span></li>
              <li className="py-3"><a className="font-semibold text-primary underline" href="https://fablabs.io/labs?country=kr" rel="noopener" target="_blank">fablabs.io 한국 팹랩 목록</a><span className="block text-muted-foreground">Fab Foundation이 운영하는 세계 팹랩 목록</span></li>
            </ul>
          </>
        ) : (
          <>
            <p className="text-sm leading-6 text-muted-foreground">Fab labs, public libraries, universities and science centres often lend 3D printers or run them for a small material fee. Call ahead: opening hours and booking rules vary.</p>
            <ul className="divide-y divide-border border-y border-border text-sm">
              <li className="py-3"><a className="font-semibold text-primary underline" href="https://fablabs.io/labs" rel="noopener" target="_blank">fablabs.io lab directory</a><span className="block text-muted-foreground">The worldwide fab lab list run by the Fab Foundation, searchable by country</span></li>
              <li className="py-3"><a className="font-semibold text-primary underline" href="https://fabfoundation.org/global-community" rel="noopener" target="_blank">Fab Foundation global community</a><span className="block text-muted-foreground">Regional fab lab networks and contacts</span></li>
            </ul>
          </>
        )}
        <p className="text-xs leading-5 text-muted-foreground">
          {t(lang, "모델이 아직 없다면 ", "No model yet? ")}
          <a className="text-primary underline" href="https://support.claude.com/en/articles/19151300-get-started-with-claude-3d-builds" rel="noopener" target="_blank">Claude 3D Builds</a>
          {t(lang, "처럼 말로 설명해 출력 파일(3MF·STL)을 받는 도구를 쓸 수 있어요. 받은 파일을 슬라이서에 열면 무게(g)와 시간이 나와요. 무게를 버티거나 아이가 쓰는 물건은 실제로 시험해 보고 쓰세요.", " and similar tools turn a description into a 3MF or STL file. Open it in your slicer to get grams and time. Test anything that bears weight or is for children before use.")}
        </p>
      </section>
    </div>
  );
}

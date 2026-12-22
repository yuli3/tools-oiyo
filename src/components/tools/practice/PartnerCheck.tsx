// 거래처 점검 (2026-12-23). 표 올리기 → 국세청 상태 조회 → 확인할 거래만 → 가져가기.
// 계산과 판정: lib/partner-check.ts. 서버로 보내는 것은 사업자등록번호뿐이고, 상호·금액·날짜는 브라우저 안에 있어요.
import { useMemo, useRef, useState } from "react";
import {
  PARTNER_AS_OF, PARTNER_MAX_NUMBERS, PARTNER_SAMPLE, PARTNER_SAMPLE_STATUS, checkPartners, fetchStatuses, formatBizNo, inquiryText,
  partnerReceipt, partnersCsv, readPartners, uniqueNumbers, type PartnerLine, type VendorStatus,
} from "../../../lib/partner-check";
import CompareBars from "../viz/CompareBars";
import { track } from "../viz/track";
import { copyText, saveBlob } from "./copyText";
import { readTableFile } from "./readTableFile";

const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;
const TOOL = { tool_id: "business-partner-check" };
const SHOWN = 50;
const toMap = (list: VendorStatus[]) => new Map(list.map((s) => [s.businessNumber.replace(/\D/g, ""), s]));
const kst = (iso: string) => (iso ? new Date(iso).toLocaleString("ko-KR", { timeZone: "Asia/Seoul", dateStyle: "medium", timeStyle: "short" }) : "");
const button = "min-h-11 rounded-md border border-border px-4 text-sm font-semibold text-foreground hover:bg-muted disabled:opacity-50";
const primary = "min-h-11 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-50";

export default function PartnerCheck() {
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("");
  const [column, setColumn] = useState<number | undefined>();
  const [paste, setPaste] = useState("");
  const [statuses, setStatuses] = useState<Map<string, VendorStatus>>(new Map());
  const [checkedAt, setCheckedAt] = useState("");
  const [sample, setSample] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(0);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const input = useRef<HTMLInputElement>(null);

  const table = useMemo(() => readPartners(text, column), [text, column]);
  const numbers = useMemo(() => uniqueNumbers(table.rows), [table]);
  const result = useMemo(() => checkPartners(table.rows, statuses), [table, statuses]);
  const left = numbers.filter((n) => !statuses.has(n));
  const looked = statuses.size > 0;

  const load = (next: string, name: string) => {
    setText(next);
    setFileName(name);
    setColumn(undefined);
    setStatuses(new Map());
    setCheckedAt("");
    setSample(false);
    setError("");
  };
  const onFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      if (file.size > 20_000_000) throw new Error("20MB보다 큰 파일은 읽지 않아요.");
      load(await readTableFile(file), file.name);
      track("partner_check_file", TOOL, true);
    } catch (e) {
      load("", "");
      setError(e instanceof Error && /[가-힣]/.test(e.message) ? e.message : "파일을 읽지 못했어요. CSV나 .xlsx로 저장해 다시 올려 주세요.");
    }
    if (input.current) input.current.value = "";
  };
  const showSample = () => {
    load(PARTNER_SAMPLE, "예시 매입 목록");
    setStatuses(toMap(PARTNER_SAMPLE_STATUS));
    setSample(true);
  };
  const lookUp = async () => {
    setBusy(true);
    setError("");
    setDone(0);
    const r = await fetchStatuses(left.slice(0, PARTNER_MAX_NUMBERS), setDone);
    setStatuses((prev) => new Map([...prev, ...r.got]));
    if (r.checkedAt) setCheckedAt(r.checkedAt);
    setError(r.error);
    setBusy(false);
    track("partner_check_lookup", { ...TOOL, ok: String(!r.error) }, true);
  };
  const copy = async (key: string, value: string) => {
    setCopied((await copyText(value)) ? key : `${key}-fail`);
    setTimeout(() => setCopied(""), 1800);
  };
  const copyLabel = (key: string, label: string) => (copied === key ? "복사했어요" : copied === `${key}-fail` ? "복사가 막혔어요" : label);

  const card = (l: PartnerLine) => (
    <li key={l.row.line} className="rounded-md border border-border bg-background p-3 text-sm">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-semibold text-foreground">{l.row.name || (l.row.digits ? formatBizNo(l.row.digits) : l.row.raw)}</p>
        <span className="rounded bg-muted px-2 py-0.5 text-xs font-semibold text-foreground">{l.verdict.tag}</span>
      </div>
      <p className="mt-1 text-xs tabular-nums text-muted-foreground">
        {[l.row.digits ? formatBizNo(l.row.digits) : l.row.raw, l.row.date, l.row.supply !== null ? `공급가액 ${won(l.row.supply)}` : "", l.row.vat ? `세액 ${won(l.row.vat)}` : ""].filter(Boolean).join(" · ")}
      </p>
      <p className="mt-2 leading-6 text-foreground">{l.verdict.why}</p>
      {l.verdict.level === "check" && (
        <button type="button" onClick={() => void copy(`ask-${l.row.line}`, inquiryText(l))} className={`mt-2 ${button}`}>{copyLabel(`ask-${l.row.line}`, "물어볼 문자 복사")}</button>
      )}
    </li>
  );

  return (
    <div className="space-y-6">
      <section aria-labelledby="pc-file" className="space-y-3">
        <h3 id="pc-file" className="text-base font-semibold text-foreground">1. 매입 목록 올리기</h3>
        <p className="text-sm leading-6 text-muted-foreground">홈택스에서 내려받은 세금계산서 목록이나 거래처 엑셀이면 돼요. 사업자등록번호 열을 알아서 찾아요.</p>
        <div className="flex flex-wrap gap-2">
          <label className={`inline-flex cursor-pointer items-center ${primary}`}>
            파일 고르기
            <input ref={input} type="file" accept=".csv,.tsv,.txt,.xlsx,.xls" className="sr-only" onChange={(e) => void onFile(e.target.files?.[0])} />
          </label>
          <button type="button" onClick={showSample} className={button}>예시로 먼저 보기</button>
        </div>
        <details>
          <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold text-foreground">표나 번호를 붙여 넣기</summary>
          <label className="mt-1 block">
            <span className="text-xs text-muted-foreground">엑셀에서 머리글까지 복사하거나, 번호만 한 줄에 하나씩 적으세요.</span>
            <textarea value={paste} onChange={(e) => setPaste(e.target.value)} spellCheck={false} className="mt-1 h-32 w-full rounded-md border border-border bg-background p-3 font-mono text-base text-foreground" />
          </label>
          <button type="button" onClick={() => load(paste, "붙여 넣은 표")} disabled={!paste.trim()} className={`mt-2 ${button}`}>이 표 읽기</button>
        </details>
        <p className="text-xs leading-5 text-muted-foreground">국세청 조회를 위해 사업자등록번호만 저희 서버로 보내고, 서버는 번호를 저장하지 않아요. 상호·금액·날짜는 이 브라우저 밖으로 나가지 않아요.</p>
        {error && <p role="alert" className="rounded-md bg-muted p-3 text-sm text-foreground">{error}</p>}
      </section>

      {text && (
        <section aria-labelledby="pc-look" className="space-y-3">
          <h3 id="pc-look" className="text-base font-semibold text-foreground">2. 국세청 상태 조회</h3>
          {table.column === null ? (
            <p className="text-sm text-foreground">사업자등록번호를 찾지 못했어요. 숫자 10자리 번호가 있는 열이 있는지 확인해 주세요.</p>
          ) : (
            <>
              <p className="text-sm text-foreground" aria-live="polite">
                {busy ? `조회하고 있어요. ${done.toLocaleString("ko-KR")} / ${left.length.toLocaleString("ko-KR")}곳` : `${fileName}: 거래 ${table.rows.length.toLocaleString("ko-KR")}건, 거래처 ${numbers.length.toLocaleString("ko-KR")}곳을 읽었어요.`}
              </p>
              {!table.hasDate && <p className="text-xs text-muted-foreground">거래일 열이 없어 폐업일과 견주지는 못해요. 지금 상태만 알려 드려요.</p>}
              {table.columns.length > 1 && (
                <label className="block text-sm text-foreground">
                  거래처 번호가 있는 열
                  <select value={table.column} onChange={(e) => setColumn(Number(e.target.value))} className="mt-1 block min-h-11 w-full rounded-md border border-border bg-background px-2 text-base text-foreground sm:w-auto">
                    {table.columns.map((c) => <option key={c.index} value={c.index}>{c.label} ({c.distinct}곳)</option>)}
                  </select>
                </label>
              )}
              {!sample && left.length > 0 && (
                <button type="button" onClick={() => void lookUp()} disabled={busy} className={primary}>{looked ? `남은 ${left.length}곳 이어서 조회` : `${Math.min(left.length, PARTNER_MAX_NUMBERS)}곳 조회하기`}</button>
              )}
              {left.length > PARTNER_MAX_NUMBERS && <p className="text-xs text-muted-foreground">한 번에 {PARTNER_MAX_NUMBERS.toLocaleString("ko-KR")}곳까지 조회해요. 끝나면 이어서 조회할 수 있어요.</p>}
              {sample && <p className="text-xs text-muted-foreground">지어낸 거래처와 상태예요. 국세청에 조회하지 않았어요.</p>}
            </>
          )}
        </section>
      )}

      {looked && (
        <>
          <section aria-labelledby="pc-result" className="space-y-3">
            <h3 id="pc-result" className="text-base font-semibold text-foreground">3. {result.check.length ? `신고 전에 확인할 거래 ${result.check.length}건` : "신고 전에 확인할 거래가 없어요"}</h3>
            {result.vatToCheck > 0 && <p className="text-sm text-foreground">이 거래들에 적힌 세액은 모두 <strong className="tabular-nums">{won(result.vatToCheck)}</strong>이에요.</p>}
            <CompareBars
              title="거래를 이렇게 나눴어요"
              items={[
                { label: "확인 필요", value: result.check.length },
                { label: "참고", value: result.note.length },
                { label: "이상 없음", value: result.ok.length },
                ...(result.pending.length ? [{ label: "조회 전", value: result.pending.length }] : []),
              ]}
              format={(n) => `${n.toLocaleString("ko-KR")}건`}
            />
            {result.check.length > 0 && <ul className="space-y-2">{result.check.slice(0, SHOWN).map(card)}</ul>}
            {result.check.length > SHOWN && <p className="text-xs text-muted-foreground">화면에는 {SHOWN}건까지 보여요. 전체는 아래 점검표에 있어요.</p>}
            {result.note.length > 0 && (
              <details>
                <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold text-foreground">참고할 거래 {result.note.length}건</summary>
                <ul className="mt-1 space-y-2">{result.note.slice(0, SHOWN).map(card)}</ul>
              </details>
            )}
          </section>

          <section aria-labelledby="pc-take" className="space-y-3">
            <h3 id="pc-take" className="text-base font-semibold text-foreground">4. 가져가기</h3>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={primary}
                onClick={() => {
                  saveBlob(new Blob(["\uFEFF" + partnersCsv(result.lines, sample ? "예시" : kst(checkedAt))], { type: "text/csv;charset=utf-8" }), "거래처-점검표.csv");
                  track("partner_check_download", TOOL, true);
                }}
              >
                점검표(CSV) 내려받기
              </button>
              <button type="button" className={button} onClick={() => void copy("receipt", partnerReceipt(result, sample ? "예시" : kst(checkedAt)))}>{copyLabel("receipt", "점검 기록 복사")}</button>
            </div>
            <p className="text-xs leading-5 text-muted-foreground">점검 기록에는 조회 시각, 건수, 근거 조문만 있고 거래처 이름과 번호는 없어요.</p>
          </section>
        </>
      )}

      <p className="text-xs leading-5 text-muted-foreground">
        조회한 시점의 국세청 상태예요. 매입세액 공제가 되는지는 증빙과 사실관계로 정해지니, 금액이 크면 관할 세무서(국번 없이 126)나 세무 대리인에게 확인하세요. 기준일 {PARTNER_AS_OF}.
      </p>
    </div>
  );
}

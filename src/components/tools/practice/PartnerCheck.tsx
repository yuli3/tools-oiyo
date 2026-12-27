// 거래처 점검 (2026-12-23). 세운 원칙: 한 가지씩 묻고, 그림 먼저, 질문도 우리가 먼저, 자세한 정보는 펼치면 차례로.
// 계산과 판정: lib/partner-check.ts, 질문과 답: lib/partner-guide.ts.
// 서버로 보내는 것은 사업자등록번호뿐이고, 상호·금액·날짜는 브라우저 안에 있어요.
import { useMemo, useRef, useState } from "react";
import {
  PARTNER_AS_OF, PARTNER_MAX_NUMBERS, PARTNER_SAMPLE, PARTNER_SAMPLE_STATUS, checkPartners, fetchStatuses, formatBizNo, inquiryText,
  partnerReceipt, partnersCsv, readPartners, uniqueNumbers, type PartnerLine, type VendorStatus,
} from "../../../lib/partner-check";
import { groupLines, type PartnerGroup } from "../../../lib/partner-guide";
import { track } from "../viz/track";
import { copyText, saveBlob } from "./copyText";
import { HelpBar, Passbook, bigMain, bigSub, useHeadingFocus } from "./EasyParts";
import { AskFirst, LawLinks, Pick, PickFace, PickGrid, ReadyAnswers, button, field, more, pickClass, textLink, useAdsAfter, wide } from "./GuideParts";
import PartnerPicture, { ClosedLine } from "./PartnerPicture";
import { readTableFile } from "./readTableFile";

const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;
const num = (n: number) => n.toLocaleString("ko-KR");
const TOOL = { tool_id: "business-partner-check" };
const SHOWN = 5;
const MANY = 50;
const toMap = (list: VendorStatus[]) => new Map(list.map((s) => [s.businessNumber.replace(/\D/g, ""), s]));
const kst = (iso: string) => (iso ? new Date(iso).toLocaleString("ko-KR", { timeZone: "Asia/Seoul", dateStyle: "medium", timeStyle: "short" }) : "");
const nameOf = (l: PartnerLine) => l.row.name || (l.row.digits ? formatBizNo(l.row.digits) : l.row.raw);

/** 문자 복사 단추. 결과를 단추 자리에서 바로 알려 줘요. */
function CopyButton({ text, label, className = button }: { text: string; label: string; className?: string }) {
  const [state, setState] = useState("");
  return (
    <button type="button" className={className} onClick={async () => { setState((await copyText(text)) ? "복사했어요" : "복사가 막혔어요"); setTimeout(() => setState(""), 1800); }}>
      <span aria-live="polite">{state || label}</span>
    </button>
  );
}

function Deal({ line, ask }: { line: PartnerLine; ask: boolean }) {
  const { row, status } = line;
  return (
    <li className="py-3">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold text-foreground">{nameOf(line)}</p>
          <p className="text-base tabular-nums text-muted-foreground">{[row.date, row.supply !== null ? won(row.supply) : ""].filter(Boolean).join(" · ") || `${row.line}번째 줄`}</p>
        </div>
        {ask && <CopyButton text={inquiryText(line)} label="문자 복사" className={`shrink-0 ${button}`} />}
      </div>
      {status?.statusCode === "03" && status.closedDate && row.date && <ClosedLine closed={status.closedDate} deal={row.date} />}
    </li>
  );
}

function Group({ group: g }: { group: PartnerGroup }) {
  const [all, setAll] = useState(false);
  const check = g.level === "check";
  return (
    <article className="motion-step-in py-2">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-sans text-2xl font-bold leading-9 text-foreground">{g.guide.plain}</h3>
        <span className={`shrink-0 rounded-md px-2 py-1 text-sm font-bold tabular-nums ${check ? "bg-warning text-warning-foreground" : "bg-muted text-foreground"}`}>{num(g.lines.length)}건</span>
      </div>
      <p className="mt-1 text-lg leading-8 text-foreground">{g.guide.what}</p>
      <ul className="mt-1 divide-y divide-border">{g.lines.slice(0, all ? MANY : SHOWN).map((l) => <Deal key={l.row.line} line={l} ask={check} />)}</ul>
      {!all && g.lines.length > SHOWN && <button type="button" className={textLink} onClick={() => setAll(true)}>{num(g.lines.length - SHOWN)}건 더 보기</button>}
      {all && g.lines.length > MANY && <p className="text-xs text-muted-foreground">화면에는 {MANY}건까지 보여요. 전체는 아래 점검표에 있어요.</p>}
      <AskFirst ask={g.guide.ask} onPick={() => track("partner_ask", { ...TOOL, topic: g.tag }, true)} />
      <ReadyAnswers ready={g.guide.ready} onOpen={() => track("partner_ready", { ...TOOL, topic: g.tag }, true)} />
      <details className="mt-2">
        <summary className={more}>더 자세히 보기</summary>
        <dl className="space-y-2 pb-2 text-sm leading-6 text-foreground">
          <div><dt className="font-semibold">판정 이름</dt><dd>{g.tag}</dd></div>
          {g.lines.slice(0, SHOWN).map((l) => (
            <div key={l.row.line}>
              <dt className="font-semibold">{nameOf(l)}{l.row.digits && l.row.name ? ` (${formatBizNo(l.row.digits)})` : ""}</dt>
              <dd>{l.verdict.why}{l.row.vat ? ` 적힌 세액은 ${won(l.row.vat)}이에요.` : ""}</dd>
            </div>
          ))}
          <div><dt className="font-semibold">법 근거</dt><dd>{g.guide.basis}</dd></div>
        </dl>
        <p className="flex flex-wrap gap-x-4 text-sm"><LawLinks basis={g.guide.basis} /></p>
      </details>
    </article>
  );
}

export default function PartnerCheck() {
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("");
  const [column, setColumn] = useState<number | undefined>();
  const [paste, setPaste] = useState("");
  const [mode, setMode] = useState<"start" | "paste" | "help">("start");
  const run = useRef(0);
  const [statuses, setStatuses] = useState<Map<string, VendorStatus>>(new Map());
  const [checkedAt, setCheckedAt] = useState("");
  const [sample, setSample] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(0);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [ok, setOk] = useState<string[]>([]);
  const detail = useRef<HTMLElement>(null);

  const table = useMemo(() => readPartners(text, column), [text, column]);
  const numbers = useMemo(() => uniqueNumbers(table.rows), [table]);
  const result = useMemo(() => checkPartners(table.rows, statuses), [table, statuses]);
  const left = numbers.filter((n) => !statuses.has(n));
  const looked = statuses.size > 0;

  const groups = useMemo(() => groupLines(result), [result]);
  const checks = groups.filter((g) => g.level === "check");
  const sel = checks.find((g) => g.key === picked) ?? checks.find((g) => !ok.includes(g.key));
  const mark = (key: string) => {
    setOk(ok.includes(key) ? ok.filter((x) => x !== key) : [...ok, key]);
    setPicked(ok.includes(key) ? key : null);
  };
  const select = (key: string) => {
    setPicked(key);
    requestAnimationFrame(() => detail.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
  };

  const lookUp = async (targets: string[]) => {
    const mine = ++run.current;
    setBusy(true);
    setError("");
    setDone(0);
    const r = await fetchStatuses(targets.slice(0, PARTNER_MAX_NUMBERS), (n) => { if (mine === run.current) setDone(n); });
    // 그 사이에 다른 표를 올렸으면 앞의 결과는 버려요.
    if (mine !== run.current) return;
    setStatuses((prev) => new Map([...prev, ...r.got]));
    if (r.checkedAt) setCheckedAt(r.checkedAt);
    setError(r.error);
    setBusy(false);
    track("partner_check_lookup", { ...TOOL, ok: String(!r.error) }, true);
  };
  const reset = () => {
    run.current++;
    setText("");
    setFileName("");
    setColumn(undefined);
    setStatuses(new Map());
    setCheckedAt("");
    setSample(false);
    setBusy(false);
    setError("");
    setMode("start");
    setPicked(null);
    setOk([]);
  };
  const load = (next: string, name: string) => {
    reset();
    const read = readPartners(next);
    if (read.column === null) return setError("사업자등록번호를 찾지 못했어요. 숫자 10자리 번호가 있는 열이 있는지 확인해 주세요.");
    setText(next);
    setFileName(name);
    const targets = uniqueNumbers(read.rows);
    if (targets.length) void lookUp(targets);
  };
  const onFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      if (file.size > 20_000_000) throw new Error("20MB보다 큰 파일은 읽지 않아요.");
      load(await readTableFile(file), file.name);
      track("partner_check_file", TOOL, true);
    } catch (e) {
      reset();
      setError(e instanceof Error && /[가-힣]/.test(e.message) ? e.message : "파일을 읽지 못했어요. CSV나 .xlsx로 저장해 다시 올려 주세요.");
    }
    if (input.current) input.current.value = "";
  };
  const showSample = () => {
    reset();
    setText(PARTNER_SAMPLE);
    setFileName("예시 매입 목록");
    setStatuses(toMap(PARTNER_SAMPLE_STATUS));
    setSample(true);
  };
  const changeColumn = (next: number) => {
    setColumn(next);
    setStatuses(new Map());
    const targets = uniqueNumbers(readPartners(text, next).rows);
    if (targets.length) void lookUp(targets);
  };
  // 번호가 모두 틀렸으면 조회할 것이 없어도 결과를 보여요.
  const show = !!text && !busy && (looked || numbers.length === 0);
  useAdsAfter(show);
  const head = useHeadingFocus(show ? "result" : text ? "busy" : mode);
  const stamp = sample ? "예시" : kst(checkedAt);
  const checked = result.lines.length - result.pending.length;

  return (
    <div className="space-y-8 break-keep">
      <section aria-label="점검할 목록 고르기">
        {!text ? (
          <div key={mode} className="motion-step-in">
            {mode === "start" && (
              <>
                <h2 ref={head} tabIndex={-1} className="scroll-mt-24 font-sans text-3xl font-bold leading-10 text-foreground outline-none">무엇을 가지고 있나요?</h2>
                <PickGrid>
                  <label className={pickClass}>
                    <PickFace icon="📄" label="엑셀·CSV 파일" hint="홈택스 매입 목록, 거래처 표" />
                    <input ref={input} type="file" accept=".csv,.tsv,.txt,.xlsx,.xls" className="sr-only" onChange={(e) => void onFile(e.target.files?.[0])} />
                  </label>
                  <Pick icon="🔢" label="번호만 있어요" hint="한 개도 괜찮아요" onClick={() => setMode("paste")} />
                  <Pick icon="🏠" label="아직 없어요" hint="받는 방법 보기" onClick={() => setMode("help")} />
                  <Pick icon="👀" label="예시로 볼래요" hint="지어낸 거래처 6곳" onClick={showSample} />
                </PickGrid>
              </>
            )}
            {mode === "paste" && (
              <>
                <h2 ref={head} tabIndex={-1} className="scroll-mt-24 font-sans text-3xl font-bold leading-10 text-foreground outline-none">번호를 붙여 넣으세요</h2>
                <label className="mt-2 block text-lg leading-8 text-foreground">
                  한 줄에 하나씩이면 돼요. 엑셀 표를 머리글까지 복사해 넣어도 읽어요.
                  <textarea value={paste} onChange={(e) => setPaste(e.target.value)} spellCheck={false} placeholder="123-45-67890" className="mt-2 h-32 w-full rounded-md border border-border bg-background p-3 text-xl text-foreground" />
                </label>
                <button type="button" onClick={() => load(paste, "붙여 넣은 번호")} disabled={!paste.trim()} className={`mt-3 ${bigMain}`}>국세청에 조회하기</button>
                <button type="button" className={`mt-3 ${bigSub}`} onClick={() => setMode("start")}>← 뒤로</button>
              </>
            )}
            {mode === "help" && (
              <>
                <h2 ref={head} tabIndex={-1} className="scroll-mt-24 font-sans text-3xl font-bold leading-10 text-foreground outline-none">홈택스에서 이렇게 받아요</h2>
                <ol className="mt-2 list-decimal space-y-2 pl-6 text-lg leading-8 text-foreground">
                  <li><a className="text-primary underline" href="https://www.hometax.go.kr" target="_blank" rel="noopener">홈택스</a>에 로그인해요.</li>
                  <li>전자세금계산서 목록 조회에서 「매입」과 기간을 골라요.</li>
                  <li>목록을 엑셀로 내려받아 여기로 가져와요.</li>
                </ol>
                <p className="mt-2 text-lg leading-8 text-foreground">로그인은 홈택스에서만 하세요. 여기서는 비밀번호나 인증서를 묻지 않아요.</p>
                <button type="button" className={`mt-3 ${bigSub}`} onClick={() => setMode("start")}>← 뒤로</button>
              </>
            )}
            <p className="my-5 text-base leading-7 text-muted-foreground">사업자등록번호만 저희 서버를 거쳐 국세청에 물어보고, 저장하지 않아요. 상호와 금액은 이 기기 밖으로 나가지 않아요.</p>
            <HelpBar />
          </div>
        ) : (
          <p className="flex items-center justify-between gap-3 text-sm text-foreground">
            <span className="min-w-0 break-words">{fileName} · 거래 {num(table.rows.length)}건, 거래처 {num(numbers.length)}곳</span>
            <button type="button" className="min-h-11 shrink-0 font-semibold text-primary underline" onClick={reset}>다시 고르기</button>
          </p>
        )}
        {busy && <p className="mt-3 text-base font-semibold text-foreground" role="status">국세청에 묻고 있어요. {num(done)} / {num(Math.min(left.length, PARTNER_MAX_NUMBERS))}곳</p>}
        {error && <p role="alert" className="mt-3 border-l-4 border-warning pl-3 text-sm leading-6 text-foreground">{error}</p>}
        {text && !busy && !sample && left.length > 0 && <button type="button" onClick={() => void lookUp(left)} className={`mt-3 ${wide}`}>{looked ? `남은 ${num(left.length)}곳 이어서 조회` : `${num(Math.min(left.length, PARTNER_MAX_NUMBERS))}곳 다시 조회`}</button>}
      </section>

      {show && (
        <>
          <section aria-labelledby="pc-result">
            <h2 id="pc-result" ref={head} tabIndex={-1} className="scroll-mt-24 font-sans text-3xl font-bold leading-10 text-foreground outline-none">
              {result.check.length ? <>거래 {num(checked)}건 중 <span className="text-primary">{num(result.check.length)}건</span>만 다시 보세요</> : <>다시 볼 거래가 <span className="text-primary">없어요</span></>}
            </h2>
            <p className="mb-4 mt-1 text-lg leading-8 text-muted-foreground">
              {sample ? "지어낸 거래처예요. 국세청에 조회하지 않았어요." : `${stamp} 국세청 상태예요.`}
              {result.vatToCheck > 0 && ` 다시 볼 거래에 적힌 세액은 모두 ${won(result.vatToCheck)}이에요.`}
              {!table.hasDate && " 거래일이 없는 목록이라 지금 상태만 알려 드려요."}
            </p>
            <PartnerPicture lines={result.lines} />
          </section>

          {checks.length > 0 && (
            <section aria-labelledby="pc-check">
              <h2 id="pc-check" className="mb-2 font-sans text-lg font-bold text-foreground">위에서부터 하나씩 확인하세요</h2>
              <Passbook rows={checks.map((g) => ({ id: g.key, left: `${num(g.lines.length)}건`, label: g.guide.plain }))} done={ok} current={sel?.key} onSelect={select} onStamp={mark} />
            </section>
          )}
          {sel && (
            <section ref={detail} aria-label="지금 확인할 것" className="scroll-mt-20">
              <p className="text-lg font-bold text-primary">지금은 이것만 보세요</p>
              <Group key={sel.key} group={sel} />
              <button type="button" className={`mt-2 ${bigMain}`} onClick={() => mark(sel.key)}>{ok.includes(sel.key) ? "아직 확인 안 했어요" : "확인했어요"}</button>
            </section>
          )}
          {groups.some((g) => g.level === "note") && (
            <details>
              <summary className={more}>알아만 두면 되는 거래 {num(result.note.length)}건</summary>
              {groups.filter((g) => g.level === "note").map((g) => <Group key={g.key} group={g} />)}
            </details>
          )}

          <section aria-labelledby="pc-take" className="space-y-3">
            <h2 id="pc-take" className="text-xl font-bold text-foreground">점검한 결과를 남겨 두세요</h2>
            <p className="text-sm leading-6 text-muted-foreground">거래마다 판정과 이유가 적힌 표예요. 신고 자료에 붙이거나 세무 대리인에게 보내면 돼요.</p>
            <button
              type="button"
              className={wide}
              onClick={() => {
                saveBlob(new Blob(["\uFEFF" + partnersCsv(result.lines, stamp)], { type: "text/csv;charset=utf-8" }), "거래처-점검표.csv");
                track("partner_check_download", TOOL, true);
              }}
            >
              점검표 내려받기 (엑셀에서 열려요)
            </button>
            <details>
              <summary className={more}>점검 기록과 조회 방법 보기</summary>
              <div className="space-y-3 pb-2">
                {table.columns.length > 1 && !sample && (
                  <label className="block text-sm font-semibold text-foreground">
                    거래처 번호가 있는 열
                    <select value={table.column ?? undefined} onChange={(e) => changeColumn(Number(e.target.value))} className={field}>
                      {table.columns.map((c) => <option key={c.index} value={c.index}>{c.label} ({c.distinct}곳)</option>)}
                    </select>
                    <span className="mt-1 block text-xs font-normal text-muted-foreground">서로 다른 번호가 가장 많은 열을 거래처로 봤어요. 틀리면 바꾸세요. 다시 조회해요.</span>
                  </label>
                )}
                <pre className="whitespace-pre-wrap break-words border-l-4 border-border pl-3 font-sans text-sm leading-6 text-muted-foreground">{partnerReceipt(result, stamp)}</pre>
                <CopyButton text={partnerReceipt(result, stamp)} label="점검 기록 복사" />
                <p className="text-xs leading-5 text-muted-foreground">점검 기록에는 거래처 이름과 번호가 없어요.</p>
              </div>
            </details>
          </section>
        </>
      )}

      <p className="text-xs leading-5 text-muted-foreground">
        조회한 시점의 국세청 상태예요. 매입세액 공제가 되는지는 증빙과 사실관계로 정해지니, 금액이 크면 관할 세무서(국번 없이 126)나 세무 대리인에게 확인하세요. 기준일 {PARTNER_AS_OF}.
      </p>
    </div>
  );
}

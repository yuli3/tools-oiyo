// 내 사업 자료 작업대 (2026-12-09). 세운: "Clove(클로브AI)·비즈넵처럼 도움이 되는 도구. 공익성을 위해 무료."
// 통장·카드 파일 여러 개를 올리면 ① 자동 분류 ② 달별 돈 흐름 ③ 부가세·종합소득세 신고 준비 요약을 한 번에 보여 줘요.
// 쉬운 설명: 파일 올리기 → 확인할 거래만 → 요약 복사. 전문가: 모든 거래와 계정 바꾸기, 표 내려받기.
// 계산: lib/my-books-desk.ts (분류 규칙은 장부 입력 자료 정리기와 같은 코드). 파일은 브라우저 안에서만 읽고 서버로 보내지 않아요.
import { useMemo, useRef, useState } from "react";
import { DESK_AS_OF, DESK_MAX_FILES, DESK_SAMPLE_BANK, DESK_SAMPLE_CARD, buildDesk, deskLinesCsv, deskReportText, detectSource, rowsToText, type Cell } from "../../../lib/my-books-desk";
import type { Source } from "../../../lib/bookkeeping-bridge-2026";
import CompareBars from "../viz/CompareBars";
import ModeToggle from "../viz/ModeToggle";
import { track } from "../viz/track";
import { useAdvisoryMode } from "../viz/useAdvisoryMode";

const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;
const ACCOUNTS = ["복리후생비", "기업업무추진비", "여비교통비", "차량유지비", "통신비", "수도광열비", "소모품비", "지급수수료", "광고선전비", "운반비", "지급임차료", "건물관리비", "보험료", "세금과공과", "교육훈련비", "급여", "이자비용", "외상매출금", "미지급금", "미지급세금", "예수금", "단기차입금", "가지급금", "미분류"];
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

interface Loaded {
  id: number;
  name: string;
  text: string;
  source: Source;
}

/** 은행 CSV는 EUC-KR(완성형)로 저장된 것이 많아요. UTF-8로 읽다 깨지면 EUC-KR로 다시 읽어요. */
function decode(buf: ArrayBuffer): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(buf);
  } catch {
    return new TextDecoder("euc-kr").decode(buf);
  }
}

/** 은행이 .xls 이름으로 주는 파일 가운데 상당수는 사실 HTML 표예요. 그 표를 칸으로 읽어요. */
function htmlTableRows(html: string): Cell[][] {
  const doc = new DOMParser().parseFromString(html, "text/html");
  return [...doc.querySelectorAll("tr")].map((tr) => [...tr.querySelectorAll("th,td")].map((td) => td.textContent ?? ""));
}

async function readFile(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const head = new Uint8Array(buf.slice(0, 4));
  // xlsx는 zip이라 "PK"로 시작해요.
  if (head[0] === 0x50 && head[1] === 0x4b) {
    const { readSheet } = await import("read-excel-file/browser");
    return rowsToText((await readSheet(file)) as Cell[][]);
  }
  // 옛 엑셀(.xls) 바이너리. 읽는 코드를 넣지 않았어요(크고 오래된 형식).
  if (head[0] === 0xd0 && head[1] === 0xcf) throw new Error("옛 엑셀(.xls) 형식은 읽지 못해요. 엑셀에서 열어 .xlsx나 CSV로 다시 저장해 올리거나, 표를 복사해 아래에 붙여 넣어 주세요.");
  const text = decode(buf);
  if (/<table[\s>]/i.test(text)) return rowsToText(htmlTableRows(text));
  return text;
}

export default function MyBooksDesk() {
  const [mode, setMode] = useAdvisoryMode("my-books-desk");
  const easy = mode === "easy";
  const [files, setFiles] = useState<Loaded[]>([]);
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [paste, setPaste] = useState("");
  const [copied, setCopied] = useState(false);
  const [over, setOver] = useState(false);
  const nextId = useRef(1);
  const input = useRef<HTMLInputElement>(null);

  const desk = useMemo(() => {
    // 화면의 계정 바꾸기는 파일 id로 기억해요(파일을 지워도 다른 파일의 선택이 밀리지 않게). 계산에는 순서 번호로 넘겨요.
    const byIndex: Record<string, string> = {};
    files.forEach((f, i) => {
      for (const [k, v] of Object.entries(overrides)) if (k.startsWith(`${f.id}:`)) byIndex[`${i}:${k.split(":")[1]}`] = v;
    });
    return buildDesk(files.map((f) => ({ name: f.name, text: f.text, source: f.source })), today(), byIndex);
  }, [files, overrides]);

  const add = (items: { name: string; text: string }[]) =>
    setFiles((prev) => [...prev, ...items.map((x) => ({ id: nextId.current++, name: x.name, text: x.text, source: detectSource(x.text, x.name) }))].slice(0, DESK_MAX_FILES));

  const onFiles = async (list: FileList | null) => {
    if (!list?.length) return;
    setBusy(true);
    const ok: { name: string; text: string }[] = [];
    const bad: string[] = [];
    for (const file of [...list]) {
      try {
        if (file.size > 20_000_000) throw new Error("20MB보다 큰 파일은 읽지 않아요.");
        ok.push({ name: file.name, text: await readFile(file) });
      } catch (e) {
        bad.push(`${file.name}: ${e instanceof Error && /[가-힣]/.test(e.message) ? e.message : "파일을 읽지 못했어요. CSV나 .xlsx로 저장해 다시 올려 주세요."}`);
      }
    }
    add(ok);
    setErrors(bad);
    setBusy(false);
    if (input.current) input.current.value = "";
    track("my_books_desk_files", { tool_id: "my-books-desk", files: String(ok.length), failed: String(bad.length) }, true);
  };
  const sample = () => {
    setOverrides({});
    setErrors([]);
    nextId.current = 3;
    setFiles([{ id: 1, name: "예시 통장.csv", text: DESK_SAMPLE_BANK, source: "bank" }, { id: 2, name: "예시 카드.csv", text: DESK_SAMPLE_CARD, source: "card" }]);
  };
  const addPaste = () => {
    if (!paste.trim()) return;
    add([{ name: `붙여 넣은 내역 ${nextId.current}`, text: paste }]);
    setPaste("");
  };
  const remove = (id: number) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
    setOverrides((prev) => Object.fromEntries(Object.entries(prev).filter(([k]) => !k.startsWith(`${id}:`))));
  };
  const download = () => {
    const blob = new Blob(["﻿" + deskLinesCsv(desk)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `내-사업-자료-${today()}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    track("my_books_desk_download", { tool_id: "my-books-desk" }, true);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(deskReportText(desk));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  const has = desk.totals.n > 0;
  const shown = (easy ? desk.lines.filter((l) => l.flags.length) : desk.lines).slice(0, easy ? 60 : 300);

  return (
    <div className="space-y-6">
      <ModeToggle mode={mode} onChange={setMode} />

      <section aria-labelledby="mb-files" className="space-y-3">
        <h3 id="mb-files" className="text-base font-semibold text-foreground">1. 통장·카드 파일 올리기</h3>
        <div
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); void onFiles(e.dataTransfer.files); }}
          className={`rounded-md border-2 border-dashed p-4 text-center ${over ? "border-primary bg-muted" : "border-border bg-background"}`}
        >
          <p className="text-sm text-foreground">은행·카드사에서 내려받은 거래내역 파일을 여기로 끌어 놓거나 고르세요.</p>
          <p className="mt-1 text-xs text-muted-foreground">CSV, 엑셀(.xlsx) 여러 개를 한 번에 올릴 수 있어요. 파일은 이 브라우저 안에서만 읽고 서버로 보내지 않아요.</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <label className="inline-flex min-h-11 cursor-pointer items-center rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground">
              파일 고르기
              <input ref={input} type="file" multiple accept=".csv,.tsv,.txt,.xlsx,.xls" className="sr-only" onChange={(e) => void onFiles(e.target.files)} />
            </label>
            <button type="button" onClick={sample} className="min-h-11 rounded-md border border-border px-4 text-sm font-semibold text-foreground hover:bg-muted">예시로 먼저 보기</button>
          </div>
        </div>
        <details className="rounded-md border border-border bg-background p-3">
          <summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold text-foreground">파일 대신 표를 복사해 붙여 넣기</summary>
          <label className="mt-2 block">
            <span className="text-xs text-muted-foreground">엑셀에서 머리글까지 복사해 붙여 넣으세요.</span>
            <textarea value={paste} onChange={(e) => setPaste(e.target.value)} spellCheck={false} className="mt-1 h-32 w-full rounded-md border border-border bg-background p-3 font-mono text-base text-foreground" />
          </label>
          <button type="button" onClick={addPaste} disabled={!paste.trim()} className="mt-2 min-h-11 rounded-md border border-border px-4 text-sm font-semibold text-foreground hover:bg-muted disabled:opacity-50">이 내역 추가</button>
        </details>
        <p className="text-sm text-muted-foreground" aria-live="polite">{busy ? "파일을 읽고 있어요." : files.length ? `파일 ${files.length}개, 거래 ${desk.totals.n}건을 읽었어요.` : "아직 올린 파일이 없어요."}</p>
        {errors.length > 0 && (
          <ul role="alert" className="space-y-1 rounded-md border border-border bg-muted p-3 text-sm text-foreground">
            {errors.map((e) => <li key={e}>{e}</li>)}
          </ul>
        )}
        {files.length > 0 && (
          <ul className="space-y-2">
            {files.map((f, i) => {
              const info = desk.files[i];
              return (
                <li key={f.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-background p-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">{f.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {info?.duplicateOf !== null && info?.duplicateOf !== undefined
                        ? "앞에 올린 파일과 내용이 같아 세지 않았어요."
                        : info?.tooBig
                          ? "내용이 너무 길어 읽지 않았어요. 기간을 나눠 올려 주세요."
                          : info?.n
                            ? `${info.n}건 · ${info.from} ~ ${info.to}${info.guessed ? " · 머리글을 못 찾아 날짜·내용·금액 순서로 읽었어요" : ""}`
                            : "읽은 거래가 없어요. 날짜와 금액 열이 있는지 확인해 주세요."}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <label htmlFor={`src-${f.id}`} className="sr-only">{f.name} 종류</label>
                    <select id={`src-${f.id}`} value={f.source} onChange={(e) => setFiles((prev) => prev.map((x) => (x.id === f.id ? { ...x, source: e.target.value as Source } : x)))} className="min-h-11 rounded-md border border-border bg-background px-2 text-base text-foreground">
                      <option value="bank">통장</option>
                      <option value="card">카드</option>
                    </select>
                    <button type="button" onClick={() => remove(f.id)} className="min-h-11 rounded-md border border-border px-3 text-sm font-semibold text-foreground hover:bg-muted" aria-label={`${f.name} 빼기`}>빼기</button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {has && (
        <>
          <section aria-labelledby="mb-sum" className="space-y-3">
            <h3 id="mb-sum" className="text-base font-semibold text-foreground">2. 한눈에 보기</h3>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                ["통장에 들어온 돈", won(desk.totals.bankIn)],
                ["통장에서 나간 돈", won(desk.totals.bankOut)],
                ["쓴 돈(경비 후보)", won(desk.totals.spend)],
                ["확인할 거래", `${desk.totals.toCheck}건`],
              ].map(([k, v]) => (
                <div key={k} className="rounded-md border border-border bg-background p-3">
                  <p className="text-xs text-muted-foreground">{k}</p>
                  <p className="tabular-nums text-base font-semibold text-foreground">{v}</p>
                </div>
              ))}
            </div>
            {desk.totals.notExpense > 0 && <p className="text-xs text-muted-foreground">세금 납부·대출 상환 {won(desk.totals.notExpense)}은 비용이 아니라서 "쓴 돈"에 넣지 않았어요.</p>}
            {desk.notes.map((n) => <p key={n} className="text-xs leading-5 text-muted-foreground">{n}</p>)}
          </section>

          <section aria-labelledby="mb-months" className="space-y-2">
            <h3 id="mb-months" className="text-base font-semibold text-foreground">3. 달별 돈 흐름</h3>
            <ul className="space-y-2">
              {desk.months.map((m) => (
                <li key={m.month} className="rounded-md border border-border bg-background p-3 text-sm">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-semibold text-foreground">{m.month.replace("-", "년 ")}월</p>
                    <p className="tabular-nums font-semibold text-foreground">{m.net >= 0 ? "+" : "−"}{won(Math.abs(m.net))}</p>
                  </div>
                  <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-muted-foreground sm:grid-cols-4">
                    <div><dt>들어온 돈</dt><dd className="tabular-nums text-foreground">{won(m.bankIn)}</dd></div>
                    <div><dt>나간 돈</dt><dd className="tabular-nums text-foreground">{won(m.bankOut)}</dd></div>
                    <div><dt>카드로 쓴 돈</dt><dd className="tabular-nums text-foreground">{won(m.cardUse)}</dd></div>
                    <div><dt>쓴 돈(경비 후보)</dt><dd className="tabular-nums text-foreground">{won(m.spend)}</dd></div>
                  </dl>
                  {m.top.length > 0 && <p className="mt-2 text-xs text-muted-foreground">많이 쓴 곳: {m.top.map((t) => `${t.account} ${won(t.amount)}`).join(" · ")}</p>}
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted-foreground">들어온 돈·나간 돈은 통장 기준이에요. 카드로 쓴 돈은 쓴 달에, 카드대금은 빠져나간 달에 잡혀요.</p>
          </section>

          {desk.spendByAccount.length > 0 && <CompareBars title="어디에 썼나요" caption="추천 계정 기준이에요. 아래에서 계정을 바꾸면 바로 다시 묶어요." items={desk.spendByAccount.slice(0, 8).map((x) => ({ label: x.account, value: x.amount, current: x.account === "미분류" }))} format={won} />}

          <section aria-labelledby="mb-lines" className="space-y-2">
            <h3 id="mb-lines" className="text-base font-semibold text-foreground">4. {easy ? `먼저 확인할 거래 ${desk.totals.toCheck}건` : `모든 거래 ${desk.totals.n}건`}</h3>
            {easy && desk.totals.toCheck === 0 && <p className="text-sm text-muted-foreground">확인할 거래가 없어요.</p>}
            <ul className="space-y-2">
              {shown.map((l) => {
                const f = files[l.file];
                const key = `${f?.id}:${l.row}`;
                return (
                  <li key={key} className="rounded-md border border-border bg-background p-3 text-sm">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-semibold text-foreground">{l.date} · {l.memo || "(내용 없음)"}</p>
                      <p className="tabular-nums text-foreground">{l.outflow ? "−" : "+"}{won(l.amount)}{l.vat ? ` (부가세 ${won(l.vat)})` : ""}</p>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <span>{l.source === "card" ? "카드" : "통장"}</span>
                      <label htmlFor={`acc-${key}`} className="sr-only">계정과목</label>
                      <select id={`acc-${key}`} value={ACCOUNTS.includes(l.account) ? l.account : ""} onChange={(e) => setOverrides({ ...overrides, [key]: e.target.value })} className="min-h-11 rounded-md border border-border bg-background px-2 text-base text-foreground">
                        {!ACCOUNTS.includes(l.account) && <option value="">{l.account}</option>}
                        {ACCOUNTS.map((a) => <option key={a} value={a}>{a}</option>)}
                      </select>
                      <span>증빙 {l.evidence}</span>
                    </div>
                    {l.suggestion.note && <p className="mt-1 text-xs text-muted-foreground">{l.suggestion.note}</p>}
                    {l.flags.length > 0 && (
                      <p className="mt-1 flex flex-wrap gap-1">
                        {l.flags.map((x) => <span key={x} className="rounded bg-muted px-2 py-0.5 text-xs text-foreground">{x}</span>)}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
            {(easy ? desk.totals.toCheck : desk.totals.n) > shown.length && <p className="text-xs text-muted-foreground">화면에는 {shown.length}건까지만 보여요. 전체는 아래 표로 내려받으세요.</p>}
          </section>

          <section aria-labelledby="mb-vat" className="space-y-2">
            <h3 id="mb-vat" className="text-base font-semibold text-foreground">5. 부가세 신고 준비</h3>
            <ul className="space-y-2">
              {desk.vat.map((v) => (
                <li key={v.period} className="rounded-md border border-border bg-background p-3 text-sm">
                  <p className="font-semibold text-foreground">{v.period}</p>
                  <dl className="mt-2 space-y-1 text-xs text-muted-foreground">
                    <div className="flex justify-between gap-2"><dt>카드 매입세액 공제 후보 ({v.cardN}건)</dt><dd className="tabular-nums text-foreground">{won(v.cardVat)}</dd></div>
                    <div className="flex justify-between gap-2"><dt>공제되지 않는 카드 사용 ({v.nondeductibleN}건)</dt><dd className="tabular-nums text-foreground">{won(v.nondeductibleAmount)}</dd></div>
                    <div className="flex justify-between gap-2"><dt>세금계산서를 받았는지 볼 계좌이체 ({v.invoiceCheckN}건)</dt><dd className="tabular-nums text-foreground">{won(v.invoiceCheckAmount)}</dd></div>
                    <div className="flex justify-between gap-2"><dt>매출 대금으로 보이는 입금 ({v.inflowN}건)</dt><dd className="tabular-nums text-foreground">{won(v.inflowAmount)}</dd></div>
                  </dl>
                </li>
              ))}
            </ul>
            <p className="text-xs leading-5 text-muted-foreground">
              올린 파일에 있는 거래만 더한 값이에요. 납부할 세액은 계산하지 않았어요. 홈택스에서 세금계산서·현금영수증·카드 매출 자료를 조회해 대조한 뒤 <a className="underline" href="/ko/vat-calculator/">부가세 계산기</a>와 <a className="underline" href="/ko/vat-credit-calculator/">부가세 세액공제 계산기</a>로 이어가세요.
            </p>
          </section>

          <section aria-labelledby="mb-income" className="space-y-2">
            <h3 id="mb-income" className="text-base font-semibold text-foreground">6. 종합소득세 신고 준비</h3>
            <ul className="space-y-2">
              {desk.years.map((y) => (
                <li key={y.year} className="rounded-md border border-border bg-background p-3 text-sm">
                  <p className="font-semibold text-foreground">{y.year}년</p>
                  <dl className="mt-2 space-y-1 text-xs text-muted-foreground">
                    <div className="flex justify-between gap-2"><dt>매출 대금으로 보이는 입금</dt><dd className="tabular-nums text-foreground">{won(y.salesLike)}</dd></div>
                    <div className="flex justify-between gap-2"><dt>쓴 돈(경비 후보)</dt><dd className="tabular-nums text-foreground">{won(y.spend)}</dd></div>
                    {y.unclassifiedN > 0 && <div className="flex justify-between gap-2"><dt>계정을 못 정한 지출 ({y.unclassifiedN}건)</dt><dd className="tabular-nums text-foreground">{won(y.unclassifiedAmount)}</dd></div>}
                  </dl>
                  {!easy && (
                    <ul className="mt-2 space-y-0.5 border-t border-border pt-2 text-xs text-muted-foreground">
                      {y.spendByAccount.map((a) => (
                        <li key={a.account} className="flex justify-between gap-2"><span>{a.account} ({a.n}건)</span><span className="tabular-nums text-foreground">{won(a.amount)}</span></li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
            <p className="text-xs leading-5 text-muted-foreground">
              경비로 인정되는지는 실제 용도와 증빙으로 정해져요. <a className="underline" href="/ko/bookkeeping-vs-estimate-calculator/">장부 신고와 추계 신고 비교</a>, <a className="underline" href="/ko/income-tax-filing-mistake-check/">종합소득세 신고 실수 점검</a>으로 이어가세요.
            </p>
          </section>

          <section aria-labelledby="mb-export" className="space-y-3 rounded-md border border-border bg-background p-4">
            <h3 id="mb-export" className="text-base font-semibold text-foreground">7. 가져가기</h3>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={copy} className="min-h-11 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground">{copied ? "복사했어요" : "요약 복사"}</button>
              <button type="button" onClick={download} className="min-h-11 rounded-md border border-border px-4 text-sm font-semibold text-foreground hover:bg-muted">분류한 거래 표(CSV) 내려받기</button>
            </div>
            <p className="text-xs leading-5 text-muted-foreground">세무 프로그램에 올릴 분개 표가 필요하면 <a className="underline" href="/ko/bookkeeping-data-bridge/">장부 입력 자료 정리기</a>를 쓰세요. 같은 분류 규칙이에요.</p>
          </section>
        </>
      )}

      {desk.tasks.length > 0 && (
        <section aria-labelledby="mb-tasks" className="space-y-2">
          <h3 id="mb-tasks" className="text-base font-semibold text-foreground">다가오는 신고</h3>
          <ul className="space-y-2">
            {desk.tasks.map((t) => (
              <li key={t.id} className="rounded-md border border-border bg-background p-3 text-sm">
                <p className="font-semibold text-foreground">{t.label} · {t.due} (D-{t.daysLeft})</p>
                {!easy && (
                  <ol className="mt-1 list-decimal space-y-0.5 pl-5 text-xs text-muted-foreground">
                    {t.steps.map((st) => <li key={st}>{st}</li>)}
                  </ol>
                )}
                <p className="mt-1 text-xs text-muted-foreground">{t.cite}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="text-xs leading-5 text-muted-foreground">
        계정 추천은 거래 내용의 낱말로 고른 출발점이에요. 은행·카드·홈택스 계정을 연결하지 않고, 신고서를 대신 쓰거나 내지 않아요. 장부 작성·신고 대리는 세무 대리인 업무예요(세무사법 제2조). 기준일 {DESK_AS_OF}.
      </p>
    </div>
  );
}

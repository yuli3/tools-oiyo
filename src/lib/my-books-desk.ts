// 통장·카드 내역 자동 정리 (2026-12-09). 세운: "Clove(클로브AI)와 비즈넵처럼 도움이 되는 스킬과 도구. 공익성을 위해 무료."
// WHY: 그 서비스들은 은행·카드·홈택스 계정을 연결해 자동으로 모아요. 우리는 계정 연결과 신고 대리를 하지 않아요.
//   대신 사용자가 직접 내려받은 통장·카드 파일 여러 개를 브라우저에서 한 번에 읽어
//   ① 자동 분류 ② 달별 돈 흐름 보고 ③ 부가세·종합소득세 신고 준비 자료까지 만들어요. 자료는 브라우저 밖으로 나가지 않아요.
// 분류·분개 규칙은 장부 입력 자료 정리기(bookkeeping-bridge-2026.ts)와 같은 코드를 써요. 여기서는 여러 파일을 합치고 묶어 보여 줄 뿐이에요.
// 하지 않는 것: 납부할 세액 계산(부가세·소득세 계산기로 연결), 신고서 작성·제출, 계정 확정. 숫자는 모두 "올린 파일에 있는 거래의 합"이에요.
import { parseStatement, toJournal, upcomingTasks, type JournalLine, type Source } from "./bookkeeping-bridge-2026.ts";

export const DESK_AS_OF = "2026-12-09";
export const DESK_MAX_FILES = 24;
export const DESK_MAX_CHARS = 2_000_000;

export type Cell = string | number | boolean | Date | null | undefined;

const pad = (n: number) => String(n).padStart(2, "0");

/** 엑셀·HTML 표에서 읽은 칸을 쉼표로 나눈 글로 바꿔요. 날짜 칸은 YYYY-MM-DD로 적어요.
 * WHY 쉼표: 탭으로 이으면 줄 끝의 빈 칸(입금액이 빈 출금 줄)이 줄 다듬기에서 사라져 그 거래가 통째로 빠졌어요. */
export function rowsToText(rows: Cell[][]): string {
  return rows
    .map((r) =>
      r
        .map((c) => {
          if (c === null || c === undefined) return "";
          // 엑셀 날짜는 시간대 없이 저장돼요. 라이브러리가 UTC 자정으로 돌려주므로 UTC로 읽어야 하루가 밀리지 않아요.
          if (c instanceof Date) return Number.isFinite(c.getTime()) ? `${c.getUTCFullYear()}-${pad(c.getUTCMonth() + 1)}-${pad(c.getUTCDate())}` : "";
          const s = String(c).replace(/[\t\r\n]+/g, " ").replace(/"/g, "'").trim();
          return s.includes(",") ? `"${s}"` : s;
        })
        .join(","),
    )
    .filter((line) => line.replace(/,/g, "") !== "")
    .join("\n");
}

const CARD_HEAD = /가맹점|승인번호|이용일|이용금액|승인금액|카드번호|할부|매출일/;
const BANK_HEAD = /출금|입금|잔액|찾으신|맡기신|거래\s?후/;

/** 머리글 낱말로 통장인지 카드인지 가려요. 가릴 수 없으면 통장으로 봐요(사용자가 바꿀 수 있어요). */
export function detectSource(text: string, fileName = ""): Source {
  const head = text.split(/\r?\n/).slice(0, 12).join(" ");
  const card = (head.match(new RegExp(CARD_HEAD, "g")) ?? []).length;
  const bank = (head.match(new RegExp(BANK_HEAD, "g")) ?? []).length;
  if (card !== bank) return card > bank ? "card" : "bank";
  return /카드|card/i.test(fileName) ? "card" : "bank";
}

export interface DeskFile {
  name: string;
  text: string;
  source?: Source;
}
export interface DeskLine extends JournalLine {
  file: number;
  /** 그 파일 안에서 몇 번째 거래인지(계정을 바꿀 때 쓰는 번호) */
  row: number;
  source: Source;
  /** 지출이면 비용 계정, 수입이면 수입 계정 */
  account: string;
  outflow: boolean;
}

const COUNTER = new Set(["보통예금", "미지급금"]);
// WHY: 부가세·원천세 납부, 대출 원금 상환은 돈은 나가지만 비용이 아니에요. "쓴 돈"에 섞으면 경비가 부풀어 보여요.
const NOT_EXPENSE = new Set(["미지급세금", "예수금", "단기차입금", "장기차입금"]);
// 들어온 돈 가운데 매출이 아닌 것(대출 실행, 부가세 환급, 이자).
const NOT_SALES = new Set(["단기차입금", "장기차입금", "미수금", "이자수익"]);
const half = (date: string) => `${date.slice(0, 4)}년 ${Number(date.slice(5, 7)) <= 6 ? "1기(1~6월)" : "2기(7~12월)"}`;
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const group = <T,>(items: T[], key: (x: T) => string) => {
  const m = new Map<string, T[]>();
  for (const x of items) m.set(key(x), [...(m.get(key(x)) ?? []), x]);
  return m;
};
const byAccount = (lines: DeskLine[]) =>
  [...group(lines, (l) => l.account).entries()].map(([account, ls]) => ({ account, amount: sum(ls.map((l) => l.amount)), n: ls.length })).sort((a, b) => b.amount - a.amount);

/**
 * 파일 여러 개를 읽어 분류하고, 달별 돈 흐름과 신고 준비 자료로 묶어요.
 * overrides: `${파일 번호}:${그 파일 안 거래 번호}` → 사용자가 고른 계정.
 */
export function buildDesk(files: DeskFile[], today: string, overrides: Record<string, string> = {}) {
  if (!Array.isArray(files) || files.length > DESK_MAX_FILES) throw new Error(`파일은 ${DESK_MAX_FILES}개까지 올릴 수 있어요.`);
  const seenText = new Map<string, number>();
  const info: { name: string; source: Source; n: number; skipped: number; guessed: boolean; from: string | null; to: string | null; duplicateOf: number | null; tooBig: boolean }[] = [];
  const lines: DeskLine[] = [];
  files.forEach((f, fi) => {
    const text = f.text ?? "";
    const source = f.source ?? detectSource(text, f.name);
    const key = text.replace(/\s+/g, " ").trim();
    const dup = key ? seenText.get(key) : undefined;
    if (text.length > DESK_MAX_CHARS || dup !== undefined) {
      info.push({ name: f.name, source, n: 0, skipped: 0, guessed: false, from: null, to: null, duplicateOf: dup ?? null, tooBig: text.length > DESK_MAX_CHARS });
      return;
    }
    if (key) seenText.set(key, fi);
    const parsed = parseStatement(text, source);
    const own: Record<number, string> = {};
    for (const [k, v] of Object.entries(overrides)) {
      const [a, b] = k.split(":").map(Number);
      if (a === fi && Number.isInteger(b)) own[b] = v;
    }
    const journal = toJournal(parsed.rows, source, { overrides: own });
    const dates = parsed.rows.map((r) => r.date).sort();
    info.push({ name: f.name, source, n: journal.length, skipped: parsed.skipped, guessed: parsed.guessed && journal.length > 0, from: dates[0] ?? null, to: dates[dates.length - 1] ?? null, duplicateOf: null, tooBig: false });
    journal.forEach((l, row) => {
      const outflow = COUNTER.has(l.credit);
      lines.push({ ...l, file: fi, row, source, outflow, account: outflow ? l.debit : l.credit });
    });
  });
  lines.sort((a, b) => a.date.localeCompare(b.date));

  const hasCard = info.some((x) => x.source === "card" && x.n > 0);
  const hasBank = info.some((x) => x.source === "bank" && x.n > 0);
  const bank = lines.filter((l) => l.source === "bank");
  const card = lines.filter((l) => l.source === "card");
  // WHY: 카드로 쓴 돈은 카드 내역에서 이미 비용으로 잡아요. 통장에서 카드대금이 빠져나간 줄까지 비용으로 세면 두 번 세게 돼요.
  //   카드 파일을 올리지 않았을 때는 그 줄이 유일한 흔적이라 "카드대금(내역 없음)"으로 남겨 둬요.
  const isCardBill = (l: DeskLine) => l.source === "bank" && l.outflow && l.account === "미지급금";
  const spend = lines
    .filter((l) => (l.source === "card" ? l.outflow : l.outflow && !(hasCard && isCardBill(l))) && !NOT_EXPENSE.has(l.account))
    .map((l) => (isCardBill(l) ? { ...l, account: "카드대금(카드 내역 없음)" } : l));
  const notExpense = bank.filter((l) => l.outflow && NOT_EXPENSE.has(l.account));
  const income = bank.filter((l) => !l.outflow);

  const monthKeys = [...new Set(lines.map((l) => l.date.slice(0, 7)))].sort();
  const months = monthKeys.map((month) => {
    const inMonth = (l: DeskLine) => l.date.startsWith(month);
    const bankIn = sum(bank.filter((l) => inMonth(l) && !l.outflow).map((l) => l.amount));
    const bankOut = sum(bank.filter((l) => inMonth(l) && l.outflow).map((l) => l.amount));
    const cardUse = sum(card.filter((l) => inMonth(l) && l.outflow).map((l) => l.amount)) - sum(card.filter((l) => inMonth(l) && !l.outflow).map((l) => l.amount));
    const monthSpend = spend.filter(inMonth);
    return { month, bankIn, bankOut, net: bankIn - bankOut, cardUse, spend: sum(monthSpend.map((l) => l.amount)), top: byAccount(monthSpend).slice(0, 3) };
  });

  const vat = [...group(lines, (l) => half(l.date)).entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([period, ls]) => {
      const cardOut = ls.filter((l) => l.source === "card" && l.outflow);
      const deductible = cardOut.filter((l) => l.vat > 0);
      const nondeductible = cardOut.filter((l) => l.flags.includes("매입세액 불공제"));
      const invoice = ls.filter((l) => l.source === "bank" && l.outflow && l.flags.some((f) => f.startsWith("세금계산서를 받았으면")));
      const inflow = ls.filter((l) => l.source === "bank" && !l.outflow && l.account === "외상매출금");
      return {
        period,
        cardSupply: sum(deductible.map((l) => l.supply)),
        cardVat: sum(deductible.map((l) => l.vat)),
        cardN: deductible.length,
        nondeductibleAmount: sum(nondeductible.map((l) => l.amount)),
        nondeductibleN: nondeductible.length,
        invoiceCheckAmount: sum(invoice.map((l) => l.amount)),
        invoiceCheckN: invoice.length,
        inflowAmount: sum(inflow.map((l) => l.amount)),
        inflowN: inflow.length,
      };
    });

  const years = [...group(lines, (l) => l.date.slice(0, 4)).entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([year, ls]) => {
      const ySpend = spend.filter((l) => l.date.startsWith(year));
      const yIn = ls.filter((l) => l.source === "bank" && !l.outflow);
      return {
        year,
        inflow: sum(yIn.map((l) => l.amount)),
        inflowByAccount: byAccount(yIn),
        spend: sum(ySpend.map((l) => l.amount)),
        spendByAccount: byAccount(ySpend),
        salesLike: sum(yIn.filter((l) => !NOT_SALES.has(l.account)).map((l) => l.amount)),
        notExpense: sum(notExpense.filter((l) => l.date.startsWith(year)).map((l) => l.amount)),
        unclassifiedN: ySpend.filter((l) => l.account === "미분류").length,
        unclassifiedAmount: sum(ySpend.filter((l) => l.account === "미분류").map((l) => l.amount)),
      };
    });

  const todo = lines.map((l, i) => ({ l, i })).filter(({ l }) => l.flags.length > 0);
  return {
    asOf: DESK_AS_OF,
    files: info,
    lines,
    hasCard,
    hasBank,
    totals: {
      n: lines.length,
      bankIn: sum(income.map((l) => l.amount)),
      bankOut: sum(bank.filter((l) => l.outflow).map((l) => l.amount)),
      spend: sum(spend.map((l) => l.amount)),
      notExpense: sum(notExpense.map((l) => l.amount)),
      unclassified: lines.filter((l) => l.account === "미분류").length,
      toCheck: todo.length,
    },
    months,
    spendByAccount: byAccount(spend),
    notExpenseByAccount: byAccount(notExpense),
    biggest: [...spend].sort((a, b) => b.amount - a.amount).slice(0, 5),
    vat,
    years,
    tasks: /^\d{4}-\d{2}-\d{2}$/.test(today) ? upcomingTasks(today, ["all", "vat", "individual"], 3).slice(0, 5) : [],
    notes: [
      !hasBank && hasCard ? "통장 파일이 없어 들어온 돈과 계좌이체 지출은 빠져 있어요." : null,
      hasBank && !hasCard ? "카드 파일이 없어 카드로 쓴 돈은 통장의 카드대금 한 줄로만 보여요. 카드 내역을 올리면 가맹점별로 나눠 줘요." : null,
      "세금계산서·현금영수증으로 받은 매출·매입은 통장·카드 파일에 다 나오지 않아요. 홈택스 조회 자료와 꼭 대조하세요.",
    ].filter((x): x is string => x !== null),
  };
}

export type Desk = ReturnType<typeof buildDesk>;

const csvCell = (v: string | number) => {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** 분류한 거래 전체를 표(CSV)로. 엑셀에서 열어 세무 대리인에게 보내거나 직접 정리할 때 써요. */
export function deskLinesCsv(desk: Desk): string {
  const head = ["날짜", "파일", "구분", "내용", "거래처", "나간 돈", "들어온 돈", "추천 계정", "공급가액", "부가세(공제 후보)", "증빙", "확인할 점"];
  const body = desk.lines.map((l) => [l.date, desk.files[l.file]?.name ?? "", l.source === "card" ? "카드" : "통장", l.memo, l.counterparty, l.outflow ? l.amount : 0, l.outflow ? 0 : l.amount, l.account, l.outflow ? l.supply : "", l.vat || "", l.evidence, l.flags.join(" / ")]);
  return [head, ...body].map((r) => r.map(csvCell).join(",")).join("\n");
}

const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;

/** 달별 돈 흐름과 신고 준비 요약을 글로. 복사해서 메모나 세무 상담에 가져가요. */
export function deskReportText(desk: Desk): string {
  const out: string[] = [`내 사업 자료 정리 (${desk.files.filter((f) => f.n > 0).length}개 파일, 거래 ${desk.totals.n}건)`, ""];
  out.push("[달별 돈 흐름]");
  for (const m of desk.months) out.push(`${m.month}: 통장 들어온 돈 ${won(m.bankIn)}, 나간 돈 ${won(m.bankOut)}, 남은 차이 ${won(m.net)}, 쓴 돈(분류 기준) ${won(m.spend)}${m.top.length ? ` (많이 쓴 곳: ${m.top.map((t) => `${t.account} ${won(t.amount)}`).join(", ")})` : ""}`);
  out.push("", "[부가세 신고 준비: 올린 파일 기준]");
  for (const v of desk.vat) out.push(`${v.period}: 카드 매입세액 공제 후보 ${won(v.cardVat)}(${v.cardN}건, 공급가액 ${won(v.cardSupply)}), 불공제 ${v.nondeductibleN}건 ${won(v.nondeductibleAmount)}, 세금계산서 확인할 계좌이체 ${v.invoiceCheckN}건 ${won(v.invoiceCheckAmount)}, 매출 대금으로 보이는 입금 ${v.inflowN}건 ${won(v.inflowAmount)}`);
  out.push("", "[종합소득세 신고 준비: 올린 파일 기준]");
  for (const y of desk.years) {
    out.push(`${y.year}년: 들어온 돈 ${won(y.inflow)}(매출 대금으로 보이는 돈 ${won(y.salesLike)}), 쓴 돈 ${won(y.spend)}, 세금 납부·대출 상환 ${won(y.notExpense)}, 계정 미정 ${y.unclassifiedN}건 ${won(y.unclassifiedAmount)}`);
    for (const a of y.spendByAccount.slice(0, 12)) out.push(`  ${a.account} ${won(a.amount)} (${a.n}건)`);
  }
  out.push("", ...desk.notes.map((n) => `※ ${n}`), "※ 계정은 거래 내용의 낱말로 고른 출발점이에요. 납부할 세액은 계산하지 않았어요.");
  return out.join("\n");
}

export const DESK_SAMPLE_BANK = `거래일자,적요,출금액,입금액,잔액,거래처
2026-10-02,스마트스토어 정산,0,3200000,5200000,네이버파이낸셜
2026-10-05,10월 임차료,880000,0,4320000,한빛빌딩
2026-10-10,신한카드 결제,412000,0,3908000,신한카드
2026-10-15,거래처 대금 입금,0,1650000,5558000,(주)가람
2026-10-25,부가세 납부,540000,0,5018000,세무서
2026-11-03,스마트스토어 정산,0,2950000,7968000,네이버파이낸셜
2026-11-05,11월 임차료,880000,0,7088000,한빛빌딩
2026-11-12,세무 기장료,110000,0,6978000,세무회계
2026-11-20,전기요금,96400,0,6881600,한전`;

export const DESK_SAMPLE_CARD = `이용일,가맹점명,이용금액,승인번호
2026-10-03,쿠팡,58300,10293847
2026-10-07,SK에너지 주유소,70000,10293911
2026-10-12,카카오T 택시,18400,10294003
2026-10-21,스타벅스,12600,10294177
2026-11-04,네이버 광고,220000,10295012
2026-11-09,CJ대한통운,33000,10295100
2026-11-15,거래처 식사 한우식당,154000,10295233
2026-11-22,KT 통신요금,66000,10295390`;

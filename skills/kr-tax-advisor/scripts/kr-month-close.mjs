// GENERATED from tools-oiyo src/lib/kr-month-close.ts by scripts/build-advisor-skill.mjs. Do not edit here.
import { BRIDGE_AS_OF, DEFAULT_ORDER, orderFromHeader, parseStatement, toCsv, toJournal, upcomingTasks } from "./bookkeeping-bridge-2026.mjs";
                                                           
import { holidaysKnown } from "./kr-business-day.mjs";

                                                                                                        
                                                                                                                          
                                                                                
                                                      

const months = /^\d{4}-(0[1-9]|1[0-2])$/;
const identifier = /^[a-z0-9_-]{1,40}$/i;
const isWon = (value        ) => Number.isSafeInteger(value) && value >= 0;
const isIso = (value        ) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};

export function prepareMonthClose(input            ) {
  if (!months.test(input.month) || !Array.isArray(input.statements) || input.statements.length < 1 || input.statements.length > 20) {
    throw new Error("월(YYYY-MM)과 명세서 1~20개를 입력하세요.");
  }
  const sources = new Set        ();
  const accounts = [];
  const rows = [];
  for (const statement of input.statements) {
    const { id, source, csv, statementOut, statementIn } = statement;
    if (typeof id !== "string" || !identifier.test(id) || sources.has(id)
      || (source !== "bank" && source !== "card") || typeof csv !== "string" || csv.length > 500_000
      || !isWon(statementOut) || !isWon(statementIn)) {
      throw new Error("고유한 명세서 ID, bank/card, CSV와 원 단위 명세서 유출·유입 합계를 확인하세요.");
    }
    sources.add(id);
    const parsed = parseStatement(csv, source);
    if (parsed.rows.length > 5_000) throw new Error("명세서 한 개에는 최대 5,000행을 입력할 수 있습니다.");
    const rejected = [...parsed.rejectedLines, ...parsed.preambleLines];
    const ambiguousDirection = new Set(parsed.ambiguousDirectionLines);
    const entries = parsed.rows.flatMap((txn, index) => {
      const line = parsed.rowLines[index];
      if (ambiguousDirection.has(line) || !txn.date.startsWith(input.month + "-") || !isWon(txn.out) || !isWon(txn.in)
        || (txn.out > 0 && txn.in > 0)) {
        rejected.push(line);
        return [];
      }
      return [{ txn, line }];
    });
    const posted = toJournal(entries.map(({ txn }) => txn), source);
    let out = 0;
    let incoming = 0;
    for (const [index, { txn, line }] of entries.entries()) {
      out += txn.out;
      incoming += txn.in;
      const entry = posted[index];
      rows.push({
        id: `${id}:${line}`, statement: id, line, source,
        date: entry.date, proposedDebit: entry.debit, proposedCredit: entry.credit,
        amount: entry.amount, counterparty: entry.counterparty, memo: entry.memo,
        notes: [...entry.flags, ...(entry.suggestion.note ? [entry.suggestion.note] : [])],
      });
    }
    const reconciled = isWon(out) && isWon(incoming) && !parsed.guessed && rejected.length === 0
      && out === statementOut && incoming === statementIn;
    accounts.push({ id, source, statementOut, statementIn, parsedOut: out, parsedIn: incoming,
      differenceOut: out - statementOut, differenceIn: incoming - statementIn,
      rejectedLines: rejected.sort((a, b) => a - b), guessedColumns: parsed.guessed, reconciled });
  }
  const reconciled = accounts.every((account) => account.reconciled);
  const filing = input.filing ? prepareFiling(input.filing, reconciled) : undefined;
  return { month: input.month, status: reconciled ? "needs_review" : "unreconciled", accounts, rows, filing };
}

function prepareFiling(input                                   , reconciled         ) {
  const { today, vat, employer } = input;
  if (typeof today !== "string" || !isIso(today) || typeof vat !== "boolean" || typeof employer !== "boolean") {
    throw new Error("신고 점검에는 기준일(YYYY-MM-DD), 부가세 대상 여부와 고용 여부가 필요합니다.");
  }
  const groups                                        = ["individual"];
  if (vat) groups.push("vat");
  if (employer) groups.push("employer");
  const tasks = holidaysKnown(Number(today.slice(0, 4)))
    ? upcomingTasks(today, groups).filter(({ due }) => holidaysKnown(Number(due.slice(0, 4))))
    : [];
  return {
    asOf: BRIDGE_AS_OF, status: "preparation_only", portal: "https://www.hometax.go.kr/", calendarSupport: [2026, 2027], tasks,
    checklist: [
      ...(!reconciled ? ["명세서 합계와 읽히지 않은 거래를 먼저 대조하세요."] : []),
      "매출 자료를 은행·카드·플랫폼 정산과 대조하고, 계좌 이동과 카드대금 결제의 중복 반영을 확인하세요.",
      ...(vat ? ["과세기간의 매출·매입 세금계산서, 카드·현금영수증과 공제 제외 자료를 모아 홈택스 조회 자료와 대조하세요."] : []),
      ...(employer ? ["급여대장, 원천징수액, 원천세·지급명세서 제출 내역을 확인하세요."] : []),
      "사업용 비용 증빙과 홈택스의 신고 대상·기한을 확인하세요.",
    ],
  };
}

const spreadsheetText = (value        ) => /^[\s\uFEFF]*[=+@-]/.test(value) ? `'${value}` : value;

export function exportMonthClose(input            , decisions            , header         ) {
  const report = prepareMonthClose(input);
  if (report.status !== "needs_review") throw new Error("모든 명세서 합계와 읽히지 않은 행을 먼저 해결하세요.");
  if (!Array.isArray(decisions) || decisions.length !== report.rows.length) {
    throw new Error("각 거래에 대해 전표 포함 또는 제외를 결정하세요.");
  }
  const reviewed = new Map(decisions.map((decision) => [decision.id, decision]));
  if (reviewed.size !== decisions.length) throw new Error("중복된 검토 ID가 있습니다.");
  const included = [];
  const excluded = [];
  for (const row of report.rows) {
    const decision = reviewed.get(row.id);
    if (decision?.action === "exclude" && typeof decision.reason === "string" && decision.reason.trim()) {
      excluded.push({ id: row.id, reason: decision.reason.trim() });
    } else if (decision?.action === "include" && typeof decision.debit === "string" && typeof decision.credit === "string"
      && decision.debit.trim() && decision.credit.trim() && decision.debit.trim() !== decision.credit.trim()
      && ![decision.debit.trim(), decision.credit.trim()].includes("미분류")) {
      included.push({ date: row.date, debit: spreadsheetText(decision.debit.trim()), credit: spreadsheetText(decision.credit.trim()),
        amount: row.amount, supply: 0, vat: 0, counterparty: spreadsheetText(row.counterparty),
        memo: spreadsheetText(row.memo), evidence: "", flags: [], suggestion: { account: "", vat: "none"          } });
    } else {
      throw new Error(`전표 ${row.id}의 계정 또는 제외 사유를 확인하세요.`);
    }
  }
  const labels = header?.trim().split(/[,\t]/);
  const order = header !== undefined ? orderFromHeader(header) : DEFAULT_ORDER.filter((field) => field !== "supply" && field !== "vat" && field !== "evidence");
  if ((labels && (labels.length !== order.length || labels.some((label) => /[\r\n"=+@]/.test(label))))
    || new Set(order).size !== order.length || !["date", "debit", "credit", "amount"].every((field) => order.includes(field                        ))
    || order.some((field) => field === "supply" || field === "vat" || field === "evidence")) {
    throw new Error("일자·차변·대변·금액을 포함한 일반전표 머리글이 필요합니다. 세액·증빙 전용 열은 지원 범위를 벗어납니다.");
  }
  const body = toCsv(included, order, !labels);
  return { month: report.month, included: included.length, excluded,
    csv: labels ? [labels.join(","), body].filter(Boolean).join("\n") : body };
}

// 한국 법정 요율·금액표의 기계용 사본. 사람용 쪽: /ko/kr-values-ledger/
import { ledgerJson } from "../../data/kr-value-ledger.ts";

export const GET = () =>
  new Response(JSON.stringify(ledgerJson(), null, 2), { headers: { "Content-Type": "application/json; charset=utf-8" } });

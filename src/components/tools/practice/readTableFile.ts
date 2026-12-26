// 내려받은 표 파일 읽기 (통장·카드 내역 자동 정리에서 떼어 냄, 2026-12-23). 작업대와 거래처 점검이 같이 써요.
import { rowsToText, type Cell } from "../../../lib/my-books-desk";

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

/** CSV(UTF-8·EUC-KR)·xlsx·HTML 표를 쉼표로 나눈 글로 읽어요. 파일은 브라우저 안에서만 읽어요. */
export async function readTableFile(file: File): Promise<string> {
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

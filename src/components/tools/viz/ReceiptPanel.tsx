// 근거 영수증과 사건 파일 담기 (2026-12-23). ScenarioTool이 세금 계산기 다섯 곳에서만 불러와요(lib/tax-receipt.ts RECEIPT_TOOLS).
// 사건 파일은 이 기기(localStorage)에만 저장해요. 법령 길잡이 lib은 커서 담기 단추를 누를 때만 불러와요.
import { useEffect, useState } from "react";
import { activeCase, localToday, newId, putCase, readBox, writeBox } from "../../../lib/tax-case-store";
import { RECEIPT_TOOLS, makeReceipt, receiptText, type Named } from "../../../lib/tax-receipt";
import { copyText } from "../practice/copyText";
import { track } from "./track";

interface Props {
  toolId: string;
  input: Record<string, unknown>;
  named: Named[];
  answer: string;
  hasExample: boolean;
  onLoad: (patch: Record<string, unknown>) => void;
}
const button = "min-h-11 rounded-md border border-border bg-background px-4 text-sm font-semibold text-foreground hover:bg-muted";

export default function ReceiptPanel({ toolId, input, named, answer, hasExample, onLoad }: Props) {
  const tool = RECEIPT_TOOLS[toolId];
  const [note, setNote] = useState("");
  const [saved, setSaved] = useState<{ title: string; patch: Record<string, unknown> } | null>(null);
  useEffect(() => {
    const c = activeCase(readBox());
    if (!c) return;
    const patch = c.topic === tool.topic ? (tool.fromAnswers?.(c.answers) ?? {}) : {};
    setSaved({ title: c.title, patch });
  }, [tool]);

  const receipt = () => makeReceipt(toolId, input, named, answer, localToday(), hasExample);
  const copy = async () => {
    setNote((await copyText(receiptText(receipt()))) ? "영수증을 복사했어요." : "이 브라우저가 복사를 막았어요.");
    track("receipt_copy", { tool_id: toolId }, true);
  };
  const keep = async () => {
    try {
      const { addReceipt, fillAnswers, newCase } = await import("../../../lib/tax-case");
      const today = localToday();
      const box = readBox();
      const now = activeCase(box);
      // 주제가 다른 사건이 열려 있으면 섞지 않고 새 사건을 만들어요. 취득세·재산세는 열린 사건에 붙여요.
      const kind = tool.toAnswers?.(input).kind;
      const fits = now && (!tool.topic || (now.topic === tool.topic && (!kind || !now.answers.kind || now.answers.kind === kind)));
      let c = fits ? now : newCase(tool.topic ?? "tax-home-sale", today, newId(), tool.title);
      if (tool.toAnswers && !hasExample) c = fillAnswers(c, tool.toAnswers(input), today);
      c = addReceipt(c, receipt(), today);
      const next = putCase(box, c);
      if (!next) return setNote("사건이 20건이라 더 담지 못해요. 사건 파일에서 안 쓰는 사건을 지워 주세요.");
      setNote(writeBox(next) ? `「${c.title}」에 담았어요.` : "이 브라우저가 저장을 막아 담지 못했어요. 영수증 복사를 이용해 주세요.");
      track("case_add", { tool_id: toolId }, true);
    } catch {
      setNote("담지 못했어요. 잠시 뒤 다시 눌러 주세요.");
    }
  };

  return (
    <section aria-labelledby={`rc-${toolId}`} className="space-y-3 border-t border-border pt-4">
      <h3 id={`rc-${toolId}`} className="text-sm font-semibold text-foreground">이 결과 보관하기</h3>
      <p className="text-xs leading-5 text-muted-foreground">넣은 값과 근거 조문을 적은 영수증을 만들어요. 사건 파일은 이 기기에만 저장돼요.{hasExample ? " 지금은 예시 값이 섞여 있어요." : ""}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={button} onClick={() => void keep()}>사건 파일에 담기</button>
        <button type="button" className={button} onClick={() => void copy()}>근거 영수증 복사</button>
        {saved && Object.keys(saved.patch).length > 0 && (
          <button type="button" className={button} onClick={() => { onLoad(saved.patch); setNote(`「${saved.title}」에 적어 둔 값을 넣었어요. 나머지 칸도 확인해 주세요.`); }}>사건 파일 값 불러오기</button>
        )}
      </div>
      <p className="text-xs text-muted-foreground" aria-live="polite">{note} <a className="underline" href="/ko/tax-case-file/">사건 파일 보기</a></p>
    </section>
  );
}

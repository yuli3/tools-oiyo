import { useEffect, useState } from "react";

/**
 * 복사 버튼(Copy button): 누르면 살짝 눌렸다가 "✓"로 튀어요. 2초 뒤 원래 글자로 돌아와요.
 * designbookmark Motion "Copy button"의 동작만 참고해 새로 지었어요.
 */
export default function CopyButton({ text, label, done, className = "" }: { text: string | (() => string); label: string; done: string; className?: string }) {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    if (!ok) return;
    const id = setTimeout(() => setOk(false), 2000);
    return () => clearTimeout(id);
  }, [ok]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(typeof text === "function" ? text() : text);
      setOk(true);
    } catch {
      setOk(false);
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      className={"motion-press inline-flex min-h-11 items-center gap-1 rounded-full border border-border bg-background px-3 text-sm font-semibold text-foreground hover:bg-muted " + className}
    >
      {ok ? (
        <span key="ok" className="motion-pop text-success" role="status">
          ✓ {done}
        </span>
      ) : (
        <span key="idle">{label}</span>
      )}
    </button>
  );
}

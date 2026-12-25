// 휴대폰에서 결과 카드가 화면 밖에 있을 때 위쪽에 붙는 한 줄 결과 (2026-12-15 세운 개선안).
// 질문 카드에서 값을 바꾸는 동안에도 답이 보이게 해요. 도구 영역을 벗어나면(본문 읽는 중) 숨겨요.
// 도구 윗부분이 화면 위로 지나간 뒤에만 나타나요. 헤더가 보이면 헤더 바로 밑, 스크롤로 헤더가 숨으면 맨 위에 붙어요(Layout의 data-hdr-hidden).
import { useEffect, useState, type CSSProperties, type RefObject } from "react";
import { useVizText } from "./i18n";

export default function ResultBar({ label, value, extra, resultRef, rootRef }: { label: string; value: string; extra?: string; resultRef: RefObject<HTMLElement | null>; rootRef: RefObject<HTMLElement | null> }) {
  const t = useVizText();
  const [resultSeen, setResultSeen] = useState(true);
  const [inTool, setInTool] = useState(false);
  const [top, setTop] = useState(0);

  useEffect(() => {
    const res = resultRef.current;
    const root = rootRef.current;
    if (!res || !root) return;
    const html = document.documentElement;
    const header = document.querySelector<HTMLElement>("[data-site-header]");
    let raf = 0;
    // 도구 윗부분이 헤더 밑으로 올라간 뒤에만 보여요(첫 화면에서 제목을 가리지 않게).
    const check = () => {
      raf = 0;
      const h = header && !html.hasAttribute("data-hdr-hidden") ? header.offsetHeight : 0;
      setTop(h);
      const r = root.getBoundingClientRect();
      const q = res.getBoundingClientRect();
      const vh = innerHeight;
      setInTool(r.top < h && r.bottom > h + 120);
      setResultSeen(q.top < vh - 40 && q.bottom > h + 20);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    const m = new MutationObserver(onScroll);
    m.observe(html, { attributes: true, attributeFilter: ["data-hdr-hidden"] });
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      m.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, [resultRef, rootRef]);

  const show = inTool && !resultSeen;
  return (
    <div
      data-result-bar
      aria-hidden={!show}
      style={{ "--bar-top": `${top}px` } as CSSProperties}
      className={
        "fixed inset-x-0 top-(--bar-top) z-40 flex items-center justify-between gap-3 bg-primary px-4 py-2 text-primary-foreground shadow-md transition-[opacity,transform,top] duration-200 sm:hidden " +
        (show ? "opacity-100" : "pointer-events-none -translate-y-2 opacity-0")
      }
    >
      <span className="min-w-0 truncate text-xs">{label}</span>
      <button
        type="button"
        tabIndex={show ? 0 : -1}
        onClick={() => resultRef.current?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" })}
        className="flex min-h-11 shrink-0 items-center gap-1 text-right text-sm font-bold"
        aria-label={`${label} ${value}${extra ? ` · ${extra}` : ""} — ${t.seeResult}`}
      >
        {value}
        {extra && <span className="font-medium opacity-90">· {extra}</span>}
        <span aria-hidden="true">↓</span>
      </button>
    </div>
  );
}

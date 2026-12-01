import type { AdvisoryMode } from "./format";
import { useVizText } from "./i18n";

/** 쉬운 설명 / 전문가 두 칸 전환(Segmented control): 흰 손잡이가 스프링으로 미끄러져요. */
export default function ModeToggle({ mode, onChange }: { mode: AdvisoryMode; onChange: (m: AdvisoryMode) => void }) {
  const t = useVizText();
  const OPTIONS: { value: AdvisoryMode; label: string; hint: string }[] = [
    { value: "easy", label: t.easy, hint: t.easyHint },
    { value: "expert", label: t.expert, hint: t.expertHint },
  ];
  return (
    <div role="group" aria-label={t.modeGroup} className="motion-seg grid grid-cols-2 gap-1 rounded-lg border border-border bg-muted p-1">
      <span aria-hidden="true" data-at={mode === "expert" ? "1" : "0"} className="motion-seg-thumb bg-background shadow-sm" />
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={mode === o.value}
          onClick={() => onChange(o.value)}
          className={"min-h-11 rounded-md px-3 py-1 text-left transition-colors " + (mode === o.value ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
        >
          <span className="block text-sm font-semibold">{o.label}</span>
          <span className="block text-xs">{o.hint}</span>
        </button>
      ))}
    </div>
  );
}

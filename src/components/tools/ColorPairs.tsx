import { type CSSProperties, useEffect, useMemo, useState } from "react";
import catalog from "../../data/color-pairs.json";
import { contrast } from "../../lib/color-math";

type Locale = "ko" | "en" | "ja" | "zh" | "fr" | "es";
type Use = "fashion" | "ui";

function hexToRgb(hex: string) {
  const h = hex.replace("#", "").padStart(6, "0");
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
}
function rgbToHex(r: number, g: number, b: number) {
  return [r, g, b].map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0")).join("").toUpperCase();
}
function hexToHsl(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  const R = r / 255, G = g / 255, B = b / 255;
  const max = Math.max(R, G, B), min = Math.min(R, G, B);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === R) h = (G - B) / d + (G < B ? 6 : 0);
  else if (max === G) h = (B - R) / d + 2;
  else h = (R - G) / d + 4;
  return { h: h * 60, s, l };
}
function hslToHex(h: number, s: number, l: number) {
  const C = (1 - Math.abs(2 * l - 1)) * s;
  const X = C * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - C / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [C, X, 0];
  else if (h < 120) [r, g, b] = [X, C, 0];
  else if (h < 180) [r, g, b] = [0, C, X];
  else if (h < 240) [r, g, b] = [0, X, C];
  else if (h < 300) [r, g, b] = [X, 0, C];
  else [r, g, b] = [C, 0, X];
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}
function cleanHex(value: string) {
  const h = value.replace(/[^0-9a-fA-F]/g, "").slice(0, 6);
  return h.toUpperCase();
}

const T = {
  comp: { ko: "보색", en: "Complement", ja: "補色", zh: "互补色", fr: "Complémentaire", es: "Complementario" },
  analog: { ko: "유사색", en: "Analogous", ja: "類似色", zh: "邻近色", fr: "Analogue", es: "Análogo" },
  split: { ko: "분할보색", en: "Split complement", ja: "分裂補色", zh: "分裂互补色", fr: "Complémentaire adjacente", es: "Complementario dividido" },
  fashion: { ko: "옷차림", en: "Fashion", ja: "ファッション", zh: "穿搭", fr: "Mode", es: "Moda" },
  body: { ko: "본문 글자처럼 잘 읽히는지 보세요.", en: "See if this reads as body text.", ja: "本文の文字として読みやすいか確かめてください。", zh: "看看作为正文文字是否清楚易读。", fr: "Vérifiez que le texte se lit bien.", es: "Comprueba si se lee bien como texto." },
  button: { ko: "버튼", en: "Button", ja: "ボタン", zh: "按钮", fr: "Bouton", es: "Botón" },
  off: { ko: "추천 목록에 없는 조합입니다. 취향으로 참고하세요.", en: "Not in the curated list. Taste, not science.", ja: "おすすめ一覧にない組み合わせです。好みの参考にしてください。", zh: "这组不在推荐列表中，仅供参考。", fr: "Cette paire n’est pas dans la sélection. Simple question de goût.", es: "Esta pareja no está en la selección. Es cuestión de gusto." },
  auto: { ko: "자동 제안", en: "Auto suggestions", ja: "自動の提案", zh: "自动推荐", fr: "Suggestions", es: "Sugerencias" },
  share: { ko: "공유 주소", en: "Share URL", ja: "共有URL", zh: "分享链接", fr: "Lien de partage", es: "Enlace para compartir" },
  copied: { ko: "복사했어요", en: "Copied", ja: "コピーしました", zh: "已复制", fr: "Copié", es: "Copiado" },
  contrast: { ko: "명암비", en: "contrast", ja: "コントラスト比", zh: "对比度", fr: "contraste", es: "contraste" },
  aabody: { ko: "본문 AA 통과", en: "AA body", ja: "本文AA合格", zh: "正文 AA 达标", fr: "AA texte courant", es: "AA texto normal" },
  aalarge: { ko: "큰 글자만 AA", en: "AA large", ja: "大きな文字のみAA", zh: "仅大字 AA 达标", fr: "AA grand texte", es: "AA texto grande" },
  fail: { ko: "기준 미달", en: "fail", ja: "基準未満", zh: "未达标", fr: "insuffisant", es: "insuficiente" },
} satisfies Record<string, Record<Locale, string>>;

export default function ColorPairs({ locale = "ko" }: { locale?: Locale }) {
  const tr = (key: keyof typeof T) => T[key][locale] ?? T[key].en;
  const [a, setA] = useState("808080");
  const [b, setB] = useState("F5F5F5");
  const [use, setUse] = useState<Use>("fashion");
  const [copied, setCopied] = useState("");

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const qa = cleanHex(q.get("a") ?? "");
    const qb = cleanHex(q.get("b") ?? "");
    if (qa.length === 6) setA(qa);
    if (qb.length === 6) setB(qb);
    if (q.get("use") === "ui") setUse("ui");
  }, []);

  const ratio = useMemo(() => contrast(a, b), [a, b]);
  const suggestions = useMemo(() => {
    const hsl = hexToHsl(a);
    return [
      { id: "comp", hex: hslToHex((hsl.h + 180) % 360, hsl.s, hsl.l), label: tr("comp") },
      { id: "analog", hex: hslToHex((hsl.h + 30) % 360, hsl.s, hsl.l), label: tr("analog") },
      { id: "split", hex: hslToHex((hsl.h + 150) % 360, hsl.s, hsl.l), label: tr("split") },
    ];
  }, [a, locale]);
  const match = catalog.pairs.find((row) => row.a === a && row.b === b);

  const apply = (nextA: string, nextB: string, nextUse = use) => {
    setA(nextA);
    setB(nextB);
    setUse(nextUse);
    const url = new URL(window.location.href);
    url.searchParams.set("a", nextA);
    url.searchParams.set("b", nextB);
    url.searchParams.set("use", nextUse);
    window.history.replaceState({}, "", url);
  };
  const copyText = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(label);
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {[{ key: "a", value: a, set: setA }, { key: "b", value: b, set: setB }].map((well) => (
          <label key={well.key} className="block text-sm font-bold text-foreground">
            {well.key.toUpperCase()}
            <span className="mt-2 flex items-center gap-3">
              <input type="color" value={`#${well.value}`} onChange={(event) => apply(well.key === "a" ? cleanHex(event.target.value) : a, well.key === "b" ? cleanHex(event.target.value) : b)} className="h-12 w-16 cursor-pointer rounded-xl border" />
              <input value={well.value} maxLength={6} onChange={(event) => well.set(cleanHex(event.target.value))} className="h-12 flex-1 rounded-xl border px-3 font-mono uppercase" />
            </span>
          </label>
        ))}
      </div>
      <div className="flex gap-2">
        {(["fashion", "ui"] as const).map((mode) => (
          <button key={mode} type="button" onClick={() => apply(a, b, mode)} className={`min-h-11 rounded-full px-4 text-sm font-black ${use === mode ? "bg-foreground text-background" : "border bg-card"}`}>{mode === "fashion" ? tr("fashion") : "UI"}</button>
        ))}
      </div>
      {use === "fashion" ? (
        <div className="overflow-hidden rounded-3xl border">
          <div className="grid h-40 grid-cols-2">
            <div className="bg-(--swatch)" style={{ '--swatch': `#${a}` } as CSSProperties} />
            <div className="bg-(--swatch)" style={{ '--swatch': `#${b}` } as CSSProperties} />
          </div>
          <div className="flex h-10">
            <div className="flex-1 bg-(--swatch)" style={{ '--swatch': `#${a}` } as CSSProperties} />
            <div className="flex-1 bg-(--swatch)" style={{ '--swatch': `#${b}` } as CSSProperties} />
            <div className="flex-1 bg-(--swatch)" style={{ '--swatch': `#${a}` } as CSSProperties} />
            <div className="flex-1 bg-(--swatch)" style={{ '--swatch': `#${b}` } as CSSProperties} />
          </div>
        </div>
      ) : (
        <div className="rounded-3xl border p-4 sm:p-6 bg-(--pair-bg) text-(--pair-fg)" style={{ '--pair-bg': `#${a}`, '--pair-fg': `#${b}` } as CSSProperties}>
          <p className="text-2xl font-black">Aa</p>
          <p className="mt-2 text-sm">{tr("body")}</p>
          <button type="button" className="mt-4 rounded-full px-4 py-2 text-sm font-black bg-(--pair-bg) text-(--pair-fg)" style={{ '--pair-bg': `#${b}`, '--pair-fg': `#${a}` } as CSSProperties}>{tr("button")}</button>
          <p className="mt-3 text-xs font-mono">{tr("contrast")} {ratio.toFixed(2)} · {ratio >= 4.5 ? tr("aabody") : ratio >= 3 ? tr("aalarge") : tr("fail")}</p>
        </div>
      )}
      <p className="text-sm leading-6 text-muted-foreground">{match ? ((match.mood as Partial<Record<Locale, string>>)[locale] ?? match.mood.en) : tr("off")}</p>
      <div className="flex flex-wrap gap-2">
        {catalog.pairs.map((row) => (
          <button key={row.id} type="button" onClick={() => apply(row.a, row.b)} className="flex items-center gap-2 rounded-full border bg-card px-3 py-2 text-xs font-bold">
            <span className="h-4 w-4 rounded-full bg-(--swatch)" style={{ '--swatch': `#${row.a}` } as CSSProperties} />
            <span className="h-4 w-4 rounded-full bg-(--swatch)" style={{ '--swatch': `#${row.b}` } as CSSProperties} />
            {(row.name as Partial<Record<Locale, string>>)[locale] ?? row.name.en}
          </button>
        ))}
      </div>
      <div>
        <p className="mb-2 text-xs font-black uppercase tracking-wider text-muted-foreground">{tr("auto")}</p>
        <div className="flex flex-wrap gap-2">
          {suggestions.map((row) => (
            <button key={row.id} type="button" onClick={() => apply(a, row.hex)} className="rounded-full border px-3 py-2 text-xs font-bold">
              <span className="mr-2 inline-block h-3 w-3 rounded-full align-middle bg-(--swatch)" style={{ '--swatch': `#${row.hex}` } as CSSProperties} />
              {row.label} #{row.hex}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => void copyText(`#${a} / #${b}`, "hex")} className="min-h-11 rounded-xl border px-4 text-sm font-bold">#{a} / #{b}</button>
        <button type="button" onClick={() => void copyText(`background:#${a};color:#${b};`, "css")} className="min-h-11 rounded-xl border px-4 text-sm font-bold">CSS</button>
        <button type="button" onClick={() => void copyText(window.location.href, "url")} className="min-h-11 rounded-xl border px-4 text-sm font-bold">{tr("share")}</button>
        {copied && <span className="self-center text-xs font-bold text-success">{tr("copied")} · {copied}</span>}
      </div>
    </div>
  );
}

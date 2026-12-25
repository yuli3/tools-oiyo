import { useState } from "react";
import { ToolPanel as GameContainer } from './ToolPanel';
import type { ToolLocale } from "../../lib/i18n";

interface Labels { title: string; subtitle: string; clear: string; backspace: string; error: string; }
const LABELS: Record<ToolLocale, Labels> = {
  en: { title: "Basic Calculator", subtitle: "Arithmetic with decimals, percent, and clear.", clear: "C", backspace: "DEL", error: "Error" },
  de: { title: "Taschenrechner", subtitle: "Grundrechenarten mit Dezimalzahlen, Prozent und Löschen.", clear: "C", backspace: "DEL", error: "Fehler" },
  ko: { title: "기본 계산기", subtitle: "소수와 퍼센트를 포함한 사칙연산 계산기예요.", clear: "C", backspace: "DEL", error: "오류" },
  ja: { title: "基本計算機", subtitle: "小数とパーセントを含む四則演算に対応します。", clear: "C", backspace: "DEL", error: "エラー" },
  zh: { title: "基础计算器", subtitle: "支持小数、百分号和清除的四则运算。", clear: "C", backspace: "DEL", error: "错误" },
  fr: { title: "Calculatrice Basique", subtitle: "Calculs avec décimales, pourcentage et effacement.", clear: "C", backspace: "DEL", error: "Erreur" },
  es: { title: "Calculadora Básica", subtitle: "Operaciones con decimales, porcentaje y borrar.", clear: "C", backspace: "DEL", error: "Error" },
};
function evaluateExpression(expr: string): string {
  try {
    const cleanExpr = expr.replace(/×/g, "*").replace(/÷/g, "/");
    if (!/^[\d+\-*/().%\s]+$/.test(cleanExpr)) return "Error";
    const result = new Function(`return ${cleanExpr}`)();
    if (!Number.isFinite(result) || Number.isNaN(result)) return "Error";
    return Number.isInteger(result) ? result.toString() : parseFloat(result.toFixed(8)).toString();
  } catch { return "Error"; }
}
export default function BasicCalculator({ locale }: { locale: ToolLocale }) {
  const t = LABELS[locale] ?? LABELS.en;
  const [display, setDisplay] = useState("");
  const [isCalculated, setIsCalculated] = useState(false);
  const handleInput = (value: string) => {
    if (value === "C") { setDisplay(""); setIsCalculated(false); return; }
    if (value === "DEL") { setDisplay((prev) => (isCalculated ? "" : prev.slice(0, -1))); setIsCalculated(false); return; }
    if (value === "=") { const result = evaluateExpression(display); setDisplay(result === "Error" ? t.error : result); setIsCalculated(true); return; }
    const isOperator = ["+", "-", "×", "÷", "%"].includes(value);
    setDisplay((prev) => (!isCalculated ? prev + value : isOperator ? prev + value : value));
    setIsCalculated(false);
  };
  const buttonCls = "h-14 rounded-xl text-xl font-semibold transition active:scale-95";
  const numberCls = `${buttonCls} bg-muted text-foreground hover:bg-muted`;
  const opCls = `${buttonCls} bg-primary/10 text-primary hover:bg-primary/10`;
  return <GameContainer title={t.title} subtitle={t.subtitle}><div className="rounded-3xl border border-border bg-card p-4 shadow-sm"><div className="mb-4 flex min-h-24 items-end justify-end overflow-hidden rounded-2xl bg-muted p-4"><span className="break-all text-right tabular-nums text-4xl font-black text-foreground">{display || "0"}</span></div><div className="grid grid-cols-4 gap-3"><button type="button" className={`${buttonCls} bg-destructive/10 text-destructive hover:bg-destructive/10`} onClick={() => handleInput("C")}>{t.clear}</button><button type="button" className={opCls} onClick={() => handleInput("DEL")}>{t.backspace}</button><button type="button" className={opCls} onClick={() => handleInput("%")}>%</button><button type="button" className={opCls} onClick={() => handleInput("÷")}>÷</button>{["7", "8", "9"].map((n) => <button key={n} type="button" className={numberCls} onClick={() => handleInput(n)}>{n}</button>)}<button type="button" className={opCls} onClick={() => handleInput("×")}>×</button>{["4", "5", "6"].map((n) => <button key={n} type="button" className={numberCls} onClick={() => handleInput(n)}>{n}</button>)}<button type="button" className={opCls} onClick={() => handleInput("-")}>-</button>{["1", "2", "3"].map((n) => <button key={n} type="button" className={numberCls} onClick={() => handleInput(n)}>{n}</button>)}<button type="button" className={opCls} onClick={() => handleInput("+")}>+</button><button type="button" className={`${numberCls} col-span-2`} onClick={() => handleInput("0")}>0</button><button type="button" className={numberCls} onClick={() => handleInput(".")}>.</button><button type="button" className={`${buttonCls} bg-primary text-white hover:bg-primary/90`} onClick={() => handleInput("=")}>=</button></div></div></GameContainer>;
}

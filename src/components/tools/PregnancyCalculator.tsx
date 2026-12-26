import React, { useState } from 'react';
import type { Locale } from '../../lib/i18n';
import { ToolPanel } from './ToolPanel';
import { localIsoDate } from "../../lib/local-date";

const PregnancyCalculator: React.FC<{ locale?: Locale }> = ({ locale = 'ko' }) => {
    const T = {
        ko: { title: "배란일·임신 주기 계산기", subtitle: "가임기와 출산 예정일 한눈에", desc: "마지막 생리 시작일을 기준으로 가임기, 출산 예정일 같은 주요 날짜를 알려 줘요.", lmp: "마지막 생리 시작일", cycle: "평균 생리 주기 (일)", result: "주요 일정", ovulation: "예상 배란일", fertility: "임신 가능 기간", dueDate: "출산 예정일", weeks: "현재 임신 주수", note: "* 통계적 평균을 바탕으로 계산해요. 실제 주기는 사람마다 다르니 참고용으로만 쓰세요." },
        en: { title: "Ovulation and due date calculator", subtitle: "Fertile window and due date at a glance", desc: "Estimate ovulation, your fertile window and due date from the first day of your last period.", lmp: "First day of last period", cycle: "Average cycle length (days)", result: "Key dates", ovulation: "Estimated ovulation", fertility: "Fertile window", dueDate: "Due date", weeks: "Weeks pregnant", note: "* Based on statistical averages. Real cycles vary from person to person, so use these dates as a guide only." },
        ja: { title: "排卵日・出産予定日計算ツール", subtitle: "妊娠しやすい時期と予定日がひと目で", desc: "最終月経の開始日から、排卵日や妊娠しやすい時期、出産予定日の目安を計算します。", lmp: "最終月経の開始日", cycle: "平均的な生理周期（日）", result: "主な日程", ovulation: "排卵予定日", fertility: "妊娠しやすい時期", dueDate: "出産予定日", weeks: "現在の妊娠週数", note: "※ 統計的な平均値にもとづく目安です。実際の周期は人によって異なるため、参考としてお使いください。" },
        zh: { title: "排卵期与预产期计算器", subtitle: "易孕期和预产期一目了然", desc: "根据末次月经第一天，估算排卵日、易孕期和预产期。", lmp: "末次月经第一天", cycle: "平均月经周期（天）", result: "重要日期", ovulation: "预计排卵日", fertility: "易孕期", dueDate: "预产期", weeks: "当前孕周", note: "* 按统计平均值估算。每个人的周期不同，结果仅供参考。" },
        fr: { title: "Calcul de l'ovulation et de la date d'accouchement", subtitle: "Période fertile et terme prévu en un coup d'œil", desc: "Estimez l'ovulation, la période fertile et la date prévue d'accouchement à partir du premier jour de vos dernières règles.", lmp: "Premier jour des dernières règles", cycle: "Durée moyenne du cycle (jours)", result: "Dates clés", ovulation: "Ovulation estimée", fertility: "Période fertile", dueDate: "Date prévue d'accouchement", weeks: "Semaines de grossesse", note: "* Calcul basé sur des moyennes statistiques. Chaque cycle est différent : ces dates ne sont qu'un repère." },
        es: { title: "Calculadora de ovulación y fecha de parto", subtitle: "Días fértiles y fecha probable de parto de un vistazo", desc: "Calcula la ovulación, tus días fértiles y la fecha probable de parto a partir del primer día de tu última regla.", lmp: "Primer día de la última regla", cycle: "Duración media del ciclo (días)", result: "Fechas clave", ovulation: "Ovulación estimada", fertility: "Días fértiles", dueDate: "Fecha probable de parto", weeks: "Semanas de embarazo", note: "* Calculado con promedios estadísticos. Cada ciclo es distinto, así que toma estas fechas solo como referencia." },
    };
    const t = T[locale] ?? T.en;

    const [lmp, setLmp] = useState<string>(localIsoDate());
    const [cycle, setCycle] = useState(28);

    const lmpDate = new Date(lmp + "T00:00:00");
    
    // Ovulation: LMP + Cycle - 14 days
    const ovulationDate = new Date(lmpDate);
    ovulationDate.setDate(lmpDate.getDate() + (cycle - 14));
    
    // Fertile window: the 5 days before ovulation through the day after (sperm survive up to 5 days)
    const fertStart = new Date(ovulationDate);
    fertStart.setDate(ovulationDate.getDate() - 5);
    const fertEnd = new Date(ovulationDate);
    fertEnd.setDate(ovulationDate.getDate() + 1);

    // Due date: Naegele's rule (LMP + 280 days), shifted by how far the cycle differs from 28 days
    const dueDate = new Date(lmpDate);
    dueDate.setDate(lmpDate.getDate() + 280 + (cycle - 28));

    const formatDate = (d: Date) => d.toLocaleDateString(({ ko: 'ko-KR', en: 'en-US', ja: 'ja-JP', zh: 'zh-CN', fr: 'fr-FR', es: 'es-ES' } as const)[locale] ?? 'en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    return (
        <ToolPanel title={t.title} subtitle={t.subtitle} onReset={() => { setLmp(localIsoDate()); setCycle(28); }}>
            <div className="flex flex-col gap-6 sm:gap-10">
                <p className="text-sm font-medium text-muted-foreground text-center max-w-md mx-auto">{t.desc}</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8">
                    <div className="space-y-4">
                        <label className="text-xs font-black text-muted-foreground uppercase">{t.lmp}</label>
                        <input type="date" value={lmp} onChange={(e) => setLmp(e.target.value)} className="w-full p-4 bg-muted/30 rounded-2xl border border-border font-black outline-none" />
                    </div>
                    <div className="space-y-4">
                        <label className="text-xs font-black text-muted-foreground uppercase">{t.cycle}</label>
                        <input type="number" value={cycle} onChange={(e) => setCycle(Number(e.target.value))} className="w-full p-4 bg-muted/30 rounded-2xl border border-border font-black outline-none" />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-4 sm:p-6 bg-destructive/10 border border-destructive/20 rounded-3xl text-center space-y-2">
                        <p className="text-xs font-black text-destructive uppercase">{t.ovulation}</p>
                        <p className="font-black text-destructive">{formatDate(ovulationDate)}</p>
                    </div>
                    <div className="p-4 sm:p-6 bg-success/10 border border-success/20 rounded-3xl text-center space-y-2">
                        <p className="text-xs font-black text-success uppercase">{t.fertility}</p>
                        <p className="font-black text-success text-xs">{formatDate(fertStart)} ~ {formatDate(fertEnd)}</p>
                    </div>
                    <div className="p-4 sm:p-6 bg-foreground border border-background/15 rounded-3xl text-center space-y-2">
                        <p className="text-xs font-black text-primary uppercase">{t.dueDate}</p>
                        <p className="font-black text-background">{formatDate(dueDate)}</p>
                    </div>
                </div>

                <div className="bg-muted/20 p-4 rounded-2xl text-xs text-center text-muted-foreground italic leading-relaxed">
                    {t.note}
                </div>
            </div>
        </ToolPanel>
    );
};

export default PregnancyCalculator;

import React, { useState, useEffect } from 'react';
import type { Locale } from '../../lib/i18n';
import { ToolPanel } from './ToolPanel';

const FastingTimer: React.FC<{ locale?: Locale }> = ({ locale = 'ko' }) => {
    const T = {
        ko: { title: "간헐적 단식 타이머", subtitle: "단식 시간과 식사 시간 나누기", desc: "단식 시간과 식사 시간을 나눠 관리해요.", start: "단식 시작", end: "단식 끝내기", status: "상태", fasting: "단식 중", eating: "식사 가능", target: "목표 시간", progress: "진행 상황", reset: "초기화", goal: "목표 {h}시간", hourShort: "{h}시간" },
        en: { title: "Fasting timer", subtitle: "Split your day into fasting and eating windows", desc: "Track your fasting and eating windows.", start: "Start fasting", end: "End fast", status: "Status", fasting: "Fasting", eating: "Eating window", target: "Target hours", progress: "Progress", reset: "Reset", goal: "Goal: {h} hours", hourShort: "{h}h" },
        ja: { title: "断続的断食タイマー", subtitle: "断食の時間と食事の時間を分けて管理", desc: "断食する時間と食べる時間を分けて記録します。", start: "断食を始める", end: "断食を終える", status: "状態", fasting: "断食中", eating: "食事OK", target: "目標時間", progress: "進み具合", reset: "リセット", goal: "目標 {h}時間", hourShort: "{h}時間" },
        zh: { title: "轻断食计时器", subtitle: "把一天分成禁食和进食时段", desc: "记录禁食和进食的时间段。", start: "开始禁食", end: "结束禁食", status: "状态", fasting: "禁食中", eating: "可以进食", target: "目标时长", progress: "进度", reset: "重置", goal: "目标 {h} 小时", hourShort: "{h}小时" },
        fr: { title: "Minuteur de jeûne intermittent", subtitle: "Alternez périodes de jeûne et fenêtres de repas", desc: "Suivez vos périodes de jeûne et vos fenêtres de repas.", start: "Commencer le jeûne", end: "Terminer le jeûne", status: "État", fasting: "Jeûne en cours", eating: "Fenêtre de repas", target: "Durée visée", progress: "Progression", reset: "Réinitialiser", goal: "Objectif : {h} heures", hourShort: "{h} h" },
        es: { title: "Temporizador de ayuno intermitente", subtitle: "Divide el día en horas de ayuno y de comida", desc: "Controla tus horas de ayuno y tu ventana de comidas.", start: "Empezar ayuno", end: "Terminar ayuno", status: "Estado", fasting: "En ayuno", eating: "Ventana de comidas", target: "Horas objetivo", progress: "Progreso", reset: "Reiniciar", goal: "Objetivo: {h} horas", hourShort: "{h} h" },
    };
    const t = T[locale] ?? T.en;

    const [isFasting, setIsFasting] = useState(false);
    const [startTime, setStartTime] = useState<number | null>(null);
    const [targetHours, setTargetHours] = useState(16);
    const [elapsed, setElapsed] = useState(0);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isFasting && startTime) {
            interval = setInterval(() => {
                setElapsed(Date.now() - startTime);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isFasting, startTime]);

    const formatTime = (ms: number) => {
        const totalSec = Math.floor(ms / 1000);
        const h = Math.floor(totalSec / 3600);
        const m = Math.floor((totalSec % 3600) / 60);
        const s = totalSec % 60;
        return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    };

    const progress = Math.min((elapsed / (targetHours * 3600000)) * 100, 100);

    return (
        <ToolPanel title={t.title} subtitle={t.subtitle} onReset={() => { setIsFasting(false); setStartTime(null); setElapsed(0); }}>
            <div className="flex flex-col items-center gap-6 sm:gap-10">
                <p className="text-sm font-medium text-muted-foreground text-center max-w-md">{t.desc}</p>
                
                <div className="flex gap-4 p-1 bg-muted rounded-2xl w-full max-w-sm">
                    {[12, 16, 18, 20].map(h => (
                        <button key={h} onClick={() => setTargetHours(h)} className={`flex-1 py-2 rounded-xl text-xs font-black transition-all ${targetHours === h ? 'bg-background shadow-sm text-primary' : 'text-muted-foreground'}`}>{t.hourShort.replace('{h}', String(h))}</button>
                    ))}
                </div>

                <div className="relative w-64 h-64 flex items-center justify-center">
                    <svg className="absolute inset-0 w-full h-full -rotate-90">
                        <circle cx="128" cy="128" r="110" className="stroke-muted fill-none stroke-12" />
                        <circle 
                            cx="128" cy="128" r="110" 
                            className={`fill-none stroke-12 transition-all duration-1000 ${isFasting ? 'stroke-primary' : 'stroke-success'}`}
                            strokeDasharray={2 * Math.PI * 110}
                            strokeDashoffset={2 * Math.PI * 110 * (1 - progress / 100)}
                            strokeLinecap="round"
                        />
                    </svg>
                    <div className="text-center z-10">
                        <p className="text-xs font-black text-muted-foreground uppercase mb-1">{isFasting ? t.fasting : t.eating}</p>
                        <h2 className="text-4xl font-black tabular-nums">{formatTime(elapsed)}</h2>
                        <p className="text-xs text-muted-foreground mt-2">{t.goal.replace('{h}', String(targetHours))}</p>
                    </div>
                </div>

                <button 
                    onClick={() => {
                        if (isFasting) {
                            setIsFasting(false);
                            setStartTime(null);
                        } else {
                            setIsFasting(true);
                            setStartTime(Date.now());
                        }
                    }}
                    className={`w-full max-w-sm py-4 rounded-3xl font-black text-lg shadow-lg active:scale-95 transition-all ${isFasting ? 'bg-destructive text-destructive-foreground' : 'bg-primary text-primary-foreground'}`}
                >
                    {isFasting ? t.end : t.start}
                </button>
            </div>
        </ToolPanel>
    );
};

export default FastingTimer;

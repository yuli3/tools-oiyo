import React, { useState } from 'react';
import type { Locale } from '../../lib/i18n';
import { ToolPanel } from './ToolPanel';

const EtfRecommender: React.FC<{ locale?: Locale }> = ({ locale = 'ko' }) => {
    const T = {
        ko: { title: "글로벌 ETF 추천 (투자 성향 진단)", subtitle: "두 가지 질문으로 보는 자산 배분", desc: "간단한 질문 두 개로 나에게 맞는 글로벌 자산 배분 예시를 보여 줘요.", quiz: "투자 성향 퀴즈", result: "추천 포트폴리오", reset: "다시 진단하기", q1: "투자하는 가장 큰 목적은?", q2: "내 자산이 20% 떨어진다면?", a1_1: "원금 지키기", a1_2: "균형 잡힌 성장", a1_3: "높은 수익", a2_1: "바로 판다", a2_2: "지켜본다", a2_3: "더 산다", question: "질문 {n} / {total}", typeLow: "안정 추구형", typeMid: "위험 중립형", typeHigh: "적극 투자형", descLow: "원금을 지키면서 물가 상승만큼의 수익을 노려요.", descMid: "어느 정도 오르내림을 견디며 시장 평균 수익을 목표로 해요.", descHigh: "단기 등락을 감수하고 시장보다 높은 수익을 노려요." },
        en: { title: "Global ETF picker (risk profile)", subtitle: "Asset allocation from two questions", desc: "Answer two quick questions to see a sample global asset allocation that fits you.", quiz: "Risk profile quiz", result: "Suggested portfolio", reset: "Take the quiz again", q1: "What is your main goal?", q2: "If your portfolio fell 20%, you would…", a1_1: "Protect my capital", a1_2: "Balanced growth", a1_3: "High returns", a2_1: "sell right away", a2_2: "wait and see", a2_3: "buy more", question: "Question {n} of {total}", typeLow: "Conservative", typeMid: "Balanced", typeHigh: "Aggressive", descLow: "Protects your capital and aims to keep pace with inflation.", descMid: "Accepts some ups and downs and aims for market-average returns.", descHigh: "Accepts short-term swings and aims to beat the market." },
        ja: { title: "世界のETF診断（投資タイプ）", subtitle: "2つの質問でわかる資産配分", desc: "かんたんな2つの質問に答えると、あなたに合う世界の資産配分の例を表示します。", quiz: "投資タイプ診断", result: "おすすめのポートフォリオ", reset: "もう一度診断する", q1: "投資のいちばんの目的は？", q2: "資産が20%下がったら？", a1_1: "元本を守る", a1_2: "バランスよく増やす", a1_3: "高いリターンを狙う", a2_1: "すぐに売る", a2_2: "様子を見る", a2_3: "買い増す", question: "質問 {n} / {total}", typeLow: "安定重視型", typeMid: "バランス型", typeHigh: "積極型", descLow: "元本を守りながら、物価上昇に負けない程度のリターンを目指します。", descMid: "ある程度の値動きを受け入れ、市場平均のリターンを目指します。", descHigh: "短期の値動きを受け入れ、市場を上回るリターンを狙います。" },
        zh: { title: "全球 ETF 推荐（风险测评）", subtitle: "两个问题看资产配置", desc: "回答两个简单问题，看看适合你的全球资产配置示例。", quiz: "风险偏好测试", result: "推荐组合", reset: "重新测试", q1: "你投资最主要的目的是？", q2: "如果资产下跌20%，你会？", a1_1: "保住本金", a1_2: "稳健增长", a1_3: "追求高收益", a2_1: "马上卖出", a2_2: "先观望", a2_3: "继续买入", question: "第 {n} 题 / 共 {total} 题", typeLow: "稳健型", typeMid: "平衡型", typeHigh: "进取型", descLow: "以保本为主，收益目标是跑赢通胀。", descMid: "能承受一定波动，目标是获得市场平均收益。", descHigh: "接受短期波动，追求跑赢大盘。" },
        fr: { title: "Quel ETF mondial pour vous ? (profil de risque)", subtitle: "Une répartition d'actifs en deux questions", desc: "Répondez à deux questions rapides pour voir un exemple de répartition mondiale adaptée à votre profil.", quiz: "Questionnaire de profil", result: "Portefeuille suggéré", reset: "Refaire le test", q1: "Quel est votre objectif principal ?", q2: "Si votre portefeuille perdait 20 %, vous…", a1_1: "Protéger mon capital", a1_2: "Une croissance équilibrée", a1_3: "Un rendement élevé", a2_1: "vendriez tout de suite", a2_2: "attendriez de voir", a2_3: "achèteriez davantage", question: "Question {n} sur {total}", typeLow: "Prudent", typeMid: "Équilibré", typeHigh: "Dynamique", descLow: "Préserve le capital et vise à suivre l'inflation.", descMid: "Accepte des variations et vise le rendement moyen du marché.", descHigh: "Accepte les fluctuations à court terme et cherche à battre le marché." },
        es: { title: "¿Qué ETF global te va? (perfil de riesgo)", subtitle: "Reparto de activos en dos preguntas", desc: "Responde dos preguntas rápidas y verás un ejemplo de reparto global de activos adaptado a ti.", quiz: "Test de perfil inversor", result: "Cartera sugerida", reset: "Repetir el test", q1: "¿Cuál es tu objetivo principal?", q2: "Si tu cartera cayera un 20 %…", a1_1: "Proteger mi capital", a1_2: "Crecimiento equilibrado", a1_3: "Alta rentabilidad", a2_1: "vendería enseguida", a2_2: "esperaría a ver", a2_3: "compraría más", question: "Pregunta {n} de {total}", typeLow: "Conservador", typeMid: "Moderado", typeHigh: "Dinámico", descLow: "Protege el capital y busca seguir el ritmo de la inflación.", descMid: "Acepta cierta volatilidad y busca la rentabilidad media del mercado.", descHigh: "Acepta las oscilaciones a corto plazo y busca batir al mercado." },
    };
    const t = T[locale] ?? T.en;

    const [step, setStep] = useState(0);
    const [score, setScore] = useState(0);

    const questions = [
        { q: t.q1, options: [{ l: t.a1_1, s: 1 }, { l: t.a1_2, s: 3 }, { l: t.a1_3, s: 5 }] },
        { q: t.q2, options: [{ l: t.a2_1, s: 1 }, { l: t.a2_2, s: 3 }, { l: t.a2_3, s: 5 }] }
    ];

    const getRecommendation = () => {
        if (score <= 4) return { 
            type: t.typeLow, 
            desc: t.descLow,
            etfs: [{ n: 'SHV', w: 40 }, { n: 'AGG', w: 40 }, { n: 'VT', w: 20 }] 
        };
        if (score <= 7) return { 
            type: t.typeMid, 
            desc: t.descMid,
            etfs: [{ n: 'IVV', w: 40 }, { n: 'VEA', w: 30 }, { n: 'BND', w: 30 }] 
        };
        return { 
            type: t.typeHigh, 
            desc: t.descHigh,
            etfs: [{ n: 'QQQ', w: 50 }, { n: 'SOXX', w: 20 }, { n: 'VUG', w: 30 }] 
        };
    };

    const rec = getRecommendation();

    return (
        <ToolPanel title={t.title} subtitle={t.subtitle} onReset={() => { setStep(0); setScore(0); }}>
            <div className="flex flex-col items-center gap-5 sm:gap-8">
                <p className="text-sm font-medium text-muted-foreground text-center max-w-md">{t.desc}</p>
                
                {step < questions.length ? (
                    <div className="w-full max-w-sm space-y-6">
                        <div className="bg-muted/30 p-4 sm:p-8 rounded-3xl border border-border">
                            <h3 className="text-xl font-black mb-5 sm:mb-8 leading-tight">{questions[step].q}</h3>
                            <div className="space-y-3">
                                {questions[step].options.map((o, i) => (
                                    <button 
                                        key={i} 
                                        onClick={() => { setScore(score + o.s); setStep(step + 1); }}
                                        className="w-full p-4 bg-background border border-border rounded-2xl text-sm font-bold hover:bg-primary hover:text-background transition-all text-left flex justify-between group"
                                    >
                                        {o.l}
                                        <span className="opacity-0 group-hover:opacity-100">→</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="text-center text-xs font-black text-muted-foreground uppercase tracking-widest">{t.question.replace('{n}', String(step + 1)).replace('{total}', String(questions.length))}</div>
                    </div>
                ) : (
                    <div className="w-full max-w-xl">
                        <div className="p-5 sm:p-10 bg-foreground rounded-3xl text-background text-center shadow-2xl relative overflow-hidden">
                            <p className="text-xs font-black text-primary uppercase tracking-widest mb-2">{t.result}</p>
                            <h3 className="text-4xl font-black mb-4">{rec.type}</h3>
                            <p className="text-sm text-background/50 mb-6 sm:mb-10">{rec.desc}</p>
                            
                            <div className="grid grid-cols-3 gap-4">
                                {rec.etfs.map((e, i) => (
                                    <div key={i} className="space-y-2">
                                        <div className="relative h-24 flex items-end justify-center">
                                            <div style={{ "--bar-h": `${e.w}%` } as React.CSSProperties} className="h-(--bar-h) w-12 rounded-t-lg bg-primary transition-all duration-1000" />
                                        </div>
                                        <p className="text-lg font-black">{e.n}</p>
                                        <p className="text-xs text-background/60">{e.w}%</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </ToolPanel>
    );
};

export default EtfRecommender;

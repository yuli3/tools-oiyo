import React, { useState } from 'react';
import type { Locale } from '../../lib/i18n';

const translations = {
  ko: {
    title: "MBTI별 연봉 협상 요령",
    selectType: "내 성격 유형 고르기",
    salaryInsight: "연봉 이야기",
    negotiationStrategy: "협상 전략",
    script: "이렇게 말해 보세요",
    copy: "문장 복사하기",
    copied: "복사했어요",
    types: {
      ENTJ: { insight: "평균 소득이 가장 높은 유형 가운데 하나예요. 목표를 향해 밀고 나가고 리더십이 뛰어나요.", strategy: "내가 낸 성과를 숫자로 보여 주세요. 객관적인 자료가 가장 강한 무기예요.", script: "지난 분기 제가 이끈 프로젝트로 매출이 20% 늘었습니다. 이 성과에 맞게 처우를 조정해 주시길 요청드립니다." },
      INTJ: { insight: "전략적으로 생각하는 힘을 인정받아 연봉이 높은 전문직에 많아요.", strategy: "앞으로 얼마나 효율을 높이고 체계를 개선할 수 있는지 보여 주세요. 내 계획이 회사의 이익이라는 걸 증명하세요.", script: "업무 방식을 바꿔 비용을 15% 줄일 계획이 있습니다. 이 일을 맡는 책임과 함께 처우 개선을 제안드립니다." },
      ENFP: { insight: "창의력과 사람을 대하는 능력이 뛰어나요. 다만 협상 자리에서는 감정보다 성과를 앞세우세요.", strategy: "여러 사람을 잇는 역할과 팀 분위기를 살리는 힘을 이야기하세요. 여러 일을 해내는 점도 강조하세요.", script: "저는 부서 간 협업을 이어 주며 프로젝트 속도를 높였습니다. 이런 기여를 이번 평가에 반영해 주시면 좋겠습니다." },
      INFJ: { insight: "가치 있다고 느끼는 일에서 집중력이 매우 높아요. 연봉 협상에서 너무 많이 양보하지 마세요.", strategy: "회사가 가려는 방향과 내 가치가 같다는 점을 말하되, 내 전문성은 대신할 사람이 없다는 점도 짚으세요.", script: "회사의 성장이 곧 제 목표입니다. 오래 몰입해 기여할 수 있도록 시장 수준에 맞는 조정을 요청드립니다." },
    }
  },
  en: {
    title: "MBTI salary negotiation tips",
    selectType: "Choose your type",
    salaryInsight: "Salary insight",
    negotiationStrategy: "Negotiation strategy",
    script: "Try saying this",
    copy: "Copy script",
    copied: "Copied",
    types: {
      ENTJ: { insight: "One of the highest-earning types: goal-driven, with strong leadership.", strategy: "Lead with numbers. Objective data is your strongest argument.", script: "The project I led last quarter grew revenue by 20%. I'd like my pay to be adjusted to reflect that result." },
      INTJ: { insight: "Valued for strategic thinking, so often found in well-paid specialist roles.", strategy: "Show the efficiency and system improvements you can deliver. Make it clear your plan is the company's gain.", script: "I have a plan to cut costs by 15% by improving how we work. I'd like to take on that responsibility along with a pay increase." },
      ENFP: { insight: "Creative and great with people. At the table, lead with results rather than feelings.", strategy: "Talk about how you connect people and lift the team's energy, and highlight your range.", script: "I've linked teams across departments and helped projects move faster. I hope this review can reflect that contribution." },
      INFJ: { insight: "Deeply focused on work that feels meaningful. Don't give away too much in salary talks.", strategy: "Show how your values match the company's direction, and remind them your expertise is hard to replace.", script: "The company's growth is my goal too. To keep contributing over the long term, I'm asking for an adjustment in line with the market." },
    }
  },
  ja: {
    title: "MBTI別 給与交渉のコツ",
    selectType: "自分のタイプを選ぶ",
    salaryInsight: "給与の傾向",
    negotiationStrategy: "交渉のポイント",
    script: "こう伝えてみましょう",
    copy: "文章をコピー",
    copied: "コピーしました",
    types: {
      ENTJ: { insight: "平均収入が最も高いタイプのひとつ。目標に向かって進み、リーダーシップに優れています。", strategy: "自分の成果を数字で示しましょう。客観的なデータが最大の武器です。", script: "前四半期に私が担当したプロジェクトで売上が20%伸びました。この成果に見合った処遇の見直しをお願いしたいと考えています。" },
      INTJ: { insight: "戦略的な思考力が評価され、高収入の専門職に就くことが多いタイプです。", strategy: "今後どれだけ効率化や仕組みの改善ができるかを示し、自分の計画が会社の利益になることを伝えましょう。", script: "業務の進め方を見直して、コストを15%削減する計画があります。その推進を担うとともに、処遇の改善をご検討いただけますか。" },
      ENFP: { insight: "創造力と対人スキルに優れています。ただし交渉の場では、気持ちより成果を前に出しましょう。", strategy: "人と人をつなぐ役割やチームの雰囲気を良くする力を伝え、幅広く対応できる点もアピールしましょう。", script: "部署をまたいだ連携の橋渡しをして、プロジェクトのスピードを上げてきました。今回の評価にこの貢献を反映していただければ幸いです。" },
      INFJ: { insight: "意義を感じる仕事では非常に高い集中力を発揮します。給与交渉では譲りすぎないようにしましょう。", strategy: "会社の方向性と自分の価値観が一致していることを伝えつつ、自分の専門性は代わりがきかないことも示しましょう。", script: "会社の成長は私の目標でもあります。長く力を発揮し続けるためにも、市場水準に合わせた見直しをお願いします。" },
    }
  },
  zh: {
    title: "MBTI 谈薪技巧",
    selectType: "选择你的类型",
    salaryInsight: "薪资特点",
    negotiationStrategy: "谈判策略",
    script: "可以这样说",
    copy: "复制这段话",
    copied: "已复制",
    types: {
      ENTJ: { insight: "平均收入最高的类型之一，目标明确，领导力强。", strategy: "用数字说话。客观数据是你最有力的筹码。", script: "上个季度我负责的项目让营收增长了20%。希望公司能按这个成绩调整我的薪酬。" },
      INTJ: { insight: "战略思维突出，常在高薪的专业岗位上。", strategy: "展示你能带来的效率提升和流程改进，让对方看到你的计划就是公司的收益。", script: "我有一套优化流程、把成本降低15%的方案。希望在负责推进这项工作的同时，薪酬也能相应提高。" },
      ENFP: { insight: "创造力强，善于和人打交道。不过谈薪时要用成绩说话，而不是靠感觉。", strategy: "讲讲你在团队间牵线搭桥、带动气氛的作用，也突出你能身兼多职。", script: "我一直在协调跨部门合作，让项目推进得更快。希望这次评估能体现我的这部分贡献。" },
      INFJ: { insight: "做自己认为有意义的事时非常专注。谈薪时不要让步太多。", strategy: "说明你的价值观和公司方向一致，同时提醒对方你的专业能力难以替代。", script: "公司的发展也是我的目标。为了能长期投入、持续贡献，希望薪酬能调整到市场水平。" },
    }
  },
  fr: {
    title: "Négocier son salaire selon son MBTI",
    selectType: "Choisissez votre type",
    salaryInsight: "Ce qu'il faut savoir",
    negotiationStrategy: "Stratégie de négociation",
    script: "Ce que vous pouvez dire",
    copy: "Copier le texte",
    copied: "Copié",
    types: {
      ENTJ: { insight: "L'un des types aux revenus les plus élevés : orienté objectifs, avec un vrai sens du leadership.", strategy: "Mettez en avant vos résultats chiffrés. Les données objectives sont votre meilleur argument.", script: "Le projet que j'ai piloté le trimestre dernier a augmenté le chiffre d'affaires de 20 %. Je souhaite que ma rémunération soit revue en conséquence." },
      INTJ: { insight: "Apprécié pour sa pensée stratégique, souvent dans des postes d'expert bien rémunérés.", strategy: "Montrez les gains d'efficacité et les améliorations que vous pouvez apporter. Prouvez que votre vision profite à l'entreprise.", script: "J'ai un plan pour réduire les coûts de 15 % en revoyant nos processus. Je propose d'en prendre la responsabilité, avec une revalorisation de mon salaire." },
      ENFP: { insight: "Créatif et à l'aise avec les autres. En négociation, mettez les résultats avant les émotions.", strategy: "Parlez de votre rôle de lien entre les équipes et de votre effet sur l'ambiance. Soulignez votre polyvalence.", script: "J'ai fait le lien entre plusieurs services et accéléré nos projets. J'aimerais que cet entretien tienne compte de cette contribution." },
      INFJ: { insight: "Très concentré quand le travail a du sens. Ne cédez pas trop lors de la négociation.", strategy: "Montrez que vos valeurs rejoignent la direction de l'entreprise, tout en rappelant que votre expertise est difficile à remplacer.", script: "La croissance de l'entreprise est aussi mon objectif. Pour continuer à m'investir sur la durée, je demande un ajustement au niveau du marché." },
    }
  },
  es: {
    title: "Consejos para negociar el sueldo según tu MBTI",
    selectType: "Elige tu tipo",
    salaryInsight: "Lo que conviene saber",
    negotiationStrategy: "Estrategia de negociación",
    script: "Prueba a decir esto",
    copy: "Copiar el texto",
    copied: "Copiado",
    types: {
      ENTJ: { insight: "Uno de los tipos con mayores ingresos: va a por sus objetivos y tiene gran capacidad de liderazgo.", strategy: "Muestra tus logros con cifras. Los datos objetivos son tu mejor argumento.", script: "El proyecto que dirigí el último trimestre aumentó la facturación un 20 %. Me gustaría que mi salario se ajustara a ese resultado." },
      INTJ: { insight: "Se valora su pensamiento estratégico, por eso abunda en puestos especializados bien pagados.", strategy: "Presenta las mejoras de eficiencia y de procesos que puedes aportar. Demuestra que tu visión es beneficio para la empresa.", script: "Tengo un plan para reducir los costes un 15 % mejorando nuestra forma de trabajar. Propongo asumir esa responsabilidad junto con una mejora salarial." },
      ENFP: { insight: "Creativo y con don de gentes. En la negociación, pon los resultados por delante de las emociones.", strategy: "Habla de cómo conectas a las personas y animas al equipo, y destaca tu versatilidad.", script: "He hecho de puente entre departamentos y he acelerado los proyectos. Espero que esta revisión tenga en cuenta esa aportación." },
      INFJ: { insight: "Muy centrado cuando el trabajo tiene sentido para él. No cedas demasiado al negociar el sueldo.", strategy: "Muestra que tus valores encajan con el rumbo de la empresa y recuerda que tu experiencia es difícil de sustituir.", script: "El crecimiento de la empresa también es mi objetivo. Para seguir aportando a largo plazo, pido un ajuste acorde con el mercado." },
    }
  },
};

const MbtiSalaryExpert: React.FC<{ locale?: Locale }> = ({ locale = 'ko' }) => {
    const t = translations[locale] ?? translations.en;
    const [selectedType, setSelectedType] = useState<string>('ENTJ');
    const [copied, setCopied] = useState(false);
    
    // @ts-ignore
    const data = t.types[selectedType] || t.types.ENTJ;

    return (
        <div className="my-6 max-w-3xl mx-auto">
            <h2 className="text-2xl font-black text-center text-foreground mb-5 sm:mb-8">{t.title}</h2>
            
            <div className="flex flex-wrap justify-center gap-2 mb-6 sm:mb-10">
                {Object.keys(t.types).map(type => (
                    <button
                        key={type}
                        onClick={() => setSelectedType(type)}
                        className={`px-4 py-2 rounded-xl border font-bold transition-all ${
                            selectedType === type
                                ? 'bg-primary border-primary text-white shadow-lg scale-110'
                                : 'bg-card border-border text-muted-foreground hover:border-border'
                        }`}
                    >
                        {type}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-6">
                    <div className="p-5 rounded-2xl bg-muted border border-border">
                        <h3 className="text-xs font-bold text-primary uppercase tracking-widest mb-2">💰 {t.salaryInsight}</h3>
                        <p className="text-foreground text-base leading-relaxed">{data.insight}</p>
                    </div>
                    <div className="p-5 rounded-2xl bg-muted border border-border">
                        <h3 className="text-xs font-bold text-primary uppercase tracking-widest mb-2">🎯 {t.negotiationStrategy}</h3>
                        <p className="text-foreground text-base leading-relaxed">{data.strategy}</p>
                    </div>
                </div>

                <div className="p-4 sm:p-6 rounded-2xl bg-foreground text-white flex flex-col">
                    <h3 className="text-xs font-bold text-primary uppercase tracking-widest mb-4">💬 {t.script}</h3>
                    <div className="flex-1 italic text-lg leading-relaxed mb-4">
                        <span className="text-4xl text-primary font-serif">"</span>
                        {data.script}
                        <span className="text-4xl text-primary font-serif leading-none">"</span>
                    </div>
                    <button type="button" onClick={() => navigator.clipboard?.writeText(data.script).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }).catch(() => {})} className="w-full py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary transition-colors">
                      {copied ? t.copied : t.copy}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default MbtiSalaryExpert;

import React, { useState } from 'react';
import type { Locale } from '../../lib/i18n';
import { ToolPanel } from './ToolPanel';

const PetAgeCalculator: React.FC<{ locale?: Locale }> = ({ locale = 'ko' }) => {
    const T = {
        ko: { title: "반려동물 나이 계산기", subtitle: "우리 아이 나이를 사람 나이로", desc: "강아지와 고양이 나이를 사람 나이로 바꿔 지금 어느 시기인지 알려 줘요.", petType: "반려동물 종류", dog: "강아지", cat: "고양이", age: "반려동물 나이 (살)", size: "강아지 크기", small: "소형견 (10kg 미만)", mid: "중형견 (10~25kg)", large: "대형견 (25kg 이상)", result: "사람 나이로 바꾸면", unit: "세", senior: "중장년기에 들어섰어요. 정기 건강검진이 필요해요.", adult: "청년기예요. 한창 활발하게 지낼 때예요.", young: "성장기예요. 영양과 사회화가 중요해요." },
        en: { title: "Pet age calculator", subtitle: "Your pet's age in human years", desc: "Convert your dog's or cat's age to human years to see which life stage they are in.", petType: "Pet", dog: "Dog", cat: "Cat", age: "Pet's age (years)", size: "Dog size", small: "Small (under 10 kg)", mid: "Medium (10–25 kg)", large: "Large (over 25 kg)", result: "In human years", unit: "years", senior: "Entering the senior years. Regular check-ups are important.", adult: "In the prime of life and full of energy.", young: "Still growing. Good food and socialization matter most." },
        ja: { title: "ペットの年齢計算ツール", subtitle: "うちの子の年齢を人間に換算", desc: "犬や猫の年齢を人間の年齢に換算して、いまどんな時期かがわかります。", petType: "ペットの種類", dog: "犬", cat: "猫", age: "ペットの年齢（歳）", size: "犬の大きさ", small: "小型犬（10kg未満）", mid: "中型犬（10〜25kg）", large: "大型犬（25kg以上）", result: "人間の年齢にすると", unit: "歳", senior: "シニア期に入りました。定期的な健康診断が大切です。", adult: "青年期です。元気いっぱいに過ごせる時期です。", young: "成長期です。栄養と社会化が大切です。" },
        zh: { title: "宠物年龄换算器", subtitle: "把毛孩子的年龄换算成人类年龄", desc: "把狗狗或猫咪的年龄换算成人类年龄，看看它正处在哪个阶段。", petType: "宠物种类", dog: "狗", cat: "猫", age: "宠物年龄（岁）", size: "狗的体型", small: "小型犬（10公斤以下）", mid: "中型犬（10–25公斤）", large: "大型犬（25公斤以上）", result: "换算成人类年龄", unit: "岁", senior: "已经步入中老年，要定期体检。", adult: "正值青壮年，精力旺盛。", young: "还在成长期，营养和社会化最重要。" },
        fr: { title: "Calculateur d'âge de votre animal", subtitle: "L'âge de votre animal en années humaines", desc: "Convertissez l'âge de votre chien ou de votre chat en années humaines pour savoir à quelle étape de sa vie il se trouve.", petType: "Animal", dog: "Chien", cat: "Chat", age: "Âge de l'animal (ans)", size: "Taille du chien", small: "Petit (moins de 10 kg)", mid: "Moyen (10 à 25 kg)", large: "Grand (plus de 25 kg)", result: "En âge humain", unit: "ans", senior: "Il entre dans l'âge mûr : des bilans de santé réguliers sont importants.", adult: "Il est dans la force de l'âge et plein d'énergie.", young: "Il est encore en croissance : une bonne alimentation et la socialisation comptent le plus." },
        es: { title: "Calculadora de edad de mascotas", subtitle: "La edad de tu mascota en años humanos", desc: "Convierte la edad de tu perro o tu gato a años humanos para saber en qué etapa de su vida está.", petType: "Mascota", dog: "Perro", cat: "Gato", age: "Edad de la mascota (años)", size: "Tamaño del perro", small: "Pequeño (menos de 10 kg)", mid: "Mediano (10–25 kg)", large: "Grande (más de 25 kg)", result: "En años humanos", unit: "años", senior: "Está entrando en la madurez: las revisiones periódicas son importantes.", adult: "Está en plena forma y lleno de energía.", young: "Todavía está creciendo: la buena alimentación y la socialización son lo más importante." },
    };
    const t = T[locale] ?? T.en;

    const [type, setType] = useState<'dog' | 'cat'>('dog');
    const [age, setAge] = useState(3);
    const [size, setSize] = useState<'s' | 'm' | 'l'>('m');

    const calculateAge = () => {
        if (type === 'cat') {
            if (age === 1) return 15;
            if (age === 2) return 24;
            return 24 + (age - 2) * 4;
        } else {
            // Dog logic depends on size
            if (age === 1) return 15;
            if (age === 2) return 24;
            const factor = size === 's' ? 4 : size === 'm' ? 5 : 6;
            return 24 + (age - 2) * factor;
        }
    };

    const humanAge = calculateAge();

    return (
        <ToolPanel title={t.title} subtitle={t.subtitle} onReset={() => { setType('dog'); setAge(3); setSize('m'); }}>
            <div className="flex flex-col gap-6 sm:gap-10">
                <p className="text-sm font-medium text-muted-foreground text-center">{t.desc}</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8">
                    <div className="space-y-6">
                        <div className="flex gap-2 p-1 bg-muted rounded-xl">
                            <button onClick={() => setType('dog')} className={`flex-1 py-3 rounded-lg font-black text-xs transition-all ${type === 'dog' ? 'bg-background shadow-sm text-primary' : 'text-muted-foreground'}`}>🐶 {t.dog}</button>
                            <button onClick={() => setType('cat')} className={`flex-1 py-3 rounded-lg font-black text-xs transition-all ${type === 'cat' ? 'bg-background shadow-sm text-primary' : 'text-muted-foreground'}`}>🐱 {t.cat}</button>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-black text-muted-foreground uppercase">{t.age}</label>
                            <input type="number" value={age} onChange={(e) => setAge(Number(e.target.value))} className="w-full p-4 bg-muted/30 rounded-2xl border border-border font-black outline-none" />
                        </div>
                    </div>

                    <div className="space-y-6">
                        {type === 'dog' && (
                            <div className="space-y-2">
                                <label className="text-xs font-black text-muted-foreground uppercase">{t.size}</label>
                                <div className="grid grid-cols-1 gap-2">
                                    {[
                                        { id: 's', label: t.small },
                                        { id: 'm', label: t.mid },
                                        { id: 'l', label: t.large }
                                    ].map(s => (
                                        <button 
                                            key={s.id}
                                            onClick={() => setSize(s.id as any)}
                                            className={`p-3 rounded-xl border-2 text-left text-xs font-bold transition-all ${size === s.id ? 'bg-primary/5 border-primary text-primary' : 'bg-muted/50 border-transparent text-muted-foreground'}`}
                                        >
                                            {s.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="p-5 sm:p-10 bg-primary/5 border border-primary/20 rounded-3xl text-center shadow-2xl">
                    <p className="text-xs font-black text-primary uppercase tracking-widest mb-4">{t.result}</p>
                    <div className="flex items-center justify-center gap-4">
                        <h2 className="text-6xl font-black text-primary">{humanAge}</h2>
                        <span className="text-2xl font-black text-primary">{t.unit}</span>
                    </div>
                    <p className="mt-6 text-sm font-medium text-muted-foreground">
                        {humanAge >= 60 ? t.senior : humanAge >= 20 ? t.adult : t.young}
                    </p>
                </div>
            </div>
        </ToolPanel>
    );
};

export default PetAgeCalculator;

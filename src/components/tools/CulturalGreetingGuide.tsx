import React, { useState } from 'react';
import type { Locale } from '../../lib/i18n';

const culturalData = {
  ko: {
    countries: {
      korea: { name: "대한민국", flag: "🇰🇷", customs: "세배(새해에 어른께 절하기), 결혼식 축의금은 홀수 단위로", etiquette: "어른께 고개 숙여 인사하기, 식사 때 어른이 먼저 수저를 든 뒤 먹기", avoid: "숫자 4로 된 선물, 결혼식 하객이 흰 옷 입기" },
      japan: { name: "일본", flag: "🇯🇵", customs: "오미소카(섣달그믐 제야의 종), 결혼 축의금은 홀수 장으로", etiquette: "오지기(고개 숙여 인사), 식사 전 '이타다키마스' 말하기", avoid: "젓가락끼리 음식 주고받기(장례 풍습을 떠올리게 함)" },
      usa: { name: "미국", flag: "🇺🇸", customs: "새해 자정 키스, 웨딩 레지스트리(받고 싶은 선물 목록)", etiquette: "눈을 맞추며 악수하기, 팁(15~20%) 주기", avoid: "초대받지 않은 사람 데려가기" },
    },
    ui: { selectCountry: "나라 고르기", customs: "전통과 풍습", etiquette: "기본 예절", avoid: "피해야 할 것" }
  },
  en: {
    countries: {
      korea: { name: "South Korea", flag: "🇰🇷", customs: "Sebae (New Year's bow to elders), wedding cash gifts in odd amounts", etiquette: "Bow to elders; wait for the eldest to start eating", avoid: "Gifts in sets of four; wearing white as a wedding guest" },
      japan: { name: "Japan", flag: "🇯🇵", customs: "Ōmisoka (New Year's Eve temple bells), wedding money in an odd number of bills", etiquette: "Ojigi (bowing); saying 'Itadakimasu' before meals", avoid: "Passing food from chopsticks to chopsticks (a funeral rite)" },
      usa: { name: "USA", flag: "🇺🇸", customs: "Midnight kiss on New Year's Eve, wedding registries", etiquette: "Firm handshake with eye contact; tipping 15–20%", avoid: "Bringing an uninvited plus-one" },
    },
    ui: { selectCountry: "Choose a country", customs: "Customs", etiquette: "Basic etiquette", avoid: "Things to avoid" }
  },
  ja: {
    countries: {
      korea: { name: "韓国", flag: "🇰🇷", customs: "セベ（正月に目上の人へする拝礼）、結婚祝いは奇数の金額で", etiquette: "目上の人にはお辞儀をする、食事は年長者が箸をつけてから", avoid: "4つセットの贈り物、結婚式の参列者が白い服を着ること" },
      japan: { name: "日本", flag: "🇯🇵", customs: "大晦日の除夜の鐘、ご祝儀はお札を奇数枚で", etiquette: "お辞儀、食事の前に「いただきます」と言う", avoid: "箸から箸へ食べ物を渡すこと（葬儀を連想させる）" },
      usa: { name: "アメリカ", flag: "🇺🇸", customs: "年越しの真夜中のキス、ウェディングレジストリ（欲しい贈り物リスト）", etiquette: "目を見てしっかり握手する、チップ（15〜20%）を払う", avoid: "招待されていない人を連れて行くこと" },
    },
    ui: { selectCountry: "国を選ぶ", customs: "伝統と風習", etiquette: "基本のマナー", avoid: "避けたいこと" }
  },
  zh: {
    countries: {
      korea: { name: "韩国", flag: "🇰🇷", customs: "岁拜（新年向长辈行大礼），婚礼礼金用单数", etiquette: "向长辈鞠躬问候，吃饭时等长辈先动筷", avoid: "送四件一套的礼物，参加婚礼穿白色衣服" },
      japan: { name: "日本", flag: "🇯🇵", customs: "大晦日（除夕）听除夜钟声，婚礼礼金放单数张纸币", etiquette: "鞠躬行礼，饭前说“いただきます”（我开动了）", avoid: "用筷子夹给对方的筷子传递食物（会让人联想到葬礼）" },
      usa: { name: "美国", flag: "🇺🇸", customs: "跨年夜零点亲吻，婚礼礼物清单（registry）", etiquette: "看着对方眼睛握手，给小费（15–20%）", avoid: "带没有受邀的人一起去" },
    },
    ui: { selectCountry: "选择国家", customs: "传统习俗", etiquette: "基本礼仪", avoid: "需要避免的事" }
  },
  fr: {
    countries: {
      korea: { name: "Corée du Sud", flag: "🇰🇷", customs: "Sebae (salut aux aînés au Nouvel An), argent offert au mariage en montant impair", etiquette: "Saluer les aînés en s'inclinant ; attendre que le plus âgé commence à manger", avoid: "Offrir des cadeaux par quatre ; porter du blanc quand on est invité à un mariage" },
      japan: { name: "Japon", flag: "🇯🇵", customs: "Ōmisoka (cloches du réveillon du Nouvel An), argent de mariage en nombre impair de billets", etiquette: "Ojigi (s'incliner) ; dire « Itadakimasu » avant le repas", avoid: "Passer de la nourriture de baguettes à baguettes (rite funéraire)" },
      usa: { name: "États-Unis", flag: "🇺🇸", customs: "Baiser à minuit le soir du Nouvel An, liste de mariage", etiquette: "Poignée de main ferme en regardant la personne ; pourboire de 15 à 20 %", avoid: "Venir avec une personne qui n'a pas été invitée" },
    },
    ui: { selectCountry: "Choisir un pays", customs: "Traditions", etiquette: "Savoir-vivre", avoid: "À éviter" }
  },
  es: {
    countries: {
      korea: { name: "Corea del Sur", flag: "🇰🇷", customs: "Sebae (reverencia a los mayores en Año Nuevo), dinero de boda en cantidades impares", etiquette: "Saludar a los mayores con una reverencia; esperar a que el mayor empiece a comer", avoid: "Regalar cosas de cuatro en cuatro; vestir de blanco como invitado a una boda" },
      japan: { name: "Japón", flag: "🇯🇵", customs: "Ōmisoka (campanadas de Nochevieja en los templos), dinero de boda en número impar de billetes", etiquette: "Ojigi (reverencia); decir «Itadakimasu» antes de comer", avoid: "Pasar comida de palillos a palillos (recuerda un rito funerario)" },
      usa: { name: "Estados Unidos", flag: "🇺🇸", customs: "Beso a medianoche en Nochevieja, lista de bodas", etiquette: "Apretón de manos firme mirando a los ojos; propina del 15–20 %", avoid: "Llevar a un acompañante que no ha sido invitado" },
    },
    ui: { selectCountry: "Elige un país", customs: "Costumbres", etiquette: "Normas básicas", avoid: "Qué evitar" }
  },
};

const CulturalGreetingGuide: React.FC<{ locale?: Locale }> = ({ locale = 'ko' }) => {
    const t = culturalData[locale] ?? culturalData.en;
    const [selectedCountry, setSelectedCountry] = useState<string>('korea');
    
    // @ts-ignore
    const data = t.countries[selectedCountry] || t.countries.korea;

    return (
        <div className="my-6">
            <h2 className="text-2xl font-black text-center text-foreground mb-5 sm:mb-8">{t.ui.selectCountry}</h2>
            
            <div className="flex justify-center gap-4 mb-6 sm:mb-10">
                {Object.keys(t.countries).map(cid => (
                    <button
                        key={cid}
                        onClick={() => setSelectedCountry(cid)}
                        className={`group flex flex-col items-center gap-2 p-4 rounded-2xl transition-all ${
                            selectedCountry === cid
                                ? 'bg-card shadow-lg scale-110 ring-2 ring-ring'
                                : 'hover:bg-white/50'
                        }`}
                    >
                        <span className="text-4xl group-hover:scale-110 transition-transform">{t.countries[cid as keyof typeof t.countries].flag}</span>
                        <span className="text-xs font-bold text-muted-foreground">{t.countries[cid as keyof typeof t.countries].name}</span>
                    </button>
                ))}
            </div>

            <div className="space-y-4">
                <div className="p-4 sm:p-6 bg-white/80 backdrop-blur-sm rounded-2xl border border-border">
                    <div className="flex items-center gap-2 mb-3">
                        <span className="p-1.5 bg-muted rounded-lg text-foreground">🏮</span>
                        <h3 className="font-bold text-foreground">{t.ui.customs}</h3>
                    </div>
                    <p className="text-muted-foreground text-sm leading-relaxed">{data.customs}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 sm:p-6 bg-white/80 backdrop-blur-sm rounded-2xl border border-border">
                        <div className="flex items-center gap-2 mb-3">
                            <span className="p-1.5 bg-muted rounded-lg text-primary">✅</span>
                            <h3 className="font-bold text-foreground">{t.ui.etiquette}</h3>
                        </div>
                        <p className="text-muted-foreground text-sm leading-relaxed">{data.etiquette}</p>
                    </div>
                    <div className="p-4 sm:p-6 bg-white/80 backdrop-blur-sm rounded-2xl border border-border">
                        <div className="flex items-center gap-2 mb-3">
                            <span className="p-1.5 bg-muted rounded-lg text-destructive">❌</span>
                            <h3 className="font-bold text-foreground">{t.ui.avoid}</h3>
                        </div>
                        <p className="text-muted-foreground text-sm leading-relaxed font-bold">{data.avoid}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CulturalGreetingGuide;

// GENERATED from tools-oiyo src/lib/de-business-pack-2026.ts by scripts/build-advisor-skill.mjs. Do not edit here.
// Germany business pack (2026-12-02, country gap scan batch 1): tax calendar 2026, Grunderwerbsteuer by Land,
// Minijob employer cost, employer social-insurance cost. Facts were read on 2026-12-02 from the sources named in
// each `cite`. Rules that were not read are flagged as "nicht geprüft" and not computed.
export const DE_BIZ_AS_OF = "2026-12-02";
                                            
                                                               
                                                                              
const pos = (n         ) => Math.max(0, Number(n) || 0);
const r2 = (n        ) => Math.round(n * 100) / 100;
const eur = (n        ) => `${n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;

// ── 1. Steuerkalender 2026 ─────────────────────────────────────────────────────────────────────────────
// IHK Neubrandenburg "Steuertermine 2026" (PDF) for the monthly and quarterly dates; Finanzämter in Bayern
// "Termine und Fristen" for the 10th-of-month rule, the prepayment days and the return deadlines.
const IHK = "IHK Neubrandenburg, Steuertermine 2026";
const BY = "Finanzämter in Bayern, Termine und Fristen";
/** Fälligkeit der Umsatzsteuer-Voranmeldung / Lohnsteuer-Anmeldung je Kalendermonat 2026 (Monat der Abgabe). */
export const DE_MONTHLY_2026 = ["2026-01-12", "2026-02-10", "2026-03-10", "2026-04-10", "2026-05-11", "2026-06-10", "2026-07-10", "2026-08-10", "2026-09-10", "2026-10-12", "2026-11-10", "2026-12-10"]         ;
export const DE_PREPAY_2026 = ["2026-03-10", "2026-06-10", "2026-09-10", "2026-12-10"]         ;
export const DE_TRADE_TAX_2026 = ["2026-02-16", "2026-05-15", "2026-08-17", "2026-11-16"]         ;
export const DE_RETURN_DEADLINES = { y2025: "2026-07-31", y2025Advised: "2027-03-01", y2024Advised: "2026-04-30" }         ;

                                                       
export function deTaxCalendar(x                                                                                                                   ) {
  const today = x.today && /^\d{4}-\d{2}-\d{2}$/.test(x.today) ? x.today : DE_BIZ_AS_OF;
  const all          = [];
  const MONTHS = ["Dezember 2025", "Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November"];
  DE_MONTHLY_2026.forEach((d, i) => {
    if (x.vat === "monthly") all.push({ id: `ust-${i}`, label: `Umsatzsteuer-Voranmeldung für ${MONTHS[i]}`, date: d, cite: IHK });
    if (x.vat === "quarterly" && i % 3 === 0) all.push({ id: `ustq-${i}`, label: `Umsatzsteuer-Voranmeldung für das ${i === 0 ? "4. Quartal 2025" : `${i / 3}. Quartal 2026`}`, date: d, cite: IHK });
    if (x.payroll) all.push({ id: `lst-${i}`, label: `Lohnsteuer-Anmeldung für ${MONTHS[i]} (Monatszahler)`, date: d, cite: IHK });
  });
  if (x.prepayments) DE_PREPAY_2026.forEach((d, i) => all.push({ id: `vz-${i}`, label: "Einkommensteuer- / Körperschaftsteuer-Vorauszahlung", date: d, cite: `${IHK}; ${BY}` }));
  if (x.tradeTax) DE_TRADE_TAX_2026.forEach((d, i) => all.push({ id: `gew-${i}`, label: "Gewerbesteuer- und Grundsteuer-Vorauszahlung", date: d, cite: IHK }));
  all.push(x.advised
    ? { id: "est-2025", label: "Einkommensteuererklärung 2025 (mit Steuerberater oder Lohnsteuerhilfeverein)", date: DE_RETURN_DEADLINES.y2025Advised, cite: BY }
    : { id: "est-2025", label: "Einkommensteuererklärung 2025 (ohne Berater)", date: DE_RETURN_DEADLINES.y2025, cite: BY });
  all.sort((a, b) => a.date.localeCompare(b.date));
  const upcoming = all.filter((d) => d.date >= today);
  const items          = [
    { tone: "info", text: "Zahlungs-Schonfrist: Bei Überweisung entsteht bis zu drei Tage nach Fälligkeit kein Säumniszuschlag. Das gilt nicht für Bar- oder Scheckzahlung. Die Erklärung selbst muss trotzdem pünktlich eingehen.", cite: `§ 240 Abs. 3 AO; ${IHK}` },
    { tone: "info", text: "Fällt der 10. auf ein Wochenende oder einen Feiertag, gilt der nächste Werktag. Regionale Feiertage können einzelne Termine verschieben.", cite: `${BY}; ${IHK}` },
    { tone: "warn", text: "Dauerfristverlängerung, Zusammenfassende Meldung und die Termine für 2027 sind hier nicht geprüft und nicht enthalten.", cite: "nicht geprüft" },
  ];
  if (!x.advised && today > DE_RETURN_DEADLINES.y2025) items.unshift({ tone: "warn", text: "Die Frist für die Einkommensteuererklärung 2025 ohne Berater ist am 31. Juli 2026 abgelaufen. Ein Verspätungszuschlag ist möglich.", cite: BY });
  return { ok: true         , today, next: upcoming[0] ?? null, upcoming, all, items };
}

// ── 2. Grunderwerbsteuer ──────────────────────────────────────────────────────────────────────────────
// Bremen: Brem.GBl. 2025 Nr. 9 (5,5 % ab 1. Juli 2025), read in the law gazette. Other Länder: two overviews
// (finanz-tools.de, baufi24.de) that agree with each other; the Land laws themselves were not read one by one.
export const DE_LAENDER = [
  ["BW", "Baden-Württemberg", 5.0], ["BY", "Bayern", 3.5], ["BE", "Berlin", 6.0], ["BB", "Brandenburg", 6.5],
  ["HB", "Bremen", 5.5], ["HH", "Hamburg", 5.5], ["HE", "Hessen", 6.0], ["MV", "Mecklenburg-Vorpommern", 6.0],
  ["NI", "Niedersachsen", 5.0], ["NW", "Nordrhein-Westfalen", 6.5], ["RP", "Rheinland-Pfalz", 5.0], ["SL", "Saarland", 6.5],
  ["SN", "Sachsen", 5.5], ["ST", "Sachsen-Anhalt", 5.0], ["SH", "Schleswig-Holstein", 6.5], ["TH", "Thüringen", 5.0],
]         ;
                                                    
export function deGrunderwerbsteuer(x                                                     ) {
  const row = DE_LAENDER.find((l) => l[0] === x.land);
  if (!row) return { ok: false         , error: "unknown Land" };
  const price = pos(x.price), inventory = Math.min(pos(x.inventory), price);
  const base = price - inventory;
  const tax = Math.floor(base * row[2] / 100);
  const lowest = Math.floor(base * 3.5 / 100), highest = Math.floor(base * 6.5 / 100);
  const items          = [
    { tone: "info", text: `${row[1]}: ${row[2].toLocaleString("de-DE", { minimumFractionDigits: 1 })} % vom Kaufpreis. Die Länder legen den Satz selbst fest (3,5 % bis 6,5 %).`, cite: x.land === "HB" ? "Brem.GBl. 2025 Nr. 9 (ab 1. Juli 2025)" : "Art. 105 Abs. 2a GG; Länderübersichten Stand Dezember 2026" },
    { tone: "info", text: `Zum Vergleich: bei 3,5 % (Bayern) wären es ${eur(lowest)}, bei 6,5 % ${eur(highest)}.`, cite: "Rechnung" },
  ];
  if (inventory > 0) items.push({ tone: "warn", text: "Mitverkauftes Inventar (zum Beispiel Küche oder Möbel) ist hier vom Kaufpreis abgezogen. Ob das Finanzamt den Betrag anerkennt, hängt vom Vertrag und vom realistischen Wert ab; das ist hier nicht geprüft.", cite: "nicht geprüft" });
  items.push({ tone: "warn", text: "Notar- und Grundbuchkosten, Maklerprovision, Befreiungen (zum Beispiel Erwerb unter Ehegatten oder in gerader Linie) und Freigrenzen sind nicht berechnet.", cite: "nicht geprüft" });
  if (x.land !== "HB") items.push({ tone: "warn", text: "Dieser Satz stammt aus zwei übereinstimmenden Übersichten, nicht aus dem Landesgesetz selbst. Vor dem Notartermin beim Finanzamt bestätigen lassen.", cite: "finanz-tools.de; baufi24.de" });
  return { ok: true         , land: row[1], rate: row[2], base, tax, items };
}

// ── 3. Minijob 2026 ───────────────────────────────────────────────────────────────────────────────────
// Minijob-Zentrale (Verdienstgrenze, Abgaben), Minijob-Magazin "Minijob-Beiträge 2026", DRV press note 23.02.2026.
export const DE_MINIJOB_2026 = { limit: 603, yearly: 7_236, overMonth: 1_206, yearlyWithOver: 8_442, minWage: 13.9, midijobMax: 2_000 }         ;
/** Arbeitgeberabgaben in Prozent des Verdienstes. Unfallversicherung im Gewerbe ist individuell und nicht enthalten. */
export const DE_MINIJOB_RATES = {
  business: { kv: 13, rv: 15, tax: 2, u1: 0.8, u2: 0.22, insolvency: 0.15, accident: 0, employeeRv: 3.6 },
  household: { kv: 5, rv: 5, tax: 2, u1: 0.8, u2: 0.22, insolvency: 0, accident: 1.6, employeeRv: 13.6 },
}         ;
export function deMinijob(x                                                                                                                      ) {
  const pay = pos(x.monthlyPay), hours = pos(x.hours);
  const R = DE_MINIJOB_RATES[x.kind];
  const M = DE_MINIJOB_2026;
  const zone                                    = pay <= M.limit ? "minijob" : pay <= M.midijobMax ? "midijob" : "regular";
  const items          = [];
  const hourly = hours > 0 ? r2(pay / hours) : null;
  if (hourly !== null && hourly < M.minWage) items.push({ tone: "warn", text: `Stundenlohn ${eur(hourly)} liegt unter dem Mindestlohn von ${eur(M.minWage)} (seit 1. Januar 2026).`, cite: "Minijob-Zentrale; Bundesregierung" });
  if (zone !== "minijob") {
    items.push({ tone: "warn", text: zone === "midijob"
      ? `Über ${M.limit} € im Monat: kein Minijob mehr, sondern Midijob (Übergangsbereich 603,01 € bis 2.000 €). Dort sind Sie in allen Zweigen versichert und zahlen reduzierte eigene Beiträge. Die genaue Höhe (Faktor F 2026) ist hier nicht geprüft und nicht berechnet.`
      : "Über 2.000 € im Monat: reguläre sozialversicherungspflichtige Beschäftigung mit vollen Beiträgen.", cite: "Deutsche Rentenversicherung, 23.02.2026" });
    return { ok: true         , zone, hourly, maxHours: r2(M.limit / M.minWage), employer: null, employeeRv: null, net: null, items };
  }
  const kvRate = x.privateInsured ? 0 : R.kv;
  const parts = { kv: r2(pay * kvRate / 100), rv: r2(pay * R.rv / 100), tax: r2(pay * R.tax / 100), u1: r2(pay * R.u1 / 100), u2: r2(pay * R.u2 / 100), insolvency: r2(pay * R.insolvency / 100), accident: r2(pay * R.accident / 100) };
  const employerTotal = r2(Object.values(parts).reduce((a, b) => a + b, 0));
  const employeeRv = x.rvExempt ? 0 : r2(pay * R.employeeRv / 100);
  items.push({ tone: "good", text: `Minijob: bis ${M.limit} € im Monat (${M.yearly.toLocaleString("de-DE")} € im Jahr). Bei ${eur(M.minWage)} Mindestlohn sind das höchstens rund ${r2(M.limit / M.minWage).toLocaleString("de-DE")} Stunden im Monat.`, cite: "Minijob-Zentrale" });
  items.push({ tone: "info", text: `Arbeitgeber zahlt zusätzlich ${eur(employerTotal)} (${r2(employerTotal / Math.max(pay, 0.01) * 100).toLocaleString("de-DE")} %): Krankenversicherung ${kvRate} %, Rentenversicherung ${R.rv} %, Pauschsteuer ${R.tax} %, Umlagen U1 ${R.u1} % und U2 ${R.u2} %${x.kind === "business" ? `, Insolvenzgeldumlage ${R.insolvency} %` : `, Unfallversicherung ${R.accident} %`}.`, cite: "Minijob-Magazin, Minijob-Beiträge 2026" });
  if (x.privateInsured) items.push({ tone: "info", text: "Der Pauschalbeitrag zur Krankenversicherung ist hier weggelassen, weil Sie eine private Krankenversicherung angegeben haben. Ob er in Ihrem Fall wirklich entfällt, ist hier nicht geprüft.", cite: "nicht geprüft" });
  items.push(x.rvExempt
    ? { tone: "warn", text: "Von der Rentenversicherungspflicht befreit: kein eigener Beitrag, aber auch keine vollen Rentenansprüche aus dem Minijob.", cite: "Minijob-Zentrale" }
    : { tone: "info", text: `Eigener Rentenbeitrag: ${R.employeeRv.toLocaleString("de-DE")} % = ${eur(employeeRv)}. Davon können Sie sich auf Antrag befreien lassen.`, cite: "Minijob-Zentrale" });
  items.push({ tone: "info", text: `Unvorhergesehen mehr verdient? In bis zu zwei Kalendermonaten eines Zeitjahres sind bis zu ${M.overMonth.toLocaleString("de-DE")} € erlaubt (Jahr dann höchstens ${M.yearlyWithOver.toLocaleString("de-DE")} €). Planbare Sonderzahlungen zählen von Anfang an mit.`, cite: "Minijob-Zentrale" });
  if (x.kind === "business") items.push({ tone: "warn", text: "Der Beitrag zur gesetzlichen Unfallversicherung (Berufsgenossenschaft) kommt im Gewerbe dazu und ist je Branche verschieden; er ist nicht enthalten.", cite: "Minijob-Magazin" });
  return { ok: true         , zone, hourly, maxHours: r2(M.limit / M.minWage), employer: { ...parts, total: employerTotal, cost: r2(pay + employerTotal) }, employeeRv, net: r2(pay - employeeRv), items };
}

// ── 4. Arbeitgeberkosten 2026 ─────────────────────────────────────────────────────────────────────────
// Ceilings: SVBezGrV 2026 (gesetze-im-internet.de). GKV 14,6 % and average Zusatzbeitrag 2,9 %: BMG "Beiträge".
// RV 18,6 %, ALV 2,6 %, PV 3,6 %: TK Firmenkunden (2026) and BMAS "Das ändert sich im neuen Jahr".
export const DE_SV_2026 = { ceilingHealth: 5_812.5, ceilingPension: 8_450, kv: 14.6, avgExtra: 2.9, rv: 18.6, alv: 2.6, pv: 3.6, insolvency: 0.15 }         ;
export function deEmployerCost(x                                                                                ) {
  const gross = pos(x.monthlyGross);
  const S = DE_SV_2026;
  const extra = x.extraRate === undefined ? S.avgExtra : Math.min(10, pos(x.extraRate));
  const u1 = Math.min(10, pos(x.u1Rate)), u2 = Math.min(10, pos(x.u2Rate));
  const hBase = Math.min(gross, S.ceilingHealth), pBase = Math.min(gross, S.ceilingPension);
  const parts = {
    kv: r2(hBase * (S.kv + extra) / 200), pv: r2(hBase * S.pv / 200), rv: r2(pBase * S.rv / 200), alv: r2(pBase * S.alv / 200),
    insolvency: r2(pBase * S.insolvency / 100), u1: r2(hBase * u1 / 100), u2: r2(hBase * u2 / 100),
  };
  const total = r2(Object.values(parts).reduce((a, b) => a + b, 0));
  const items          = [
    { tone: "info", text: `Krankenversicherung: Hälfte von 14,6 % plus Hälfte des Zusatzbeitrags (${extra.toLocaleString("de-DE")} %), bis ${eur(S.ceilingHealth)} im Monat.`, cite: "BMG, Beiträge der GKV (2026); § 2 SVBezGrV 2026" },
    { tone: "info", text: `Rentenversicherung 9,3 % und Arbeitslosenversicherung 1,3 %, bis ${eur(S.ceilingPension)} im Monat.`, cite: "§ 4 SVBezGrV 2026; BMAS; TK" },
    { tone: "warn", text: "Pflegeversicherung mit 1,8 % Arbeitgeberanteil gerechnet. In Sachsen trägt der Arbeitgeber weniger; das ist hier nicht berechnet.", cite: "TK Firmenkunden (2026); Sachsen nicht geprüft" },
    { tone: "warn", text: u1 + u2 > 0 ? "Umlagen U1 und U2 mit Ihren Sätzen gerechnet. Die Sätze legt jede Krankenkasse selbst fest." : "Umlagen U1 und U2 sind je Krankenkasse verschieden und hier mit 0 % gerechnet. Tragen Sie die Sätze Ihrer Kasse ein.", cite: "nicht geprüft" },
    { tone: "warn", text: "Nicht enthalten: Unfallversicherung (Berufsgenossenschaft), betriebliche Altersvorsorge, Lohnfortzahlung und Urlaub. Die Bemessungsgrundlage der Insolvenzgeldumlage (0,15 %) ist hier wie bei der Rentenversicherung angesetzt.", cite: "BMAS; Ansatz nicht geprüft" },
  ];
  if (gross <= DE_MINIJOB_2026.limit && gross > 0) items.unshift({ tone: "warn", text: "Bis 603 € im Monat gelten die Minijob-Pauschalen, nicht diese Sätze. Nutzen Sie den Minijob-Rechner.", cite: "Minijob-Zentrale" });
  else if (gross <= DE_MINIJOB_2026.midijobMax && gross > 0) items.unshift({ tone: "warn", text: "Zwischen 603,01 € und 2.000 € (Midijob) trägt der Arbeitgeber einen höheren Anteil als die Hälfte. Diese Besonderheit ist hier nicht berechnet.", cite: "Deutsche Rentenversicherung; TK" });
  return { ok: true         , gross, parts, total, cost: r2(gross + total), pct: gross > 0 ? r2(total / gross * 100) : 0, items };
}

// ── 5. AfA für bewegliche Wirtschaftsgüter (§ 7 EStG, read 2026-12-02 on gesetze-im-internet.de) ─────────────
// Abs. 1: equal yearly amounts, first year minus 1/12 per full month before the purchase month.
// Abs. 2: declining balance for purchases after 2025-06-30 and before 2028-01-01, at most 3x the linear rate and 30 %.
// Abs. 2a: electric vehicles in the same window: 75 / 10 / 5 / 5 / 3 / 2 % of cost, no monthly reduction.
// Abs. 3: switching from declining balance to linear is allowed. Buildings (Abs. 4, 5a) are not computed.
                                                         
export const DE_AFA_WINDOW = { from: "2025-07-01", to: "2027-12-31" }         ;
export const DE_AFA_EV = [75, 10, 5, 5, 3, 2]         ;
export const DE_GWG_LIMIT = 800;
export function deAfa(x                                                                       ) {
  const cost = pos(x.cost);
  const life = Math.min(50, Math.max(1, Math.round(pos(x.life)) || 1));
  const ok = /^\d{4}-\d{2}-\d{2}$/.test(x.purchase);
  const year0 = ok ? Number(x.purchase.slice(0, 4)) : 2026;
  const month = ok ? Math.min(12, Math.max(1, Number(x.purchase.slice(5, 7)))) : 1;
  const inWindow = ok && x.purchase >= DE_AFA_WINDOW.from && x.purchase <= DE_AFA_WINDOW.to;
  const method              = x.method !== "linear" && !inWindow ? "linear" : x.method;
  const first = (13 - month) / 12;
  const linearRate = 100 / life;
  const rate = Math.min(3 * linearRate, 30);
  const rows                                                                                                = [];
  let rest = cost;
  if (method === "ev") {
    DE_AFA_EV.forEach((p, i) => { const a = i === DE_AFA_EV.length - 1 ? rest : r2(cost * p / 100); rest = r2(rest - a); rows.push({ year: year0 + i, amount: a, rest, mode: "E-Fahrzeug" }); });
  } else {
    for (let k = 0; rest > 0.004 && k < life + 1; k++) {
      const remaining = k === 0 ? life : life - first - (k - 1);
      const lin = k === 0 ? cost / life * first : remaining <= 1 ? rest : rest / remaining;
      const deg = method === "degressive" ? rest * rate / 100 * (k === 0 ? first : 1) : 0;
      const useDeg = method === "degressive" && deg > lin;
      const a = Math.min(rest, r2(method === "linear" ? (k === 0 ? lin : Math.min(rest, cost / life)) : useDeg ? deg : lin));
      rest = r2(rest - a);
      rows.push({ year: year0 + k, amount: a, rest, mode: useDeg ? "degressiv" : "linear" });
    }
  }
  const items          = [];
  if (x.method !== "linear" && !inWindow) items.push({ tone: "warn", text: "Degressive AfA und die Sonderregel für Elektrofahrzeuge gelten nur bei Anschaffung nach dem 30. Juni 2025 und vor dem 1. Januar 2028. Für dieses Datum ist linear gerechnet.", cite: "§ 7 Abs. 2, 2a EStG" });
  if (method === "linear") items.push({ tone: "info", text: `Linear: ${r2(linearRate).toLocaleString("de-DE")} % im Jahr über ${life} Jahre. Im Anschaffungsjahr ${13 - month} von 12 Monaten.`, cite: "§ 7 Abs. 1 EStG" });
  if (method === "degressive") items.push({ tone: "info", text: `Degressiv: ${r2(rate).toLocaleString("de-DE")} % vom Restwert (höchstens das Dreifache des linearen Satzes und höchstens 30 %). Sobald linear auf die Restlaufzeit mehr ergibt, ist hier gewechselt; der Wechsel ist erlaubt, zurück nicht.`, cite: "§ 7 Abs. 2, 3 EStG" });
  if (method === "ev") items.push({ tone: "info", text: "Elektrofahrzeug im Anlagevermögen: 75 %, 10 %, 5 %, 5 %, 3 %, 2 % der Anschaffungskosten, ohne Kürzung nach Monaten. Nicht möglich, wenn eine Sonderabschreibung genutzt wurde.", cite: "§ 7 Abs. 2a EStG" });
  if (cost > 0 && cost <= DE_GWG_LIMIT) items.push({ tone: "good", text: `Bis ${DE_GWG_LIMIT} € netto kann ein selbstständig nutzbares Wirtschaftsgut im Jahr der Anschaffung sofort voll abgezogen werden (geringwertiges Wirtschaftsgut).`, cite: "§ 6 Abs. 2 EStG" });
  items.push({ tone: "warn", text: "Die Nutzungsdauer geben Sie selbst ein. Die amtlichen AfA-Tabellen, Gebäude (§ 7 Abs. 4, 5a), Sonderabschreibungen (§ 7g) und der Sammelposten sind hier nicht berechnet.", cite: "nicht geprüft" });
  return { method, inWindow, rate: method === "degressive" ? r2(rate) : method === "linear" ? r2(linearRate) : null, firstYear: rows[0]?.amount ?? 0, rows, items };
}

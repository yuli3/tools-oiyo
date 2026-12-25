// German edition of the unit converters (2026-12-25). Same facts as the English copy in unit-pages.ts.
import type { UnitPage, UnitPageSlug } from "./unit-pages";
export const unitPagesDe: Record<UnitPageSlug, UnitPage> = {
 "percent-converter": {
  "title": "Prozentrechner — Prozentwert, Anteil und Veränderung",
  "description": "Die drei häufigsten Prozentrechnungen an einem Ort: A % von B, wie viel Prozent A von B ist, und prozentuale Veränderung. Mit Formeln, Beispielen und FAQ.",
  "c": {
   "introTitle": "Ein Prozent ist ein Anteil von 100",
   "intro": "Prozentrechnen gehört zu den häufigsten Rechnungen im Alltag. Dieses Werkzeug rechnet drei Aufgaben sofort auf einer Seite: (1) A % eines Werts, (2) wie viel Prozent ein Wert von einem anderen ist und (3) um wie viel Prozent ein Wert gestiegen oder gesunken ist.",
   "formulaTitle": "Formeln",
   "formulas": [
    {
     "title": "A % von B",
     "body": "Ergebnis = (A ÷ 100) × B"
    },
    {
     "title": "A ist wie viel % von B",
     "body": "Ergebnis = (A ÷ B) × 100"
    },
    {
     "title": "Prozentuale Veränderung",
     "body": "Ergebnis = ((Nachher − Vorher) ÷ |Vorher|) × 100"
    }
   ],
   "howToTitle": "So geht's",
   "steps": [
    "Wählen Sie die Rechnung (Prozentwert, Anteil oder Veränderung).",
    "Geben Sie die beiden Zahlen ein, das Ergebnis erscheint sofort.",
    "Nutzen Sie es für Rabatte, Prüfungsergebnisse, Preisänderungen und mehr."
   ],
   "faqTitle": "Häufige Fragen",
   "faqs": [
    {
     "question": "Wie schreibe ich 20 % als Dezimalzahl?",
     "answer": "Teilen Sie den Prozentsatz durch 100: 20 % = 20 ÷ 100 = 0,2."
    },
    {
     "question": "Was, wenn der Ausgangswert bei der Veränderung 0 ist?",
     "answer": "Dann ist die prozentuale Veränderung nicht definiert, weil man nicht durch null teilen kann. Geben Sie stattdessen die absolute Veränderung an."
    },
    {
     "question": "Wie berechne ich einen Rabatt?",
     "answer": "Geben Sie bei „Veränderung“ den Ausgangs- und den reduzierten Preis ein, um die Abnahme zu sehen, oder ziehen Sie mit „A % von B“ den Rabatt vom Ausgangspreis ab."
    }
   ],
   "disclaimer": "Dieses Werkzeug dient dem allgemeinen Rechnen. Für amtliche Werte wie Steuern oder Finanzen gilt die Angabe der zuständigen Stelle."
  }
 },
 "fraction-converter": {
  "title": "Bruchrechner — Bruch, Dezimalzahl und Prozent",
  "description": "Brüche in Dezimalzahlen und Prozent umrechnen und Dezimalzahlen in gekürzte Brüche. Mit Formeln, Anleitung und FAQ.",
  "c": {
   "introTitle": "Bruch, Dezimalzahl und Prozent können dasselbe Verhältnis zeigen",
   "intro": "3/4, 0,75 und 75 % stehen für denselben Wert. Dieser Rechner zeigt zu einem Bruch den gekürzten Bruch, die Dezimalzahl und den Prozentwert und wandelt eine Dezimalzahl anhand ihrer Nachkommastellen in einen gekürzten Bruch um.",
   "formulaTitle": "Formeln",
   "formulas": [
    {
     "title": "Bruch in Dezimalzahl",
     "body": "Dezimalzahl = Zähler ÷ Nenner"
    },
    {
     "title": "Dezimalzahl in Prozent",
     "body": "Prozent = Dezimalzahl × 100"
    },
    {
     "title": "Bruch kürzen",
     "body": "Zähler und Nenner durch ihren größten gemeinsamen Teiler teilen"
    }
   ],
   "howToTitle": "So geht's",
   "steps": [
    "Zähler und Nenner eingeben, Dezimalzahl und Prozent erscheinen sofort.",
    "Der Nenner darf nicht 0 sein.",
    "Eine Dezimalzahl eingeben, um den gekürzten Bruch zu erhalten."
   ],
   "faqTitle": "Häufige Fragen",
   "faqs": [
    {
     "question": "Was sind 3/4 als Dezimalzahl und in Prozent?",
     "answer": "3 ÷ 4 = 0,75, also 75 %."
    },
    {
     "question": "Welcher Bruch ist 0,625?",
     "answer": "0,625 ist 625/1000, gekürzt 5/8."
    },
    {
     "question": "Warum wird 6/8 zu 3/4?",
     "answer": "Der größte gemeinsame Teiler von 6 und 8 ist 2. Teilt man beide durch 2, erhält man 3/4."
    }
   ],
   "disclaimer": "Dieses Werkzeug dient dem allgemeinen Rechnen. Für amtliche Werte gilt die Angabe der zuständigen Stelle."
  }
 },
 "scientific-notation-converter": {
  "title": "Wissenschaftliche Schreibweise — Zahl und a × 10^n",
  "description": "Normale Zahlen in wissenschaftliche Schreibweise umwandeln und Koeffizient mit Exponent zurück in eine Zahl. Mit Formeln, Anleitung und FAQ.",
  "c": {
   "introTitle": "Die wissenschaftliche Schreibweise macht sehr große und sehr kleine Zahlen lesbar",
   "intro": "Die wissenschaftliche Schreibweise schreibt eine Zahl als a × 10^n. Der Koeffizient a wird meist so gewählt, dass sein Betrag mindestens 1 und kleiner als 10 ist; n gibt an, um wie viele Stellen das Komma verschoben wurde. Das Werkzeug rechnet in beide Richtungen.",
   "formulaTitle": "Formeln",
   "formulas": [
    {
     "title": "Zahl in wissenschaftliche Schreibweise",
     "body": "n = a × 10^e, mit 1 ≤ |a| < 10"
    },
    {
     "title": "Exponent",
     "body": "e = floor(log10(|n|))"
    },
    {
     "title": "Wissenschaftliche Schreibweise in Zahl",
     "body": "Zahl = a × 10^e"
    }
   ],
   "howToTitle": "So geht's",
   "steps": [
    "Eine normale Zahl eingeben, um ihre Form a × 10^n zu sehen.",
    "Koeffizient a und Exponent n eingeben, um sie zurück in eine Zahl umzuwandeln.",
    "Praktisch für große Werte, kleine Messwerte und den Physik- oder Chemieunterricht."
   ],
   "faqTitle": "Häufige Fragen",
   "faqs": [
    {
     "question": "Wie schreibt man 12345 wissenschaftlich?",
     "answer": "12345 = 1,2345 × 10^4."
    },
    {
     "question": "Wie wird 0,00056 umgerechnet?",
     "answer": "0,00056 = 5,6 × 10^-4."
    },
    {
     "question": "Muss a zwischen 1 und 10 liegen?",
     "answer": "In der normierten Schreibweise wird eine Zahl ungleich null so geschrieben, dass 1 ≤ |a| < 10 gilt."
    }
   ],
   "disclaimer": "Dieses Werkzeug dient dem allgemeinen Rechnen. Für amtliche Werte gilt die Angabe der zuständigen Stelle."
  }
 },
 "angle-converter": {
  "title": "Winkel umrechnen — Grad, Bogenmaß und Gon",
  "description": "Grad (deg), Bogenmaß (rad) und Gon (grad) an einem Ort umrechnen. Mit Formeln, Anleitung und FAQ.",
  "c": {
   "introTitle": "Winkeleinheiten messen eine Drehung mit unterschiedlichen Skalen",
   "intro": "Grad teilen eine volle Drehung in 360 Teile, das Bogenmaß setzt Bogenlänge und Radius ins Verhältnis, Gon teilen eine volle Drehung in 400 Teile. Geben Sie einen Wert ein, und der Rechner zeigt alle drei Einheiten für Mathematik, Technik, Karten oder Vermessung.",
   "formulaTitle": "Formeln",
   "formulas": [
    {
     "title": "Bogenmaß in Grad",
     "body": "Grad = Bogenmaß × 180 ÷ π"
    },
    {
     "title": "Gon in Grad",
     "body": "Grad = Gon × 0,9"
    },
    {
     "title": "Grad in andere Einheiten",
     "body": "Bogenmaß = Grad × π ÷ 180, Gon = Grad ÷ 0,9"
    }
   ],
   "howToTitle": "So geht's",
   "steps": [
    "Den Winkelwert eingeben.",
    "Die Eingabeeinheit wählen: deg, rad oder grad.",
    "Grad, Bogenmaß und Gon sofort ablesen."
   ],
   "faqTitle": "Häufige Fragen",
   "faqs": [
    {
     "question": "Wie viel Bogenmaß sind 180 Grad?",
     "answer": "180 Grad sind π, also etwa 3,14159 rad."
    },
    {
     "question": "Wie viel Grad sind 100 Gon?",
     "answer": "400 Gon entsprechen 360 Grad, also sind 100 Gon 90 Grad."
    },
    {
     "question": "Wann nutzt man das Bogenmaß?",
     "answer": "In Trigonometrie, Analysis und Physik ist das Bogenmaß Standard, weil es die Drehung direkt mit der Bogenlänge verbindet."
    }
   ],
   "disclaimer": "Dieses Werkzeug dient dem allgemeinen Rechnen. Für amtliche Werte gilt die Angabe der zuständigen Stelle."
  }
 },
 "universal-converter": {
  "title": "Universal-Umrechner — Text, Zahlensystem, Binär und Datum",
  "description": "Text in Binär und Hex, Zahlen zwischen Zahlensystemen, Binär in Dezimal und Text sowie Datum in römische Zahlen umrechnen — ein Umrechner für Entwickler.",
  "c": {
   "introTitle": "Vier häufige Umrechnungen in einem Werkzeug",
   "intro": "Der Universal-Umrechner bündelt kleine, häufige Umrechnungen. Sehen Sie die Bytes eines Texts, wechseln Sie zwischen Zahlensystemen, entschlüsseln Sie Binärzahlen und schreiben Sie ein Datum in römischen Zahlen — alles über Reiter, praktisch zum Debuggen und Lernen.",
   "howToTitle": "So geht's",
   "steps": [
    "Oben den passenden Umrechner wählen.",
    "Einen Wert eingeben, das Ergebnis erscheint sofort.",
    "Zahlensystem- und Binär-Umrechner zeigen „Ungültige Eingabe“, wenn das Format nicht passt."
   ],
   "faqTitle": "Häufige Fragen",
   "faqs": [
    {
     "question": "Welche Kodierung nutzt der Text-Umrechner?",
     "answer": "Den Unicode-Codepunkt jedes Zeichens. ASCII-Zeichen passen in 8 Bit, andere Zeichen werden mit ihrem Codepunkt gezeigt."
    },
    {
     "question": "Kann ich Binär wieder in Text umwandeln?",
     "answer": "Ja. Der Binär-Umrechner fasst die Bits zu Bytes zu je 8 zusammen und stellt den ASCII-Text wieder her. Leerzeichen werden ignoriert."
    },
    {
     "question": "Gibt es römische Zahlen für null oder negative Zahlen?",
     "answer": "Nein, das römische Zahlensystem kennt weder null noch negative Zahlen. Das Werkzeug wandelt nur positive ganze Zahlen (Jahr, Monat, Tag) um."
    }
   ],
   "disclaimer": "Dieses Werkzeug dient allgemeinen Umrechnungen und dem Lernen. Prüfen Sie Ergebnisse für wichtige Datenverarbeitung selbst nach.",
   "formulaTitle": "Was enthalten ist",
   "formulas": [
    {
     "title": "Text → Binär & Hex",
     "body": "Wandelt jedes Zeichen in seinen ASCII-Code und zeigt ihn als 8-Bit-Binärzahl und hexadezimal."
    },
    {
     "title": "Zahlensystem",
     "body": "Rechnet zwischen Binär, Oktal, Dezimal und Hex mit wählbarer Ein- und Ausgabebasis."
    },
    {
     "title": "Binär-Umrechner",
     "body": "Wandelt Binär zugleich in Dezimal, Hexadezimal und ASCII-Text."
    },
    {
     "title": "Datum → Römische Zahlen",
     "body": "Schreibt Jahr, Monat und Tag jeweils in römischen Zahlen."
    }
   ]
  }
 },
 "length-converter": {
  "title": "Längen umrechnen — m, cm, Zoll, Fuß, Meilen",
  "description": "Meter (m), Zentimeter (cm), Millimeter, Kilometer, Zoll, Fuß, Yard und Meilen sofort umrechnen.",
  "c": {
   "introTitle": "Was macht der Längenumrechner?",
   "intro": "Er rechnet zwischen metrischen (mm, cm, m, km) und angloamerikanischen Einheiten (Zoll, Fuß, Yard, Meile). Geben Sie einen Wert in einer Einheit ein, die übrigen werden sofort aktualisiert.",
   "formulaTitle": "Auf einen Blick",
   "formulas": [
    {
     "title": "Genaue Faktoren",
     "body": "Nutzt exakte Faktoren wie 1 Zoll = 2,54 cm und 1 Meile = 1609,344 m."
    },
    {
     "title": "Alles auf einmal",
     "body": "Eine Eingabe zeigt alle Einheiten gleichzeitig."
    },
    {
     "title": "Sofort",
     "body": "Die Ergebnisse ändern sich beim Tippen."
    }
   ],
   "howToTitle": "So geht's",
   "steps": [
    "Den Wert eingeben.",
    "Die Ausgangseinheit wählen.",
    "Die Ergebnisse in allen Einheiten ablesen."
   ],
   "faqTitle": "FAQ",
   "faqs": [
    {
     "question": "Wie viel cm sind ein Zoll?",
     "answer": "1 Zoll = 2,54 cm."
    },
    {
     "question": "Wie viel km sind eine Meile?",
     "answer": "1 Meile ≈ 1,609 km."
    },
    {
     "question": "Wie viel cm sind ein Fuß?",
     "answer": "1 Fuß = 30,48 cm = 12 Zoll."
    }
   ],
   "disclaimer": "Der Umrechner nutzt die internationalen Einheitendefinitionen und dient der allgemeinen Orientierung."
  }
 },
 "weight-converter": {
  "title": "Gewicht umrechnen — kg, Pfund, Unzen (kg lb oz)",
  "description": "Kilogramm (kg), Pfund (lb), Unzen (oz), Gramm und Stone sofort umrechnen. Einen Wert eingeben und alle Einheiten sehen.",
  "c": {
   "introTitle": "Was macht der Gewichtsumrechner?",
   "intro": "Er rechnet zwischen Kilogramm (kg), Gramm (g), Pfund (lb), Unzen (oz) und Stone (st). Gemeint ist das englische Pfund (lb), nicht das deutsche Pfund zu 500 g.",
   "formulaTitle": "Auf einen Blick",
   "formulas": [
    {
     "title": "Genaue Faktoren",
     "body": "Nutzt Faktoren wie 1 kg = 2,20462 lb und 1 oz = 28,3495 g."
    },
    {
     "title": "Alles auf einmal",
     "body": "Eine Eingabe zeigt alle Einheiten gleichzeitig."
    },
    {
     "title": "Sofort",
     "body": "Die Ergebnisse ändern sich beim Tippen."
    }
   ],
   "howToTitle": "So geht's",
   "steps": [
    "Den Wert eingeben.",
    "Die Ausgangseinheit wählen.",
    "Die Ergebnisse in allen Einheiten ablesen."
   ],
   "faqTitle": "FAQ",
   "faqs": [
    {
     "question": "Wie viel Pfund (lb) sind 1 kg?",
     "answer": "1 kg sind etwa 2,20462 lb."
    },
    {
     "question": "Wie viel Gramm hat ein Pfund (lb)?",
     "answer": "1 lb = 453,592 g."
    },
    {
     "question": "Was ist ein Stone?",
     "answer": "Eine britische Einheit: 1 Stone = 14 Pfund ≈ 6,35 kg."
    }
   ],
   "disclaimer": "Der Umrechner nutzt die internationalen Einheitendefinitionen und dient der allgemeinen Orientierung."
  }
 },
 "volume-converter": {
  "title": "Volumen umrechnen — Liter, ml, Cups, fl oz, Gallonen",
  "description": "Liter (l), Milliliter (ml), Cups, Esslöffel, Flüssigunzen (fl oz) und Gallonen sofort umrechnen. Praktisch für amerikanische Rezepte.",
  "c": {
   "introTitle": "Was macht der Volumenumrechner?",
   "intro": "Er rechnet zwischen Liter (l), Milliliter (ml), Cups, Tee- und Esslöffeln, Flüssigunzen (fl oz), Pints, Quarts und Gallonen. Besonders praktisch für Rezepte aus den USA.",
   "formulaTitle": "Auf einen Blick",
   "formulas": [
    {
     "title": "US-Maße",
     "body": "Nutzt US-Maße wie 1 Cup = 236,6 ml und 1 EL (tbsp) = 14,8 ml."
    },
    {
     "title": "Für Rezepte",
     "body": "Cups und Unzen aus ausländischen Rezepten schnell in ml umrechnen."
    },
    {
     "title": "Sofort",
     "body": "Die Ergebnisse ändern sich beim Tippen."
    }
   ],
   "howToTitle": "So geht's",
   "steps": [
    "Den Wert eingeben.",
    "Die Ausgangseinheit wählen.",
    "Die Ergebnisse in allen Einheiten ablesen."
   ],
   "faqTitle": "FAQ",
   "faqs": [
    {
     "question": "Wie viel ml hat ein Cup?",
     "answer": "1 US-Cup sind etwa 236,6 ml."
    },
    {
     "question": "Wie viele Flüssigunzen hat ein Liter?",
     "answer": "1 l sind etwa 33,814 US fl oz."
    },
    {
     "question": "Esslöffel oder Teelöffel?",
     "answer": "1 EL (tbsp) = 3 TL (tsp) ≈ 14,8 ml; 1 TL ≈ 4,93 ml."
    }
   ],
   "disclaimer": "Cups, Löffel und Unzen sind US-Maße. Britische und andere Definitionen können abweichen."
  }
 },
 "temperature-converter": {
  "title": "Temperatur umrechnen — Celsius, Fahrenheit, Kelvin (°C °F K)",
  "description": "Celsius (°C), Fahrenheit (°F) und Kelvin (K) sofort umrechnen. Einen Wert eingeben und alle Einheiten sehen.",
  "c": {
   "introTitle": "Was macht der Temperaturumrechner?",
   "intro": "Er rechnet zwischen Celsius (°C), Fahrenheit (°F) und Kelvin (K). Geben Sie einen Wert in einer Einheit ein, die anderen werden sofort aktualisiert.",
   "formulaTitle": "Auf einen Blick",
   "formulas": [
    {
     "title": "Genaue Formeln",
     "body": "Rechnet exakt mit °F = °C × 9/5 + 32 und K = °C + 273,15."
    },
    {
     "title": "Alles auf einmal",
     "body": "Eine Eingabe zeigt alle drei Einheiten gleichzeitig."
    },
    {
     "title": "Sofort",
     "body": "Die Ergebnisse ändern sich beim Tippen."
    }
   ],
   "howToTitle": "So geht's",
   "steps": [
    "Den Wert eingeben.",
    "Die Ausgangseinheit wählen (°C/°F/K).",
    "Die Ergebnisse in allen Einheiten ablesen."
   ],
   "faqTitle": "FAQ",
   "faqs": [
    {
     "question": "Wie rechne ich Celsius in Fahrenheit um?",
     "answer": "°F = °C × 9/5 + 32. Zum Beispiel sind 100 °C = 212 °F."
    },
    {
     "question": "Was ist der absolute Nullpunkt?",
     "answer": "0 K = −273,15 °C = −459,67 °F."
    },
    {
     "question": "Wie hoch ist die normale Körpertemperatur?",
     "answer": "Etwa 36,5 °C = 97,7 °F = 309,65 K."
    }
   ],
   "disclaimer": "Der Umrechner nutzt die Standarddefinitionen und dient der allgemeinen Orientierung."
  }
 },
 "speed-converter": {
  "title": "Geschwindigkeit umrechnen — km/h, mph, m/s, Knoten",
  "description": "km/h, mph, m/s, Knoten und ft/s sofort umrechnen. Einen Wert eingeben und alle Einheiten sehen.",
  "c": {
   "introTitle": "Was macht der Geschwindigkeitsumrechner?",
   "intro": "Er rechnet zwischen km/h, mph, m/s, Knoten und ft/s. Geben Sie einen Wert in einer Einheit ein, die übrigen werden sofort aktualisiert.",
   "formulaTitle": "Auf einen Blick",
   "formulas": [
    {
     "title": "Genaue Faktoren",
     "body": "Nutzt Faktoren wie 1 mph = 1,60934 km/h und 1 Knoten = 1,852 km/h."
    },
    {
     "title": "Alles auf einmal",
     "body": "Eine Eingabe zeigt alle Einheiten gleichzeitig."
    },
    {
     "title": "Sofort",
     "body": "Die Ergebnisse ändern sich beim Tippen."
    }
   ],
   "howToTitle": "So geht's",
   "steps": [
    "Den Wert eingeben.",
    "Die Ausgangseinheit wählen.",
    "Die Ergebnisse in allen Einheiten ablesen."
   ],
   "faqTitle": "FAQ",
   "faqs": [
    {
     "question": "Wie viel mph sind 100 km/h?",
     "answer": "100 km/h sind etwa 62,137 mph."
    },
    {
     "question": "Was ist ein Knoten?",
     "answer": "Eine Geschwindigkeitseinheit der See- und Luftfahrt: 1 Knoten = 1,852 km/h."
    },
    {
     "question": "Wie rechne ich m/s in km/h um?",
     "answer": "m/s mal 3,6. Zum Beispiel sind 10 m/s = 36 km/h."
    }
   ],
   "disclaimer": "Der Umrechner nutzt die internationalen Einheitendefinitionen und dient der allgemeinen Orientierung."
  }
 },
 "pressure-converter": {
  "title": "Druck umrechnen — bar, psi, atm, kPa, mmHg",
  "description": "Pascal (Pa), kPa, bar, Atmosphären (atm), psi und mmHg sofort umrechnen. Praktisch für den Reifendruck (psi ↔ bar).",
  "c": {
   "introTitle": "Was macht der Druckumrechner?",
   "intro": "Er rechnet zwischen Pascal (Pa), kPa, bar, Atmosphären (atm), psi und mmHg. Praktisch für den Reifendruck sowie Wetter- und Technikeinheiten.",
   "formulaTitle": "Auf einen Blick",
   "formulas": [
    {
     "title": "Reifendruck",
     "body": "psi ↔ bar umrechnen, um den richtigen Reifendruck einzustellen."
    },
    {
     "title": "Genaue Faktoren",
     "body": "Rechnet exakt mit 1 atm = 101325 Pa und 1 psi = 6894,76 Pa."
    },
    {
     "title": "Sofort",
     "body": "Die Ergebnisse ändern sich beim Tippen."
    }
   ],
   "howToTitle": "So geht's",
   "steps": [
    "Den Wert eingeben.",
    "Die Ausgangseinheit wählen (z. B. psi oder bar).",
    "Die Ergebnisse in allen Einheiten ablesen."
   ],
   "faqTitle": "FAQ",
   "faqs": [
    {
     "question": "Wie viel bar sind 32 psi?",
     "answer": "32 psi sind etwa 2,21 bar."
    },
    {
     "question": "Was ist 1 Atmosphäre?",
     "answer": "1 atm = 101325 Pa = 1,01325 bar = 14,696 psi = 760 mmHg."
    },
    {
     "question": "bar oder psi?",
     "answer": "1 bar ≈ 14,504 psi."
    }
   ],
   "disclaimer": "Der Umrechner nutzt die internationalen Einheitendefinitionen und dient der allgemeinen Orientierung."
  }
 },
 "energy-converter": {
  "title": "Energie umrechnen — J, kcal, kWh, cal",
  "description": "Joule (J), kJ, Kalorien (cal, kcal) und Wattstunden (Wh, kWh) sofort umrechnen. Praktisch für Nährwerte und Strom.",
  "c": {
   "introTitle": "Was macht der Energieumrechner?",
   "intro": "Er rechnet zwischen Joule (J), kJ, Kalorien (cal, kcal) und Wattstunden (Wh, kWh). Praktisch für Nährwertangaben (kcal ↔ kJ) und den Stromverbrauch (kWh).",
   "formulaTitle": "Auf einen Blick",
   "formulas": [
    {
     "title": "Nährwerte",
     "body": "Rechnet kcal ↔ kJ wie auf Lebensmittelverpackungen (1 kcal = 4,184 kJ)."
    },
    {
     "title": "Strom",
     "body": "Wh und kWh für den Energieverbrauch umrechnen."
    },
    {
     "title": "Sofort",
     "body": "Die Ergebnisse ändern sich beim Tippen."
    }
   ],
   "howToTitle": "So geht's",
   "steps": [
    "Den Wert eingeben.",
    "Die Ausgangseinheit wählen (z. B. kcal).",
    "Die Ergebnisse in allen Einheiten ablesen."
   ],
   "faqTitle": "FAQ",
   "faqs": [
    {
     "question": "Wie viel kJ sind 1 kcal?",
     "answer": "1 kcal = 4,184 kJ; auf Nährwerttabellen stehen oft beide Werte."
    },
    {
     "question": "Wie viel kJ sind 1 kWh?",
     "answer": "1 kWh = 3600 kJ = 3.600.000 J."
    },
    {
     "question": "Kalorie im Alltag oder cal?",
     "answer": "Mit „Kalorie“ bei Lebensmitteln ist meist 1 kcal (= 1000 cal) gemeint."
    }
   ],
   "disclaimer": "„Kalorien“ bei Lebensmitteln sind meist kcal (= 1000 cal). Zur allgemeinen Orientierung."
  }
 },
 "area-converter": {
  "title": "Fläche umrechnen — m², ft², Acre, Hektar, Pyeong",
  "description": "Quadratmeter (m²), Quadratfuß, Acre, Hektar und das koreanische Pyeong sofort umrechnen. Praktisch für Wohnflächen.",
  "c": {
   "introTitle": "Was macht der Flächenumrechner?",
   "intro": "Er rechnet zwischen Quadratmeter (m²), Pyeong, Quadratzentimeter, Quadratkilometer, Quadratfuß, Acre und Hektar. Pyeong ist die in Korea übliche Einheit für Wohnflächen.",
   "formulaTitle": "Auf einen Blick",
   "formulas": [
    {
     "title": "Pyeong",
     "body": "Rechnet m² ↔ Pyeong genau mit 1 Pyeong = 400/121 m² (≈ 3,3058 m²)."
    },
    {
     "title": "Alles auf einmal",
     "body": "Eine Eingabe zeigt alle Einheiten gleichzeitig."
    },
    {
     "title": "Sofort",
     "body": "Die Ergebnisse ändern sich beim Tippen."
    }
   ],
   "howToTitle": "So geht's",
   "steps": [
    "Den Wert eingeben.",
    "Die Ausgangseinheit wählen (z. B. m² oder Acre).",
    "Die Ergebnisse in allen Einheiten ablesen."
   ],
   "faqTitle": "FAQ",
   "faqs": [
    {
     "question": "Wie viel m² hat ein Hektar?",
     "answer": "1 Hektar = 10.000 m²."
    },
    {
     "question": "Wie groß ist ein Acre?",
     "answer": "1 Acre = 4046,86 m², also etwa 0,405 Hektar."
    },
    {
     "question": "Wie viel m² sind ein Pyeong?",
     "answer": "1 Pyeong ≈ 3,3058 m²; umgekehrt 1 m² ≈ 0,3025 Pyeong."
    }
   ],
   "disclaimer": "Pyeong nutzt 1 Pyeong = 400/121 m² (≈ 3,3058 m²). Zur allgemeinen Orientierung."
  }
 },
 "data-storage-converter": {
  "title": "Speichergrößen umrechnen — KB, MB, GB, TB",
  "description": "Byte (B), Kilobyte (KB), Megabyte (MB), Gigabyte (GB) und Terabyte (TB) mit der Basis 1024 sofort umrechnen.",
  "c": {
   "introTitle": "Was macht der Speicherumrechner?",
   "intro": "Er rechnet digitale Speichergrößen von Byte (B) bis Petabyte (PB) und nutzt die binäre Basis 1 KB = 1024 B.",
   "formulaTitle": "Auf einen Blick",
   "formulas": [
    {
     "title": "Basis 1024",
     "body": "Nutzt die Konvention der Dateisysteme 1 KB = 1024 B (binär)."
    },
    {
     "title": "B bis PB",
     "body": "Von Byte bis Petabyte auf einen Blick."
    },
    {
     "title": "Sofort",
     "body": "Die Ergebnisse ändern sich beim Tippen."
    }
   ],
   "howToTitle": "So geht's",
   "steps": [
    "Den Wert eingeben.",
    "Die Ausgangseinheit wählen (z. B. GB).",
    "Die Ergebnisse in allen Einheiten ablesen."
   ],
   "faqTitle": "FAQ",
   "faqs": [
    {
     "question": "Wie viel MB sind 1 GB?",
     "answer": "Binär: 1 GB = 1024 MB."
    },
    {
     "question": "Warum zeigt eine 1-TB-Festplatte nur etwa 931 GB?",
     "answer": "Hersteller rechnen 1 TB = 1000⁴ B (dezimal), das Betriebssystem zählt 1024⁴ B (binär)."
    },
    {
     "question": "KB oder KiB?",
     "answer": "Genau genommen ist KiB = 1024 B (binär) und KB = 1000 B (dezimal); im Alltag meint KB oft 1024 B."
    }
   ],
   "disclaimer": "Nutzt 1 KB = 1024 B (binär). Hersteller nutzen teils 1 KB = 1000 B (dezimal), daher kann die angegebene Kapazität abweichen."
  }
 },
 "time-converter": {
  "title": "Zeit umrechnen — Sekunden, Minuten, Stunden, Tage, Wochen",
  "description": "Millisekunden, Sekunden, Minuten, Stunden, Tage und Wochen sofort umrechnen. Zum Beispiel: wie viele Minuten sind 2 Stunden?",
  "c": {
   "introTitle": "Was macht der Zeitumrechner?",
   "intro": "Er rechnet zwischen Millisekunden, Sekunden, Minuten, Stunden, Tagen und Wochen. Geben Sie einen Wert in einer Einheit ein, die übrigen werden sofort aktualisiert.",
   "formulaTitle": "Auf einen Blick",
   "formulas": [
    {
     "title": "Alles auf einmal",
     "body": "Eine Eingabe zeigt Sekunden bis Wochen gleichzeitig."
    },
    {
     "title": "Genau",
     "body": "Rechnet exakt mit 1 Stunde = 3600 s und 1 Tag = 86400 s."
    },
    {
     "title": "Sofort",
     "body": "Die Ergebnisse ändern sich beim Tippen."
    }
   ],
   "howToTitle": "So geht's",
   "steps": [
    "Den Wert eingeben.",
    "Die Ausgangseinheit wählen.",
    "Die Ergebnisse in allen Einheiten ablesen."
   ],
   "faqTitle": "FAQ",
   "faqs": [
    {
     "question": "Wie viele Minuten sind 2 Stunden?",
     "answer": "2 Stunden = 120 Minuten = 7200 Sekunden."
    },
    {
     "question": "Wie viele Stunden sind 90 Minuten?",
     "answer": "90 Minuten = 1,5 Stunden."
    },
    {
     "question": "Wie viele Stunden hat eine Woche?",
     "answer": "1 Woche = 168 Stunden = 10.080 Minuten."
    }
   ],
   "disclaimer": "Monate und Jahre fehlen, weil ihre Länge schwankt. Zur allgemeinen Orientierung."
  }
 }
};

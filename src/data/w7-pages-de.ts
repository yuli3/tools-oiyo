// German edition of five W7 tools (2026-12-25). Same facts as the English copy in w7-pages.ts.
import type { W7Page, W7Slug } from "./w7-pages";
export const w7DeSlugs = ["date-calculator","dday-counter","hours-calculator","ratio-calculator","calculator"] as const satisfies readonly W7Slug[];
export type W7DeSlug = (typeof w7DeSlugs)[number];
export const w7PagesDe: Record<W7DeSlug, W7Page> = {
 "date-calculator": {
  "title": "Datumsrechner — Tage zwischen zwei Daten, Tage addieren",
  "description": "Die Anzahl der Tage zwischen zwei Daten berechnen oder Tage, Wochen, Monate und Jahre zu einem Datum addieren oder abziehen, mit Wochentag.",
  "c": {
   "introTitle": "Was macht der Datumsrechner?",
   "intro": "Er zählt die Tage zwischen zwei Daten oder zeigt, welches Datum eine bestimmte Zahl von Tagen, Wochen, Monaten oder Jahren nach (oder vor) einem Ausgangsdatum liegt. Praktisch für Fristen, „90 Tage ab heute“ und Countdowns.",
   "formulaTitle": "Auf einen Blick",
   "formulas": [
    {
     "title": "Zwei Modi",
     "body": "Tage dazwischen und Datum addieren/subtrahieren in einem Werkzeug."
    },
    {
     "title": "Mit Wochentag",
     "body": "Zeigt den Wochentag des Ergebnisdatums."
    },
    {
     "title": "Monate und Jahre",
     "body": "Addiert oder subtrahiert auch Monate und Jahre, nicht nur Tage und Wochen."
    }
   ],
   "howToTitle": "So geht's",
   "steps": [
    "Modus „Tage dazwischen“ oder „Addieren / Subtrahieren“ wählen.",
    "Für den Abstand Start- und Enddatum eingeben, sonst Ausgangsdatum, Anzahl und Einheit.",
    "Die Tage insgesamt oder das Ergebnisdatum mit Wochentag ablesen."
   ],
   "faqTitle": "FAQ",
   "faqs": [
    {
     "question": "Was, wenn das Enddatum vor dem Startdatum liegt?",
     "answer": "Der Abstand wird als Betrag in Tagen gezeigt, die Reihenfolge ändert das Ergebnis nicht."
    },
    {
     "question": "Was passiert am Monatsende, wenn ich Monate addiere?",
     "answer": "Es gelten die Kalenderregeln des Browsers. Ein Monat ab dem 31. Januar landet am Ende des Februars."
    },
    {
     "question": "Kann ich „90 Tage ab heute“ ausrechnen?",
     "answer": "Ja. Im Modus „Addieren / Subtrahieren“ 90 Tage zum heutigen Datum addieren, dann erscheinen Datum und Wochentag."
    }
   ],
   "disclaimer": "Gerechnet wird im gregorianischen Kalender. Schaltjahre und Monatsenden folgen den üblichen Kalenderregeln. Gesetzliche Fristen können eigene Regeln haben."
  }
 },
 "dday-counter": {
  "title": "Countdown-Zähler — wichtige Termine im Blick",
  "description": "Geburtstage, Prüfungen, Jahrestage und mehr als Termine speichern und die verbleibenden Tage sehen. Termine in den nächsten 7 Tagen zählen sekundengenau herunter.",
  "c": {
   "introTitle": "Ein Countdown zeigt, wie lange es noch dauert oder wie lange es her ist",
   "intro": "Speichern Sie Prüfungen, Geburtstage, Reisen, Jahrestage und andere Termine. Der Zähler ordnet sie ab heute als „noch n Tage“ (D-n), „heute“ (D-Day) oder „seit n Tagen“ (D+n). Termine in den nächsten 7 Tagen zeigen zusätzlich einen Sekunden-Countdown.",
   "formulaTitle": "Rechenregeln",
   "formulas": [
    {
     "title": "D-n",
     "body": "Liegt das Ziel in der Zukunft, wird Zieldatum − heute als D-n gezeigt."
    },
    {
     "title": "D-Day",
     "body": "Ist das Zieldatum heute, steht dort „Heute!“."
    },
    {
     "title": "D+n",
     "body": "Ist das Ziel vorbei, wird heute − Zieldatum als D+n gezeigt."
    }
   ],
   "howToTitle": "So geht's",
   "steps": [
    "Namen und Zieldatum des Termins eingeben.",
    "Bis zu 10 Termine speichern; die nächsten stehen oben.",
    "Erledigte oder nicht mehr nötige Termine löschen."
   ],
   "faqTitle": "Häufige Fragen",
   "faqs": [
    {
     "question": "Wo werden die Termine gespeichert?",
     "answer": "Im localStorage Ihres Browsers. Sie bleiben im selben Browser erhalten."
    },
    {
     "question": "Werden Termine zwischen Geräten abgeglichen?",
     "answer": "Nein. Es gibt kein Konto; die Speicherung bleibt auf dem jeweiligen Browser und Gerät."
    },
    {
     "question": "Warum zählen nur Termine in den nächsten 7 Tagen sekundengenau?",
     "answer": "Der Live-Countdown ist auf nahe Termine beschränkt, damit die Seite übersichtlich und leicht bleibt."
    }
   ],
   "disclaimer": "Das Werkzeug dient der persönlichen Terminübersicht. Amtliche Fristen bitte bei der zuständigen Stelle oder dem Veranstalter prüfen."
  }
 },
 "hours-calculator": {
  "title": "Arbeitszeitrechner — Stunden, Pause und Dezimalstunden",
  "description": "Beginn, Ende und Pause eingeben und die Arbeitszeit in Stunden und Dezimalstunden erhalten. Mit Stundenlohn den Verdienst schätzen. Auch für Nachtschichten.",
  "c": {
   "introTitle": "Was macht der Arbeitszeitrechner?",
   "intro": "Geben Sie Arbeitsbeginn, Arbeitsende und Pause ein. Der Rechner zeigt die Arbeitszeit in Stunden und Minuten und als Dezimalstunden (z. B. 8,5 Stunden), wie sie in der Lohnabrechnung genutzt werden. Mit einem Stundenlohn schätzt er den Verdienst.",
   "formulaTitle": "Auf einen Blick",
   "formulas": [
    {
     "title": "Dezimalstunden",
     "body": "Wandelt 8 Std. 30 Min. in 8,5 für die Abrechnung um."
    },
    {
     "title": "Nachtschicht",
     "body": "Endet die Schicht am nächsten Tag, wird über Mitternacht richtig gerechnet."
    },
    {
     "title": "Verdienst",
     "body": "Mit Stundenlohn erscheint der geschätzte Verdienst."
    }
   ],
   "howToTitle": "So geht's",
   "steps": [
    "Beginn und Ende eingeben.",
    "Die Pause in Minuten eingeben.",
    "Optional den Stundenlohn eingeben, um den Verdienst zu sehen."
   ],
   "faqTitle": "FAQ",
   "faqs": [
    {
     "question": "Was sind Dezimalstunden?",
     "answer": "Minuten geteilt durch 60. 30 Minuten = 0,5, also werden 8 Std. 30 Min. zu 8,5."
    },
    {
     "question": "Geht das auch für Nachtschichten?",
     "answer": "Ja. Liegt das Ende vor dem Beginn, wird es als nächster Tag behandelt und 24 Stunden addiert."
    },
    {
     "question": "Wie wird die Pause berücksichtigt?",
     "answer": "Die eingegebenen Pausenminuten werden von der Gesamtzeit abgezogen."
    }
   ],
   "disclaimer": "Nur eine Schätzung; der tatsächliche Lohn hängt von Steuern, Zuschlägen und Überstundenregeln ab. Maßgeblich sind Arbeitsvertrag und Gesetz."
  }
 },
 "ratio-calculator": {
  "title": "Verhältnisrechner — a:b kürzen und Dreisatz a:b = c:x",
  "description": "Ein Verhältnis zweier Zahlen auf die kleinste Form a:b kürzen und x im Verhältnis a:b = c:x sofort berechnen.",
  "c": {
   "introTitle": "Ein Verhältnis vergleicht die Größe zweier Werte",
   "intro": "Verhältnisse begegnen uns bei Bildschirmformaten, Rezepten, Kartenmaßstäben, Grundpreisen und vielen Alltagsvergleichen. Der Rechner kürzt a:b auf die kleinsten ganzen Zahlen und löst das fehlende x in a:b = c:x.",
   "formulaTitle": "Formeln",
   "formulas": [
    {
     "title": "a:b kürzen",
     "body": "a und b durch ihren größten gemeinsamen Teiler teilen."
    },
    {
     "title": "Verhältnisgleichung",
     "body": "Wenn a:b = c:x, dann x = (b × c) ÷ a"
    },
    {
     "title": "Beispiele",
     "body": "1920:1080 → 16:9, 2:3 = 10:x → x = 15"
    }
   ],
   "howToTitle": "So geht's",
   "steps": [
    "Zum Kürzen a und b eingeben.",
    "Für die Verhältnisgleichung a, b und c eingeben; x erscheint sofort.",
    "Werte mit Einheiten vorher in dieselbe Einheit umrechnen."
   ],
   "faqTitle": "Häufige Fragen",
   "faqs": [
    {
     "question": "Warum wird 1920:1080 zu 16:9?",
     "answer": "Der größte gemeinsame Teiler von 1920 und 1080 ist 120. Teilt man beide durch 120, erhält man 16 und 9."
    },
    {
     "question": "Kann ich Dezimalzahlen eingeben?",
     "answer": "Ja, aber gekürzt wird mit gerundeten ganzen Zahlen. Für genaue Dezimalverhältnisse die Einheiten vorher so skalieren, dass ganze Zahlen entstehen."
    },
    {
     "question": "Was, wenn a bei a:b = c:x gleich 0 ist?",
     "answer": "Die Formel teilt durch a, daher ist x bei a = 0 nicht definiert."
    }
   ],
   "disclaimer": "Dieses Werkzeug dient dem allgemeinen Rechnen. Für amtliche Werte wie Steuern oder Finanzen gilt die Angabe der zuständigen Stelle."
  }
 },
 "calculator": {
  "title": "Taschenrechner online — Grundrechenarten und Prozent",
  "description": "Ein einfacher Online-Taschenrechner für Addition, Subtraktion, Multiplikation, Division, Prozent und Dezimalzahlen, mit Löschen und Rückschritt.",
  "c": {
   "introTitle": "Für schnelle Rechnungen zwischendurch",
   "intro": "Der Taschenrechner rechnet die vier Grundrechenarten mit Dezimalzahlen und Prozent. Mit C löschen Sie alles, mit DEL das letzte Zeichen. Ergebnisse mit Nachkommastellen werden auf höchstens 8 Stellen gerundet.",
   "formulaTitle": "Auf einen Blick",
   "formulas": [
    {
     "title": "Rechenzeichen",
     "body": "+ − × ÷ %"
    },
    {
     "title": "Reihenfolge",
     "body": "Punkt vor Strich: × und ÷ werden vor + und − gerechnet."
    },
    {
     "title": "Genauigkeit",
     "body": "Ganze Zahlen exakt, Dezimalzahlen auf bis zu 8 Nachkommastellen."
    }
   ],
   "howToTitle": "So geht's",
   "steps": [
    "Zahlen und Rechenzeichen antippen.",
    "Mit = das Ergebnis berechnen.",
    "Mit C neu beginnen oder mit DEL das letzte Zeichen löschen."
   ],
   "faqTitle": "Häufige Fragen",
   "faqs": [
    {
     "question": "Gilt Punkt vor Strich?",
     "answer": "Ja. 2 + 3 × 4 ergibt 14, nicht 20."
    },
    {
     "question": "Warum steht dort „Fehler“?",
     "answer": "Bei ungültigen Ausdrücken wie einer Division durch null oder doppelten Rechenzeichen zeigt der Rechner „Fehler“."
    },
    {
     "question": "Werden meine Rechnungen gespeichert?",
     "answer": "Nein. Alles läuft im Browser; nach dem Schließen ist die Anzeige leer."
    }
   ],
   "disclaimer": "Für allgemeine Rechnungen. Amtliche Beträge wie Steuern bitte bei der zuständigen Stelle prüfen."
  }
 }
};

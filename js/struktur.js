/* Seitenverzeichnis: Aus dieser Liste entstehen alle Kacheln und die Pfadanzeige.
 *
 * Neue Seite hinzufügen:
 *   1. Ordner mit einer index.html anlegen (am einfachsten eine vorhandene kopieren).
 *   2. In der neuen index.html den Titel, data-pfad und die Anzahl der "../" anpassen.
 *   3. Hier einen Eintrag ergänzen. "ordner" ist genau der Ordnername.
 *
 * fusszeile: true  = Link in der Fußzeile statt Kachel (nur auf oberster Ebene)
 * verweis: ["klasse-8", "lineare-funktionen"] = Kachel, die auf ein anderes Kapitel zeigt (z. B. zur Wiederholung)
 */
const STRUKTUR = {
  titel: "Startseite",
  kinder: [
    {
      ordner: "klasse-6",
      titel: "Klasse 6",
      text: "Brüche und Dezimalzahlen",
      kinder: [
        {
          ordner: "brueche",
          titel: "Brüche",
          text: "Anteile erkennen und darstellen",
          kinder: [
            {
              ordner: "anteile-als-brueche",
              titel: "Anteile als Brüche darstellen",
              text: "Erklärung, Beispiele und Übungen"
            },
            {
              ordner: "erweitern-und-kuerzen",
              titel: "Brüche erweitern und kürzen",
              text: "Erklärung, Beispiele und Übungen"
            },
            {
              ordner: "brueche-vergleichen",
              titel: "Brüche vergleichen",
              text: "Erklärung, Beispiele und Übungen"
            },
            {
              ordner: "prozente",
              titel: "Anteile in Prozent",
              text: "Erklärung, Beispiele und Übungen"
            },
            {
              ordner: "gemischte-zahlen",
              titel: "Unechte Brüche und gemischte Zahlen",
              text: "Erklärung, Beispiele und Übungen"
            },
            {
              ordner: "zahlenstrahl",
              titel: "Brüche auf dem Zahlenstrahl",
              text: "Erklärung, Beispiele und Übungen"
            },
            {
              ordner: "bruch-vierer",
              titel: "Spiel: Bruch-Vierer",
              text: "Alles zu Brüchen, zu zweit oder allein: Wer schafft vier in einer Reihe?"
            }
          ]
        },
        {
          ordner: "dezimalzahlen",
          titel: "Brüche in Dezimalschreibweise",
          text: "Dezimalzahlen verstehen und umwandeln",
          kinder: [
            {
              ordner: "dezimalschreibweise",
              titel: "Dezimalschreibweise",
              text: "Erklärung, Beispiele und Übungen"
            },
            {
              ordner: "vergleichen-und-runden",
              titel: "Dezimalzahlen vergleichen und runden",
              text: "Erklärung, Beispiele und Übungen"
            },
            {
              ordner: "abbrechend-und-periodisch",
              titel: "Abbrechende und periodische Dezimalzahlen",
              text: "Erklärung, Beispiele und Übungen"
            },
            {
              ordner: "groessen-duell",
              titel: "Spiel: Größen-Duell",
              text: "Einstieg zu zweit: Wer zieht das Seil auf seine Seite?"
            },
            {
              ordner: "groessen",
              titel: "Dezimalschreibweise bei Größen",
              text: "Erklärung, Beispiele und Übungen"
            },
            {
              ordner: "komma-frosch",
              titel: "Spiel: Komma-Frosch",
              text: "Einheiten umrechnen, zu zweit oder allein: Wohin hüpft das Komma?"
            }
          ]
        },
        {
          ordner: "spiele",
          titel: "Spiele",
          text: "Alle Spiele auf einen Blick, allein oder zu zweit",
          kinder: [
            {
              verweis: ["klasse-6", "brueche", "bruch-vierer"],
              titel: "Bruch-Vierer",
              text: "Alles zu Brüchen: Wer schafft vier in einer Reihe?"
            },
            {
              verweis: ["klasse-6", "dezimalzahlen", "groessen-duell"],
              titel: "Größen-Duell",
              text: "Euro, Meter und Kilogramm: Wer antwortet am schnellsten?"
            },
            {
              verweis: ["klasse-6", "dezimalzahlen", "komma-frosch"],
              titel: "Komma-Frosch",
              text: "Einheiten umrechnen: Wohin hüpft das Komma?"
            }
          ]
        }
      ]
    },
    {
      ordner: "klasse-8",
      titel: "Klasse 8",
      text: "Lineare Funktionen",
      kinder: [
        {
          ordner: "lineare-funktionen",
          titel: "Lineare Funktionen",
          text: "Graphen zeichnen und Terme ablesen",
          kinder: [
            {
              ordner: "steigung-und-achsenabschnitt",
              titel: "Lineare Funktionen",
              text: "Erklärung, Beispiele und Übungen"
            },
            {
              ordner: "funktionsgleichung-bestimmen",
              titel: "Funktionsgleichung bestimmen",
              text: "Aus Punkten, Steigung und Achsenabschnitt"
            },
            {
              ordner: "nullstellen-und-schnittpunkte",
              titel: "Nullstellen und Schnittpunkte",
              text: "Zeichnerisch und rechnerisch"
            }
          ]
        }
      ]
    },
    {
      ordner: "klasse-9",
      titel: "Klasse 9",
      text: "Quadratische Funktionen",
      kinder: [
        {
          ordner: "quadratische-funktionen",
          titel: "Quadratische Funktionen",
          text: "Parabeln verstehen und zeichnen",
          kinder: [
            {
              ordner: "ax-quadrat",
              titel: "Funktionen der Form f(x) = ax²",
              text: "Erklärung, Beispiele und Übungen"
            },
            {
              ordner: "scheitelpunktform",
              titel: "Scheitelpunktform",
              text: "Verschobene Parabeln"
            },
            {
              ordner: "normalform",
              titel: "Normalform und quadratische Ergänzung",
              text: "Zwischen den Formen umwandeln"
            },
            {
              ordner: "funktionsgleichung-aufstellen",
              titel: "Funktionsgleichungen aufstellen",
              text: "Aus Punkten, Scheitelpunkt und Beschreibungen"
            }
          ]
        }
      ]
    },
    {
      ordner: "klasse-11",
      titel: "Klasse 11",
      text: "Funktionen, ganzrationale Funktionen und Ableitungen",
      kinder: [
        {
          ordner: "funktionen",
          titel: "Funktionen",
          text: "Potenzfunktionen und Transformationen",
          kinder: [
            {
              verweis: ["klasse-8", "lineare-funktionen"],
              titel: "Wiederholung: Lineare Funktionen",
              text: "Aus Klasse 8"
            },
            {
              verweis: ["klasse-9", "quadratische-funktionen"],
              titel: "Wiederholung: Quadratische Funktionen",
              text: "Aus Klasse 9"
            },
            {
              ordner: "potenzfunktionen",
              titel: "Potenzfunktionen mit natürlichen Exponenten",
              text: "Erklärung, Beispiele und Übungen"
            },
            {
              ordner: "negative-exponenten",
              titel: "Potenzfunktionen mit negativen Exponenten",
              text: "Erklärung, Beispiele und Übungen"
            },
            {
              ordner: "transformationen",
              titel: "Transformationen",
              text: "Verschieben, Strecken, Spiegeln"
            }
          ]
        },
        {
          ordner: "ganzrationale-funktionen",
          titel: "Ganzrationale Funktionen",
          text: "Extrempunkte, Randverhalten, Symmetrie, Nullstellen",
          kinder: [
            {
              ordner: "extrempunkte",
              titel: "Extrempunkte",
              text: "Lokal und global"
            },
            {
              ordner: "randverhalten",
              titel: "Randverhalten",
              text: "Verhalten für x → ±∞"
            },
            {
              ordner: "symmetrie",
              titel: "Standardsymmetrie",
              text: "Achsensymmetrie und Punktsymmetrie"
            },
            {
              ordner: "nullstellen",
              titel: "Nullstellen",
              text: "Mit der Linearfaktorzerlegung"
            },
            {
              ordner: "transformationen",
              titel: "Transformationen",
              text: "g(x) = f(x − d) + e und mehr"
            }
          ]
        },
        {
          ordner: "ableitungen",
          titel: "Ableitungen",
          text: "Änderungsraten und Steigungen",
          kinder: [
            {
              ordner: "durchschnittliche-aenderungsrate",
              titel: "Durchschnittliche Änderungsrate",
              text: "Differenzenquotient und Sekantensteigung"
            },
            {
              ordner: "momentane-aenderungsrate",
              titel: "Momentane Änderungsrate",
              text: "Tangentensteigung und f′(x₀)"
            },
            {
              ordner: "h-methode",
              titel: "Die h-Methode",
              text: "Den Grenzwert des Differenzenquotienten berechnen"
            }
          ]
        }
      ]
    },
    { ordner: "impressum", titel: "Impressum", fusszeile: true },
    { ordner: "datenschutz", titel: "Datenschutz", fusszeile: true }
  ]
};

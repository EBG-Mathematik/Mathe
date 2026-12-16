/* Übungen zu "Dezimalzahlen vergleichen und runden" */
"use strict";

const ZWEI_STUFEN = 3;        // nach 3 richtigen Lösungen Stufe 2
const DREI_STUFEN = [3, 6];   // nach 3 Stufe 2, nach 6 Stufe 3

/* Dezimalzahlen werden wie in script.js als { z, k } gespeichert: Wert z / 10^k. */
const absatz = (...inhalt) => el("p", {}, ...inhalt);
const gleichung = (...inhalt) => el("div", { class: "gleichung" }, ...inhalt);
const gross = (t) => el("strong", { class: "dezimal-gross" }, t);
const txt = (d) => dezimalText(d.z, d.k);
const zahl = (d) => el("span", { class: "zahl" }, txt(d));
const aufK = (d, k) => d.z * 10 ** (k - d.k);               // auf k Nachkommastellen erweitern
const differenz = (a, b) => { const k = Math.max(a.k, b.k); return aufK(a, k) - aufK(b, k); };
const gleich = (a, b) => differenz(a, b) === 0;
const zeichenZwischen = (a, b) => { const d = differenz(a, b); return d < 0 ? "<" : d > 0 ? ">" : "="; };
const ganze = (d) => Math.floor(d.z / 10 ** d.k);
// Ziffer an einer Stelle: 0 = Einer, 1 = Zehntel, 2 = Hundertstel, 3 = Tausendstel
const ziffer = (d, stelle) => (stelle > d.k ? 0 : Math.floor(d.z / 10 ** (d.k - stelle)) % 10);

// Nullen am Ende weglassen: 2,40 → 2,4 und 3,0 → 3
function ohneNullen(d) {
  let { z, k } = d;
  while (k > 0 && z % 10 === 0) { z /= 10; k--; }
  return { z, k };
}

// Eingabe lesen: "2,35" → { z: 235, k: 2 }, sonst null
function lesen(text) {
  const e = dezimalLesen(text);
  return e && { z: e.z, k: String(e.n).length - 1 };
}

/* Zufällige Dezimalzahl mit Ganzen von gMin bis gMax und k Nachkommastellen.
   Die letzte Ziffer ist nie 0. */
function zufallsDezimal(gMin, gMax, k) {
  if (k === 0) return { z: zufall(gMin, gMax), k: 0 };
  let rest;
  do { rest = zufall(1, 10 ** k - 1); } while (rest % 10 === 0);
  return { z: zufall(gMin, gMax) * 10 ** k + rest, k };
}

/* ---------- Übung 1: Zeichen einsetzen ----------
   Stufe 1: gleich viele Nachkommastellen. Stufe 2: verschieden viele.
   Stufe 3: typische Fallen wie 0,7 und 0,65, 3,05 und 3,5, 0,5 und 0,50 oder 3,98 und 4,1. */
function paarGleichLang() {
  const g = zufall(0, 12), k = wahl([1, 2, 2]);
  let a, b;
  do { a = zufallsDezimal(g, g, k); b = zufallsDezimal(g, g, k); } while (gleich(a, b));
  return [a, b];
}

function paarVerschiedenLang() {
  const g = zufall(0, 12);
  const [k1, k2] = mischen(wahl([[1, 2], [1, 3], [2, 3]]));
  return [zufallsDezimal(g, g, k1), zufallsDezimal(g, g, k2)];
}

function paarFalle() {
  const g = zufall(0, 9);
  const art = wahl([1, 1, 2, 2, 3, 4]);
  if (art === 1) {                 // 0,7 und 0,65: mehr Ziffern, aber kleiner
    const x = zufall(2, 9), y = zufall(1, x - 1), w = zufall(1, 9);
    return mischen([{ z: g * 10 + x, k: 1 }, { z: g * 100 + y * 10 + w, k: 2 }]);
  }
  if (art === 2) {                 // 3,05 und 3,5
    const x = zufall(1, 9);
    return mischen([{ z: g * 10 + x, k: 1 }, { z: g * 100 + x, k: 2 }]);
  }
  if (art === 3) {                 // 0,5 und 0,50: gleich groß
    const x = zufall(1, 9), k = wahl([2, 3]);
    return mischen([{ z: g * 10 + x, k: 1 }, { z: (g * 10 + x) * 10 ** (k - 1), k }]);
  }
  let hinten;                      // 3,98 und 4,1: die Ganzen entscheiden
  do { hinten = zufall(51, 99); } while (hinten % 10 === 0);
  return mischen([{ z: g * 100 + hinten, k: 2 }, { z: (g + 1) * 10 + zufall(1, 4), k: 1 }]);
}

// Tipp und Begründung passend zum Paar
function erklaerung(a, b) {
  if (ganze(a) !== ganze(b)) {
    return { tipp: "Vergleiche zuerst die Ganzen vor dem Komma.",
      begruendung: [`Vor dem Komma stehen ${ganze(a)} und ${ganze(b)}. Das entscheidet schon.`] };
  }
  const k = Math.max(a.k, b.k);
  const lang = (d) => dezimalText(aufK(d, k), k);
  return {
    tipp: a.k !== b.k
      ? "Hänge Nullen an, bis beide Zahlen gleich viele Stellen nach dem Komma haben. Vergleiche dann Stelle für Stelle."
      : "Vergleiche Stelle für Stelle von links: zuerst die Zehntel, dann die Hundertstel.",
    begruendung: [a.k !== b.k ? `Mit gleich vielen Nachkommastellen: ${lang(a)} und ${lang(b)}.` : `Vergleiche Stelle für Stelle: ${txt(a)} und ${txt(b)}.`]
  };
}

uebung("zeichen", (stufe) => {
  const [a, b] = [paarGleichLang, paarVerschiedenLang, paarFalle][stufe - 1]();
  const { tipp, begruendung } = erklaerung(a, b);
  return vergleichsAufgabe({
    schluessel: [txt(a), txt(b)].sort().join(),
    frage: "Drehe die Walze auf das richtige Zeichen.",
    links: () => zahl(a), rechts: () => zahl(b),
    loesung: zeichenZwischen(a, b), tipp, begruendung
  });
}, DREI_STUFEN);

/* ---------- Übung 2: Ordnen ----------
   Stufe 1: drei Zahlen mit gleich vielen Nachkommastellen. Stufe 2: verschieden viele.
   Stufe 3: vier Zahlen, die nah beieinander liegen. */
function zahlenZumOrdnen(stufe) {
  const g = zufall(0, 9);
  for (;;) {
    let liste;
    if (stufe === 1) {
      const k = wahl([1, 2]);
      liste = [0, 1, 2].map(() => zufallsDezimal(g, g, k));
    } else if (stufe === 2) {
      liste = mischen([1, 2, 3]).map((k) => zufallsDezimal(g, g, k));
    } else {
      // Die Zehntel sind bei je zwei Zahlen gleich, z. B. 1,3; 1,305; 1,25; 1,2
      const t = zufall(0, 8);
      liste = [0, 1, 2, 3].map((i) => {
        const erste = t + (i % 2), k = wahl([1, 2, 3]);
        if (k === 1) return { z: g * 10 + Math.max(erste, 1), k: 1 };
        const rest = zufallsDezimal(0, 0, k - 1).z;
        return { z: (g * 10 + erste) * 10 ** (k - 1) + rest, k };
      });
    }
    if (new Set(liste.map((d) => aufK(d, 3))).size === liste.length) return liste;
  }
}

uebung("ordnen", (stufe) => {
  let zahlen = zahlenZumOrdnen(stufe);
  const sortiert = [...zahlen].sort((a, b) => differenz(a, b));
  // Die Aufgabe darf nicht schon gelöst sein.
  while (zahlen.every((d, i) => d === sortiert[i])) zahlen = mischen(zahlen);
  const karten = ziehKarten(zahlen.map(txt));
  const nummern = sortiert.map((d) => zahlen.indexOf(d));
  return {
    schluessel: zahlen.map(txt).sort().join(),
    inhalt: [
      absatz("Ziehe die Karten in die richtige Reihenfolge. Die ", el("strong", {}, "kleinste"), " Zahl kommt nach links. Du kannst auch zwei Karten nacheinander antippen, um sie zu tauschen."),
      karten.element
    ],
    pruefe() {
      const folge = karten.folge();
      if (folge.every((k, i) => k === nummern[i])) return { art: "richtig", text: "Richtig!" };
      if (folge.every((k, i) => k === nummern[nummern.length - 1 - i])) {
        return { art: "falsch", text: "Das ist genau umgekehrt. Die kleinste Zahl liegt links." };
      }
      return { art: "falsch", text: stufe === 1
        ? "Vergleiche Stelle für Stelle von links: zuerst die Zehntel, dann die Hundertstel."
        : "Hänge Nullen an, bis alle Zahlen gleich viele Nachkommastellen haben. Vergleiche dann." };
    },
    loese() {
      karten.setzen(nummern);
      return sortiert.flatMap((d, i) => [i ? " < " : "", txt(d)]);
    }
  };
}, DREI_STUFEN);

/* ---------- Übung 3: Eine Zahl dazwischen ----------
   Stufe 1: Zehntel mit Lücke, z. B. 2,3 und 2,6. Stufe 2: benachbarte Zehntel, z. B. 0,4 und 0,5.
   Stufe 3: benachbarte Hundertstel, z. B. 1,27 und 1,28. */
uebung("dazwischen", (stufe) => {
  const g = zufall(0, 9);
  let a, b, beispiel;
  if (stufe === 1) {
    const x = zufall(1, 5);
    a = { z: g * 10 + x, k: 1 };
    b = { z: a.z + zufall(2, 4), k: 1 };
    beispiel = { z: a.z + 1, k: 1 };
  } else if (stufe === 2) {
    a = { z: g * 10 + zufall(0, 9), k: 1 };
    b = { z: a.z + 1, k: 1 };
    beispiel = { z: a.z * 10 + 5, k: 2 };
  } else {
    a = zufallsDezimal(g, g, 2);
    b = { z: a.z + 1, k: 2 };
    beispiel = { z: a.z * 10 + 5, k: 3 };
  }
  a = ohneNullen(a);
  b = ohneNullen(b);
  const feld = dezimalFeld("Zahl dazwischen");
  return {
    schluessel: txt(a),
    inhalt: [
      absatz("Finde eine Zahl, die zwischen den beiden Zahlen liegt. Es gibt viele Möglichkeiten."),
      el("div", { class: "vergleichszeile" }, gross(txt(a)), "<", feld, "<", gross(txt(b)))
    ],
    pruefe() {
      const e = lesen(feld.value);
      if (!e) return { art: "offen", text: "Trage eine Dezimalzahl ein, zum Beispiel 0,25." };
      if (gleich(e, a) || gleich(e, b)) return { art: "falsch", text: "Deine Zahl ist genauso groß wie eine der beiden Zahlen. Sie soll dazwischen liegen." };
      if (differenz(e, a) > 0 && differenz(e, b) < 0) return { art: "richtig", text: ["Richtig! ", `${txt(a)} < ${txt(e)} < ${txt(b)}`] };
      const tipp = stufe === 1 ? "Welche Zehntel liegen zwischen den beiden Zahlen?"
        : `Hänge Nullen an: ${dezimalText(aufK(a, stufe), stufe)} und ${dezimalText(aufK(b, stufe), stufe)}. Was liegt dazwischen?`;
      return { art: "falsch", text: `Deine Zahl ist ${differenz(e, a) < 0 ? "kleiner" : "größer"} als ${txt(differenz(e, a) < 0 ? a : b)}. ${tipp}` };
    },
    loese() {
      feld.value = txt(beispiel);
      return ["Eine mögliche Lösung: ", `${txt(a)} < ${txt(beispiel)} < ${txt(b)}`];
    }
  };
}, DREI_STUFEN);

/* ---------- Runden ---------- */
const AUF = ["Ganze", "Zehntel", "Hundertstel"];
const STELLE = ["Einerstelle", "Zehntelstelle", "Hundertstelstelle"];
const NACHKOMMA = ["steht keine Stelle", "steht eine Stelle", "stehen zwei Stellen"];

function gerundet(d, s) {
  const f = 10 ** (d.k - s);
  let q = Math.floor(d.z / f);
  if ((d.z % f) * 2 >= f) q++;
  return { z: q, k: s };
}
// Falsch: in mehreren Schritten runden, z. B. 2,449 → 2,45 → 2,5
function schrittweise(d, s) {
  let x = d;
  while (x.k > s) x = gerundet(x, x.k - 1);
  return x;
}
const mitUebertrag = (d, s) => ziffer(d, s) === 9 && ziffer(d, s + 1) >= 5;
const mitFalle = (d, s) => d.k >= s + 2 && ziffer(d, s + 1) === 4 && ziffer(d, s + 2) >= 5;

// Prüft eine gerundete Eingabe. einheit wird nur im Text verwendet.
function rundenPruefen(feld, d, s, einheit = "") {
  const e = lesen(feld.value);
  if (!e) return { art: "offen", text: "Trage eine Zahl ein, zum Beispiel 3,5." };
  const r = gerundet(d, s), n = ziffer(d, s + 1);
  if (gleich(e, r)) {
    if (e.k === s) return { art: "richtig", text: "Richtig!" };
    if (e.k < s) return { art: "offen", zaehlt: true, text: `Der Wert stimmt. Beim Runden auf ${AUF[s]} ${NACHKOMMA[s]} nach dem Komma, auch wenn es eine Null ist: ${txt(r)}${einheit}.` };
    return { art: "offen", zaehlt: true, text: `Der Wert stimmt. Beim Runden auf ${AUF[s]} ${NACHKOMMA[s]} nach dem Komma, nicht mehr.` };
  }
  const falsch = (text) => ({ art: "falsch", text });
  if (d.k - s >= 2 && !gleich(schrittweise(d, s), r) && gleich(e, schrittweise(d, s))) {
    return falsch("Runde nicht in mehreren Schritten. Es kommt nur auf die Ziffer direkt rechts von der Rundungsstelle an.");
  }
  const ab = { z: Math.floor(d.z / 10 ** (d.k - s)), k: s };
  if (gleich(e, ab) || gleich(e, { z: ab.z + 1, k: s })) {
    return falsch(`Rechts von der ${STELLE[s]} steht die Ziffer ${n}. Bei ${n} wird ${n >= 5 ? "aufgerundet" : "abgerundet"}.`);
  }
  if (mitUebertrag(d, s)) return falsch(`Aus der 9 an der ${STELLE[s]} wird beim Aufrunden 10. Dann wird die Stelle links daneben um 1 größer.`);
  if (e.k !== s) return falsch(`Runde auf ${AUF[s]}. Dann ${NACHKOMMA[s]} nach dem Komma.`);
  return falsch(`Suche die ${STELLE[s]} und schau auf die Ziffer rechts daneben.`);
}

function rundenErklaerung(d, s, einheit = "") {
  const n = ziffer(d, s + 1);
  return [`${txt(d)}${einheit} ≈ ${txt(gerundet(d, s))}${einheit}. Rechts von der ${STELLE[s]} steht ${n}, also wird ${n >= 5 ? "aufgerundet" : "abgerundet"}.`];
}

/* Übung 4: Runden. Stufe 1: auf Ganze oder Zehntel, eine Stelle mehr, ohne Übertrag.
   Stufe 2: auf Zehntel oder Hundertstel, bis zu drei Nachkommastellen. Stufe 3: mit Übertrag (2,96 ≈ 3,0)
   oder mit der Falle des schrittweisen Rundens (2,449 ≈ 2,4). */
uebung("runden", (stufe) => {
  const art = stufe < 3 ? "einfach" : wahl(["uebertrag", "uebertrag", "falle"]);
  let d, s;
  for (;;) {
    s = stufe === 1 ? wahl([0, 1]) : stufe === 2 ? wahl([1, 2]) : art === "falle" ? wahl([0, 1]) : wahl([0, 1, 2]);
    // höchstens drei Nachkommastellen
    const k = Math.min(3, s + (stufe === 1 ? 1 : art === "falle" ? 2 : wahl([1, 2])));
    d = zufallsDezimal(0, 20, k);
    if (art === "einfach" && !mitUebertrag(d, s) && !mitFalle(d, s)) break;
    if (art === "uebertrag" && mitUebertrag(d, s)) break;
    if (art === "falle" && mitFalle(d, s)) break;
  }
  const feld = dezimalFeld("gerundete Zahl");
  return {
    schluessel: txt(d) + "/" + s,
    inhalt: [
      absatz("Runde auf ", el("strong", {}, AUF[s]), "."),
      gleichung(gross(txt(d)), "≈", feld)
    ],
    pruefe: () => rundenPruefen(feld, d, s),
    loese() {
      feld.value = txt(gerundet(d, s));
      return rundenErklaerung(d, s);
    }
  };
}, DREI_STUFEN);

/* Übung 5: Welche Zahlen ergeben gerundet die Zielzahl?
   Stufe 1: auf Zehntel, Stufe 2: auf Hundertstel. Die Grenzen (…5 und …4) kommen oft vor. */
uebung("welche", (stufe) => {
  const s = stufe;
  const ziel = zufallsDezimal(0, 9, s);
  const basis = ziel.z * 10, k = s + 1;
  const richtigeAnzahl = zufall(2, 3);
  const richtige = [-5, ...mischen([-4, -3, -2, -1, 1, 2, 3, 4])].slice(0, richtigeAnzahl);
  const falsche = [5, ...mischen([-9, -8, -7, -6, 6, 7, 8, 9])].slice(0, 6 - richtigeAnzahl);
  const zahlen = mischen([...richtige.map((o) => ({ o, richtig: true })), ...falsche.map((o) => ({ o, richtig: false }))])
    .map(({ o, richtig }) => ({ d: { z: basis + o, k }, richtig }));
  const karten = auswahlKarten(zahlen.map(({ d, richtig }) => ({ inhalt: [txt(d)], richtig })), "brueche");
  return {
    schluessel: txt(ziel),
    inhalt: [
      absatz("Tippe alle Zahlen an, die auf ", el("strong", {}, AUF[s]), " gerundet ", gross(txt(ziel)), " ergeben."),
      karten.element
    ],
    pruefe() {
      const v = karten.vergleichen();
      if (v.leer) return { art: "offen", text: "Tippe mindestens eine Zahl an." };
      if (v.zuviel) return { art: "falsch", text: `Mindestens eine gewählte Zahl ergibt gerundet nicht ${txt(ziel)}. Schau jeweils auf die Ziffer rechts von der ${STELLE[s]}.` };
      if (v.fehlt) return { art: "falsch", text: "Es fehlen noch Zahlen. Denke daran: Ab 5 wird aufgerundet." };
      return { art: "richtig", text: "Richtig!" };
    },
    loese() {
      karten.loese();
      const liste = zahlen.filter((x) => x.richtig).map((x) => x.d).sort(differenz).map(txt).join("; ");
      return [`Alle Zahlen von ${txt({ z: basis - 5, k })} bis unter ${txt({ z: basis + 5, k })} ergeben gerundet ${txt(ziel)}. Hier: ${liste}.`];
    }
  };
}, ZWEI_STUFEN);

/* ---------- Übung 6: Im Alltag ----------
   Stufe 1: Messwerte vergleichen. Stufe 2: Preise, Längen und Gewichte runden. */
const NAMEN = ["Mia", "Ben", "Lina", "Emre", "Sofia", "Jonas"];

const VERGLEICHE = [
  { satz: (p, a, b) => `Beim Weitsprung springt ${p[0]} ${txt(a)} m, ${p[1]} springt ${txt(b)} m. Wer ist weiter gesprungen?`,
    g: [2, 4], groesser: true },
  { satz: (p, a, b) => `Beim 50-m-Lauf braucht ${p[0]} ${txt(a)} s, ${p[1]} braucht ${txt(b)} s. Wer war schneller?`,
    g: [7, 9], groesser: false },
  { satz: (p, a, b) => `${p[0]} hat ein Paket mit ${txt(a)} kg, ${p[1]} eines mit ${txt(b)} kg. Wessen Paket ist schwerer?`,
    g: [1, 5], groesser: true }
];

const RUNDUNGEN = [
  { satz: (d) => `Ein Liter Benzin kostet ${txt(d)} €. Runde auf Cent.`, g: [1, 1], k: 3, s: 2, einheit: " €" },
  { satz: (d) => `Der Schulweg ist ${txt(d)} km lang. Runde auf ganze Kilometer.`, g: [1, 8], k: 2, s: 0, einheit: " km" },
  { satz: (d) => `Ein Paket wiegt ${txt(d)} kg. Runde auf Zehntel Kilogramm.`, g: [1, 9], k: 3, s: 1, einheit: " kg" },
  { satz: (d) => `Ein Sprung wird mit ${txt(d)} m gemessen. Runde auf Zentimeter, also auf Hundertstel Meter.`, g: [2, 4], k: 3, s: 2, einheit: " m" }
];

uebung("alltag", (stufe) => {
  if (stufe === 2) {
    const vorlage = wahl(RUNDUNGEN);
    const d = zufallsDezimal(vorlage.g[0], vorlage.g[1], vorlage.k);
    const feld = dezimalFeld("gerundete Zahl");
    return {
      schluessel: vorlage,
      inhalt: [absatz(vorlage.satz(d)), gleichung(gross(txt(d) + vorlage.einheit), "≈", el("span", { class: "zahl-eingabe", style: "margin:0" }, feld, vorlage.einheit.trim()))],
      pruefe: () => rundenPruefen(feld, d, vorlage.s, vorlage.einheit),
      loese() {
        feld.value = txt(gerundet(d, vorlage.s));
        return rundenErklaerung(d, vorlage.s, vorlage.einheit);
      }
    };
  }
  const vorlage = wahl(VERGLEICHE);
  const g = zufall(vorlage.g[0], vorlage.g[1]);
  let a, b;
  if (Math.random() < 0.15) {        // gleich weit, z. B. 3,5 und 3,50
    a = zufallsDezimal(g, g, 1);
    b = { z: a.z * 10, k: 2 };
  } else {
    do { a = zufallsDezimal(g, g, wahl([1, 2])); b = zufallsDezimal(g, g, wahl([1, 2])); } while (gleich(a, b) || a.k === b.k);
  }
  [a, b] = mischen([a, b]);
  const personen = mischen(NAMEN).slice(0, 2);
  const feld = wahlKnoepfe([
    { wert: "a", text: personen[0] }, { wert: "b", text: personen[1] }, { wert: "=", text: "beide gleich" }
  ]);
  const z = zeichenZwischen(a, b);
  const loesung = z === "=" ? "=" : (z === ">") === vorlage.groesser ? "a" : "b";
  return {
    schluessel: vorlage,
    inhalt: [absatz(vorlage.satz(personen, a, b)), el("div", { class: "zeilen" }, feld.element)],
    pruefe() {
      if (feld.wert() === null) return { art: "offen", text: "Wähle eine Antwort aus." };
      if (feld.wert() === loesung) return { art: "richtig", text: `Richtig! ${txt(a)} ${z} ${txt(b)}` };
      return { art: "falsch", text: vorlage.groesser
        ? "Hänge eine Null an, damit beide Zahlen gleich viele Nachkommastellen haben. Vergleiche dann."
        : "Hänge eine Null an und vergleiche. Achtung: Schneller ist, wer weniger Zeit braucht." };
    },
    loese() {
      feld.setzen(loesung);
      const k = Math.max(a.k, b.k);
      return [`${dezimalText(aufK(a, k), k)} ${z} ${dezimalText(aufK(b, k), k)}, also ${txt(a)} ${z} ${txt(b)}. `,
        loesung === "=" ? "Beide sind gleich." : `Die Antwort ist ${personen[loesung === "a" ? 0 : 1]}.`];
    }
  };
}, ZWEI_STUFEN);

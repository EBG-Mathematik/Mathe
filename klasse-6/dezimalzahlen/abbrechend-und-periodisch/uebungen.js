/* Übungen zu "Abbrechende und periodische Dezimalzahlen" */
"use strict";

const ZWEI_STUFEN = 3;        // nach 3 richtigen Lösungen Stufe 2
const DREI_STUFEN = [3, 6];   // nach 3 Stufe 2, nach 6 Stufe 3

const absatz = (...inhalt) => el("p", {}, ...inhalt);
const gleichung = (...inhalt) => el("div", { class: "gleichung" }, ...inhalt);
const gekuerzt = ({ z, n }) => ({ z: z / ggt(z, n), n: n / ggt(z, n) });
const bruchVon = (b) => bruch(b.z, b.n);

/* Eine Dezimalzahl mit Periode wird als { g, vor, per } gespeichert:
   g = Ganze, vor = Ziffern vor der Periode, per = Ziffern der Periode (Texte).
   0,41666… = { g: 0, vor: "41", per: "6" }. Abbrechend: per = "". */

// Schriftliche Division z : n. rest ist der Rest, der sich wiederholt.
function entwickeln(z, n) {
  const g = Math.floor(z / n), ziffern = [], gesehen = new Map();
  let r = z % n;
  while (r !== 0 && !gesehen.has(r)) {
    gesehen.set(r, ziffern.length);
    r *= 10;
    ziffern.push(Math.floor(r / n));
    r %= n;
  }
  if (r === 0) return { g, vor: ziffern.join(""), per: "", rest: 0 };
  const i = gesehen.get(r);
  return { g, vor: ziffern.slice(0, i).join(""), per: ziffern.slice(i).join(""), rest: r };
}

// Wert als Bruch (ganze Zahlen als BigInt, damit nichts ungenau wird)
function alsBruch({ g, vor, per }) {
  const a = BigInt(String(g) + vor);
  if (!per) return { z: a, n: 10n ** BigInt(vor.length) };
  const b = BigInt(String(g) + vor + per);
  return { z: b - a, n: (10n ** BigInt(per.length) - 1n) * 10n ** BigInt(vor.length) };
}
function differenz(x, y) {
  const a = alsBruch(x), b = alsBruch(y);
  const d = a.z * b.n - b.z * a.n;
  return d < 0n ? -1 : d > 0n ? 1 : 0;
}
const gleich = (x, y) => differenz(x, y) === 0;
const gleicheSchreibweise = (x, y) => x.g === y.g && x.vor === y.vor && x.per === y.per;
// Kürzeste Schreibweise derselben Zahl
function kuerzeste(x) {
  const b = alsBruch(x), t = ggtGross(b.z, b.n);
  return entwickeln(Number(b.z / t), Number(b.n / t));
}
const ggtGross = (a, b) => (b ? ggtGross(b, a % b) : a);

// Anzeige mit Strich über der Periode
function anzeige(x) {
  const vorlesen = `${x.g}${x.vor || x.per ? " Komma " + x.vor.split("").join(" ") : ""}${x.per ? " Periode " + x.per.split("").join(" ") : ""}`;
  const t = el("span", { class: "zahl", role: "img", "aria-label": vorlesen.replace(/\s+/g, " ") });
  t.append(String(x.g) + (x.vor || x.per ? "," + x.vor : ""));
  if (x.per) t.append(el("span", { class: "periode" }, x.per));
  return t;
}
const gross = (inhalt) => el("strong", { class: "dezimal-gross" }, inhalt);

// Ausgeschrieben mit stellen Nachkommastellen, z. B. 0,4166666…
function lang(x, stellen = 7) {
  let t = x.vor;
  if (x.per) while (t.length < stellen) t += x.per;
  else return String(x.g) + (t ? "," + t : "");
  return `${x.g},${t.slice(0, Math.max(stellen, x.vor.length + x.per.length))}…`;
}

const PRIM = [2, 3, 5, 7, 11, 13, 17, 19, 23];
function faktoren(n) {
  const liste = [];
  for (const p of PRIM) while (n % p === 0) { liste.push(p); n /= p; }
  if (n > 1) liste.push(n);
  return liste;
}
const nurZweiUndFuenf = (n) => faktoren(n).every((p) => p === 2 || p === 5);

// Zufälliger gekürzter Bruch mit einem Nenner aus der Liste, kleiner als 1
function zufallsBruch(nenner) {
  const n = wahl(nenner);
  let z;
  do { z = zufall(1, n - 1); } while (ggt(z, n) !== 1);
  return { z, n };
}

const ABBRECHEND = [2, 4, 5, 8, 10, 20, 25, 40, 50];
const PERIODISCH = [3, 6, 7, 9, 11, 12, 15, 18, 30];

/* ---------- Übung 1: Abbrechend oder periodisch? ----------
   Stufe 1: gekürzte Brüche. Stufe 2: Brüche, die man erst kürzen muss. */
uebung("erkennen", (stufe) => {
  const abbrechend = Math.random() < 0.5;
  let grund = zufallsBruch(abbrechend ? ABBRECHEND : PERIODISCH), b = grund;
  if (stufe === 2) {
    // Abbrechende Brüche mit 3 oder 7 erweitern (sieht periodisch aus), periodische mit 2 oder 5
    const k = wahl(abbrechend ? [3, 3, 7, 9] : [2, 4, 5]);
    if (grund.n * k > 120) grund = { z: 1, n: abbrechend ? wahl([2, 4, 5, 8]) : wahl([3, 6, 9]) };
    b = { z: grund.z * k, n: grund.n * k };
  }
  const feld = wahlKnoepfe([{ wert: "a", text: "abbrechend" }, { wert: "p", text: "periodisch" }]);
  const loesung = abbrechend ? "a" : "p";
  const g = gekuerzt(b);
  const begruendung = () => [
    ...(g.n !== b.n ? ["Gekürzt: ", bruchVon(b), " = ", bruchVon(g), ". "] : []),
    `Der Nenner ${g.n} = ${faktoren(g.n).join(" · ")} hat ${abbrechend ? "nur die Faktoren 2 und 5" : "einen anderen Faktor als 2 und 5"}. Also ist `,
    bruchVon(g), " = ", anzeige(entwickeln(g.z, g.n)), abbrechend ? " abbrechend." : " periodisch."
  ];
  return {
    schluessel: `${b.z}/${b.n}`,
    nurErsterVersuch: true,
    inhalt: [
      absatz("Ist die Dezimalzahl zu diesem Bruch abbrechend oder periodisch? Für die nächste Stufe zählt nur der erste Versuch."),
      el("div", { class: "vergleich-gross" }, bruchVon(b)),
      el("div", { class: "zeilen" }, feld.element)
    ],
    pruefe() {
      if (feld.wert() === null) return { art: "offen", text: "Wähle eine Antwort aus." };
      if (feld.wert() === loesung) return { art: "richtig", text: ["Richtig! ", ...begruendung()] };
      return { art: "falsch", text: stufe === 1
        ? "Zerlege den Nenner in Faktoren. Stecken nur 2 und 5 darin?"
        : "Kürze den Bruch zuerst vollständig. Schau dann auf die Faktoren des Nenners." };
    },
    loese() { feld.setzen(loesung); return begruendung(); }
  };
}, ZWEI_STUFEN);

/* ---------- Übung 2: Bruch → Dezimalzahl ----------
   Stufe 1: Periode direkt hinter dem Komma (Nenner 3, 9, 11), manchmal abbrechend.
   Stufe 2: Periode beginnt später (Nenner 6, 12, 15, 18, 30, 45).
   Stufe 3: Nenner 7 und unechte Brüche. */
function periodeEingabe() {
  const vorFeld = dezimalFeld("Zahl vor der Periode");
  const perFeld = el("input", { type: "text", inputmode: "numeric", maxlength: "6", autocomplete: "off",
    class: "dezimal-feld periode-feld", "aria-label": "Periode" });
  return {
    element: el("span", { class: "periode-eingabe" },
      el("label", {}, vorFeld, "vor der Periode"), el("label", {}, perFeld, "Periode")),
    // { g, vor, per } oder null
    lesen() {
      const m = /^(\d+)(?:,(\d*))?$/.exec(vorFeld.value.trim().replace(/\s/g, "").replace(".", ","));
      const per = perFeld.value.trim().replace(/\s/g, "");
      if (!m || !/^\d*$/.test(per)) return null;
      return { g: Number(m[1]), vor: m[2] || "", per };
    },
    setzen(x) { vorFeld.value = String(x.g) + (x.vor || x.per ? "," + x.vor : ""); perFeld.value = x.per; }
  };
}

function divisionsBruch(stufe) {
  if (stufe === 1) return Math.random() < 0.25 ? zufallsBruch([4, 5, 8]) : zufallsBruch([3, 9, 11]);
  if (stufe === 2) return zufallsBruch([6, 12, 15, 18, 30, 45]);
  if (Math.random() < 0.4) return zufallsBruch([7]);
  const b = zufallsBruch([3, 6, 9, 11, 12]);
  return { z: b.z + zufall(1, 3) * b.n, n: b.n };
}

uebung("dividieren", (stufe) => {
  const b = divisionsBruch(stufe);
  const x = entwickeln(b.z, b.n);
  const eingabe = periodeEingabe();
  return {
    schluessel: `${b.z}/${b.n}`,
    inhalt: [
      absatz("Dividiere schriftlich und schreibe als Dezimalzahl. Ist die Zahl abbrechend, lässt du das Feld „Periode“ leer."),
      gleichung(bruchVon(b), "=", eingabe.element)
    ],
    pruefe() {
      const e = eingabe.lesen();
      if (!e) return { art: "offen", text: "Trage vor der Periode eine Zahl wie 0,1 ein und in das Feld „Periode“ nur Ziffern." };
      if (gleich(e, x)) {
        if (gleicheSchreibweise(e, x)) return { art: "richtig", text: ["Richtig! ", bruchVon(b), " = ", anzeige(x)] };
        return { art: "offen", zaehlt: true, text: "Der Wert stimmt. Schreibe die Periode aber so kurz wie möglich und lass sie so früh wie möglich beginnen." };
      }
      if (e.g !== x.g) return { art: "falsch", text: `Vor dem Komma stehen die Ganzen. Wie oft passt ${b.n} in ${b.z}?` };
      if (!e.per && x.per) return { art: "falsch", text: "Die Division geht nicht auf. Schau, welcher Rest wiederkommt. Ab da wiederholen sich die Ziffern." };
      if (e.per && !x.per) return { art: "falsch", text: "Rechne weiter: Hier wird der Rest irgendwann 0. Dann gibt es keine Periode." };
      const ziffern = e.vor + e.per;
      if (ziffern && lang(x, 12).split(",")[1].startsWith(ziffern)) {
        return { art: "falsch", text: "Die Ziffern stimmen, aber die Periode steht an der falschen Stelle. Nur die Ziffern, die sich immer wiederholen, gehören in die Periode." };
      }
      return { art: "falsch", text: "Rechne die schriftliche Division noch einmal. Schreibe bei jedem Schritt den Rest auf." };
    },
    loese() {
      eingabe.setzen(x);
      return [bruchVon(b), ` = ${b.z} : ${b.n} = ${lang(x)} = `, anzeige(x),
        x.per ? `. Der Rest ${x.rest} wiederholt sich.` : ". Die Division geht auf."];
    }
  };
}, DREI_STUFEN);

/* ---------- Übung 3: Die richtige Schreibweise ----------
   Stufe 1: Die Zahl ist ausgeschrieben gegeben. Stufe 2: Nur der Bruch ist gegeben. */
const schluesselVon = (x) => `${x.g},${x.vor}|${x.per}`;

uebung("schreibweise", (stufe) => {
  const b = zufallsBruch([3, 6, 9, 11, 12, 15, 18, 22]);
  const x = entwickeln(b.z, b.n);
  const anders = (d) => String((Number(d) + zufall(1, 8)) % 10);
  const richtige = [x, wahl([
    { g: x.g, vor: x.vor + x.per[0], per: x.per.slice(1) + x.per[0] },   // 0,3 = 0,33 mit Periode 3
    { g: x.g, vor: x.vor, per: x.per + x.per }                            // 0,45 = 0,4545 mit Periode 45
  ])];
  const falsche = mischen([
    { g: x.g, vor: x.vor + x.per, per: "" },                              // abgebrochen
    x.vor ? { g: x.g, vor: "", per: x.vor + x.per } : { g: x.g, vor: x.per, per: anders(x.per[0]) },
    { g: x.g, vor: x.vor, per: x.per + anders(x.per[x.per.length - 1]) },
    { g: x.g, vor: x.vor.slice(0, -1), per: x.vor.slice(-1) + x.per }
  ]);
  const gesehen = new Set();
  const karten = [...richtige, ...falsche]
    .filter((y) => (y.vor || y.per) && !gesehen.has(schluesselVon(y)) && gesehen.add(schluesselVon(y)))
    .slice(0, 5)
    .map((y) => ({ y, richtig: gleich(y, x) }));
  const auswahl = auswahlKarten(mischen(karten).map(({ y, richtig }) => ({ inhalt: [anzeige(y)], richtig })), "brueche");
  return {
    schluessel: `${b.z}/${b.n}`,
    inhalt: [
      absatz("Tippe alle Schreibweisen an, die genau gleich groß sind wie", stufe === 1 ? " diese Zahl:" : " der Bruch. Dividiere zuerst."),
      gleichung(stufe === 1 ? gross(lang(x, 8)) : bruchVon(b)),
      auswahl.element
    ],
    pruefe() {
      const v = auswahl.vergleichen();
      if (v.leer) return { art: "offen", text: "Tippe mindestens eine Schreibweise an." };
      if (v.zuviel) return { art: "falsch", text: "Mindestens eine gewählte Schreibweise ist nicht gleich groß. Schreibe jede Zahl ein paar Stellen weit aus und vergleiche." };
      if (v.fehlt) return { art: "falsch", text: "Es fehlen noch Schreibweisen. Auch eine Periode, die länger oder später geschrieben ist, kann denselben Wert haben." };
      return { art: "richtig", text: "Richtig!" };
    },
    loese() {
      auswahl.loese();
      return [bruchVon(b), ` = ${lang(x, 8)} Richtig sind: `,
        ...karten.filter((k) => k.richtig).flatMap((k, i) => [i ? " und " : "", anzeige(k.y)]), "."];
    }
  };
}, ZWEI_STUFEN);

/* ---------- Übung 4: Vergleichen ----------
   Stufe 1: periodische mit abbrechender Zahl, z. B. 0,3 Periode und 0,33.
   Stufe 2: zwei periodische Zahlen, z. B. 0,1 Periode 6 und 0, Periode 16. */
function paarMitAbbrechend() {
  const x = entwickeln(...Object.values(zufallsBruch([3, 6, 9, 11, 12])));
  const stellen = wahl([2, 3]);
  const ziffern = lang(x, stellen).replace("…", "");
  const t = { g: x.g, vor: ziffern.split(",")[1], per: "" };
  if (Math.random() < 0.5) {   // eine Stelle höher, z. B. 0,34
    const z = BigInt(String(t.g) + t.vor) + 1n;
    const s = String(z).padStart(t.vor.length + 1, "0");
    return mischen([x, { g: Number(s.slice(0, -t.vor.length)), vor: s.slice(-t.vor.length), per: "" }]);
  }
  return mischen([x, t]);
}

function paarPeriodisch() {
  const a = String(zufall(1, 9));
  let b;
  do { b = String(zufall(0, 9)); } while (b === a);
  const formen = [
    { g: 0, vor: a, per: b }, { g: 0, vor: "", per: a + b }, { g: 0, vor: "", per: a },
    { g: 0, vor: a + b, per: a }, { g: 0, vor: "", per: b + a }
  ];
  if (Math.random() < 0.2) return mischen([{ g: 0, vor: "", per: a }, { g: 0, vor: a, per: a }]);   // gleich groß
  for (;;) {
    const [x, y] = mischen(formen).slice(0, 2);
    if (!gleich(x, y) && x.vor + x.per !== "" && y.vor + y.per !== "") return [x, y];
  }
}

uebung("vergleichen", (stufe) => {
  const [x, y] = stufe === 1 ? paarMitAbbrechend() : paarPeriodisch();
  const d = differenz(x, y);
  return vergleichsAufgabe({
    schluessel: [x, y].map(schluesselVon).sort().join(),
    frage: "Drehe die Walze auf das richtige Zeichen.",
    links: () => anzeige(x), rechts: () => anzeige(y),
    loesung: d < 0 ? "<" : d > 0 ? ">" : "=",
    tipp: "Schreibe beide Zahlen ein paar Stellen weit aus. Vergleiche dann Stelle für Stelle.",
    begruendung: [`Ausgeschrieben: ${lang(x)} und ${lang(y)}.`]
  });
}, ZWEI_STUFEN);

/* ---------- Übung 5: Periodische Zahl → Bruch ----------
   Stufe 1: 0, Periode a = a/9 und 0, Periode ab = ab/99. Stufe 2: mit Ganzen. */
uebung("inbruch", (stufe) => {
  const zweistellig = Math.random() < 0.5;
  let per;
  do { per = zweistellig ? String(zufall(1, 98)).padStart(2, "0") : String(zufall(1, 8)); } while (per[0] === per[1]);
  const x = { g: stufe === 1 ? 0 : zufall(1, 5), vor: "", per };
  const roh = { z: Number(per), n: zweistellig ? 99 : 9 };
  const ziel = gekuerzt(roh);
  const eingabe = stufe === 1 ? bruchEingabe() : gemischtEingabe();
  return {
    schluessel: schluesselVon(x),
    inhalt: [
      absatz("Schreibe als Bruch.", stufe === 2 ? " Du kannst eine gemischte Zahl oder einen unechten Bruch eintragen." : ""),
      gleichung(gross(anzeige(x)), "=", eingabe.element)
    ],
    pruefe() {
      const e = eingabe.lesen();
      if (!e) return { art: "offen", text: "Trage einen Bruch ein." };
      if (e.n === 0) return { art: "offen", text: "Der Nenner darf nicht 0 sein." };
      const w = { z: (e.g || 0) * e.n + e.z, n: e.n };
      if (BigInt(w.z) * BigInt(ziel.n) === BigInt(x.g * ziel.n + ziel.z) * BigInt(w.n)) {
        const g = gekuerzt({ z: e.z, n: e.n });
        return { art: "richtig", text: g.n !== e.n ? ["Richtig! Gekürzt: ", bruchVon(g), "."] : "Richtig!" };
      }
      if (e.n % 10 === 0) return { art: "falsch", text: "Ein Nenner wie 10 oder 100 gehört zu einer abbrechenden Zahl. Bei einer Periode stehen im Nenner Neunen." };
      return { art: "falsch", text: ["Denke an 0,", el("span", { class: "periode" }, "1"), " = ", bruch(1, 9), " und 0,", el("span", { class: "periode" }, "01"), " = ", bruch(1, 99), "."] };
    },
    loese() {
      if (stufe === 1) eingabe.setzen(ziel.z, ziel.n);
      else eingabe.setzen(x.g, ziel.z, ziel.n);
      const teil = ["0,", el("span", { class: "periode" }, per), " = ", bruchVon(roh), ...(ziel.n !== roh.n ? [" = ", bruchVon(ziel)] : [])];
      return stufe === 1 ? teil : [...teil, ", also ", anzeige(x), " = ", gemischt(x.g, ziel.z, ziel.n)];
    }
  };
}, ZWEI_STUFEN);

/* ---------- Übung 6: Runden ----------
   Stufe 1: Die periodische Zahl ist gegeben. Stufe 2: Nur der Bruch ist gegeben. */
const AUF = { 1: "Zehntel", 2: "Hundertstel", 3: "Tausendstel" };
const STELLE = { 1: "Zehntelstelle", 2: "Hundertstelstelle", 3: "Tausendstelstelle" };

uebung("runden", (stufe) => {
  const b = zufallsBruch([3, 6, 7, 9, 11, 12, 15]);
  const x = entwickeln(b.z, b.n);
  const s = wahl(stufe === 1 ? [1, 2] : [1, 2, 3]);
  const q = Math.floor((b.z * 10 ** s) / b.n), rest = (b.z * 10 ** s) % b.n;
  const r = rest * 2 >= b.n ? q + 1 : q;
  const naechste = Math.floor((b.z * 10 ** (s + 1)) / b.n) % 10;
  const ergebnis = dezimalText(r, s);
  const feld = dezimalFeld("gerundete Zahl");
  return {
    schluessel: `${b.z}/${b.n}/${s}`,
    inhalt: [
      absatz("Runde auf ", el("strong", {}, AUF[s]), ".", stufe === 2 ? " Dividiere zuerst." : ""),
      gleichung(stufe === 1 ? gross(anzeige(x)) : bruchVon(b), "≈", feld)
    ],
    pruefe() {
      const e = dezimalLesen(feld.value);
      if (!e) return { art: "offen", text: "Trage eine Dezimalzahl ein, zum Beispiel 0,67." };
      const k = String(e.n).length - 1;
      if (e.z * 10 ** s === r * e.n) {
        if (k === s) return { art: "richtig", text: "Richtig!" };
        return { art: "offen", zaehlt: true, text: `Der Wert stimmt. Beim Runden auf ${AUF[s]} stehen genau ${s} Stellen nach dem Komma: ${ergebnis}.`.replace("genau 1 Stellen", "genau eine Stelle") };
      }
      if (k === s && (e.z === q || e.z === q + 1)) {
        return { art: "falsch", text: `Rechts von der ${STELLE[s]} steht die Ziffer ${naechste}. Bei ${naechste} wird ${naechste >= 5 ? "aufgerundet" : "abgerundet"}.` };
      }
      return { art: "falsch", text: stufe === 1 ? "Schreibe die Zahl zuerst ein paar Stellen weit aus." : `Dividiere ${b.z} : ${b.n} und schreibe ein paar Stellen nach dem Komma auf.` };
    },
    loese() {
      feld.value = ergebnis;
      return [bruchVon(b), ` = ${lang(x)} ≈ ${ergebnis}. Rechts von der ${STELLE[s]} steht ${naechste}, also wird ${naechste >= 5 ? "aufgerundet" : "abgerundet"}.`];
    }
  };
}, ZWEI_STUFEN);

/* Seite "Durchschnittliche Änderungsrate" */
"use strict";

const ZWEI_STUFEN = 3;
const DREI_STUFEN = [3, 6];

const absatz = (...inhalt) => el("p", {}, ...inhalt);
const zeile = (...inhalt) => el("span", {}, ...inhalt);
const ratDurch = (a, b) => rat(a.z * b.n, a.n * b.z);
const ratMinusRat = (a, b) => ratPlus(a, ratMinus(b));
// Zahl als Bruch { z, n }: ganze Zahlen und Kommazahlen mit höchstens drei Stellen
const alsRat = (v) => rat(Math.round(v * 1000), 1000);
// Text einer rationalen Zahl, negative in Klammern (für "2 − (−1)")
const kl = (r) => (r.z < 0 ? `(${ratDezimalText(r)})` : ratDezimalText(r));
const intervallText = (a, b) => `[${ratDezimalText(a)}; ${ratDezimalText(b)}]`;
// Kommazahl, wenn sie abbricht und höchstens zwei Nachkommastellen hat
const kurzeDezimalzahl = (r) => 100 % r.n === 0;

/* Rechenweg (f(b) − f(a)) / (b − a) = Ergebnis als Anzeige */
function rechenweg(fa, fb, a, b) {
  const dy = ratMinusRat(fb, fa), dx = ratMinusRat(b, a);
  const teile = [bruch(`${ratDezimalText(fb)} − ${kl(fa)}`, `${ratDezimalText(b)} − ${kl(a)}`), " = ", bruch(ratDezimalText(dy), ratDezimalText(dx))];
  return [...teile, " = ", ratDezimalText(ratDurch(dy, dx))];
}

/* Prüft eine eingegebene Änderungsrate und erkennt typische Fehler.
   fehler: weitere [Wert, Tipp], allgemein: Tipp, wenn kein Fehler erkannt wird */
function ratePruefen(eingabe, dy, dx, { nurAenderung, fehler = [], allgemein }) {
  const e = eingabe.lesen();
  if (!e) return { art: "offen", text: "Gib eine Zahl ein, z. B. 3, −1,5 oder 2/3." };
  const rate = ratDurch(dy, dx);
  if (ratGleich(e, rate)) return null;
  const tipps = [
    [dy, nurAenderung],
    [ratMinus(rate), "Das Vorzeichen stimmt nicht. Rechne oben und unten in derselben Reihenfolge: Ende minus Anfang."],
    ...(dy.z !== 0 ? [[ratDurch(dx, dy), "Du hast den Bruch umgedreht. Die Änderung der y-Werte gehört nach oben, die Änderung der x-Werte nach unten."]] : []),
    ...fehler
  ];
  const tipp = tipps.find(([w]) => w && !ratGleich(w, rate) && ratGleich(w, e));
  return { art: "falsch", text: tipp ? tipp[1] : allgemein };
}

/* ---------- Ausprobieren in der Erklärung ---------- */
// Zahl mit Komma; negative in Klammern
const zt = (r) => zahlKurz(ratWert(r));
const zk = (r) => (r.z < 0 ? `(${zt(r)})` : zt(r));
// Ergebnis genau, wenn es mit höchstens drei Stellen abbricht, sonst gerundet
const ergebnisText = (r) => (1000 % r.n === 0 ? ` = ${zt(r)}` : ` ≈ ${zahlKurz(Math.round(ratWert(r) * 100) / 100)}`);
const nowrap = (text) => el("span", { class: "nowrap" }, text);

/* Temperaturtabelle: zwei Uhrzeiten antippen */
(function temperatur() {
  const ort = document.getElementById("labor-temperatur");
  if (!ort) return;
  const zeiten = [8, 10, 12, 14, 16, 18], werte = [6, 10, 15, 16, 16, 13];
  let gewaehlt = [];
  const knoepfe = zeiten.map((t, i) => {
    const b = el("button", { type: "button", class: "zeit", "aria-pressed": "false" }, `${t} Uhr`);
    b.addEventListener("click", () => {
      if (gewaehlt.length === 2) gewaehlt = [i];
      else if (gewaehlt.includes(i)) gewaehlt = [];
      else gewaehlt.push(i);
      zeigen();
    });
    return b;
  });
  const ergebnis = el("p", { class: "labor-ergebnis", "aria-live": "polite" });
  function zeigen() {
    knoepfe.forEach((b, i) => b.setAttribute("aria-pressed", String(gewaehlt.includes(i))));
    if (gewaehlt.length < 2) {
      ergebnis.replaceChildren(gewaehlt.length ? `Anfang: ${zeiten[gewaehlt[0]]} Uhr. Tippe jetzt eine zweite Uhrzeit an.` : "Tippe in der Tabelle zwei Uhrzeiten an.");
      return;
    }
    const [i, j] = [...gewaehlt].sort((p, q) => p - q);
    const dy = werte[j] - werte[i], dx = zeiten[j] - zeiten[i];
    const wie = dy > 0 ? `steigt die Temperatur um ${dy} °C` : dy < 0 ? `sinkt die Temperatur um ${-dy} °C` : "ändert sich die Temperatur nicht";
    ergebnis.replaceChildren(
      `Von ${zeiten[i]} bis ${zeiten[j]} Uhr ${wie}, und zwar in ${dx} Stunden.`, el("br"),
      "Änderungsrate: ", bruch(`${werte[j]} °C − ${werte[i]} °C`, `${zeiten[j]} h − ${zeiten[i]} h`), " = ",
      bruch(`${zahlKurz(dy)} °C`, `${dx} h`), `${ergebnisText(rat(dy, dx))} °C pro Stunde`);
  }
  ort.append(
    el("div", { class: "tabelle" }, el("table", { class: "wertetabelle zeit-tabelle" },
      el("tr", {}, el("th", { scope: "row" }, "Uhrzeit"), ...knoepfe.map((b) => el("td", {}, b))),
      el("tr", {}, el("th", { scope: "row" }, "Temperatur"), ...werte.map((w) => el("td", {}, `${w} °C`))))),
    ergebnis);
  zeigen();
})();

/* Graph mit Sekante: P und Q lassen sich ziehen oder mit Reglern verschieben.
   Die Stellen a < b liegen in [min; max] im Abstand 0,5. */
function sekantenLabor(id, term, a, b, min, max) {
  const ort = document.getElementById(id);
  if (!ort) return;
  const p = polyLesen(term), f = (x) => polyWert(p, x);
  const k = koordinatensystem(5, `Graph von f(x) = ${polyText(p)} mit einer Sekante durch P und Q, die sich verschieben lassen`);
  const ra = regler("Stelle a von P", min, max - 0.5, 0.5, a), rb = regler("Stelle b von Q", min + 0.5, max, 0.5, b);
  const oa = el("output"), ob = el("output"), rechnung = el("p", { class: "labor-ergebnis" });
  const g = griffe(k, 2, (i, x) => setzen(i, x));
  function setzen(i, x) {
    const v = Math.max(min, Math.min(max, Math.round(x * 2) / 2));
    const [altA, altB] = [a, b];
    if (i === 0) { a = Math.min(v, max - 0.5); if (b <= a) b = a + 0.5; }
    else { b = Math.max(v, min + 0.5); if (a >= b) a = b - 0.5; }
    if (a !== altA || b !== altB) zeigen();
  }
  function zeigen() {
    ra.value = a; rb.value = b;
    oa.textContent = zahlKurz(a); ob.textContent = zahlKurz(b);
    k.leeren();
    k.kurve(f, "g1");
    sekante(k, f, a, b);
    g.setzen(0, a, f(a)); g.setzen(1, b, f(b));
    const A = rat(a * 2, 2), B = rat(b * 2, 2), fa = polyRat(p, A), fb = polyRat(p, B);
    const dy = ratMinusRat(fb, fa), dx = ratMinusRat(B, A), m = ratDurch(dy, dx);
    const art = m.z > 0 ? "positiv, die Sekante steigt." : m.z < 0 ? "negativ, die Sekante fällt." : "null, die Sekante ist waagerecht.";
    rechnung.replaceChildren(
      nowrap(`P(${zt(A)} | ${zt(fa)})`), " und ", nowrap(`Q(${zt(B)} | ${zt(fb)})`), el("br"),
      bruch(`f(${zt(B)}) − f(${zt(A)})`, `${zt(B)} − ${zk(A)}`), " = ",
      bruch(`${zt(fb)} − ${zk(fa)}`, zt(dx)), " = ", bruch(zt(dy), zt(dx)), ergebnisText(m), el("br"),
      `Die Änderungsrate ist ${art}`);
  }
  ra.addEventListener("input", () => setzen(0, Number(ra.value)));
  rb.addEventListener("input", () => setzen(1, Number(rb.value)));
  ort.append(k.bild, el("div", { class: "regler" }, "a", ra, oa, "b", rb, ob), rechnung);
  zeigen();
}
sekantenLabor("labor-sekante", "x^2-2x-2", 1, 3, -1.5, 3.5);
sekantenLabor("labor-vorzeichen", "x^3-3x", -2, 1, -2, 2);

/* ---------- Graphen mit ganzzahligen Werten an ganzen Stellen ---------- */
function graphFunktion() {
  if (Math.random() < 0.5) {
    const a = wahl([1, -1, 0.5, -0.5]), d = zufall(-2, 2), e = zufall(-3, 3);
    return { f: (x) => a * (x - d) ** 2 + e, schluessel: `p${a};${d};${e}` };
  }
  const h = wahl([1, 2]), s = wahl([1, -1]), c = zufall(-2, 2), e = zufall(-2, 2);
  return { f: (x) => s * h / 2 * ((x - c) ** 3 - 3 * (x - c)) + e, schluessel: `k${h};${s};${c};${e}` };
}
// Ganze Stellen in [−4; 4], an denen der Graph einen ganzzahligen Wert im Bild hat
function gutePunkte(f) {
  const liste = [];
  for (let x = -4; x <= 4; x++) {
    const y = f(x);
    if (Math.abs(y - Math.round(y)) < 1e-9 && Math.abs(y) <= 4) liste.push({ x, y: Math.round(y) });
  }
  return liste;
}
// Alle Intervalle zwischen guten Punkten mit 1 ≤ b − a ≤ 5
function intervalle(f) {
  const p = gutePunkte(f), liste = [];
  p.forEach((P) => p.forEach((Q) => {
    if (Q.x - P.x >= 1 && Q.x - P.x <= 5) liste.push({ a: P.x, b: Q.x, fa: P.y, fb: Q.y, dy: Q.y - P.y, dx: Q.x - P.x });
  }));
  return liste;
}

/* Übung 1: Änderungsrate am Graphen.
   Stufe 1: P und Q sind markiert, das Ergebnis ist ganzzahlig. Stufe 2: Nur das Intervall ist gegeben, das Ergebnis ist ein Bruch. */
uebung("graph", (stufe) => {
  let g, iv;
  for (;;) {
    g = graphFunktion();
    const passend = intervalle(g.f).filter((i) => (stufe === 1 ? i.dy % i.dx === 0 && i.dx >= 2 : i.dy % i.dx !== 0));
    // Änderungsrate 0 nur ab und zu, sonst wäre sie in Stufe 1 sehr häufig
    const nichtNull = passend.filter((i) => i.dy !== 0);
    if (passend.length) { iv = nichtNull.length && Math.random() < 0.85 ? wahl(nichtNull) : wahl(passend); break; }
  }
  const { a, b, fa, fb, dy, dx } = iv;
  const k = koordinatensystem(5, `Graph einer Funktion f${stufe === 1 ? ` mit den Punkten P bei x = ${a} und Q bei x = ${b}` : ""}`);
  k.kurve(g.f, "g1");
  if (stufe === 1) sekante(k, g.f, a, b, { linie: false });
  const feld = ratEingabe("durchschnittliche Änderungsrate");
  const R = (v) => rat(v);
  return {
    schluessel: `${g.schluessel};${a};${b}`,
    inhalt: [
      absatz(`Bestimme die durchschnittliche Änderungsrate von f auf dem Intervall ${intervallText(R(a), R(b))}.`
        + (stufe === 1 ? " Die Punkte P und Q liegen an den Intervallgrenzen." : "")),
      k.bild,
      el("div", { class: "werte" }, zeile("Änderungsrate:", feld.element))],
    pruefe() {
      const f = ratePruefen(feld, R(dy), R(dx), {
        nurAenderung: "Das ist nur die Änderung der y-Werte. Teile noch durch die Breite des Intervalls b − a.",
        allgemein: `Lies die y-Werte bei x = ${zahlKurz(a)} und x = ${zahlKurz(b)} am Graphen ab. Teile dann die Änderung der y-Werte durch die Änderung der x-Werte.`
      });
      if (f) return f;
      return { art: "richtig", text: ["Richtig! ", ...rechenweg(R(fa), R(fb), R(a), R(b))] };
    },
    loese() {
      feld.setzen(rat(dy, dx));
      sekante(k, g.f, a, b, { namen: stufe === 1 ? ["", ""] : ["P", "Q"] });
      return [`f(${zahlKurz(a)}) = ${zahlKurz(fa)} und f(${zahlKurz(b)}) = ${zahlKurz(fb)}, also `, ...rechenweg(R(fa), R(fb), R(a), R(b)), ". Das ist die Steigung der Sekante durch P und Q."];
    }
  };
}, ZWEI_STUFEN);

/* ---------- Funktionsterme ---------- */
/* Jede Funktion: { bild (Term-Anzeige), wert(r) → rat, falsch(r) → rat (Wert, wenn man Klammern vergisst), stellen, schluessel } */
const zufallOhne0 = (min, max) => { for (;;) { const z = zufall(min, max); if (z) return z; } };
function polyFunktion(p) {
  // Häufiger Fehler: (−2)² wie −2² rechnen, also jede Potenz einer negativen Zahl negativ
  const falsch = (r) => (r.z >= 0 ? polyRat(p, r) : p.reduce((s, c, i) => ratPlus(s, ratMal(c, i ? ratMinus(rat(Math.abs(r.z) ** i, r.n ** i)) : rat(1))), rat(0)));
  return { bild: polyBild(p), wert: (r) => polyRat(p, r), falsch, schluessel: polyText(p) };
}
function termAufgabe(stufe) {
  if (stufe === 1) {
    const form = wahl(["ax2c", "x2bx", "ax2bxc"]);
    const a = form === "x2bx" ? 1 : wahl([1, 2, 3, -1, -2]);
    const b = form === "ax2c" ? 0 : zufallOhne0(-4, 4), c = form === "x2bx" ? 0 : zufall(-5, 5);
    const lo = zufall(0, 3), hi = zufall(lo + 1, 5);
    return { fkt: polyFunktion([rat(c), rat(b), rat(a)]), a: rat(lo), b: rat(hi) };
  }
  if (stufe === 2) {
    const form = wahl(["ax3bx", "x3bx2", "ax3c"]);
    const a = form === "x3bx2" ? 1 : wahl([1, -1, 2]);
    const p = form === "ax3bx" ? [rat(0), rat(zufallOhne0(-4, 4)), rat(0), rat(a)]
      : form === "x3bx2" ? [rat(0), rat(0), rat(zufallOhne0(-3, 3)), rat(1)]
        : [rat(zufallOhne0(-5, 5)), rat(0), rat(0), rat(a)];
    const lo = zufall(-3, 0), hi = zufall(Math.max(lo + 1, 1), 3);
    return { fkt: polyFunktion(p), a: rat(lo), b: rat(hi) };
  }
  // Stufe 3: Wurzel, Kehrwert, Exponentialfunktion oder Kommazahlen im Term. Das Ergebnis ist oft ein Bruch.
  const art = wahl(["wurzel", "kehrwert", "hoch", "komma"]);
  const zwei = (liste) => { const [x, y] = mischen(liste).slice(0, 2); return x < y ? [x, y] : [y, x]; };
  if (art === "wurzel") {
    const [lo, hi] = zwei([0, 1, 4, 9, 16, 25]);
    const w = (r) => rat(Math.round(Math.sqrt(ratWert(r))));
    return { fkt: { bild: el("span", { class: "term" }, "f(x) = √x"), wert: w, falsch: w, schluessel: "w" }, a: rat(lo), b: rat(hi) };
  }
  if (art === "kehrwert") {
    const [lo, hi] = zwei(wahl([[1, 2, 3, 4, 5, 10], [-1, -2, -4, -5, -10]]));
    const w = (r) => rat(r.n, r.z);
    return { fkt: { bild: el("span", { class: "term" }, "f(x) = ", bruch(1, "x")), wert: w, falsch: w, schluessel: "k" }, a: rat(lo), b: rat(hi) };
  }
  if (art === "hoch") {
    const basis = wahl([2, 2, 3]);
    const [lo, hi] = zwei(basis === 2 ? [-1, 0, 1, 2, 3, 4] : [-1, 0, 1, 2, 3]);
    const w = (r) => (r.z >= 0 ? rat(basis ** r.z) : rat(1, basis ** -r.z));
    return { fkt: { bild: el("span", { class: "term" }, `f(x) = ${basis}`, el("sup", {}, "x")), wert: w, falsch: w, schluessel: "h" + basis }, a: rat(lo), b: rat(hi) };
  }
  const p = wahl([
    () => [rat(zufall(-3, 3)), rat(zufallOhne0(-3, 3)), rat(wahl([1, -1]), 2)],
    () => [rat(zufall(-3, 3)), rat(0), rat(0), rat(wahl([1, -1]), 2)],
    () => [rat(0), rat(wahl([1, 3, -1, -3]), 2), rat(wahl([1, -1]), 4)]
  ])();
  const lo = zufall(-3, 1), hi = zufall(lo + 1, 4);
  return { fkt: polyFunktion(p), a: rat(lo), b: rat(hi) };
}

/* Übung 2: Änderungsrate mit dem Funktionsterm.
   Stufe 1: quadratische Funktionen. Stufe 2: Grad 3, auch negative Grenzen. Stufe 3: andere Funktionen und Brüche. */
uebung("term", (stufe) => {
  let t;
  for (;;) {
    t = termAufgabe(stufe);
    const dy = ratMinusRat(t.fkt.wert(t.b), t.fkt.wert(t.a));
    // Stufe 3 soll meistens etwas anderes als eine ganze Zahl ergeben, die Werte sollen handlich bleiben
    if ([t.a, t.b].some((x) => Math.abs(ratWert(t.fkt.wert(x))) > 100)) continue;
    if (stufe === 3 && ratDurch(dy, ratMinusRat(t.b, t.a)).n === 1 && Math.random() < 0.7) continue;
    break;
  }
  const { fkt, a, b } = t;
  const fa = fkt.wert(a), fb = fkt.wert(b), dy = ratMinusRat(fb, fa), dx = ratMinusRat(b, a);
  const feld = ratEingabe("durchschnittliche Änderungsrate");
  return {
    schluessel: `${fkt.schluessel};${ratText(a)};${ratText(b)}`,
    inhalt: [
      absatz("Berechne die durchschnittliche Änderungsrate von ", fkt.bild, ` auf dem Intervall ${intervallText(a, b)}.`),
      el("div", { class: "werte" }, zeile("Änderungsrate:", feld.element))],
    pruefe() {
      const ohneKlammer = ratDurch(ratMinusRat(fkt.falsch(b), fkt.falsch(a)), dx);
      const f = ratePruefen(feld, dy, dx, {
        nurAenderung: "Das ist nur die Änderung f(b) − f(a). Teile noch durch b − a.",
        fehler: [
          [ohneKlammer, "Achte bei negativen Zahlen auf Klammern, z. B. (−2)² = 4 und (−2)³ = −8."],
          [a.z < 0 && ratPlus(b, a).z ? ratDurch(dy, ratPlus(b, a)) : null, "Prüfe den Nenner b − a. Bei einer negativen Grenze gilt z. B. 2 − (−1) = 3."],
          [a.z !== 0 && b.z ? ratDurch(dy, b) : null, "Teile durch die Breite des Intervalls b − a, nicht nur durch b."]
        ],
        allgemein: `Berechne zuerst f(${ratDezimalText(a)}) und f(${ratDezimalText(b)}) einzeln. Setze sie dann in den Differenzenquotienten ein.`
      });
      if (f) return f;
      return { art: "richtig", text: ["Richtig! ", ...rechenweg(fa, fb, a, b)] };
    },
    loese() {
      feld.setzen(ratDurch(dy, dx));
      return [`f(${ratDezimalText(a)}) = ${ratDezimalText(fa)} und f(${ratDezimalText(b)}) = ${ratDezimalText(fb)}, also `, ...rechenweg(fa, fb, a, b)];
    }
  };
}, DREI_STUFEN);

/* ---------- Sachzusammenhänge ---------- */
/* Jede Lage: Tabelle mit x-Werten (gleiche Abstände) und Messwerten.
   y-Werte sind ganze Zahlen; bei den Einwohnern Zehntel (teiler 10). */
const LAGEN = [
  {
    name: "temperatur", einleitung: "Die Tabelle zeigt die Temperatur an einem Frühlingstag.",
    kopfX: "Uhrzeit", kopfY: "Temperatur in °C", xText: (x) => `${x} Uhr`, ort: (x) => `${x} Uhr`,
    groesse: "Die Temperatur", einheit: "°C pro Stunde",
    werte() {
      const start = wahl([6, 7, 8]), xs = [0, 1, 2, 3, 4, 5].map((i) => start + 2 * i);
      let y = zufall(0, 8), wende = zufall(3, 5);
      return { xs, ys: xs.map((_, i) => (i ? (y += i < wende ? wahl([2, 3, 4, 5, 6]) : -wahl([1, 2, 3, 4])) : y)) };
    }
  },
  {
    name: "ballon", einleitung: "Die Tabelle zeigt die Höhe eines Heißluftballons.",
    kopfX: "Zeit in min", kopfY: "Höhe in m", xText: String, ort: (x) => `Minute ${x}`,
    groesse: "Die Höhe des Ballons", einheit: "m pro Minute",
    werte() {
      const xs = [0, 5, 10, 15, 20, 25], wende = zufall(2, 4);
      let y = 0;
      return { xs, ys: xs.map((_, i) => (i ? (y += i < wende ? wahl([50, 75, 100, 150]) : -wahl([25, 50, 75])) : y)) };
    }
  },
  {
    name: "see", einleitung: "Die Tabelle zeigt den Wasserstand eines Stausees.",
    kopfX: "Zeit in Tagen", kopfY: "Wasserstand in cm", xText: String, ort: (x) => `Tag ${x}`,
    groesse: "Der Wasserstand", einheit: "cm pro Tag",
    werte() {
      const xs = [0, 3, 6, 9, 12, 15];
      let y = zufall(200, 260);
      return { xs, ys: xs.map((_, i) => (i ? (y += wahl([-12, -9, -6, -3, 3, 6, 9])) : y)) };
    }
  },
  {
    name: "pflanze", einleitung: "Die Tabelle zeigt die Höhe einer Sonnenblume.",
    kopfX: "Zeit in Wochen", kopfY: "Höhe in cm", xText: String, ort: (x) => `Woche ${x}`,
    groesse: "Die Höhe der Sonnenblume", einheit: "cm pro Woche",
    werte() {
      const xs = [0, 1, 2, 3, 4, 5, 6];
      let y = zufall(2, 6);
      return { xs, ys: xs.map((_, i) => (i ? (y += wahl([3, 5, 8, 10, 12, 15])) : y)) };
    }
  },
  {
    name: "einwohner", einleitung: "Die Tabelle zeigt die Einwohnerzahl einer Stadt.",
    kopfX: "Jahr", kopfY: "Einwohner in Tausend", xText: String, ort: String, teiler: 10,
    groesse: "Die Einwohnerzahl", einheit: "Tausend Einwohner pro Jahr",
    werte() {
      const xs = [2000, 2005, 2010, 2015, 2020, 2025];
      let y = zufall(400, 600);
      return { xs, ys: xs.map((_, i) => (i ? (y += wahl([-30, -15, -5, 5, 10, 20, 25, 40])) : y)) };
    }
  }
];

/* Übung 3: Änderungsrate im Sachzusammenhang.
   Stufe 1: benachbarte Spalten. Stufe 2: weiter auseinander, auch Abnahme. */
uebung("sache", (stufe) => {
  let lage, xs, ys, i, j, dy, dx;
  for (;;) {
    lage = wahl(LAGEN);
    ({ xs, ys } = lage.werte());
    ys = ys.map((y) => rat(y, lage.teiler || 1));
    i = zufall(0, xs.length - 2);
    j = stufe === 1 ? i + 1 : zufall(i + 2, Math.min(i + 4, xs.length - 1));
    if (j >= xs.length) continue;
    dy = ratMinusRat(ys[j], ys[i]); dx = rat(xs[j] - xs[i]);
    if (ys.some((y) => y.z < 0) || !kurzeDezimalzahl(ratDurch(dy, dx))) continue;
    if (stufe === 2 && dy.z >= 0 && Math.random() < 0.4) continue;
    break;
  }
  const rate = ratDurch(dy, dx);
  const tabelle = el("div", { class: "tabelle" }, el("table", { class: "wertetabelle" },
    el("tr", {}, el("th", { scope: "row" }, lage.kopfX), ...xs.map((x) => el("td", {}, lage.xText(x)))),
    el("tr", {}, el("th", { scope: "row" }, lage.kopfY), ...ys.map((y) => el("td", {}, ratDezimalText(y))))));
  const feld = ratEingabe("durchschnittliche Änderungsrate");
  const zeitraum = `zwischen ${lage.ort(xs[i])} und ${lage.ort(xs[j])}`;
  const deutung = () => {
    const betrag = ratDezimalText(rat(Math.abs(rate.z), rate.n));
    if (rate.z === 0) return `${lage.groesse} ist ${zeitraum} im Mittel gleich geblieben.`;
    return `${lage.groesse} nimmt ${zeitraum} im Mittel um ${betrag} ${lage.einheit} ${rate.z > 0 ? "zu" : "ab"}.`;
  };
  const weg = () => [bruch(`${ratDezimalText(ys[j])} − ${kl(ys[i])}`, `${xs[j]} − ${xs[i]}`), " = ", ratDezimalText(rate), ` ${lage.einheit}`];
  const schritte = j - i, schritt = xs[1] - xs[0];
  return {
    schluessel: `${lage.name};${ys.map(ratText).join(",")};${i};${j}`,
    inhalt: [absatz(lage.einleitung), tabelle,
      absatz(`Berechne die durchschnittliche Änderungsrate ${zeitraum}.`),
      el("div", { class: "werte" }, zeile("Änderungsrate:", feld.element, lage.einheit))],
    pruefe() {
      const f = ratePruefen(feld, dy, dx, {
        nurAenderung: "Das ist nur die Änderung. Teile sie noch durch die Zeit, die dazwischen vergangen ist.",
        fehler: schritt !== 1 ? [[ratDurch(dy, rat(schritte)), "Du hast durch die Anzahl der Spalten geteilt. Teile durch die Zeit, die vergangen ist."]] : [],
        allgemein: "Bilde die Differenz der beiden Messwerte (Ende minus Anfang) und teile sie durch die Differenz der beiden Zeiten."
      });
      if (f) return f;
      return { art: "richtig", text: `Richtig! ${deutung()}` };
    },
    loese() {
      feld.setzen(rate);
      return [...weg(), `. ${deutung()}`];
    }
  };
}, ZWEI_STUFEN);

/* Übung 4: Positiv, negativ oder null? Aussagen zu Intervallen am Graphen.
   Stufe 1: nur das Vorzeichen. Stufe 2: Vergleiche, genaue Werte und „null heißt waagerecht“. */
const vorzeichenWort = (v) => (v > 0 ? "positiv" : v < 0 ? "negativ" : "null");
function vorzeichenAussagen(g, stufe) {
  const alle = intervalle(g.f);
  if (alle.length < 4) return null;
  const rate = (iv) => iv.dy / iv.dx;
  const name = (iv) => intervallText(rat(iv.a), rat(iv.b));
  const nullen = alle.filter((iv) => iv.dy === 0 && iv.dx >= 2);
  const aussagen = [];
  // Ein Intervall mit Änderungsrate 0 kommt möglichst oft vor, weil es am meisten zum Nachdenken anregt
  const gewaehlt = mischen(alle).slice(0, 3);
  if (nullen.length && Math.random() < 0.7) gewaehlt[0] = wahl(nullen);
  if (new Set(gewaehlt.map((iv) => `${iv.a};${iv.b}`)).size < 3) return null;
  if (stufe === 1) {
    gewaehlt.forEach((iv) => {
      const behauptet = wahl([1, -1, 0]);
      aussagen.push([`Auf ${name(iv)} ist die durchschnittliche Änderungsrate ${vorzeichenWort(behauptet)}.`, Math.sign(iv.dy) === behauptet]);
    });
  } else {
    const [p, q, r] = gewaehlt;
    if (rate(p) !== rate(q)) aussagen.push([`Auf ${name(p)} ist die durchschnittliche Änderungsrate größer als auf ${name(q)}.`, rate(p) > rate(q)]);
    const echt = rat(r.dy, r.dx);
    const behauptet = wahl([echt, echt, ratMinus(echt), rat(r.dy)]);
    aussagen.push([`Auf ${name(r)} ist die durchschnittliche Änderungsrate ${ratDezimalText(behauptet)}.`, ratGleich(behauptet, echt)]);
    if (p.dy === 0) {
      // Der Graph ist nie konstant, also ist diese Aussage immer falsch
      aussagen.push([`Auf ${name(p)} ist die durchschnittliche Änderungsrate 0. Also verläuft der Graph dort waagerecht.`, false]);
    } else {
      const behauptet = wahl([1, -1, 0]);
      aussagen.push([`Auf ${name(p)} ist die durchschnittliche Änderungsrate ${vorzeichenWort(behauptet)}.`, Math.sign(p.dy) === behauptet]);
    }
  }
  if (aussagen.length < 3 || !aussagen.some((x) => x[1]) || !aussagen.some((x) => !x[1])) return null;
  return { aussagen: mischen(aussagen), intervalle: gewaehlt };
}
uebung("vorzeichen", (stufe) => {
  let g, t;
  for (;;) { g = graphFunktion(); t = vorzeichenAussagen(g, stufe); if (t) break; }
  const k = koordinatensystem(5, "Graph einer Funktion f");
  k.kurve(g.f, "g1");
  const karten = auswahlKarten(t.aussagen.map(([text, w]) => ({ inhalt: [text], richtig: w })), "aussagen");
  return {
    schluessel: g.schluessel + t.aussagen.map((a) => a[0]).join(),
    inhalt: [absatz("Wähle alle Aussagen, die stimmen."), k.bild, karten.element],
    pruefe() {
      const v = karten.vergleichen();
      if (v.leer) return { art: "offen", text: "Wähle mindestens eine Aussage aus." };
      if (v.zuviel) return { art: "falsch", text: "Mindestens eine ausgewählte Aussage stimmt nicht. Vergleiche jeweils nur die Funktionswerte am Anfang und am Ende des Intervalls." };
      if (v.fehlt) return { art: "falsch", text: "Bisher stimmt alles, aber es fehlt noch mindestens eine Aussage." };
      return { art: "richtig", text: "Richtig!" };
    },
    loese() {
      karten.loese();
      const liste = [...new Map(t.intervalle.map((iv) => [`${iv.a};${iv.b}`, iv])).values()];
      return liste.flatMap((iv, n) => [n ? "; " : "", `${intervallText(rat(iv.a), rat(iv.b))}: `,
        ...rechenweg(rat(iv.fa), rat(iv.fb), rat(iv.a), rat(iv.b))]).concat(".");
    }
  };
}, ZWEI_STUFEN);

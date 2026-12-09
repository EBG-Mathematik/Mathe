/* Seite "Die h-Methode" */
"use strict";

const ZWEI_STUFEN = 3;
const DREI_STUFEN = [3, 6];

const absatz = (...inhalt) => el("p", {}, ...inhalt);
const zeile = (...inhalt) => el("span", {}, ...inhalt);
const STRICH = "′";
const zt = (r) => zahlKurz(ratWert(r));
// negative Zahlen in Klammern, z. B. für "− (−1)"
const kl = (r) => (r.z < 0 ? `(${zt(r)})` : zt(r));
const nowrap = (...inhalt) => el("span", { class: "nowrap" }, ...inhalt);
const limBild = () => nowrap("lim", el("sub", {}, "h → 0"));

/* ---------- Terme mit h ----------
   Ein Polynom in h ist wie ein Polynom in x gespeichert: p[i] gehört zu hⁱ. */
// aufsteigend sortiert, z. B. 4 + 4h + h²
const hTeile = (p) => gliederTeile(polyKurz(p).map((k, n) => ({ k, n })).filter((g) => g.k.z !== 0))
  .map((t) => (typeof t === "string" ? t.replace("x", "h") : t));
const hText = (p) => teileText(hTeile(p));
const hEingabe = (p) => teileEingabe(hTeile(p));
// "4+4h+h^2" → Polynom in h, sonst null
function hLesen(text) {
  const t = text.split("=").pop();
  if (/x/i.test(t) || !t.trim()) return null;
  return polyLesen(t.replace(/h/gi, "x"));
}
const polyMinusPoly = (p, q) => polyPlus(p, polyZahl(q, rat(-1)));
// f(x₀ + h) als Polynom in h
const verschoben = (p, x0) => p.reduce((s, c, i) => polyPlus(s, polyZahl(polyHoch([x0, rat(1)], i), c)), [rat(0)]);

/* Alle Zwischenergebnisse der h-Methode für f an der Stelle x₀ */
function hMethode(p, x0) {
  const fx0 = polyRat(p, x0), fxh = verschoben(p, x0);
  const zaehler = polyPlus(fxh, [ratMinus(fx0)]);
  const dq = polyKurz(zaehler.slice(1));
  return { p, x0, s: zt(x0), fx0, fxh, zaehler, dq, abl: dq[0] };
}

/* f(x₀ + h) bzw. f(x₀) eingesetzt, z. B. "(2 + h)² − 3 · (2 + h) + 1" oder "2² − 3 · 2 + 1" */
function einsetzText(p, x0, mitH = true) {
  const innen = mitH ? `(${zt(x0)} + h)` : kl(x0);
  return polyGlieder(p).map((g, i) => {
    const b = zahlKurz(Math.abs(ratWert(g.k)));
    const vz = i ? (g.k.z < 0 ? " − " : " + ") : g.k.z < 0 ? "−" : "";
    if (g.n === 0) return vz + b;
    return vz + (b === "1" ? "" : b + " · ") + innen + (g.n > 1 ? HOCH[g.n] : "");
  }).join("");
}

/* ---------- Funktionen für die Übungen ---------- */
// Stufe 1: a · x², sonst a · x² + b · x + c
function quadratisch(stufe) {
  const a = rat(...wahl([[1, 1], [1, 1], [2, 1], [-1, 1], [1, 2], [3, 1], [-2, 1]]));
  if (stufe === 1) return [rat(0), rat(0), a];
  let b;
  do b = zufall(-5, 5); while (b === 0);
  return [rat(zufall(-4, 4)), rat(b), a];
}
const kubisch = () => polyKurz([rat(zufall(-3, 3)), rat(wahl([0, 0, 1, -1, 2, -3])), rat(0), rat(wahl([1, 1, -1, 2]))]);
const stelle = (max) => { let x; do x = zufall(-max, max); while (x === 0); return rat(x); };

/* ---------- Tipps ---------- */
function fxhTipp(m, e) {
  const { p, x0, s, fxh, fx0 } = m;
  const a = p[2] || rat(0), b = p[1] || rat(0), d = p[3] || rat(0);
  if (polyGleich(e, [fx0, rat(1)])) return `f(${s} + h) ist nicht f(${s}) + h. Setze (${s} + h) für jedes x ein.`;
  if (a.z && polyGleich(e, polyPlus(fxh, [rat(0), ratMal(a, ratMal(rat(-2), x0))]))) {
    return `Achte auf die binomische Formel: (${s} + h)² hat drei Summanden, denn (a + b)² = a² + 2ab + b².`;
  }
  if (a.z && polyGleich(e, polyPlus(fxh, [rat(0), ratMal(a, ratMal(rat(-4), x0))]))) {
    return `Prüfe bei (${s} + h)² das Vorzeichen des mittleren Summanden 2ab.`;
  }
  if (d.z && polyGleich(e, polyMinusPoly(fxh, polyZahl([rat(0), ratMal(rat(3), ratMal(x0, x0)), ratMal(rat(3), x0)], d)))) {
    return `(${s} + h)³ hat vier Summanden. Rechne (${s} + h)³ = (${s} + h)² · (${s} + h).`;
  }
  if (b.z && polyGleich(e, polyPlus(fxh, [rat(0), ratMal(rat(-2), b)]))) {
    const klammer = ratGleich(b, rat(-1)) ? `−(${s} + h)` : ratGleich(b, rat(1)) ? `+ (${s} + h)` : `${zt(b)} · (${s} + h)`;
    return `Achte beim Ausmultiplizieren von ${klammer} auf die Vorzeichen: Das Vorzeichen vor der Klammer gilt für beide Summanden.`;
  }
  if (polyGrad(p) === 2 && !ratGleich(a, rat(1))) {
    // Faktor nur beim ersten Summanden der Klammer
    const falsch = polyPlus(polyMinusPoly(fxh, polyZahl([rat(0), ratMal(rat(2), x0), rat(1)], a)), [rat(0), ratMal(rat(2), x0), rat(1)]);
    if (polyGleich(e, falsch)) return `Der Faktor ${zt(a)} vor (${s} + h)² gilt für alle Summanden der ausmultiplizierten Klammer.`;
  }
  if (ratGleich(e[0] || rat(0), fx0)) return `Der Summand ohne h stimmt, er ist f(${s}). Prüfe die Summanden mit h.`;
  return `Setze (${s} + h) für jedes x ein, multipliziere die Klammern aus und fasse gleiche Potenzen von h zusammen.`;
}
function dqTipp(m, e) {
  if (polyGleich(e, m.zaehler)) return "Das ist erst der Zähler. Klammere h aus und kürze durch h.";
  if (polyGleich(e, [m.abl]) && m.dq.length > 1) return "Das ist schon der Grenzwert. Gesucht ist zuerst der gekürzte Term, in dem noch h vorkommt.";
  if (polyGleich(e, polyKurz([m.zaehler[1] || rat(0), rat(0), ...m.zaehler.slice(2)]))) return "Beim Kürzen musst du jeden Summanden des Zählers durch h teilen.";
  if (polyGleich(e, polyKurz(m.fxh.slice(1)))) return "Hast du f(x₀ + h) − f(x₀) richtig gebildet? Der Zähler ist schon korrekt vereinfacht, wenn kein Summand ohne h übrig bleibt.";
  return "Im Zähler hat jeder Summand ein h. Klammere h aus und kürze, das heißt: Teile jeden Summanden durch h.";
}
function ablTipp(m, e) {
  if (ratGleich(e, m.fx0) && !ratGleich(m.fx0, m.abl)) return `Das ist der Funktionswert f(${m.s}). Gesucht ist die Steigung f${STRICH}(${m.s}).`;
  if (m.dq.length > 1 && ratGleich(e, polyRat(m.dq, rat(1)))) return "h geht gegen 0, nicht gegen 1. Die Summanden mit h werden immer kleiner und verschwinden.";
  if (m.dq.length > 1 && ratGleich(e, m.dq[1]) && !ratGleich(m.dq[1], m.abl)) return "Für h → 0 verschwinden die Summanden mit h. Übrig bleibt der Summand ohne h.";
  return "Lass h gegen 0 gehen: Alle Summanden mit h werden 0.";
}
const termPruefen = (feld, beispiel) => {
  if (!feld.value.trim()) return { art: "offen", text: `Trage einen Term ein, z. B. ${beispiel}.` };
  if (/x/i.test(feld.value)) return { art: "offen", text: "Schreibe den Term mit h. Ein x kommt darin nicht mehr vor." };
  if (!hLesen(feld.value)) return { art: "offen", text: `Diesen Term kann ich nicht lesen. Schreibe zum Beispiel ${beispiel}.` };
  return null;
};

/* ---------- Rechnung in Zeilen ----------
   fehler: null oder "einsetzen", "binom", "vorzeichen", "kuerzen", "grenzwert" */
function rechenZeilen(m, fehler = null) {
  const { p, x0, s, fx0 } = m;
  const a = p[2] || rat(0), b = p[1] || rat(0);
  let fxh = m.fxh;
  if (fehler === "einsetzen") fxh = [fx0, rat(1)];
  if (fehler === "binom") fxh = polyPlus(fxh, [rat(0), ratMal(a, ratMal(rat(-2), x0))]);
  if (fehler === "vorzeichen") fxh = polyPlus(fxh, [rat(0), ratMal(rat(-2), b)]);
  const zaehler = polyPlus(fxh, [ratMinus(fx0)]);
  let dq = polyKurz(zaehler.slice(1));
  if (fehler === "kuerzen") dq = polyKurz([zaehler[1] || rat(0), rat(0), ...zaehler.slice(2)]);
  const abl = fehler === "grenzwert" ? polyRat(dq, rat(1)) : dq[0];
  const eingesetzt = fehler === "einsetzen" ? `${einsetzText(p, x0, false)} + h` : einsetzText(p, x0);
  return [
    [bruch(`f(${s} + h) − f(${s})`, "h"), " = ", bruch(`${eingesetzt} − ${kl(fx0)}`, "h")],
    [" = ", bruch(`${hText(fxh)} − ${kl(fx0)}`, "h"), " = ", bruch(hText(zaehler), "h")],
    [" = ", hText(dq)],
    [`f${STRICH}(${s}) = `, limBild(), ` (${hText(dq)}) = ${zt(abl)}`]
  ];
}

/* ---------- Ausprobieren: die h-Methode Schritt für Schritt ---------- */
(function schritte() {
  const ort = document.getElementById("labor-schritte");
  if (!ort) return;
  const FUNKTIONEN = [["x^2", -2, 2], ["0,5x^2", -3, 3], ["x^2-3x+1", -1, 4], ["-x^2+4x-1", 0, 4], ["x^3-3x", -2, 2]]
    .map(([t, min, max]) => ({ p: polyLesen(t), min, max }));
  let fi = 0, x0 = 1, anzahl = 1;
  const auswahl = wahlKnoepfe(FUNKTIONEN.map((f, i) => ({ text: polyText(f.p), name: `f(x) = ${polyText(f.p)}`, wert: i })));
  auswahl.element.classList.add("umbruch");
  auswahl.setzen(fi);
  const rx = regler("Stelle x0", -2, 2, 1, x0), ox = el("output");
  const liste = el("div", { class: "schritte" });
  const weiter = el("button", { type: "button", class: "knopf haupt" }, "Nächster Schritt");
  const alle = el("button", { type: "button", class: "knopf" }, "Alle Schritte");
  const vorn = el("button", { type: "button", class: "knopf" }, "Von vorn");
  const k = koordinatensystem(5, "Graph der gewählten Funktion mit dem Punkt P an der Stelle x0");

  function zeigen() {
    const f = FUNKTIONEN[fi], m = hMethode(f.p, rat(x0)), { p, s, fx0, fxh, zaehler, dq, abl } = m;
    rx.min = f.min; rx.max = f.max; rx.value = x0; ox.textContent = s;
    const potenzen = [2, 3].filter((n) => n <= polyGrad(p) && (p[n] || rat(0)).z !== 0)
      .map((n) => nowrap(`(${s} + h)${HOCH[n]} = ${hText(polyHoch([rat(x0), rat(1)], n))}`));
    const SCHRITTE = [
      ["1. Differenzenquotient aufstellen", "Setze x₀ + h und x₀ für x ein.",
        [absatz(`f(${s}) = ${einsetzText(p, rat(x0), false)} = ${zt(fx0)}`),
          absatz(bruch(`f(${s} + h) − f(${s})`, "h"), " = ", bruch(`${einsetzText(p, rat(x0))} − ${kl(fx0)}`, "h"))]],
      ["2. Ausmultiplizieren und zusammenfassen", "f(x₀) fällt dabei immer weg. Im Zähler bleiben nur Summanden mit h übrig.",
        [...(potenzen.length ? [absatz("Nebenrechnung: ", ...potenzen.flatMap((t, i) => (i ? [", ", t] : [t])))] : []),
          absatz(" = ", bruch(`${hText(fxh)} − ${kl(fx0)}`, "h"), " = ", bruch(hText(zaehler), "h"))]],
      ["3. h ausklammern und kürzen", "Das ist erlaubt, weil h ≠ 0 ist.",
        [absatz(" = ", bruch(`h · (${hText(dq)})`, "h"), " = ", hText(dq))]],
      ["4. h gegen 0 gehen lassen", "Jetzt steht h nicht mehr im Nenner. Alle Summanden mit h verschwinden.",
        [absatz(el("strong", {}, `f${STRICH}(${s}) = `, limBild(), ` (${hText(dq)}) = ${zt(abl)}`)),
          absatz(`Die Tangente in `, nowrap(`P(${s} | ${zt(fx0)})`), ` hat die Steigung ${zt(abl)}.`)]]
    ];
    liste.replaceChildren(...SCHRITTE.slice(0, anzahl).map(([titel, hilfe, inhalt]) =>
      el("div", { class: "schritt" }, el("p", { class: "schritt-titel" }, titel), el("p", { class: "schritt-hilfe" }, hilfe), ...inhalt)));
    weiter.hidden = alle.hidden = anzahl >= 4;
    vorn.hidden = anzahl < 4;
    const fn = (x) => polyWert(p, x);
    k.leeren();
    k.kurve(fn, "g1");
    if (anzahl >= 4) tangente(k, fn, x0, ratWert(abl), { breite: 1 });
    else { k.punkt(x0, ratWert(fx0)); namenFrei(k, [[x0, ratWert(fx0), "P"]], kurvenPunkte(k, fn)); }
  }
  auswahl.element.addEventListener("click", () => {
    if (auswahl.wert() === fi) return;
    fi = auswahl.wert();
    x0 = Math.max(FUNKTIONEN[fi].min, Math.min(FUNKTIONEN[fi].max, x0));
    zeigen();
  });
  rx.addEventListener("input", () => { x0 = Number(rx.value); zeigen(); });
  weiter.addEventListener("click", () => { anzahl++; zeigen(); });
  alle.addEventListener("click", () => { anzahl = 4; zeigen(); });
  vorn.addEventListener("click", () => { anzahl = 1; zeigen(); });
  ort.append(auswahl.element, el("div", { class: "regler" }, "x₀", rx, ox),
    el("div", { class: "mit-graph oben" }, el("div", {}, liste, el("div", { class: "knoepfe" }, weiter, alle, vorn)), k.bild));
  zeigen();
})();

/* Übung 1: f(x₀ + h) ausrechnen. Stufe 1: a · x². Stufe 2: a · x² + b · x + c. */
uebung("einsetzen", (stufe) => {
  const p = quadratisch(stufe), m = hMethode(p, stelle(3)), { s } = m;
  const feld = textFeld(`f(${s} + h)`, "term-feld");
  return {
    schluessel: `${polyText(p)};${s}`,
    inhalt: [absatz(`Berechne f(${s} + h) und fasse zusammen. Schreibe h² als h^2.`), el("p", { class: "term-gross" }, polyBild(p)),
      el("div", { class: "term-eingabe" }, `f(${s} + h) =`, feld)],
    pruefe() {
      const offen = termPruefen(feld, "5 − 2h + 3h^2");
      if (offen) return offen;
      const e = hLesen(feld.value);
      if (polyGleich(e, m.fxh)) return { art: "richtig", text: `Richtig! f(${s} + h) = ${hText(m.fxh)}.` };
      return { art: "falsch", text: fxhTipp(m, e) };
    },
    loese() {
      feld.value = hEingabe(m.fxh);
      const quadrat = `(${s} + h)² = ${hText(polyHoch([m.x0, rat(1)], 2))}`;
      return [`f(${s} + h) = ${einsetzText(p, m.x0)}. Mit ${quadrat} ergibt sich f(${s} + h) = ${hText(m.fxh)}.`];
    }
  };
}, ZWEI_STUFEN);

/* Übung 2: Differenzenquotient kürzen und f′(x₀) bestimmen. f(x₀ + h) ist gegeben.
   Stufe 1: a · x². Stufe 2: a · x² + b · x + c oder kubisch. */
uebung("kuerzen", (stufe) => {
  const kubik = stufe === 2 && Math.random() < 0.3;
  const p = kubik ? kubisch() : quadratisch(stufe), m = hMethode(p, stelle(kubik ? 2 : 3)), { s } = m;
  const feld = textFeld("gekürzter Differenzenquotient", "term-feld"), abl = ratEingabe(`f′(${s})`);
  return {
    schluessel: `${polyText(p)};${s}`,
    inhalt: [absatz("Gegeben ist ", polyBild(p), ` mit f(${s}) = ${zt(m.fx0)} und `, nowrap(`f(${s} + h) = ${hText(m.fxh)}`), "."),
      absatz(`Vereinfache den Differenzenquotienten, bis h nicht mehr im Nenner steht. Bestimme dann f${STRICH}(${s}).`),
      el("div", { class: "term-eingabe" }, bruch(`f(${s} + h) − f(${s})`, "h"), " =", feld),
      el("div", { class: "werte" }, zeile(`f${STRICH}(${s}) =`, abl.element))],
    pruefe() {
      const offen = termPruefen(feld, "7 + 5h");
      if (offen) return offen;
      const e = hLesen(feld.value);
      if (!polyGleich(e, m.dq)) return { art: "falsch", text: dqTipp(m, e) };
      const w = abl.lesen();
      if (!w) return { art: "offen", text: `Der Term stimmt. Trage jetzt f${STRICH}(${s}) als Zahl ein.` };
      if (!ratGleich(w, m.abl)) return { art: "falsch", text: `Der Term stimmt. ${ablTipp(m, w)}` };
      return { art: "richtig", text: `Richtig! ${hText(m.dq)} geht für h → 0 gegen ${zt(m.abl)}, also f${STRICH}(${s}) = ${zt(m.abl)}.` };
    },
    loese() {
      feld.value = hEingabe(m.dq);
      abl.setzen(m.abl);
      return [bruch(hText(m.zaehler), "h"), ` = ${hText(m.dq)}. Für h → 0 bleibt f${STRICH}(${s}) = ${zt(m.abl)}.`];
    }
  };
}, ZWEI_STUFEN);

/* Übung 3: Die ganze Rechnung. Stufe 1: a · x². Stufe 2: a · x² + b · x + c. Stufe 3: kubisch. */
uebung("ganz", (stufe) => {
  const p = stufe === 3 ? kubisch() : quadratisch(stufe), m = hMethode(p, stelle(stufe === 3 ? 2 : 3)), { s } = m;
  const f1 = textFeld(`f(${s} + h)`, "term-feld"), f2 = textFeld("gekürzter Differenzenquotient", "term-feld"), abl = ratEingabe(`f′(${s})`);
  return {
    schluessel: `${polyText(p)};${s}`,
    inhalt: [absatz(`Berechne f${STRICH}(${s}) mit der h-Methode.`), el("p", { class: "term-gross" }, polyBild(p)),
      el("div", { class: "term-eingabe" }, `f(${s} + h) =`, f1),
      el("div", { class: "term-eingabe" }, bruch(`f(${s} + h) − f(${s})`, "h"), " =", f2),
      el("div", { class: "werte" }, zeile(`f${STRICH}(${s}) =`, abl.element))],
    pruefe() {
      let offen = termPruefen(f1, "5 − 2h + 3h^2");
      if (offen) return offen;
      const e1 = hLesen(f1.value);
      if (!polyGleich(e1, m.fxh)) return { art: "falsch", text: `f(${s} + h) stimmt noch nicht. ${fxhTipp(m, e1)}` };
      offen = termPruefen(f2, "7 + 5h");
      if (offen) return { art: "offen", text: `f(${s} + h) stimmt. Vereinfache jetzt den Differenzenquotienten.` };
      const e2 = hLesen(f2.value);
      if (!polyGleich(e2, m.dq)) return { art: "falsch", text: `f(${s} + h) stimmt. ${dqTipp(m, e2)}` };
      const w = abl.lesen();
      if (!w) return { art: "offen", text: `Die Terme stimmen. Trage jetzt f${STRICH}(${s}) als Zahl ein.` };
      if (!ratGleich(w, m.abl)) return { art: "falsch", text: `Die Terme stimmen. ${ablTipp(m, w)}` };
      return { art: "richtig", text: `Richtig! f${STRICH}(${s}) = ${zt(m.abl)}.` };
    },
    loese() {
      f1.value = hEingabe(m.fxh);
      f2.value = hEingabe(m.dq);
      abl.setzen(m.abl);
      return [`f(${s}) = ${zt(m.fx0)}, also `, bruch(`${hText(m.fxh)} − ${kl(m.fx0)}`, "h"), " = ", bruch(hText(m.zaehler), "h"),
        ` = ${hText(m.dq)}. Für h → 0: f${STRICH}(${s}) = ${zt(m.abl)}.`];
    }
  };
}, DREI_STUFEN);

/* Übung 4: Fehler finden. In genau einer Zeile steckt ein Fehler.
   Stufe 1: a · x². Stufe 2: a · x² + b · x + c (auch Vorzeichenfehler). */
const FEHLER = {
  einsetzen: [1, (m) => `In Zeile 1 wurde f(${m.s} + h) wie f(${m.s}) + h behandelt. Man muss (${m.s} + h) für jedes x einsetzen.`],
  binom: [2, (m) => `In Zeile 2 fehlt beim Ausmultiplizieren von (${m.s} + h)² der mittlere Summand 2ab der binomischen Formel.`],
  vorzeichen: [2, (m) => `In Zeile 2 ist beim Ausmultiplizieren von ${ratGleich(m.p[1], rat(-1)) ? "−" : ratGleich(m.p[1], rat(1)) ? "" : zt(m.p[1]) + " · "}(${m.s} + h) das Vorzeichen des Summanden mit h falsch.`],
  kuerzen: [3, () => "In Zeile 3 wurde nur der erste Summand durch h geteilt. Beim Kürzen wird jeder Summand durch h geteilt."],
  grenzwert: [4, () => "In Zeile 4 wurde h = 1 eingesetzt. Für h → 0 verschwinden die Summanden mit h."]
};
uebung("fehler", (stufe) => {
  const p = quadratisch(stufe), m = hMethode(p, stelle(3));
  const art = wahl(["einsetzen", "binom", "kuerzen", "grenzwert", ...(stufe === 2 ? ["vorzeichen", "binom"] : [])]);
  const [nr, erklaerung] = FEHLER[art];
  const knoepfe = wahlKnoepfe([1, 2, 3, 4].map((i) => ({ text: `Zeile ${i}`, wert: i })));
  return {
    schluessel: `${polyText(p)};${m.s};${art}`,
    nurErsterVersuch: true,
    inhalt: [absatz("Gegeben ist ", polyBild(p), ` mit f(${m.s}) = ${zt(m.fx0)}. In der Rechnung steckt genau ein Fehler. In welcher Zeile?`),
      el("ol", { class: "rechenzeilen" }, ...rechenZeilen(m, art).map((z) => el("li", {}, ...z))),
      knoepfe.element],
    pruefe() {
      const w = knoepfe.wert();
      if (w === null) return { art: "offen", text: "Wähle eine Zeile aus." };
      if (w === nr) return { art: "richtig", text: `Richtig! ${erklaerung(m)} Richtig wäre f${STRICH}(${m.s}) = ${zt(m.abl)}.` };
      return { art: "falsch", text: `In Zeile ${w} ist kein Fehler. Rechne jede Zeile einzeln nach.` };
    },
    loese() {
      knoepfe.setzen(nr);
      return [`${erklaerung(m)} Richtig ist: `, bruch(hText(m.zaehler), "h"), ` = ${hText(m.dq)}, also f${STRICH}(${m.s}) = ${zt(m.abl)}.`];
    }
  };
}, ZWEI_STUFEN);

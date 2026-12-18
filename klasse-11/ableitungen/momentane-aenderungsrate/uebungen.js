/* Seite "Momentane Änderungsrate" */
"use strict";

const ZWEI_STUFEN = 3;
const DREI_STUFEN = [3, 6];

const absatz = (...inhalt) => el("p", {}, ...inhalt);
const zeile = (...inhalt) => el("span", {}, ...inhalt);
const ratDurch = (a, b) => rat(a.z * b.n, a.n * b.z);
const ratMinusRat = (a, b) => ratPlus(a, ratMinus(b));
const STRICH = "′";

// Abbrechende Dezimalzahl genau als Text, z. B. 12,006001 (sonst als Bruch)
function dezimal(r) {
  for (let k = 0; k <= 12; k++) {
    if (10 ** k % r.n) continue;
    const t = String(Math.abs(r.z * (10 ** k / r.n))).padStart(k + 1, "0");
    const ganz = t.slice(0, t.length - k), rest = t.slice(t.length - k).replace(/0+$/, "");
    return (r.z < 0 ? "−" : "") + ganz + (rest ? "," + rest : "");
  }
  return ratText(r);
}

/* ---------- Graphen mit bekannter Ableitung ----------
   { f, abl, schluessel, extrema: [x] } */
function parabel(a, d, e) {
  return { f: (x) => a * (x - d) ** 2 + e, abl: (x) => 2 * a * (x - d), schluessel: `p${a};${d};${e}`, extrema: [d] };
}
function kubisch(h, s, c, e) {
  return {
    f: (x) => s * h / 2 * ((x - c) ** 3 - 3 * (x - c)) + e,
    abl: (x) => s * h / 2 * (3 * (x - c) ** 2 - 3),
    schluessel: `k${h};${s};${c};${e}`, extrema: [c - 1, c + 1]
  };
}
// a · x² + b · x + c mit a = ±1/2 und b = ±1/2 oder ±3/2: ganzzahlige Werte, Steigungen wie 1/2 oder 3/2
function halbeParabel() {
  const a = wahl([0.5, -0.5]), b = wahl([0.5, -0.5, 1.5, -1.5]), c = zufall(-3, 3);
  return { f: (x) => a * x * x + b * x + c, abl: (x) => 2 * a * x + b, schluessel: `h${a};${b};${c}`, extrema: [] };
}
const zufallsParabel = (as) => parabel(wahl(as), zufall(-2, 2), zufall(-3, 3));
const zufallsKubisch = () => kubisch(wahl([1, 2]), wahl([1, -1]), zufall(-2, 2), zufall(-2, 2));
const ganz = (v) => Math.abs(v - Math.round(v)) < 1e-9;

/* ---------- Ausprobieren in der Erklärung ---------- */
const zk = (r) => (r.z < 0 ? `(${dezimal(r)})` : dezimal(r));
const nowrap = (text) => el("span", { class: "nowrap" }, text);

/* Von der Sekante zur Tangente: P(x₀ | f(x₀)) und Q(x₀ + h | f(x₀ + h)), h wird immer kleiner, aber nie 0.
   Der Ausschnitt folgt P nach oben, sodass P und Q(x₀ + 1 | f(x₀ + 1)) immer im Bild sind. */
(function naehernLabor() {
  const ort = document.getElementById("labor-naehern");
  if (!ort) return;
  const p = polyLesen("x^2"), f = (x) => polyWert(p, x), abl = polyAbl(p);
  const X0 = 5, MAX = 6;
  // von klein nach groß, damit der Regler wie ein Zahlenstrahl aussieht: ganz rechts h = 1
  const H = [100000, 10000, 1000, 100, 10, 2, 1].map((n) => rat(1, n));
  let a = 1, hi = H.length - 1, werte = new Map();
  const k = koordinatensystem(MAX, "Graph von f(x) = x² mit einer Sekante durch P und Q. Wird h kleiner, rückt Q näher an P.");
  const ra = regler("Stelle x0 von P", -X0, X0, 0.5, a), rh = regler("h", 0, H.length - 1, 1, hi);
  const oa = el("output"), oh = el("output");
  const kasten = el("input", { type: "checkbox" });
  const rechnung = el("p", { class: "labor-ergebnis" }), tabelle = el("div", { class: "tabelle" }), steigung = el("p", { class: "labor-ergebnis" });
  const g = griffe(k, 2, (i, x) => {
    if (i === 0) setzen(Math.round(x * 2) / 2, hi);
    else {
      // das h aus der Liste, das zur Stelle unter dem Finger passt (links von P: das kleinste h)
      const d = x - a, liste = H.map((h, j) => [Math.abs(ratWert(h) - d), j]);
      setzen(a, d <= 0 ? 0 : liste.sort((u, v) => u[0] - v[0])[0][1]);
    }
  });
  function setzen(neuA, neuH) {
    neuA = Math.max(-X0, Math.min(X0, neuA));
    if (neuA === a && neuH === hi) return;
    if (neuA !== a) werte = new Map();
    a = neuA; hi = neuH;
    zeigen();
  }
  function zeigen() {
    const h = H[hi], A = rat(a * 2, 2), Q = ratPlus(A, h), fa = polyRat(p, A), fq = polyRat(p, Q);
    const dq = ratDurch(ratMinusRat(fq, fa), h), m = polyRat(abl, A);
    werte.set(hi, dq);
    ra.value = a; rh.value = hi;
    oa.textContent = dezimal(A); oh.textContent = dezimal(h);
    // Passen P und der Punkt bei x₀ + 1 nicht ins normale Bild, liegt der Ausschnitt mittig zwischen ihnen.
    const unten = Math.min(f(a), f(a + 1)), oben = Math.max(f(a), f(a + 1));
    k.verschieben(oben > MAX - 0.5 ? (unten + oben) / 2 : 0);
    k.leeren();
    k.kurve(f, "g1");
    const ms = ratWert(dq);
    k.gerade(ms, ratWert(fa) - ms * a, "g2");
    // gestrichelt darüber, damit beide sichtbar bleiben, wenn sie fast gleich sind
    if (kasten.checked) k.gerade(ratWert(m), ratWert(fa) - ratWert(m) * a, "g3 hilfslinie");
    k.punkt(ratWert(Q), ratWert(fq)); k.punkt(a, ratWert(fa));
    const hindernisse = [...kurvenPunkte(k, f), ...kurvenPunkte(k, (x) => ratWert(fa) + ms * (x - a))];
    namenFrei(k, [[a, ratWert(fa), "P"], ...(Math.abs(ratWert(h)) >= 0.5 ? [[ratWert(Q), ratWert(fq), "Q"]] : [])], hindernisse);
    g.setzen(0, a, ratWert(fa)); g.setzen(1, ratWert(Q), ratWert(fq));
    rechnung.replaceChildren(
      nowrap(`P(${dezimal(A)} | ${dezimal(fa)})`), " und ", nowrap(`Q(${dezimal(Q)} | ${dezimal(fq)})`), el("br"),
      bruch(`f(${dezimal(Q)}) − f(${dezimal(A)})`, dezimal(h)), " = ", bruch(`${dezimal(fq)} − ${zk(fa)}`, dezimal(h)), ` = ${dezimal(dq)}`);
    const reihe = [...werte.keys()].sort((u, v) => v - u);
    tabelle.replaceChildren(el("table", { class: "wertetabelle labor-tabelle" },
      el("tr", {}, el("th", { scope: "col" }, "h"), el("th", { scope: "col" }, "Differenzenquotient")),
      ...reihe.map((j) => el("tr", { class: j === hi ? "aktuell" : "" }, el("td", {}, dezimal(H[j])), el("td", {}, dezimal(werte.get(j)))))));
    steigung.replaceChildren(...(kasten.checked ? [`Steigung der Tangente: f${STRICH}(${dezimal(A)}) = ${dezimal(m)}`] : []));
  }
  ra.addEventListener("input", () => setzen(Number(ra.value), hi));
  rh.addEventListener("input", () => setzen(a, Number(rh.value)));
  kasten.addEventListener("change", zeigen);
  ort.append(k.bild, el("div", { class: "regler" }, "x₀", ra, oa, "h", rh, oh), rechnung,
    el("p", { class: "einleitung", style: "text-align:center;margin-bottom:.25rem" }, "Deine Werte:"), tabelle,
    el("label", { class: "schalter" }, kasten, "Tangente zeigen"), steigung);
  zeigen();
})();

/* Steigung der Tangente: P lässt sich auf dem Graphen verschieben. */
(function tangentenLabor() {
  const ort = document.getElementById("labor-tangente");
  if (!ort) return;
  const p = polyLesen("0,5x^2-1"), f = (x) => polyWert(p, x), abl = polyAbl(p);
  let a = -2;
  const k = koordinatensystem(5, "Graph von f(x) = 0,5x² − 1 mit der Tangente in einem Punkt P, der sich verschieben lässt");
  const ra = regler("Stelle x0 von P", -3, 3, 0.5, a), oa = el("output");
  const ergebnis = el("p", { class: "labor-ergebnis" });
  const g = griffe(k, 1, (i, x) => setzen(x));
  function setzen(x) {
    const v = Math.max(-3, Math.min(3, Math.round(x * 2) / 2));
    if (v !== a) { a = v; zeigen(); }
  }
  function zeigen() {
    const A = rat(a * 2, 2), fa = polyRat(p, A), m = polyRat(abl, A);
    ra.value = a; oa.textContent = dezimal(A);
    k.leeren();
    k.kurve(f, "g1");
    tangente(k, f, a, ratWert(m), { breite: 1 });
    g.setzen(0, a, ratWert(fa));
    const satz = m.z > 0 ? "Die Tangente steigt, also steigt auch der Graph an dieser Stelle."
      : m.z < 0 ? "Die Tangente fällt, also fällt auch der Graph an dieser Stelle."
        : "Die Tangente ist waagerecht: P ist der Tiefpunkt.";
    ergebnis.replaceChildren(nowrap(`P(${dezimal(A)} | ${dezimal(fa)})`), el("br"),
      ...(m.z ? [`Steigungsdreieck: 1 nach rechts, ${dezimal(rat(Math.abs(m.z), m.n))} nach ${m.z < 0 ? "unten" : "oben"}`, el("br")] : []),
      el("strong", {}, `f${STRICH}(${dezimal(A)}) = ${dezimal(m)}`), el("br"), satz);
  }
  ra.addEventListener("input", () => setzen(Number(ra.value)));
  ort.append(k.bild, el("div", { class: "regler" }, "x₀", ra, oa), ergebnis);
  zeigen();
})();

/* Übung 1: Steigung der Tangente ablesen.
   Stufe 1: ganzzahlige Steigungen. Stufe 2: Steigungen wie 1/2 oder −3/2. */
uebung("tangente", (stufe) => {
  let g, a;
  for (;;) {
    g = stufe === 1 ? zufallsParabel([1, -1, 0.5, -0.5])
      : Math.random() < 0.7 ? halbeParabel() : kubisch(1, wahl([1, -1]), zufall(-2, 2), zufall(-2, 2));
    const stellen = [];
    for (let x = -3; x <= 3; x++) {
      const y = g.f(x), m = g.abl(x);
      if (!ganz(y) || Math.abs(y) > 4 || Math.abs(m) > 3) continue;
      if (stufe === 1 ? !ganz(m) : ganz(m)) continue;
      // waagerechte Tangenten nur selten
      if (m === 0 && Math.random() < 0.8) continue;
      stellen.push(x);
    }
    if (stellen.length) { a = wahl(stellen); break; }
  }
  const ya = Math.round(g.f(a)), m = g.abl(a), M = rat(Math.round(m * 2), 2);
  const k = koordinatensystem(5, `Graph einer Funktion f mit der Tangente im Punkt P(${zahlKurz(a)} | ${zahlKurz(ya)})`);
  k.kurve(g.f, "g1");
  tangente(k, g.f, a, m, { dreieck: false });
  const feld = ratEingabe(`f${STRICH}(${a})`);
  return {
    schluessel: `${g.schluessel};${a}`,
    inhalt: [absatz(`Die grüne Gerade ist die Tangente an den Graphen von f im Punkt P. Bestimme f${STRICH}(${zahlKurz(a)}).`), k.bild,
      el("div", { class: "werte" }, zeile(`f${STRICH}(${zahlKurz(a)}) =`, feld.element))],
    pruefe() {
      const e = feld.lesen();
      if (!e) return { art: "offen", text: "Gib eine Zahl ein, z. B. 2, −1,5 oder 1/2." };
      if (ratGleich(e, M)) return { art: "richtig", text: `Richtig! Die Tangente hat die Steigung ${dezimal(M)}.` };
      if (ratWert(e) === ya && ya !== m) return { art: "falsch", text: `${zahlKurz(ya)} ist der y-Wert von P, also f(${zahlKurz(a)}). Gesucht ist die Steigung der Tangente.` };
      if (M.z && ratGleich(e, ratMinus(M))) return { art: "falsch", text: "Das Vorzeichen stimmt nicht. Fällt die Tangente von links nach rechts, ist die Steigung negativ." };
      if (M.z && ratGleich(e, ratDurch(rat(1), M))) return { art: "falsch", text: "Du hast den Bruch umgedreht: Steigung = Änderung nach oben oder unten geteilt durch die Änderung nach rechts." };
      return { art: "falsch", text: "Lege ein Steigungsdreieck an die Tangente: Gehe von P aus nach rechts bis zu einem Gitterpunkt auf der Tangente und zähle, wie weit es nach oben oder unten geht." };
    },
    loese() {
      feld.setzen(M);
      tangente(k, g.f, a, m, { name: "" });
      return [`Das Steigungsdreieck an der Tangente ergibt f${STRICH}(${zahlKurz(a)}) = ${dezimal(M)}.`];
    }
  };
}, ZWEI_STUFEN);

/* ---------- Übung 2: Annähern mit Differenzenquotienten ---------- */
function zufallsPolynom() {
  const art = wahl(["quadrat", "quadrat", "kubisch"]);
  if (art === "quadrat") return [rat(zufall(-3, 3)), rat(zufall(-4, 4)), rat(wahl([1, 2, 3, -1, -2]))];
  return [rat(zufall(-3, 3)), rat(wahl([0, 0, -1, 2, -3])), rat(0), rat(wahl([1, -1]))];
}
const quotient = (p, x0, h) => ratDurch(ratMinusRat(polyRat(p, ratPlus(x0, h)), polyRat(p, x0)), h);
const H = { "1": rat(1), "0,1": rat(1, 10), "0,01": rat(1, 100), "0,001": rat(1, 1000) };

/* Stufe 1: Tabelle mit h > 0, Grenzwert schätzen. Stufe 2: h von beiden Seiten.
   Stufe 3: Einen Differenzenquotienten selbst berechnen und dann schätzen. */
uebung("naehern", (stufe) => {
  const p = zufallsPolynom(), x0 = rat(zufall(-2, 2));
  const abl = polyRat(polyAbl(p), x0), fx0 = polyRat(p, x0);
  const hs = stufe === 1 ? ["1", "0,1", "0,01", "0,001"].map((t) => H[t])
    : stufe === 2 ? [rat(-1, 10), rat(-1, 100), rat(-1, 1000), rat(1, 1000), rat(1, 100), rat(1, 10)]
      : [rat(1, 100), rat(1, 1000)];
  const werte = hs.map((h) => quotient(p, x0, h));
  const s = dezimal(x0), name = `f${STRICH}(${s})`;
  const tabelle = (hListe, qListe) => el("div", { class: "tabelle" }, el("table", { class: "wertetabelle" },
    el("tr", {}, el("th", { scope: "row" }, "h"), ...hListe.map((h) => el("td", {}, typeof h === "string" ? h : dezimal(h)))),
    el("tr", {}, el("th", { scope: "row" }, "Differenzenquotient"), ...qListe.map((q) => el("td", {}, typeof q === "string" ? q : dezimal(q))))));
  const schaetzung = ratEingabe(name);
  const inhalt = [absatz("Gegeben ist ", polyBild(p), `. Die Tabelle zeigt Differenzenquotienten `, bruch(`f(${s} + h) − f(${s})`, "h"), ` für verschiedene h.`)];
  let eigen = null, q01 = null, f01 = null;
  if (stufe === 3) {
    const x1 = ratPlus(x0, rat(1, 10));
    f01 = polyRat(p, x1); q01 = quotient(p, x0, rat(1, 10));
    eigen = ratEingabe("Differenzenquotient für h = 0,1");
    inhalt.push(absatz(`Es ist f(${s}) = ${dezimal(fx0)} und f(${dezimal(x1)}) = ${dezimal(f01)}.`),
      tabelle(["0,1", ...hs], ["?", ...werte]),
      el("div", { class: "werte" }, zeile("Differenzenquotient für h = 0,1:", eigen.element)));
  } else inhalt.push(tabelle(hs, werte));
  inhalt.push(absatz(`Schätze damit die momentane Änderungsrate ${name}.`), el("div", { class: "werte" }, zeile(`${name} =`, schaetzung.element)));
  return {
    schluessel: `${polyText(p)};${s}`,
    inhalt,
    pruefe() {
      if (eigen) {
        const e = eigen.lesen();
        if (!e) return { art: "offen", text: "Trage den Differenzenquotienten für h = 0,1 als Zahl ein." };
        if (!ratGleich(e, q01)) {
          const dy = ratMinusRat(f01, fx0);
          if (ratGleich(e, dy)) return { art: "falsch", text: "Das ist nur die Differenz f(x₀ + h) − f(x₀). Teile sie noch durch h = 0,1." };
          if (ratGleich(e, ratMinus(q01))) return { art: "falsch", text: "Das Vorzeichen des Differenzenquotienten stimmt nicht. Rechne f(x₀ + h) − f(x₀), also den rechten Wert minus den linken." };
          return { art: "falsch", text: "Prüfe den Differenzenquotienten: Bilde die Differenz der beiden Funktionswerte und teile durch 0,1. Durch 0,1 teilen heißt mit 10 malnehmen." };
        }
      }
      const e = schaetzung.lesen();
      if (!e) return { art: "offen", text: `Trage für ${name} eine Zahl ein.` };
      if (ratGleich(e, abl)) return { art: "richtig", text: `Richtig! Die Differenzenquotienten nähern sich ${dezimal(abl)}, also ${name} = ${dezimal(abl)}.` };
      if (werte.some((w) => ratGleich(w, e))) return { art: "falsch", text: "Das ist ein Wert aus der Tabelle, also nur eine Näherung. Gesucht ist die Zahl, der sich die Werte immer mehr nähern, wenn h gegen 0 geht." };
      if (ratGleich(e, fx0) && !ratGleich(fx0, abl)) return { art: "falsch", text: `Das ist der Funktionswert f(${s}). Gesucht ist die momentane Änderungsrate.` };
      return { art: "falsch", text: "Schau, welcher Zahl sich die Differenzenquotienten nähern, wenn h immer kleiner wird. Die Stellen hinter dem Komma, die sich ändern, werden immer kleiner." };
    },
    loese() {
      schaetzung.setzen(abl);
      if (eigen) eigen.setzen(q01);
      return [...(eigen ? [`Für h = 0,1: `, bruch(`${dezimal(f01)} − ${fx0.z < 0 ? `(${dezimal(fx0)})` : dezimal(fx0)}`, "0,1"), ` = ${dezimal(q01)}. `] : []),
        `Die Werte nähern sich ${dezimal(abl)}, also ${name} = ${dezimal(abl)}.`];
    }
  };
}, DREI_STUFEN);

/* ---------- Übung 3: Im Sachzusammenhang deuten ---------- */
const betrag = (v) => String(Math.abs(v)).replace(".", ",");
const LAGEN = [
  {
    name: "pflanze", F: "h", start: 0, nurPositiv: true,
    text: "h(t) ist die Höhe einer Sonnenblume in cm, t Wochen nach dem Einpflanzen.",
    zeiten: [2, 3, 4, 5, 6, 7, 8], raten: [2, 3, 4, 5, 6, 8, 9, 12], werte: [20, 25, 30, 40, 45, 60, 75, 90],
    zeit: (t) => `Nach ${t} Wochen`,
    wert: (v) => `ist die Sonnenblume ${betrag(v)} cm hoch`,
    momentan: (r) => `wächst die Sonnenblume gerade mit ${betrag(r)} cm pro Woche`,
    mittel: (a, b, r) => `Zwischen Woche ${a} und Woche ${b} wächst die Sonnenblume im Mittel um ${betrag(r)} cm pro Woche.`
  },
  {
    name: "temperatur", F: "T", start: 6,
    text: "T(t) ist die Temperatur in °C um t Uhr an einem Sommertag.",
    zeiten: [8, 9, 10, 11, 15, 16, 17, 18], raten: [1, 2, 3, 4, -1, -2, -3], werte: [12, 15, 18, 21, 24, 27],
    // vormittags wird es wärmer, nachmittags kühler
    rateBei: (t) => (t <= 12 ? wahl([1, 2, 3, 4]) : wahl([-1, -2, -3])),
    zeit: (t) => `Um ${t} Uhr`,
    wert: (v) => `beträgt die Temperatur ${betrag(v)} °C`,
    momentan: (r) => `${r > 0 ? "steigt" : "sinkt"} die Temperatur gerade um ${betrag(r)} °C pro Stunde`,
    mittel: (a, b, r) => `Zwischen ${a} Uhr und ${b} Uhr ${r > 0 ? "steigt" : "sinkt"} die Temperatur im Mittel um ${betrag(r)} °C pro Stunde.`
  },
  {
    name: "becken", F: "V", start: 0,
    text: "V(t) ist die Wassermenge in einem Becken in Litern, t Minuten nach Beginn der Messung.",
    zeiten: [2, 3, 4, 5, 6, 8, 10], raten: [5, 10, 15, 20, 30, -5, -10, -20], werte: [100, 150, 200, 250, 300, 400],
    zeit: (t) => `Nach ${t} Minuten`,
    wert: (v) => `sind ${betrag(v)} Liter Wasser im Becken`,
    momentan: (r) => `fließen gerade ${betrag(r)} Liter pro Minute ${r > 0 ? "zu" : "ab"}`,
    mittel: (a, b, r) => `Zwischen Minute ${a} und Minute ${b} fließen im Mittel ${betrag(r)} Liter pro Minute ${r > 0 ? "zu" : "ab"}.`
  },
  {
    name: "ballon", F: "s", start: 0,
    text: "s(t) ist die Höhe eines Heißluftballons in Metern, t Minuten nach dem Start.",
    zeiten: [2, 4, 5, 6, 10, 15, 20], raten: [10, 20, 25, 30, 40, -10, -15, -20], werte: [100, 150, 200, 300, 450, 600],
    // kurz nach dem Start steigt der Ballon
    rateBei: (t) => (t <= 6 ? wahl([10, 20, 25, 30, 40]) : wahl([10, 20, 30, -10, -15, -20])),
    zeit: (t) => `Nach ${t} Minuten`,
    wert: (v) => `ist der Ballon ${betrag(v)} m hoch`,
    momentan: (r) => `${r > 0 ? "steigt" : "sinkt"} der Ballon gerade mit ${betrag(r)} m pro Minute`,
    mittel: (a, b, r) => `Zwischen Minute ${a} und Minute ${b} ${r > 0 ? "steigt" : "sinkt"} der Ballon im Mittel mit ${betrag(r)} m pro Minute.`
  }
];
const satz = (lage, t, klausel) => `${lage.zeit(t)} ${klausel}.`;

// Aussage und Antwortmöglichkeiten. art: "abl" (f′(a) = r), "wert" (f(a) = v) oder "mittel"
function deutungsAufgabe(lage, art) {
  const a = wahl(lage.zeiten);
  const r = lage.rateBei ? lage.rateBei(a) : wahl(lage.raten), v = wahl(lage.werte);
  const F = lage.F;
  const darfZeit = (z) => z > 0 && Number.isInteger(z) && z !== a && (lage.name !== "temperatur" || z <= 23);
  let gegeben, richtig, falsch;
  if (art === "abl") {
    gegeben = [`${F}${STRICH}(${a}) = ${zahlKurz(r)}`];
    richtig = satz(lage, a, lage.momentan(r));
    falsch = [r > 0 ? satz(lage, a, lage.wert(r)) : null, lage.mittel(lage.start, a, r),
      darfZeit(r) ? satz(lage, r, lage.momentan(a)) : null, lage.nurPositiv ? null : satz(lage, a, lage.momentan(-r))];
  } else if (art === "wert") {
    gegeben = [`${F}(${a}) = ${zahlKurz(v)}`];
    richtig = satz(lage, a, lage.wert(v));
    falsch = [satz(lage, a, lage.momentan(v)), lage.mittel(lage.start, a, v), darfZeit(v) ? satz(lage, v, lage.wert(a)) : null];
  } else {
    const b = wahl(lage.zeiten.filter((z) => z > a));
    if (b === undefined) return null;
    gegeben = [bruch(`${F}(${b}) − ${F}(${a})`, `${b} − ${a}`), ` = ${zahlKurz(r)}`];
    richtig = lage.mittel(a, b, r);
    falsch = [satz(lage, a, lage.momentan(r)), satz(lage, b, lage.momentan(r)), r > 0 ? satz(lage, b, lage.wert(r)) : null,
      lage.nurPositiv ? null : lage.mittel(a, b, -r)];
  }
  const andere = [...new Set(falsch.filter((t) => t && t !== richtig))];
  if (andere.length < 2) return null;
  return { gegeben, richtig, optionen: mischen([richtig, ...mischen(andere).slice(0, 3)]), schluessel: `${lage.name};${art};${a};${r};${v}` };
}

/* Stufe 1: Was bedeutet f′(a) = r? Stufe 2: auch f(a) = v und durchschnittliche Änderungsraten. */
uebung("deuten", (stufe) => {
  let lage, t;
  for (;;) {
    lage = wahl(LAGEN);
    t = deutungsAufgabe(lage, stufe === 1 ? "abl" : wahl(["abl", "wert", "mittel", "mittel"]));
    if (t) break;
  }
  const knoepfe = wahlKnoepfe(t.optionen.map((o) => ({ wert: o, text: o })));
  knoepfe.element.classList.add("terme", "saetze");
  return {
    schluessel: t.schluessel,
    inhalt: [absatz(lage.text), absatz("Was bedeutet ", el("strong", {}, ...t.gegeben), "?"), knoepfe.element],
    pruefe() {
      const w = knoepfe.wert();
      if (w === null) return { art: "offen", text: "Wähle eine Antwort aus." };
      if (w === t.richtig) return { art: "richtig", text: "Richtig!" };
      // m: momentan ("gerade"), d: durchschnittlich ("im Mittel"), w: Funktionswert
      const art = (x) => (/gerade/.test(x) ? "m" : /im Mittel/.test(x) ? "d" : "w");
      const soll = art(t.richtig), ist = art(w);
      const tipp = soll === ist ? `Die Art stimmt. Prüfe Zeitpunkt und Vorzeichen: In der Klammer steht die Zeit, rechts vom Gleichheitszeichen das Ergebnis.`
        : soll === "m" ? `Mit Strich ist ${lage.F}${STRICH} eine momentane Änderungsrate: wie schnell sich etwas genau zu diesem Zeitpunkt ändert.`
          : soll === "w" ? `Ohne Strich ist ${lage.F}(…) ein Funktionswert: wie viel es zu diesem Zeitpunkt ist, nicht wie schnell es sich ändert.`
            : "Der Bruch ist ein Differenzenquotient, also eine durchschnittliche Änderungsrate über einen Zeitraum.";
      return { art: "falsch", text: tipp };
    },
    loese() { knoepfe.setzen(t.richtig); return [t.richtig]; }
  };
}, ZWEI_STUFEN);

/* ---------- Übung 4: Steigt oder fällt der Graph? ----------
   Stufe 1: benannte Punkte, Vorzeichen in Worten. Stufe 2: Schreibweise mit f′ und Vergleiche. */
function vergleichsAufgabe(stufe) {
  const g = Math.random() < 0.6 ? zufallsKubisch() : zufallsParabel([1, -1, 0.5, -0.5]);
  const stellen = [];
  for (let x = -4; x <= 4; x++) if (Math.abs(g.f(x)) <= 4.3) stellen.push(x);
  if (stellen.length < 3) return null;
  // Extremstellen bevorzugt, weil dort f′ = 0 ist
  const ext = g.extrema.filter((x) => stellen.includes(x));
  let auswahl = mischen(stellen).slice(0, 3);
  if (ext.length && Math.random() < 0.7 && !auswahl.includes(ext[0])) auswahl[0] = wahl(ext);
  auswahl = [...new Set(auswahl)].sort((p, q) => p - q);
  if (auswahl.length < 3) return null;
  const m = (x) => Math.round(g.abl(x) * 1000) / 1000;
  const wort = (v) => (v > 0 ? "positiv" : v < 0 ? "negativ" : "null");
  const aussagen = [];
  if (stufe === 1) {
    const namen = ["A", "B", "C"];
    auswahl.forEach((x, i) => {
      const behauptet = wahl([1, -1, 0]);
      aussagen.push([`In ${namen[i]} ist die momentane Änderungsrate ${wort(behauptet)}.`, Math.sign(m(x)) === behauptet]);
    });
  } else {
    const [p, q, r] = mischen(auswahl);
    const zeichen = wahl([">", "<", "="]);
    const wahr = { ">": m(p) > 0, "<": m(p) < 0, "=": m(p) === 0 }[zeichen];
    aussagen.push([`f${STRICH}(${zahlKurz(p)}) ${zeichen} 0`, wahr]);
    if (Math.abs(m(q) - m(r)) >= 1) aussagen.push([`f${STRICH}(${zahlKurz(q)}) > f${STRICH}(${zahlKurz(r)})`, m(q) > m(r)]);
    else return null;
    const gross = wahl([true, false]);
    aussagen.push([`f${STRICH}(${zahlKurz(r)}) ${gross ? ">" : "<"} 0`, gross ? m(r) > 0 : m(r) < 0]);
  }
  if (!aussagen.some((x) => x[1]) || !aussagen.some((x) => !x[1])) return null;
  return { g, auswahl, aussagen: mischen(aussagen), m };
}
uebung("vergleich", (stufe) => {
  let t;
  for (;;) { t = vergleichsAufgabe(stufe); if (t) break; }
  const { g, auswahl, m } = t;
  const k = koordinatensystem(5, "Graph einer Funktion f");
  k.kurve(g.f, "g1");
  if (stufe === 1) {
    auswahl.forEach((x) => k.punkt(x, g.f(x)));
    namenFrei(k, auswahl.map((x, i) => [x, g.f(x), "ABC"[i]]), kurvenPunkte(k, g.f));
  }
  const karten = auswahlKarten(t.aussagen.map(([text, w]) => ({ inhalt: [text], richtig: w })), "aussagen");
  return {
    schluessel: g.schluessel + t.aussagen.map((a) => a[0]).join(),
    inhalt: [absatz("Wähle alle Aussagen, die stimmen."), k.bild, karten.element],
    pruefe() {
      const v = karten.vergleichen();
      if (v.leer) return { art: "offen", text: "Wähle mindestens eine Aussage aus." };
      if (v.zuviel) return { art: "falsch", text: "Mindestens eine ausgewählte Aussage stimmt nicht. Stell dir an der Stelle die Tangente vor: Steigt sie, fällt sie oder ist sie waagerecht? Je steiler, desto größer der Betrag." };
      if (v.fehlt) return { art: "falsch", text: "Bisher stimmt alles, aber es fehlt noch mindestens eine Aussage." };
      return { art: "richtig", text: "Richtig!" };
    },
    loese() {
      karten.loese();
      auswahl.forEach((x) => tangente(k, g.f, x, g.abl(x), { name: "", dreieck: false }));
      return [auswahl.map((x, i) => `${stufe === 1 ? "ABC"[i] + ": " : ""}f${STRICH}(${zahlKurz(x)}) = ${zahlKurz(m(x))}`).join("; ") + ". Die Tangenten sind eingezeichnet."];
    }
  };
}, ZWEI_STUFEN);

/* Koordinatensystem und lineare Funktionen.
   Wird nur auf Seiten eingebunden, die Graphen brauchen (nach script.js).
   Zahlen für Steigung und Achsenabschnitt sind Brüche { z, n } mit n > 0. */
"use strict";

/* ---------- Rechnen mit Brüchen ---------- */
function rat(z, n = 1) {
  if (n < 0) { z = -z; n = -n; }
  const t = ggt(Math.abs(z), n) || 1;
  return { z: z / t, n: n / t };
}
const ratWert = (r) => r.z / r.n;
const ratGleich = (a, b) => a.z * b.n === b.z * a.n;
const ratMinus = (r) => rat(-r.z, r.n);
const ratMal = (a, b) => rat(a.z * b.z, a.n * b.n);
const ratPlus = (a, b) => rat(a.z * b.n + b.z * a.n, a.n * b.n);
// Funktionswert f(x) = m · x + b
const fVon = (m, b, x) => ratPlus(ratMal(m, x), b);
const ratText = (r) => (r.z < 0 ? "−" : "") + Math.abs(r.z) + (r.n === 1 ? "" : "/" + r.n);

// "3", "-2", "1/2", "0,5" → { z, n } oder null
function ratLesen(text) {
  const t = text.trim().replace(/[−–]/g, "-").replace(/\s/g, "");
  let m;
  if ((m = /^([+-]?\d+)$/.exec(t))) return rat(Number(m[1]));
  if ((m = /^([+-]?\d+)\/(\d+)$/.exec(t))) return Number(m[2]) ? rat(Number(m[1]), Number(m[2])) : null;
  if ((m = /^([+-]?)(\d+)[.,](\d+)$/.exec(t))) {
    const z = Number(m[2] + m[3]);
    return rat(m[1] === "-" ? -z : z, 10 ** m[3].length);
  }
  return null;
}

// Zahl mit Bruchstrich und Vorzeichen
function ratBild(r) {
  const betrag = r.n === 1 ? String(Math.abs(r.z)) : bruch(Math.abs(r.z), r.n);
  return el("span", { class: "rat" }, ...(r.z < 0 ? ["−"] : []), betrag);
}

/* Term einer linearen Funktion. umgestellt: b steht vorn, z. B. f(x) = 3 − 2x */
function termBild(m, b, umgestellt = false) {
  const betragX = (r) => {
    const a = rat(Math.abs(r.z), r.n);
    return a.z === 1 && a.n === 1 ? ["x"] : [a.n === 1 ? String(a.z) : bruch(a.z, a.n), "x"];
  };
  const betrag = (r) => (r.n === 1 ? [String(Math.abs(r.z))] : [bruch(Math.abs(r.z), r.n)]);
  const teile = ["f(x) = "];
  const vorn = (r, t) => { if (r.z < 0) teile.push("−"); teile.push(...t); };
  const hinten = (r, t) => teile.push(r.z < 0 ? " − " : " + ", ...t);
  if (m.z === 0) vorn(b, betrag(b));
  else if (b.z === 0) vorn(m, betragX(m));
  else if (umgestellt) { vorn(b, betrag(b)); hinten(m, betragX(m)); }
  else { vorn(m, betragX(m)); hinten(b, betrag(b)); }
  return el("span", { class: "term" }, ...teile);
}

/* ---------- Eingaben ---------- */
// Textfeld mit normaler Tastatur, weil Zifferntastaturen oft kein Minus haben
function textFeld(name, klasse = "") {
  return el("input", { type: "text", class: klasse, autocomplete: "off", autocapitalize: "off",
    autocorrect: "off", spellcheck: "false", "aria-label": name });
}

/* Zahl mit Vorzeichen. alsBruch: Felder für Zähler und Nenner, ein Minus gehört in eines davon.
   lesen() liefert { z, n } oder null. */
function ratEingabe(name, alsBruch = false) {
  if (!alsBruch) {
    const feld = textFeld(name);
    return { element: el("span", { class: "rat-eingabe" }, feld), lesen: () => ratLesen(feld.value), setzen(r) { feld.value = ratText(r); } };
  }
  const zaehler = textFeld(`Zähler von ${name}`), nenner = textFeld(`Nenner von ${name}`);
  return {
    element: el("span", { class: "rat-eingabe" },
      el("span", { class: "bruch-eingabe" }, zaehler, el("span", { class: "strich" }), nenner)),
    lesen() {
      const z = ratLesen(zaehler.value), n = ratLesen(nenner.value);
      if (!z || !n || z.n !== 1 || n.n !== 1 || n.z === 0) return null;
      return rat(z.z, n.z);
    },
    setzen(r) { zaehler.value = String(r.z).replace("-", "−"); nenner.value = r.n; }
  };
}

/* Liest einen Term wie "-2x+3", "3 - 0,5x" oder "1/2 x". Liefert { m, b } oder null. */
function termLesen(text) {
  const t = text.toLowerCase().replace(/[−–]/g, "-").replace(/[\s*·()]/g, "")
    .replace(/^(fx|y)=/, "").replace(/\+-/g, "-").replace(/--/g, "+");
  if (!/^[+-]?[^+-]+([+-][^+-]+)*$/.test(t)) return null;
  const plus = (p, q) => rat(p.z * q.n + q.z * p.n, p.n * q.n);
  let m = rat(0), b = rat(0);
  for (const teil of t.match(/[+-]?[^+-]+/g)) {
    const mitX = /^([+-]?)([\d.,/]*)x(?:\/(\d+))?$/.exec(teil);
    if (mitX) {
      const r = ratLesen(mitX[1] + (mitX[2] || "1"));
      const durch = mitX[3] === undefined ? 1 : Number(mitX[3]);
      if (!r || durch === 0) return null;
      m = plus(m, rat(r.z, r.n * durch));
    } else {
      const r = ratLesen(teil);
      if (!r) return null;
      b = plus(b, r);
    }
  }
  return { m, b };
}

// Dezimalzahl, wenn sie abbricht, sonst Bruch
function ratDezimalText(r) {
  const t = String(Math.abs(ratWert(r)));
  return t.length <= 5 ? (r.z < 0 ? "−" : "") + t.replace(".", ",") : ratText(r);
}

// Rechte Seite des Terms als Text mit Dezimalzahlen, z. B. "−0,5x + 3"
function termText(m, b) {
  const betrag = ratDezimalText(rat(Math.abs(m.z), m.n));
  const x = m.z === 0 ? "" : (m.z < 0 ? "−" : "") + (betrag === "1" ? "" : betrag) + "x";
  if (!x) return ratDezimalText(b);
  return b.z === 0 ? x : `${x} ${b.z < 0 ? "−" : "+"} ${ratDezimalText(rat(Math.abs(b.z), b.n))}`;
}

// Eingabe für einen ganzen Term f(x) = ...
function termEingabe() {
  const feld = textFeld("Term", "term-feld");
  return {
    element: el("div", { class: "term-eingabe" }, "f(x) =", feld),
    leer: () => feld.value.trim() === "",
    lesen: () => termLesen(feld.value),
    setzen(m, b) { feld.value = termText(m, b); }
  };
}

/* ---------- Koordinatensystem ---------- */
const EINHEIT = 40;
// Zahl mit Komma und echtem Minus, höchstens drei Nachkommastellen, z. B. "−1,5"
const zahlKurz = (v) => String(+v.toFixed(3)).replace(".", ",").replace("-", "−");

/* Koordinatensystem von −max bis max. Liefert Funktionen zum Zeichnen.
   verschieben(my) zeigt in y-Richtung den Ausschnitt von my − max bis my + max (x bleibt von −max bis max). */
function koordinatensystem(max = 6, beschreibung = "Koordinatensystem") {
  const mitte = (max + 0.6) * EINHEIT, breite = 2 * mitte;
  let my = 0;
  const X = (x) => +(mitte + x * EINHEIT).toFixed(2);
  const Y = (y) => +(mitte - (y - my) * EINHEIT).toFixed(2);
  const bild = svg("svg", { viewBox: `0 0 ${breite} ${breite}`, class: "koordinaten", role: "img", "aria-label": beschreibung });
  const hintergrund = svg("g", {});
  bild.append(hintergrund);
  const zahl = (i) => String(i).replace("-", "−");
  function hintergrundZeichnen() {
    hintergrund.replaceChildren();
    const unten = my - max, oben = my + max, xAchse = Math.abs(my) <= max + 1e-9;
    for (let i = -max; i <= max; i++) hintergrund.append(svg("path", { class: "gitter", d: `M${X(i)} ${Y(oben)} V${Y(unten)}` }));
    for (let i = Math.ceil(unten - 1e-9); i <= oben + 1e-9; i++) hintergrund.append(svg("path", { class: "gitter", d: `M${X(-max)} ${Y(i)} H${X(max)}` }));
    hintergrund.append(
      svg("path", { class: "achse", d: `M${X(0)} ${Y(unten)} V3 m-6 9 l6 -9 l6 9` }),
      svg("text", { x: X(0) + 16, y: 14, class: "achsenname" }, "y"));
    if (xAchse) hintergrund.append(
      svg("path", { class: "achse", d: `M${X(-max)} ${Y(0)} H${breite - 3} m-9 -6 l9 6 l-9 6` }),
      svg("text", { x: breite - 10, y: Y(0) - 12, class: "achsenname" }, "x"),
      svg("text", { x: X(0) - 9, y: Y(0) + 18, class: "zahl-y" }, "0"));
    // Liegt die x-Achse außerhalb, stehen ihre Zahlen am unteren Rand.
    const zahlenY = xAchse ? Y(0) + 18 : Y(unten) + 18;
    for (let i = -max; i <= max; i++) if (i !== 0) hintergrund.append(svg("text", { x: X(i), y: zahlenY }, zahl(i)));
    for (let i = Math.ceil(unten - 1e-9); i <= oben + 1e-9; i++) {
      if (i !== 0) hintergrund.append(svg("text", { x: X(0) - 9, y: Y(i) + 5, class: "zahl-y" }, zahl(i)));
    }
  }
  hintergrundZeichnen();
  // Alles, was gezeichnet wird, endet am Rand des Koordinatensystems.
  const clipId = "rand" + Math.random().toString(36).slice(2, 9);
  const rand = (max + 0.45) * EINHEIT;
  bild.append(svg("defs", {}, svg("clipPath", { id: clipId },
    svg("rect", { x: mitte - rand, y: mitte - rand, width: 2 * rand, height: 2 * rand }))));
  const ebene = svg("g", { "clip-path": `url(#${clipId})` });
  bild.append(ebene);
  const dazu = (e) => { ebene.append(e); return e; };

  /* Gerade durch den Rand begrenzt. klasse z. B. "g1" für die Farbe */
  function gerade(m, b, klasse = "", name = "") {
    const r = max + 0.4;
    let xs = [-r, r];
    if (m !== 0) {
      const a = (my - r - b) / m, c = (my + r - b) / m;
      xs = [Math.max(-r, Math.min(a, c)), Math.min(r, Math.max(a, c))];
    }
    const [x1, x2] = xs;
    const g = svg("g", { class: "gerade " + klasse },
      svg("path", { d: `M${X(x1)} ${Y(m * x1 + b)} L${X(x2)} ${Y(m * x2 + b)}` }));
    if (name) {
      // Beschriftung am rechten Ende, etwas neben der Geraden
      const x = x2 - 0.55, y = m * x + b;
      const l = Math.hypot(m, 1), s = m > 0 ? 1 : -1;
      const nx = (-m / l) * 0.45 * s * (m > 0 ? 1 : -1), ny = (1 / l) * 0.45;
      g.append(svg("text", { x: X(x + nx), y: Y(y + ny) + 6 }, name));
    }
    return dazu(g);
  }
  function punkt(x, y, klasse = "") {
    return dazu(svg("circle", { class: "punkt " + klasse, cx: X(x), cy: Y(y), r: 6 }));
  }
  /* Steigungsdreieck ab (x, y): dx nach rechts, dann dy nach oben oder unten.
     beschriftet: Zahlen an den Seiten */
  function dreieck(x, y, dx, dy, beschriftet = true) {
    const g = svg("g", { class: "dreieck" },
      svg("path", { d: `M${X(x)} ${Y(y)} H${X(x + dx)} V${Y(y + dy)}` }));
    if (beschriftet) {
      g.append(
        svg("text", { x: X(x + dx / 2), y: Y(y) + (dy >= 0 ? 18 : -8) }, zahlKurz(dx)),
        svg("text", { x: X(x + dx) + 8, y: Y(y + dy / 2) + 6, class: "seite" }, zahlKurz(dy)));
    }
    return dazu(g);
  }
  /* Parabel y = a · (x − d)² + e, am Rand abgeschnitten. Beschriftung am Scheitelpunkt. */
  function parabel(a, klasse = "", name = "", d = 0, e = 0) {
    const r = max + 0.4;
    const f = (x) => a * (x - d) ** 2 + e;
    let pfad = "", vorher = false, marke = null;
    for (let i = 0; i <= 400; i++) {
      const x = -r + (2 * r * i) / 400, y = f(x);
      const drin = Math.abs(y - my) <= r;
      if (drin) pfad += `${vorher ? " L" : " M"}${X(x)} ${Y(y)}`;
      // Beschriftung am rechten Ast, etwas unterhalb des Randes
      if (x >= d && Math.abs(y - my) <= r - 1.4 && x <= max - 0.6) marke = [x, y];
      vorher = drin;
    }
    const g = svg("g", { class: "gerade " + klasse }, svg("path", { d: pfad.trim() }));
    if (name) {
      // Am Scheitelpunkt (unterhalb bei nach oben geöffnet), sonst am rechten Ast
      if (Math.abs(d) <= max && Math.abs(e - my) <= max - 0.8) g.append(svg("text", { x: X(d + 0.4), y: Y(e) + (a > 0 ? 26 : -12) }, name));
      else if (marke) g.append(svg("text", { x: X(marke[0] + 0.45), y: Y(marke[1]) + 6 }, name));
    }
    return dazu(g);
  }
  /* Beliebige Kurve y = f(x). Sprünge (z. B. an Polstellen) werden nicht verbunden.
     name steht bei x = nameX (sonst am rechten Rand). */
  function kurve(f, klasse = "", name = "", nameX = null) {
    const r = max + 0.4;
    let pfad = "", vorher = null;
    for (let i = 0; i <= 800; i++) {
      const x = -r + (2 * r * i) / 800, y = f(x);
      const drin = Number.isFinite(y) && Math.abs(y - my) <= r + 2;
      const sprung = vorher && drin && Math.abs(y - vorher[1]) > r;
      if (drin) pfad += `${vorher && !sprung ? " L" : " M"}${X(x)} ${Y(Math.max(my - r - 2, Math.min(my + r + 2, y)))}`;
      vorher = drin ? [x, y] : null;
    }
    const g = svg("g", { class: "gerade kurve " + klasse }, svg("path", { d: pfad.trim() }));
    if (name) {
      // Ab der gewünschten Stelle abwechselnd links und rechts suchen, bis die Kurve gut im Bild ist
      const start = nameX ?? max - 0.5;
      const passt = (v) => Math.abs(v) > 0.1 && v > -max + 0.2 && v < max - 0.2 && Number.isFinite(f(v)) && Math.abs(f(v) - my) <= max - 0.3;
      let x = start;
      for (let s = 0; s <= 2 * max && !passt(x); s += 0.05) x = passt(start - s) ? start - s : start + s;
      const y = f(x);
      if (Number.isFinite(y) && Math.abs(y - my) <= max) g.append(svg("text", { x: X(x + 0.3), y: Y(y) + (y >= 0 ? -10 : 22) }, name));
    }
    return dazu(g);
  }
  return {
    bild, X, Y, max, gerade, parabel, kurve, punkt, dreieck, leeren() { ebene.replaceChildren(); }, ebene,
    get my() { return my; },
    verschieben(neu) { if (neu !== my) { my = neu; hintergrundZeichnen(); } }
  };
}

/* Koordinatensystem, in dem man eine Gerade durch zwei Punkte zeichnet.
   Antippen setzt einen Gitterpunkt, vorhandene Punkte lassen sich ziehen.
   Tastatur: Pfeiltasten bewegen eine Marke, Eingabe setzt den Punkt.
   fest: vorgegebener erster Punkt [x, y], der sich nicht bewegen lässt
   geraden: Geraden, die schon gezeichnet sind: [{ m, b, klasse, name }]
   punkte() liefert die gesetzten Punkte. */
function zeichenFlaeche({ max = 6, fest = null, geraden = [] } = {}) {
  const k = koordinatensystem(max, "Koordinatensystem zum Zeichnen. Pfeiltasten bewegen die Marke, Eingabe setzt einen Punkt.");
  const { bild, X, Y } = k;
  bild.classList.add("zeichnen");
  bild.setAttribute("role", "application");
  bild.setAttribute("tabindex", "0");
  let punkte = fest ? [fest] : [];
  let zug = null, gezogen = false, marke = null;

  const gesperrt = () => { const f = bild.closest("fieldset"); return f && f.disabled; };
  function gitter(ev) {
    const r = bild.getBoundingClientRect();
    const s = (2 * (max + 0.6)) / r.width;
    const runden = (v) => Math.max(-max, Math.min(max, Math.round(v))) + 0;
    return [runden((ev.clientX - r.left) * s - max - 0.6), runden(max + 0.6 - (ev.clientY - r.top) * s)];
  }
  const gleich = (p, q) => p[0] === q[0] && p[1] === q[1];

  // Griffe bleiben bestehen, damit das Ziehen nicht abbricht.
  const griffe = [0, 1].map((i) => {
    const kreisInnen = svg("circle", { class: "punkt", r: 7 });
    const flaeche = svg("circle", { class: "griff", r: 24 });
    const g = svg("g", { class: "griff-gruppe" }, kreisInnen, flaeche);
    flaeche.addEventListener("touchstart", (ev) => ev.preventDefault(), { passive: false });
    flaeche.addEventListener("pointerdown", (ev) => {
      if (zug || gesperrt() || ev.button !== 0) return;
      gezogen = false;
      if (fest && i === 0) return;
      zug = { i, id: ev.pointerId };
      try { flaeche.setPointerCapture(ev.pointerId); } catch (e) { /* geht auch ohne */ }
    });
    flaeche.addEventListener("pointermove", (ev) => {
      if (!zug || zug.id !== ev.pointerId) return;
      const p = gitter(ev);
      if (gleich(p, punkte[zug.i]) || punkte.some((q) => gleich(p, q))) return;
      gezogen = true;
      punkte[zug.i] = p;
      malen();
    });
    const ende = (ev) => {
      if (!zug || zug.id !== ev.pointerId) return;
      zug = null;
      // Bei Berührung gibt es keinen Klick, also hier behandeln.
      if (!gezogen && ev.type === "pointerup" && ev.pointerType !== "mouse") setzenBei(gitter(ev));
      if (ev.pointerType !== "mouse") gezogen = false;
    };
    flaeche.addEventListener("pointerup", ende);
    flaeche.addEventListener("pointercancel", ende);
    return { g, kreisInnen, flaeche };
  });

  function malen() {
    k.leeren();
    geraden.forEach((g) => k.gerade(g.m, g.b, g.klasse || "g2", g.name || ""));
    if (punkte.length === 2) {
      const [[x1, y1], [x2, y2]] = punkte;
      if (x1 === x2) k.ebene.append(svg("g", { class: "gerade g1" }, svg("path", { d: `M${X(x1)} ${Y(max + 0.4)} V${Y(-max - 0.4)}` })));
      else { const m = (y2 - y1) / (x2 - x1); k.gerade(m, y1 - m * x1, "g1"); }
    }
    griffe.forEach((g, i) => {
      g.g.style.display = punkte[i] ? "" : "none";
      if (!punkte[i]) return;
      for (const c of [g.kreisInnen, g.flaeche]) {
        c.setAttribute("cx", X(punkte[i][0]));
        c.setAttribute("cy", Y(punkte[i][1]));
      }
      g.g.classList.toggle("fest", Boolean(fest) && i === 0);
    });
    if (marke) k.ebene.append(svg("circle", { class: "marke", cx: X(marke[0]), cy: Y(marke[1]), r: 11 }));
  }
  function setzenBei(p) {
    if (punkte.some((q) => gleich(p, q))) return;
    if (punkte.length < 2) punkte = [...punkte, p];
    else {
      const abstand = (q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
      const i = fest || abstand(punkte[1]) <= abstand(punkte[0]) ? 1 : 0;
      punkte[i] = p;
    }
    malen();
  }
  bild.addEventListener("click", (ev) => {
    if (gesperrt()) return;
    if (gezogen) { gezogen = false; return; }
    marke = null;
    setzenBei(gitter(ev));
  });
  bild.addEventListener("keydown", (ev) => {
    const r = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[ev.key];
    if (gesperrt() || (!r && ev.key !== "Enter" && ev.key !== " ")) return;
    ev.preventDefault();
    if (r) {
      const von = marke || [0, 0];
      marke = [0, 1].map((i) => Math.max(-max, Math.min(max, von[i] + r[i])));
      malen();
    } else if (marke) setzenBei(marke);
  });
  bild.append(...griffe.map((g) => g.g));
  malen();
  return {
    bild,
    punkte: () => punkte,
    setzen(neu) { marke = null; punkte = neu; malen(); },
    dreieck: (...a) => k.dreieck(...a)
  };
}

/* Koordinatensystem, in dem man bis zu "anzahl" Gitterpunkte antippt.
   Antippen eines gesetzten Punktes entfernt ihn. Sind schon alle gesetzt, ersetzt ein neuer den nächstgelegenen.
   Tastatur: Pfeiltasten bewegen eine Marke, Eingabe setzt oder entfernt.
   zeichnen(k, punkte) darf zusätzlich etwas zeichnen, z. B. eine Parabel durch die Punkte. */
function punkteFlaeche({ max = 6, anzahl = 3, zeichnen = () => {} } = {}) {
  const k = koordinatensystem(max, "Koordinatensystem zum Setzen von Punkten. Pfeiltasten bewegen die Marke, Eingabe setzt einen Punkt.");
  const { bild, X, Y } = k;
  bild.classList.add("zeichnen");
  bild.setAttribute("role", "application");
  bild.setAttribute("tabindex", "0");
  let punkte = [], marke = null;
  const gesperrt = () => { const f = bild.closest("fieldset"); return f && f.disabled; };
  function malen() {
    k.leeren();
    zeichnen(k, punkte);
    punkte.forEach(([x, y]) => k.ebene.append(svg("circle", { class: "punkt", cx: X(x), cy: Y(y), r: 7 })));
    if (marke) k.ebene.append(svg("circle", { class: "marke", cx: X(marke[0]), cy: Y(marke[1]), r: 11 }));
  }
  function tippen(p) {
    const i = punkte.findIndex((q) => q[0] === p[0] && q[1] === p[1]);
    if (i >= 0) punkte.splice(i, 1);
    else if (punkte.length < anzahl) punkte.push(p);
    else {
      const abstand = (q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
      const naechster = punkte.reduce((b, q, j) => (abstand(q) < abstand(punkte[b]) ? j : b), 0);
      punkte[naechster] = p;
    }
    malen();
  }
  bild.addEventListener("click", (ev) => {
    if (gesperrt()) return;
    const r = bild.getBoundingClientRect(), s = (2 * (max + 0.6)) / r.width;
    const runden = (v) => Math.max(-max, Math.min(max, Math.round(v))) + 0;
    marke = null;
    tippen([runden((ev.clientX - r.left) * s - max - 0.6), runden(max + 0.6 - (ev.clientY - r.top) * s)]);
  });
  bild.addEventListener("keydown", (ev) => {
    const r = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[ev.key];
    if (gesperrt() || (!r && ev.key !== "Enter" && ev.key !== " ")) return;
    ev.preventDefault();
    if (r) { const v = marke || [0, 0]; marke = [0, 1].map((i) => Math.max(-max, Math.min(max, v[i] + r[i]))); malen(); }
    else if (marke) tippen(marke);
  });
  malen();
  return { bild, punkte: () => punkte, setzen(neu) { marke = null; punkte = neu.map((p) => [...p]); malen(); } };
}

/* ---------- Parabeln: Scheitelpunktform und Normalform ---------- */
const betragText = (r) => ratText(rat(Math.abs(r.z), r.n));
// Betrag als Kommazahl, wenn sie abbricht, sonst als Bruch
const betragDez = (r) => ratDezimalText(rat(Math.abs(r.z), r.n));
/* Term f(x) = a(x − d)² + e als Anzeige */
function scheitelTerm(a, d, e, name = "f") {
  const teile = [`${name}(x) = `];
  const b = rat(Math.abs(a.z), a.n);
  if (a.z < 0) teile.push("−");
  if (!(b.z === 1 && b.n === 1)) teile.push(b.n === 1 ? String(b.z) : bruch(b.z, b.n));
  teile.push(d.z === 0 ? "x²" : `(x ${d.z > 0 ? "−" : "+"} ${betragDez(d)})²`);
  if (e.z) teile.push(` ${e.z > 0 ? "+" : "−"} ${betragDez(e)}`);
  return el("span", { class: "term" }, ...teile);
}
// dasselbe als Text, Brüche mit Schrägstrich
function scheitelText(a, d, e) {
  const koeff = a.z === 1 && a.n === 1 ? "" : a.z === -1 && a.n === 1 ? "−" : a.n > 1 ? `${a.z < 0 ? "−" : ""}${betragText(a)}·` : ratText(a);
  const klammer = d.z === 0 ? "x²" : `(x ${d.z > 0 ? "−" : "+"} ${betragDez(d)})²`;
  return `f(x) = ${koeff}${klammer}${e.z ? ` ${e.z > 0 ? "+" : "−"} ${betragDez(e)}` : ""}`;
}

/* Liest "2(x-1)^2+3", "-(x+2)²", "x^2-4", "1/2(x-3)^2" oder "0,5*(x+1)^2-2". Liefert { a, d, e } oder null. */
function scheitelLesen(text) {
  let t = text.toLowerCase().replace(/[−–]/g, "-").replace(/[\s*·]/g, "").replace(/²/g, "^2").replace(/^(f\(x\)|y)=/, "");
  t = t.replace(/^([+-]?)\(([\d.,/]+)\)/, "$1$2");       // (1/2)(x-1)^2
  const zahl = "\\d+(?:[.,]\\d+)?(?:/\\d+)?";
  let m = new RegExp(`^([+-]?(?:${zahl})?)\\(x([+-]${zahl})\\)\\^2([+-]${zahl})?$`).exec(t);
  let d = rat(0), aText, eText;
  if (m) { aText = m[1]; d = ratLesen(m[2]); if (!d) return null; d = ratMinus(d); eText = m[3]; }
  else {
    m = new RegExp(`^([+-]?(?:${zahl})?)x\\^2([+-]${zahl})?$`).exec(t);
    if (!m) return null;
    aText = m[1]; eText = m[2];
  }
  const a = aText === "" || aText === "+" ? rat(1) : aText === "-" ? rat(-1) : ratLesen(aText);
  const e = eText ? ratLesen(eText) : rat(0);
  if (!a || !e || a.z === 0) return null;
  return { a, d, e };
}

function termFeld() {
  const feld = el("input", { type: "text", class: "term-feld", autocomplete: "off", autocapitalize: "off", spellcheck: "false", "aria-label": "Term" });
  return {
    element: el("div", { class: "term-eingabe" }, "f(x) =", feld),
    leer: () => feld.value.trim() === "",
    lesen: () => scheitelLesen(feld.value),
    setzen: (a, d, e) => { feld.value = scheitelText(a, d, e).replace("f(x) = ", "").replace("²", "^2"); }
  };
}

// Zeichnet eine Parabel durch drei Punkte mit verschiedenen x-Werten (für punkteFlaeche)
function parabelDurchPunkte(k, p) {
  if (p.length !== 3 || new Set(p.map((q) => q[0])).size < 3) return;
  const [[x1, y1], [x2, y2], [x3, y3]] = p;
  const A = y1 / ((x1 - x2) * (x1 - x3)) + y2 / ((x2 - x1) * (x2 - x3)) + y3 / ((x3 - x1) * (x3 - x2));
  const B = -y1 * (x2 + x3) / ((x1 - x2) * (x1 - x3)) - y2 * (x1 + x3) / ((x2 - x1) * (x2 - x3)) - y3 * (x1 + x2) / ((x3 - x1) * (x3 - x2));
  const C = y1 - A * x1 * x1 - B * x1;
  if (Math.abs(A) < 1e-9) { k.gerade(B, C, "g1"); return; }
  k.parabel(A, "g1", "", -B / (2 * A), C - (B * B) / (4 * A));
}

/* Normalform ax² + bx + c als Anzeige und als Text (Dezimalzahlen) */
function normalText(a, b, c) {
  const teile = [];
  const glied = (r, x) => {
    if (r.z === 0) return;
    const betrag = ratDezimalText(rat(Math.abs(r.z), r.n));
    const zahl = x && betrag === "1" ? "" : betrag;
    teile.push(teile.length ? (r.z < 0 ? " − " : " + ") : r.z < 0 ? "−" : "", zahl + x);
  };
  glied(a, "x²"); glied(b, "x"); glied(c, "");
  return teile.join("") || "0";
}
const normalTerm = (a, b, c, name = "f") => el("span", { class: "term" }, `${name}(x) = ${normalText(a, b, c)}`);

/* Liest "x^2-6x+10", "2x²+3x-1", "-x^2+0,5x" usw. Liefert { a, b, c } oder null. */
function normalLesen(text) {
  const t = text.toLowerCase().replace(/[−–]/g, "-").replace(/[\s*·]/g, "").replace(/²/g, "^2")
    .replace(/^(f\(x\)|y)=/, "").replace(/\+-/g, "-").replace(/--/g, "+");
  if (!/^[+-]?[^+-]+([+-][^+-]+)*$/.test(t)) return null;
  const plus = (p, q) => rat(p.z * q.n + q.z * p.n, p.n * q.n);
  let a = rat(0), b = rat(0), c = rat(0);
  for (const teil of t.match(/[+-]?[^+-]+/g)) {
    const m = /^([+-]?)([\d.,/]*)(x\^2|x)?$/.exec(teil);
    if (!m || (!m[2] && !m[3])) return null;
    const r = ratLesen(m[1] + (m[2] || "1"));
    if (!r) return null;
    if (m[3] === "x^2") a = plus(a, r); else if (m[3] === "x") b = plus(b, r); else c = plus(c, r);
  }
  return { a, b, c };
}

/* Umrechnen: Scheitelpunktform a(x − d)² + e ↔ Normalform ax² + bx + c */
const zuNormal = (a, d, e) => ({ a, b: ratMal(rat(-2), ratMal(a, d)), c: ratPlus(ratMal(a, ratMal(d, d)), e) });
function zuScheitel(a, b, c) {
  const d = rat(-b.z * a.n, 2 * b.n * a.z);
  return { a, d, e: ratPlus(c, ratMinus(ratMal(a, ratMal(d, d)))) };
}

/* ---------- Potenzfunktionen ----------
   Term a · (x − c)ⁿ + d als Anzeige. a, c, d sind Zahlen oder Brüche { z, n }.
   alsBruch: negative Hochzahlen als Bruch schreiben, z. B. 2/x³ statt 2x⁻³. */
function potenzTerm(a, n, { name = "f", c = 0, d = 0, alsBruch = false } = {}) {
  const r = (v) => (typeof v === "number" ? rat(Math.round(v * 1000), 1000) : v);
  const A = r(a), C = r(c), D = r(d);
  const hoch = (k) => (k === 1 ? [] : [el("sup", {}, String(k).replace("-", "−"))]);
  const basis = C.z === 0 ? ["x"] : [`(x ${C.z > 0 ? "−" : "+"} ${betragDez(C)})`];
  const teile = [name ? `${name}(x) = ` : ""];
  const betrag = rat(Math.abs(A.z), A.n);
  if (A.z < 0) teile.push("−");
  if (n < 0 && alsBruch) {
    const zaehler = betrag.n === 1 ? String(betrag.z) : ratDezimalText(betrag);
    teile.push(el("span", { class: "bruch" }, el("span", {}, zaehler), el("span", {}, ...basis, ...hoch(-n))));
  } else {
    if (!(betrag.z === 1 && betrag.n === 1)) teile.push(ratDezimalText(betrag) + (C.z ? " · " : ""));
    teile.push(...basis, ...hoch(n));
  }
  if (D.z) teile.push(` ${D.z > 0 ? "+" : "−"} ${betragDez(D)}`);
  return el("span", { class: "term" }, ...teile);
}

/* ---------- Graphen in Erklärungen ----------
   <div class="graph" data-m="1/2" data-b="1"></div>
   data-dreieck="x,dx"  zeichnet ein Steigungsdreieck ab der Stelle x
   data-punkt="x,y"     zeichnet einen Punkt, mehrere mit ";" getrennt: "1,3;4,9"
   data-ohne-gerade     nur Punkt und Dreieck
   data-max="4"         kleinerer Ausschnitt
   data-zweite="m,b"    zweite Gerade (andere Farbe), data-namen="f,g" beschriftet beide */
document.querySelectorAll(".graph[data-m]").forEach((ort) => {
  const m = ratLesen(ort.dataset.m), b = ratLesen(ort.dataset.b);
  const k = koordinatensystem(Number(ort.dataset.max || 5),
    `Graph mit Steigung ${ratText(m)} und y-Achsenabschnitt ${ratText(b)}`);
  if (ort.dataset.dreieck) {
    const [x, dx] = ort.dataset.dreieck.split(",").map(Number);
    k.dreieck(x, ratWert(m) * x + ratWert(b), dx, ratWert(m) * dx);
  }
  const namen = (ort.dataset.namen || "").split(",");
  if (!("ohneGerade" in ort.dataset)) k.gerade(ratWert(m), ratWert(b), "g1", namen[0] || "");
  if (ort.dataset.zweite) {
    const [m2, b2] = ort.dataset.zweite.split(",").map((t) => ratWert(ratLesen(t)));
    k.gerade(m2, b2, "g2", namen[1] || "");
  }
  if (ort.dataset.punkt) ort.dataset.punkt.split(";").forEach((p) => k.punkt(...p.split(",").map(Number)));
  ort.append(k.bild);
});

/* Parabeln in Erklärungen:
   <div class="parabeln" data-a="1;2;1/2" data-namen="f,g,h" data-punkt="2,4"></div>
   Ein Eintrag kann auch "a,d,e" sein für f(x) = a(x − d)² + e, z. B. data-a="1,2,-1".
   data-normal: zusätzlich die Normalparabel grau gestrichelt zum Vergleich */
document.querySelectorAll(".parabeln[data-a]").forEach((ort) => {
  const werte = ort.dataset.a.split(";").map((t) => t.split(",").map((z) => ratWert(ratLesen(z))));
  const namen = (ort.dataset.namen || "").split(",");
  const k = koordinatensystem(Number(ort.dataset.max || 5), "Parabeln");
  if ("normal" in ort.dataset) k.parabel(1, "normal");
  werte.forEach(([a, d = 0, e = 0], i) => k.parabel(a, `g${i + 1}`, namen[i] || "", d, e));
  if (ort.dataset.punkt) ort.dataset.punkt.split(";").forEach((p) => k.punkt(...p.split(",").map(Number)));
  ort.append(k.bild);
});

/* Kurven in Erklärungen:
   <div class="kurven" data-f="x^3;x^-1" data-namen="f,g" data-max="3" data-punkt="1,1"></div>
   Ein Eintrag ist "a*x^n" mit ganzem n, z. B. "x^2", "-0.5*x^3", "2*x^-1".
   Die Namen erscheinen als farbige Legende unter dem Graphen. */
document.querySelectorAll(".kurven[data-f]").forEach((ort) => {
  const namen = (ort.dataset.namen || "").split(",");
  const k = koordinatensystem(Number(ort.dataset.max || 3), "Graphen von Potenzfunktionen");
  ort.dataset.f.split(";").forEach((t, i) => {
    const m = /^(-?[\d.]*)\*?x\^(-?\d+)$/.exec(t.trim());
    const a = m[1] === "" ? 1 : m[1] === "-" ? -1 : Number(m[1]), n = Number(m[2]);
    k.kurve((x) => a * x ** n, `g${i + 1}`);
  });
  if (ort.dataset.punkt) ort.dataset.punkt.split(";").forEach((p) => k.punkt(...p.split(",").map(Number)));
  ort.append(k.bild);
  if (ort.dataset.namen) ort.append(el("p", { class: "legende" }, ...namen.map((t, i) => el("span", { class: `g${i + 1}` }, "— ", t))));
});

/* ---------- Ganzrationale Funktionen ----------
   Ein Polynom ist eine Liste von Brüchen { z, n }: p[i] gehört zu xⁱ, also [−4, 0, 1] = x² − 4. */
const polyKurz = (p) => { const q = p.slice(); while (q.length > 1 && q[q.length - 1].z === 0) q.pop(); return q.length ? q : [rat(0)]; };
const polyAus = (...zahlen) => polyKurz(zahlen.map((v) => (typeof v === "number" ? rat(Math.round(v * 1000), 1000) : v)));
const polyGrad = (p) => (polyKurz(p).length === 1 && p[0].z === 0 ? -Infinity : polyKurz(p).length - 1);
const polyLeit = (p) => polyKurz(p)[polyKurz(p).length - 1];
function polyPlus(p, q) {
  const r = [];
  for (let i = 0; i < Math.max(p.length, q.length); i++) r.push(ratPlus(p[i] || rat(0), q[i] || rat(0)));
  return polyKurz(r);
}
function polyMal(p, q) {
  const r = new Array(p.length + q.length - 1).fill(null).map(() => rat(0));
  p.forEach((a, i) => q.forEach((b, j) => { r[i + j] = ratPlus(r[i + j], ratMal(a, b)); }));
  return polyKurz(r);
}
const polyZahl = (p, r) => polyKurz(p.map((c) => ratMal(c, r)));
const polyHoch = (p, k) => { let r = [rat(1)]; for (let i = 0; i < k; i++) r = polyMal(r, p); return r; };
const polyGleich = (p, q) => { const a = polyKurz(p), b = polyKurz(q); return a.length === b.length && a.every((c, i) => ratGleich(c, b[i])); };
const polyWert = (p, x) => p.reduceRight((s, c) => s * x + ratWert(c), 0);
const polyRat = (p, x) => p.reduceRight((s, c) => ratPlus(ratMal(s, x), c), rat(0));
// f(−x): ungerade Potenzen wechseln das Vorzeichen
const polyMinusX = (p) => p.map((c, i) => (i % 2 ? ratMinus(c) : c));
/* Linearfaktoren: a · (x − x₁)^k₁ · … aus [{ x: rat, k }] */
const polyFaktoren = (a, nullstellen) => nullstellen.reduce((p, n) => polyMal(p, polyHoch([ratMinus(n.x), rat(1)], n.k)), [a]);

/* Termteile: Texte und { hoch: n }. Daraus entstehen Anzeige, Text und Eingabetext. */
// Glieder in der gegebenen Reihenfolge, z. B. [{ k: rat(2), n: 3 }, { k: rat(-1), n: 0 }] = 2x³ − 1
function gliederTeile(glieder) {
  const teile = [];
  glieder.filter((g) => g.k.z !== 0).forEach((g, i) => {
    const betrag = ratDezimalText(rat(Math.abs(g.k.z), g.k.n));
    teile.push(i ? (g.k.z < 0 ? " − " : " + ") : g.k.z < 0 ? "−" : "");
    if (betrag !== "1" || g.n === 0) teile.push(betrag);
    if (g.n > 0) teile.push("x");
    if (g.n > 1) teile.push({ hoch: g.n });
  });
  return teile.length ? teile : ["0"];
}
// Glieder eines Polynoms, höchste Potenz zuerst
const polyGlieder = (p) => polyKurz(p).map((k, n) => ({ k, n })).reverse().filter((g) => g.k.z !== 0);
const polyTeile = (p) => gliederTeile(polyGlieder(p));
/* Linearfaktordarstellung a · x^k · (x − 2)(3 − x)²: faktoren = [{ p: [c₀, c₁], k }] */
function produktTeile(a, faktoren) {
  const betrag = ratDezimalText(rat(Math.abs(a.z), a.n));
  const teile = [a.z < 0 ? "−" : ""];
  if (betrag !== "1" || !faktoren.length) teile.push(betrag);
  // der Faktor x steht immer vorn
  const reihe = [...faktoren.filter((f) => f.p[0].z === 0), ...faktoren.filter((f) => f.p[0].z !== 0)];
  reihe.forEach(({ p: [c0, c1], k }) => {
    const b = (r) => ratDezimalText(rat(Math.abs(r.z), r.n));
    const xTeil = (b(c1) === "1" ? "" : b(c1)) + "x";
    let innen;
    if (c0.z === 0) innen = (c1.z < 0 ? "−" : "") + xTeil;
    else if (c1.z > 0) innen = `${xTeil} ${c0.z < 0 ? "−" : "+"} ${b(c0)}`;
    else innen = `${c0.z < 0 ? "−" : ""}${b(c0)} − ${xTeil}`;
    teile.push(c0.z === 0 && c1.z > 0 ? innen : `(${innen})`);
    if (k > 1) teile.push({ hoch: k });
  });
  return teile;
}
const HOCH = "⁰¹²³⁴⁵⁶⁷⁸⁹";
function teileBild(teile, name = "f") {
  return el("span", { class: "term" }, name ? `${name}(x) = ` : "",
    ...teile.map((t) => (typeof t === "string" ? t : el("sup", {}, String(t.hoch)))));
}
const teileText = (teile) => teile.map((t) => (typeof t === "string" ? t : String(t.hoch).split("").map((z) => HOCH[z]).join(""))).join("");
const teileEingabe = (teile) => teile.map((t) => (typeof t === "string" ? t : "^" + t.hoch)).join("").replace(/−/g, "-").replace(/\s/g, "");
const polyBild = (p, name = "f") => teileBild(polyTeile(p), name);
const polyText = (p) => teileText(polyTeile(p));

/* Liest Terme wie "x^3-4x", "2x(x-1)(x+3)^2", "-0,5(x-2)²", "1/2x^2" oder "f(-x)=-x^3+2x".
   Liefert ein Polynom oder null. Teilen geht nur durch Zahlen. */
function polyLesen(text) {
  const hoch = { "²": "^2", "³": "^3", "⁴": "^4", "⁵": "^5", "⁶": "^6" };
  const t = text.toLowerCase().replace(/[−–]/g, "-").replace(/\s/g, "").replace(/[²³⁴⁵⁶]/g, (z) => hoch[z])
    .replace(/^([a-z]\(-?x\)|y)=/, "");
  let i = 0;
  const fehler = () => { throw new Error("Term"); };
  function zahl() {
    const m = /^\d+(?:[.,]\d+)?/.exec(t.slice(i));
    if (!m) fehler();
    i += m[0].length;
    return [ratLesen(m[0])];
  }
  function basis() {
    if (t[i] === "(") { i++; const e = summe(); if (t[i] !== ")") fehler(); i++; return e; }
    if (t[i] === "x") { i++; return [rat(0), rat(1)]; }
    return zahl();
  }
  function faktor() {
    let b = basis();
    while (t[i] === "^") {
      i++;
      const m = /^\d+/.exec(t.slice(i));
      if (!m || Number(m[0]) > 12) fehler();
      i += m[0].length;
      b = polyHoch(b, Number(m[0]));
    }
    return b;
  }
  function produkt() {
    let p = faktor();
    for (;;) {
      if (t[i] === "*" || t[i] === "·") { i++; p = polyMal(p, faktor()); }
      else if (t[i] === "/") {
        i++;
        const q = polyKurz(faktor());
        if (q.length > 1 || q[0].z === 0) fehler();
        p = polyZahl(p, rat(q[0].n, q[0].z));
      } else if (i < t.length && /[\dx(]/.test(t[i])) p = polyMal(p, faktor());
      else return p;
    }
  }
  function summe() {
    let p = [rat(0)], erstes = true;
    for (;;) {
      let s = rat(1);
      if (t[i] === "+" || t[i] === "-") { if (t[i] === "-") s = rat(-1); i++; }
      else if (!erstes) return p;
      p = polyPlus(p, polyZahl(produkt(), s));
      erstes = false;
    }
  }
  try {
    if (!t) return null;
    const p = summe();
    return i === t.length ? polyKurz(p) : null;
  } catch (e) { return null; }
}

/* Liest mehrere Zahlen: "−2; 1; 3", "-2 1 3", "x=2 und x=-1" oder "0,5; 2". Liefert eine Liste oder null. */
function zahlenLesen(text) {
  const t = text.replace(/[−–]/g, "-").replace(/x\s*[₀-₉\d]*\s*=/gi, " ").replace(/\b(und|oder)\b/gi, ";");
  const teile = t.split(/;|\s+|,(?=\s|-|\+|$)/).filter((s) => s !== "");
  if (!teile.length) return null;
  const zahlen = teile.map((s) => ratLesen(s));
  return zahlen.every(Boolean) ? zahlen : null;
}

// Punkt mit Namen, z. B. "H" über einem Hochpunkt (oben = true) oder unter einem Tiefpunkt
function benannterPunkt(k, x, y, name, oben = true, klasse = "") {
  k.punkt(x, y, klasse);
  k.ebene.append(svg("text", { class: "punkt-name", x: k.X(x), y: k.Y(y) + (oben ? -14 : 27) }, name));
}

// Ableitung eines Polynoms: Koeffizient von xⁿ wird n · aₙ bei xⁿ⁻¹
const polyAbl = (p) => polyKurz(p.slice(1).map((c, i) => ratMal(c, rat(i + 1))));

/* Setzt Namen neben Punkte, und zwar in die Richtung, in der die Hindernisse am weitesten weg sind.
   punkte: [[x, y, Name]], hindernisse: [[x, y]] (z. B. Punkte auf Kurven). Zahlen an den Achsen werden immer gemieden. */
function namenFrei(k, punkte, hindernisse) {
  const alle = hindernisse.filter(([u, v]) => Number.isFinite(u) && Number.isFinite(v));
  const my = k.my || 0;
  for (let i = -k.max; i <= k.max; i++) alle.push([-0.3, my + i], [i, -0.4]);
  punkte.forEach(([x, y, name]) => {
    if (!name) return;
    let best = null;
    for (let w = 0; w < 8; w++) {
      const px = x + 0.5 * Math.cos((w * Math.PI) / 4), py = y + 0.5 * Math.sin((w * Math.PI) / 4);
      if (Math.abs(px) > k.max || Math.abs(py - my) > k.max) continue;
      const abstand = Math.min(...alle.map(([u, v]) => Math.hypot(u - px, v - py)));
      if (!best || abstand > best.abstand + 1e-6) best = { px, py, abstand };
    }
    if (best) {
      k.ebene.append(svg("text", { class: "punkt-name", x: k.X(best.px), y: k.Y(best.py) + 6 }, name));
      alle.push([best.px, best.py]);
    }
  });
}
// Punkte auf einer Kurve bzw. Geraden als Hindernisse
const kurvenPunkte = (k, f) => { const l = []; for (let x = -k.max; x <= k.max; x += 0.05) l.push([x, f(x)]); return l; };
// Steigungsdreieck ab (a, ya) mit Steigung m, als Hindernisse die Seiten und Zahlen
function dreieckPunkte(a, ya, dx, dy) {
  const l = [];
  for (let t = 0; t <= 1; t += 0.02) l.push([a + t * dx, ya], [a + dx, ya + t * dy]);
  l.push([a + dx / 2, ya + (dy > 0 ? -0.4 : 0.2)], [a + dx + 0.35, ya + dy / 2]);
  return l;
}

/* Sekante durch P(a | f(a)) und Q(b | f(b)) mit Steigungsdreieck.
   linie: false zeichnet nur die beiden Punkte. */
function sekante(k, f, a, b, { namen = ["P", "Q"], dreieck = true, linie = true } = {}) {
  const ya = f(a), yb = f(b), m = (yb - ya) / (b - a);
  const mitDreieck = linie && dreieck && Math.abs(yb - ya) > 1e-9;
  if (linie) k.gerade(m, ya - m * a, "g2");
  if (mitDreieck) k.dreieck(a, ya, b - a, yb - ya);
  const hindernisse = kurvenPunkte(k, f);
  if (linie) hindernisse.push(...kurvenPunkte(k, (x) => ya + m * (x - a)));
  if (mitDreieck) hindernisse.push(...dreieckPunkte(a, ya, b - a, yb - ya));
  k.punkt(a, ya); k.punkt(b, yb);
  namenFrei(k, [[a, ya, namen[0]], [b, yb, namen[1]]], hindernisse);
}

/* Tangente an den Graphen von f im Punkt P(a | f(a)) mit der Steigung m.
   Das Steigungsdreieck ist so breit (1 bis 4), dass seine Höhe eine ganze Zahl wird, wenn das geht. */
function tangente(k, f, a, m, { name = "P", dreieck = true, klasse = "g3", breite = 0 } = {}) {
  const ya = f(a);
  k.gerade(m, ya - m * a, klasse);
  const dx = breite || [1, 2, 3, 4].find((q) => Math.abs(m * q - Math.round(m * q)) < 1e-9) || 1;
  const mitDreieck = dreieck && Math.abs(m) > 1e-9;
  if (mitDreieck) k.dreieck(a, ya, dx, m * dx);
  const hindernisse = [...kurvenPunkte(k, f), ...kurvenPunkte(k, (x) => ya + m * (x - a))];
  if (mitDreieck) hindernisse.push(...dreieckPunkte(a, ya, dx, m * dx));
  k.punkt(a, ya);
  namenFrei(k, [[a, ya, name]], hindernisse);
}

/* Punkte zum Ziehen in Erklärungen. Die Griffe liegen über der Zeichnung und bleiben bestehen,
   damit das Ziehen beim Neuzeichnen nicht abbricht. ziehen(i, x) erhält die x-Stelle unter dem Finger.
   setzen(i, x, y) legt Griff i auf den Punkt (x | y). */
function griffe(k, anzahl, ziehen) {
  const liste = Array.from({ length: anzahl }, (_, i) => {
    const c = svg("circle", { class: "griff", r: 24 });
    let id = null;
    c.addEventListener("touchstart", (ev) => ev.preventDefault(), { passive: false });
    c.addEventListener("pointerdown", (ev) => {
      if (ev.button !== 0) return;
      id = ev.pointerId;
      try { c.setPointerCapture(id); } catch (e) { /* geht auch ohne */ }
    });
    c.addEventListener("pointermove", (ev) => {
      if (id !== ev.pointerId) return;
      const r = k.bild.getBoundingClientRect();
      ziehen(i, ((ev.clientX - r.left) * 2 * (k.max + 0.6)) / r.width - k.max - 0.6);
    });
    const ende = (ev) => { if (id === ev.pointerId) id = null; };
    c.addEventListener("pointerup", ende);
    c.addEventListener("pointercancel", ende);
    k.bild.append(c);
    return c;
  });
  return {
    setzen(i, x, y) {
      const sichtbar = Math.abs(x) <= k.max + 0.4 && Math.abs(y - (k.my || 0)) <= k.max + 0.4;
      liste[i].style.display = sichtbar ? "" : "none";
      liste[i].setAttribute("cx", k.X(x));
      liste[i].setAttribute("cy", k.Y(y));
    }
  };
}
// Schieberegler mit Name, z. B. regler("Stelle a", -2, 2, 0.5, 1)
const regler = (name, min, max, schritt, wert) => el("input", { type: "range", min, max, step: schritt, value: wert, "aria-label": name });

/* Ganzrationale Funktionen in Erklärungen:
   <div class="ganzrational" data-f="x^3-3x;x^2" data-namen="f(x) = x³ − 3x,g" data-punkte="-1,2,H;1,-2,T,u"
        data-intervall="-2,3" data-max="5"></div>
   Punkte: "x,y,Name" und ",u" für einen Namen unter dem Punkt.
   data-intervall: die erste Funktion nur auf [a; b] durchgezogen, sonst grau gestrichelt.
   data-grau: die erste Funktion grau gestrichelt (z. B. f vor einer Transformation).
   data-sekante="a,b": Sekante der ersten Funktion durch P und Q mit Steigungsdreieck.
   data-naehern="a;b1,b2,b3": grau gestrichelte Sekanten durch P(a | f(a)) und weitere Punkte des Graphen.
   data-tangente="a": Tangente an die erste Funktion in P(a | f(a)) mit Steigungsdreieck. */
document.querySelectorAll(".ganzrational[data-f]").forEach((ort) => {
  const k = koordinatensystem(Number(ort.dataset.max || 5), ort.dataset.beschreibung || "Graph einer ganzrationalen Funktion");
  const terme = ort.dataset.f.split(";").map(polyLesen);
  // data-grau: die erste Funktion (f) grau gestrichelt, die weiteren farbig
  const grau = "grau" in ort.dataset;
  terme.forEach((p, i) => {
    if (grau) k.kurve((x) => polyWert(p, x), i === 0 ? "normal" : `g${i}`);
    else if (i === 0 && ort.dataset.intervall) {
      const [a, b] = ort.dataset.intervall.split(",").map(Number);
      k.kurve((x) => polyWert(p, x), "normal");
      k.kurve((x) => (x >= a - 1e-9 && x <= b + 1e-9 ? polyWert(p, x) : NaN), "g1");
      [a, b].forEach((x) => k.punkt(x, polyWert(p, x), "rand"));
    } else k.kurve((x) => polyWert(p, x), `g${i + 1}`);
  });
  if (ort.dataset.sekante) {
    const [a, b] = ort.dataset.sekante.split(",").map(Number);
    sekante(k, (x) => polyWert(terme[0], x), a, b);
  }
  if (ort.dataset.naehern) {
    const f = (x) => polyWert(terme[0], x);
    const [a, liste] = ort.dataset.naehern.split(";");
    liste.split(",").map(Number).forEach((b) => {
      const m = (f(b) - f(+a)) / (b - a);
      k.gerade(m, f(+a) - m * a, "normal");
      k.punkt(b, f(b), "klein");
    });
  }
  if (ort.dataset.tangente) {
    const a = Number(ort.dataset.tangente);
    tangente(k, (x) => polyWert(terme[0], x), a, polyWert(polyAbl(terme[0]), a), { dreieck: !ort.dataset.naehern });
  }
  if (ort.dataset.punkte) ort.dataset.punkte.split(";").forEach((t) => {
    const [x, y, name, u] = t.split(",");
    benannterPunkt(k, Number(x), Number(y), name || "", u !== "u");
  });
  ort.append(k.bild);
  if (ort.dataset.namen) {
    ort.append(el("p", { class: "legende" }, ...ort.dataset.namen.split(";").map((t, i) =>
      (grau && i === 0 ? el("span", { class: "grau" }, "- - ", t) : el("span", { class: `g${grau ? i : i + 1}` }, "— ", t)))));
  }
});

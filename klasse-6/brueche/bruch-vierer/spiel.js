/* Bruch-Vierer: Vier in einer Reihe für zwei Spieler oder gegen den Computer.
   Jedes Feld zeigt eine Zahl als Bild, Bruch, Prozent, gemischte Zahl oder am Zahlenstrahl.
   Es wird nichts gespeichert. Schließt man die Seite, ist das Spiel vorbei. */
"use strict";

/* ---------- Zahlen: { z, n } vollständig gekürzt ---------- */
const lies = (text) => { const [z, n] = text.split("/").map(Number); return { z, n: n || 1 }; };
const kuerze = (z, n) => ({ z: z / ggt(z, n), n: n / ggt(z, n) });
const vergleiche = (a, b) => a.z * b.n - b.z * a.n;
const gleich = (a, b) => vergleiche(a, b) === 0;
const inProzent = (v) => (100 % v.n === 0 && v.z <= v.n ? (v.z * 100) / v.n : null);   // nur bis 100 %

// Diese Zahlen kommen in den drei Stufen vor
const UNTER_EINS = {
  1: "1/2 1/4 3/4 1/3 2/3 1/5 2/5 3/5 4/5 1/10 3/10",
  2: "1/4 3/4 2/3 2/5 3/5 4/5 1/6 5/6 3/8 5/8 7/8 3/10 7/10 9/10 1/20",
  3: "2/3 3/4 3/5 5/6 3/8 5/8 7/10 2/9 5/9 5/12 7/12 3/20 7/20 9/20 7/25 12/25 4/7"
};
const AB_EINS = {
  1: "1 3/2 5/4 4/3",
  2: "1 2 3/2 7/4 5/3 5/2 7/5 9/4",
  3: "2 7/4 9/4 11/4 7/3 8/3 12/5 13/5 11/6 17/6 13/8"
};
// Vergleichskarten: "> 1/2", "< 1/4" oder "1/4 1/2" für "zwischen"
const VERGLEICHE = {
  1: ["> 1/2", "< 1/2", "> 1", "1/2 1", "< 1/3", "> 3/4"],
  2: ["> 1/2", "< 1/2", "> 1", "< 1/3", "1/4 1/2", "1/2 3/4", "3/4 1", "> 3/2", "1 2", "> 3/4"],
  3: ["> 1", "< 1/3", "1/3 1/2", "1/2 2/3", "2/3 1", "1/4 2/5", "2/5 3/5", "1 2", "> 2", "> 5/2", "< 1/2"]
};

/* ---------- Darstellung als Text ---------- */
const bruchVon = (v) => (v.n === 1 ? String(v.z) : bruch(v.z, v.n));
const gemischtVon = (z, n) => gemischt(Math.floor(z / n), z % n, n);
const prozentVon = (p) => el("span", { class: "nowrap" }, `${p} %`);

/* ---------- Bilder für die Felder ---------- */
const bild = (name, hoehe, ...inhalt) => svg("svg", { viewBox: `0 0 200 ${hoehe}`, class: "bild", role: "img", "aria-label": name }, ...inhalt);
const teilKlasse = (an) => ({ class: an ? "teil an" : "teil" });
// Welche der n Teile gefärbt sind: der Reihe nach oder (ab Stufe 2) gemischt
function gefaerbt(z, n, durcheinander) {
  const an = Array.from({ length: n }, (_, i) => i < z);
  return durcheinander ? mischen(an) : an;
}
function kreisTeile(mx, my, r, an) {
  const n = an.length;
  const punkt = (i) => { const w = (2 * Math.PI * i) / n - Math.PI / 2; return `${(mx + r * Math.cos(w)).toFixed(1)} ${(my + r * Math.sin(w)).toFixed(1)}`; };
  return an.map((a, i) => svg("path", { ...teilKlasse(a), d: `M${mx} ${my} L${punkt(i)} A${r} ${r} 0 ${n === 1 ? 1 : 0} 1 ${punkt(i + 1)} Z` }));
}
function kreisBild(z, n, durcheinander) {
  return bild(`Kreis: ${z} von ${n} Teilen gefärbt`, 200, ...kreisTeile(100, 100, 92, gefaerbt(z, n, durcheinander)));
}
function kreiseBild(z, n) {
  const anzahl = Math.ceil(z / n);
  const orte = anzahl === 1 ? [[100, 100, 92]] : anzahl === 2 ? [[50, 100, 47], [150, 100, 47]] : [[51, 52, 47], [149, 52, 47], [100, 148, 47]];
  return bild(`${anzahl} Kreise, jeder in ${n} Teile geteilt. Zusammen sind ${z} Teile gefärbt`, 200,
    ...orte.flatMap(([x, y, r], k) => kreisTeile(x, y, r, gefaerbt(Math.min(n, z - k * n), n))));
}
function rasterMasse(n) {
  let zeilen = Math.floor(Math.sqrt(n));
  while (n % zeilen) zeilen--;
  return [zeilen, n / zeilen];
}
function rechteckBild(z, n, durcheinander) {
  const [zeilen, spalten] = rasterMasse(n);
  const h = zeilen === 1 ? 80 : zeilen === spalten ? 188 : 136, b = 188 / spalten;
  return bild(`Rechteck: ${z} von ${n} Teilen gefärbt`, h + 12, ...gefaerbt(z, n, durcheinander).map((a, i) =>
    svg("rect", { ...teilKlasse(a), x: 6 + (i % spalten) * b, y: 6 + Math.floor(i / spalten) * (h / zeilen), width: b, height: h / zeilen })));
}
function kugelBild(z, n, durcheinander) {
  const spalten = Math.ceil(Math.sqrt(n * 1.2)), zeilen = Math.ceil(n / spalten), d = Math.min(200 / spalten, 60);
  const links = (200 - spalten * d) / 2;
  return bild(`${z} von ${n} Kugeln gefärbt`, zeilen * d, ...gefaerbt(z, n, durcheinander).map((a, i) =>
    svg("circle", { ...teilKlasse(a), cx: links + (i % spalten + 0.5) * d, cy: (Math.floor(i / spalten) + 0.5) * d, r: d * 0.4 })));
}
function strahlBild(z, n) {
  const max = Math.max(1, Math.ceil(z / n)), schritt = 168 / (max * n), x = (i) => (14 + i * schritt).toFixed(1);
  const teile = [svg("path", { class: "achse", d: "M8 66 H194 M186 59 L195 66 L186 73" })];
  for (let i = 0; i <= max * n; i++) {
    const ganz = i % n === 0;
    teile.push(svg("path", { class: ganz ? "achse dick" : "achse", d: `M${x(i)} ${ganz ? 52 : 57} V${ganz ? 80 : 75}` }));
    if (ganz) teile.push(svg("text", { x: x(i), y: 110 }, String(i / n)));
  }
  teile.push(svg("path", { class: "zeiger", d: `M${x(z)} 48 l-11 -20 h7 v-22 h8 v22 h7 Z` }));
  return bild(`Zahlenstrahl von 0 bis ${max}, zwischen 0 und 1 sind ${n} Abschnitte. Der Pfeil zeigt auf Strich ${z} nach der 0`, 116, ...teile);
}

/* ---------- Felder ----------
   Eine Form ist { id, art, zeigen(), kette(), thema }.
   zeigen() liefert den Inhalt des Feldes, kette() die Umwandlung bis zum gekürzten Bruch. */
const THEMEN = {
  bild: ["anteile-als-brueche", "Anteile als Brüche darstellen"],
  kuerzen: ["erweitern-und-kuerzen", "Brüche erweitern und kürzen"],
  prozent: ["prozente", "Anteile in Prozent"],
  gemischt: ["gemischte-zahlen", "Unechte Brüche und gemischte Zahlen"],
  strahl: ["zahlenstrahl", "Brüche auf dem Zahlenstrahl"]
};
// z/n, und wenn es sich kürzen lässt, auch der gekürzte Bruch
function gekuerztKette(z, n) {
  const k = kuerze(z, n);
  return k.n === n ? [bruch(z, n)] : [bruch(z, n), bruchVon(k)];
}

function formenFuer(v, stufe) {
  const formen = [], neu = (art, id, thema, zeigen, kette) => formen.push({ art, id: `${art} ${id}`, thema, zeigen, kette });
  const bis = (max, liste = [1, 2, 3, 4]) => liste.filter((k) => v.n * k <= max && v.n * k >= 2);
  const faktoren = { 1: [2, 3], 2: [2, 3, 4, 5], 3: [3, 4, 5, 6, 7, 8] }[stufe];
  const maxNenner = { 1: 30, 2: 50, 3: 100 }[stufe];
  const wild = stufe > 1;
  const p = inProzent(v);

  for (const k of bis(maxNenner, faktoren)) {
    const z = v.z * k, n = v.n * k;
    neu("bruch", `${z}/${n}`, v.z >= v.n ? "gemischt" : "kuerzen", () => bruch(z, n), () => gekuerztKette(z, n));
  }
  if (p !== null) neu("prozent", p, "prozent", () => prozentVon(p), () => (p === 100 ? [prozentVon(p), "1"] : [prozentVon(p), ...gekuerztKette(p, 100)]));

  if (v.z < v.n) {
    const vonTeilen = (z, n) => [`${z} von ${n}`, ...gekuerztKette(z, n)];
    for (const k of bis(stufe === 1 ? 10 : 12)) neu("kreis", v.n * k, "bild", () => kreisBild(v.z * k, v.n * k, wild), () => vonTeilen(v.z * k, v.n * k));
    for (const k of bis(stufe === 1 ? 12 : 25)) {
      neu("rechteck", v.n * k, "bild", () => rechteckBild(v.z * k, v.n * k, wild), () => vonTeilen(v.z * k, v.n * k));
      if (v.n * k <= 20 && v.n * k >= 3) neu("kugeln", v.n * k, "bild", () => kugelBild(v.z * k, v.n * k, wild), () => vonTeilen(v.z * k, v.n * k));
    }
    for (const k of bis(stufe === 1 ? 6 : 10)) neu("strahl", v.n * k, "strahl", () => strahlBild(v.z * k, v.n * k), () => ["Pfeil bei", ...gekuerztKette(v.z * k, v.n * k)]);
    return formen;
  }
  // ab 1: mehrere Kreise, gemischte Zahlen, unechte Brüche
  for (const k of bis(v.n === 1 ? 6 : 8, [1, 2, 3, 4, 5, 6])) {
    const z = v.z * k, n = v.n * k;
    neu("kreise", n, "gemischt", () => kreiseBild(z, n), () => gekuerztKette(z, n));
    if (v.n > 1 && Math.ceil(z / n) * n <= 12) neu("strahl", n, "strahl", () => strahlBild(z, n), () => ["Pfeil bei", ...gekuerztKette(z, n)]);
    if (v.n > 1 && k > 1 && wild) neu("gemischt", n, "gemischt", () => gemischtVon(z, n), () => [gemischtVon(z, n), gemischtVon(v.z, v.n), bruchVon(v)]);
  }
  if (v.n > 1) {
    // Nur eine der beiden Schreibweisen kommt auf den Plan. Die andere kann dann auf der Karte stehen.
    if (Math.random() < 0.6) neu("gemischt", "kurz", "gemischt", () => gemischtVon(v.z, v.n), () => [gemischtVon(v.z, v.n), bruchVon(v)]);
    else neu("unecht", "kurz", "gemischt", () => bruchVon(v), () => [bruchVon(v), gemischtVon(v.z, v.n)]);
  }
  return formen;
}

// Verschiedene Darstellungsarten bevorzugen
function formenWaehlen(v, anzahl, stufe) {
  const rest = mischen(formenFuer(v, stufe)), gewaehlt = [];
  while (gewaehlt.length < anzahl && rest.length) {
    const arten = gewaehlt.map((f) => f.art);
    let i = rest.findIndex((f) => !arten.includes(f.art));
    if (i < 0) i = 0;
    gewaehlt.push(rest.splice(i, 1)[0]);
  }
  return gewaehlt;
}

function planErzeugen(groesse, stufe) {
  const felder = groesse * groesse, zahlen = groesse === 5 ? 9 : 12, abEins = groesse === 5 ? 3 : 4;
  const liste = (t) => mischen(t.split(" ").map(lies));
  const werte = [...liste(UNTER_EINS[stufe]).slice(0, zahlen - abEins), ...liste(AB_EINS[stufe]).slice(0, abEins)];
  const plan = [];
  mischen(werte).forEach((v, i) => {
    const anzahl = Math.floor(felder / zahlen) + (i < felder % zahlen ? 1 : 0);
    formenWaehlen(v, anzahl, stufe).forEach((form) => plan.push({ wert: v, form, besitzer: null }));
  });
  // Hat eine Zahl zu wenige Darstellungen, füllen andere auf.
  while (plan.length < felder) {
    const v = wahl(werte), da = plan.filter((f) => f.wert === v).map((f) => f.form.id);
    const form = formenFuer(v, stufe).find((f) => !da.includes(f.id) && !f.id.endsWith("kurz"));
    if (form) plan.push({ wert: v, form, besitzer: null });
  }
  return mischen(plan);
}

/* ---------- Karten ----------
   { zeigen(), passt(wert), grenzen: Zahlen für den Tipp, begruenden(wert) } */
function wertKarte(v, frei) {
  const da = frei.filter((f) => gleich(f.wert, v)).map((f) => f.form.art);
  const moeglich = [];
  if (v.n === 1) moeglich.push(() => String(v.z));
  else if (v.z < v.n) {
    moeglich.push(() => bruchVon(v), () => bruchVon(v));
    if (inProzent(v) !== null && !da.includes("prozent")) moeglich.push(() => prozentVon(inProzent(v)));
  } else moeglich.push(frei.some((f) => gleich(f.wert, v) && f.form.id === "gemischt kurz") ? () => bruchVon(v) : () => gemischtVon(v.z, v.n));
  return { art: "wert", schluessel: `${v.z}/${v.n}`, zeigen: wahl(moeglich), passt: (w) => gleich(w, v), grenzen: [v], begruenden: () => [] };
}

// 5/8 > 1/2 wird begründet mit 5/8 > 4/8
function vergleichZeigen(w, g) {
  const zeichen = vergleiche(w, g) > 0 ? ">" : vergleiche(w, g) < 0 ? "<" : "=";
  const n = (w.n * g.n) / ggt(w.n, g.n), a = (w.z * n) / w.n, b = (g.z * n) / g.n;
  const satz = [bruchVon(w), ` ${zeichen} `, grenzeZeigen(g)];
  if (w.n === g.n || g.n === 1 || zeichen === "=") return satz;
  return [...satz, ", denn ", bruch(a, n), ` ${zeichen} `, bruch(b, n)];
}
const grenzeZeigen = (g) => (g.z > g.n && g.n > 1 ? gemischtVon(g.z, g.n) : bruchVon(g));

function vergleichsKarte(text) {
  const [a, b] = text.split(" ");
  const kopf = a === ">" ? "größer als" : a === "<" ? "kleiner als" : "zwischen";
  const grenzen = kopf === "zwischen" ? [lies(a), lies(b)] : [lies(b)];
  const passt = (w) => (a === ">" ? vergleiche(w, grenzen[0]) > 0 : a === "<" ? vergleiche(w, grenzen[0]) < 0
    : vergleiche(w, grenzen[0]) > 0 && vergleiche(w, grenzen[1]) < 0);
  return {
    art: "vergleich", schluessel: text, passt, grenzen,
    zeigen: () => el("span", { class: "vergleich-karte" }, el("small", {}, kopf),
      el("span", {}, grenzeZeigen(grenzen[0]), ...(grenzen[1] ? [" und ", grenzeZeigen(grenzen[1])] : []))),
    begruenden(w) {
      if (grenzen.length === 1) return vergleichZeigen(w, grenzen[0]);
      return [grenzeZeigen(grenzen[0]), " < ", bruchVon(w), " < ", grenzeZeigen(grenzen[1])];
    }
  };
}

// Zu jeder Karte gibt es mindestens ein freies Feld. Vergleichskarten sollen nicht zu viel erlauben.
function kartenZiehen(plan, stufe) {
  const frei = plan.filter((f) => f.besitzer === null);
  const werte = mischen([...new Set(frei.map((f) => f.wert))]);
  const karten = [wertKarte(werte[0], frei)];
  if (Math.random() < 0.6 || werte.length === 1) {
    const max = Math.max(2, Math.ceil(frei.length * 0.35));
    const gute = mischen(VERGLEICHE[stufe]).map(vergleichsKarte)
      .find((k) => { const n = frei.filter((f) => k.passt(f.wert)).length; return n >= 2 && n <= max; });
    if (gute) karten.push(gute);
  }
  if (karten.length < 2 && werte.length > 1) karten.push(wertKarte(werte[1], frei));
  return mischen(karten);
}

/* ---------- Reihen ---------- */
// Alle Vierer-Reihen des Plans als Listen von Feldnummern
function alleReihen(g) {
  const reihen = [];
  for (let y = 0; y < g; y++) for (let x = 0; x < g; x++) {
    for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) {
      const ex = x + 3 * dx, ey = y + 3 * dy;
      if (ex >= 0 && ex < g && ey < g) reihen.push([0, 1, 2, 3].map((i) => (y + i * dy) * g + x + i * dx));
    }
  }
  return reihen;
}
const siegReihen = (s) => spiel.reihen.filter((r) => r.every((i) => spiel.plan[i].besitzer === s));

/* ---------- Spiel ---------- */
const $ = (id) => document.getElementById(id);
const einstellung = { modus: "duell", stufe: 1, groesse: 5, gegner: 1 };
const COMPUTER = 1, TIPPS = 3;
const spiel = { plan: [], reihen: [], karten: [], amZug: 0, erster: 0, offen: false, namen: [], tipps: [], richtig: [], falsch: [], fehler: new Set() };
const uhr = [];   // laufende Zeitgeber, damit "Zum Start" alles stoppt
const spaeter = (f, ms) => uhr.push(setTimeout(f, ms));
const istSolo = () => einstellung.modus === "solo";
const computerDran = () => istSolo() && spiel.amZug === COMPUTER;

function zeigeBildschirm(name) {
  for (const b of ["start", "arena", "ende"]) $(b).hidden = b !== name;
  window.scrollTo(0, 0);
  if (name === "arena") groesseAnpassen();
}

// Der Spielplan wird so groß wie möglich, ohne dass man scrollen muss.
function groesseAnpassen() {
  const arena = $("arena");
  if (arena.hidden) return;
  document.documentElement.style.setProperty("--arena-oben", `${Math.round(arena.getBoundingClientRect().top + window.scrollY)}px`);
  const rahmen = $("plan-rahmen");
  const quer = matchMedia("(min-width: 52rem) and (orientation: landscape)").matches;   // wie in spiel.css
  const platz = Math.min(rahmen.clientWidth, Math.max(quer ? rahmen.clientHeight : innerHeight * 0.54, 300));
  $("plan").style.setProperty("--seite", `${Math.floor(platz)}px`);
}
window.addEventListener("resize", groesseAnpassen);

document.querySelectorAll(".wahl").forEach((gruppe) => {
  gruppe.addEventListener("click", (ev) => {
    const knopf = ev.target.closest("button");
    if (!knopf) return;
    gruppe.querySelectorAll("button").forEach((k) => k.setAttribute("aria-pressed", String(k === knopf)));
    const art = gruppe.dataset.wahl, wert = knopf.dataset.wert;
    einstellung[art] = art === "modus" ? wert : Number(wert);
    if (art === "modus") {
      $("spiel").dataset.modus = wert;
      $("name0-titel").textContent = wert === "solo" ? "Dein Name" : "Team 1";
      if (wert === "solo" && $("name0").value === "Türkis") $("name0").value = "";
      if (wert === "duell" && !$("name0").value.trim()) $("name0").value = "Türkis";
    }
  });
});

function starten() {
  abbrechen();
  const g = einstellung.groesse;
  Object.assign(spiel, {
    plan: planErzeugen(g, einstellung.stufe), reihen: alleReihen(g), amZug: spiel.erster,
    tipps: [TIPPS, TIPPS], richtig: [0, 0], falsch: [0, 0], fehler: new Set(),
    namen: istSolo() ? [$("name0").value.trim() || "Du", "Computer"] : [$("name0").value.trim() || "Türkis", $("name1").value.trim() || "Pink"]
  });
  $("plan").style.setProperty("--anzahl", g);
  $("plan").replaceChildren(...spiel.plan.map((f, i) => {
    const inhalt = el("span", { class: "zelle-inhalt" }, f.form.zeigen());
    const zelle = el("button", { type: "button", class: "zelle", tabindex: i ? "-1" : "0" }, inhalt);
    zelle.addEventListener("click", () => { if (!computerDran()) ziehen(i); });
    f.zelle = zelle;
    return zelle;
  }));
  [0, 1].forEach((s) => { $("stand" + s).querySelector(".name").textContent = spiel.namen[s]; });
  melden("", []);
  zeigeBildschirm("arena");
  neuerZug();
}

function staendeZeigen() {
  [0, 1].forEach((s) => {
    $("stand" + s).querySelector(".felder").textContent = spiel.plan.filter((f) => f.besitzer === s).length;
    $("stand" + s).classList.toggle("dran", s === spiel.amZug);
  });
}
function melden(art, inhalt) {
  $("meldung").className = `spiel-meldung ${art}`;
  $("meldung").replaceChildren(...inhalt.map((zeile) => el("p", {}, ...zeile)));
}
function mitZwischen(teile, zeichen) {
  return teile.flatMap((t, i) => (i ? [zeichen, t] : [t]));
}
// "Pfeil bei 6/8 = 3/4" oder "40 % = 40/100 = 2/5"
function ketteZeigen(form) {
  const teile = form.kette();
  if (teile[0] === "Pfeil bei") return ["Pfeil bei ", ...mitZwischen(teile.slice(1), " = ")];
  return mitZwischen(teile, " = ");
}

function neuerZug() {
  spiel.karten = kartenZiehen(spiel.plan, einstellung.stufe);
  spiel.offen = true;
  spiel.plan.forEach((f) => f.zelle.classList.remove("passend", "daneben", "neu"));
  $("leiste").className = `t${spiel.amZug}`;
  $("dran").textContent = computerDran() ? "Der Computer überlegt …" : spiel.namen[spiel.amZug] === "Du" ? "Du bist dran!" : `${spiel.namen[spiel.amZug]} ist dran!`;
  $("karten").replaceChildren(...spiel.karten.map((k) => el("div", { class: `zahlkarte ${k.art}` }, k.zeigen())));
  $("weiter").hidden = true;
  tippKnopf();
  staendeZeigen();
  groesseAnpassen();
  if (computerDran()) spaeter(() => ziehen(computerZug()), 1900);
}
function tippKnopf() {
  $("tipp").hidden = computerDran() || !spiel.offen;
  $("tipp").disabled = spiel.tipps[spiel.amZug] === 0;
  $("tipp").textContent = `Tipp (${spiel.tipps[spiel.amZug]})`;
}

function ziehen(i) {
  const feld = spiel.plan[i], s = spiel.amZug;
  if (!spiel.offen || feld.besitzer !== null) return;
  spiel.offen = false;
  const karte = spiel.karten.find((k) => k.passt(feld.wert));
  const wer = `${spiel.namen[s]}: `;
  if (karte) {
    $("karten").children[spiel.karten.indexOf(karte)].classList.add("getroffen");
    spiel.richtig[s]++;
    feld.besitzer = s;
    feld.zelle.classList.add(`t${s}`, "neu");
    feld.zelle.setAttribute("aria-disabled", "true");
    feld.zelle.append(el("span", { class: "marke", role: "img", "aria-label": `gehört ${spiel.namen[s]}` }, s ? "◆" : "●"));
    const grund = karte.begruenden(feld.wert), kette = ketteZeigen(feld.form);
    // Bei gleichem Wert die Karte ans Ende der Umwandlung setzen, wenn sie dort noch nicht steht
    if (karte.art === "wert" && !feld.form.kette().some((t) => textVon(t) === textVon(karte.zeigen()))) kette.push(" = ", karte.zeigen());
    melden("gut", [[el("strong", {}, `${wer}Richtig!`)], kette, ...(grund.length ? [grund] : [])]);
    tippKnopf();
    staendeZeigen();
    const sieg = siegReihen(s);
    if (sieg.length) {
      sieg.flat().forEach((k) => spiel.plan[k].zelle.classList.add("sieg"));
      $("dran").textContent = "Vier in einer Reihe!";
      spaeter(() => beenden(s), 2600);
    } else if (spiel.plan.every((f) => f.besitzer !== null)) {
      spaeter(() => beenden(null), 2000);
    } else spaeter(weiter, computerDran() ? 2400 : 1500);
    return;
  }
  spiel.falsch[s]++;
  if (!computerDran()) spiel.fehler.add(feld.form.thema);
  feld.zelle.classList.add("daneben");
  spiel.plan.forEach((f) => { if (f.besitzer === null && spiel.karten.some((k) => k.passt(f.wert))) f.zelle.classList.add("passend"); });
  const gegen = spiel.karten.filter((k) => k.art === "vergleich").map((k) => {
    const w = feld.wert, g = k.grenzen.find((x, j) => (k.grenzen.length === 1 ? true : j === 0 ? vergleiche(w, x) <= 0 : vergleiche(w, x) >= 0));
    return ["Aber ", ...vergleichZeigen(w, g)];
  });
  melden("schlecht", [[el("strong", {}, `${wer}Das passt nicht.`)], ["Das Feld zeigt: ", ...ketteZeigen(feld.form)], ...gegen, ["Gepasst hätten die gestrichelten Felder."]]);
  tippKnopf();
  $("weiter").hidden = false;
  $("weiter").focus({ preventScroll: true });
  groesseAnpassen();
}
// Text zum Vergleichen, z. B. "3/4", "1 3/4" oder "75 %"
const textVon = (t) => {
  if (typeof t === "string") return t;
  if (t.classList.contains("bruch")) return [...t.children].map((e) => e.textContent).join("/");
  if (t.classList.contains("gemischt")) return `${t.firstChild.textContent} ${textVon(t.lastChild)}`;
  return t.textContent;
};

function weiter() {
  spiel.amZug = 1 - spiel.amZug;
  neuerZug();
}

// Tipp: die Zahlen auf den Karten in anderen Schreibweisen
function schreibweisen(v) {
  if (v.n === 1) return [String(v.z), bruch(v.z * 3, 3), bruch(v.z * 4, 4), ...(v.z === 1 ? [prozentVon(100)] : [])];
  const p = inProzent(v);
  return [bruchVon(v), ...(v.z > v.n ? [gemischtVon(v.z, v.n)] : []), bruch(v.z * 2, v.n * 2), bruch(v.z * 3, v.n * 3), ...(p !== null ? [prozentVon(p)] : [])];
}
function tippGeben() {
  if (!spiel.offen || computerDran() || !spiel.tipps[spiel.amZug]) return;
  spiel.tipps[spiel.amZug]--;
  const grenzen = spiel.karten.flatMap((k) => k.grenzen);
  melden("hilfe", [[el("strong", {}, "Tipp")], ...grenzen.map((v) => mitZwischen(schreibweisen(v), " = "))]);
  tippKnopf();
  groesseAnpassen();
}

/* ---------- Computergegner ---------- */
// Wie wertvoll ist ein Feld? Eigene Reihen ausbauen, gegnerische Reihen stoppen.
function feldWert(i, s) {
  let summe = 0;
  for (const r of spiel.reihen) {
    if (!r.includes(i)) continue;
    const eigene = r.filter((k) => spiel.plan[k].besitzer === s).length;
    const fremde = r.filter((k) => spiel.plan[k].besitzer === 1 - s).length;
    if (!fremde) summe += [1, 10, 120, 10000][eigene];
    else if (!eigene) summe += [0, 7, 90, 2000][fremde];
  }
  return summe + Math.random();
}
function computerZug() {
  const { patzer, planlos } = { 1: { patzer: 0.25, planlos: 0.6 }, 2: { patzer: 0.12, planlos: 0.25 }, 3: { patzer: 0.03, planlos: 0 } }[einstellung.gegner];
  const frei = spiel.plan.map((f, i) => i).filter((i) => spiel.plan[i].besitzer === null);
  const passt = (i) => spiel.karten.some((k) => k.passt(spiel.plan[i].wert));
  const gute = frei.filter(passt), schlechte = frei.filter((i) => !passt(i));
  if (schlechte.length && Math.random() < patzer) return wahl(schlechte);
  if (Math.random() < planlos) return wahl(gute);
  const werte = new Map(gute.map((i) => [i, feldWert(i, COMPUTER)]));
  return gute.reduce((a, b) => (werte.get(b) > werte.get(a) ? b : a));
}

/* ---------- Ende ---------- */
function beenden(s) {
  const felder = [0, 1].map((t) => spiel.plan.filter((f) => f.besitzer === t).length);
  const voll = s === null;
  if (voll && felder[0] !== felder[1]) s = felder[0] > felder[1] ? 0 : 1;
  const verloren = istSolo() && s === COMPUTER;
  $("pokal").textContent = s === null ? "🤝" : verloren ? "🤖" : "🏆";
  $("sieger").textContent = s === null ? "Unentschieden!" : spiel.namen[s] === "Du" ? "Du gewinnst!" : `${spiel.namen[s]} gewinnt!`;
  $("sieger").className = s === null ? "" : `t${s}`;
  const quote = (t) => `${spiel.namen[t]}: ${spiel.richtig[t]} von ${spiel.richtig[t] + spiel.falsch[t]} Zügen richtig.`;
  $("statistik").textContent = (voll ? `Der Plan ist voll. Es zählt, wer mehr Felder hat: ${felder[0]} zu ${felder[1]}. ` : "")
    + (istSolo() ? quote(0) : `${quote(0)} ${quote(1)}`);
  $("wiederholen").hidden = !spiel.fehler.size;
  $("wiederholen").replaceChildren(el("p", {}, "Hier gab es Fehler. Das kannst du dir noch einmal ansehen:"),
    el("ul", {}, ...[...spiel.fehler].map((t) => el("li", {}, el("a", { href: `../${THEMEN[t][0]}/index.html` }, THEMEN[t][1])))));
  $("revanche").textContent = istSolo() ? "Nochmal!" : "Revanche!";
  zeigeBildschirm("ende");
  if (s !== null && !verloren) konfetti(s ? ["#db2777", "#f9a8d4", "#fbbf24", "#7c3aed"] : ["#0d9488", "#5eead4", "#fbbf24", "#2563eb"]);
}

function abbrechen() {
  spiel.offen = false;
  while (uhr.length) clearTimeout(uhr.pop());
}
function zumStart() { abbrechen(); zeigeBildschirm("start"); }

$("los").addEventListener("click", () => { spiel.erster = istSolo() ? 0 : zufall(0, 1); starten(); });
$("revanche").addEventListener("click", () => { spiel.erster = 1 - spiel.erster; starten(); });   // Anfangen im Wechsel
$("zumstart").addEventListener("click", zumStart);
$("abbruch").addEventListener("click", zumStart);
$("tipp").addEventListener("click", tippGeben);
$("weiter").addEventListener("click", () => { if (!$("weiter").hidden) { $("weiter").hidden = true; weiter(); } });

// Mit den Pfeiltasten über den Plan gehen, mit Enter wählen
$("plan").addEventListener("keydown", (ev) => {
  const g = einstellung.groesse, i = [...$("plan").children].indexOf(document.activeElement);
  const x = i % g, y = Math.floor(i / g);
  const ziel = { ArrowLeft: x > 0 && i - 1, ArrowRight: x < g - 1 && i + 1, ArrowUp: y > 0 && i - g, ArrowDown: y < g - 1 && i + g }[ev.key];
  if (ziel === undefined || i < 0) return;
  ev.preventDefault();
  if (ziel === false) return;
  $("plan").children[i].tabIndex = -1;
  $("plan").children[ziel].tabIndex = 0;
  $("plan").children[ziel].focus();
});

/* ---------- Konfetti ---------- */
function konfetti(farben) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const leinwand = $("konfetti"), ctx = leinwand.getContext("2d");
  const b = (leinwand.width = innerWidth), h = (leinwand.height = innerHeight);
  const teile = Array.from({ length: 160 }, () => ({
    x: Math.random() * b, y: -20 - Math.random() * h * 0.5, vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 3,
    w: 6 + Math.random() * 8, h: 4 + Math.random() * 6, dreh: Math.random() * 6, vd: (Math.random() - 0.5) * 0.3, farbe: wahl(farben)
  }));
  const start = performance.now();
  (function bildZeichnen(jetzt) {
    ctx.clearRect(0, 0, b, h);
    for (const t of teile) {
      t.x += t.vx; t.y += t.vy; t.dreh += t.vd;
      ctx.save(); ctx.translate(t.x, t.y); ctx.rotate(t.dreh); ctx.fillStyle = t.farbe;
      ctx.fillRect(-t.w / 2, -t.h / 2, t.w, t.h); ctx.restore();
    }
    if (jetzt - start < 4000) requestAnimationFrame(bildZeichnen); else ctx.clearRect(0, 0, b, h);
  })(start);
}

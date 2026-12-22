/* Komma-Frosch: Größen umrechnen durch Verschieben des Kommas.
   Zu zweit als Wettrennen, allein auf der Flucht vor dem Storch.
   Es wird nichts gespeichert. Schließt man die Seite, ist das Spiel vorbei. */
"use strict";

/* ---------- Einheiten ---------- */
// Von groß nach klein. stellen = Verschiebung bis zur nächsten Einheit.
const TREPPEN = {
  laenge: [["km", 3], ["m", 1], ["dm", 1], ["cm", 1], ["mm", 0]],
  masse: [["t", 3], ["kg", 3], ["g", 0]],
  geld: [["€", 2], ["ct", 0]]
};
// [größere, kleinere Einheit, Stellen, größte sinnvolle Zahl in der größeren Einheit]
const PAARE = {
  laenge: [["m", "cm", 2, 99], ["cm", "mm", 1, 99], ["km", "m", 3, 99], ["dm", "cm", 1, 99], ["m", "dm", 1, 99], ["m", "mm", 3, 9]],
  masse: [["kg", "g", 3, 99], ["t", "kg", 3, 99]],
  geld: [["€", "ct", 2, 99]]
};

/* ---------- Aufgaben ----------
   Eine Zahl besteht aus den Ziffern (Text) und der Stelle des Kommas:
   "205" mit komma 1 ist 2,05. "35" mit komma 2 ist 35.
   Eine Aufgabe: { ziffern, komma, von, nach, stellen, ziel, punkte }, ziel = richtige Stelle des Kommas */
const ohneVornull = (t) => t.replace(/^0+(?=\d)/, "");
// Text der Zahl, wenn das Komma an der Stelle k steht
function zahlText(ziffern, k, einheit) {
  let t = ziffern;
  if (k < 1) { t = "0".repeat(1 - k) + t; k = 1; }
  if (k > t.length) t = t.padEnd(k, "0");
  const ganz = ohneVornull(t.slice(0, k));
  let nach = t.slice(k).replace(/0+$/, "");
  if (einheit === "€" && nach.length === 1) nach += "0";
  return ganz + (nach ? "," + nach : "");
}
const mitEinheit = (ziffern, k, einheit) => `${zahlText(ziffern, k, einheit)} ${einheit}`;

/* Wie schwer ist die Aufgabe? Es kommt darauf an, wie viele Nullen fehlen:
   1 = keine (2,35 m → cm), 2 = eine (2,5 m → cm), 3 = mehrere (0,05 m, 3 kg → g) oder von Komma zu Komma nach links */
function schwierigkeit(ziffern, komma, ziel) {
  if (ziel > komma) {
    const fehlen = Math.max(0, ziel - ziffern.length);
    return fehlen > 1 ? 3 : fehlen + 1;
  }
  const vornullen = ziffern.length - ohneVornull(ziffern).length;
  const fehlen = Math.max(0, 1 - ziel) + vornullen;
  if (komma < ziffern.length || fehlen > 1) return 3;
  return fehlen + 1;
}

function aufgabeErzeugen(punkte, art) {
  for (;;) {
    const [gross, klein, stellen, max] = wahl(art === "alle" ? PAARE[wahl(["laenge", "laenge", "masse", "geld"])] : PAARE[art]);
    const nachKlein = Math.random() < 0.5;
    const von = nachKlein ? gross : klein, nach = nachKlein ? klein : gross;
    let ziffern, komma;
    if (nachKlein) {
      const ganz = String(Math.random() < 0.3 ? 0 : zufall(1, wahl([9, 9, max])));
      let anzahl = von === "€" ? wahl([0, 2, 2]) : zufall(0, { cm: 1, dm: 2 }[von] || 3);   // nichts wie 1,093 dm
      let bruchteil = "";
      while (bruchteil.length < anzahl) bruchteil += Math.random() < 0.25 ? "0" : zufall(1, 9);
      if (anzahl && (von === "€" ? /^00$/ : /0$/).test(bruchteil)) continue;
      if (Number(ganz) + Number(bruchteil) === 0) continue;
      ziffern = ganz + bruchteil; komma = ganz.length;
      if (nach === "ct" && anzahl > stellen) continue;                       // keine halben Cent
    } else {
      const laenge = zufall(1, Math.min(5, stellen + 2));
      let z = zufall(10 ** (laenge - 1), 10 ** laenge - 1);
      if (laenge > 1 && Math.random() < 0.35) z = Math.round(z / 10) * 10;
      ziffern = String(z); komma = ziffern.length;
      if (["cm", "dm", "m", "g", "kg"].includes(von) && laenge < 4 && z % 10 && Math.random() < 0.2) {   // 12,5 cm = 0,125 m
        ziffern = ziffern.length > 1 ? ziffern : "0" + ziffern;
        komma = ziffern.length - 1;
      }
    }
    const ziel = komma + (nachKlein ? stellen : -stellen);
    // Weder riesige Zahlen noch viele Stellen nach dem Komma
    if (ziffern.length > 5 || ohneVornull(ziffern.padEnd(ziel, "0")).length > 5) continue;
    const nachkomma = zahlText(ziffern, ziel).split(",")[1] || "";
    if (nachkomma.length > 3 || (nach === "€" && nachkomma.length > 2)) continue;
    if (schwierigkeit(ziffern, komma, ziel) !== punkte) continue;
    return { ziffern, komma, von, nach, stellen, ziel, punkte };
  }
}
function auswahlErzeugen() {
  const alle = [];
  for (const punkte of [1, 2, 3]) {
    let a;
    do { a = aufgabeErzeugen(punkte, einstellung.art); } while (spiel.letzte.includes(schluessel(a)));
    alle.push(a);
  }
  spiel.letzte = [...spiel.letzte, ...alle.map(schluessel)].slice(-12);
  return alle;
}
const schluessel = (a) => mitEinheit(a.ziffern, a.komma, a.von) + a.nach;

// "2 Stellen nach rechts"
const stellenText = (n) => `${Math.abs(n)} ${Math.abs(n) === 1 ? "Stelle" : "Stellen"} nach ${n > 0 ? "rechts" : "links"}`;
function regelText(a) {
  const rechts = a.ziel > a.komma, gross = rechts ? a.von : a.nach, klein = rechts ? a.nach : a.von;
  return `1 ${gross} = ${10 ** a.stellen} ${klein}. Das ${a.stellen === 1 ? "ist eine Null, also 1 Stelle" : `sind ${a.stellen} Nullen, also ${a.stellen} Stellen`}.`;
}
function richtungText(a) {
  return a.ziel > a.komma ? `${a.nach} ist kleiner als ${a.von}. Man braucht also mehr davon: Das Komma hüpft nach rechts.`
    : `${a.nach} ist größer als ${a.von}. Man braucht also weniger davon: Das Komma hüpft nach links.`;
}

/* ---------- Zeichnungen ---------- */
// Tiere sind um (0, 0) gezeichnet und stehen bei y = 0
function froschBild(klasse) {
  return svg("g", { class: `frosch ${klasse}` },
    svg("ellipse", { class: "haut", cx: -17, cy: -7, rx: 10, ry: 7 }), svg("ellipse", { class: "haut", cx: 17, cy: -7, rx: 10, ry: 7 }),
    svg("ellipse", { class: "haut", cx: 0, cy: -16, rx: 20, ry: 15 }), svg("ellipse", { class: "bauch", cx: 0, cy: -10, rx: 12, ry: 8 }),
    ...[-10, 10].flatMap((x) => [svg("circle", { class: "haut", cx: x, cy: -30, r: 8 }), svg("circle", { class: "weiss", cx: x, cy: -31, r: 5 }), svg("circle", { class: "dunkel", cx: x + 1, cy: -31, r: 2.5 })]),
    svg("path", { class: "mund", d: "M-9 -19 Q0 -12 9 -19" }));
}
function storchBild() {
  return svg("g", { class: "storch" },
    svg("path", { class: "beine", d: "M-4 -24 V0 H3 M5 -24 V0 H12" }),
    svg("ellipse", { class: "weiss rand", cx: -2, cy: -34, rx: 19, ry: 12 }), svg("path", { class: "dunkel", d: "M-24 -36 Q-10 -20 6 -30 Q-8 -40 -24 -36 Z" }),
    svg("path", { class: "hals", d: "M12 -38 Q20 -48 12 -58" }), svg("path", { class: "hals innen", d: "M12 -38 Q20 -48 12 -58" }),
    svg("circle", { class: "weiss rand", cx: 13, cy: -62, r: 8 }), svg("path", { class: "schnabel", d: "M20 -66 L46 -58 L19 -58 Z" }), svg("circle", { class: "dunkel", cx: 15, cy: -64, r: 2 }));
}


// Der Teich: je Frosch eine Reihe Seerosen, links und rechts das Ufer
const VORSPRUNG = 4;   // allein: So viele Seerosen liegt der Storch zurück
const letztesFeld = () => einstellung.weg + (istSolo() ? VORSPRUNG : 0);
const feldX = (i) => 50 + (i * 900) / letztesFeld();
const reiheY = (s) => (istSolo() ? 95 : 72 + s * 82);
function teichZeichnen() {
  const hoehe = istSolo() ? 125 : 175, n = letztesFeld();
  const bild = svg("svg", { viewBox: `0 0 1000 ${hoehe}` },
    svg("rect", { class: "wasser", width: 1000, height: hoehe, rx: 18 }),
    svg("path", { class: "ufer", d: `M18 0 H92 Q70 ${hoehe / 4} 88 ${hoehe / 2} T80 ${hoehe} H18 Q0 ${hoehe} 0 ${hoehe - 18} V18 Q0 0 18 0 Z` }),
    svg("path", { class: "ufer", d: `M982 0 H908 Q930 ${hoehe / 4} 912 ${hoehe / 2} T920 ${hoehe} H982 Q1000 ${hoehe} 1000 ${hoehe - 18} V18 Q1000 0 982 0 Z` }));
  if (istSolo()) bild.children[1].classList.add("nass");
  const breite = Math.min(27, 400 / n);
  spieler().forEach((s) => {
    for (let i = 0; i < n; i++) {
      if (!istSolo() && i === 0) continue;
      bild.append(svg("ellipse", { class: "seerose", cx: feldX(i), cy: reiheY(s), rx: breite, ry: 9 }));
    }
  });
  bild.append(svg("path", { class: "fahne", d: `M966 ${hoehe / 2 + 10} V22 M966 22 L990 31 L966 40` }));
  spiel.tiere = spieler().map((s) => { const g = svg("g", { class: "tier" }, froschBild(`t${s}`)); bild.append(g); return g; });
  if (istSolo()) { spiel.storchBild = svg("g", { class: "tier" }, storchBild()); bild.append(spiel.storchBild); }
  $("teich").replaceChildren(bild);
  tiereSetzen();
}
function tiereSetzen() {
  spieler().forEach((s) => { spiel.tiere[s].style.transform = `translate(${feldX(spiel.ort[s])}px, ${reiheY(s) + 3}px)`; });
  if (istSolo()) spiel.storchBild.style.transform = `translate(${feldX(spiel.storch) - (spiel.storch >= spiel.ort[0] ? 28 : 0)}px, ${reiheY(0) + 5}px)`;
  $("teich").setAttribute("aria-label", spieler().map((s) => `${spiel.namen[s]}: noch ${letztesFeld() - spiel.ort[s]} bis zum Ufer.`).join(" ")
    + (istSolo() ? ` Der Storch ist ${spiel.ort[0] - spiel.storch} Seerosen hinter dir.` : ""));
}

/* ---------- Spiel ---------- */
const $ = (id) => document.getElementById(id);
const einstellung = { modus: "duell", art: "alle", weg: 16, storch: 1 };
const spiel = { ort: [0, 0], storch: 0, runde: 0, amZug: 0, erster: 0, namen: [], letzte: [], aufgaben: [], aufgabe: null, stelle: 0, offen: false, hilfe: false, richtig: [0, 0], falsch: [0, 0], fehler: {}, tiere: [] };
const uhr = [];   // laufende Zeitgeber, damit "Zum Start" alles stoppt
const spaeter = (f, ms) => uhr.push(setTimeout(f, ms));
const istSolo = () => einstellung.modus === "solo";
const spieler = () => (istSolo() ? [0] : [0, 1]);

function zeigeBildschirm(name) {
  for (const b of ["start", "arena", "ende"]) $(b).hidden = b !== name;
  window.scrollTo(0, 0);
}

document.querySelectorAll(".wahl").forEach((gruppe) => {
  gruppe.addEventListener("click", (ev) => {
    const knopf = ev.target.closest("button");
    if (!knopf) return;
    gruppe.querySelectorAll("button").forEach((k) => k.setAttribute("aria-pressed", String(k === knopf)));
    const art = gruppe.dataset.wahl, wert = knopf.dataset.wert;
    einstellung[art] = art === "modus" || art === "art" ? wert : Number(wert);
    if (art === "modus") {
      $("spiel").dataset.modus = wert;
      $("name0-titel").textContent = wert === "solo" ? "Dein Name" : "Frosch 1";
      if (wert === "solo" && $("name0").value === "Quaki") $("name0").value = "";
      if (wert === "duell" && !$("name0").value.trim()) $("name0").value = "Quaki";
    }
  });
});

function starten() {
  abbrechen();
  Object.assign(spiel, {
    ort: istSolo() ? [VORSPRUNG, 0] : [0, 0], storch: 0, runde: 0, amZug: istSolo() ? 0 : spiel.erster, letzte: [],
    richtig: [0, 0], falsch: [0, 0], fehler: { richtung: 0, anzahl: 0 },
    namen: istSolo() ? [$("name0").value.trim() || "Du"] : [$("name0").value.trim() || "Quaki", $("name1").value.trim() || "Hüpfer"]
  });
  teichZeichnen();
  zeigeBildschirm("arena");
  neuerZug();
}

function neuerZug() {
  const s = spiel.amZug;
  spiel.aufgaben = auswahlErzeugen();
  spiel.aufgabe = null;
  spiel.offen = false;
  $("tafel").className = `t${s}`;
  spiel.tiere.forEach((t, i) => t.classList.toggle("dran", i === s && !istSolo()));
  $("dran").textContent = spiel.namen[s] === "Du" ? "Such dir eine Aufgabe aus!" : `${spiel.namen[s]}, such dir eine Aufgabe aus!`;
  $("aufgabe").hidden = true;
  $("auswahl").hidden = false;
  $("auswahl").replaceChildren(...spiel.aufgaben.map((a) => {
    const knopf = el("button", { type: "button", class: "aufgaben-karte" },
      el("span", { class: "karten-frage" }, el("span", {}, mitEinheit(a.ziffern, a.komma, a.von)), el("span", {}, `= ? ${a.nach}`)),
      el("span", { class: "lohn" }, `${a.punkte} ${a.punkte === 1 ? "Seerose" : "Seerosen"}`));
    knopf.addEventListener("click", () => aufgabeStarten(a));
    return knopf;
  }));
}

function aufgabeStarten(a) {
  Object.assign(spiel, { aufgabe: a, stelle: a.komma, offen: true, hilfe: false });
  $("dran").textContent = spiel.namen[spiel.amZug] === "Du" ? "Lass das Komma hüpfen!" : `${spiel.namen[spiel.amZug]}, lass das Komma hüpfen!`;
  $("frage").replaceChildren(el("span", { class: "nowrap" }, mitEinheit(a.ziffern, a.komma, a.von)), " = ", el("span", { class: "nowrap" }, `? ${a.nach}`));
  $("auswahl").hidden = true;
  $("aufgabe").hidden = false;
  $("steuerung").hidden = $("fertig").hidden = $("hilfe").hidden = false;
  $("weiter").hidden = $("treppe").hidden = true;
  $("hilfe").textContent = a.punkte > 1 ? "Einheitentreppe (−1 Seerose)" : "Einheitentreppe";
  melden("", []);
  ziffernZeigen();
}

/* Die Ziffern bleiben stehen, nur das Komma hüpft. Links und rechts sind je 3 leere Plätze,
   auf denen Nullen erscheinen, sobald man sie braucht. */
const PLAETZE = 3;
function ziffernZeigen(sprung = 0) {
  const { ziffern } = spiel.aufgabe, k = spiel.stelle, n = ziffern.length;
  const ersteEchte = n - ohneVornull(ziffern).length;
  const teile = [];
  for (let i = -PLAETZE; i <= n + PLAETZE; i++) {
    if (i === k) {
      const bild = svg("svg", { viewBox: "-30 -42 60 44", "aria-hidden": "true" }, froschBild(`t${spiel.amZug}`));
      const lage = sprung ? (sprung > 0 ? " von-links" : " von-rechts") : "";
      teile.push(el("span", { class: `komma-ort${k >= n ? " am-ende" : ""}` }, el("span", { class: `komma-frosch${lage}` }, bild), el("span", { class: "komma" }, ",")));
    }
    if (i === n + PLAETZE) break;
    const da = i >= 0 && i < n, noetig = da || (i < 0 && i >= k - 1) || (i >= n && i < k);
    const ziffer = da ? ziffern[i] : noetig ? "0" : "";
    // Nullen, die man weglassen kann, werden blass
    const letzteEchte = n - 1 - /0*$/.exec(ziffern)[0].length;
    const blass = noetig && ((i < k - 1 && i < ersteEchte) || (i >= k && i > letzteEchte));
    teile.push(el("span", { class: "ziffer" + (noetig ? "" : " leer") + (da ? "" : " neu") + (blass ? " blass" : "") }, ziffer));
  }
  $("ziffern").replaceChildren(...teile);
  $("ziffern").style.setProperty("--plaetze", n + 2 * PLAETZE);
  $("ziffern").setAttribute("role", "img");
  $("ziffern").setAttribute("aria-label", `Die Zahl ist jetzt ${zahlText(ziffern, k)}`);
  const weg = k - spiel.aufgabe.komma;
  $("spruenge").textContent = weg ? stellenText(weg) : "Noch nicht gehüpft";
  $("fertig").disabled = weg === 0;
  $("links").disabled = k <= 1 - PLAETZE;
  $("rechts").disabled = k >= n + PLAETZE;
}
function huepfen(r) {
  if (!spiel.offen) return;
  const k = spiel.stelle + r;
  if (k < 1 - PLAETZE || k > spiel.aufgabe.ziffern.length + PLAETZE) return;
  spiel.stelle = k;
  ziffernZeigen(r);
}

function melden(art, zeilen) {
  $("meldung").className = `spiel-meldung ${art}`;
  $("meldung").replaceChildren(...zeilen.map((z, i) => el("p", {}, i ? z : el("strong", {}, z))));
}

function treppeZeigen() {
  const a = spiel.aufgabe;
  const treppe = Object.values(TREPPEN).find((t) => t.some(([e]) => e === a.von));
  const teile = [];
  treppe.forEach(([e, stellen], i) => {
    teile.push(el("span", { class: "stufe" + (e === a.von ? " von" : e === a.nach ? " nach" : "") }, e));
    if (i < treppe.length - 1) teile.push(el("span", { class: "abstand-stufe" }, el("small", {}, `· ${10 ** stellen}`), el("span", { "aria-hidden": "true" }, "⟶"), el("small", {}, `${stellen} ${stellen === 1 ? "Stelle" : "Stellen"}`)));
  });
  $("treppe").replaceChildren(el("div", { class: "stufen-reihe" }, ...teile),
    el("p", {}, "Zur kleineren Einheit: Komma nach rechts. Zur größeren Einheit: Komma nach links."));
  $("treppe").hidden = false;
}
function hilfeGeben() {
  if (!spiel.offen || spiel.hilfe) return;
  spiel.hilfe = true;
  $("hilfe").hidden = true;
  treppeZeigen();
}

function pruefen() {
  const a = spiel.aufgabe, s = spiel.amZug;
  if (!spiel.offen || spiel.stelle === a.komma) return;
  spiel.offen = false;
  $("steuerung").hidden = $("fertig").hidden = $("hilfe").hidden = true;
  const loesung = `${mitEinheit(a.ziffern, a.komma, a.von)} = ${mitEinheit(a.ziffern, a.ziel, a.nach)}`;
  const weg = spiel.stelle - a.komma, soll = a.ziel - a.komma;
  if (weg === soll) {
    const lohn = Math.max(1, a.punkte - (spiel.hilfe ? 1 : 0));
    spiel.richtig[s]++;
    spiel.ort[s] = Math.min(letztesFeld(), spiel.ort[s] + lohn);
    melden("gut", [`Richtig! ${lohn} ${lohn === 1 ? "Seerose" : "Seerosen"} weiter.`, loesung, `${regelText(a)}`]);
  } else {
    spiel.falsch[s]++;
    $("treppe").hidden = true;
    const zeilen = ["Das stimmt noch nicht. Dein Frosch bleibt sitzen."];
    if (Math.sign(weg) !== Math.sign(soll)) {
      spiel.fehler.richtung++;
      zeilen.push((weg === -soll ? "Die Anzahl stimmt, aber die Richtung nicht. " : "") + richtungText(a));
    }
    if (Math.abs(weg) !== Math.abs(soll)) {
      spiel.fehler.anzahl++;
      zeilen.push((Math.sign(weg) === Math.sign(soll) ? "Die Richtung stimmt, aber die Anzahl nicht. " : "") + regelText(a));
    }
    zeilen.push(`Richtig ist: ${loesung}`);
    melden("schlecht", zeilen);
    // Den richtigen Weg noch einmal vormachen
    const r = Math.sign(soll);
    spaeter(() => { spiel.stelle = a.komma; ziffernZeigen(); }, 900);
    for (let i = 1; i <= Math.abs(soll); i++) spaeter(() => { spiel.stelle = a.komma + i * r; ziffernZeigen(r); }, 900 + i * 650);
  }
  if (istSolo() && spiel.ort[0] < letztesFeld()) {
    spiel.runde++;
    // müde: 1 pro Zug, wach: abwechselnd 1 und 2, hungrig: 2
    spiel.storch += einstellung.storch === 1 ? 1 : einstellung.storch === 3 ? 2 : 1 + (spiel.runde % 2 ? 0 : 1);
    spiel.storch = Math.min(spiel.storch, spiel.ort[0]);
  }
  tiereSetzen();
  if (weg === soll) {
    const frosch = spiel.tiere[s].firstChild;
    frosch.classList.remove("springt");
    void frosch.getBoundingClientRect();   // Animation neu starten
    frosch.classList.add("springt");
  }
  $("weiter").hidden = false;
  $("weiter").focus({ preventScroll: true });
}

function weiter() {
  while (uhr.length) clearTimeout(uhr.pop());
  $("weiter").hidden = true;
  if (istSolo()) {
    if (spiel.ort[0] >= letztesFeld() || spiel.storch >= spiel.ort[0]) beenden();
    else neuerZug();
    return;
  }
  const rundeFertig = spiel.amZug !== spiel.erster;   // Beide sollen gleich oft dran sein
  if (rundeFertig && spiel.ort.some((o) => o >= letztesFeld())) { beenden(); return; }
  spiel.amZug = 1 - spiel.amZug;
  neuerZug();
  if (!rundeFertig && spiel.ort[spiel.erster] >= letztesFeld()) {
    $("dran").textContent = `${spiel.namen[spiel.erster]} ist am Ufer! Letzter Zug für ${spiel.namen[spiel.amZug]}.`;
  }
}

/* ---------- Ende ---------- */
function beenden() {
  const ziel = letztesFeld(), da = spieler().filter((s) => spiel.ort[s] >= ziel);
  const du = spiel.namen[0] === "Du";
  let text, s = null, bild = "🏆";
  if (istSolo()) {
    if (da.length) { s = 0; text = du ? "Du bist entkommen!" : `${spiel.namen[0]} ist entkommen!`; }
    else { bild = "🪶"; text = "Der Storch war schneller!"; }
  } else if (da.length === 2) { bild = "🤝"; text = "Unentschieden!"; }
  else { s = da[0]; text = `${spiel.namen[s]} gewinnt!`; }
  $("pokal").textContent = bild;
  $("sieger").textContent = text;
  $("sieger").className = s === null ? "" : `t${s}`;
  $("statistik").textContent = spieler().map((i) => `${spiel.namen[i]}: ${spiel.richtig[i]} von ${spiel.richtig[i] + spiel.falsch[i]} Aufgaben richtig.`).join(" ");
  const { richtung, anzahl } = spiel.fehler, tipps = [];
  if (richtung) tipps.push(el("li", {}, el("strong", {}, "Richtung: "), "Kleinere Einheit, größere Zahl, Komma nach rechts. Größere Einheit, kleinere Zahl, Komma nach links."));
  if (anzahl) tipps.push(el("li", {}, el("strong", {}, "Anzahl der Stellen: "), "Zähle die Nullen der Umrechnungszahl. 1 kg = 1000 g hat 3 Nullen, also 3 Stellen."));
  $("wiederholen").hidden = !tipps.length;
  $("wiederholen").replaceChildren(el("p", {}, "Darauf kannst du beim nächsten Mal achten:"), el("ul", {}, ...tipps),
    el("p", {}, el("a", { href: "../groessen/index.html" }, "Dezimalschreibweise bei Größen nachlesen")));
  $("revanche").textContent = istSolo() ? "Nochmal!" : "Revanche!";
  zeigeBildschirm("ende");
  if (s !== null) konfetti(["#16a34a", "#7c3aed", "#facc15", "#ec4899", "#0ea5e9"]);
}

function abbrechen() {
  spiel.offen = false;
  while (uhr.length) clearTimeout(uhr.pop());
}
function zumStart() { abbrechen(); zeigeBildschirm("start"); }

$("los").addEventListener("click", () => { spiel.erster = zufall(0, 1); starten(); });
$("revanche").addEventListener("click", () => { spiel.erster = 1 - spiel.erster; starten(); });   // Anfangen im Wechsel
$("zumstart").addEventListener("click", zumStart);
$("abbruch").addEventListener("click", zumStart);
$("links").addEventListener("click", () => huepfen(-1));
$("rechts").addEventListener("click", () => huepfen(1));
$("hilfe").addEventListener("click", hilfeGeben);
$("fertig").addEventListener("click", pruefen);
$("weiter").addEventListener("click", () => { if (!$("weiter").hidden) weiter(); });

// Tastatur: Pfeiltasten zum Hüpfen, Enter für "Fertig"
document.addEventListener("keydown", (ev) => {
  if ($("arena").hidden || !spiel.offen || ev.ctrlKey || ev.metaKey || ev.altKey) return;
  if (ev.key === "ArrowLeft" || ev.key === "ArrowRight") { ev.preventDefault(); huepfen(ev.key === "ArrowLeft" ? -1 : 1); }
  else if (ev.key === "Enter" && !ev.repeat && !ev.target.closest("button, a")) { ev.preventDefault(); pruefen(); }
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

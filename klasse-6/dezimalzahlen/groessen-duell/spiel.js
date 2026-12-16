/* Größen-Duell: Tauziehen für zwei Spieler an einem Gerät.
   Es wird nichts gespeichert. Schließt man die Seite, ist das Spiel vorbei. */
"use strict";

/* ---------- Fragen ---------- */
// Jede Einheit ist 10^EXP mal so groß wie die kleinste Einheit ihrer Art.
const EXP = { "€": 2, ct: 0, km: 6, m: 3, dm: 2, cm: 1, mm: 0, t: 9, kg: 6, g: 3 };
const ART = { "€": "geld", ct: "geld", km: "laenge", m: "laenge", dm: "laenge", cm: "laenge", mm: "laenge", t: "masse", kg: "masse", g: "masse" };
// Paare [größere, kleinere Einheit], die nach und nach dazukommen
const PAARE = [
  [["€", "ct"], ["m", "cm"]],
  [["kg", "g"], ["km", "m"], ["cm", "mm"]],
  [["t", "kg"], ["m", "mm"], ["m", "dm"]]
];

function paarFuer(stufe) {
  const [G, K] = wahl(PAARE.slice(0, stufe).flat());
  const d = EXP[G] - EXP[K];
  return { G, K, d, R: 10 ** d };
}
function ohneNullen(z, k) {
  while (k > 0 && z % 10 === 0) { z /= 10; k--; }
  return { z, k };
}
// Text für den Wert z / 10^k in einer Einheit. Euro immer mit zwei Nachkommastellen, wenn möglich.
function wertText(z, k, einheit) {
  let w = ohneNullen(z, k);
  if (einheit === "€" && w.k > 0 && w.k < 2) w = { z: w.z * 10 ** (2 - w.k), k: 2 };
  return `${dezimalText(w.z, w.k)} ${einheit}`;
}
// n ist die Maßzahl in der kleineren Einheit
const gText = (n, p) => wertText(n, p.d, p.G);
const kText = (n, p) => wertText(n, 0, p.K);

function menge(stufe, p, mitGanzen = true) {
  let g = zufall(mitGanzen || stufe === 1 ? 1 : 0, 9);
  let rest = p.d === 1 ? zufall(1, 9) : zufall(p.R / 10, p.R - 1);
  if (stufe >= 2 && p.d > 1 && Math.random() < 0.4) rest = zufall(1, p.R / 10 - 1);       // 2,05 kg
  else if (stufe >= 2 && p.d > 1 && Math.random() < 0.25) rest = zufall(1, 9) * (p.R / 10); // 3,5 m
  if (g === 0 && rest === 0) g = 1;
  return g * p.R + rest;
}

// Vier Antworten: die richtige und drei falsche, alle verschieden
function antwortenAus(richtig, falsche) {
  const texte = [richtig];
  for (const f of mischen(falsche)) if (texte.length < 4 && !texte.includes(f)) texte.push(f);
  return texte.map((text, i) => ({ text, richtig: i === 0 }));
}

const FRAGEN = {
  // 2,5 kg = ? g  oder  250 cm = ? m. Falsch: Komma um eine oder zwei Stellen zu weit oder zu kurz verschoben.
  umrechnen(stufe) {
    const p = paarFuer(stufe), n = menge(stufe, p, false);
    if (Math.random() < 0.5) {
      const falsche = [kText(n * 10, p), wertText(n, 1, p.K), kText(n * 100, p), wertText(n, 2, p.K), kText(n * 1000, p)];
      return { frage: `Wie viel ${p.K} sind ${gText(n, p)}?`, optionen: antwortenAus(kText(n, p), falsche),
        erklaerung: `${gText(n, p)} = ${kText(n, p)}` };
    }
    const falsche = [wertText(n, p.d - 1, p.G), wertText(n, p.d + 1, p.G), wertText(n, Math.max(0, p.d - 2), p.G), wertText(n, p.d + 2, p.G)];
    return { frage: `Wie viel ${p.G} sind ${kText(n, p)}?`, optionen: antwortenAus(gText(n, p), falsche),
      erklaerung: `${kText(n, p)} = ${gText(n, p)}` };
  },
  // 3 € 5 ct = ?  Falsch: 3,5 € oder 5,3 €
  zwei(stufe) {
    const p = paarFuer(stufe), n = menge(stufe, p, true), g = Math.floor(n / p.R), rest = n % p.R;
    const L = String(rest).length;
    const falsche = [
      wertText(g * 10 ** L + rest, L, p.G),                          // 3 € 5 ct → 3,5 €
      wertText(rest * 10 ** String(g).length + g, String(g).length, p.G),   // 5,3 €
      wertText(n, p.d - 1, p.G), wertText(n + p.R, p.d, p.G), wertText(n, p.d + 1, p.G)
    ];
    return { frage: `${g} ${p.G} ${rest} ${p.K} sind …`, optionen: antwortenAus(gText(n, p), falsche),
      erklaerung: `${g} ${p.G} ${rest} ${p.K} = ${gText(n, p)}` };
  },
  // Was ist am schwersten?
  vergleich(stufe) {
    const p = paarFuer(stufe), basis = menge(stufe, p, true);
    const groesste = Math.random() < 0.6;
    const werte = new Set([basis]);
    while (werte.size < 4) {
      const w = basis + wahl([-1, 1]) * zufall(1, Math.max(3, Math.round(basis / 4)));
      if (w > 0) werte.add(w);
    }
    const liste = [...werte];
    const ziel = groesste ? Math.max(...liste) : Math.min(...liste);
    const zeige = (w) => (Math.random() < 0.5 ? gText(w, p) : kText(w, p));
    const wort = { geld: groesste ? "Welcher Betrag ist am größten?" : "Welcher Betrag ist am kleinsten?",
      laenge: groesste ? "Was ist am längsten?" : "Was ist am kürzesten?",
      masse: groesste ? "Was ist am schwersten?" : "Was ist am leichtesten?" }[ART[p.G]];
    const optionen = liste.map((w) => ({ text: zeige(w), richtig: w === ziel }));
    return { frage: wort, optionen, erklaerung: `${groesste ? "Am meisten" : "Am wenigsten"}: ${kText(ziel, p)} = ${gText(ziel, p)}` };
  },
  // 1,5 h = ? min
  zeit() {
    let q;
    do { q = zufall(1, 15); } while (q % 4 === 0);
    const h = ohneNullen(q * 25, 2), hText = dezimalText(h.z, h.k);
    const g = Math.floor(q / 4), nach = Number(hText.split(",")[1]);
    return { frage: `Achtung, Zeit! Wie viele Minuten sind ${hText} h?`,
      optionen: antwortenAus(`${q * 15} min`, [q * 25, g * 60 + nach, q * 10, q * 15 + 15, q * 15 - 15].filter((w) => w > 0).map((w) => `${w} min`)),
      erklaerung: `${hText} h = ${q * 15} min, denn 1 h = 60 min` };
  }
};

function frageErzeugen(stufe) {
  const arten = stufe === 1 ? ["umrechnen", "umrechnen", "zwei", "vergleich"]
    : stufe === 2 ? ["umrechnen", "zwei", "zwei", "vergleich"]
      : ["umrechnen", "zwei", "vergleich", "zeit"];
  return FRAGEN[wahl(arten)](stufe);
}

/* ---------- Spiel ---------- */
const $ = (id) => document.getElementById(id);
const TASTEN = [["a", "s", "d", "f"], ["h", "j", "k", "l"]];
const einstellung = { modus: "duell", ziel: 5, sitz: "nebeneinander", fragen: 10 };
const spiel = { pos: 0, nr: 0, frage: null, reihenfolge: [[], []], gesperrt: [false, false], offen: false, richtig: [0, 0], namen: ["Blau", "Orange"], laeuft: false };
const uhr = [];   // laufende Zeitgeber, damit "Zum Start" alles stoppt
const spaeter = (f, ms) => uhr.push(setTimeout(f, ms));
const istSolo = () => einstellung.modus === "solo";
const spieler = () => (istSolo() ? [0] : [0, 1]);
function stufe() {
  if (!istSolo()) return spiel.nr <= 4 ? 1 : spiel.nr <= 10 ? 2 : 3;
  const anteil = spiel.nr / einstellung.fragen;     // allein: Stufen über die ganze Runde verteilt
  return anteil <= 0.3 ? 1 : anteil <= 0.65 ? 2 : 3;
}

/* Allein: Punkte-Jagd. Richtig: 50 Punkte + bis zu 100 Punkte Tempo-Bonus. Falsch: 50 Punkte Abzug. */
const ZEIT = 15000;
const solo = { punkte: 0, richtig: 0, falsch: 0, zeiten: [], start: 0, raf: 0, rekord: 0 };   // Rekord nur, solange die Seite offen ist

function zeigeBildschirm(name) {
  for (const b of ["start", "arena", "ende"]) $(b).hidden = b !== name;
  window.scrollTo(0, 0);
  if (name === "arena") hoeheAnpassen();
}

// Das Spielfeld soll genau bis zum unteren Bildschirmrand reichen (Platz über dem Spielfeld abziehen).
function hoeheAnpassen() {
  const oben = $("arena").getBoundingClientRect().top + window.scrollY;
  document.documentElement.style.setProperty("--arena-oben", `${Math.round(oben)}px`);
}
window.addEventListener("resize", () => { if (!$("arena").hidden) hoeheAnpassen(); });

// Wahlknöpfe auf der Startseite
document.querySelectorAll(".wahl").forEach((gruppe) => {
  gruppe.addEventListener("click", (ev) => {
    const knopf = ev.target.closest("button");
    if (!knopf) return;
    gruppe.querySelectorAll("button").forEach((k) => k.setAttribute("aria-pressed", String(k === knopf)));
    const wert = knopf.dataset.wert, art = gruppe.dataset.wahl;
    einstellung[art] = art === "ziel" || art === "fragen" ? Number(wert) : wert;
    if (art === "modus") {
      $("spiel").dataset.modus = wert;
      $("name0-titel").textContent = wert === "solo" ? "Dein Name" : "Team links";
      if (wert === "solo" && $("name0").value === "Blau") $("name0").value = "";
      if (wert === "duell" && !$("name0").value.trim()) $("name0").value = "Blau";
    }
  });
});

function meldung(...teile) {
  $("meldung").replaceChildren(...teile.map(([text, klasse]) => el("span", { class: klasse || "" }, text)));
}

function seilZeichnen() {
  const schritt = 300 / einstellung.ziel;
  $("zug").style.transform = `translateX(${spiel.pos * schritt}px)`;
  $("punkte0").textContent = spiel.richtig[0];
  $("punkte1").textContent = spiel.richtig[1];
}

function starten() {
  spiel.namen = [0, 1].map((i) => $("name" + i).value.trim() || (istSolo() ? ["Du", ""] : ["Blau", "Orange"])[i]);
  spiel.pos = 0; spiel.nr = 0; spiel.richtig = [0, 0]; spiel.laeuft = true; spiel.frage = null;
  Object.assign(solo, { punkte: 0, richtig: 0, falsch: 0, zeiten: [] });
  $("spiel").className = istSolo() ? "nebeneinander solo" : einstellung.sitz;
  $("revanche").textContent = istSolo() ? "Nochmal!" : "Revanche!";
  zeitbalkenSetzen(1);
  $("ziel0").setAttribute("transform", "translate(200 176)");
  $("ziel1").setAttribute("transform", "translate(800 176)");
  [0, 1].forEach((s) => {
    $("panel" + s).querySelector(".name").textContent = spiel.namen[s];
    $("panel" + s).querySelector(".frage").textContent = "";
    $("panel" + s).querySelector(".antworten").replaceChildren();
    $("panel" + s).querySelector(".status").textContent = "";
    $("figur" + s).classList.remove("jubelt", "zieht");
  });
  $("fragenummer").textContent = "Gleich geht's los";
  seilZeichnen();
  zeigeBildschirm("arena");
  // Countdown
  ["3", "2", "1", "Los!"].forEach((t, i) => spaeter(() => meldung([t, "zaehler"]), i * 700));
  spaeter(neueFrage, 4 * 700);
}

function neueFrage() {
  if (!spiel.laeuft) return;
  if (istSolo() && spiel.nr >= einstellung.fragen) { beendenSolo(); return; }
  spiel.nr++;
  let f;
  do { f = frageErzeugen(stufe()); } while (spiel.frage && f.frage === spiel.frage.frage);
  spiel.frage = f;
  spiel.gesperrt = [false, false];
  spiel.offen = true;
  $("fragenummer").textContent = istSolo() ? `Frage ${spiel.nr} von ${einstellung.fragen}` : `Frage ${spiel.nr}`;
  $("meldung").replaceChildren();
  spieler().forEach((s) => {
    spiel.reihenfolge[s] = mischen(f.optionen);
    const panel = $("panel" + s);
    panel.querySelector(".frage").textContent = f.frage;
    panel.querySelector(".status").textContent = "";
    panel.querySelector(".antworten").replaceChildren(...spiel.reihenfolge[s].map((o, i) => {
      const knopf = el("button", { type: "button" }, el("kbd", {}, TASTEN[s][i].toUpperCase()), o.text);
      // Schon beim Berühren reagieren: Tippen zwei Kinder gleichzeitig, verschluckt Safari sonst Klicks.
      knopf.addEventListener("pointerdown", (ev) => { ev.preventDefault(); antworten(s, i); });
      knopf.addEventListener("click", (ev) => { if (ev.detail === 0) antworten(s, i); });   // Tastatur (Enter)
      return knopf;
    }));
  });
  if (istSolo()) uhrStarten();
}

/* ---------- Zeitleiste (nur allein) ---------- */
function zeitbalkenSetzen(anteil) {
  const balken = $("zeitbalken");
  balken.style.transform = `scaleX(${anteil})`;
  balken.className = anteil < 0.2 ? "sehr-knapp" : anteil < 0.45 ? "knapp" : "";
}
function uhrStarten() {
  solo.start = performance.now();
  cancelAnimationFrame(solo.raf);
  const tick = (jetzt) => {
    if (!spiel.offen) return;
    const rest = Math.max(0, 1 - (jetzt - solo.start) / ZEIT);
    zeitbalkenSetzen(rest);
    if (rest <= 0) zeitAbgelaufen();
    else solo.raf = requestAnimationFrame(tick);
  };
  solo.raf = requestAnimationFrame(tick);
}
function zeitAbgelaufen() {
  spiel.offen = false;
  richtigeZeigen();
  meldung(["Zeit um! 0 Punkte", "minus"], [spiel.frage.erklaerung, "erklaerung"]);
  spaeter(neueFrage, 2600);
}
function punkteZeigen() {
  const anzeige = $("punkte0");
  anzeige.textContent = solo.punkte;
  anzeige.classList.remove("hupf");
  void anzeige.getBoundingClientRect();
  anzeige.classList.add("hupf");
}

function antwortenSolo(i) {
  if (!spiel.offen) return;
  spiel.offen = false;
  cancelAnimationFrame(solo.raf);
  const vergangen = performance.now() - solo.start;
  const rest = Math.max(0, 1 - vergangen / ZEIT);
  richtigeZeigen();
  if (spiel.reihenfolge[0][i].richtig) {
    const plus = 50 + Math.round(100 * rest);
    solo.punkte += plus; solo.richtig++; solo.zeiten.push(vergangen);
    meldung([`Richtig! +${plus} Punkte`, "plus"], [spiel.frage.erklaerung, "erklaerung"]);
    punkteZeigen();
    spaeter(neueFrage, 1600);
  } else {
    knoepfe(0)[i].classList.add("falsch");
    solo.punkte = Math.max(0, solo.punkte - 50); solo.falsch++;
    meldung(["Falsch! −50 Punkte", "minus"], [spiel.frage.erklaerung, "erklaerung"]);
    punkteZeigen();
    spaeter(neueFrage, 2600);
  }
}

function beendenSolo() {
  spiel.laeuft = false;
  const n = einstellung.fragen, anteil = solo.punkte / (n * 150);
  const sterne = anteil >= 0.7 ? 3 : anteil >= 0.45 ? 2 : anteil >= 0.2 ? 1 : 0;
  const neuerRekord = solo.punkte > solo.rekord && solo.rekord > 0;
  solo.rekord = Math.max(solo.rekord, solo.punkte);
  const sieger = $("sieger");
  sieger.textContent = `${spiel.namen[0]}: ${solo.punkte} Punkte`;
  sieger.className = "links";
  $("sterne").replaceChildren(...[0, 1, 2].map((k) => el("span", { class: k < sterne ? "" : "leer" }, "★")));
  $("sterne").setAttribute("aria-label", `${sterne} von 3 Sternen`);
  const schnitt = solo.zeiten.length ? (solo.zeiten.reduce((a, b) => a + b, 0) / solo.zeiten.length / 1000).toFixed(1).replace(".", ",") : null;
  $("statistik").textContent = `Richtig: ${solo.richtig} von ${n}. Falsch: ${solo.falsch}.`
    + (schnitt ? ` Im Schnitt ${schnitt} s pro richtiger Antwort.` : "")
    + (neuerRekord ? " Neuer Rekord!" : solo.rekord > solo.punkte ? ` Dein Rekord heute: ${solo.rekord} Punkte.` : "");
  zeigeBildschirm("ende");
  if (sterne >= 2) konfetti(["#2563eb", "#facc15", "#22c55e", "#ec4899", "#f97316"]);
}

function knoepfe(s) { return [...$("panel" + s).querySelectorAll(".antworten button")]; }
function richtigeZeigen() {
  spieler().forEach((s) => knoepfe(s).forEach((k, i) => {
    k.disabled = true;
    if (spiel.reihenfolge[s][i].richtig) k.classList.add("richtig");
  }));
}

function antworten(s, i) {
  if (istSolo()) { antwortenSolo(i); return; }
  if (!spiel.offen || spiel.gesperrt[s]) return;
  const knopf = knoepfe(s)[i];
  const seite = s === 0 ? "links" : "rechts";
  if (spiel.reihenfolge[s][i].richtig) {
    spiel.offen = false;
    spiel.richtig[s]++;
    spiel.pos += s === 0 ? -1 : 1;
    richtigeZeigen();
    const figur = $("figur" + s);
    figur.classList.remove("zieht");
    void figur.getBoundingClientRect();   // Animation neu starten
    figur.classList.add("zieht");
    seilZeichnen();
    meldung([`${spiel.namen[s]} zieht!`, seite], [spiel.frage.erklaerung, "erklaerung"]);
    if (Math.abs(spiel.pos) >= einstellung.ziel) spaeter(() => beenden(s), 1300);
    else spaeter(neueFrage, 2000);
    return;
  }
  spiel.gesperrt[s] = true;
  knopf.classList.add("falsch");
  knoepfe(s).forEach((k) => { k.disabled = true; });
  $("panel" + s).querySelector(".status").textContent = "✗ Daneben, diese Runde bist du raus";
  if (spiel.gesperrt[0] && spiel.gesperrt[1]) {
    spiel.offen = false;
    richtigeZeigen();
    meldung(["Beide daneben!", ""], [spiel.frage.erklaerung, "erklaerung"]);
    spaeter(neueFrage, 2600);
  }
}

function beenden(s) {
  spiel.laeuft = false;
  $("figur" + s).classList.add("jubelt");
  spaeter(() => {
    const sieger = $("sieger");
    sieger.textContent = `${spiel.namen[s]} gewinnt!`;
    sieger.className = s === 0 ? "links" : "rechts";
    $("statistik").textContent = `Richtige Antworten: ${spiel.namen[0]} ${spiel.richtig[0]}, ${spiel.namen[1]} ${spiel.richtig[1]}. Gespielt wurden ${spiel.nr} Fragen.`;
    zeigeBildschirm("ende");
    konfetti(s === 0 ? ["#2563eb", "#60a5fa", "#facc15", "#ec4899"] : ["#f97316", "#fdba74", "#facc15", "#22c55e"]);
  }, 900);
}

function abbrechen() {
  spiel.laeuft = false; spiel.offen = false;
  cancelAnimationFrame(solo.raf);
  while (uhr.length) clearTimeout(uhr.pop());
}

$("los").addEventListener("click", () => { abbrechen(); starten(); });
$("revanche").addEventListener("click", () => { abbrechen(); starten(); });
$("zumstart").addEventListener("click", () => { abbrechen(); zeigeBildschirm("start"); });

document.addEventListener("keydown", (ev) => {
  if ($("arena").hidden || ev.target.matches("input") || ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey) return;
  const taste = ev.key.toLowerCase();
  if (istSolo()) {
    const i = [...TASTEN[0], ...TASTEN[1], "1", "2", "3", "4"].indexOf(taste) % 4;
    if (i >= 0) { ev.preventDefault(); antworten(0, i); }
    return;
  }
  [0, 1].forEach((s) => {
    const i = TASTEN[s].indexOf(taste);
    if (i >= 0) { ev.preventDefault(); antworten(s, i); }
  });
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
  (function bild(jetzt) {
    ctx.clearRect(0, 0, b, h);
    for (const t of teile) {
      t.x += t.vx; t.y += t.vy; t.dreh += t.vd;
      ctx.save(); ctx.translate(t.x, t.y); ctx.rotate(t.dreh); ctx.fillStyle = t.farbe;
      ctx.fillRect(-t.w / 2, -t.h / 2, t.w, t.h); ctx.restore();
    }
    if (jetzt - start < 4000) requestAnimationFrame(bild); else ctx.clearRect(0, 0, b, h);
  })(start);
}

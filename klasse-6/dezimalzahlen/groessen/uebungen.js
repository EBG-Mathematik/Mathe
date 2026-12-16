/* Übungen zu "Dezimalschreibweise bei Größen" */
"use strict";

const ZWEI_STUFEN = 3;        // nach 3 richtigen Lösungen Stufe 2
const DREI_STUFEN = [3, 6];   // nach 3 Stufe 2, nach 6 Stufe 3

const absatz = (...inhalt) => el("p", {}, ...inhalt);
const gleichung = (...inhalt) => el("div", { class: "gleichung" }, ...inhalt);
const gross = (t) => el("strong", { class: "dezimal-gross" }, t);
const mitEinheit = (feld, einheit) => el("span", { class: "zahl-eingabe", style: "margin:0" }, feld, einheit);

/* Jede Einheit hat einen Exponenten: Sie ist 10^EXP mal so groß wie die kleinste Einheit ihrer Art. */
const EXP = { "€": 2, ct: 0, km: 6, m: 3, dm: 2, cm: 1, mm: 0, t: 9, kg: 6, g: 3, mg: 0 };
// Paare [größere Einheit, kleinere Einheit] je Stufe
const PAARE_LEICHT = [["€", "ct"], ["m", "cm"], ["kg", "g"]];
const PAARE_ALLE = [["€", "ct"], ["m", "cm"], ["kg", "g"], ["km", "m"], ["cm", "mm"], ["m", "dm"], ["t", "kg"], ["m", "mm"]];
const paar = (stufe) => {
  const [G, K] = wahl(stufe === 1 ? PAARE_LEICHT : PAARE_ALLE);
  const d = EXP[G] - EXP[K];
  return { G, K, d, R: 10 ** d };
};
const NAME = { 1: "Zehntel", 2: "Hundertstel", 3: "Tausendstel" };
const stellen = (d) => (d === 1 ? "eine Stelle" : `${d} Stellen`);

function ohneNullen(z, k) {
  while (k > 0 && z % 10 === 0) { z /= 10; k--; }
  return { z, k };
}
// Maßzahl in der größeren Einheit, n ist die Maßzahl in der kleineren Einheit
function inGross(n, p) {
  if (p.G === "€") return dezimalText(n, 2);
  const t = ohneNullen(n, p.d);
  return dezimalText(t.z, t.k);
}
// Ist die Eingabe e = { z, n } gleich t / 10^k?
const istGleich = (e, t, k) => e.z * 10 ** k === t * e.n;
// Um eine Zehnerpotenz daneben?
const umFaktor = (e, t, k) => [1, 2, 3, 4, 6].some((j) => e.z * 10 ** (k + j) === t * e.n || e.z * 10 ** k === t * e.n * 10 ** j);

/* Zufällige Menge in der kleineren Einheit.
   Stufe 1 und 2: z. B. 3 m 45 cm. Stufe 3 auch mit Nullen (2 kg 50 g), runden Werten (3 m 50 cm)
   und ohne Ganze (45 cm), wenn ganze = false. */
function menge(stufe, p, ganze) {
  const { R, d } = p;
  let g = zufall(ganze ? 1 : 0, 9), rest = d === 1 ? zufall(1, 9) : zufall(R / 10, R - 1);
  if (stufe === 3 && d > 1) {
    const art = wahl(ganze ? ["null", "null", "rund"] : ["null", "rund", "klein"]);
    if (art === "null") rest = zufall(1, R / 10 - 1);
    if (art === "rund") rest = zufall(1, 9) * (R / 10);
    if (art === "klein") g = 0;
  }
  if (!ganze && g === 0 && rest === 0) rest = 1;
  return g * R + rest;
}

/* ---------- Übung 1: Mit Komma schreiben ----------
   Stufe 1: €, m und kg. Stufe 2: alle Einheiten. Stufe 3: mit Nullen wie 2 kg 50 g. */
uebung("mitkomma", (stufe) => {
  const p = paar(stufe);
  const n = menge(stufe, p, true), g = Math.floor(n / p.R), rest = n % p.R;
  const feld = dezimalFeld(`Maßzahl in ${p.G}`);
  return {
    schluessel: `${n}${p.K}`,
    inhalt: [
      absatz("Schreibe mit Komma in der Einheit ", el("strong", {}, p.G), "."),
      gleichung(gross(`${g} ${p.G} ${rest} ${p.K}`), "=", mitEinheit(feld, p.G))
    ],
    pruefe() {
      const e = dezimalLesen(feld.value);
      if (!e) return { art: "offen", text: "Trage eine Zahl mit Komma ein, zum Beispiel 3,45." };
      if (istGleich(e, n, p.d)) return { art: "richtig", text: "Richtig!" };
      const L = String(rest).length;
      if (L !== p.d && istGleich(e, g * 10 ** L + rest, L)) {
        return { art: "falsch", text: `${rest} ${p.K} sind ${rest} ${NAME[p.d]} ${p.G}. Du brauchst ${stellen(p.d)} nach dem Komma. Fülle vorne mit Nullen auf.` };
      }
      if (Math.floor(e.z / e.n) !== g) return { art: "falsch", text: `Vor das Komma gehören die ganzen ${p.G}. Das sind hier ${g}.` };
      return { art: "falsch", text: `1 ${p.G} = ${p.R} ${p.K}. Also ist 1 ${p.K} ein ${NAME[p.d]} ${p.G}.` };
    },
    loese() {
      feld.value = inGross(n, p);
      return [`${g} ${p.G} ${rest} ${p.K} = ${inGross(n, p)} ${p.G}, denn 1 ${p.G} = ${p.R} ${p.K}.`];
    }
  };
}, DREI_STUFEN);

/* ---------- Übung 2: In die kleinere Einheit ----------
   Stufe 1: €, m und kg. Stufe 2: alle Einheiten. Stufe 3: mit Nullen und ohne Ganze. */
uebung("kleiner", (stufe) => {
  const p = paar(stufe);
  const n = menge(stufe, p, stufe < 3);
  const feld = zahlFeld(`Maßzahl in ${p.K}`);
  feld.setAttribute("inputmode", "decimal");
  feld.classList.add("dezimal-feld");
  return {
    schluessel: `${n}${p.K}`,
    inhalt: [
      absatz("Rechne in ", el("strong", {}, p.K), " um."),
      gleichung(gross(`${inGross(n, p)} ${p.G}`), "=", mitEinheit(feld, p.K))
    ],
    pruefe() {
      const e = dezimalLesen(feld.value);
      if (!e) return { art: "offen", text: "Trage eine Zahl ein." };
      if (istGleich(e, n, 0)) return { art: "richtig", text: "Richtig!" };
      if (e.z * p.R < n * e.n) return { art: "falsch", text: `In der kleineren Einheit wird die Maßzahl größer. Verschiebe das Komma um ${stellen(p.d)} nach rechts.` };
      if (umFaktor(e, n, 0)) return { art: "falsch", text: `1 ${p.G} = ${p.R} ${p.K}. Die Umrechnungszahl hat ${p.d === 1 ? "eine Null" : p.d + " Nullen"}. Verschiebe das Komma um ${stellen(p.d)}.` };
      return { art: "falsch", text: `Verschiebe das Komma um ${stellen(p.d)} nach rechts. Hänge Nullen an, wenn Stellen fehlen.` };
    },
    loese() {
      feld.value = String(n);
      return [`${inGross(n, p)} ${p.G} = ${n} ${p.K}. Das Komma rückt ${stellen(p.d)} nach rechts, weil 1 ${p.G} = ${p.R} ${p.K}.`];
    }
  };
}, DREI_STUFEN);

/* ---------- Übung 3: In die größere Einheit ---------- */
uebung("groesser", (stufe) => {
  const p = paar(stufe);
  const n = menge(stufe, p, stufe < 3);
  const feld = dezimalFeld(`Maßzahl in ${p.G}`);
  return {
    schluessel: `${n}${p.K}`,
    inhalt: [
      absatz("Rechne in ", el("strong", {}, p.G), " um."),
      gleichung(gross(`${n} ${p.K}`), "=", mitEinheit(feld, p.G))
    ],
    pruefe() {
      const e = dezimalLesen(feld.value);
      if (!e) return { art: "offen", text: "Trage eine Zahl mit Komma ein." };
      if (istGleich(e, n, p.d)) return { art: "richtig", text: "Richtig!" };
      if (e.z > n * e.n) return { art: "falsch", text: `In der größeren Einheit wird die Maßzahl kleiner. Verschiebe das Komma um ${stellen(p.d)} nach links.` };
      if (umFaktor(e, n, p.d)) return { art: "falsch", text: `1 ${p.G} = ${p.R} ${p.K}. Verschiebe das Komma um genau ${stellen(p.d)} nach links. Fülle vorne mit Nullen auf, wenn Stellen fehlen.` };
      return { art: "falsch", text: `Verschiebe das Komma um ${stellen(p.d)} nach links.` };
    },
    loese() {
      feld.value = inGross(n, p);
      return [`${n} ${p.K} = ${inGross(n, p)} ${p.G}. Das Komma rückt ${stellen(p.d)} nach links, weil 1 ${p.G} = ${p.R} ${p.K}.`];
    }
  };
}, DREI_STUFEN);

/* ---------- Übung 4: Größen vergleichen ----------
   Stufe 1: verschiedene Werte. Stufe 2: Fallen wie 0,5 kg und 450 g oder 1,2 m und 120 cm. */
uebung("vergleichen", (stufe) => {
  const p = paar(stufe === 1 ? 1 : 2);
  let a, b;
  if (stufe === 1) {
    do { a = menge(1, p, false); b = menge(1, p, false); } while (a === b);
  } else {
    a = zufall(0, 3) * p.R + zufall(1, 9) * (p.R / 10);
    const delta = p.R >= 100 ? zufall(1, 9) * (p.R / 100) : 1;
    b = wahl([a, a + delta, a - delta, a - delta]);
    if (b <= 0) b = a + delta;
  }
  const [x, y] = mischen([{ n: a, e: p.G }, { n: b, e: p.K }]);
  const text = (m) => (m.e === p.G ? `${inGross(m.n, p)} ${p.G}` : `${m.n} ${p.K}`);
  const loesung = x.n < y.n ? "<" : x.n > y.n ? ">" : "=";
  return vergleichsAufgabe({
    schluessel: `${a}/${b}${p.K}`,
    frage: "Drehe die Walze auf das richtige Zeichen.",
    links: () => el("span", { class: "zahl" }, text(x)),
    rechts: () => el("span", { class: "zahl" }, text(y)),
    loesung,
    tipp: `Rechne beide Größen in dieselbe Einheit um, zum Beispiel in ${p.K}.`,
    begruendung: [`In derselben Einheit: ${x.n} ${p.K} und ${y.n} ${p.K}.`]
  });
}, ZWEI_STUFEN);

/* ---------- Übung 5: In zwei Einheiten zerlegen ----------
   Stufe 1: z. B. 3,45 m. Stufe 2: mit Nullen wie 2,05 kg oder 3,5 €. */
uebung("zerlegen", (stufe) => {
  const p = paar(stufe === 1 ? 1 : 2);
  const n = menge(stufe === 1 ? 1 : 3, p, true), g = Math.floor(n / p.R), rest = n % p.R;
  const ganzFeld = zahlFeld(`Anzahl ${p.G}`), restFeld = zahlFeld(`Anzahl ${p.K}`);
  const text = inGross(n, p);
  const nachKomma = text.split(",")[1] || "";
  return {
    schluessel: `${n}${p.K}`,
    inhalt: [
      absatz("Schreibe mit zwei Einheiten."),
      gleichung(gross(`${text} ${p.G}`), "=", mitEinheit(ganzFeld, p.G), mitEinheit(restFeld, p.K))
    ],
    pruefe() {
      const ga = ganzFeld.value.trim(), re = restFeld.value.trim();
      if (!/^\d+$/.test(ga) || !/^\d+$/.test(re)) return { art: "offen", text: "Trage in beide Felder eine ganze Zahl ein." };
      if (Number(ga) !== g) return { art: "falsch", text: `Vor dem Komma stehen die ganzen ${p.G}.` };
      if (Number(re) === rest) return { art: "richtig", text: "Richtig!" };
      if (nachKomma.length < p.d && Number(re) === Number(nachKomma)) {
        return { art: "falsch", text: `Hänge Nullen an, bis ${stellen(p.d)} nach dem Komma stehen: ${dezimalText(n, p.d)} ${p.G}. Dann stehen dort die ${p.K}.` };
      }
      return { art: "falsch", text: `1 ${p.G} = ${p.R} ${p.K}. Die ${stellen(p.d)} nach dem Komma geben die ${p.K} an.` };
    },
    loese() {
      ganzFeld.value = g;
      restFeld.value = rest;
      const lang = dezimalText(n, p.d);
      return [`${text} ${p.G}${lang !== text ? ` = ${lang} ${p.G}` : ""} = ${g} ${p.G} ${rest} ${p.K}`];
    }
  };
}, ZWEI_STUFEN);

/* ---------- Übung 6: Zeit ----------
   Stufe 1: Stunden mit Komma → Minuten. Stufe 2: Minuten → Stunden mit Komma.
   Es kommen nur Viertelstunden vor. */
uebung("zeit", (stufe) => {
  let q;
  do { q = zufall(1, 15); } while (q % 4 === 0);
  const h = ohneNullen(q * 25, 2), hText = dezimalText(h.z, h.k), min = q * 15;
  const g = Math.floor(q / 4), restMin = (q % 4) * 15;
  const zerlegt = `${g ? g + " h " : ""}${restMin} min`;
  const feld = stufe === 1 ? zahlFeld("Minuten") : dezimalFeld("Stunden");
  if (stufe === 1) feld.classList.add("dezimal-feld");
  return {
    schluessel: `${q}`,
    inhalt: [
      absatz(stufe === 1 ? "Wie viele Minuten sind das?" : "Schreibe in Stunden mit Komma."),
      stufe === 1 ? gleichung(gross(`${hText} h`), "=", mitEinheit(feld, "min"))
        : gleichung(gross(`${min} min`), "=", mitEinheit(feld, "h"))
    ],
    pruefe() {
      const e = dezimalLesen(feld.value);
      if (!e) return { art: "offen", text: "Trage eine Zahl ein." };
      if (stufe === 1) {
        if (istGleich(e, min, 0)) return { art: "richtig", text: "Richtig!" };
        if (istGleich(e, q * 25, 0)) return { art: "falsch", text: "1 h hat 60 min, nicht 100 min. Du kannst hier das Komma nicht einfach verschieben." };
        const nach = hText.split(",")[1];
        if (istGleich(e, g * 60 + Number(nach), 0)) return { art: "falsch", text: `${hText} h ist nicht ${g} h ${nach} min. 0,5 h ist eine halbe Stunde, also 30 min.` };
        return { art: "falsch", text: "Überlege: Wie viele Minuten sind eine halbe Stunde, eine Viertelstunde, eine Dreiviertelstunde?" };
      }
      if (istGleich(e, h.z, h.k)) return { art: "richtig", text: "Richtig!" };
      if (istGleich(e, g * 100 + restMin, 2)) return { art: "falsch", text: "Nach dem Komma stehen keine Minuten, sondern Teile einer Stunde. 30 min sind eine halbe Stunde, also 0,5 h." };
      return { art: "falsch", text: "1 h = 60 min. Wie viele halbe oder Viertelstunden sind das?" };
    },
    loese() {
      feld.value = stufe === 1 ? String(min) : hText;
      return [`${hText} h = ${zerlegt}${g ? ` = ${min} min` : ""}`];
    }
  };
}, ZWEI_STUFEN);

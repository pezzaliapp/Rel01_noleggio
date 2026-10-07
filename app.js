/* =========================================================
   Rel01_noleggio — app.js
   Release 03 · Ottobre 2026

   NOVITÀ: listini coefficienti BCC "a validità temporale".
   L'app sceglie AUTOMATICAMENTE il listino in vigore in base
   alla data odierna (fuso Europe/Rome):
     - fino al 14/10/2026 incluso  -> coefficienti Aprile 2026
     - dal 15/10/2026              -> coefficienti Ottobre 2026
   Il passaggio avviene da solo, anche offline, senza nuovi deploy.

   Per provare in anteprima una data: aggiungere all'URL
     ?data=2026-10-15   (oppure ?data=2026-10-14)
   ========================================================= */

(function () {
  "use strict";

  // ---------- COSTANTI ----------
  const DURATE_MESI = [12, 18, 24, 36, 48, 60];
  const TIMEZONE = "Europe/Rome";

  // VR% per durata (invariato anche nel listino Ottobre 2026: 10,5,3,1,1,1)
  const VR_PERCENT_BY_DURATION = { 12: 10, 18: 5, 24: 3, 36: 1, 48: 1, 60: 1 };

  /* ---------------------------------------------------------
     LISTINI BCC — ordinati per data di decorrenza (validFrom).
     Per un listino futuro basta aggiungere un oggetto in fondo
     con la sua data "validFrom" (formato AAAA-MM-GG).
     Fasce importi (fino a): 5k, 15k, 25k, 50k, 100k, 999.999
     Spese contratto: "max" = importo massimo (incluso) della fascia
     --------------------------------------------------------- */
  const TARIFF_SETS = [
    {
      id: "2026-04",
      label: "Aprile 2026",
      validFrom: "2026-04-07",
      mensile: {
        5000:   { 12: 0.082439, 18: 0.059311, 24: 0.046504, 36: 0.033168, 48: 0.026190, 60: 0.022041 },
        15000:  { 12: 0.082877, 18: 0.059535, 24: 0.046604, 36: 0.033134, 48: 0.026076, 60: 0.021877 },
        25000:  { 12: 0.082722, 18: 0.059386, 24: 0.046458, 36: 0.032988, 48: 0.025928, 60: 0.021725 },
        50000:  { 12: 0.082206, 18: 0.058894, 24: 0.045973, 36: 0.032505, 48: 0.025436, 60: 0.021223 },
        100000: { 12: 0.081133, 18: 0.058065, 24: 0.045278, 36: 0.031946, 48: 0.024944, 60: 0.020769 },
        999999: { 12: 0.080166, 18: 0.057338, 24: 0.044682, 36: 0.031485, 48: 0.024553, 60: 0.020418 }
      },
      trimestrale: {
        5000:   { 12: 0.249396, 18: 0.179481, 24: 0.140769, 36: 0.100456, 48: 0.079369, 60: 0.066831 },
        15000:  { 12: 0.250586, 18: 0.180065, 24: 0.141003, 36: 0.100309, 48: 0.078996, 60: 0.066313 },
        25000:  { 12: 0.250062, 18: 0.179579, 24: 0.140533, 36: 0.099851, 48: 0.078534, 60: 0.065844 },
        50000:  { 12: 0.248319, 18: 0.177965, 24: 0.138973, 36: 0.098329, 48: 0.077003, 60: 0.064293 },
        100000: { 12: 0.244988, 18: 0.175398, 24: 0.136824, 36: 0.096607, 48: 0.075493, 60: 0.062902 },
        999999: { 12: 0.242013, 18: 0.173163, 24: 0.134995, 36: 0.095197, 48: 0.074297, 60: 0.061830 }
      },
      speseContratto: [
        { max: 5000,     value: 75 },
        { max: 10000,    value: 100 },
        { max: 25000,    value: 150 },
        { max: 50000,    value: 225 },
        { max: Infinity, value: 300 }
      ]
    },
    {
      id: "2026-10",
      label: "Ottobre 2026",
      validFrom: "2026-10-15",
      // Fonte: COEFFICIENTI_NOLEGGIO_OPERATIVO_10_2026.xlsx (BCC) — piena precisione
      mensile: {
        5000:   { 12: 0.08374656843035291, 18: 0.06037914886297635, 24: 0.04745249946751619, 36: 0.03400403261341304, 48: 0.026942967428466837, 60: 0.022753169928922158 },
        15000:  { 12: 0.08364085888805875, 18: 0.0601799561435895, 24: 0.04719496937374181, 36: 0.033678274341674495, 48: 0.026570147073495125, 60: 0.022346474954034922 },
        25000:  { 12: 0.08296888786119613, 18: 0.05963517294229485, 24: 0.04671782343206201, 36: 0.03326806495353574, 48: 0.02619037793532985, 60: 0.021982036149146574 },
        50000:  { 12: 0.08245203256354328, 18: 0.05914172694089364, 24: 0.046231494025714054, 36: 0.03278269122682055, 48: 0.025695640212361013, 60: 0.021476615482549647 },
        100000: { 12: 0.08127447644774229, 18: 0.05821293900471088, 24: 0.045437043824251795, 36: 0.03212413299091868, 48: 0.02510283335503386, 60: 0.020919730104200177 },
        999999: { 12: 0.08030602995145943, 18: 0.05748385823914251, 24: 0.044839366340008194, 36: 0.0316617714161256, 48: 0.024709751864616963, 60: 0.020566639572283264 },
      },
      trimestrale: {
        5000:   { 12: 0.2535187063516064, 18: 0.18283117357697737, 24: 0.14373003795310416, 36: 0.10304856396508276, 48: 0.08169014129980753, 60: 0.0690175993561456 },
        15000:  { 12: 0.2530181833911649, 18: 0.18210477950369913, 24: 0.14285893106529665, 36: 0.10200428792630344, 48: 0.0805213379750908, 60: 0.06775709397471831 },
        25000:  { 12: 0.25089507931898464, 18: 0.1803943342697864, 24: 0.14136865254497646, 36: 0.10073276501414635, 48: 0.07935062553452425, 60: 0.06663799903462062 },
        50000:  { 12: 0.2491504233607754, 18: 0.1787770370423044, 24: 0.1398043881176136, 36: 0.09920425893528323, 48: 0.07781135833698567, 60: 0.06507693546851213 },
        100000: { 12: 0.24546551631204866, 18: 0.17588224038883016, 24: 0.13733689054248618, 36: 0.09716965233029808, 48: 0.07598730068208993, 60: 0.06336847811256345 },
        999999: { 12: 0.24248680480774082, 18: 0.1736422311873816, 24: 0.13550251485303688, 36: 0.09575309608188459, 48: 0.07478485747363683, 60: 0.062289697687101866 },
      },
      speseContratto: [
        { max: 5000,     value: 112.5 },
        { max: 10000,    value: 100 },
        { max: 25000,    value: 150 },
        { max: 50000,    value: 225 },
        { max: Infinity, value: 300 }
      ]
    }
  ];

  const STORAGE_KEY_DARKMODE = "darkMode";
  const NOTA_ARROTONDAMENTI = "allineati al simulatore BCC (scostamenti minimi dovuti ad arrotondamenti Excel)";

  // ---------- GESTIONE DATA / LISTINO IN VIGORE ----------

  // Data odierna "AAAA-MM-GG" nel fuso orario italiano (indipendente dal fuso del dispositivo)
  function getTodayISO() {
    // Override per test: ?data=2026-10-15
    try {
      const qp = new URLSearchParams(window.location.search).get("data");
      if (qp && /^\d{4}-\d{2}-\d{2}$/.test(qp)) return qp;
    } catch (e) { /* ignore */ }

    try {
      const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: TIMEZONE, year: "numeric", month: "2-digit", day: "2-digit"
      }).formatToParts(new Date());
      const get = (t) => parts.find((p) => p.type === t).value;
      return `${get("year")}-${get("month")}-${get("day")}`;
    } catch (e) {
      const d = new Date();
      const pad = (n) => String(n).padStart(2, "0");
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    }
  }

  function isoToIT(iso) {
    const p = String(iso).split("-");
    return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : iso;
  }

  // Listino in vigore = ultimo con validFrom <= oggi (confronto stringhe ISO)
  function getActiveTariff(todayISO) {
    const today = todayISO || getTodayISO();
    let active = TARIFF_SETS[0];
    TARIFF_SETS.forEach((t) => { if (t.validFrom <= today) active = t; });
    return active;
  }

  // Primo listino futuro (se esiste) — per l'avviso "dal ... nuovi coefficienti"
  function getNextTariff(todayISO) {
    const today = todayISO || getTodayISO();
    return TARIFF_SETS.find((t) => t.validFrom > today) || null;
  }

  function getNotaSim(tariff) {
    return `Coefficienti BCC ${tariff.label} (in vigore dal ${isoToIT(tariff.validFrom)}) — ${NOTA_ARROTONDAMENTI}`;
  }

  // ---------- UTILS ----------
  function $(id) {
    return document.getElementById(id);
  }

  function round2(value) {
    const n = Number(value);
    return Math.round(n * 100) / 100;
  }

  // "18.381,00 €" -> 18381
  function parseEuropeanFloat(raw) {
    if (!raw) return 0;
    let v = String(raw)
      .replace(/€/g, "")
      .replace(/\s/g, "")
      .replace(/\./g, "")   // separatore migliaia
      .replace(",", ".");   // virgola -> punto decimale
    const parsed = parseFloat(v);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  function formatEUR(value) {
    const n = Number(value) || 0;
    try {
      return n.toLocaleString("it-IT", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    } catch (e) {
      return String(round2(n)).replace(".", ",");
    }
  }

  function safeFileNumber(value) {
    const n = Math.round(Number(value) || 0);
    return String(n);
  }

  function getSpeseContratto(importo, tariff) {
    const t = tariff || getActiveTariff();
    for (let i = 0; i < t.speseContratto.length; i++) {
      if (importo <= t.speseContratto[i].max) return t.speseContratto[i].value;
    }
    return t.speseContratto[t.speseContratto.length - 1].value;
  }

  function getBandLimitForImporto(importo, tariff) {
    const t = tariff || getActiveTariff();
    const bands = Object.keys(t.mensile).map(Number).sort((a, b) => a - b);
    for (let i = 0; i < bands.length; i++) {
      if (importo <= bands[i]) return bands[i];
    }
    return bands[bands.length - 1];
  }

  function getRataInfo(importo, durataMesi, modalita, tariff) {
    const t = tariff || getActiveTariff();
    const table = modalita === "trimestrale" ? t.trimestrale : t.mensile;
    const bandLimit = getBandLimitForImporto(importo, t);
    const coeff = table[bandLimit] && table[bandLimit][durataMesi];
    const rata = coeff ? round2(importo * coeff) : 0;
    return { rata: rata, bandLimit: bandLimit, coeff: coeff || 0 };
  }

  function getVR(importo, durataMesi) {
    const perc = VR_PERCENT_BY_DURATION[durataMesi] || 0;
    const valore = round2(importo * (perc / 100));
    return { perc: perc, valore: valore };
  }

  // ---------- UI EXTRA ----------
  function ensureExtraUI() {
    const resultsBox = document.querySelector(".results");
    if (!resultsBox) return;
    if ($("simBadge")) return; // già creato

    const wrap = document.createElement("div");
    wrap.className = "bcc-box";
    wrap.innerHTML = `
      <p class="bcc-badge"><b id="simBadge"></b></p>
      <p id="nextTariffNotice" class="bcc-note" style="display:none;"></p>
      <p class="bcc-row">Fascia applicata: <b><span id="fasciaApplicata">—</span></b></p>
      <p class="bcc-row">Valore di riacquisto (VR): <b><span id="vrPerc">—</span>%</b> — <b><span id="vrEuro">—</span> €</b></p>
      <p class="bcc-row">Importo finanziato: <b><span id="importoFinanziato">—</span> €</b></p>
    `;
    resultsBox.appendChild(wrap);
  }

  // Aggiorna badge listino + eventuale avviso del prossimo listino
  function refreshTariffBadge() {
    ensureExtraUI();
    const today = getTodayISO();
    const active = getActiveTariff(today);
    const next = getNextTariff(today);

    if ($("simBadge")) $("simBadge").textContent = "✅ " + getNotaSim(active);

    const notice = $("nextTariffNotice");
    if (notice) {
      if (next) {
        notice.textContent = `ℹ️ Dal ${isoToIT(next.validFrom)} si attiveranno automaticamente i nuovi coefficienti BCC ${next.label}.`;
        notice.style.display = "block";
      } else {
        notice.textContent = "";
        notice.style.display = "none";
      }
    }
    return active;
  }

  function updateExtraUI(params) {
    if ($("fasciaApplicata")) $("fasciaApplicata").textContent = formatEUR(params.bandLimit);
    if ($("vrPerc")) $("vrPerc").textContent = formatEUR(params.vrPerc);
    if ($("vrEuro")) $("vrEuro").textContent = formatEUR(params.vrEuro);
    if ($("importoFinanziato")) $("importoFinanziato").textContent = formatEUR(params.importoFinanziato);
  }

  // ---------- AZIONI UI ----------
  function calcola() {
    // La data viene rivalutata a ogni calcolo: se l'app resta aperta
    // a cavallo della mezzanotte del 15/10 usa subito il nuovo listino.
    const tariff = refreshTariffBadge();

    const importoRaw = $("importo") ? $("importo").value : "";
    const imponibile = parseEuropeanFloat(importoRaw);

    if (!imponibile || imponibile <= 0) {
      alert("Per favore, inserisci un importo valido.");
      return;
    }

    const durataMesi = parseInt($("durata") ? $("durata").value : "24", 10) || 24;
    if (DURATE_MESI.indexOf(durataMesi) === -1) {
      alert("Durata non valida.");
      return;
    }

    const modalita = $("modalita") ? $("modalita").value : "mensile";
    const speseContratto = getSpeseContratto(imponibile, tariff);
    const rataInfo = getRataInfo(imponibile, durataMesi, modalita, tariff);
    const rata = rataInfo.rata;

    const costoGiornaliero = round2(rata / 22);
    const costoOrario = round2(costoGiornaliero / 8);

    const vr = getVR(imponibile, durataMesi);
    const importoFinanziato = round2(imponibile - vr.valore);

    const labelRata = $("labelRata");
    if (labelRata) labelRata.textContent = modalita === "trimestrale" ? "Rata trimestrale:" : "Rata mensile:";

    if ($("rataMensile")) $("rataMensile").textContent = formatEUR(rata) + " €";
    if ($("speseContratto")) $("speseContratto").textContent = formatEUR(speseContratto) + " €";
    if ($("costoGiornaliero")) $("costoGiornaliero").textContent = formatEUR(costoGiornaliero) + " €";
    if ($("costoOrario")) $("costoOrario").textContent = formatEUR(costoOrario) + " €";

    updateExtraUI({
      bandLimit: rataInfo.bandLimit,
      vrPerc: vr.perc,
      vrEuro: vr.valore,
      importoFinanziato: importoFinanziato
    });
  }

  function calcolaCanoniPerDurate(imponibile, tariff) {
    const bandLimit = getBandLimitForImporto(imponibile, tariff);
    const coeffBand = tariff.mensile[bandLimit];
    const result = {};
    DURATE_MESI.forEach((mesi) => {
      result[mesi] = round2(imponibile * (coeffBand[mesi] || 0));
    });
    return { canoni: result, bandLimit: bandLimit };
  }

  function generaTXT() {
    const today = getTodayISO();
    const tariff = refreshTariffBadge();
    const notaSim = getNotaSim(tariff);

    const importoRaw = $("importo") ? $("importo").value : "";
    const imponibile = parseEuropeanFloat(importoRaw);

    if (!imponibile || imponibile <= 0) {
      alert("Inserisci un importo valido prima di generare il file TXT.");
      return;
    }

    const durataMesi = parseInt($("durata") ? $("durata").value : "24", 10) || 24;
    const modalita = $("modalita") ? $("modalita").value : "mensile";
    const speseContratto = getSpeseContratto(imponibile, tariff);

    const { canoni, bandLimit } = calcolaCanoniPerDurate(imponibile, tariff);

    const rataInfo = getRataInfo(imponibile, durataMesi, modalita, tariff);
    const rataPrincipale = rataInfo.rata;
    const labelRataPrincipale = modalita === "trimestrale" ? "Rata trimestrale" : "Rata mensile";

    const costoGiornaliero = round2(rataPrincipale / 22);
    const costoOrario = round2(costoGiornaliero / 8);

    const vr = getVR(imponibile, durataMesi);
    const importoFinanziato = round2(imponibile - vr.valore);

    let testo = "";
    testo += "PREVENTIVO DI NOLEGGIO OPERATIVO (simulazione)\n";
    testo += "---------------------------------------------------\n\n";
    testo += `Data simulazione: ${isoToIT(today)}\n`;
    testo += `${notaSim}\n\n`;

    testo += `Imponibile fornitura: ${formatEUR(imponibile)} €\n`;
    testo += `Fascia applicata (fino a): ${formatEUR(bandLimit)} €\n`;
    testo += `Modalità canone: ${modalita === "trimestrale" ? "Trimestrale" : "Mensile"}\n\n`;

    testo += `Durata selezionata: ${durataMesi} mesi\n`;
    testo += `${labelRataPrincipale}: ${formatEUR(rataPrincipale)} €\n`;
    testo += `Spese di contratto: ${formatEUR(speseContratto)} €\n`;
    testo += `Costo giornaliero (su base mensile): ${formatEUR(costoGiornaliero)} €\n`;
    testo += `Costo orario: ${formatEUR(costoOrario)} €\n\n`;

    testo += `Valore di riacquisto (VR): ${formatEUR(vr.perc)}% = ${formatEUR(vr.valore)} €\n`;
    testo += `Importo finanziato (imponibile - VR): ${formatEUR(importoFinanziato)} €\n\n`;

    testo += "CANONI MENSILI DISPONIBILI:\n";
    DURATE_MESI.forEach((mesi) => {
      testo += `${mesi} mesi: ${formatEUR(canoni[mesi])} €\n`;
    });

    testo += "\nDETTAGLI CONTRATTUALI:\n";
    testo += "Spese incasso RID: 4,00 € al mese\n\n";

    testo += "NOTE TECNICHE:\n";
    testo += "- " + notaSim + "\n";
    testo += "- Tutti gli importi indicati sono da intendersi IVA esclusa.\n\n";

    const blob = new Blob([testo], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `preventivo_noleggio_${safeFileNumber(imponibile)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    URL.revokeObjectURL(url);
  }

  // ---------- DARK MODE ----------
  function bindDarkMode() {
    const btn = $("darkModeToggle");
    if (!btn) return;

    btn.addEventListener("click", () => {
      document.body.classList.toggle("dark-mode");
      localStorage.setItem(STORAGE_KEY_DARKMODE, String(document.body.classList.contains("dark-mode")));
    });

    const saved = localStorage.getItem(STORAGE_KEY_DARKMODE);
    if (saved === "true") document.body.classList.add("dark-mode");
  }

  // ---------- SERVICE WORKER ----------
  const UPDATE_MESSAGE = "🆕 App aggiornata: nuovo Kit documenti BCC e coefficienti Ottobre 2026 (attivi in automatico dal 15.10.2026). Ricarica per applicare la nuova versione.";

  function showUpdateBanner() {
    const banner = document.getElementById("updateBanner");
    const text   = document.getElementById("updateBannerText");
    const btn    = document.getElementById("updateBannerBtn");
    if (!banner || !text || !btn) return;

    text.textContent = UPDATE_MESSAGE;
    banner.style.display = "flex";

    btn.addEventListener("click", () => {
      window.location.reload();
    });
  }

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;

    navigator.serviceWorker.register("./service-worker.js")
      .then(() => console.log("Service Worker registrato con successo!"))
      .catch((err) => console.error("Errore nella registrazione del Service Worker:", err));

    navigator.serviceWorker.addEventListener("message", (event) => {
      if (event.data && event.data.type === "APP_UPDATED") {
        showUpdateBanner();
      }
    });
  }

  // ---------- BOOT ----------
  document.addEventListener("DOMContentLoaded", () => {
    bindDarkMode();
    refreshTariffBadge();
    registerServiceWorker();
  });

  // Quando l'app torna in primo piano (es. PWA lasciata aperta dal giorno prima)
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") refreshTariffBadge();
  });

  // Esporta funzioni per onclick HTML
  window.calcola = calcola;
  window.generaTXT = generaTXT;

  // Esposto per verifiche da console
  window.__noleggio = { getActiveTariff, getTodayISO, TARIFF_SETS };

})();

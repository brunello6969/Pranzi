// Tutti gli importi sono in centesimi (interi): niente errori di arrotondamento.
const DEFAULT_RATE = 1700;

// "12,50" -> 1250, "" -> 0, testo non valido -> null
function parseEuro(text) {
  const t = String(text).trim();
  if (t === '') return 0;
  if (!/^\d{1,4}([.,]\d{1,2})?$/.test(t)) return null;
  return Math.round(Number(t.replace(',', '.')) * 100);
}

// month = "2026-12". Un pasto = un giorno con spesa > 0.
function monthTotals(days, month) {
  let meals = 0, spent = 0, due = 0;
  for (const [date, d] of Object.entries(days)) {
    if (!date.startsWith(month + '-') || !(d.spent > 0)) continue;
    meals++;
    spent += d.spent;
    due += d.rate;
  }
  return { meals, spent, due, diff: due - spent };
}

// Controllo di dati letti dal telefono o da un file di backup.
function isValidData(data) {
  const cents = n => Number.isInteger(n) && n >= 0 && n < 1e7;
  return !!data && cents(data.rate) && !!data.days && typeof data.days === 'object' && !Array.isArray(data.days)
    && Object.entries(data.days).every(([date, d]) =>
      /^\d{4}-\d{2}-\d{2}$/.test(date) && !!d && typeof d.place === 'string' && cents(d.spent) && cents(d.rate));
}

// Decide tra dati del telefono e copia online. u = ora dell'ultima modifica.
// shortcut: vince l'ultima modifica di tutto il file; unire giorno per giorno se si scrive da più dispositivi.
function syncPlan(local, remote, first, now = Date.now()) {
  const lu = local.u || 0, ru = remote.u || 0;
  if (first) { // primo collegamento: unisce i giorni, nessuno va perso
    const [older, newer] = ru > lu ? [local, remote] : ru ? [remote, local] : [remote, { ...local, u: now }];
    // la tariffa già salvata online vince su quella di un telefono appena installato
    return { data: { rate: ru ? remote.rate : local.rate, days: { ...older.days, ...newer.days }, u: Math.max(now, lu + 1, ru + 1) }, upload: true };
  }
  return ru > lu ? { data: remote, upload: false } : { data: local, upload: lu > ru };
}

if (typeof module !== 'undefined') module.exports = { DEFAULT_RATE, parseEuro, monthTotals, isValidData, syncPlan };

/* Regole dell'onboarding: dalle risposte a calorie, programma, settimana e giornata alimentare.
   Nessuna AI e nessun accesso ai dati: solo calcoli, così si possono provare da soli (window.Programmi). */
const Programmi = (() => {
  /* ---------- esercizi: [nome, gruppo, incremento kg, nota]. kg null = "da trovare" alla prima seduta, 0 = corpo libero */
  const E = (nome, gruppo, inc, nota = '', kg = null) => ({ nome, gruppo, inc, nota, kg });
  const M = 'kg per manubrio';
  const LIB = {
    squat: { palestra: E('Squat multipower', 'Gambe', 2.5, 'kg totali, bilanciere compreso'), casa: E('Goblet squat manubrio', 'Gambe', 2, 'Un manubrio al petto'), ginocchio: E('Leg press 45°', 'Gambe', 5, 'Scendi solo finché il ginocchio non dà fastidio'), schiena: E('Leg press 45°', 'Gambe', 5, 'Bacino sempre appoggiato') },
    press: { palestra: E('Leg press 45°', 'Gambe', 5, 'kg dei dischi, slitta esclusa'), casa: E('Affondi indietro manubri', 'Gambe', 2, M), ginocchio: E('Hip thrust', 'Gambe', 5, 'Spinta dai talloni') },
    stacco: { palestra: E('Stacco rumeno bilanciere', 'Gambe', 2.5, 'Schiena neutra, ferma il movimento quando senti tirare dietro la coscia'), casa: E('Stacco rumeno manubri', 'Gambe', 2, M), schiena: E('Hip thrust', 'Gambe', 5, 'Spinta dai talloni, senza inarcare') },
    legcurl: { palestra: E('Leg curl seduto', 'Gambe', 2.5), casa: E('Ponte glutei a una gamba', 'Gambe', 0, 'Corpo libero, ripetizioni per lato', 0) },
    calf: { palestra: E('Calf seduto', 'Polpacci', 2.5), casa: E('Calf in piedi a una gamba', 'Polpacci', 0, 'Corpo libero, ripetizioni per lato', 0) },
    panca: { palestra: E('Panca manubri', 'Petto', 2, M), casa: E('Panca manubri', 'Petto', 2, M + ', anche a terra'), spalla: E('Chest press', 'Petto', 2.5, 'Gomiti a 45°, ferma prima del fastidio') },
    inclinata: { palestra: E('Panca inclinata multipower', 'Petto', 2.5, 'kg totali, bilanciere compreso'), casa: E('Flessioni', 'Petto', 0, 'Corpo libero', 0), spalla: E('Pectoral fly', 'Petto', 2.5, 'Ampiezza ridotta, senza dolore') },
    croci: { palestra: E('Pectoral fly', 'Petto', 2.5), casa: E('Croci manubri', 'Petto', 1, M), spalla: E('Flessioni con mani rialzate', 'Petto', 0, 'Corpo libero', 0) },
    rematore: { palestra: E('Rematore manubri su panca inclinata', 'Schiena', 2, M + ', petto appoggiato'), casa: E('Rematore manubrio', 'Schiena', 2, 'Un braccio alla volta') },
    lat: { palestra: E('Lat machine presa neutra', 'Schiena', 2.5, 'Verso alto petto, mai dietro la nuca'), casa: E('Pullover manubrio', 'Schiena', 2, 'Un manubrio, sdraiato') },
    row: { palestra: E('Low row', 'Schiena', 2.5), casa: E('Rematore manubri busto inclinato', 'Schiena', 2, M), schiena: E('Low row con petto appoggiato', 'Schiena', 2.5) },
    spinta: { palestra: E('Shoulder press manubri', 'Spalle', 2, M), casa: E('Shoulder press manubri', 'Spalle', 2, M), spalla: E('Reverse fly macchina', 'Spalle', 2.5, 'Niente spinte sopra la testa finché la spalla dà fastidio') },
    laterali: { palestra: E('Alzate laterali cavo', 'Spalle', 1, 'Un braccio alla volta'), casa: E('Alzate laterali manubri', 'Spalle', 1, M), spalla: E('Alzate laterali manubri', 'Spalle', 1, 'Leggere, fino a metà altezza') },
    dietro: { palestra: E('Reverse fly macchina', 'Spalle', 2.5), casa: E('Reverse fly manubri', 'Spalle', 1, M) },
    curl: { palestra: E('Curl EZ', 'Bicipiti', 2.5), casa: E('Curl manubri', 'Bicipiti', 1, M) },
    curl2: { palestra: E('Curl a martello', 'Bicipiti', 1, M), casa: E('Curl a martello', 'Bicipiti', 1, M) },
    tricipiti: { palestra: E('Pushdown EZ', 'Tricipiti', 2.5), casa: E('French press manubri', 'Tricipiti', 1, M) },
    core: { palestra: E('Crunch', 'Core', 0, 'Corpo libero', 0), casa: E('Crunch', 'Core', 0, 'Corpo libero', 0), schiena: E('Dead bug', 'Core', 0, 'Corpo libero, ripetizioni per lato', 0) }
  };
  const RIP = { squat: [6, 10], press: [8, 12], stacco: [8, 10], panca: [6, 10], inclinata: [8, 12], rematore: [8, 10], lat: [8, 12], row: [8, 12], spinta: [8, 10], calf: [12, 15], legcurl: [10, 12], core: [10, 15] };
  /* ogni programma: sedute in ordine, esercizi dal più al meno importante (con poco tempo si tagliano gli ultimi) */
  const g = (k, t, es) => ({ k, t, es: es.split(' ') });
  const PROG = {
    fb2: { nome: 'Total body A/B', n: 2, d: 'Tutto il corpo in ogni seduta. Il minimo che funziona.', s: [g('A', 'Total body A', 'squat panca rematore stacco laterali curl core'), g('B', 'Total body B', 'press spinta lat inclinata legcurl tricipiti calf')] },
    fb3: { nome: 'Total body', n: 3, d: 'Ogni muscolo 3 volte a settimana, sedute varie. Se salti un giorno perdi poco.', s: [g('A', 'Total body A', 'squat panca rematore laterali curl core calf'), g('B', 'Total body B', 'stacco spinta lat inclinata tricipiti calf core'), g('C', 'Total body C', 'press panca row legcurl laterali curl2 tricipiti')] },
    ppl3: { nome: 'Spinta, tirata, gambe', n: 3, d: 'Una seduta per tipo di movimento. Più lavoro per muscolo, ma una volta sola a settimana.', s: [g('SPI', 'Spinta', 'panca spinta inclinata laterali tricipiti croci core'), g('TIR', 'Tirata', 'lat rematore row dietro curl curl2 core'), g('GAM', 'Gambe', 'squat stacco press legcurl calf core')] },
    ul4: { nome: 'Parte alta, parte bassa', n: 4, d: 'Ogni muscolo 2 volte a settimana: il miglior equilibrio per crescere con 4 giorni.', s: [g('ALT', 'Parte alta A', 'panca rematore spinta lat curl tricipiti laterali'), g('BAS', 'Parte bassa A', 'squat stacco legcurl calf core'), g('ALT', 'Parte alta B', 'inclinata lat laterali row dietro curl2 tricipiti'), g('BAS', 'Parte bassa B', 'press stacco legcurl calf core')] },
    split4: { nome: 'Un gruppo per giorno', n: 4, d: 'Petto, gambe, schiena, spalle. Sedute semplici, ogni muscolo una volta a settimana.', s: [g('PET', 'Petto e bicipiti', 'panca inclinata croci curl curl2 core'), g('GAM', 'Gambe', 'squat stacco press legcurl calf core'), g('SCH', 'Schiena e tricipiti', 'lat rematore row dietro tricipiti core'), g('SPA', 'Spalle e braccia', 'spinta laterali dietro curl tricipiti core')] },
    mix5: { nome: 'Alta, bassa, spinta, tirata, gambe', n: 5, d: 'Per chi ha esperienza e recupera bene: tanto lavoro, 5 giorni.', s: [g('ALT', 'Parte alta', 'panca rematore spinta lat curl tricipiti'), g('BAS', 'Parte bassa', 'squat stacco legcurl calf core'), g('SPI', 'Spinta', 'inclinata spinta croci laterali tricipiti'), g('TIR', 'Tirata', 'lat row rematore dietro curl2'), g('GAM', 'Gambe', 'press stacco legcurl calf core')] }
  };
  const SCELTE = { 2: ['fb2'], 3: ['fb3', 'ppl3', 'fb2'], 4: ['ul4', 'split4', 'fb3'], 5: ['mix5', 'ul4', 'split4'] };
  const slot = (k, r) => { const v = LIB[k], f = (r.fastidi || []).find(x => v[x]); return r.luogo === 'casa' ? (f && v.casa.nome === 'Shoulder press manubri' && f === 'spalla' ? LIB.dietro.casa : v.casa) : f ? v[f] : v.palestra; };
  function seduta(s, r) {
    const n = { 45: 5, 60: 6, 75: 7 }[r.minuti] || 6, serie = r.esperienza === 0 ? 2 : 3, visti = {}, es = [];
    for (const k of s.es) { const e = slot(k, r); if (visti[e.nome] || es.length >= n) continue; visti[e.nome] = 1;
      const [a, b] = RIP[k] || [10, 12]; es.push({ ...e, serie: es.length < 2 && r.esperienza === 2 ? 4 : serie + (es.length < 2 && r.esperienza === 0 ? 1 : 0), rip_min: e.kg === 0 ? 10 : a, rip_max: e.kg === 0 ? 15 : b }); }
    return { titolo: s.t, durata: String(r.minuti), esercizi: es };
  }
  const programmi = r => SCELTE[r.pesi].map((id, i) => ({ id, ...PROG[id], consigliato: r.esperienza === 0 && r.pesi >= 4 ? PROG[id].n === Math.min(...SCELTE[r.pesi].map(x => PROG[x].n)) : i === 0 }))
    .sort((a, b) => b.consigliato - a.consigliato);

  /* ---------- settimana: prova tutte le disposizioni sui giorni liberi e tiene la migliore */
  const gambe = t => /gambe|bassa/i.test(t);
  function settimana(r, id) {
    const P = PROG[id], tot = P.n + r.corse, liberi = r.giorni.slice().sort((a, b) => (a + 6) % 7 - (b + 6) % 7);
    if (liberi.length < tot || tot > 6) return null;
    const S = P.s.map((s, i) => ({ g: 1, i, t: s.t, k: s.k })).concat(Array.from({ length: r.corse }, (_, i) => ({ g: 0, i, lungo: i === r.corse - 1 && r.corse > 1 })));
    let best = null, bv = -1e9; const w = Array(7).fill(null);
    const voto = () => { let v = 0; for (let i = 0; i < 7; i++) { const a = w[i], b = w[(i + 1) % 7], d = (i + 1) % 7; if (!a) continue;
      if (b && a.g && b.g) v -= /total/i.test(a.t) ? 6 : 1;
      if (b && (a.g && gambe(a.t) && b.lungo || a.lungo && b.g && gambe(b.t))) v -= 4;
      if (b && a.g && gambe(a.t) && !b.g) v -= 1;
      if (b && !a.g && !b.g) v -= 5;
      if (a.lungo && (d === 0 || d === 6)) v += 3; }
      let c = 0; for (let i = 0; i < 14; i++) { c = w[i % 7] ? c + 1 : 0; if (i > 6 && c > 3) v -= 1; } return v; };
    const pos = liberi.map(d => (d + 6) % 7);
    (function metti(n, da) { if (n === S.length) { const v = voto(); if (v > bv) bv = v, best = w.slice(); return; }
      for (let q = S[n].g ? da : 0; q < pos.length; q++) { if (w[pos[q]]) continue; w[pos[q]] = S[n]; metti(n + 1, S[n].g ? q + 1 : 0); w[pos[q]] = null; } })(0, 0);
    const giorni = {}, schede = {};
    best.forEach((x, i) => { const d = (i + 1) % 7;
      if (!x) giorni[d] = { k: '', t: 'Riposo', rest: 1 };
      else if (x.g) { giorni[d] = { k: x.k, t: x.t, gym: 1 }; schede[d] = seduta(P.s[x.i], r); }
      else giorni[d] = { k: x.lungo ? 'LUN' : 'RUN', t: x.lungo ? 'Lungo lento' : 'Corsa facile', run: 1, lungo: !!x.lungo, min: x.lungo ? Math.min(75, r.corsaMin + 10) : r.corsaMin, max: x.lungo ? 90 : 45 }; });
    return { giorni, schede };
  }

  /* ---------- calorie e macro */
  const r50 = v => Math.round(v / 50) * 50;
  function calorie(r) {
    const h = r.altezza / 100, bmi = r.peso / h / h, s = { m: 5, f: -161 }[r.sesso] ?? -78;
    const bmr = 10 * r.peso + 6.25 * r.altezza - 5 * r.eta + s, att = [1.4, 1.55, 1.7][r.lavoro];
    const pesi = 4 * r.peso * r.minuti / 60 * r.pesi / 7, tdee = bmr * att + pesi;
    /* sottopeso: la definizione non viene proposta */
    const ob = r.obiettivo === 'definizione' && bmi < 20 ? 'mantenimento' : r.obiettivo;
    const kcal = r50(ob === 'massa' ? tdee * 1.1 : ob === 'definizione' ? Math.max(bmr * 1.1, tdee * .83) : tdee);
    const rif = Math.min(r.peso, 27 * h * h), p = Math.round(rif * (ob === 'definizione' ? 2.1 : 1.8)), g = Math.round(Math.max(rif * .8, kcal * .25 / 9)), c = Math.max(0, Math.round((kcal - p * 4 - g * 9) / 4));
    const corsa = r.corse ? r50(r.corsaMin / 6.7 * r.peso * .8) : 0;
    return { kcal, p, c, g, kcal_corsa: corsa, bmr: Math.round(bmr), att, pesi: Math.round(pesi), tdee: Math.round(tdee), ob, cambiato: ob !== r.obiettivo, ritmo: ob === 'massa' ? +(r.peso * .0025).toFixed(2) : ob === 'definizione' ? -+(r.peso * .005).toFixed(2) : 0, fc: Math.round((208 - .7 * r.eta) * .75) };
  }

  /* ---------- idea di giornata: alimenti a crudo, valori medi per 100 g [kcal, P, C, G, a chi non va bene] */
  const A = { avena: ['fiocchi d\'avena', 370, 13, 60, 7, 'glutine'], fette: ['pane', 265, 9, 50, 2, 'glutine'], gallette: ['gallette di riso', 385, 8, 81, 3], riso: ['riso', 350, 7, 78, 1], pasta: ['pasta', 355, 12, 72, 1.5, 'glutine'], patate: ['patate', 77, 2, 17, 0],
    yogurt: ['yogurt greco magro', 57, 10, 4, 0, 'lattosio vegano'], soia: ['yogurt di soia', 50, 4, 2, 2.3], uova: ['uova', 143, 12.5, 1, 9.5, 'uova vegano'], pollo: ['pollo o tacchino', 110, 23, 0, 1.5, 'vegetariano vegano pescetariano'], merluzzo: ['pesce bianco', 82, 18, 0, 1, 'pesce vegetariano vegano'], tofu: ['tofu', 130, 13, 2, 8], legumi: ['legumi cotti', 115, 8, 15, 1, 'legumi'], seitan: ['seitan', 140, 25, 6, 2, 'glutine'], frutta: ['frutta', 55, 1, 12, 0], noci: ['frutta secca', 600, 20, 15, 50, 'noci'], shake: ['proteine in polvere vegetali', 380, 75, 8, 5] };
  function giornata(r, k) {
    const no = [r.stile, ...(r.evita || [])], ok = x => !(A[x][5] || '').split(' ').some(q => q && no.includes(q));
    const una = (...l) => l.find(ok), r5 = v => Math.max(0, Math.round(v / 10) * 10);
    const pc = una('yogurt', 'uova', 'soia', 'shake'), pp = una('pollo', 'merluzzo', 'tofu', 'seitan'), pe = una('merluzzo', 'uova', 'legumi', 'tofu'), ps = una('yogurt', 'soia');
    const pasti = [['Colazione', .24, pc, una('avena', 'gallette'), 1, 0], ['Pranzo', .33, pp, una('riso', 'pasta'), 0, 1]];
    if (r.pasti >= 4) pasti.push(['Merenda', .11, ps, una('gallette'), 1, 0]); if (r.pasti >= 5) pasti.splice(1, 0, ['Spuntino', .08, una('noci', 'soia'), null, 1, 0]);
    pasti.push(['Cena', .32, pe, una('fette', 'riso', 'patate'), 0, 1]); const q = pasti.reduce((a, x) => a + x[1], 0);
    let tot = [0, 0, 0, 0]; const agg = (n, gr) => { const a = A[n]; for (let i = 0; i < 4; i++) tot[i] += a[i + 1] * gr / 100; };
    const out = pasti.map(([n, f, pr, cb, fr, ol]) => { f /= q; const l = [], P = k.p * f, C = k.c * f; let c = 0;
      if (fr) { l.push('1 frutto'); agg('frutta', 150); c += 18; }
      if (pr === 'noci') { l.push('25 g di frutta secca'); agg('noci', 25); return [n, l]; }
      const gmax = { yogurt: 300, soia: 300, uova: 180, legumi: 250, tofu: 250, shake: 40 }[pr] || 260, pcb = cb && !['patate'].includes(cb) ? A[cb][2] / A[cb][3] : 0;
      const pg = pr ? Math.min(gmax, Math.max({ shake: 20, uova: 120 }[pr] || 80, r5((P - Math.max(0, C - c) * pcb) / A[pr][2] * 100))) : 0; c += pg * A[pr][3] / 100;
      const cg = cb ? r5((C - c) / A[cb][3] * 100) : 0;
      if (pg) { l.push(pr === 'uova' ? Math.max(2, Math.round(pg / 60)) + ' uova' : `${pg} g di ${A[pr][0]}`); agg(pr, pr === 'uova' ? Math.max(2, Math.round(pg / 60)) * 60 : pg); }
      if (cg) { l.push(`${cg} g di ${A[cb][0]}`); agg(cb, cg); }
      if (ol) l.push('verdura a piacere'); return [n, l, ol]; });
    const ol = Math.max(0, Math.min(4, Math.round((k.g - tot[3]) / 10))); if (ol) { out.filter(x => x[2]).slice(-2).forEach((x, i, a) => { const n = a.length === 1 ? ol : i ? Math.floor(ol / 2) : Math.ceil(ol / 2); if (n) x[1].push(n === 1 ? '1 cucchiaio d\'olio' : n + ' cucchiai d\'olio'); }); tot[0] += 90 * ol; tot[3] += 10 * ol; }
    return { pasti: out.map(x => [x[0], x[1]]), tot: tot.map(Math.round) };
  }
  return { PROG, SCELTE, programmi, settimana, calorie, giornata, seduta };
})();
if (typeof module !== 'undefined') module.exports = Programmi;

/* Area di un altro utente: onboarding e modifiche rapide (sposta, riposo, calorie).
   Usa programmi.js per i calcoli e registro.js per salvare. L'account proprietario non passa mai da qui. */
const ob = { on: false, i: 0, r: null, err: '' };
const OBV = { nome: '', sesso: null, eta: '', altezza: '', peso: '', obiettivo: null, esperienza: null, luogo: null, fastidi: [], pesi: null, minuti: 60, corse: null, corsaMin: 20, giorni: [1, 2, 3, 4, 5, 6, 0], lavoro: null, sonno: null, notte: null, pasti: null, stile: 'onnivoro', evita: [], idea: true, prog: null, da: 'oggi' };
const obBozza = () => { if (ob.r) return; let b = null; try { b = JSON.parse(ls('bozza') || 'null'); } catch (e) { } ob.r = Object.assign({}, OBV, b && b.r || (PROF ? PROF.risposte : {})); ob.i = b ? b.i : 0; };
const obSalva = () => ls('bozza', JSON.stringify({ i: ob.i, r: ob.r }));
const GO = [1, 2, 3, 4, 5, 6, 0];
/* scelte: [valore, testo, spiegazione]. multi = più risposte */
const scelte = (k, l, o = {}) => `<div class="os ${o.cls || ''}" role="group" aria-label="${o.t || k}">${l.map(([v, t, d]) => { const on = o.multi ? ob.r[k].includes(v) : ob.r[k] === v; return `<button data-act="ob" data-k="${k}" data-v="${esc(JSON.stringify(v))}" ${o.multi ? 'data-m="1"' : ''} aria-pressed="${on}"><b>${t}</b>${d ? `<small>${d}</small>` : ''}</button>`; }).join('')}</div>`;
const campo = (k, t, u, mode = 'decimal') => `<label class="oi"><span>${t}</span><input data-ob="${k}" inputmode="${mode}" ${mode === 'text' ? 'type="text" autocomplete="given-name" maxlength="40"' : 'autocomplete="off"'} value="${esc(String(ob.r[k]).replace('.', ','))}">${u ? `<em>${u}</em>` : ''}</label>`;
const dom = (t, h) => `<div class="oq"><h2>${t}</h2>${h}</div>`;
const num0 = k => numv(ob.r[k]);
/* le risposte come numeri, pronte per i calcoli */
const obR = () => ({ ...ob.r, eta: num0('eta'), altezza: num0('altezza'), peso: num0('peso') });
const sett7 = (g, cls = '') => `<div class="o7 ${cls}">${GO.map(d => `<span class="${g[d].rest ? 'r' : ''}" style="--c:var(${g[d].run ? '--mint' : '--vi'})">${GG[d][0]}<i>${g[d].rest ? '' : ico(g[d].run ? 'corsa' : 'forza')}</i></span>`).join('')}</div>`;

const PASSI = [
  { h: () => T2(ob.r.nome ? `Ciao ${esc(ob.r.nome)}.` : 'Benvenuto.', 'Costruiamo il tuo programma.'), c: () => card('c12', '', '', '<p>Poche domande, circa 3 minuti. Alla fine trovi calorie, programma e settimana già pronti, e li puoi cambiare quando vuoi.</p><p class="cap" style="margin-top:12px">I dati restano nella tua area e gli altri utenti non li vedono. Ripe gestisce l\'app e può accedervi.</p>'), vai: 'Inizia' },
  { h: () => T2('Tu.', 'Le basi per i calcoli.'), c: () => card('c12', '', '', campo('nome', 'Nome', '', 'text') + campo('eta', 'Età', 'anni', 'numeric') + campo('altezza', 'Altezza', 'cm', 'numeric') + campo('peso', 'Peso', 'kg') + dom('Sesso', '<p class="cap">Serve solo per stimare le calorie.</p>' + scelte('sesso', [['m', 'Uomo'], ['f', 'Donna'], ['n', 'Non lo dico']], { cls: 'tre' }))),
    ok: () => { const e = num0('eta'), a = num0('altezza'), p = num0('peso'); return !ob.r.nome.trim() ? 'Scrivi il tuo nome.' : !(e >= 18 && e <= 90) ? 'Controlla l\'età: l\'app è pensata dai 18 anni.' : !(a >= 130 && a <= 220) ? 'Controlla l\'altezza, in centimetri.' : !(p >= 35 && p <= 250) ? 'Controlla il peso, in chili.' : !ob.r.sesso ? 'Scegli una voce per il sesso.' : ''; } },
  { h: () => T2('Obiettivo.', 'Cosa vuoi nei prossimi mesi?'), c: () => scelte('obiettivo', [['massa', 'Mettere massa', 'Un po\' più di calorie, crescita lenta e pulita'], ['definizione', 'Perdere grasso', 'Meno calorie, proteine alte per tenere il muscolo'], ['mantenimento', 'Restare in forma', 'Peso stabile, più forza e fiato']]), ok: () => ob.r.obiettivo ? '' : 'Scegli un obiettivo.' },
  { h: () => T2('Palestra.', 'Da dove parti?'), c: () => card('c12', '', '', dom('Da quanto fai pesi?', scelte('esperienza', [[0, 'Meno di un anno'], [1, '1-3 anni'], [2, 'Più di 3 anni']], { cls: 'tre' })) + dom('Dove ti alleni?', scelte('luogo', [['palestra', 'Palestra completa'], ['casa', 'Casa con manubri']], { cls: 'due' })) + dom('Hai fastidi?', scelte('fastidi', [['spalla', 'Spalla'], ['schiena', 'Schiena'], ['ginocchio', 'Ginocchio']], { cls: 'tre', multi: 1 }) + (ob.r.fastidi.length ? '<p class="cap" style="margin-top:10px">Cambio gli esercizi più a rischio. Se il dolore è forte o non passa, fallo vedere prima di caricare.</p>' : '<p class="cap" style="margin-top:10px">Se non ne hai, vai avanti.</p>'))),
    ok: () => ob.r.esperienza == null ? 'Dimmi da quanto fai pesi.' : !ob.r.luogo ? 'Scegli dove ti alleni.' : '' },
  { h: () => T2('La tua settimana.', 'Quanto tempo hai?'), c: () => card('c12', '', '', dom('Giorni di pesi', scelte('pesi', [2, 3, 4, 5].map(n => [n, n]), { cls: 'q' })) + dom('Minuti per seduta', scelte('minuti', [45, 60, 75].map(n => [n, n]), { cls: 'tre' })) + dom('Corse a settimana', scelte('corse', [[0, 'Nessuna'], [1, 1], [2, 2], [3, 3]], { cls: 'q' })) + (ob.r.corse ? dom('Quanti minuti corri senza fermarti?', scelte('corsaMin', [[15, '15'], [20, '20'], [30, '30'], [40, '40+']], { cls: 'q' })) : '') + dom('Giorni in cui puoi allenarti', scelte('giorni', GO.map(d => [d, GG[d].slice(0, 3)]), { cls: 'sette', multi: 1 }))),
    ok: () => { const { pesi: p, corse: c, giorni: g } = ob.r; return p == null ? 'Scegli quanti giorni di pesi.' : c == null ? 'Scegli quante corse, anche nessuna.' : p + c > 6 ? 'Sono 7 sedute: lascia almeno un giorno di riposo.' : g.length < p + c ? `Per ${p + c} sedute servono ${p + c} giorni: ne hai scelti ${g.length}.` : ''; } },
  { h: () => T2('Recupero.', 'Conta quanto l\'allenamento.'), c: () => card('c12', '', '', dom('Il tuo lavoro', scelte('lavoro', [[0, 'Seduto', 'Ufficio, studio, guida'], [1, 'In piedi', 'Negozio, corsia, giri a piedi'], [2, 'Fisico', 'Cantiere, magazzino']])) + dom('Quanto dormi di solito?', scelte('sonno', [[0, '< 6 h'], [1, '6-7 h'], [2, '7-8 h'], [3, '8+ h']], { cls: 'q' })) + dom('Tieni l\'orologio di notte?', scelte('notte', [[true, 'Sì'], [false, 'No']], { cls: 'due' }) + (ob.r.notte === false ? '<p class="cap" style="margin-top:10px">Senza, sonno e recupero restano vuoti. Tutto il resto funziona.</p>' : ''))),
    ok: () => ob.r.lavoro == null ? 'Scegli il tipo di lavoro.' : ob.r.sonno == null ? 'Dimmi quanto dormi.' : ob.r.notte == null ? 'Dimmi se tieni l\'orologio di notte.' : '' },
  { h: () => T2('Cibo.', 'Come mangi?'), c: () => card('c12', '', '', dom('Pasti al giorno, spuntini compresi', scelte('pasti', [3, 4, 5].map(n => [n, n]), { cls: 'tre' })) + dom('Stile', scelte('stile', [['onnivoro', 'Di tutto'], ['pescetariano', 'Pesce, no carne'], ['vegetariano', 'Vegetariano'], ['vegano', 'Vegano']], { cls: 'due' })) + dom('Cosa eviti?', scelte('evita', [['lattosio', 'Latticini'], ['glutine', 'Glutine'], ['uova', 'Uova'], ['pesce', 'Pesce'], ['legumi', 'Legumi'], ['noci', 'Frutta secca']], { cls: 'tre', multi: 1 })) + dom('Vuoi un\'idea di giornata?', scelte('idea', [[true, 'Sì'], [false, 'No, faccio io']], { cls: 'due' }))), ok: () => ob.r.pasti == null ? 'Scegli quanti pasti fai.' : '' },
  { h: () => T2('Le tue calorie.', 'Punto di partenza.'), c: () => { const r = obR(), k = Programmi.calorie(r); return card('c12', { massa: 'Per la massa', definizione: 'Per definire', mantenimento: 'Per mantenere' }[k.ob], '', `<div class="big">${nf(k.kcal)}<small>kcal al giorno</small></div><div class="tri" style="margin:14px 0">${[['Proteine', k.p], ['Carboidrati', k.c], ['Grassi', k.g]].map(x => `<div>${x[0]}<b>${nf(x[1])} g</b></div>`).join('')}</div>${k.kcal_corsa ? `<p>Nei giorni di corsa ${nf(k.kcal_corsa)} kcal in più, di carboidrati.</p>` : ''}${k.cambiato ? '<p style="margin-top:8px">Sei già leggero per la tua altezza: scendere ancora ti farebbe perdere muscolo, quindi parto dal mantenimento.</p>' : ''}`)
      + card('c12', 'Il conto', '', `<div class="rows"><div class="row"><span>Metabolismo a riposo</span><span>${nf(k.bmr)}</span></div><div class="row"><span>Con lavoro e giornata</span><span>× ${nf(k.att, 2)}</span></div><div class="row"><span>Pesi, media al giorno</span><span>+ ${nf(k.pesi)}</span></div><div class="row"><span>Consumo stimato</span><span>${nf(k.tdee)}</span></div></div><p class="cap" style="margin-top:12px">Formula di Mifflin-St Jeor, errore possibile del 10% o più. ${k.ritmo ? `Peso atteso: ${sgn(k.ritmo, 1)} kg a settimana. Dopo 2-3 settimane la bilancia dice se correggere.` : 'Se dopo 2-3 settimane il peso si muove, correggi.'}</p>`)
      + (r.sonno === 0 ? card('c12', 'Prima cosa', '', '<p>Con meno di 6 ore di sonno recuperi e cresci meno. Mezz\'ora in più vale quanto un allenamento in più.</p>') : ''); } },
  { h: () => T2('Il programma.', 'Scegline uno.'), c: () => { const r = obR(), L = Programmi.programmi(r); if (!L.some(p => p.id === ob.r.prog)) ob.r.prog = L[0].id;
      return L.map(p => { const s = Programmi.settimana(r, p.id), on = p.id === ob.r.prog; return `<section class="card c12 op" aria-current="${on}"><button data-act="ob" data-k="prog" data-v="${esc(JSON.stringify(p.id))}" aria-pressed="${on}"><span class="ch"><b>${p.nome}</b>${p.consigliato ? '<span class="pill">Consigliato</span>' : `<span class="pill">${p.n} giorni</span>`}</span><span class="cap">${p.d}</span>${sett7(s.giorni)}</button>${on ? `<details><summary>Vedi gli esercizi</summary>${GO.filter(d => s.schede[d]).map(d => `<h3>${GG[d]}, ${s.schede[d].titolo}</h3>${s.schede[d].esercizi.map(e => `<div class="oe"><span>${esc(e.nome)}</span><span>${e.serie} × ${e.rip_min}-${e.rip_max}</span></div>`).join('')}`).join('')}</details>` : ''}</section>`; }).join('')
      + '<p class="cap" style="grid-column:1/-1;padding:0 4px">I carichi li trovi tu alla prima seduta: parti leggero e chiudi con 2-3 ripetizioni in riserva. Poi l\'app ti dice quando salire. Ogni sesta settimana è di scarico.</p>'; } },
  { h: () => T2('Tutto pronto.', 'Quando iniziamo?'), c: () => { const r = obR(), k = Programmi.calorie(r), s = Programmi.settimana(r, r.prog); return card('c12', Programmi.PROG[r.prog].nome, '', sett7(s.giorni) + `<div class="tri" style="margin-top:16px"><div>Calorie<b>${nf(k.kcal)}</b></div><div>Proteine<b>${nf(k.p)} g</b></div><div>Sedute<b>${Programmi.PROG[r.prog].n + r.corse}</b></div></div>`) + card('c12', '', '', dom('Parti', scelte('da', [['oggi', 'Oggi'], ['lunedi', 'Lunedì prossimo', PROF ? 'Questa settimana resta com\'è' : '']], { cls: 'due' }))); }, vai: 'Crea il mio piano' }
];
function obRender() {
  obBozza(); const p = PASSI[ob.i], n = PASSI.length - 1, app = $('#app'); vesti(); document.documentElement.dataset.modo = 'standard'; document.body.classList.add('onb');
  let corpo; try { corpo = p.c(); } catch (e) { console.error(e); ob.i = 1; obSalva(); return obRender(); }
  app.innerHTML = `<header class="hd"><div class="obp" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${ob.i}" aria-label="Avanzamento"><i style="width:${ob.i / n * 100}%"></i></div><p class="eye">${ob.i ? `${ob.i} di ${n}` : 'Diario Vetro'}</p><h1>${p.h()}</h1></header><div class="grid std obg">${corpo}</div><div class="obf"><p class="err" role="alert">${ob.err}</p>${ob.i || PROF ? `<button class="btn2" data-act="ob-">${ob.i ? 'Indietro' : 'Annulla'}</button>` : ''}<button class="btn" data-act="ob+">${p.vai || 'Avanti'}</button></div>`;
}
/* il programma nuovo parte lunedì: i giorni di questa settimana restano com'erano, con una copia delle loro schede */
function congela(t) {
  const m = mon(t), l = [], fatte = {};
  range(m, 7).filter(d => d >= PROF.inizio || (L.OVR[d] || {}).tipo).forEach(d => {
    const x = docDi(d);
    if (x.tipo === 'gym' && L.SCH[x.scheda] && !x.scheda.includes('-')) { const id = x.scheda + '-' + m; if (!fatte[id]) l.push(['schede/' + id, L.SCH[x.scheda]]); fatte[id] = 1; x.scheda = id; }
    l.push(['piano/' + d, conDoc(d, x)]);
  });
  return l;
}
async function obFine() {
  const r = obR(), k = Programmi.calorie(r), s = Programmi.settimana(r, r.prog), t = todayL(), dal = r.da === 'oggi' ? t : dAdd(mon(t), 7), fermi = dal > t && PROF && PROF.inizio < dal ? congela(t) : [], inizio = fermi.length ? PROF.inizio : dal, l = [...fermi];
  GO.forEach(d => { if (s.schede[d]) l.push(['schede/' + d, s.schede[d]]); else if (L.SCH[d]) l.push(['schede/' + d, null]); });
  /* rifacendo le domande, gli spostamenti già fatti per i giorni futuri non valgono più */
  Object.keys(L.OVR).filter(d => d >= dal && L.OVR[d].tipo).forEach(d => l.push(['piano/' + d, { doc: L.OVR[d].libera ? { libera: true } : null }]));
  l.push(['impostazioni/settimana', { giorni: s.giorni, programma: r.prog }], ['peso/' + t, { data: t, kg: r.peso, fonte: 'app', creato: new Date().toISOString() }],
    ['impostazioni/obiettivi', { kcal: k.kcal, kcal_base: k.kcal, kcal_corsa: k.kcal_corsa, p: k.p, c: k.c, g: k.g, ritmo: k.ritmo, peso_start: r.peso, data_start: inizio, ...(L.CFG.mezza_obiettivo_s ? { mezza_obiettivo_s: L.CFG.mezza_obiettivo_s } : {}) }],
    ['impostazioni/profilo', { risposte: ob.r, inizio, fc_facile: k.fc, obiettivo: k.ob, creato: new Date().toISOString() }]);
  ob.on = false; ob.i = 0; ob.r = null; ob.err = ''; try { localStorage.removeItem('vetro-bozza'); } catch (e) { }
  document.body.classList.remove('onb'); ui.sd = null; ui.tab = 'home'; ui.modo = 'standard'; window.scrollTo(0, 0); await salva(l, 'Piano creato');
}

/* ============================================================ modifiche rapide */
const LIM = 300, fattoG = d => { const q = stato(d); return q === 'done' || q === 'part'; };
/* il giorno com'è adesso, scritto per intero: così si può mettere in un altro giorno */
function docDi(d) {
  const o = L.OVR[d], p = planFor(d); if (o && o.tipo) { const x = { ...o }; delete x.libera; if (x.tipo === 'gym' && x.scheda == null) x.scheda = String(dow(d)); return x; }
  if (p.gym) return { tipo: 'gym', scheda: String(dow(d)), k: p.k, titolo: p.t }; if (p.run) { const r = runPlanFor(d); return { tipo: 'run', min: r.min, lungo: !!r.lungo, k: p.k, titolo: p.t }; } return { tipo: 'rest', k: '', titolo: 'Riposo' };
}
const conDoc = (d, x) => { const o = { ...x }; if ((L.OVR[d] || {}).libera) o.libera = true; return { doc: o }; };
const futuri = d => range(lunedi(d), 7).filter(x => x >= S.oggi && S.piano[x]);
const nomeG = d => `${GG[dow(d)]} ${dd(d)}`;
const rapide = d => OSPITE ? card('c12', 'Cambia qualcosa', '', `<div class="rap"><button class="btn2" data-act="sposta" data-v="${d}">Sposta</button><button class="btn2" data-act="riposo" data-v="${d}">Riposo</button><button class="btn2" data-act="kcal">Calorie</button></div>${jjTasto(d)}`) + jjGiorno(d) : '';
function spostaS(d) {
  const p = S.piano[d], cambiati = futuri(d).filter(x => (L.OVR[x] || {}).tipo), torna = cambiati.length ? `<button class="btn2" style="width:100%;margin-top:14px" data-act="ripr" data-v="${d}">Torna al programma della settimana</button>` : '';
  if (d < S.oggi || fattoG(d)) return openSheet(`<h2>Sposta</h2><p style="margin-top:8px">${d < S.oggi ? 'Questo giorno è passato: scegline uno da oggi in poi.' : 'Questa seduta è già iniziata, quindi resta qui.'}</p>`);
  const l = futuri(d).filter(x => x !== d && !fattoG(x) && !(p.tipo === 'rest' && S.piano[x].tipo === 'rest'));
  openSheet(`<p class="eye">${nomeG(d)}, ${esc(pTit(d) || 'Riposo')}</p><h2>Scambia con</h2>${l.length ? l.map(x => `<button class="li" data-act="scambia" data-v="${d}|${x}"><span class="ic" style="--c:var(${S.piano[x].tipo === 'run' ? '--mint' : S.piano[x].tipo === 'gym' ? '--vi' : '--cy'})">${ico(S.piano[x].tipo === 'run' ? 'corsa' : S.piano[x].tipo === 'gym' ? 'forza' : 'piano')}</span><div><b>${nomeG(x)}</b><small>${esc(pTit(x) || 'Riposo')}</small></div></button>`).join('') : '<p style="margin-top:8px">In questa settimana non ci sono altri giorni liberi da scambiare.</p>'}${torna}`);
}
function riposoS(d) {
  const o = L.OVR[d] || {}, p = S.piano[d];
  if (o.scelto) return openSheet(`<p class="eye">${nomeG(d)}</p><h2>Giorno di riposo</h2><p style="margin:8px 0 16px">L'hai scelto tu. Vuoi rimettere la seduta?</p><button class="btn" style="width:100%" data-act="rimetti" data-v="${d}">Rimetti la seduta</button>`);
  if (d < S.oggi || p.tipo === 'rest' || fattoG(d)) return openSheet(`<p class="eye">${nomeG(d)}</p><h2>Riposo</h2><p style="margin-top:8px">${p.tipo === 'rest' ? 'È già un giorno di riposo.' : d < S.oggi ? 'Questo giorno è passato.' : 'Questa seduta è già iniziata.'}</p>`);
  openSheet(`<p class="eye">${nomeG(d)}, ${esc(pTit(d))}</p><h2>Metti riposo?</h2><p style="margin:8px 0 16px">Vale solo per questo giorno. Se preferisci non perdere la seduta, scambiala con un altro giorno.</p><div class="rowb"><button class="btn2" data-act="sposta" data-v="${d}">Scambia</button><button class="btn" data-act="riposa" data-v="${d}">Metti riposo</button></div>`);
}
function kcalS(v) {
  const o = S.obiettivi, b = L.CFG.kcal_base || o.kcal; if (v == null) v = o.kcal; ui.kc = v; const c = o.c + Math.round((v - o.kcal) / 4);
  const h = `<h2>Calorie</h2><div class="kc"><button class="btn2" data-act="kc" data-v="-100" aria-label="Togli 100 calorie" ${v - 100 < b - LIM ? 'disabled' : ''}>−</button><div class="big">${nf(v)}</div><button class="btn2" data-act="kc" data-v="100" aria-label="Aggiungi 100 calorie" ${v + 100 > b + LIM ? 'disabled' : ''}>+</button></div><div class="tri"><div>Proteine<b>${nf(o.p)} g</b></div><div>Carboidrati<b>${nf(c)} g</b></div><div>Grassi<b>${nf(o.g)} g</b></div></div>
    <p class="cap" style="margin:14px 0">Cambiano solo i carboidrati. Partenza ${nf(b)} kcal, fino a ${LIM} in più o in meno: oltre, parlane con Ripe.</p><button class="btn" style="width:100%" data-act="kcok" ${v === o.kcal ? 'disabled' : ''}>Salva</button>`;
  if (document.querySelector('#sheet .kc') && document.body.classList.contains('open')) $('#sheet').innerHTML = '<div class="grab"></div>' + h; else openSheet(h);
}
function ideaS() {
  const o = S.obiettivi, d = sday(), t = A.tgt(d), r = PROF.risposte, g = Programmi.giornata(r, t);
  openSheet(`<p class="eye">${nomeG(d)}, ${nf(t.k)} kcal</p><h2>Idea di giornata</h2>${g.pasti.map(([n, l]) => `<div class="li" style="align-items:flex-start"><div><b>${n}</b><small>${l.join(', ')}</small></div></div>`).join('')}<div class="tri" style="margin-top:14px"><div>Proteine<b>${nf(g.tot[1])} g</b></div><div>Carboidrati<b>${nf(g.tot[2])} g</b></div><div>Grassi<b>${nf(g.tot[3])} g</b></div></div><p class="cap" style="margin-top:12px">Pesi a crudo, circa ${nf(g.tot[0])} kcal. È un esempio: cambia gli alimenti e tieni le quantità di proteine.</p>`);
}
function programmaS() {
  const o = S.obiettivi, P = Programmi.PROG[L.PROGR] || { nome: 'Il tuo programma' };
  openSheet(`<h2>${P.nome}</h2>${sett7(SETT)}<div class="rows" style="margin-top:14px"><div class="row"><span>Settimana</span><span>${progWeek(S.oggi) > 0 ? progWeek(S.oggi) : 'inizia ' + dS(PROF.inizio)}</span></div><div class="row"><span>Obiettivo</span><span>${{ massa: 'Massa', definizione: 'Definizione', mantenimento: 'Mantenimento' }[PROF.obiettivo]}</span></div><div class="row"><span>Calorie</span><span>${nf(o.kcal)}</span></div></div><p class="cap" style="margin:14px 0">Rifacendo le domande cambiano calorie, schede e settimana. Gli allenamenti già segnati restano. Alla fine scegli se partire oggi o lunedì.</p><button class="btn2" style="width:100%" data-act="rifai">Rifai le domande</button>`);
}
/* Collegamenti: Garmin con la chiave personale, Salute (e RENPHO) con Health Auto Export, FatSecret con il suo login.
   La chiave resta sul telefono finché servono i due link; sul server c'è solo la sua impronta. */
const SALUTE_URL = 'https://gzzkvdmijxizoohasquo.supabase.co/functions/v1/vu-salute';
const col = { s: null, err: '', w: '' };
const quando = v => { if (!v) return ''; const q = new Date(v), g = `${q.getFullYear()}-${p2(q.getMonth() + 1)}-${p2(q.getDate())}`; return `${g === S.oggi ? 'oggi' : g === dAdd(S.oggi, -1) ? 'ieri' : 'il ' + dS(g)} alle ${p2(q.getHours())}:${p2(q.getMinutes())}`; };
const avvisoColleg = () => { const st = X.st, sal = st.salute || st.gcol; if (st.gerr === 'chiave') return card('c12', 'Garmin fermo', '', '<p>La chiave Garmin è scaduta o è stata eliminata. Creane una nuova e incollala nei Collegamenti.</p><button class="btn2" style="margin-top:12px;width:100%" data-act="colleg">Collega di nuovo</button>');
  return sal && st.fs ? '' : card('c12', 'Da collegare', '', `<p>${!sal && !st.fs ? 'Mancano Salute e FatSecret' : st.fs ? 'Manca Salute' : 'Manca FatSecret'}: senza, ${st.fs ? 'peso, sonno e corse' : sal ? 'le calorie' : 'i numeri'} restano vuoti.</p><button class="btn2" style="margin-top:12px;width:100%" data-act="colleg">Collega ora</button>`); };
/* Garmin: la chiave passa una volta sola, va al server e qui non resta */
const GAR_URL = 'https://connect.garmin.com/app/settings/personalApiToken';
function garS(st, stato, dis) {
  const on = st.gcol, ko = on && st.gerr === 'chiave', campo = !on || ko || col.gar;
  return `<div class="cl"><div class="ch"><b>Garmin</b>${stato(ko ? 'Chiave scaduta' : on && st.gerr ? 'Errore' : on ? 'Attivo' : 'Da fare', on && !st.gerr)}</div><p class="cap">${ko ? 'Garmin non accetta più la chiave. Creane una nuova e incollala qui.' : on ? (st.gerr ? 'L\'ultima lettura non è riuscita del tutto. Riprova da sola ogni mezz\'ora.' : `Letto ${quando(st.garmin) || 'mai'}, si aggiorna ogni mezz'ora.`) : 'Sonno, battito, stress, passi e allenamenti direttamente da Garmin, senza automazioni.'}</p>
    ${campo ? `<a class="btn2" href="${GAR_URL}" target="_blank" rel="noopener">1. Crea la chiave su Garmin</a><label class="cap" for="gark" style="display:block;margin-top:14px">2. Incolla qui la chiave</label><input id="gark" class="gk" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Personal API Key" ${dis}><button class="btn" data-act="garcol" ${dis}>${col.w === 'gar' ? 'Collego e leggo i dati…' : 'Collega Garmin'}</button><p class="cap">Vale come una password: incollala solo qui, non mandarla a nessuno.</p>` : `<button class="btn2" data-act="garnuova" ${dis}>Cambia la chiave</button><button class="btn2" data-act="garvia" ${dis}>${col.w === 'garvia' ? 'Scollego…' : 'Scollega Garmin'}</button>`}</div>`;
}
async function garmin(passo) {
  const k = passo === 'collega' ? $('#gark').value.trim() : ''; if (passo === 'collega' && !k) { col.err = 'Incolla prima la chiave.'; return collegS(); }
  col.err = ''; col.w = passo === 'collega' ? 'gar' : 'garvia'; collegS();
  try {
    const { data, error } = await sb.functions.invoke('vu-garmin', { body: { passo, chiave: k || undefined } }); if (error) throw error;
    if (data.esito === 'rifiutata') col.err = 'Garmin non riconosce questa chiave. Ricopiala tutta, o creane una nuova.';
    else { col.gar = false; await load(false); toast(passo === 'collega' ? 'Garmin collegato' : 'Garmin scollegato'); }
  } catch (e) { console.error(e); col.err = navigator.onLine ? 'Non è andata. Riprova tra poco.' : 'Sei offline. Riprova con la rete.'; }
  col.w = ''; collegS();
}
/* aggregatedata e interval valgono solo per healthmetrics: con workouts l'app rifiuta il link */
const haeLink = (k, w) => 'com.HealthExport://automation?' + Object.entries({ url: SALUTE_URL, headers: 'x-api-key,' + k, name: w ? 'Vetro allenamenti' : 'Vetro salute', format: 'json', datatype: w ? 'workouts' : 'healthmetrics', ...(w ? {} : { aggregatedata: 'true', interval: 'days' }), period: 'none', syncinterval: 'hours', syncquantity: '1', enabled: 'true' }).map(([a, b]) => a + '=' + encodeURIComponent(b).replace('%2C', ',')).join('&');
const copia = (t, v, m) => `<div class="cp"><div><b>${t}</b><small>${m || esc(v)}</small></div><button class="btn2" data-act="copia" data-v="${esc(v)}" aria-label="Copia ${t}">Copia</button></div>`;
const aMano = k => `<details class="am" ${col.mano ? 'open' : ''}><summary>I campi sono vuoti? Compila a mano</summary><p class="cap">In Health Auto Export crea un'automazione di tipo REST API e incolla questi valori. ${X.st.gcol ? 'Ne basta una, per le metriche di Salute.' : 'Ne servono due: una per le metriche di Salute, una per gli allenamenti.'}</p>${copia('URL', SALUTE_URL)}${copia('Nome intestazione', 'x-api-key')}${copia('Valore intestazione', k, 'La tua chiave: non mandarla a nessuno')}<p class="cap">Formato JSON. Per le metriche aggrega per giorno. Intervallo di date predefinito, invio ogni ora.</p></details>`;
async function chiama(passo) { const { data, error } = await sb.functions.invoke('vu-collega', { body: { passo } }); if (error) throw error; return data; }
function collegS(nuovo) {
  const s = col.s, k = ls('chiave'), st = X.st, stato = (t, ok) => `<span class="pill" style="${ok ? 'background:#fff;color:var(--inv,#003543)' : ''}">${t}</span>`, dis = col.w ? 'disabled' : '';
  const h = `<h2>Collegamenti</h2>${col.err ? `<p class="err" role="alert">${col.err}</p>` : ''}
    ${garS(st, stato, dis)}
    <div class="cl"><div class="ch"><b>${st.gcol ? 'Bilancia' : 'Salute e bilancia'}</b>${stato(st.salute ? 'Attivo' : 'Da fare', st.salute)}</div><p class="cap">${st.salute ? `Ultimi dati ${quando(st.salute)}.${st.peso ? ` Ultimo peso ${quando(st.peso)}.` : ' Il peso non è ancora arrivato.'}` : st.gcol ? 'Il peso della RENPHO passa dall\'app Health Auto Export.' : 'Peso, sonno, battito, passi e allenamenti passano dall\'app Health Auto Export.'}${st.gcol && st.salute ? ' Da qui serve solo il peso: in Health Auto Export puoi cancellare l\'automazione degli allenamenti.' : ''}</p>
    ${k ? `<a class="btn" href="${haeLink(k)}">${st.gcol ? 'Aggiungi il peso' : '1. Aggiungi Salute'}</a>${st.gcol ? '' : `<a class="btn" href="${haeLink(k, 1)}">2. Aggiungi allenamenti</a>`}<p class="cap">${st.gcol ? 'Il tasto' : 'Ogni tasto'} apre Health Auto Export con tutto compilato: controlla e salva.</p>${aMano(k)}` : `<button class="${st.salute ? 'btn2' : 'btn'}" data-act="chiave" ${dis || (s ? '' : 'disabled')}>${col.w === 'chiave' ? 'Preparo i tasti…' : s && s.chiave ? 'Rifai il collegamento' : 'Prepara il collegamento'}</button>${s && s.chiave ? '<p class="cap">Se lo rifai, le automazioni già create smettono di funzionare: cancellale e aggiungi quelle nuove.</p>' : ''}`}</div>
    <div class="cl"><div class="ch"><b>FatSecret</b>${stato(s && s.fs_errore ? 'Errore' : s && s.fs ? 'Attivo' : s ? 'Da fare' : '…', s && s.fs && !s.fs_errore)}</div><p class="cap">${s && s.fs ? (s.fs_errore ? 'L\'ultima lettura non è riuscita. Se continua, ricollega il diario.' : `Letto ${quando(s.fs_ultimo)}, si aggiorna ogni mezz'ora.`) : 'Apre il sito di FatSecret: entri con il tuo account e autorizzi la lettura del diario.'}</p>
    <button class="${s && s.fs && !s.fs_errore ? 'btn2' : 'btn'}" data-act="fscol" ${dis || (s ? '' : 'disabled')}>${col.w === 'fs' ? 'Apro FatSecret…' : s && s.fs ? 'Ricollega FatSecret' : 'Collega FatSecret'}</button></div>`;
  /* il campo della chiave non si svuota se il pannello si aggiorna mentre la si incolla */
  const gk = $('#gark'), gv = gk && gk.value, gf = gk && document.activeElement === gk;
  if (!nuovo && document.querySelector('#sheet .cl')) { if (document.body.classList.contains('open')) $('#sheet').innerHTML = '<div class="grab"></div>' + h; } else openSheet(h);
  const g2 = $('#gark'); if (g2 && gv) g2.value = gv; if (g2 && gf) g2.focus();
}
async function collega(cosa) {
  col.err = ''; col.w = cosa; if (cosa) collegS();
  try {
    if (cosa === 'chiave') ls('chiave', (await chiama('chiave')).chiave);
    else if (cosa === 'fs') { location.href = (await chiama('fs-avvia')).url; }
    col.s = await chiama('stato');
  } catch (e) { console.error(e); col.err = navigator.onLine ? 'Non è andata. Riprova tra poco.' : 'Sei offline. Riprova con la rete.'; }
  col.w = ''; collegS();
}
/* al ritorno da FatSecret o Health Auto Export il pannello aperto si aggiorna */
document.addEventListener('visibilitychange', () => { if (!document.hidden && OSPITE && document.body.classList.contains('open') && document.querySelector('#sheet .cl') && !col.w) load(false).then(() => collega('')); });
function ospiteAzione(a, v, b) {
  if (jjAzione(a, v)) return true;
  if (a === 'ob') { const k = b.dataset.k, x = JSON.parse(v), y = window.scrollY; ob.err = ''; if (b.dataset.m) ob.r[k] = ob.r[k].includes(x) ? ob.r[k].filter(q => q !== x) : ob.r[k].concat(x); else ob.r[k] = x; obSalva(); obRender(); window.scrollTo(0, y); }
  else if (a === 'ob+') { const e = PASSI[ob.i].ok ? PASSI[ob.i].ok() : ''; if (e) { ob.err = e; obRender(); return true; } ob.err = ''; if (ob.i === PASSI.length - 1) { obFine(); return true; } ob.i++; obSalva(); obRender(); window.scrollTo(0, 0); }
  else if (a === 'ob-') { ob.err = ''; if (!ob.i) { ob.on = false; ob.r = null; try { localStorage.removeItem('vetro-bozza'); } catch (e) { } document.body.classList.remove('onb'); render(false); } else { ob.i--; obSalva(); obRender(); } window.scrollTo(0, 0); }
  else if (a === 'sposta') spostaS(v); else if (a === 'riposo') riposoS(v); else if (a === 'kcal') kcalS(); else if (a === 'idea') ideaS(); else if (a === 'progr') programmaS(); else if (a === 'colleg') { col.err = ''; col.gar = false; collegS(true); collega(''); } else if (a === 'copia') navigator.clipboard.writeText(v).then(() => toast('Copiato'), () => toast('Copia non riuscita')); else if (a === 'chiave') collega('chiave'); else if (a === 'fscol') collega('fs'); else if (a === 'garcol') garmin('collega'); else if (a === 'garvia') garmin('scollega'); else if (a === 'garnuova') { col.gar = true; collegS(); }
  else if (a === 'scambia') { const [x, y] = v.split('|'), dx = docDi(x), dy = docDi(y); closeSheet(); salva([['piano/' + x, conDoc(x, dy)], ['piano/' + y, conDoc(y, dx)]], `${GG[dow(x)]} e ${GG[dow(y)].toLowerCase()} scambiati`); }
  else if (a === 'riposa') { closeSheet(); salva([['piano/' + v, conDoc(v, { tipo: 'rest', k: '', titolo: 'Riposo', scelto: docDi(v) })]], 'Riposo, il programma non cambia'); }
  else if (a === 'rimetti') { closeSheet(); salva([['piano/' + v, conDoc(v, L.OVR[v].scelto)]], 'Seduta rimessa'); }
  else if (a === 'ripr') { closeSheet(); const l = futuri(v).filter(x => (L.OVR[x] || {}).tipo && !fattoG(x)); salva(l.map(x => ['piano/' + x, { doc: L.OVR[x].libera ? { libera: true } : null }]), 'Settimana come da programma'); }
  else if (a === 'kc') kcalS(ui.kc + +v);
  else if (a === 'kcok') { const o = L.CFG, q = ui.kc; closeSheet(); salva([['impostazioni/obiettivi', { ...o, kcal: q, c: o.c + Math.round((q - o.kcal) / 4) }]], `Obiettivo ${nf(q)} kcal`); }
  else if (a === 'meta') metaS(); else if (a === 'mz') metaS(ui.mz + +v);
  else if (a === 'mzok') { closeSheet(); salva([['impostazioni/obiettivi', { ...L.CFG, mezza_obiettivo_s: ui.mz }]], `Meta ${hms(ui.mz).slice(0, 4)}`); }
  else if (a === 'rifai') { closeSheet(); ob.on = true; ob.r = null; ob.i = 0; obRender(); window.scrollTo(0, 0); }
  else return false;
  return true;
}
document.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.ob; if (k && ob.r) { ob.r[k] = k === 'nome' ? e.target.value : e.target.value.replace(',', '.'); obSalva(); } });
document.addEventListener('toggle', e => { if (e.target.classList && e.target.classList.contains('am')) col.mano = e.target.open; }, true);

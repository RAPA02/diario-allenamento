/* Jiu-jitsu: allenamenti aggiunti a mano, perché sul tatami non si porta l'orologio.
   Sezione attiva solo per chi ha impostazioni/sezioni.jiujitsu = true. Le voci stanno in cardio/jj-…, con tipo "jiujitsu".
   MET dal 2024 Adult Compendium of Physical Activities: tecnica 5,3 (15425), sparring 10,3 (15430, judo e jiu-jitsu).
   Lezione completa e lotta in piedi non hanno un valore loro: sono stime tra i valori vicini.
   Muscoli: pesi da 0 a 1 stimati da me; prese e avambracci in testa perché sono i primi a cedere negli studi sul BJJ. */
const JJT = {
  mista: { n: 'Lezione completa', d: 'Riscaldamento, tecnica e un po\' di sparring', met: 7.3, m: { avambracci: 1, addome: .85, dorsali: .8, bicipiti: .7, glutei: .65, lombari: .55, femorali: .55, quadricipiti: .55, trapezi: .5, deltoidi: .45, petto: .35, tricipiti: .25 } },
  sparring: { n: 'Sparring', d: 'Round di lotta a terra', met: 10.3, m: { avambracci: 1, addome: .9, dorsali: .9, bicipiti: .8, glutei: .7, femorali: .6, lombari: .6, quadricipiti: .6, trapezi: .6, deltoidi: .5, petto: .4, tricipiti: .3 } },
  piedi: { n: 'Lotta in piedi', d: 'Prese, proiezioni e atterramenti', met: 8, m: { quadricipiti: 1, avambracci: .9, glutei: .9, dorsali: .7, addome: .7, lombari: .7, deltoidi: .6, femorali: .6, trapezi: .6, bicipiti: .5, polpacci: .5, petto: .3, tricipiti: .3 } },
  tecnica: { n: 'Tecnica', d: 'Posizioni e ripetizioni, senza lotta', met: 5.3, m: { avambracci: 1, addome: .8, dorsali: .7, bicipiti: .6, glutei: .6, quadricipiti: .5, femorali: .5, lombari: .5, trapezi: .4, deltoidi: .4, petto: .3, tricipiti: .2 } }
};
const JJS = [[1, 'Leggero', .85], [2, 'Medio', 1], [3, 'Duro', 1.15]], JJMAX = 500;
const jjOn = () => OSPITE && !!PROF && !!(L.SEZ || {}).jiujitsu;
const jjL = () => jjOn() ? L.raw.cardio.filter(x => x.tipo === 'jiujitsu' && JJT[x.modo] && x.durata_s > 0).sort((a, b) => a.data + a.creato < b.data + b.creato ? -1 : 1) : [];
const jjDi = d => jjL().filter(x => x.data === d);
/* calorie in più da mangiare: solo la parte sopra il riposo, a passi di 50 e con un tetto */
const jjBonus = d => Math.min(JJMAX, sum(jjDi(d).map(x => x.extra || 0)));
function jjConto(modo, min, sf, d) {
  const p = S.S.peso.filter(q => q.data <= d), kg = avg(p.slice(-7).map(q => q.kg)) || S.obiettivi.base_kg, m = JJT[modo].met * JJS[sf - 1][2], h = min / 60, k = m * kg * h;
  return { kcal: Math.round(k / 10) * 10, lo: Math.round(k * .8 / 10) * 10, hi: Math.round(k * 1.2 / 10) * 10, extra: Math.min(JJMAX, Math.round((m - 1) * kg * h / 50) * 50), kg };
}
const jjMusc = l => { const v = {}; l.forEach(x => { for (const k in JJT[x.modo].m) v[k] = (v[k] || 0) + JJT[x.modo].m[k] * x.durata_s * JJS[(x.sforzo || 2) - 1][2]; }); const mx = Math.max(...Object.values(v)); Object.keys(v).forEach(k => v[k] /= mx); return v; };
const jjSf = x => JJS[(x.sforzo || 2) - 1][1].toLowerCase();
const jjRiga = x => `<button class="li" data-act="jjm" data-v="${esc(x.id)}"><span class="ic" style="--c:var(--ye)">${ico('lotta')}</span><div><b>${JJT[x.modo].n}</b><small>${dG(x.data)}, ${jjSf(x)}${x.nota ? ' · ' + esc(x.nota) : ''}</small></div><div class="r"><b>${Math.round(x.durata_s / 60)} min</b><small>circa ${nf(x.kcal)} kcal</small></div></button>`;
/* in Oggi: pulsante dentro "Cambia qualcosa" e scheda del giorno */
const jjTasto = d => jjOn() && d <= S.oggi ? `<button class="btn2" style="margin-top:8px;width:100%" data-act="jj" data-v="${d}">Aggiungi jiu-jitsu</button>` : '';
const jjGiorno = d => { const l = jjDi(d); return l.length ? card('c12', 'Jiu-jitsu', `+${jjBonus(d)} kcal da mangiare`, l.map(jjRiga).join('')) : ''; };
/* consiglio per la seduta di pesi subito dopo un allenamento impegnativo */
function jjConsiglio() {
  const t = S.oggi, u = last(jjL().filter(x => x.data >= dAdd(t, -1) && (x.modo !== 'tecnica' || x.sforzo > 2)));
  const w = range(lunedi(t), 7), piene = w.filter(d => A.min[d] || d >= t && S.piano[d] && S.piano[d].tipo !== 'rest' && !S.piano[d].libera).length, r = [];
  const g = u && range(dAdd(u.data, 1), 2).find(d => d >= t && S.piano[d] && S.piano[d].tipo === 'gym' && !fatto(d));
  if (g) { const e = S.schede[g].esercizi.filter(x => /trazion|lat machine|remator|row|stacco|curl (ez|a mart|manub)/i.test(x.nome)).map(x => x.nome.toLowerCase()); r.push(`${GG[dow(g)]} hai ${esc(S.piano[g].titolo)}. Prese e schiena possono essere ancora stanche${e.length ? `: per ${esc(e.slice(0, 2).join(' e '))} tieni 3 ripetizioni di riserva invece di 2` : ', quindi non cercare record'}.`); }
  if (piene >= 6) r.push(`Questa settimana sono ${piene} giorni con allenamento su 7. Tienine almeno uno vuoto: se devi togliere qualcosa, togli la corsa facile.`);
  return r.length ? r : ['Lo sparring duro mettilo lontano dalla seduta con trazioni e rematore: usa gli stessi muscoli. La tecnica leggera invece va bene anche il giorno prima.'];
}
VG.lotta = () => {
  const t = S.oggi, T = jjL(), l28 = T.filter(x => x.data > dAdd(t, -28)), piu = `<button class="btn" data-act="jj" data-v="${t}">Aggiungi allenamento</button>`;
  if (!T.length) return { eye: 'Jiu-jitsu', h: T2('Jiu-jitsu.', 'Lo segni tu.'), sub: [], cls: 'std', cards: [card('c12', 'Primo allenamento', '', `<p style="margin-bottom:16px">Sul tatami niente orologio, quindi bastano tipo, durata e fatica. L'app stima calorie e muscoli e aggiorna l'obiettivo del giorno.</p>${piu}`)] };
  const u = last(T), min = sum(l28.map(x => x.durata_s)) / 60, w8 = [-7, -6, -5, -4, -3, -2, -1, 0].map(i => dAdd(lunedi(t), i * 7)), mw = w8.map(a => sum(T.filter(x => x.data >= a && x.data < dAdd(a, 7)).map(x => x.durata_s)) / 60), M = l28.length ? l28 : [u], v = jjMusc(M), top = Object.entries(v).sort((a, b) => b[1] - a[1]), tp = {}; M.forEach(x => tp[x.modo] = (tp[x.modo] || 0) + x.durata_s / 60);
  const liv = q => q >= .85 ? 'molto impegnati' : q >= .6 ? 'impegnati' : q > 0 ? 'di aiuto' : 'poco usati';
  return { eye: `Jiu-jitsu · ultimo ${dG(u.data)}`, h: T2(l28.length === 1 ? 'Un allenamento.' : `${N(l28.length)} allenamenti.`, 'In 28 giorni.'), sub: [`${nf(min / 60, 1)} ore`, l28.length && `circa ${nf(sum(l28.map(x => x.kcal)))} kcal`],
    side: `<button class="chip" data-act="jj" data-v="${t}">Aggiungi</button>`,
    cards: [
      card('c4 tall', 'Muscoli più impegnati', l28.length ? '28 giorni' : 'ultimo', `<div class="figs">${bodySvg('front', v, 1)}${bodySvg('back', v, 1)}</div><div class="musel">${ui.mu ? `<b>${MUSC[ui.mu]}</b>: ${liv(v[ui.mu] || 0)}.` : 'Tocca un muscolo per il dettaglio.'}</div><div class="ft">Stima dal tipo di allenamento, non una misura. Non si somma alle serie di Forza.</div>`),
      card('c4', 'In ordine', 'stima', top.slice(0, 6).map(([k, q], i) => mbar(MUSC[k], q, 1, nf(q * 100) + '%', '--ye', i)).join('') + '<div class="ft">100% è il muscolo che lavora di più.</div>'),
      card('c4', 'Minuti a settimana', '8 settimane', bars(w8.map((a, i) => ({ v: mw[i], l: dd(a), lite: i === 7, tip: `<b>Settimana del ${dS(a)}</b>${nf(mw[i])} minuti` })), '--ye')),
      card('c4', 'Con pesi e corsa', '', jjConsiglio().map(x => `<p style="margin-bottom:10px">${x}</p>`).join('')),
      card('c4', 'Per tipo', 'minuti', Object.entries(tp).sort((a, b) => b[1] - a[1]).map(([k, q], i) => mbar(JJT[k].n, q, Math.max(...Object.values(tp)), nf(q), '--ye', i)).join('')),
      card('c8', 'Storico', T.length + (T.length === 1 ? ' voce' : ' voci'), `<div class="scrolly">${T.slice(-20).reverse().map(jjRiga).join('')}</div><div class="ft">Tocca un allenamento per correggerlo.</div>`)
    ] };
};
/* in Andamenti di Standard */
const jjAnd = n => { if (!jjOn()) return ''; const l = jjL().filter(x => x.data > dAdd(S.oggi, -n)); return card('c6', 'Jiu-jitsu', l.length ? nf(sum(l.map(x => x.durata_s)) / 60) + ' min' : '', `${l.length ? l.slice(-3).reverse().map(jjRiga).join('') : `<p class="cap">Nessun allenamento negli ultimi ${n} giorni.</p>`}<button class="btn2" style="margin-top:12px;width:100%" data-act="jj" data-v="${S.oggi}">Aggiungi jiu-jitsu</button>`); };

/* ---------- inserimento ---------- */
let jj = null;
function jjFoglio(apri) {
  const E = jj, c = jjConto(E.modo, E.min, E.sf, E.d), G = range(dAdd(S.oggi, -6), 7).reverse(), g = G.includes(E.d) ? G : G.slice(0, 6).concat(E.d), altri = sum(jjDi(E.d).filter(x => x.id !== E.id).map(x => x.extra || 0)), ex = Math.max(0, Math.min(JJMAX - altri, c.extra));
  const tasti = (cls, l, a, cur) => `<div class="os ${cls}" role="group">${l.map(([v, t, s]) => `<button data-act="${a}" data-v="${v}" aria-pressed="${v === cur}"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</button>`).join('')}</div>`;
  const h = `<h2>${E.id ? 'Correggi' : 'Aggiungi'} jiu-jitsu</h2><h3>Quando</h3>${tasti('sette', g.map(d => [d, d === S.oggi ? 'Oggi' : GG[dow(d)].slice(0, 3), dd(d)]), 'jjd', E.d)}
    <h3>Cosa hai fatto</h3>${tasti('jjt', Object.entries(JJT).map(([k, x]) => [k, x.n, x.d]), 'jjt', E.modo)}
    <h3>Durata</h3><div class="kc"><button class="btn2" data-act="jjn" data-v="-15" aria-label="Togli 15 minuti" ${E.min <= 15 ? 'disabled' : ''}>−</button><div class="big">${E.min}<small>min</small></div><button class="btn2" data-act="jjn" data-v="15" aria-label="Aggiungi 15 minuti" ${E.min >= 180 ? 'disabled' : ''}>+</button></div><p class="cap" style="text-align:center;margin-top:-8px">Senza le pause lunghe</p>
    <h3>Fatica</h3>${tasti('tre', JJS, 'jjs', E.sf).replace(/<small>[^<]*<\/small>/g, '')}
    <div class="tri" style="margin:18px 0 6px"><div>Bruciate<b>${nf(c.kcal)} kcal</b></div><div>Forbice<b>${nf(c.lo)}-${nf(c.hi)}</b></div><div>Da mangiare<b>+${nf(ex)}</b></div></div><p class="cap">Stima sul tuo peso, ${nf(c.kg, 1)} kg. Le calorie in più vanno sui carboidrati di quel giorno.</p>
    <label class="cap" for="jjnota" style="display:block;margin:14px 0 6px">Nota</label><textarea id="jjnota" data-jj="nota" rows="2" maxlength="200" placeholder="Es. 5 round da 6 minuti">${esc(E.nota)}</textarea>
    <div class="rowb" style="margin-top:14px">${E.id ? `<button class="btn2" data-act="jjno">${E.arm ? 'Conferma' : 'Togli'}</button>` : ''}<button class="btn" data-act="jjok">Salva</button></div>`;
  if (apri) openSheet(h); else { const s = $('#sheet'), y = s.scrollTop; s.innerHTML = '<div class="grab"></div>' + h; s.scrollTop = y; }
}
function jjAzione(a, v) {
  if (!/^jj/.test(a) || !jjOn()) return false;
  if (a === 'jj') { const u = last(jjL()); jj = { id: null, d: v && v <= S.oggi ? v : S.oggi, modo: u ? u.modo : 'mista', min: u ? Math.round(u.durata_s / 60) : 60, sf: 2, nota: '' }; jjFoglio(true); return true; }
  if (a === 'jjm') { const x = jjL().find(q => q.id === v); if (x) { jj = { id: x.id, d: x.data, modo: x.modo, min: Math.round(x.durata_s / 60), sf: x.sforzo || 2, nota: x.nota || '', creato: x.creato }; jjFoglio(true); } return true; }
  const E = jj; if (!E) return true; const arm = E.arm; E.arm = false;
  if (a === 'jjd') E.d = v; else if (a === 'jjt') E.modo = v; else if (a === 'jjn') E.min = Math.max(15, Math.min(180, E.min + +v)); else if (a === 'jjs') E.sf = +v;
  else if (a === 'jjok') { const c = jjConto(E.modo, E.min, E.sf, E.d), n = E.nota.trim(); jj = null; closeSheet();
    salva([['cardio/' + (E.id || 'jj-' + E.d + '-' + Date.now().toString(36)), { data: E.d, tipo: 'jiujitsu', modo: E.modo, durata_s: E.min * 60, sforzo: E.sf, kcal: c.kcal, extra: c.extra, ...(n ? { nota: n } : {}), fonte: 'app', creato: E.creato || new Date().toISOString() }]], `Jiu-jitsu ${E.id ? 'corretto' : 'salvato'}`); return true; }
  else if (a === 'jjno') { if (arm) { jj = null; closeSheet(); salva([['cardio/' + E.id, null]], 'Jiu-jitsu tolto'); return true; } E.arm = true; }
  jjFoglio(); return true;
}
document.addEventListener('input', e => { if (e.target.dataset && e.target.dataset.jj && jj) jj.nota = e.target.value; });

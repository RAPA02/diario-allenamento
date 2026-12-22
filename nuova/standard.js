/* Modalità Standard: la giornata, la scheda da compilare e gli andamenti. Stessi dati e mattoni della modalità Atleta. */
const sday = () => ui.sd || S.oggi;
const gymOf = d => S.S.palestra.filter(x => x.data === d);
const kgTxt = k => k == null ? 'da trovare' : k ? kgf(k) + ' kg' : 'corpo libero';
function stato(d) {
  const p = S.piano[d]; if (!p) return 'rest'; if (p.libera) return 'free'; if (p.tipo === 'rest') return 'rest';
  if (p.tipo === 'gym') { const n = S.schede[d].esercizi.filter(e => gymOf(d).some(x => x.esercizio === e.nome)).length; if (n >= S.schede[d].esercizi.length) return 'done'; if (n) return 'part'; if (gymOf(d).length) return 'done'; }
  else if (A.runs.some(r => r.d === d)) return 'done';
  return d < S.oggi ? 'miss' : 'plan';
}
const ST = { done: 'fatto', part: 'in corso', rest: 'riposo', miss: 'non fatto', free: 'giornata libera', plan: 'previsto' };
function weekCard() {
  const s = sday(), w = range(lunedi(s), 7), off = dDiff(w[0], lunedi(S.oggi)) / 7;
  return card('c12 wkc', '', '', `<div class="wk">${w.map(d => { const p = S.piano[d], q = stato(d), k = !p || p.libera || p.tipo === 'rest' ? 'altro' : p.tipo === 'run' ? 'corsa' : 'forza', lt = k === 'altro' && jjDi(d).length;
    return `<button data-act="sd" data-v="${d}" aria-pressed="${d === s}" aria-label="${GG[dow(d)]} ${dd(d)}, ${esc(p ? pTit(d) : 'fuori dal piano')}, ${ST[q]}"><span>${GG[dow(d)][0]}</span><i class="${lt ? 'done' : q}" style="--c:var(${lt ? '--ye' : k === 'corsa' ? '--mint' : '--vi'})">${lt ? ico('lotta') : k === 'altro' ? '' : ico(k)}</i><b class="${d === S.oggi ? 'now' : ''}">${dd(d)}</b></button>`; }).join('')}</div>
    <div class="wkf"><button data-act="wk" data-v="-7" aria-label="Settimana prima">‹</button><span>${off === 0 ? 'Questa settimana' : off === -1 ? 'Settimana scorsa' : off === 1 ? 'Prossima settimana' : dS(w[0]) + ' – ' + dS(w[6])}</span><button data-act="wk" data-v="7" aria-label="Settimana dopo">›</button></div>`);
}
const segs = d => `<div class="segs">${S.schede[d].esercizi.map(e => { const x = gymOf(d).find(q => q.esercizio === e.nome); return `<i class="${x ? (x.saltato ? 's' : 'f') : ''}"></i>`; }).join('')}</div>`;
const nFatti = d => S.schede[d].esercizi.filter(e => gymOf(d).some(x => x.esercizio === e.nome)).length;
const inviaBox = () => { const n = nCoda(); return n ? `<p class="cap note12">${n === 1 ? 'Una modifica è salvata' : n + ' modifiche sono salvate'} sul telefono e ${n === 1 ? 'parte' : 'partono'} appena torna la rete.</p>` : ''; };
const freeBtn = d => `<button class="btn2" data-act="libera" data-v="${d}">${S.piano[d] && S.piano[d].libera ? 'Annulla giornata libera' : 'Segna giornata libera'}</button>`;

/* calorie e macro del giorno: scheda in Standard, pannello in Atleta */
const calPill = d => (S.piano[d] || {}).libera ? 'fuori dalle medie' : jjBonus(d) ? `+${jjBonus(d) + (A.run(d) ? S.obiettivi.kcal_corsa : 0)} per ${A.run(d) ? 'corsa e ' : 'il '}jiu-jitsu` : A.run(d) ? `+${S.obiettivi.kcal_corsa} per la corsa` : '';
function calCorpo(d) {
  const f = A.food(d), g = A.tgt(d);
  return `<div class="big">${N(f ? f.k : 0)}<small>di ${nf(g.k)} kcal</small></div>${(S.piano[d] || {}).libera ? '' : [['Proteine', 'p', '--or'], ['Carboidrati', 'c', '--ye'], ['Grassi', 'g', '--pk']].map((r, i) => `<div class="mc"><p><span>${r[0]}</span><span>${nf(f ? f[r[1]] : 0)} / ${nf(g[r[1]])} g</span></p><u><s style="--w:${Math.min(100, (f ? f[r[1]] : 0) / g[r[1]] * 100)}%;--c:var(${r[2]});--i:${i}"></s></u></div>`).join('')}<div class="rowb"><span class="cap">${f ? 'Da FatSecret' : 'Nessun pasto registrato'}</span>${freeBtn(d)}</div>`;
}
/* Parte alta di Oggi, uguale nelle due modalità: calendario e seduta del giorno scelto.
   In Atleta la seduta si apre nel pannello, così non si cambia modalità. */
function testaGiorno(d, c) {
  const t = S.oggi, p = S.piano[d] || { tipo: 'rest' }, q = stato(d), o = S.obiettivi, run = A.runs.find(r => r.d === d), apri = ui.modo === 'atleta' ? `data-act="seduta" data-v="${d}"` : 'data-act="tab" data-v="scheda"';
  const tit = p.libera ? 'Giornata libera' : pTit(d) || 'Riposo', e2 = { done: 'Fatta.', part: 'In corso.', rest: 'Recupera bene.', miss: 'Non fatta.', free: 'Senza obiettivi.', plan: d === t ? 'Da fare.' : 'In programma.' }[q];
  let sed;
  if (q === 'free' || p.tipo === 'rest') sed = card(c, p.libera ? 'Si stacca' : 'Recupero', '', `<p>${p.libera ? 'Il giorno resta fuori da medie e analisi.' : 'Cammina, dormi bene e resta sulle proteine.'}</p>`);
  else if (p.tipo === 'gym') { const E = S.schede[d].esercizi, n = nFatti(d);
    sed = card(c, 'Palestra', S.schede[d].durata + ' min', `<div class="big">${n}<small>di ${E.length} esercizi</small></div>${segs(d)}<button class="btn" ${apri}>${n >= E.length ? 'Rivedi la seduta' : n ? 'Continua la seduta' : 'Apri la scheda'}</button>`); }
  else sed = card(c, 'Corsa', p.test ? 'Test' : `tetto ${o.fc_facile} bpm`, run ? `<div class="big">${N(run.km, 1)}<small>km a ${pace(run.p)}/km</small></div><div class="cap">Battito medio ${nf(run.fc)}</div>` : `<div class="big">${p.min}<small>minuti${p.lungo ? ', lungo' : p.test ? '' : ' facili'}</small></div><button class="btn" style="margin-top:14px" ${apri}>Vedi la seduta</button>`);
  return { eye: `${GG[dow(d)]} ${dd(d)} ${mm(d)}`, h: T2(esc(tit) + '.', e2), sub: [], side: d !== t ? '<button class="chip" data-act="sd" data-v="">Torna a oggi</button>' : '', cls: 'std', cards: [weekCard(), sed, rapide(d)] };
}

const VS = {
  home() {
    const d = sday(), m = S.G.m[d] || {}, w = range(lunedi(d), 7), v = testaGiorno(d, 'c6');
    const pa = A.pesoM(d), pa0 = A.pesoM(dAdd(d, -7)), kr = A.runs.filter(r => r.d >= w[0] && r.d <= w[6]), gp = w.filter(x => S.piano[x] && S.piano[x].tipo === 'gym' && !S.piano[x].libera), rp = w.filter(x => S.piano[x] && S.piano[x].tipo === 'run').length, s7 = avg(range(dAdd(d, -6), 7).map(x => S.G.m[x] && S.G.m[x].sleep));
    const tile = (h, v, c) => card('half', h, '', `<div class="big">${v}</div><div class="cap">${c}</div>`, { act: 'tab', v: 'andamenti' });
    v.cards.push(card('c6', 'Calorie', calPill(d), calCorpo(d) + (OSPITE && PROF.risposte.idea ? '<button class="btn2" style="margin-top:12px" data-act="idea">Idea di giornata</button>' : '')), tile('Peso', `${N(pa, 1)}<small>kg</small>`, pa && pa0 ? sgn(pa - pa0, 1) + ' kg in 7 giorni' : 'Media 7 giorni'), tile('Sonno', N(m.sleep || s7, 0, 'hm'), m.sleep ? 'Media ' + hm(s7) : 'Media 7 notti'),
      OSPITE && !rp && !kr.length ? tile('Passi', N(m.steps), 'nel giorno') : tile('Corsa', `${N(sum(kr.map(r => r.km)), 1)}<small>km</small>`, `${kr.length} di ${rp} in settimana`), tile('Palestra', `${gp.filter(x => stato(x) === 'done').length}<small>di ${gp.length}</small>`, 'sedute in settimana'));
    if (OSPITE) v.cards.splice(1, 0, avvisoColleg());
    return v;
  },
  scheda() {
    const d = sday(), t = S.oggi, p = S.piano[d] || { tipo: 'rest' }, o = S.obiettivi, base = { eye: `Scheda · ${GG[dow(d)]} ${dd(d)} ${mm(d)}`, sub: [], side: d !== t ? '<button class="chip" data-act="sd" data-v="">Torna a oggi</button>' : '', cls: 'std' };
    if (p.libera || p.tipo === 'rest') return { ...base, h: T2(p.libera ? 'Giornata libera.' : 'Riposo.', 'Niente scheda.'), cards: [weekCard(), card('c12', '', '', `<p>${p.libera ? 'Nessun obiettivo: domani si riparte dal piano.' : 'Una camminata di 30-40 minuti va bene. Niente corsa né pesi.'}</p>${p.libera ? `<div class="rowb"><span></span>${freeBtn(d)}</div>` : ''}`)] };
    if (p.tipo === 'run') { const r = A.runs.find(x => x.d === d), ov = r ? r.fc - o.fc_facile : 0;
      return { ...base, h: T2(esc(p.titolo) + '.', r ? 'Fatta.' : p.min + ' minuti.'), cards: [weekCard(), card('c6', 'Obiettivo', '', `<div class="tri"><div>Durata<b>${p.min} min</b></div><div>Battito<b>${p.test ? 'libero' : 'sotto ' + o.fc_facile}</b></div><div>Ritmo<b>${p.test ? 'forte' : 'chiacchiera'}</b></div></div>${p.nota ? `<p style="margin-top:12px">${esc(p.nota)}</p>` : ''}`),
        card('c6', r ? (OSPITE ? "Dall'orologio" : 'Dal Garmin') : 'Risultato', '', r ? `<div class="tri"><div>Distanza<b>${nf(r.km, 2)} km</b></div><div>Passo<b>${pace(r.p)}/km</b></div><div>Battito<b>${nf(r.fc)}</b></div></div>${p.test ? '' : `<p class="cap" style="margin-top:12px">${ov > 0 ? `${nf(ov)} battiti sopra il tetto: la prossima più piano.` : 'Battito sotto il tetto: bene così.'}</p>`}` : `<p>${d < t ? 'Per questo giorno non risulta una corsa.' : 'La corsa arriva da sola dal Garmin, entro 30 minuti dal salvataggio.'}</p>`)] }; }
    const E = S.schede[d].esercizi, n = nFatti(d);
    return { ...base, h: T2(esc(p.titolo) + '.', n >= E.length ? 'Completata.' : `${n} di ${E.length}.`), sub: [`${S.schede[d].durata} minuti`, `Settimana ${progWeek(d)}`, isDeload(d) && 'Scarico'],
      cards: [weekCard()].concat(p.nota || p.modifiche ? card('c12', 'Nota del coach', '', `<p>${esc([p.nota, p.modifiche].filter(Boolean).join(' '))}</p>`) : [], E.map((e, i) => exCard(e, i, d)),
        card('c12', '', '', (n < E.length ? '<button class="btn" data-act="tutta">Segna tutto come previsto</button>' : '<p>Seduta completata. Puoi ancora modificare ogni esercizio.</p>') + inviaBox())) };
  },
  andamenti() {
    const t = S.oggi, n = ui.rg, D = range(dAdd(t, 1 - n), n), m = S.G.m, o = S.obiettivi, lib = d => (S.piano[d] || {}).libera, lb = (d, i) => n === 7 ? GG[dow(d)].slice(0, 3) : i % 7 === 1 ? dd(d) : '';
    const pw = range(dAdd(t, 1 - Math.max(n, 14)), Math.max(n, 14)), pv = pw.map(d => A.pesoM(d)), pa = last(pv), p0 = A.pesoM(dAdd(t, -n)), fd = D.filter(d => d < t && A.food(d) && !lib(d)), md = k => avg(fd.map(d => A.food(d)[k]));
    const w6 = [-5, -4, -3, -2, -1, 0].map(k => dAdd(lunedi(t), k * 7)), kw = w6.map(a => sum(A.runs.filter(r => r.d >= a && r.d < dAdd(a, 7)).map(r => r.km))), sl = avg(D.map(d => m[d] && m[d].sleep)), gd = A.gymD.filter(d => d >= D[0]), gap = Math.round((o.mezza_stima_s - o.mezza_obiettivo_s) / 60);
    const exs = [...new Set(A.gym.filter(x => x.data >= D[0]).map(x => x.esercizio))].map(lift).filter(l => l && l.h.length > 1 && l.h[0].s.kg).map(l => ({ n: l.n, a: l.h[l.h.length - 2].s, b: l.now.s, g: l.now.e / l.h[l.h.length - 2].e - 1 })).sort((a, b) => b.g - a.g).slice(0, 4);
    return { eye: 'Andamenti', h: T2(pa && p0 ? `${sgn(pa - p0, 1)} kg` : 'Andamenti', `in ${n} giorni.`), sub: [], side: [7, 30].map(k => `<button class="chip" data-act="rg" data-v="${k}" aria-pressed="${n === k}">${k} giorni</button>`).join(''), cls: 'std', cards: [
      card('c6', 'Peso', 'media 7 giorni', `<div class="big">${N(pa, 1)}<small>kg</small></div><div class="cap">${OSPITE && !o.ritmo_kg_sett ? `Obiettivo: restare intorno a ${nf(o.base_kg, 1)}.` : `Per la ${o.ritmo_kg_sett < 0 ? 'definizione' : 'massa'} oggi ne aspetto ${nf(o.base_kg + Math.max(0, dDiff(t, o.base_data)) / 7 * o.ritmo_kg_sett, 1)}.`}</div><div class="fill">${line([{ v: pv, c: '--vi', fill: .3, fine: 1 }], { tips: pw.map((d, i) => `<b>${dG(d)}</b>${nf(pv[i], 1)} kg`) })}${ax(dS(pw[0]), 'oggi')}</div>`),
      card('c6', 'Calorie', fd.length + ' giorni', `<div class="big">${N(md('k'))}<small>kcal al giorno</small></div><div class="cap">Proteine ${nf(md('p'))} g, meta ${nf(o.p)} g</div><div class="fill ${n > 7 ? 'fitte' : ''}">${bars(D.map((d, i) => { const y = A.food(d), l = lib(d); return { v: y && !l ? y.k : 0, lite: d === t, l: l && n === 7 ? 'lib.' : lb(d, i), tip: `<b>${dG(d)}</b>${l ? 'Giornata libera' : y ? nf(y.k) + ' kcal' : 'Nessun pasto'}` }; }), '--or', o.kcal)}</div>`),
      OSPITE && !sum(kw) ? '' : card('c6', 'Corsa', '6 settimane', `<div class="big">${N(last(kw), 1)}<small>km questa settimana</small></div><div class="fill">${bars(w6.map((a, i) => ({ v: kw[i], l: dS(a), lite: i === 5, tip: `<b>Settimana del ${dS(a)}</b>${nf(kw[i], 1)} km` })), '--mint')}</div>`),
      card('c6', 'Palestra', gd.length + ' sedute', exs.length ? '<p class="cap">Ultima volta contro la volta prima</p>' + exs.map(x => `<div class="li"><div><b>${esc(x.n)}</b><small>${x.a.rip}×${kgf(x.a.kg)} → ${x.b.rip}×${kgf(x.b.kg)} kg</small></div><div class="r"><b>${Math.abs(x.g) < .005 ? 'pari' : sgn(x.g * 100, 0) + '%'}</b></div></div>`).join('') : '<p class="cap">Servono almeno due sedute per confrontare i carichi.</p>'),
      card('c6', 'Sonno', 'media ' + hm(sl), `<div class="fill ${n > 7 ? 'fitte' : ''}" style="margin:0">${bars(D.map((d, i) => ({ v: m[d] && m[d].sleep, l: lb(d, i), tip: `<b>${dG(d)}</b>${m[d] && m[d].sleep ? hm(m[d].sleep) : 'Nessun dato'}` })), '--cy', null, 9)}</div>`),
      OSPITE ? jjAnd(Math.max(n, 30)) : card('c6', 'Mezza maratona', gap > 0 ? `mancano ${gap} min` : 'Ci sei', `<div class="big">${hms(o.mezza_stima_s).slice(0, 4)}<small>stima di oggi</small></div><div class="cap">Obiettivo sotto le 2 ore: ${pace(o.mezza_obiettivo_s / 21.0975)}/km contro ${pace(o.mezza_stima_s / 21.0975)}/km di oggi.</div>`)] };
  }
};
function exCard(e, i, d) {
  const x = gymOf(d).find(q => q.esercizio === e.nome), s = suggestV1(e._v1, d), l = lastBefore(e._v1, d), v = d + '|' + i;
  const b = x ? `<button class="btn2" data-act="ex" data-v="${v}">Modifica</button><button class="btn2" data-act="exno" data-v="${v}">${ui.arm === v ? 'Conferma' : 'Annulla'}</button>` : `<button class="btn2 si" data-act="exok" data-v="${v}">Fatto così</button><button class="btn2" data-act="ex" data-v="${v}">Cambia serie</button>`;
  return card('c6 exc' + (x && !x.saltato ? ' ok' : ''), '', '', `<div class="exh"><i class="num">${x ? (x.saltato ? '–' : '✓') : i + 1}</i><div><b>${esc(e.nome)}</b><small>${x ? (x.saltato ? 'Saltato' : 'Fatto' + (x.rpe ? ', RPE ' + x.rpe : '')) : l ? 'Scorsa: ' + esc(serieTxt(l.serie)) : 'Prima volta'}</small></div></div>
    <div class="ext">${x ? (x.saltato ? '' : esc(serieTxt(x.serie))) : `${s.n} × ${s.rip}<span>${kgTxt(s.kg)}${s.up ? ' ↑' : ''}</span>`}</div>${x && x.nota ? `<p class="cap">${esc(x.nota)}</p>` : !x && e.riscaldamento ? `<p class="cap">Prima, riscaldamento ${esc(e.riscaldamento)}</p>` : ''}${OSPITE && !x && e.nota ? `<p class="cap">${esc(e.nota.replace(/^· /, ''))}</p>` : ''}<div class="rowb">${b}</div>`);
}

/* ---------- inserimento ---------- */
function edApri(v) {
  const [d, i] = v.split('|'), e = S.schede[d].esercizi[i], s = suggestV1(e._v1, d), x = gymOf(d).find(q => q.esercizio === e.nome), l = lastBefore(e._v1, d);
  const plan = Array.from({ length: s.n }, () => ({ kg: s.kg, rip: s.rip }));
  // pannello chiuso per sbaglio: se c'erano modifiche non salvate su questo esercizio si riprende da lì
  const b = ui.ed; if (b && b.d === d && b.i === +i && b.gia === !!x && !b.chiuso && edFoto(b) !== b.ini) { b.arm = false; return edDraw(true); }
  ui.ed = { d, i: +i, e, gia: !!x, why: s.why, l, serie: x && !x.saltato ? x.serie.map(q => ({ ...q, ok: true })) : plan.map(q => ({ ...q, ok: false })), rpe: x && x.rpe || null, nota: x && x.nota || '' }; ui.ed.ini = edFoto(ui.ed); edDraw(true);
}
const edFoto = E => JSON.stringify([E.serie, E.rpe, E.nota]);
function edDraw(apri) {
  const E = ui.ed, inp = v => v == null ? '' : String(v).replace('.', ',');
  const h = `<p class="eye">${GG[dow(E.d)]} ${dd(E.d)} ${mm(E.d)}</p><h2>${esc(E.e.nome)}</h2><p class="cap">${esc(E.why)}${E.e.nota ? ' ' + esc(E.e.nota.replace(/^· /, '')) + '.' : ''}</p>
    <div class="est"><span>Serie</span><span>Scorsa</span><span>Kg</span><span>Rip</span><span>Fatta</span>${E.serie.map((x, j) => { const q = E.l && E.l.serie[j]; return `<b>${j + 1}</b><em>${q ? q.rip + '×' + kgf(q.kg || 0) : '–'}</em><input inputmode="decimal" data-in="kg" data-j="${j}" value="${inp(x.kg)}" aria-label="Serie ${j + 1}, chili"><input inputmode="numeric" data-in="rip" data-j="${j}" value="${inp(x.rip)}" aria-label="Serie ${j + 1}, ripetizioni"><button class="chk" data-act="edk" data-v="${j}" aria-pressed="${x.ok}" aria-label="Serie ${j + 1} fatta">✓</button>`; }).join('')}</div>
    <div class="rowb"><button class="btn2" data-act="ed+">+ Serie</button><button class="btn2" data-act="ed-" ${E.serie.length < 2 ? 'disabled' : ''}>− Serie</button></div>
    <p class="cap" style="margin:14px 0 6px">Fatica dell'ultima serie (RPE)</p><div class="rpe">${[6, 7, 8, 9, 10].map(k => `<button class="btn2" data-act="edr" data-v="${k}" aria-pressed="${E.rpe === k}">${k}</button>`).join('')}</div>
    <label class="cap" for="ednota" style="display:block;margin:14px 0 6px">Nota</label><textarea id="ednota" data-in="nota" rows="2" placeholder="Es. spalla ok, ultima serie lenta">${esc(E.nota)}</textarea>
    <p class="err" id="ederr" role="alert"></p><div class="rowb">${E.gia ? `<button class="btn2" data-act="edno">${E.arm ? 'Conferma' : 'Togli'}</button>` : ''}<button class="btn2" data-act="edskip">Saltato</button><button class="btn" data-act="edok">Salva</button></div>`;
  if (apri) openSheet(h); else { const s = $('#sheet'), y = s.scrollTop; s.innerHTML = '<div class="grab"></div>' + h; s.scrollTop = y; }
}
function rifai(anim) { S = build(); calc(); render(!!anim); }
/* stessa voce del Diario precedente; se l'esercizio è già segnato si riscrive quella, senza doppioni */
const giaFatto = (d, e) => gymOf(d).find(x => x.esercizio === e.nome);
const exId = (d, e) => 'palestra/' + ((giaFatto(d, e) || {}).id || d + '-' + (e._v1.key || kslug(e.nome)));
const voce = (d, e, serie, x) => ({ data: d, esercizio: e.nome, gruppo: e.gruppo, serie, ...x, fonte_scheda: true, fonte: 'app', creato: (giaFatto(d, e) || {}).creato || new Date().toISOString() });
async function salva(l, msg) { const ok = await registra(l); toast(ok ? msg : navigator.onLine ? 'Segnato sul telefono, riprovo a inviarlo da solo' : 'Segnato sul telefono, lo invio quando torna la rete'); }
function azione(a, v) {
  if (a === 'sd') { ui.sd = v && v !== S.oggi ? v : null; render(false); }
  else if (a === 'wk') { const d = dAdd(sday(), +v); if (S.piano[d]) { ui.sd = d === S.oggi ? null : d; render(false); } }
  else if (a === 'rg') { ui.rg = +v; render(true); }
  else if (a === 'ex') edApri(v);
  else if (a === 'exok') { const [d, i] = v.split('|'), e = S.schede[d].esercizi[i], s = suggestV1(e._v1, d); if (s.kg == null) return edApri(v); salva([[exId(d, e), voce(d, e, Array.from({ length: s.n }, () => ({ rip: s.rip, kg: s.kg })))]], e.nome + ' segnato'); }
  else if (a === 'exno') { // elimina la voce vera: servono due tocchi
    if (ui.arm !== v) { ui.arm = v; render(false); setTimeout(() => { if (ui.arm === v) { ui.arm = false; if (ui.ready) render(false); } }, 4000); return; }
    ui.arm = false; const [d, i] = v.split('|'), e = S.schede[d].esercizi[i]; if (giaFatto(d, e)) salva([[exId(d, e), null]], e.nome + ' annullato'); }
  else if (a === 'tutta') { const d = sday(), E = S.schede[d].esercizi.filter(e => !gymOf(d).some(x => x.esercizio === e.nome)), ok = E.filter(e => suggestV1(e._v1, d).kg != null);
    salva(ok.map(e => { const s = suggestV1(e._v1, d); return [exId(d, e), voce(d, e, Array.from({ length: s.n }, () => ({ rip: s.rip, kg: s.kg })))]; }), ok.length < E.length ? 'Segnati, manca chi non ha ancora un carico' : 'Seduta completata'); }
  else if (a === 'edk') { const x = ui.ed.serie[v]; x.ok = !x.ok; document.querySelector(`#sheet .chk[data-v="${v}"]`).setAttribute('aria-pressed', x.ok); }
  else if (a === 'edr') { ui.ed.rpe = ui.ed.rpe === +v ? null : +v; document.querySelectorAll('.rpe button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === ui.ed.rpe)); }
  else if (a === 'ed+') { ui.ed.serie.push({ ...last(ui.ed.serie), ok: false }); edDraw(); } else if (a === 'ed-') { if (ui.ed.serie.length > 1) ui.ed.serie.pop(); edDraw(); }
  else if (a === 'edok' || a === 'edskip') { const E = ui.ed, sk = a === 'edskip';
    if (!sk && E.serie.some(x => !(x.rip > 0 && x.rip < 200) || x.kg == null || x.kg < 0 || x.kg > 600)) { $('#ederr').textContent = 'Controlla i numeri: ogni serie vuole chili e ripetizioni (0 kg se a corpo libero).'; return; }
    E.chiuso = true; const y = {}; if (E.rpe && !sk) y.rpe = E.rpe; if (E.nota.trim()) y.nota = E.nota.trim(); if (sk) y.saltato = true;
    closeSheet(); salva([[exId(E.d, E.e), voce(E.d, E.e, sk ? [] : E.serie.map(x => ({ rip: x.rip, kg: x.kg })), y)]], E.e.nome + (sk ? ' saltato' : ' salvato')); if (ui.modo === 'atleta') seduta(E.d); }
  else if (a === 'edno') { const E = ui.ed; if (!E.arm) { E.arm = true; edDraw(); setTimeout(() => { if (ui.ed === E && E.arm) { E.arm = false; if (document.body.classList.contains('open') && $('#ednota')) edDraw(); } }, 4000); return; }
    closeSheet(); E.arm = false; E.chiuso = true; salva([[exId(E.d, E.e), null]], E.e.nome + ' tolto'); if (ui.modo === 'atleta') seduta(E.d); }
  else if (a === 'libera') { closeSheet(); const on = !S.piano[v].libera; salva([['piano/' + v, { libera: on }]], on ? 'Giornata libera, fuori dalle medie' : 'Giornata libera annullata'); }
  else return false;
  return true;
}
document.addEventListener('input', e => { const k = e.target.dataset && e.target.dataset.in, E = ui.ed; if (!k || !E) return; if (k === 'nota') E.nota = e.target.value; else { const v = numv(e.target.value); E.serie[e.target.dataset.j][k] = k === 'rip' && v != null ? Math.round(v) : v; } });
let toT = 0; function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toT); toT = setTimeout(() => e.classList.remove('on'), 2600); }

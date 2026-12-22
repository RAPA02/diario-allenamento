/* Diario Vetro: interfaccia. I dati arrivano da dati.js; la modalità Standard sta in standard.js, il salvataggio in registro.js. */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = (v, d = 0) => v == null || !isFinite(v) ? '–' : Number(v).toLocaleString('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' });
const kgf = v => nf(v, v % 1 ? 1 : 0), sgn = (v, d = 1) => v == null || !isFinite(v) ? '–' : (v > 0 ? '+' : v < 0 ? '−' : '') + nf(Math.abs(v), d);
const hm = h => { if (h == null || !isFinite(h)) return '–'; const m = Math.round(h * 60); return Math.floor(m / 60) + 'h' + p2(m % 60); };
const hms = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + p2(m) : m) + ':' + p2(s % 60); };
const pace = s => s == null || !isFinite(s) ? '–' : Math.floor(Math.round(s) / 60) + ':' + p2(Math.round(s) % 60);
const GG = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'], MM = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const dd = d => +d.slice(8), mm = d => MM[+d.slice(5, 7) - 1], dS = d => dd(d) + ' ' + mm(d).slice(0, 3), dG = d => GG[dow(d)].slice(0, 3) + ' ' + dS(d), up1 = s => s.charAt(0).toUpperCase() + s.slice(1);
const range = (a, n) => Array.from({ length: n }, (_, i) => dAdd(a, i)), sum = a => a.reduce((x, y) => x + y, 0);
const avg = a => { a = a.filter(v => v != null && isFinite(v)); return a.length ? sum(a) / a.length : null; };
const last = a => a[a.length - 1];
const I = {
  oggi: '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M10 20v-6h4v6"/>', forza: '<path d="M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12"/>',
  salute: '<path d="M12 20S4 15 4 9a4.3 4.3 0 0 1 8-2.200A4.300 4.300 0 0 1 20 9c0 6-8 11-8 11z"/><path d="M5.500 11.500H9l1.500-2.500 2.500 4.500 1.500-2h4"/>', attivita: '<path d="M4 6h1M4 12h1M4 18h1M9 6h11M9 12h11M9 18h11"/>',
  corsa: '<circle cx="14.500" cy="4.500" r="1.800"/><path d="m7 10 4-2.500 3 1.500 1.500 3H19M12.500 9l-2 5 3.500 2.500V21M10.500 14 8.500 17.500H5"/>', cibo: '<path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21v-7h-3V8c0-3 1.500-5 3-5z"/>',
  piano: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4M8 14h2M14 14h2"/>', mezza: '<path d="M6 21V4M6 5h11l-2.500 3.500L17 12H6"/>', anno: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 5H5c0 3 1 4.500 3 5M16 5h3c0 3-1 4.500-3 5M12 13v4M8.500 20h7M10 17h4"/>',
  fonti: '<rect x="7" y="7" width="10" height="10" rx="3"/><path d="m9 7 .6-3.500h4.800L15 7M9 17l.6 3.500h4.800L15 17M12 10v2.200l1.500 1"/>', altro: '<circle cx="6" cy="12" r="1.300"/><circle cx="12" cy="12" r="1.300"/><circle cx="18" cy="12" r="1.300"/>',
  andamenti: '<path d="M5 20v-6M12 20V9M19 20V4"/>',
  imposta: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  colori: '<path d="M12 4a8 8 0 1 0 0 16c1.500 0 2-.9 1.600-2-.5-1.400.3-2.500 1.900-2.500H17a3 3 0 0 0 3-3C20 7.500 16.500 4 12 4z"/><circle cx="8.300" cy="11" r=".8"/><circle cx="12" cy="8.300" r=".8"/><circle cx="15.700" cy="10.500" r=".8"/>',
  lotta: '<path d="M3 8.500h18v5H3z"/><path d="M9.500 8.500h5v5h-5zM10.500 13.500 7 20.500M13.500 13.500l3.500 7"/>',
  bici: '<circle cx="6" cy="16" r="3.500"/><circle cx="18" cy="16" r="3.500"/><path d="m6 16 4-7h5l3 7M10 9l3 7H6M14 6h2"/>'
};
const ico = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
const NAV = [['oggi', 'Oggi', 1], ['forza', 'Forza', 1], ['salute', 'Salute', 1], ['attivita', 'Attività'], ['corsa', 'Corsa', 1], ['cibo', 'Cibo', 1], ['piano', 'Piano'], ['mezza', 'Mezza'], ['anno', 'Anno'], ['fonti', 'Fonti']];
const NAVS = [['home', 'Oggi', 1, 'oggi'], ['scheda', 'Scheda', 1, 'forza'], ['andamenti', 'Andamenti', 1, 'andamenti']];
const nav = () => ui.modo === 'atleta' ? (OSPITE ? navG() : NAV) : NAVS, modoDi = t => NAVS.some(n => n[0] === t) ? 'standard' : 'atleta';
const PONTE = { home: 'oggi', scheda: 'forza', andamenti: 'salute', oggi: 'home', forza: 'scheda', piano: 'scheda', attivita: 'scheda', fonti: 'home' };
const SP = { corsa: ['Corsa', '--mint'], palestra: ['Palestra', '--vi'], bici: ['Bici', '--or'], cammino: ['Camminata', '--cy'], altro: ['Altro', '--pk'], lotta: ['Jiu-jitsu', '--ye'] };
const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem('vetro-' + k); localStorage.setItem('vetro-' + k, v); } catch (e) { return null; } };
// 22/12: Aurora è il nuovo sfondo iniziale, anche per chi ne aveva già scelto uno prima
if (ls('sfondo-v') !== '2') { ls('sfondo', 'aurora'); ls('sfondo-v', '2'); }
const ui = { modo: ls('modo') || (matchMedia('(min-width:1080px)').matches ? 'atleta' : 'standard'), tab: 'oggi', sd: null, rg: 7, ed: null, arm: false, stile: ls('stile') || 'colore', sfondo: ls('sfondo') || 'aurora', tinta: ls('tinta') || 'petrolio', gg: 28, mu: null, run: null, day: null, mese: null, anno: null, err: null, ready: false };
let S = null, A = null, CH = [];

/* ============================================================ calcoli */
const thumb = n => { for (const k in L.SCH) for (const e of L.SCH[k].esercizi || []) for (const x of [e, ...(e.alterna || [])]) if (x.nome === n) return /manubrio|per lato/i.test(x.nota || ''); return false; };
function calc() {
  const t = S.oggi, m = S.G.m, W = S.G.w, first = W.length ? W[0].s.slice(0, 10) : t, a = {};
  a.acts = X.priv.attivita.filter(x => x.d < first).map(x => ({ d: x.d, t: x.t, min: x.min, km: x.km, fc: x.fc, el: x.el, src: 'Strava' }))
    .concat(W.map(w => ({ id: w.id, n: w.n, d: w.s.slice(0, 10), ora: w.s.slice(11), t: gType(w.n), min: Math.round(w.du / 60), s: w.du, km: gType(w.n) === 'palestra' ? null : w.km, fc: numv(w.fc), kcal: numv(w.kcal), x: X.act[w.id], src: OSPITE ? 'Orologio' : 'Garmin' })));
  if (jjOn()) a.acts = a.acts.concat(jjL().map(x => ({ id: x.id, jj: 1, d: x.data, ora: '', t: 'lotta', n: 'Jiu-jitsu', min: Math.round(x.durata_s / 60), s: x.durata_s, km: null, fc: null, kcal: x.kcal, src: 'A mano' }))).sort((p, q) => p.d < q.d ? -1 : p.d > q.d ? 1 : 0);
  a.min = {}; a.acts.forEach(x => { if (x.t !== 'cammino') a.min[x.d] = (a.min[x.d] || 0) + x.min; });
  a.runs = a.acts.filter(x => x.t === 'corsa' && x.km > 1).map(x => ({ ...x, s: x.s || x.min * 60 })).map(x => ({ ...x, p: x.s / x.km }));
  a.gym = S.S.palestra.filter(x => !x.saltato && x.serie.length && x.data <= t).sort((p, q) => p.data < q.data ? -1 : 1);
  a.gymD = [...new Set(a.gym.map(x => x.data))];
  a.vol = x => sum(x.serie.map(s => (s.rip || 0) * (s.kg || 0))) * (thumb(x.esercizio) ? 2 : 1);
  a.food = d => { const g = m[d]; return g && g.fkcal > 0 ? { k: g.fkcal, p: g.fp || 0, c: g.fc || 0, g: g.fg || 0 } : null; };
  a.run = d => (S.piano[d] && S.piano[d].tipo === 'run') || a.runs.some(r => r.d === d);
  a.tgt = d => { const o = S.obiettivi, r = a.run(d), j = jjBonus(d); return { k: o.kcal + (r ? o.kcal_corsa : 0) + j, p: o.p, c: o.c + (r ? o.c_corsa : 0) + Math.round(j / 4), g: o.g }; };
  a.pesoM = (d, n = 7) => avg(S.S.peso.filter(p => p.data <= d && p.data > dAdd(d, -n)).map(p => p.kg));
  /* prontezza di un giorno: scarto dalla media dei 28 giorni precedenti, in deviazioni standard; 50 = giornata tipica */
  a.pront = d => {
    const hist = k => range(dAdd(d, -28), 28).map(x => m[x] && m[x][k]).filter(v => v != null);
    const z = (v, h, mn) => { if (v == null || h.length < 5) return null; const q = avg(h), sd = Math.max(mn, Math.sqrt(avg(h.map(x => (x - q) ** 2)))); return Math.max(-2.5, Math.min(2.5, (v - q) / sd)); };
    const T = m[d] || {}, Y = m[dAdd(d, -1)] || {};
    const pr = [['Sonno', T.sleep, 'sleep', .5, .30, 1, v => hm(v), d => hm(Math.abs(d))], ['Body Battery', T.bb, 'bb', 8, .35, 1, v => nf(v), d => nf(Math.abs(d))], ['FC a riposo', T.rhr, 'rhr', 1.5, .25, -1, v => nf(v) + ' bpm', d => nf(Math.abs(d))], [d === t ? 'Stress di ieri' : 'Stress del giorno prima', Y.stress, 'stress', 5, .10, -1, v => nf(v), d => nf(Math.abs(d))]]
      .map(([n, v, k, mn, w, sg, f, fd]) => { const h = hist(k), q = z(v, h, mn); return { n, v, w, z: q == null ? null : q * sg, dl: v != null && h.length ? v - avg(h) : null, f, fd, n28: h.length }; });
    const ok = pr.filter(x => x.z != null), tw = sum(ok.map(x => x.w)); return { pr, sc: tw >= .5 ? Math.round(Math.max(5, Math.min(95, 50 + 20 * sum(ok.map(x => x.z * x.w)) / tw))) : null };
  };
  A = a;
}
const lunedi = d => mon(d), settOre = d => sum(range(lunedi(d), 7).map(x => A.min[x] || 0)) / 60;
const e1 = s => s.kg > 0 ? s.kg * (1 + s.rip / 30) : 0;
function lift(n) {
  const h = A.gym.filter(x => x.esercizio === n).map(x => { const b = x.serie.slice().sort((p, q) => e1(q) - e1(p))[0]; return { d: x.data, s: b, e: e1(b), x }; });
  return h.length ? { n, h, now: last(h), best: h.slice().sort((p, q) => q.e - p.e)[0], u: thumb(n) ? (/row/i.test(n) ? 'kg/lato' : 'kg/man') : 'kg' } : null;
}
function musc(gg) {
  const from = dAdd(S.oggi, -gg), v = {}, ex = {};
  A.gym.filter(x => x.data > from).forEach(x => { const mm = muscOf(x.esercizio); for (const k in mm) { v[k] = (v[k] || 0) + mm[k] * x.serie.length; (ex[k] = ex[k] || {})[x.esercizio] = ((ex[k] || {})[x.esercizio] || 0) + mm[k] * x.serie.length; } });
  return { v, ex, max: Math.max(1, ...Object.values(v)), l: Object.entries(v).sort((p, q) => q[1] - p[1]) };
}

/* ============================================================ mattoni */
const T2 = (a, b) => `${a} <span>${b}</span>`;
const N = (v, d = 0, k = 'n') => v == null || !isFinite(v) ? '–' : `<span data-n="${v}" data-d="${d}" data-k="${k}">${fmtN(v, d, k)}</span>`;
const fmtN = (v, d, k) => k === 'hm' ? hm(v) : k === 'hms' ? hms(v) : k === 'pace' ? pace(v) : nf(v, d);
const card = (cls, h, pill, body, o = {}) => `<${o.act ? 'button' : 'section'} class="card ${cls} ${o.act ? 'tap' : ''}" ${o.act ? `data-act="${o.act}" data-v="${esc(o.v ?? '')}"` : ''}>${h ? `<div class="ch"><h2>${h}</h2>${pill ? (pill[0] === '<' ? pill : `<span class="pill">${pill}</span>`) : ''}</div>` : ''}${body}</${o.act ? 'button' : 'section'}>`;
const tipA = h => `data-tip="${esc(h)}"`;
const ring = (p, c, inner, w = 7, cls = '') => `<div class="ring ${cls}"><svg viewBox="0 0 100 100" aria-hidden="true">${[].concat(p).map((q, i) => { const r = 50 - w / 2 - i * (w + 2.5); return `<circle cx="50" cy="50" r="${r}" stroke-width="${w}"/><circle class="v" cx="50" cy="50" r="${r}" stroke-width="${w}" pathLength="100" style="--p:${Math.max(0, Math.min(100, q)).toFixed(1)};--c:var(${[].concat(c)[i]})"/>`; }).join('')}</svg><div>${inner}</div></div>`;
function bars(d, c, goal, max) {
  max = max || Math.max(goal || 0, ...d.map(x => x.v || 0)) || 1;
  return `<div class="bars" style="--c:var(${c})">${d.map((x, i) => `<div class="${x.v ? '' : 'z'} ${x.lite ? 'lite' : ''}" ${tipA(x.tip || '')}><u>${goal ? `<span class="goal" style="bottom:${goal / max * 100}%"></span>` : ''}<s style="--h:${x.v ? Math.max(4, x.v / max * 100) : 0}%;--i:${i}"></s></u><p>${x.l}</p></div>`).join('')}</div>`;
}
const mbar = (n, v, max, txt, c, i = 0, tip = '') => `<div class="mb ${n.length < 4 ? 'w' : ''}" ${tip ? tipA(tip) : ''}><span>${n}</span><u><s style="--w:${Math.min(100, v / max * 100)}%;--c:var(${c});--i:${i}"></s></u><span>${txt}</span></div>`;
function smooth(p) { if (p.length < 2) return ''; let d = `M${p[0][0]} ${p[0][1]}`; for (let i = 1; i < p.length; i++) { const [x0, y0] = p[i - 1], [x1, y1] = p[i], m = (x0 + x1) / 2; d += `C${m} ${y0} ${m} ${y1} ${x1} ${y1}`; } return d; }
/* linee: series [{v,c,fill,lo,hi,pts}], tips una per punto; si scorre col dito o col mouse */
function line(series, o = {}) {
  const n = series[0].v.length, x = i => n < 2 ? 50 : i / (n - 1) * 100; let svg = '', pts = '';
  const rs = series.map(s => { const f = s.v.filter(v => v != null), lo = s.lo ?? Math.min(...f), hi = s.hi ?? Math.max(...f), y = v => 94 - (v - lo) / ((hi - lo) || 1) * 86; return { s, y, k: s.v.map((v, i) => v == null ? null : [x(i), y(v)]).filter(Boolean) }; });
  rs.forEach(({ s, k }, j) => { if (!k.length) return; const d = s.dritta ? 'M' + k.map(p => p.join(' ')).join('L') : smooth(k);
    if (s.fill) svg += `<path d="${d}L${last(k)[0]} 100L${k[0][0]} 100Z" style="stroke:none;fill:var(${s.c});opacity:${s.fill}"/>`;
    if (!s.solo) svg += `<path d="${d}" style="stroke:var(${s.c})"/>`;
    if (s.pts) pts += k.map(p => `<i class="pt" style="left:${p[0]}%;top:${p[1]}%;--c:var(${s.c})"></i>`).join(''); else if (s.fine) pts += `<i class="pt" style="left:${last(k)[0]}%;top:${last(k)[1]}%;--c:#fff"></i>`; });
  const ref = (o.ref || []).map(r => `<div class="ref" style="top:${rs[r.s || 0].y(r.v)}%"><span>${r.l || ''}</span></div>`).join('');
  const id = CH.push({ n, tips: o.tips, ys: rs.map(r => r.s.v.map(v => v == null || r.s.solo ? null : r.y(v))) }) - 1;
  return `<div class="lc" ${o.tips ? `data-ch="${id}"` : ''} style="${o.h ? `--h:${o.h}` : ''}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${svg}</svg>${ref}${pts}${o.tips ? `<b class="cur"></b>${series.map(() => '<i class="pt k"></i>').join('')}` : ''}</div>`;
}
const ax = (...a) => `<div class="ax">${a.map(x => `<span>${x}</span>`).join('')}</div>`;
const tag = (d, no) => { const p = S.piano[d]; if (!p || p.tipo === 'rest') return ''; const r = p.tipo === 'run'; return `<span class="tag ${no ? 'no' : ''}" style="--c:var(${r ? '--mint' : '--vi'})">${r ? (p.test ? 'TEST' : 'RUN') : 'GYM'}</span>`; };
const fatto = d => { const p = S.piano[d]; if (!p) return false; return p.tipo === 'run' ? A.runs.some(r => r.d === d) : p.tipo === 'gym' ? A.gymD.includes(d) || A.acts.some(x => x.d === d && x.t === 'palestra') : false; };
const pTit = d => { const p = S.piano[d]; return !p ? '' : p.tipo === 'run' ? `${p.titolo} ${p.km ? nf(p.km, 1) + ' km' : p.min + "'"}` : p.libera && p.tipo === 'rest' ? 'Giornata libera' : p.titolo; };
const serieTxt = s => { const u = [...new Set(s.map(x => x.rip + '×' + kgf(x.kg)))]; return u.length === 1 ? `${s.length}×${s[0].rip}${s[0].kg ? ' · ' + kgf(s[0].kg) + ' kg' : ''}` : s.map(x => `${x.rip}×${kgf(x.kg)}`).join(' · '); };

/* ---- i due anelli di Oggi in Atleta e il loro dettaglio */
const prTxt = sc => sc == null ? 'Parziale' : sc >= 60 ? 'Alta' : sc >= 42 ? 'Normale' : 'Bassa';
const prVuota = (d, p) => d > S.oggi ? 'Si calcola la mattina stessa' : p.pr.every(x => x.v == null) ? 'Mancano i dati Garmin' : '';
/* l'arco pieno è la quota di calorie mangiate, diviso tra i macro in base alle calorie che portano */
function anCal(d) {
  const f = A.food(d), g = A.tgt(d), tot = f ? Math.min(100, f.k / g.k * 100) : 0, k = f ? [f.p * 4, f.c * 4, f.g * 9] : [0, 0, 0], q = sum(k) || 1; let da = 0;
  const archi = k.map((v, i) => { const p = v / q * tot, a = `<circle class="v" cx="50" cy="50" r="46.5" stroke-width="7" pathLength="100" style="--p:${p.toFixed(2)};--c:var(${['--or', '--ye', '--pk'][i]});stroke-dashoffset:${(-da).toFixed(2)}"/>`; da += p; return a; }).join('');
  return card('half an', 'Calorie', '', `<div class="ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46.5" stroke-width="7"/>${archi}</svg><div><b>${N(f ? f.k : 0)}</b><em>di ${nf(g.k)}</em></div></div><div class="anl">${[['P', 'p', '--or'], ['C', 'c', '--ye'], ['G', 'g', '--pk']].map(r => `<span style="--c:var(${r[2]})">${r[0]} ${nf(f ? f[r[1]] : 0)}</span>`).join('')}</div>`, { act: 'dett', v: 'cal' });
}
function anPro(d) {
  const p = A.pront(d), no = prVuota(d, p);
  return card('half an', 'Prontezza', '', ring(no ? 0 : p.sc || 0, '--li', `<b>${no ? '–' : N(p.sc)}</b><em>su 100</em>`) + `<div class="anl"><span>${no || prTxt(p.sc)}</span></div>`, { act: 'dett', v: 'pro' });
}
function dettaglio(k) {
  const d = sday(), giorno = `<p class="eye">${GG[dow(d)]} ${dd(d)} ${mm(d)}</p>`, vai = (t, n) => `<button class="btn" style="margin-top:16px" data-act="tab" data-v="${t}">${n}</button>`;
  if (k === 'cal') { const f = A.food(d), g = A.tgt(d), r = f ? g.k - f.k : g.k, x = calPill(d);
    return openSheet(`${giorno}<h2>Calorie</h2>${x ? `<p class="cap">${up1(x)}</p>` : ''}<div style="margin-top:10px">${calCorpo(d)}</div>${(S.piano[d] || {}).libera ? '' : `<p class="cap" style="margin-top:12px">${r > 0 ? `${d < S.oggi ? 'Sotto la meta di' : 'Mancano'} ${nf(r)} kcal${f && g.p > f.p ? ` e ${nf(g.p - f.p)} g di proteine` : ''}.` : `Meta raggiunta${r < 0 ? `, ${nf(-r)} kcal in più` : ''}.`}</p>`}${vai('cibo', 'Vai a Cibo')}`); }
  const p = A.pront(d), no = prVuota(d, p);
  openSheet(`${giorno}<h2>Prontezza</h2>${no ? `<p style="margin-top:10px">${no}${d > S.oggi ? ', con la notte e il recupero del giorno' : ' per questo giorno'}.</p>` : `<div class="big" style="margin-top:10px">${N(p.sc)}<small>su 100, ${prTxt(p.sc).toLowerCase()}</small></div><p class="cap" style="margin:4px 0 12px">50 è una tua giornata tipica. Le frecce confrontano con la media dei 28 giorni prima.</p><div class="rows">${p.pr.map(x => `<div class="row"><span>${x.n}<small class="pw">pesa ${Math.round(x.w * 100)}%</small></span><span>${x.v == null ? '–' : x.f(x.v)}<small>${x.dl == null ? '' : (x.dl >= 0 ? '↑ ' : '↓ ') + x.fd(x.dl)}</small></span></div>`).join('')}</div><p class="cap" style="margin-top:12px">Indice stimato da me, non un valore Garmin.</p>`}${vai('salute', 'Vai a Salute')}`);
}

/* ============================================================ sezioni */
const V = {
  /* in cima è uguale a Oggi di Standard; sotto i dati in più, letti anch'essi sul giorno scelto */
  oggi() {
    const t = S.oggi, d = sday(), fut = d > t, r = fut ? t : d, o = S.obiettivi, v = testaGiorno(d, 'c3'), ws = lunedi(d), wd = range(ws, 7), al = d === t ? '' : ` al ${dS(r)}`;
    const c14 = range(dAdd(r, -13), 14), mv = (x, n) => sum(range(dAdd(x, 1 - n), n).map(q => A.min[q] || 0)) / n, a7 = c14.map(x => mv(x, 7)), a28 = c14.map(x => mv(x, 28)), rap = last(a28) ? last(a7) / last(a28) : 1;
    const g21 = range(dAdd(r, -20), 21), pg = g21.map(x => A.pesoM(x)), pv = pg.filter(x => x != null), pa = last(pg), pa0 = A.pesoM(dAdd(r, -7)), att = o.base_kg + (OSPITE ? Math.max(0, dDiff(r, o.base_data)) : dDiff(r, o.base_data)) / 7 * o.ritmo_kg_sett;
    const km = sum(A.runs.filter(x => x.d >= ws && x.d <= wd[6]).map(x => x.km)), ses = wd.filter(x => A.gymD.includes(x) || OSPITE && A.acts.some(q => q.d === x && q.t === 'palestra')).length, gap = Math.round((o.mezza_stima_s - o.mezza_obiettivo_s) / 60);
    v.eye += ` · Settimana ${progWeek(d)}`; v.cls = 'std oga';
    v.cards.push(anCal(d), OSPITE ? anSett(d) : anPro(d),
      card('c3', 'Peso', pa0 && pa ? sgn(pa - pa0, 2) + ' kg/sett' : '', `<div class="big">${N(pa, 1)}<small>kg</small></div><div class="cap">Media 7 giorni${al}. ${OSPITE ? attesoTxt(att) : `Attesi ${nf(att, 1)} kg per la massa.`}</div>${pv.length > 1 ? `<div class="fill">${line([{ v: pg, c: '--vi', fill: .3, fine: 1, lo: Math.min(...pv, att) - .3, hi: Math.max(...pv, att) + .3 }], { ref: [{ v: att }], tips: g21.map((x, i) => `<b>${dG(x)}</b>${pg[i] == null ? 'Nessun peso' : `media ${nf(pg[i], 2)} kg`}${(q => q ? '<br>bilancia ' + nf(q.kg, 1) + ' kg' : '')(S.S.peso.find(q => q.data === x))}`) })}</div>` : ''}`),
      card('c4', 'Volume settimana', `${ses} pesi · ${nf(km, 1)} km`, `<div class="big">${N(settOre(d), 1)}<small>ore</small></div><div class="cap">${dS(ws)} – ${dS(wd[6])} · prima ${nf(settOre(dAdd(d, -7)), 1)} ore</div><div class="fill">${bars(wd.map(x => ({ v: A.min[x] || 0, lite: x !== d, l: GG[dow(x)][0], tip: `<b>${dG(x)}</b>${A.min[x] ? A.min[x] + ' minuti' : x >= t ? 'In programma: ' + esc(pTit(x) || 'Riposo') : 'Riposo'}` })), '--mint')}</div>`),
      card('c4', 'Carico', '14 giorni', `<div class="fill" style="margin:0">${line([{ v: a28, c: '--cy', fill: .32, lo: 0, hi: Math.max(1, ...a7, ...a28) }, { v: a7, c: '--or', lo: 0, hi: Math.max(1, ...a7, ...a28) }], { tips: c14.map((x, i) => `<b>${dG(x)}</b>7 giorni: ${nf(a7[i])} min al giorno<br>28 giorni: ${nf(a28[i])} min al giorno`) })}</div><div class="tri" style="margin-top:12px;text-align:left"><div>28 giorni<b>${nf(last(a28))} min</b></div><div>7 giorni<b>${nf(last(a7))} min</b></div><div>Crescita<b>${rap > 1.3 ? 'alta' : rap < .8 ? 'in calo' : 'regolare'}</b></div></div>`),
      OSPITE ? mezzaOggi() : card('c4', 'Mezza', gap > 0 ? `−${gap} min` : 'Ci sei', `<div class="big">${hms(o.mezza_stima_s).slice(0, 4)}</div><div class="cap" style="color:#fff;font-weight:600">Stima di oggi</div><div class="cap">Obiettivo sotto 2:00. Forbice ${hms(o.mezza_min_s).slice(0, 4)}–${hms(o.mezza_max_s).slice(0, 4)}</div>`, { act: 'tab', v: 'mezza' }));
    if (OSPITE) { if (matchMedia('(min-width:1080px)').matches) v.cards.splice(5, 0, ...v.cards.splice(2, 1)); v.cards.splice(1, 0, avvisoColleg()); }
    return v;
  },
  forza() {
    const t = S.oggi, ld = last(A.gymD), gl = A.gym.filter(x => x.data === ld), M = musc(ui.gg), names = [...new Set(A.gym.map(x => x.esercizio))];
    const top = (OSPITE ? names.map(lift).filter(l => l && l.now.e > 0).sort((p, q) => q.h.length - p.h.length || q.now.e - p.now.e).slice(0, 4) : ['Squat multipower', 'Panca manubri', 'Stacco rumeno bilanciere', 'Lat machine presa neutra'].filter(n => names.includes(n)).map(lift)).filter(Boolean);
    const k = top.find(l => l.now.d === ld) || top[0], wks = [-3, -2, -1, 0].map(i => dAdd(lunedi(t), i * 7)), wv = wks.map(w => sum(A.gym.filter(x => x.data >= w && x.data < dAdd(w, 7)).map(A.vol)));
    const gain = names.map(lift).filter(l => l.h.length > 1 && l.h[0].e > 0).map(l => ({ l, g: l.now.e / l.h[0].e - 1 })).sort((p, q) => q.g - p.g)[0];
    const nx = range(dAdd(t, fatto(t) ? 1 : 0), 14).find(d => S.piano[d] && S.piano[d].tipo === 'gym'), NE = nx ? S.schede[nx].esercizi : [], tot = sum(A.gym.map(A.vol));
    const sel = ui.mu && M.v[ui.mu] ? `<b>${MUSC[ui.mu]}: ${nf(M.v[ui.mu], M.v[ui.mu] % 1 ? 1 : 0)} serie.</b> ${Object.entries(M.ex[ui.mu]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(e => esc(e[0])).join(', ')}` : ui.mu ? `<b>${MUSC[ui.mu]}</b>: nessuna serie nel periodo.` : 'Tocca un muscolo per vedere le serie.';
    return { eye: `Forza · settimana ${progWeek(t)}${isDeload(t) ? ' · scarico' : ''}`, h: k ? T2(esc(OSPITE ? k.n : k.n.split(' ')[0]), `${kgf(k.now.s.kg)} kg per ${k.now.s.rip}.`) : OSPITE ? T2('Forza.', 'Si parte dalla prima seduta.') : 'Forza',
      sub: [`${A.gymD.length} ${OSPITE && A.gymD.length === 1 ? 'seduta segnata' : OSPITE ? 'sedute segnate' : 'sedute dal 1 dicembre'}`, `${nf(tot / 1000, 1)} tonnellate spostate`, ld && 'Ultima ' + dG(ld)],
      cards: [
        card('c3 tall', 'Serie per muscolo', `<span class="seg">${[7, 28].map(g => `<button data-act="gg" data-v="${g}" aria-pressed="${ui.gg === g}">${g} gg</button>`).join('')}</span>`, `<div class="figs">${bodySvg('front', M.v, M.max)}${bodySvg('back', M.v, M.max)}</div><div class="musel" id="musel">${sel}</div><div class="scale">0<i style="--c:var(--trk)"></i>${[1, 2, 3, 4].map(i => `<i style="--c:var(--h${i})"></i>`).join('')}${nf(M.max, M.max % 1 ? 1 : 0)} serie</div>`),
        card('c6', 'Massimali stimati', 'Epley, serie migliore', top.map(l => `<div class="lift"><div><b>${esc(l.n)}</b><small>${dS(l.now.d)}: ${l.now.s.rip}×${kgf(l.now.s.kg)} kg</small></div>${line([{ v: l.h.map(x => x.e), c: ['--pk', '--or', '--cy', '--gr'][top.indexOf(l)], pts: 1, dritta: 1 }], { h: '34px', tips: l.h.map(x => `<b>${dG(x.d)}</b>${esc(serieTxt(x.x.serie))}<br>massimale ${nf(x.e)} ${l.u}`) })}<div class="n">${N(l.now.e)}<small>${l.u}</small></div></div>`).join('') || '<p class="cap">Segna i carichi nella Scheda: dopo la prima seduta trovi qui le tue alzate principali.</p>'),
        card('c3', 'Volume pesi', '4 settimane', `<div class="big">${N(last(wv))}<small>kg</small></div><div class="cap">Da ${dG(last(wks))}, ripetizioni × carico</div><div class="fill">${bars(wks.map((w, i) => ({ v: wv[i], l: dS(w), tip: `<b>Settimana del ${dS(w)}</b>${nf(wv[i])} kg spostati` })), '--vi')}</div>`),
        card('c3', 'Serie allenanti', ui.gg + ' giorni', M.l.slice(0, 7).map(([a, v], i) => mbar(MUSC[a], v, M.max, nf(v, v % 1 ? 1 : 0), '--or', i)).join('') + `<div class="ft">${OSPITE && !M.l.length ? 'Nessuna serie nel periodo.' : ['addome'].filter(a => !M.v[a]).length ? 'Addome mai allenato direttamente.' : 'Aiuto al movimento contato mezza serie.'}</div>`),
        card('c3', 'Progresso migliore', gain ? `dal ${dS(gain.l.h[0].d)}` : '', gain ? `<div class="fill"><div class="big">+${N(gain.g * 100)}<small>%</small></div><div class="cap" style="color:#fff;font-weight:600;margin-top:4px">${esc(gain.l.n)}</div><div class="cap">Da ${gain.l.h[0].s.rip}×${kgf(gain.l.h[0].s.kg)} a ${gain.l.now.s.rip}×${kgf(gain.l.now.s.kg)} kg. Massimale da ${nf(gain.l.h[0].e)} a ${nf(gain.l.now.e)} ${gain.l.u}.</div></div>` : '<p class="cap">Servono almeno due sedute.</p>'),
        nx ? card('c3', 'Prossima', dG(nx), `<div class="cap" style="font-size:19px;color:#fff;font-weight:600;margin-bottom:4px">${esc(S.piano[nx].titolo)}</div>${NE.slice(0, 5).map(e => { const g = suggestV1(e._v1, nx); return `<div class="mb" style="grid-template-columns:1fr auto;padding:3.5px 0"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(e.nome)}</span><span>${g.n}×${g.rip}${g.kg ? ' · ' + kgf(g.kg) : ''}${g.up ? ' ↑' : ''}</span></div>`; }).join('')}<div class="ft dot">Tocca per la scheda completa</div>`, { act: 'seduta', v: nx }) : ''
      ] };
  },
  salute() {
    const t = S.oggi, m = S.G.m, D28 = range(dAdd(t, -27), 28), D7 = range(dAdd(t, -6), 7), sd = [...D28].reverse().find(d => m[d] && m[d].sleep), s = m[sd] || {}, x = X.day[sd] || {}, s7 = avg(D7.map(d => m[d] && m[d].sleep)), s28 = avg(D28.map(d => m[d] && m[d].sleep));
    const g = (k, D = D28) => D.map(d => m[d] && m[d][k] != null ? m[d][k] : null), rh = g('rhr'), rhN = last(rh.filter(v => v != null)), rhA = avg(rh), st = g('stress'), cu = (X.day[t] || {}).curve || (X.day[dAdd(t, -1)] || {}).curve || [], bb = m[t] && m[t].bb;
    const bil = D7.filter(d => d < t && A.food(d) && m[d].ktot && !(S.piano[d] || {}).libera).map(d => ({ d, v: m[d].fkcal - m[d].ktot })), D14 = range(dAdd(t, -13), 14), s14 = g('stress', D14), sm = avg(s14), sLo = Math.min(...s14.filter(v => v != null)) - 3, sHi = Math.max(...s14.filter(v => v != null)) + 3, stC = v => v < sm - 3 ? '--gr' : v <= sm + 3 ? '--ye' : '--or', stT = v => v < sm - 3 ? 'sotto la tua media' : v <= sm + 3 ? 'vicino alla tua media' : 'sopra la tua media', ps = S.S.peso, fat = last(D28.filter(d => m[d] && m[d].fat).map(d => m[d])) || {};
    const passi = g('steps', D7), hh = v => { const q = new Date(v); return p2(q.getHours()) + ':' + p2(q.getMinutes()); }, ta = i => D28.map(d => `<b>${dG(d)}</b>${i(d)}`);
    return { eye: 'Salute · ultimi 28 giorni', h: T2(s.sleep >= 7.5 ? 'Notte piena.' : s.sleep >= 6.5 ? 'Notte discreta.' : 'Notte corta.', `Media ${hm(s7)}.`), sub: [rhN && `FC a riposo ${nf(rhN)}`, avg(st) && `Stress medio ${nf(avg(st))}`, `Passi ${nf(avg(passi.slice(0, 6)))} al giorno`],
      cards: [
        card('c3', 'Sonno', dG(sd || t), ring((s.sleep || 0) / 8 * 100, '--vi', `<b>${N(s.sleep, 0, 'hm')}</b><em>su 8 ore</em>`, 6, 'sm') + `<div class="tri" style="margin-top:auto"><div>Profondo<b>${hm(s.deep)}</b></div><div>REM<b>${hm(s.rem)}</b></div><div>Leggero<b>${x.light ? hm(x.light / 3600) : hm(s.sleep - s.deep - s.rem)}</b></div></div>`),
        card('c3', 'Body Battery', bb ? 'Picco ' + nf(bb) : '', `<div class="big">${N((X.day[t] || {}).bbnow ?? bb)}<small>ora</small></div><div class="cap">Minimo ${nf(m[t] && m[t].bbmin)}, massimo ${nf(bb)}</div><div class="fill">${cu.length > 1 ? line([{ v: cu.map(c => c[1]), c: '--ye', fill: .28, lo: 0, hi: 100, dritta: 1, fine: 1 }], { tips: cu.map(c => `<b>${hh(c[0])}</b>Body Battery ${c[1]}`) }) + ax(hh(cu[0][0]), hh(last(cu)[0])) : '<p class="cap">Curva non ancora arrivata.</p>'}</div>`),
        card('c3', 'Stress del giorno', sm ? nf(sm) + ' medio' : '', `<div class="fill" style="margin:0"><div class="dots">${s14.map((v, i) => v == null ? '' : `<i style="left:${4 + i / 13 * 92}%;top:${92 - (v - sLo) / (sHi - sLo) * 84}%;--c:var(${stC(v)});--i:${i}" ${tipA(`<b>${dG(D14[i])}</b>Stress ${nf(v)}, ${stT(v)}`)}></i>`).join('')}</div>${ax(dS(D14[0]), dS(t))}</div><div class="lg"><span style="--c:var(--gr)"><i></i>meno del solito</span><span style="--c:var(--ye)"><i></i>solito</span><span style="--c:var(--or)"><i></i>di più</span></div>`),
        card('c3', 'Mangiate − bruciate', bil.length + ' giorni', `<div class="big">${sgn(avg(bil.map(b => b.v)), 0)}<small>kcal</small></div><div class="cap">Media al giorno, solo giornate complete</div><div class="fill" style="justify-content:flex-start">${bil.slice(-4).map((b, i) => mbar(dS(b.d), Math.abs(b.v), 1000, sgn(b.v, 0), b.v >= 0 ? '--or' : '--cy', i)).join('')}</div><div class="ft">Pasti stimati, margine 15-25%.</div>`),
        card('c3', 'Sonno, 7 notti', 'media ' + hm(s7), bars(D7.map(d => ({ v: m[d] && m[d].sleep, l: GG[dow(d)].slice(0, 3), tip: `<b>${dG(d)}</b>${m[d] && m[d].sleep ? hm(m[d].sleep) + ' di sonno' : 'Nessun dato'}` })), '--vi', null, 9)),
        card('c3', 'FC a riposo', 'media ' + nf(rhA), `<div class="big">${N(rhN)}<small>bpm</small></div><div class="fill">${line([{ v: rh, c: '--red', fill: .34 }], { h: '90px', tips: ta(d => m[d] && m[d].rhr ? nf(m[d].rhr) + ' bpm' : 'Nessun dato') })}</div>`),
        card('c3', 'Composizione', 'RENPHO', `<div class="big">${N(last(ps) && last(ps).kg, 1)}<small>kg</small></div><div class="cap">Ultima pesata ${last(ps) ? dG(last(ps).data) : ''}</div><div class="fill">${[['Massa magra', fat.lean, 'kg', '--cy', 70], ['Massa grassa', fat.fat, '%', '--or', 25]].map((r, i) => `<div class="mc"><p><span>${r[0]}</span><span>${nf(r[1], 1)} ${r[2]}</span></p><u><s style="--w:${(r[1] || 0) / r[4] * 100}%;--c:var(${r[3]});--i:${i}"></s></u></div>`).join('')}</div>`),
        card('c3', 'Passi', nf(avg(passi.slice(0, 6))) + ' medi', bars(D7.map((d, i) => ({ v: passi[i], l: GG[dow(d)].slice(0, 3), lite: d === t, tip: `<b>${dG(d)}</b>${nf(passi[i])} passi` })), '--cy'))
      ] };
  },
  attivita() {
    const t = S.oggi, r14 = A.acts.filter(x => x.d > dAdd(t, -14)).reverse(), r28 = A.acts.filter(x => x.d > dAdd(t, -28)), mix = {}; r28.forEach(x => mix[x.t] = (mix[x.t] || 0) + x.min); const tm = sum(Object.values(mix)); let of = 0;
    const ld = last(A.gymD), gl = A.gym.filter(x => x.data === ld), w8 = [-7, -6, -5, -4, -3, -2, -1, 0].map(i => dAdd(lunedi(t), i * 7));
    return { eye: `Attività · ${dS(dAdd(t, -13))} – ${dS(t)}`, h: `${N(r14.length)} sedute. <span>In 14 giorni.</span>`, sub: ['Palestra e corsa', OSPITE ? 'Orologio + Diario' : 'Garmin + Diario', `${nf(sum(r14.map(x => x.min)) / 60, 1)} ore`],
      cards: [
        card('c5 tall', 'Recenti', '14 giorni', `<div class="scrolly">${r14.map(x => { const g = A.gym.filter(q => q.data === x.d), pl = S.piano[x.d]; return `<button class="li" data-act="${x.jj ? 'jjm' : x.t === 'corsa' ? 'run' : 'seduta'}" data-v="${x.jj ? esc(x.id) : x.t === 'corsa' ? x.d + (x.ora || '') : x.d}"><span class="ic" style="--c:var(${SP[x.t][1]})">${ico(x.t === 'palestra' ? 'forza' : x.t === 'bici' ? 'bici' : x.jj ? 'lotta' : 'corsa')}</span><div><b>${x.t === 'palestra' ? esc(pl && pl.tipo === 'gym' ? pl.titolo : 'Palestra') : x.t === 'corsa' ? esc(pl && pl.tipo === 'run' ? pl.titolo : 'Corsa') : OSPITE && x.t === 'altro' && x.n ? esc(x.n) : SP[x.t][0]}</b><small>${dG(x.d)}${x.ora ? ', ' + x.ora : ''}</small></div><div class="r"><b>${x.t === 'palestra' || OSPITE && !x.km ? x.min + ' min' : nf(x.km, 1) + ' km'}</b><small>${x.t === 'palestra' ? (g.length ? g.length + ' esercizi · ' : '') : OSPITE && !x.km ? '' : x.min + ' min · '}${x.jj ? `circa ${nf(x.kcal)} kcal` : nf(x.fc) + ' bpm'}</small></div></button>`; }).join('') || '<p class="cap">Nessun allenamento negli ultimi 14 giorni.</p>'}</div>`),
        card('c4', 'Come ti alleni', '28 giorni', OSPITE && !r28.length ? '<p class="cap">Nessun allenamento negli ultimi 28 giorni.</p>' : `<div class="donut"><svg viewBox="0 0 100 100" aria-hidden="true">${Object.entries(mix).sort((a, b) => b[1] - a[1]).map(([k, v]) => { const p = v / tm * 100, h = `<circle cx="50" cy="50" r="41" pathLength="100" style="stroke:var(${SP[k][1]});stroke-dasharray:${p} 100;stroke-dashoffset:${-of}"/>`; of += p; return h; }).join('')}</svg><div class="lgv">${Object.entries(mix).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<p><span class="lg" style="margin:0;--c:var(${SP[k][1]});color:#fff;font-size:14px"><i style="margin-top:7px;margin-right:-6px"></i>${SP[k][0]}</span><span>${nf(v / 60, 1)} h</span></p>`).join('')}</div></div>`),
        card('c3', 'Ore a settimana', '8 settimane', bars(w8.map(w => ({ v: settOre(w), l: dd(w), lite: w === lunedi(t), tip: `<b>Settimana del ${dS(w)}</b>${nf(settOre(w), 1)} ore` })), '--mint')),
        card('c7', 'Ultima seduta di pesi', ld ? dG(ld) : '', `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:0 22px">${gl.slice(0, 6).map(x => `<div class="li"><div><b>${esc(x.esercizio)}</b><small>${esc(serieTxt(x.serie))}</small><div class="sets">${x.serie.map(() => '<i></i>').join('')}</div></div><div class="r"><b style="font-size:23px;font-weight:300">${kgf(Math.max(...x.serie.map(s => s.kg || 0)))}<small style="display:inline"> kg</small></b></div></div>`).join('') || '<p class="cap">Nessuna seduta segnata nella Scheda.</p>'}</div>`)
      ] };
  },
  corsa() {
    const R = A.runs, o = S.obiettivi, r = R.find(x => x.d + (x.ora || '') === ui.run) || last(R), i = R.indexOf(r), pr = R.slice(0, i).reverse().find(q => !(S.piano[q.d] || {}).test), G = R.slice(-14), x = r.x || {}, z = x.z || [], zt = sum(z), over = r.fc - o.fc_facile, rec = R.filter(q => q.src === 'Garmin').slice(-5).reverse();
    const w = [-7, -6, -5, -4, -3, -2, -1, 0].map(k => dAdd(lunedi(S.oggi), k * 7)), kw = w.map(a => sum(R.filter(q => q.d >= a && q.d < dAdd(a, 7)).map(q => q.km))), dp = pr ? r.p - pr.p : 0, pl = S.piano[r.d], test = pl && pl.test, vo = last(R.filter(q => q.x && q.x.vo2));
    return { eye: `Analisi corsa · ${dG(r.d)}`, h: T2(!pr ? 'Corsa analizzata.' : dp < -8 ? 'Passo più veloce.' : dp > 8 ? 'Passo più lento.' : 'Passo tenuto.', test ? 'Era il test di soglia.' : over > 5 ? 'Cuore troppo alto.' : over > 0 ? 'Cuore appena sopra.' : 'Cuore sotto controllo.'), sub: [`${nf(r.km, 2)} km in ${hms(r.s)}`, `${pace(r.p)}/km`, `${nf(r.fc)} bpm`],
      side: rec.map(q => `<button class="chip" data-act="run" data-v="${q.d + (q.ora || '')}" aria-pressed="${q === r}">${dG(q.d)}</button>`).join(''),
      cards: [
        card('c9 big-lc', 'Battito, passo e chilometri', 'Scorri le corse', `<div class="fill" style="margin:22px 0 0">${line([{ v: G.map(q => q.fc), c: '--pk', lo: 110, hi: 172 }, { v: G.map(q => -q.p), c: '--mint', lo: -560, hi: -315 }, { v: G.map(q => q.km), c: '--cy', fill: .5, lo: 0, hi: 34, solo: 1 }], { h: '190px', ref: [{ v: o.fc_facile, l: `tetto ${o.fc_facile}` }], tips: G.map(q => `<b>${dG(q.d)}</b>${q.fc ? nf(q.fc) + ' bpm' : 'battito assente'}<br>${pace(q.p)}/km<br>${nf(q.km, 1)} km`) })}${ax(dS(G[0].d), dS(last(G).d))}</div><div class="lg"><span style="--c:var(--pk)"><i></i>Battito medio</span><span style="--c:var(--mint)"><i></i>Passo</span><span style="--c:var(--cy)"><i></i>Chilometri</span></div>`),
        card('c3', 'Lettura del coach', test ? 'Test' : `tetto ${o.fc_facile}`, `<div class="big">${sgn(over, 0)}<small>battiti</small></div><p class="cap" style="margin:6px 0 10px">${test ? 'Qui il battito alto era voluto: serviva a misurare la soglia.' : over > 5 ? `Per una corsa facile sei ${nf(over)} battiti sopra il tetto. Rallenta di 20-30 secondi al km, anche camminando in salita.` : over > 0 ? 'Quasi facile. Bastano 10 secondi al km in meno.' : 'Corsa facile fatta bene: è qui che si costruisce la base.'}</p>${pr ? `<p class="ft dot">${dG(pr.d)}: ${pace(pr.p)}/km a ${nf(pr.fc)} bpm</p>` : ''}`),
        card('c3', 'Tempo in zone', "zone dell'orologio", zt ? z.map((v, k) => mbar('Z' + (k + 1), v, zt, nf(v / zt * 100) + '%', ['--cy', '--gr', '--ye', '--or', '--red'][k], k, `<b>Zona ${k + 1}</b>${hms(v)}`)).join('') : '<p class="cap">Zone disponibili dalle corse lette da Garmin, dal 12 dicembre.</p>'),
        card('c3', 'Chilometri a settimana', '8 settimane', bars(w.map((a, k) => ({ v: kw[k], l: dd(a), lite: k === 7, tip: `<b>Settimana del ${dS(a)}</b>${nf(kw[k], 1)} km` })), '--mint')),
        card('c3', 'Dettagli', dG(r.d), [['Km più veloce', x.f1 && pace(x.f1)], ['5 km migliori', x.f5 && hms(x.f5)], ['Cadenza', x.cad && nf(x.cad) + ' passi/min'], ['Dislivello', (x.el || r.el) && nf(x.el || r.el) + ' m'], ['Calorie', r.kcal && nf(r.kcal)]].map(q => `<div class="mb" style="grid-template-columns:1fr auto;border-bottom:1px solid var(--ln);padding:8px 0"><span>${q[0]}</span><span>${q[1] || '–'}</span></div>`).join('')),
        card('c3', 'VO₂ max', 'Garmin', `<div class="fill"><div class="big">${N(vo && vo.x.vo2)}</div><div class="cap">Stima dell'orologio del ${vo ? dS(vo.d) : '–'}. Sale con volume e corse facili.</div></div>`)
      ] };
  },
  cibo() {
    const t = S.oggi, d = ui.day || t, f = A.food(d) || { k: 0, p: 0, c: 0, g: 0 }, g = A.tgt(d), lib = (S.piano[d] || {}).libera, D7 = range(dAdd(t, -6), 7), E = X.food[d] || [], nm = { Breakfast: 'Colazione', Lunch: 'Pranzo', Dinner: 'Cena', Other: 'Spuntini' };
    const ms = ['Breakfast', 'Other', 'Lunch', 'Dinner'].map(k => ({ k, e: E.filter(x => x.pasto === k) })).filter(x => x.e.length), ok = D7.filter(x => x < t && A.food(x) && !(S.piano[x] || {}).libera), md = k => avg(ok.map(x => A.food(x)[k])), q = d === t;
    const h = lib ? T2('Giornata libera.', 'Fuori dalle medie.') : f.p >= g.p ? T2('Proteine centrate.', `${nf(f.p)} di ${nf(g.p)} g.`) : q ? `Mancano ${N(g.k - f.k)} kcal. <span>E ${nf(g.p - f.p)} g di proteine.</span>` : T2('Proteine corte.', `${nf(f.p)} di ${nf(g.p)} g.`);
    return { eye: `Cibo · ${q ? 'oggi, ' : ''}${dG(d)}`, h, sub: ['Da FatSecret', `${E.length} alimenti`, jjBonus(d) ? `Obiettivo ${calPill(d)}` : A.run(d) ? `Giorno di corsa, +${S.obiettivi.kcal_corsa} kcal` : 'Target base'],
      side: D7.map(x => `<button class="chip" data-act="day" data-v="${x}" aria-pressed="${x === d}">${x === t ? 'Oggi' : dG(x).slice(0, 6)}</button>`).reverse().join(''),
      cards: [
        card('c3', 'Energia del giorno', `${nf(f.k / g.k * 100)}%`, ring([f.p / g.p * 100, f.c / g.c * 100, f.g / g.g * 100], ['--or', '--ye', '--pk'], `<b>${N(f.k)}</b><em>di ${nf(g.k)} kcal</em>`, 6.5, 'sm') + `<div class="tri" style="margin-top:auto"><div class="lgx">Proteine<b>${nf(f.p)} g</b></div><div>Carboidrati<b>${nf(f.c)} g</b></div><div>Grassi<b>${nf(f.g)} g</b></div></div>`),
        card('c5 tall', 'Diario dei pasti', ms.length + ' pasti', ms.length ? `<div class="scrolly">${ms.map(x => `<div class="li" style="align-items:flex-start"><div><b>${nm[x.k]}</b><small>${x.e.map(e => esc(e.nome)).join(' · ')}</small></div><div class="r"><b>${nf(sum(x.e.map(e => numv(e.kcal) || 0)))} kcal</b><small>${nf(sum(x.e.map(e => numv(e.p) || 0)))} g prot.</small></div></div>`).join('')}</div><div class="ft dot">FatSecret, stime con margine 15-25%</div>` : `<p class="cap">${lib ? 'Giornata libera: non tracciata di proposito.' : 'Ancora nessun pasto su FatSecret per questo giorno.'}</p>`),
        card('c4', 'Obiettivi', q ? 'oggi' : dS(d), [['Proteine', f.p, g.p, '--or'], ['Carboidrati', f.c, g.c, '--ye'], ['Grassi', f.g, g.g, '--pk']].map((r, i) => `<div class="mc"><p><span>${r[0]}</span><span>${nf(r[1])} / ${nf(r[2])} g</span></p><u><s style="--w:${Math.min(100, r[1] / r[2] * 100)}%;--c:var(${r[3]});--i:${i}"></s></u></div>`).join('') + `<div class="ft">${OSPITE && !S.obiettivi.ritmo_kg_sett ? 'Mantenimento: peso stabile.' : `Fase di ${S.obiettivi.ritmo_kg_sett < 0 ? 'definizione' : 'massa'}: ${sgn(S.obiettivi.ritmo_kg_sett, 1)} kg a settimana.`}</div>`),
        card('c3', 'Proteine, 7 giorni', 'meta ' + nf(S.obiettivi.p) + ' g', bars(D7.map(x => { const y = A.food(x), l = (S.piano[x] || {}).libera; return { v: y && !l ? y.p : 0, lite: x === t, l: l ? 'lib.' : GG[dow(x)].slice(0, 3), tip: `<b>${dG(x)}</b>${l ? 'Giornata libera' : y ? nf(y.p) + ' g di proteine' : 'Nessun pasto'}` }; }), '--or', S.obiettivi.p)),
        card('c4', 'Media settimana', ok.length + ' giorni', `<div class="big">${N(md('k'))}<small>kcal</small></div><div class="cap">P ${nf(md('p'))} · C ${nf(md('c'))} · G ${nf(md('g'))} g al giorno</div><div class="fill">${bars(D7.map(x => { const y = A.food(x), l = (S.piano[x] || {}).libera; return { v: y && !l ? y.k : 0, lite: x === t, l: l ? 'lib.' : GG[dow(x)].slice(0, 3), tip: `<b>${dG(x)}</b>${l ? 'Giornata libera' : y ? nf(y.k) + ' di ' + nf(A.tgt(x).k) + ' kcal' : 'Nessun pasto'}` }; }), '--ye', S.obiettivi.kcal)}</div>`)
      ] };
  },
  piano() {
    const t = S.oggi, ym = ui.mese || t.slice(0, 7), a = ym + '-01', s = lunedi(a), en = dAdd(a, 31).slice(0, 7), n = Math.ceil((dDiff(en + '-01', s)) / 7) * 7, w = range(lunedi(t), 7), plan = w.filter(d => S.piano[d] && S.piano[d].tipo !== 'rest'), fa = plan.filter(fatto).length, nx = range(dAdd(t, 1), 5), sca = range(lunedi(t), 70).find(isDeload);
    return { eye: `Piano · ${mm(a)} ${ym.slice(0, 4)}`, h: OSPITE && !plan.length ? T2('Settimana libera.', 'Nessuna seduta in programma.') : fa >= plan.length ? T2('Settimana chiusa.', 'Tutto fatto.') : `${N(fa)} su ${plan.length}. <span>Domani ${esc(pTit(dAdd(t, 1)).toLowerCase() || 'riposo')}.</span>`, sub: [`Settimana ${progWeek(t)}`, sca && `Scarico dal ${dS(sca)}`, OSPITE ? (t < PROF.inizio ? `Si parte ${dG(PROF.inizio)}` : '') : 'Nuovo test a fine mese'],
      side: `<button class="chip" data-act="mese" data-v="${dAdd(a, -3).slice(0, 7)}" aria-label="Mese prima">←</button><button class="chip" data-act="mese" data-v="${t.slice(0, 7)}" aria-pressed="${ym === t.slice(0, 7)}">Questo mese</button><button class="chip" data-act="mese" data-v="${en}" aria-label="Mese dopo">→</button>`,
      cards: [
        card('c9 tall', `${mm(a)} ${ym.slice(0, 4)}`, 'Previsto e fatto', `<div class="cal">${['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom'].map(x => `<p>${x}</p>`).join('')}${range(s, n).map(d => { const p = S.piano[d], ok = fatto(d), miss = d < t && !ok; return `<button class="dy ${d.slice(0, 7) !== ym ? 'out' : ''} ${d === t ? 'now' : ''}" data-act="seduta" data-v="${d}" ${tipA(`<b>${dG(d)}</b>${p ? esc(pTit(d)) + (p.tipo === 'rest' ? '' : ok ? '<br>Fatto' + (A.min[d] ? ', ' + A.min[d] + ' min' : '') : d < t ? '<br>Non fatto' : '<br>Previsto') : 'Fuori dal piano'}`)}><span>${dd(d)}${ok ? '<i class="ok"></i>' : ''}</span>${(!p || p.tipo === 'rest') && jjDi(d).length ? '<span class="tag" style="--c:var(--ye)">BJJ</span>' : ''}${p ? tag(d, miss) + `<em>${p.tipo === 'rest' ? '' : esc(p.tipo === 'run' ? (p.lungo ? 'Lungo ' : p.test ? 'Soglia ' : 'Facile ') + p.min + "'" : p.titolo)}</em>` : ''}</button>`; }).join('')}</div>`),
        card('c3', 'Questa settimana', `${fa} di ${plan.length}`, `<div class="big">${N(settOre(t), 1)}<small>ore fatte</small></div><div class="mc" style="margin-top:8px"><u><s style="--w:${fa / (plan.length || 1) * 100}%;--c:var(--mint)"></s></u></div><p class="cap">Mancano: ${plan.filter(d => !fatto(d) && d >= t).map(d => GG[dow(d)].toLowerCase()).join(', ') || 'nessuna seduta'}.</p>`),
        card('c3', 'In arrivo', '5 giorni', nx.map(d => `<button class="li" data-act="seduta" data-v="${d}" style="padding:8px 0"><span style="width:34px;font-size:13px;font-weight:700;color:var(--mut)">${GG[dow(d)].slice(0, 3)}</span><div><b style="font-size:14.5px">${esc(pTit(d))}</b></div></button>`).join(''))
      ] };
  },
  mezza() {
    const t = S.oggi, o = S.obiettivi, P = X.priv, w = range(lunedi(t), 7), a0 = P.fasi.length ? P.fasi[0].da : PROG_START, a1 = P.fasi.length ? last(P.fasi).a : dAdd(a0, 160), px = d => dDiff(d, a0) / dDiff(a1, a0) * 100, gap = Math.round((o.mezza_stima_s - o.mezza_obiettivo_s) / 60), sx = v => (9300 - v) / 2400 * 100;
    const tk = P.tappe.filter(x => Math.abs(px(x.d) - px(t)) > 3 && px(x.d) > 1);
    return { cls: 'top', eye: 'Mezza maratona · primavera 2027', h: T2('Sotto le due ore.', gap > 0 ? `Mancano ${gap} minuti.` : 'Ci sei.'), sub: ['Prima la base, poi il ritmo', 'Gara ancora da scegliere', `Passo obiettivo ${pace(o.mezza_obiettivo_s / 21.0975)}/km`],
      cards: [
        card('c12', 'Il percorso', `Settimana ${progWeek(t)}`, `<div class="tlw"><div class="tl">${P.fasi.map(f => `<div class="ph ${f.ipotesi ? 'ip' : ''}" style="left:${px(f.da)}%;width:calc(${px(f.a) - px(f.da)}% - 4px);--c:var(${f.c === 'cy' ? '--cy' : '--or'})" ${tipA(f.d || "")}>${esc(f.t)}</div>`).join('')}${tk.map(x => `<div class="tk ${x.d === a1 ? 'fine' : ''} ${x.basso ? 'alt' : ''} ${x.sx ? 'sx' : ''}" style="left:${px(x.d)}%"><span>${dS(x.d)}<br>${esc(x.t)}</span></div>`).join('')}<div class="tk now" style="left:${px(t)}%"><span>Oggi</span></div></div></div>`),
        card('c6', 'Questa settimana', w.filter(fatto).length + ' fatte', `<div class="wk7">${w.map(d => `<button class="${d === t ? 'now' : ''}" data-act="seduta" data-v="${d}"><small>${GG[dow(d)].slice(0, 3)} ${dd(d)}</small>${tag(d)}<span>${esc(pTit(d))}</span>${fatto(d) ? '<small style="margin-top:auto">Fatto</small>' : ''}</button>`).join('')}</div>`),
        card('c3', 'Tempo stimato', 'forbice', `<div class="big">${N(o.mezza_stima_s, 0, 'hms')}</div><div class="cap">Passo ${pace(o.mezza_stima_s / 21.0975)}/km, serve ${pace(o.mezza_obiettivo_s / 21.0975)}</div><div class="fill"><div style="position:relative;height:12px;border-radius:6px;background:var(--trk)" ${tipA(`<b>Tra ${hms(o.mezza_min_s)} e ${hms(o.mezza_max_s)}</b>${esc(o.mezza_src)}`)}><i style="position:absolute;top:0;bottom:0;border-radius:6px;background:var(--cy);left:${sx(o.mezza_max_s)}%;right:${100 - sx(o.mezza_min_s)}%"></i><i style="position:absolute;width:4px;top:-5px;bottom:-5px;background:#fff;border-radius:2px;left:${sx(o.mezza_stima_s)}%"></i><i style="position:absolute;width:4px;top:-5px;bottom:-5px;background:var(--li);border-radius:2px;left:${sx(o.mezza_obiettivo_s)}%"></i></div>${ax('2:35', 'oggi', 'meta 2:00')}</div>`),
        card('c3', 'Tempi che servono', 'per sub 2 ore', P.record.map(r => `<div class="li"><div><b>${esc(r.n)}</b><small>${r.s ? 'Tuo record ' + hms(r.s) : 'Mai corsa'}</small></div><div class="r"><b style="font-size:20px;font-weight:400">${hms(r.serve)}</b><small>${r.s ? '−' + hms(r.s - r.serve) : 'obiettivo'}</small></div></div>`).join('') || '<p class="cap">Record non disponibili in questa vista.</p>')
      ] };
  },
  anno() {
    const t = S.oggi, y = ui.anno || t.slice(0, 4), as = A.acts.filter(x => x.d.slice(0, 4) === y), se = as.filter(x => x.t !== 'cammino'), gd = [...new Set(se.map(x => x.d))].sort(), run = as.filter(x => x.t === 'corsa'), a = y + '-01-01', s = lunedi(a), n = Math.ceil((dDiff(y + '-12-31', s) + 1) / 7) * 7;
    const mo = MM.map((m, i) => sum(se.filter(x => +x.d.slice(5, 7) === i + 1).map(x => x.min)) / 60), sp = {}; se.forEach(x => sp[x.t] = (sp[x.t] || 0) + x.min / 60); const best = mo.indexOf(Math.max(...mo)), L5 = A.runs.filter(x => x.d.slice(0, 4) === y).sort((p, q) => q.km - p.km)[0], bi = as.filter(x => x.t === 'bici');
    let cur = 0, mx = 0, me = '', pv = null; const wk = {}; gd.forEach(d => { wk[lunedi(d)] = (wk[lunedi(d)] || 0) + 1; }); Object.keys(wk).sort().forEach(w => { cur = wk[w] >= 3 ? (pv === dAdd(w, -7) && cur ? cur + 1 : 1) : 0; pv = w; if (cur > mx) { mx = cur; me = w; } });
    const ys = [...new Set(A.acts.map(x => x.d.slice(0, 4)))], P = OSPITE ? [3, 5, 10, 15].map(k => { const r = migliore(A.runs.filter(x => x.d.slice(0, 4) === y), k); return r && { n: k + ' km', s: r.p * k, d: r.d }; }).filter(Boolean) : X.priv.record.filter(r => r.s && r.d.slice(0, 4) === y);
    return { eye: `${y} · il tuo anno`, h: `${N(se.length)} sedute. <span>${N(gd.length)} ${OSPITE && gd.length === 1 ? 'giorno' : 'giorni'} in movimento.</span>`, sub: [`${nf(sum(se.map(x => x.min)) / 60)} ore`, `${nf(sum(run.map(x => x.km)))} km di corsa`, bi.length && `${nf(sum(bi.map(x => x.km)))} km in bici`],
      side: ys.map(q => `<button class="chip" data-act="anno" data-v="${q}" aria-pressed="${q === y}">${q}</button>`).join(''),
      cards: [
        card('c9', 'Ogni giorno di allenamento', 'Minuti', `<div class="hmw" id="hm"><div class="hm">${Array.from({ length: n / 7 }, (_, c) => { const w = dAdd(s, c * 7), f = range(w, 7).find(d => dd(d) === 1 && d.slice(0, 4) === y); return `<span>${f ? up1(mm(f).slice(0, 3)) : ''}</span>` + range(w, 7).map(d => d.slice(0, 4) !== y ? '<b></b>' : A.min[d] ? `<i data-l style="--l:${Math.min(100, 30 + A.min[d] * .7)};--i:${c}" ${tipA(`<b>${dG(d)}</b>${A.min[d]} minuti`)}></i>` : '<i></i>').join(''); }).join('')}</div></div><div class="ft dot">${OSPITE ? jjOn() ? 'Dall\'orologio, più il jiu-jitsu segnato a mano.' : 'Allenamenti registrati con l\'orologio.' : 'Fino al 22 novembre da Strava, poi da Garmin.'}</div>`),
        card('c3', OSPITE ? 'Migliori passi' : 'Record', y, P.length ? `<div class="fill">${P.map(r => `<div style="margin-top:10px"><div class="big">${hms(r.s)}</div><div class="cap"><b style="color:#fff">${esc(r.n)}</b> · ${dS(r.d)} · ${pace(r.s / parseFloat(r.n))}/km</div></div>`).join('')}</div>` : `<p class="cap">${OSPITE ? 'Compaiono con la prima corsa di almeno 3 km.' : 'Nessun record per questo anno.'}</p>`),
        card('c6', 'Ore al mese', OSPITE && !se.length ? '' : `Picco ${mm(y + '-' + p2(best + 1) + '-01')}, ${nf(mo[best])} h`, bars(mo.map((v, i) => ({ v, l: MM[i][0].toUpperCase(), tip: `<b>${up1(MM[i])}</b>${nf(v, 1)} ore` })), '--cy')),
        card('c3', 'Per sport', 'Ore', Object.entries(sp).sort((p, q) => q[1] - p[1]).map(([k, v], i) => mbar(SP[k][0], v, Math.max(...Object.values(sp)), nf(v) + ' h', SP[k][1], i)).join('')),
        card('c3', 'Da ricordare', '', `<div class="rows" style="gap:14px">${[(mx || !OSPITE) && [mx + (OSPITE && mx === 1 ? ' settimana' : ' settimane'), `di fila con almeno 3 giorni attivi, fino al ${me ? dS(dAdd(me, 6)) : '–'}`], L5 && [nf(L5.km, 1) + ' km', `la corsa più lunga, ${dS(L5.d)}`], bi.length && [bi.length + ' uscite', 'in bici']].filter(Boolean).map(q => `<div><div style="font-size:25px;font-weight:400;letter-spacing:-.03em">${q[0]}</div><div class="cap">${q[1]}</div></div>`).join('') || '<p class="cap">Si riempie con i tuoi allenamenti.</p>'}</div>`)
      ] };
  },
  fonti() {
    const t = S.oggi, D = range(dAdd(t, -27), 28), m = S.G.m, c = f => D.filter(f).length, w = v => { if (!v) return 'mai'; const q = new Date(v), s = q.getFullYear() + '-' + p2(q.getMonth() + 1) + '-' + p2(q.getDate()); return (s === t ? 'oggi' : dG(s)) + ' alle ' + p2(q.getHours()) + ':' + p2(q.getMinutes()); }, st = X.st || {};
    const F = [['Garmin', st.garmin, 'Sonno, battito, stress, passi, Body Battery, corse e durata delle sedute.', '--cy', 'fonti', [['Sonno', d => m[d] && m[d].sleep], ['FC a riposo', d => m[d] && m[d].rhr], ['Allenamenti', d => A.min[d]]]], ['FatSecret', st.fs, 'Calorie, macro e singoli alimenti.', '--or', 'cibo', [['Pasti', d => A.food(d)]]],
      ['RENPHO', st.peso, 'Peso e composizione, a ogni pesata.', '--vi', 'salute', [['Peso', d => S.S.peso.some(p => p.data === d)]]], ['Diario', st.dic, 'Carichi, serie e piano scritti da te o dal coach.', '--mint', 'forza', [['Sedute pesi', d => A.gymD.includes(d)]]]];
    const n = X.priv.attivita.length;
    return { eye: 'Fonti · ultimi 28 giorni', h: `${F.length + (n ? 1 : 0)} fonti. <span>Una vista.</span>`, sub: ['Lettura ogni 30 minuti', 'Solo lettura', L.gAt && 'Aperto con dati delle ' + w(L.gAt).split(' ').pop()], side: '<button class="chip" data-act="sync">Aggiorna ora</button>',
      cards: F.map(f => card('c4', '', '', `<div class="ch"><span class="ic" style="--c:var(${f[3]})">${ico(f[4])}</span><span class="pill">Attiva</span></div><div style="font-size:21px;font-weight:600">${f[0]}</div><div class="cap">${f[0] === 'RENPHO' ? 'Ultima pesata ' + w(f[1]).split(' alle')[0] : 'Aggiornata ' + w(f[1])}</div><p style="margin:10px 0;font-size:14px">${f[2]}</p><div class="fill" style="margin-top:0">${f[5].map((q, i) => mbar(q[0], c(q[1]), 28, c(q[1]) + ' gg', '--cy', i)).join('')}</div>`)).concat(n ? card('c4', '', '', `<div class="ch"><span class="ic" style="--c:var(--pk)">${ico('anno')}</span><span class="pill">Archivio</span></div><div style="font-size:21px;font-weight:600">Strava</div><div class="cap">Esportazione del 26 novembre</div><p style="margin:10px 0;font-size:14px">Lo storico da gennaio 2025: ${n} attività tra corsa, bici e palestra.</p>`) : '',
        card('c4', 'Stato', '', `<div class="fill" style="margin:0;justify-content:center"><div class="big">${N(c(d => m[d] && m[d].sleep && A.food(d)))}<small>giorni su 28</small></div><div class="cap">con sonno e pasti entrambi presenti</div></div>`)) };
  }
};

Object.assign(V, VS);

/* ============================================================ disegno */
/* colore del tema: nome della tavolozza oppure tonalità 0-360 scelta a mano; [nome, tonalità, intensità] */
const TINTE = { blu: ['Blu', 272, 1], petrolio: ['Petrolio', 215, .8], verde: ['Verde', 160, .8], ambra: ['Ambra', 72, .85], terra: ['Terracotta', 40, .95], rosso: ['Rosso', 18, 1.05], viola: ['Viola', 305, 1], grafite: ['Grafite', 272, .12] };
const SFONDI = { aurora: 'Aurora', creste: 'Creste', pista: 'Pista', livello: 'Livello', sfumato: 'Sfumato', neutro: 'Neutro', montagna: 'Foto' };
/* i disegni dipendono solo dalle misure dello schermo: il colore lo cambiano le variabili CSS */
let dis = '';
function dipingi() {
  const b = $('#bg'), W = b.offsetWidth, H = b.offsetHeight, k = Sfondi.ha(ui.sfondo) ? [ui.sfondo, W, H].join() : '';
  if (k !== dis) dis = k, b.innerHTML = k ? Sfondi.svg(ui.sfondo, W, H) : '';
}
function vesti() {
  const h = document.documentElement, t = TINTE[ui.tinta] || ['', +ui.tinta || 0, .95]; h.dataset.stile = ui.stile; h.dataset.sfondo = ui.sfondo; dipingi();
  if (ui.tinta === 'blu') h.removeAttribute('data-tinta'); else h.dataset.tinta = '1';
  h.style.setProperty('--hu', t[1]); h.style.setProperty('--ka', t[2]); if (ui.sfondo === 'neutro') h.style.removeProperty('--k'); else h.style.setProperty('--k', t[2]);
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = getComputedStyle(h).backgroundColor;
}
const tre = (act, cur, l) => `<div class="modo tre" role="group">${l.map(([k, n]) => `<button data-act="${act}" data-v="${k}" aria-pressed="${cur === k}">${n}</button>`).join('')}</div>`;
function colori() {
  openSheet(`<h2>Colori</h2><h3>Sfondo</h3><div class="sf">${Object.entries(SFONDI).map(([k, n]) => `<button data-act="sfondo" data-v="${k}" aria-pressed="${ui.sfondo === k}"><i class="an-${k}">${Sfondi.ha(k) ? Sfondi.svg(k, 393, 560) : ''}</i>${n}</button>`).join('')}</div>
    <h3>Colore</h3><div class="cp">${Object.entries(TINTE).map(([k, t]) => `<button data-act="tinta" data-v="${k}" aria-pressed="${ui.tinta === k}"><i style="--c:${t[1]};--a:${t[2]}"></i>${t[0]}</button>`).join('')}</div>
    <label class="cap" for="hue">Oppure su misura</label><input type="range" id="hue" min="0" max="359" value="${(TINTE[ui.tinta] || [0, ui.tinta])[1]}">
    <h3 style="margin-top:4px">Stile</h3>${tre('stile', ui.stile, [['vetro', 'Vetro'], ['colore', 'Colore'], ['calmo', 'Calmo']])}
    <p class="cap" style="margin-top:14px">Vetro usa solo il colore scelto. Colore tiene un colore diverso per ogni dato. Calmo li smorza.</p>`);
}
function segna(a, v) { document.querySelectorAll(`#sheet [data-act=${a}]`).forEach(q => q.setAttribute('aria-pressed', q.dataset.v === v)); }
document.addEventListener('input', e => { if (e.target.id !== 'hue') return; ui.tinta = e.target.value; ls('tinta', ui.tinta); segna('tinta', ''); vesti(); });
let animT = 0;
const modoSeg = () => `<div class="modo" role="group" aria-label="Modalità">${['standard', 'atleta'].map(m => `<button data-act="modo" data-v="${m}" aria-pressed="${ui.modo === m}">${up1(m)}</button>`).join('')}</div>`;
function render(anim) {
  if (ui.ready && OSPITE && (!PROF || ob.on)) return obRender();
  const app = $('#app'); CH = []; hideTip(); document.body.classList.remove('onb');
  vesti();
  document.documentElement.dataset.modo = ui.modo;
  const styles = `<div class="ctl"><div id="styles">${['vetro', 'colore', 'calmo'].map(s => `<button class="chip" data-act="stile" data-v="${s}" aria-pressed="${ui.stile === s}">${up1(s)}</button>`).join('')}<button class="chip pal" data-act="colori" aria-label="Colori e sfondo">${ico('colori')}</button></div></div>`;
  if (!ui.ready) {
    app.innerHTML = `<header class="hd">${styles}<p class="eye">Diario</p><h1>${ui.err ? T2('Dati', 'non raggiunti.') : T2('Un attimo.', 'Leggo i tuoi dati.')}</h1></header>` + (ui.err ? `<div class="grid">${card('c5', 'Collegamento', '', `<p style="margin-bottom:16px">${esc(ui.err)}</p><button class="btn" data-act="sync">Riprova</button>`)}</div>` : `<div class="grid">${['c3 tall', 'c3', 'c3', 'c3', 'c3', 'c3', 'c3'].map(c => `<div class="card ${c} sk"></div>`).join('')}</div>`);
    rail(); return;
  }
  let v; try { v = (OSPITE && VG[ui.tab] || V[ui.tab])(); } catch (e) { console.error(e); v = { eye: '', h: T2('Sezione', 'non disponibile.'), sub: [], cards: [card('c5', 'Mancano dei dati', '', '<p>Questa sezione non ha ancora dati sufficienti. Le altre funzionano.</p>')] }; }
  app.innerHTML = `<header class="hd">${styles}<p class="eye">${v.eye}</p><h1>${v.h}</h1><div class="sub">${v.sub.filter(Boolean).map(s => `<span>${s}</span>`).join('')}</div>${v.side ? `<div class="side">${v.side}</div>` : ''}</header><div class="grid ${v.cls || ''}">${v.cards.join('')}</div>`;
  app.querySelectorAll('.card').forEach((c, i) => c.style.setProperty('--dl', (.12 + i * .11).toFixed(2) + 's'));
  app.classList.toggle('anim', !!anim); clearTimeout(animT); if (anim) { count(app); animT = setTimeout(() => app.classList.remove('anim'), 3600); }
  const h = $('#hm'); if (h) h.scrollLeft = h.scrollWidth; const tl = app.querySelector('.wk7 .now'); if (tl) tl.parentNode.scrollLeft = Math.max(0, tl.offsetLeft - 60);
  if (ui.tab === 'forza') selMu(); rail();
}
const RM = matchMedia('(prefers-reduced-motion:reduce)');
function count(root) {
  if (RM.matches) return; const t0 = performance.now();
  const els = [...root.querySelectorAll('[data-n]')].map(e => { const c = e.closest('.card'); return { e, v: +e.dataset.n, d: +e.dataset.d, k: e.dataset.k, dl: c ? parseFloat(c.style.getPropertyValue('--dl')) * 1000 : 0 }; });
  (function f(t) { let live = false; els.forEach(x => { if (!x.e.isConnected) return; const p = Math.max(0, Math.min(1, (t - t0 - x.dl) / 1300)), q = 1 - Math.pow(1 - p, 4); x.e.textContent = fmtN(p >= 1 ? x.v : x.v * (.55 + .45 * q), x.d, x.k); if (p < 1) live = true; }); if (live) requestAnimationFrame(f); })(t0);
}
function rail() {
  const r = $('#rail'), alt = nav().find(n => n[0] === ui.tab && !n[2]);
  if (r.dataset.m !== ui.modo + (OSPITE ? '-o' : '')) r.dataset.m = ui.modo + (OSPITE ? '-o' : ''), r.innerHTML = `<i id="ind"></i><span class="badge" aria-hidden="true">R</span>` + nav().map(n => `<button class="${n[2] ? '' : 'd'}" data-act="tab" data-v="${n[0]}" aria-label="${n[1]}">${ico(n[3] || n[0])}<span class="m">${n[1]}</span></button>`).join('') + `<button class="m" id="more" data-act="altro" aria-label="Altre sezioni"></button><i class="led"></i>`;
  const imp = ui.modo === 'standard' || matchMedia('(min-width:1080px)').matches, mo = imp ? ['imposta', 'Impostazioni'] : alt || ['altro', 'Altro'];
  $('#more').innerHTML = `${ico(mo[0])}<span>${mo[1]}</span>`; $('#more').setAttribute('aria-label', imp ? mo[1] : 'Altre sezioni e impostazioni');
  r.querySelectorAll('[data-act=tab]').forEach(b => b.dataset.v === ui.tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  r.querySelector('.led').classList.toggle('err', !!ui.err);
  const b = [...r.querySelectorAll('[aria-current]')].find(x => x.offsetWidth) || $('#more'), i = $('#ind');
  if (b.offsetWidth) { i.style.width = b.offsetWidth + 'px'; i.style.height = b.offsetHeight + 'px'; i.style.transform = `translate(${b.offsetLeft}px,${b.offsetTop}px)`; }
}
function selMu() { document.querySelectorAll('.fig .mu').forEach(g => g.classList.toggle('sel', g.dataset.mu === ui.mu)); }
function go(t) { closeSheet(); if (OSPITE && !aperta(t)) t = PROF && ui.modo === 'atleta' ? 'oggi' : 'home'; if (!V[t] && !(OSPITE && VG[t])) t = ui.modo === 'atleta' ? 'oggi' : 'home'; ui.modo = modoDi(t); const same = t === ui.tab; ui.tab = t; if (!same) ui.day = ui.mese = null; try { history.replaceState(null, '', '#' + t); } catch (e) { } window.scrollTo(0, 0); render(true); }
function cambiaModo(m) { if (m === ui.modo) { closeSheet(); return; } ls('modo', m); go((OSPITE ? PONTEG : PONTE)[ui.tab] || 'andamenti'); }

/* ============================================================ pannello */
function openSheet(h) { const s = $('#sheet'); s.innerHTML = '<div class="grab"></div>' + h; s.scrollTop = 0; document.body.classList.add('open'); s.focus({ preventScroll: true }); }
function closeSheet() { document.body.classList.remove('open'); }
/* Il pannello si abbassa col dito da qualsiasi punto, anche dallo sfondo scuro. Se il contenuto scorre, prima si torna in cima.
   La pagina sotto resta ferma: il gesto va deciso al primo movimento, dopo iOS non lascia più bloccare lo scorrimento. */
{
  const s = $('#sheet'), velo = $('#scrim'), telefono = matchMedia('(max-width:1079px)'); let g = null, fineT = 0;
  const libera = () => { s.style.transition = s.style.transform = velo.style.transition = velo.style.opacity = ''; };
  const inizio = e => {
    if (e.touches.length > 1) { if (g && g.modo === 'giu') libera(); g = null; return; }
    const t = e.touches[0], sfondo = e.currentTarget === velo, ta = e.target.closest('textarea');
    g = { x: t.clientX, y: t.clientY, dy: 0, v: 0, py: t.clientY, pt: e.timeStamp, modo: e.target.closest('input[type=range]') ? 'nativo' : null, cima: sfondo || s.scrollTop <= 0 && !(ta && ta.scrollTop > 0), scorre: !sfondo && s.scrollHeight > s.clientHeight + 1 };
  };
  const muovi = e => {
    if (!g) return; const t = e.touches[0], dx = t.clientX - g.x, dy = t.clientY - g.y;
    if (!g.modo && (dx || dy)) g.modo = Math.abs(dx) > Math.abs(dy) ? 'fermo' : dy > 0 && g.cima && telefono.matches ? 'giu' : g.scorre ? 'nativo' : 'fermo';
    if (g.modo === 'nativo') return; if (e.cancelable) e.preventDefault(); if (g.modo !== 'giu') return;
    const dt = e.timeStamp - g.pt; if (dt > 0) g.v = .6 * (t.clientY - g.py) / dt + .4 * g.v; g.py = t.clientY; g.pt = e.timeStamp;
    g.dy = Math.max(0, dy); s.style.transition = velo.style.transition = 'none'; s.style.transform = `translateY(${g.dy}px)`; velo.style.opacity = Math.max(0, 1 - g.dy / s.offsetHeight).toFixed(3);
  };
  const fine = e => {
    if (!g) return; const q = g; g = null; if (q.modo !== 'giu') return; if (q.dy > 8) fineT = Date.now(); libera();
    if (e.type === 'touchend' && (q.dy > Math.min(130, s.offsetHeight * .28) || q.dy > 24 && q.v > .45 && e.timeStamp - q.pt < 90)) { if (s.contains(document.activeElement)) document.activeElement.blur(); closeSheet(); }
  };
  for (const el of [s, velo]) { el.addEventListener('touchstart', inizio, { passive: true }); el.addEventListener('touchmove', muovi, { passive: false }); el.addEventListener('touchend', fine); el.addEventListener('touchcancel', fine); }
  // dopo un trascinamento il dito che si alza non deve valere come tocco su un pulsante
  document.addEventListener('click', e => { if (Date.now() - fineT < 350) { e.preventDefault(); e.stopPropagation(); } }, true);
}
function menu() {
  const sez = nav().filter(n => !n[2]);
  openSheet(`${sez.length ? `<div class="soloM"><h2>Sezioni</h2><div class="mn">${sez.map(n => `<button data-act="tab" data-v="${n[0]}" ${n[0] === ui.tab ? 'aria-current="page"' : ''}>${ico(n[0])}${n[1]}</button>`).join('')}</div></div>` : ''}<h2>Impostazioni</h2>${OSPITE && !PROF ? '' : `<h3>Modalità</h3>${modoSeg()}<p class="cap" style="margin:8px 0 16px">Standard per la giornata e la scheda. Atleta con ${OSPITE ? 'le analisi di forza, corsa, cibo e mezza' : 'tutti i dati e le analisi'}.</p>`}<div class="mn ${OSPITE ? 'due' : ''}">${OSPITE && PROF ? `<button data-act="progr">${ico('piano')}Programma</button><button data-act="colleg">${ico('fonti')}Collegamenti</button>` : ''}<button data-act="colori">${ico('colori')}Colori</button><button data-act="sync"><svg class="i" viewBox="0 0 24 24"><path d="M20 11a8 8 0 1 0-2.300 6M20 5v6h-6"/></svg>Aggiorna dati</button><button data-act="esci"><svg class="i" viewBox="0 0 24 24"><path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 8l4 4-4 4M19 12H9"/></svg>Esci</button></div><p class="cap">Foto: Eduardo Battaglia, CC BY-SA 2.0, colori modificati.</p>`);
}
function seduta(d) {
  const p = S.piano[d], g = S.S.palestra.filter(x => x.data === d), r = A.runs.filter(x => x.d === d), w = A.acts.filter(x => x.d === d && x.t === 'palestra')[0]; let h = `<p class="eye">${GG[dow(d)]} ${dd(d)} ${mm(d)}</p><h2>${esc(p ? pTit(d) : 'Fuori dal piano')}</h2>`;
  if (p && p.nota) h += `<p class="cap" style="margin:4px 0 8px">${esc(p.nota)}</p>`; if (p && p.modifiche) h += `<p class="cap">${esc(p.modifiche)}</p>`;
  if (w) h += `<div class="tri row" style="margin:12px 0;display:grid"><div>Durata<b>${w.min} min</b></div><div>Battito<b>${nf(w.fc)}</b></div><div>Calorie<b>${nf(w.kcal)}</b></div></div>`;
  if (p && p.tipo === 'gym') { const E = S.schede[d].esercizi;
    h += E.map(e => { const x = g.find(q => q.esercizio === e.nome), s = suggestV1(e._v1, d); return `<button class="li" data-act="ex" data-v="${d}|${E.indexOf(e)}" style="align-items:flex-start"><div><b>${esc(e.nome)}</b><small>${x ? (x.saltato ? 'Saltato' : esc(serieTxt(x.serie)) + (x.rpe ? ' · RPE ' + x.rpe : '')) : esc(s.why)}</small><div class="sets" style="--c:var(${s.up && !x ? '--li' : '--vi'})">${(x && !x.saltato ? x.serie : Array(s.n).fill(0)).map(() => `<i class="${x ? '' : 'o'}"></i>`).join('')}</div></div><div class="r"><b style="font-size:21px;font-weight:400">${(k => k ? kgf(k) + ' kg' : OSPITE && !x && s.kg == null ? 'Da trovare' : 'Libero')(x && x.serie.length ? Math.max(...x.serie.map(q => q.kg || 0)) : s.kg || 0)}</b><small>${x ? (x.saltato ? '' : 'fatto') : `${s.n} × ${s.rip}${s.up ? ', sali' : ''}`}</small></div></button>`; }).join('');
    h += '<p class="cap" style="margin-top:12px">Tocca un esercizio per segnare le serie.</p>'; }
  else if (r.length) h += r.map(q => `<div class="tri row" style="margin:12px 0;display:grid"><div>Distanza<b>${nf(q.km, 2)} km</b></div><div>Passo<b>${pace(q.p)}/km</b></div><div>Battito<b>${nf(q.fc)}</b></div></div>`).join('');
  else if (p && p.tipo === 'run') h += `<p style="margin-top:8px">${p.test ? '' : `Tetto ${S.obiettivi.fc_facile} battiti: devi riuscire a parlare in frasi intere.`} ${d < S.oggi ? 'Non risulta corsa.' : ''}</p>`;
  else if (!w) h += '<p style="margin-top:8px">Recupero: cammina, dormi, resta sulle proteine.</p>';
  openSheet(h);
}

/* ============================================================ suggerimenti bianchi */
const tip = $('#tip'); let tipT = 0;
function showTip(html, x, y) { if (!html) return; clearTimeout(tipT); tip.innerHTML = html; const w = tip.offsetWidth, h = tip.offsetHeight; tip.style.transform = `translate(${Math.max(8, Math.min(innerWidth - w - 8, x - w / 2))}px,${y - h - 16 < 8 ? y + 20 : y - h - 16}px)`; tip.classList.add('on'); }
function hideTip() { tip.classList.remove('on'); document.querySelectorAll('.lc.on').forEach(e => e.classList.remove('on')); }
function point(e) {
  const lc = e.target.closest && e.target.closest('[data-ch]');
  if (lc) { const c = CH[lc.dataset.ch], b = lc.getBoundingClientRect(); if (!c) return; const i = Math.max(0, Math.min(c.n - 1, Math.round((e.clientX - b.left) / b.width * (c.n - 1)))), px = c.n < 2 ? 50 : i / (c.n - 1) * 100;
    document.querySelectorAll('.lc.on').forEach(q => q !== lc && q.classList.remove('on')); lc.classList.add('on'); lc.querySelector('.cur').style.left = px + '%'; let ty = 100; lc.querySelectorAll('.pt.k').forEach((k, j) => { const y = c.ys[j][i]; k.style.display = y == null ? 'none' : ''; k.style.left = px + '%'; k.style.top = y + '%'; if (y != null) ty = Math.min(ty, y); });
    showTip(c.tips[i], b.left + px / 100 * b.width, b.top + ty / 100 * b.height); return true; }
  const t = e.target.closest && e.target.closest('[data-tip]'); if (t && t.dataset.tip) { const b = t.getBoundingClientRect(), s = t.querySelector('s'), q = s && t.parentNode.classList.contains('bars') ? s.getBoundingClientRect() : b; showTip(t.dataset.tip, b.left + b.width / 2, q.top); return true; }
  hideTip();
}
addEventListener('pointermove', e => { if (!document.body.classList.contains('open')) point(e); }, { passive: true });
addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' && !document.body.classList.contains('open') && point(e)) { clearTimeout(tipT); tipT = setTimeout(hideTip, 2600); } }, { passive: true });
addEventListener('scroll', hideTip, { passive: true });
document.addEventListener('click', e => {
  const mu = e.target.closest('[data-mu]'); if (mu) { ui.mu = ui.mu === mu.dataset.mu ? null : mu.dataset.mu; render(false); return; }
  if (e.target.id === 'scrim' || e.target.closest('.grab')) { closeSheet(); return; }
  const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act, v = b.dataset.v;
  if (OSPITE && ui.ready && ospiteAzione(a, v, b)) return; if (a === 'modo') cambiaModo(v); else if (ui.ready && azione(a, v) !== false) return; else if (a === 'tab') go(v); else if (a === 'altro') menu(); else if (a === 'dett') { hideTip(); dettaglio(v); } else if (a === 'seduta') { hideTip(); seduta(v); }
  else if (a === 'run') { ui.run = v; if (ui.tab !== 'corsa') go('corsa'); else render(true); }
  else if (a === 'gg') { ui.gg = +v; render(true); } else if (a === 'day') { ui.day = v; render(true); } else if (a === 'mese') { ui.mese = v; render(true); } else if (a === 'anno') { ui.anno = v; render(true); }
  else if (a === 'esci') esci();
  else if (a === 'colori') { hideTip(); colori(); }
  else if (a === 'stile' || a === 'sfondo' || a === 'tinta') { ui[a] = v; ls(a, v); segna(a, v); render(false); }
  else if (a === 'sync') { closeSheet(); load(true); }
});
addEventListener('keydown', e => { if (e.key === 'Escape') { closeSheet(); hideTip(); } });
addEventListener('resize', () => { rail(); dipingi(); });
addEventListener('hashchange', () => { const t = location.hash.slice(1); if ((V[t] || VG[t]) && t !== ui.tab) go(t); });

/* ============================================================ avvio */
let busy = false;
const ricalcola = () => { ui.err = null; S = build(); calc(); ui.ready = true; if (OSPITE) { if (!aperta(ui.tab) || ui.tab === 'oggi' && !ls('modo') && !location.hash) ui.tab = PROF && ls('modo') === 'atleta' ? 'oggi' : 'home'; ui.modo = modoDi(ui.tab); } else if (!V[ui.tab]) { ui.tab = 'home'; ui.modo = 'standard'; } };
async function load(man) {
  if (busy || !acceso) return; busy = true; const first = !ui.ready; if (first) { ui.err = null; render(false); }
  try { await loadPayload(); ricalcola(); } catch (e) { console.error(e); ui.err = errText(e); if (!first && man) toast(ui.err); }
  busy = false; if (first || !document.body.classList.contains('open')) render(first || man);
}
{ const t = location.hash.slice(1); if (V[t] || VG[t]) { ui.tab = t; ui.modo = modoDi(t); } else ui.tab = ui.modo === 'atleta' ? 'oggi' : 'home'; }
if (daCache()) ricalcola();
render(ui.ready);
entra();
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') load(false); });
addEventListener('online', () => load(false));

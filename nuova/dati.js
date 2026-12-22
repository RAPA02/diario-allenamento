/* Dati del Diario: stessa logica di piano, schede, progressione e stima mezza della PWA attuale (../index.html). */
const COLS = ['palestra', 'cardio', 'pasti', 'peso', 'recupero', 'note'];
const DEF = { kcal: 2600, kcal_corsa: 150, p: 146, c: 335, g: 75, peso_start: 64.5, data_start: '2026-11-26', ritmo: 0.2,
  mezza_obiettivo_s: 7199, mezza_base_s: 8340, mezza_base_lo: 7800, mezza_base_hi: 8700 };
const WEEK = { 1: { k: 'PET', t: 'Petto e bicipiti', gym: 1 }, 2: { k: 'GAM', t: 'Gambe', gym: 1 }, 3: { k: 'SCH', t: 'Schiena e tricipiti', gym: 1 }, 4: { k: '', t: 'Riposo', rest: 1 },
  5: { k: 'RUN', t: 'Corsa facile', run: 1 }, 6: { k: 'SPA', t: 'Spalle e braccia', gym: 1 }, 0: { k: 'LUN', t: 'Lungo lento', run: 1 } };
const RUNPLAN = { '2026-11-27': "25'", '2026-11-29': "35'", '2026-12-04': "30'", '2026-12-06': "40'", '2026-12-11': "30'+A", '2026-12-13': "45'", '2026-12-18': 'TEST', '2026-12-20': "40'" };
const PROG_START = '2026-11-30', FC_EASY = 140, PLAN_FROM = '2026-11-23';
const SB_SERVER = 'Supabase', SB_PROJECT = 'gzzkvdmijxizoohasquo';
const SB_SQL = `select json_build_object(
'm',(select coalesce(json_agg(r),'[]'::json) from (select to_char((ts at time zone 'Europe/Rome')::date,'YYYY-MM-DD') d, name n, round((case when name in ('dietary_energy','protein','carbohydrates','total_fat') then coalesce(max(qty) filter (where (ts at time zone 'Europe/Rome')::time='00:00'),sum(qty)) when name in ('step_count','sleep_analysis','active_energy') then max(qty) else avg(qty) end)::numeric,3) v, round(max((data->>'deep')::numeric) filter (where name='sleep_analysis'),2) deep, round(max((data->>'rem')::numeric) filter (where name='sleep_analysis'),2) rem from public.health_metrics where ts > now()-interval '400 days' and name in ('weight_body_mass','body_fat_percentage','lean_body_mass','resting_heart_rate','sleep_analysis','step_count','active_energy','dietary_energy','protein','carbohydrates','total_fat') group by 1,2) r),
'w',(select coalesce(json_agg(w order by w.s),'[]'::json) from (select id, name n, to_char(start_ts at time zone 'Europe/Rome','YYYY-MM-DD"T"HH24:MI') s, round(duration_s::numeric) du, round(distance_km::numeric,2) km, round(hr_avg::numeric) fc, round(hr_max::numeric) fcmax, round(energy_kcal::numeric) kcal from public.workouts where start_ts > now()-interval '400 days' and source ilike '%connect%') w),
'gd',(select coalesce(json_agg(x),'[]'::json) from (select to_char(d.day,'YYYY-MM-DD') d, d.data#>>'{movement,steps,value}' steps, d.data#>>'{heartRate,restingValue}' rhr, d.data#>>'{stress,avgLevel}' stress, d.data#>>'{bodyBattery,maxValue}' bb, d.data#>>'{bodyBattery,minValue}' bbmin, d.data#>>'{bodyBattery,latestValue}' bbnow, d.data#>>'{calories,burnedTotal}' ktot, d.data#>>'{calories,burnedActive}' kact, s.data->>'sleepTimeSeconds' sl, s.data->>'deepSleepSeconds' deep, s.data->>'remSleepSeconds' rem, s.data->>'lightSleepSeconds' light, s.data->>'awakeSleepSeconds' awake, b.data->'bodyBatteryValuesArray' curve from public.garmin_daily d left join public.garmin_daily s on s.kind='sleep' and s.day=d.day left join public.garmin_daily b on b.kind='body_battery' and b.day=d.day and b.day > current_date-3 where d.kind='daily_summary' and d.day > current_date-400) x),
'ga',(select coalesce(json_agg(a order by a.s),'[]'::json) from (select id, type t, name n, to_char(start_local,'YYYY-MM-DD HH24:MI') s, round(duration_s::numeric) du, round(distance_km::numeric,2) km, round(hr_avg::numeric) fc, round(hr_max::numeric) fcmax, round(kcal::numeric) kcal, json_build_array(data->'hrTimeInZone_1',data->'hrTimeInZone_2',data->'hrTimeInZone_3',data->'hrTimeInZone_4',data->'hrTimeInZone_5') z, data->>'vO2MaxValue' vo2, data->>'averageRunningCadenceInStepsPerMinute' cad, data->>'elevationGain' el, data->>'fastestSplit_1000' f1, data->>'fastestSplit_5000' f5 from public.garmin_activities where start_local > now()-interval '400 days') a),
'fs',(select coalesce(json_agg(f),'[]'::json) from (select to_char(day,'YYYY-MM-DD') d, entries e from public.fatsecret_daily where day > current_date-28) f),
'docs',(select coalesce(json_agg(json_build_object('col',col,'id',id,'data',data)),'[]'::json) from public.diario_docs),
'st',json_build_object('garmin',(select max(updated_at) from public.garmin_activities),'fs',(select max(updated_at) from public.fatsecret_daily),'peso',(select max(ts) from public.health_metrics where name='weight_body_mass'),'dic',(select max(updated_at) from public.diario_docs))) j`;

const L = { db: null, raw: { palestra: [], cardio: [], pasti: [], peso: [], recupero: [], note: [] }, loaded: {}, OVR: {}, SCH: {}, CFG: {},
  M: {}, W: [], gAt: null, gErr: null, gOk: false, gBusy: false, dbErr: null };

const p2 = n => (n < 10 ? '0' : '') + n;
const todayL = () => { const d = new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
const numv = v => { if (v == null || v === '') return null; const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : null; };
const dAdd = (s, n) => { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const dDiff = (a, b) => Math.round((new Date(a + 'T12:00:00Z') - new Date(b + 'T12:00:00Z')) / 864e5);
const dow = s => new Date(s + 'T12:00:00Z').getUTCDay();
const mon = s => dAdd(s, -((dow(s) + 6) % 7));
const cfg = k => L.CFG[k] != null ? L.CFG[k] : DEF[k];
const kslug = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
const fmtKg1 = k => k == null ? '—' : Number(k).toLocaleString('it-IT', { maximumFractionDigits: 1 });
const sh = s => { const d = new Date(s + 'T12:00:00Z'); return d.getUTCDate() + '/' + (d.getUTCMonth() + 1); };
const progWeek = d => Math.floor(dDiff(mon(d), PROG_START) / 7) + 1;
const isDeload = d => { const n = progWeek(d); return n > 0 && n % 6 === 0; };

/* ---------- unione dati (come v1) ---------- */
function gType(n) { n = String(n || ''); if (/esegu|corsa|run/i.test(n)) return 'corsa'; if (/cicl|bici|bike|cycl/i.test(n)) return 'bici'; if (/cammin|walk|escurs|hik/i.test(n)) return 'cammino'; return 'palestra'; }
const gWorkouts = () => L.W.map(w => ({ id: 'g-' + w.id, data: w.s.slice(0, 10), ora: w.s.slice(11, 16), nome: w.n, gt: gType(w.n), km: w.km, durata_s: w.du, fc_media: w.fc, fc_max: w.fcmax, kcal: w.kcal }));
function allCardio() {
  const out = L.raw.cardio.slice();
  gWorkouts().forEach(w => { if (w.gt !== 'corsa' && w.gt !== 'bici') return; if (L.raw.cardio.some(x => x.data === w.data && x.tipo === w.gt)) return;
    out.push({ id: w.id, data: w.data, tipo: w.gt, seduta: 'garmin', km: w.km, durata_s: w.durata_s, fc_media: w.fc_media, _g: 1 }); });
  return out;
}
const runsOnRaw = d => allCardio().filter(x => x.data === d && x.tipo === 'corsa');
function planFor(d) {
  const b = WEEK[dow(d)], o = L.OVR[d]; if (!o) return b; if (!o.tipo) return Object.assign({}, b, { libera: !!o.libera });
  const p = { k: o.k != null ? String(o.k) : b.k, t: o.titolo || b.t, nota: o.nota || '', ovr: 1, mod: o.modifiche || null, libera: !!o.libera };
  if (o.tipo === 'gym') { p.gym = 1; p.scheda = String(o.scheda != null ? o.scheda : dow(d)); } else if (o.tipo === 'run') { p.run = 1; p.min = numv(o.min); p.km = numv(o.km); p.lungo = !!o.lungo; } else p.rest = 1;
  return p;
}
function runLbl(d) { const o = L.OVR[d]; if (o) return o.tipo === 'run' && o.k ? String(o.k) : ''; return RUNPLAN[d]; }
function runPlanFor(d) {
  const pl = planFor(d); if (!pl || !pl.run) return null;
  if (pl.ovr) return { lungo: pl.lungo, min: pl.min, km: pl.km, test: String(pl.k) === 'TEST', all: /allungh/i.test(pl.t || '') };
  const r = runLbl(d), p = { lungo: dow(d) === 0, min: dow(d) === 0 ? 45 : 30, test: false, all: false };
  if (r === 'TEST') { p.test = true; p.min = 50; } else if (r) { p.min = parseInt(r, 10) || p.min; p.all = /A/.test(r); }
  return p;
}
function schedaV1(d) {
  const pl = planFor(d), dw = String(pl.scheda || dow(d)), mod = pl.mod || null, sc = L.SCH[dw];
  if (!sc || !Array.isArray(sc.esercizi)) return null;
  const w = progWeek(d), excl = (mod && mod.escludi || []).map(x => String(x).toLowerCase()), sost = {};
  if (mod && mod.sostituisci) Object.keys(mod.sostituisci).forEach(k => { sost[k.toLowerCase()] = mod.sostituisci[k]; });
  return { titolo: (pl.ovr && pl.t) || sc.titolo, durata: sc.durata || '', mod, esercizi: sc.esercizi.filter(e => excl.indexOf(String(e.nome).toLowerCase()) < 0).map(e => {
    if (Array.isArray(e.alterna) && e.alterna.length) { const a = e.alterna[((w % e.alterna.length) + e.alterna.length) % e.alterna.length]; e = Object.assign({}, a, { altNota: e.alterna.filter(x => x !== a).map(x => x.nome).join(', ') }); }
    const so = sost[String(e.nome).toLowerCase()]; if (so) e = Object.assign({ gruppo: e.gruppo, inc: 2.5 }, so, { subNota: 'Al posto di ' + e.nome + (mod.motivo ? ' per ' + mod.motivo : '') });
    const o = Object.assign({}, e); o.key = o.id || kslug(o.nome); o.serie = Math.max(1, numv(o.serie) || 3); o.rip_min = numv(o.rip_min) || 8; o.rip_max = Math.max(o.rip_min, numv(o.rip_max) || o.rip_min);
    o.kg = numv(o.kg); o.inc = numv(o.inc); if (o.inc == null) o.inc = 2.5; return o; }) };
}
const sameEx = (x, e) => String(x.esercizio || '').toLowerCase() === String(e.nome).toLowerCase() && (!!x.riscaldamento) === (!!e.riscaldamento);
function lastBefore(e, d) { const h = L.raw.palestra.filter(x => x.data < d && sameEx(x, e) && !x.prova && x.serie && x.serie.length).sort((a, b) => a.data < b.data ? -1 : 1); return h[h.length - 1] || null; }
const setsTxt = st => (st || []).map(x => (x.rip != null ? x.rip : '?') + '×' + fmtKg1(x.kg)).join(', ');
/* progressione: doppia progressione, scarico ogni 6a settimana, modifiche del coach (come v1) */
function suggestV1(e, d) {
  let n = e.serie; const del = isDeload(d); if (del && !e.riscaldamento) n = Math.max(1, Math.round(e.serie * 0.6));
  const Lx = lastBefore(e, d); let kg = e.kg, rip = e.riscaldamento ? e.rip_max : e.rip_min, why = 'Carico iniziale dalla scheda.', up = false;
  if (e.kg == null && !Lx) why = 'Primo carico da trovare: parti leggero, chiudi le serie con 2-3 ripetizioni in riserva.';
  if (Lx) {
    const ks = Lx.serie.map(x => numv(x.kg)).filter(x => x != null), lk = ks.length ? Math.max(...ks) : e.kg; kg = lk;
    const reps = Lx.serie.map(x => numv(x.rip) || 0), allTop = Lx.serie.length >= e.serie && reps.every(r => r >= e.rip_max);
    const lastR = Lx.serie.filter(x => numv(x.kg) === lk).map(x => numv(x.rip) || 0), minR = lastR.length ? Math.min(...lastR) : e.rip_min;
    const tag = 'Ultima volta (' + sh(Lx.data) + '): ' + setsTxt(Lx.serie) + (Lx.rpe != null ? ', RPE ' + Lx.rpe : '') + '. ';
    if (e.riscaldamento) { rip = e.rip_max; why = tag + 'Riscaldamento: stesso carico.'; }
    else if (del) { rip = Math.max(e.rip_min, minR); why = tag + 'Settimana di scarico: ' + n + ' serie invece di ' + e.serie + ', stesso carico, lontano dal cedimento.'; }
    else if (allTop && (Lx.rpe == null || Lx.rpe <= 8.5) && e.inc > 0 && lk != null) { kg = lk + e.inc; rip = e.rip_min; up = true; why = tag + 'Tutte le serie al massimo (' + e.rip_max + '): sali di ' + fmtKg1(e.inc) + ' kg' + (Lx.rpe == null ? ', se avevi ancora 1-2 ripetizioni in riserva.' : '.'); }
    else if (allTop && (e.inc === 0 || lk === 0)) { rip = e.rip_max + 1; why = tag + 'Corpo libero: prova a fare una ripetizione in più per serie.'; }
    else if (Lx.rpe != null && Lx.rpe >= 10) { rip = Math.max(e.rip_min, minR); why = tag + 'Eri a cedimento: stesso carico, stesse ripetizioni ma con 1-2 in riserva.'; }
    else { rip = Math.min(e.rip_max, Math.max(e.rip_min, minR + 1)); why = tag + 'Stesso carico, punta a ' + rip + ' ripetizioni.'; }
  } else if (del && !e.riscaldamento) why = 'Settimana di scarico: ' + n + ' serie invece di ' + e.serie + '.';
  const mod = planFor(d).mod;
  if (mod && !e.riscaldamento) { const extra = []; if (numv(mod.serie) && n > numv(mod.serie)) { n = numv(mod.serie); extra.push(n + ' serie'); }
    if (numv(mod.carico) && kg) { const base = Lx ? kg - (up ? e.inc : 0) : kg; kg = Math.round(base * (1 + numv(mod.carico)) * 2) / 2; up = false; rip = e.rip_min; extra.push('carico ' + Math.round(numv(mod.carico) * 100) + '%'); }
    if (extra.length) why = 'Seduta adattata (' + extra.join(', ') + ')' + (mod.motivo ? ' per ' + mod.motivo : '') + '. ' + why.replace(/Tutte le serie al massimo[^.]*\./, '').replace(/sali di [^.]*\./, ''); }
  return { n, kg, rip, why, up };
}
function mezzaEst() {
  const from = dAdd(todayL(), -70); let best = null;
  L.raw.cardio.forEach(x => { if (x.tipo !== 'corsa' || !(x.seduta === 'test' || x.seduta === 'gara') || x.data < from) return;
    const km = numv(x.km), s = numv(x.durata_s); if (!km || !s || km < 3) return; const pred = s * Math.pow(21.0975 / km, 1.06); if (!best || pred < best.pred) best = { pred, src: x }; });
  if (best) return { s: best.pred, lo: best.pred * 0.97, hi: best.pred * 1.04, src: 'Da ' + (best.src.seduta === 'gara' ? 'gara' : 'test') + ' del ' + sh(best.src.data) + ', formula di Riegel 1,06.' };
  return { s: cfg('mezza_base_s'), lo: cfg('mezza_base_lo'), hi: cfg('mezza_base_hi'), src: 'Stima di partenza dallo storico Strava: si aggiorna da sola con il primo test o gara.' };
}
function modTxt(mod, motivo) {
  if (!mod) return ''; const p = [];
  if (numv(mod.carico)) p.push('carichi ' + (numv(mod.carico) > 0 ? '+' : '') + Math.round(numv(mod.carico) * 100) + '%');
  if (numv(mod.serie)) p.push('massimo ' + numv(mod.serie) + ' serie');
  if (mod.escludi && mod.escludi.length) p.push('senza ' + mod.escludi.join(', '));
  if (mod.sostituisci) Object.keys(mod.sostituisci).forEach(k => p.push((mod.sostituisci[k].nome || '?') + ' al posto di ' + k));
  if (!p.length) return ''; return p.join(' · ') + (mod.motivo ? ' (' + mod.motivo + ')' : '') + '.';
}

/* ---------- costruzione dello stato per la UI ---------- */
function build() {
  const oggi = todayL(), schede = {}, piano = {}, to = dAdd(oggi, 70);
  for (let d = PLAN_FROM; d <= to; d = dAdd(d, 1)) {
    const pl = planFor(d), k = progWeek(d), e = { k, libera: !!pl.libera };
    if (pl.gym) {
      const sc = schedaV1(d);
      if (!sc) { e.tipo = 'rest'; e.titolo = pl.t; }
      else {
        const ex = []; let warm = null;
        sc.esercizi.forEach(x => {
          if (x.riscaldamento) { warm = x.serie + '×' + x.rip_max + (x.kg ? ' a ' + fmtKg1(x.kg) + ' kg' : ''); return; }
          const note = [x.nota, x.subNota].filter(Boolean).join('. ');
          ex.push({ nome: x.nome, gruppo: x.gruppo || 'Altro', serie: x.serie, rip_min: x.rip_min, rip_max: x.rip_max, kg: x.kg == null ? 0 : x.kg, inc: x.inc, nota: note ? '· ' + note : '', key: x.key, riscaldamento: warm || undefined, alterna: x.altNota || undefined, _v1: x });
          warm = null;
        });
        schede[d] = { titolo: sc.titolo, durata: String(sc.durata || '60-75').replace(/'/g, ''), esercizi: ex };
        Object.assign(e, { tipo: 'gym', scheda: d, lbl: pl.k || 'GYM', titolo: sc.titolo, nota: pl.nota || '', modifiche: modTxt(sc.mod) });
      }
    } else if (pl.run) {
      const r = runPlanFor(d);
      Object.assign(e, { tipo: 'run', titolo: r.test ? 'Test di soglia' : r.lungo ? 'Lungo lento' : 'Corsa facile', min: r.min || (r.km ? Math.round(r.km * 7) : 30), km: r.km || null, lungo: !!r.lungo, test: r.test,
        lbl: r.test ? 'TEST' : (r.km ? fmtKg1(r.km) + 'K' : (r.min || 30) + "'"),
        nota: (pl.nota || '') + (r.all ? (pl.nota ? ' ' : '') + 'Alla fine 4 allunghi da 20" in progressione, recupero camminando 1\'.' : '') + (r.test && !pl.nota ? '10\' di riscaldamento facile, poi 30\' al ritmo più forte che riesci a tenere costante; giro al 10° minuto: la FC media degli ultimi 20\' è la soglia. 10\' di defaticamento.' : '') });
    } else Object.assign(e, { tipo: 'rest', titolo: 'Riposo', lbl: '' });
    if (isDeload(d) && e.tipo === 'gym' && !e.nota) e.nota = 'Serie ridotte del 40%, stessi carichi, nessuna serie a cedimento.';
    piano[d] = e;
  }
  const palestra = L.raw.palestra.filter(x => !x.riscaldamento && !x.prova && typeof x.data === 'string').map(x => ({ ...x, serie: (x.serie || []).map(s => ({ rip: numv(s.rip), kg: numv(s.kg) })) }));
  const cardio = allCardio().filter(x => x.tipo === 'corsa').map(x => {
    const lab = x._g ? 'Corsa (Garmin)' : ({ facile: 'Corsa facile', lungo: 'Lungo', ripetute: 'Ripetute', soglia: 'Soglia', test: 'Test', gara: 'Gara' }[x.seduta] || 'Corsa');
    return { id: x.id, data: x.data, tipo: 'corsa', seduta: lab, km: numv(x.km) || 0, durata_s: numv(x.durata_s) || 0, fc_media: numv(x.fc_media) != null ? Math.round(numv(x.fc_media)) : '–', sensazioni: x.sensazioni != null ? 'sensazioni ' + x.sensazioni + '/5' : '', _g: x._g };
  });
  const man = {}; const peso = L.raw.peso.filter(x => numv(x.kg) != null).map(x => { man[x.data] = 1; return { id: x.id, data: x.data, kg: numv(x.kg) }; });
  Object.keys(L.M).forEach(d => { const g = L.M[d]; if (g.kg != null && !man[d]) peso.push({ id: 'g-' + d, data: d, kg: g.kg, _g: 1 }); });
  peso.sort((a, b) => a.data < b.data ? -1 : 1);
  const pasti = L.raw.pasti.map(x => ({ ...x, pasto: x.pasto ? x.pasto.charAt(0).toUpperCase() + x.pasto.slice(1) : 'Pasto', kcal: numv(x.kcal) || 0, p: numv(x.p) || 0, c: numv(x.c) || 0, g: numv(x.g) || 0, stima: x.stima !== false }));
  const recupero = L.raw.recupero.map(x => { const m = L.M[x.data] || {}; return { ...x, sonno_h: numv(x.sonno_h) != null ? numv(x.sonno_h) : m.sleep, qualita: x.qualita != null ? x.qualita : '–', energia: x.energia != null ? x.energia : '–' }; });
  const m = {}; Object.keys(L.M).forEach(d => { const g = L.M[d]; m[d] = { ...g }; });
  const w = L.W.map(x => ({ id: x.id, n: { corsa: 'Corsa', bici: 'Bici', cammino: 'Camminata', palestra: 'Palestra' }[gType(x.n)], s: x.s, du: x.du || 0, km: x.km, fc: x.fc != null ? x.fc : '–', fcmax: x.fcmax, kcal: x.kcal != null ? x.kcal : '–' }));
  const est = mezzaEst(), t = L.gAt ? new Date(L.gAt) : null;
  const connErr = L.gErr && ['owner', 'auth'].indexOf(L.gErr) >= 0;
  const allLoaded = L.db ? COLS.every(c => L.loaded[c]) : true;
  let tema = 'auto'; try { tema = localStorage.getItem('tema2') || 'auto'; } catch (e) { }
  return {
    esempio: false, oggi,
    stato: L.dbErr ? 'errore' : !allLoaded || (!L.gOk && !L.gErr) ? 'caricamento' : connErr ? 'errore' : 'ok',
    errTxt: L.dbErr || (L.gErr ? gErrText(L.gErr) : ''),
    obiettivi: { kcal: cfg('kcal'), kcal_corsa: cfg('kcal_corsa'), p: cfg('p'), c: cfg('c'), c_corsa: Math.round(cfg('kcal_corsa') / 4), g: cfg('g'), ritmo_kg_sett: cfg('ritmo'), base_kg: cfg('peso_start'), base_data: cfg('data_start'),
      mezza_obiettivo_s: cfg('mezza_obiettivo_s'), mezza_stima_s: est.s, mezza_min_s: est.lo, mezza_max_s: est.hi, mezza_src: est.src, fc_facile: FC_EASY, scarico_ogni: 6 },
    S: { palestra, cardio, pasti, peso, recupero, note: L.raw.note.slice() },
    schede, piano,
    G: { m, w, letto: t ? t.getFullYear() + '-' + p2(t.getMonth() + 1) + '-' + p2(t.getDate()) + 'T' + p2(t.getHours()) + ':' + p2(t.getMinutes()) : oggi + 'T--:--' },
    impostazioni: { tema }
  };
}

/* ---------- Supabase (sola lettura) ---------- */
function extractRows(res) {
  let t = null; const p = res && res.payload;
  if (typeof p === 'string') t = p; else if (p && typeof p.result === 'string') t = p.result; else if (res && res.content && res.content[0] && typeof res.content[0].text === 'string') t = res.content[0].text;
  if (t == null) throw new Error('risposta vuota');
  if (/^\s*\{/.test(t)) { try { const o = JSON.parse(t); if (typeof o.result === 'string') t = o.result; } catch (e) { } }
  const mm = /<untrusted-data-[^>]*>\s*([\s\S]*?)\s*<\/untrusted-data-/.exec(t), body = mm ? mm[1] : t, a = body.indexOf('[');
  if (a < 0) throw new Error('formato inatteso'); return JSON.parse(body.slice(a, body.lastIndexOf(']') + 1));
}
function ingestG(rows) {
  let j = rows && rows[0] && rows[0].j; if (typeof j === 'string') j = JSON.parse(j); if (!j) throw new Error('nessun dato');
  const M = {}, key = { weight_body_mass: 'kg', body_fat_percentage: 'fat', lean_body_mass: 'lean', resting_heart_rate: 'rhr', sleep_analysis: 'sleep', step_count: 'steps', active_energy: 'act', dietary_energy: 'fkcal', protein: 'fp', carbohydrates: 'fc', total_fat: 'fg' };
  (j.m || []).forEach(x => { if (!/^\d{4}-\d{2}-\d{2}$/.test(String(x.d))) return; const k = key[x.n]; let v = numv(x.v); if (!k || v == null) return; const o = M[x.d] = M[x.d] || {};
    if (k === 'act') v = v / 4.184; o[k] = v; if (k === 'sleep') { o.deep = numv(x.deep); o.rem = numv(x.rem); } });
  (j.gd || []).forEach(x => { if (!/^\d{4}-\d{2}-\d{2}$/.test(String(x.d))) return; const o = M[x.d] = M[x.d] || {}; o.gapi = 1;
    const map = { steps: 'steps', rhr: 'rhr', stress: 'stress', bb: 'bb', bbmin: 'bbmin', ktot: 'ktot', kact: 'act' }; Object.keys(map).forEach(k => { const v = numv(x[k]); if (v != null) o[map[k]] = v; });
    const sl = numv(x.sl); if (sl) { o.sleep = sl / 3600; o.deep = numv(x.deep) != null ? numv(x.deep) / 3600 : o.deep; o.rem = numv(x.rem) != null ? numv(x.rem) / 3600 : o.rem; } });
  const GA = [], gaDays = {};
  (j.ga || []).forEach(a => { const s = String(a.s || '').replace(' ', 'T'); if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s)) return;
    const t = String(a.t || ''), n = /running|run/.test(t) ? 'Corsa' : /cycl|bik/.test(t) ? 'Bici' : /walk|hik/.test(t) ? 'Camminata' : (t === 'other' || /strength|fitness/.test(t)) ? 'Palestra' : String(a.n || t);
    GA.push({ id: 'ga' + String(a.id).replace(/[^0-9]/g, ''), n, s, du: numv(a.du), km: numv(a.km), fc: numv(a.fc), fcmax: numv(a.fcmax), kcal: numv(a.kcal) }); gaDays[s.slice(0, 10)] = 1; });
  const gaFirst = Object.keys(gaDays).sort()[0] || '9999', W = GA.slice();
  (j.w || []).forEach(w => { if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(String(w.s))) return; if (String(w.s).slice(0, 10) >= gaFirst) return;
    W.push({ id: String(w.id).replace(/[^A-Za-z0-9-]/g, ''), n: String(w.n || ''), s: w.s, du: numv(w.du), km: numv(w.km), fc: numv(w.fc), fcmax: numv(w.fcmax), kcal: numv(w.kcal) }); });
  W.sort((a, b) => a.s < b.s ? -1 : 1); L.M = M; L.W = W; L.gOk = true;
}
/* ---------- Diario Vetro: caricamento ---------- */
function applyDocs(rows) {
  const raw = {}; COLS.forEach(c => raw[c] = []); const OVR = {}, SCH = {}; let CFG = {};
  rows.forEach(r => { const d = r.data || {};
    if (COLS.indexOf(r.col) >= 0) { if (typeof d.data === 'string') raw[r.col].push(Object.assign({}, d, { id: r.id })); }
    else if (r.col === 'piano') OVR[r.id] = d; else if (r.col === 'schede') SCH[r.id] = d; else if (r.col === 'impostazioni' && r.id === 'obiettivi') CFG = Object.assign({}, d); });
  L.raw = raw; L.base = { palestra: raw.palestra, OVR }; L.OVR = OVR; L.SCH = SCH; L.CFG = CFG; COLS.forEach(c => L.loaded[c] = 1);
}
/* X = dati che il Diario attuale non legge: zone FC, VO2max, singoli alimenti, curva Body Battery, storico Strava */
const X = { act: {}, food: {}, day: {}, st: {}, priv: { attivita: [], record: [], tappe: [], fasi: [] } };
function applyPayload(j) {
  if (typeof j === 'string') j = JSON.parse(j);
  applyDocs(j.docs || []); ingestG([{ j }]);
  const seen = {}; L.W = L.W.filter(w => { const k = w.s + gType(w.n); if (seen[k]) return false; seen[k] = 1; return true; });
  X.act = {}; (j.ga || []).forEach(a => { X.act['ga' + String(a.id).replace(/[^0-9]/g, '')] = { z: (a.z || []).map(v => numv(v) || 0), vo2: numv(a.vo2), cad: numv(a.cad), el: numv(a.el), f1: numv(a.f1), f5: numv(a.f5) }; });
  X.food = {}; (j.fs || []).forEach(f => { X.food[f.d] = Array.isArray(f.e) ? f.e : []; });
  X.day = {}; (j.gd || []).forEach(g => { X.day[g.d] = { light: numv(g.light), awake: numv(g.awake), bbnow: numv(g.bbnow), curve: Array.isArray(g.curve) ? g.curve : null }; });
  X.st = j.st || {};
}
/* Unico punto che dipende da dove gira la pagina. Sola lettura: qui non si scrive nulla nel Diario. */
let mcpP = null;
async function loadPayload(manual) {
  if (!window.claude || typeof window.claude.use !== 'function') throw { code: 'nomcp' };
  const mcp = await (mcpP = mcpP || window.claude.use('mcp')); if (!mcp) { mcpP = null; throw { code: 'nomcp' }; }
  const cache = { staleTime: 2 * 60000, gcTime: 7 * 864e5 }; if (manual) cache.refresh = true;
  const res = await mcp.callTool(SB_SERVER, 'execute_sql', { project_id: SB_PROJECT, query: SB_SQL }, { cache });
  const rows = extractRows(res); applyPayload(rows[0].j); L.gAt = (res.cache && res.cache.storedAt) || Date.now();
}
async function loadPriv() { try { const r = await fetch('privato.json'); if (r.ok) X.priv = Object.assign(X.priv, await r.json()); } catch (e) { } }
function errText(c) {
  return { nomcp: 'Questa vista non può leggere i tuoi dati. Apri la pagina da claude.ai o dall\'app Claude con il tuo account.',
    needs_reauth: 'Il connettore Supabase va ricollegato da claude.ai, Impostazioni, Connettori.', server_not_connected: 'Aggiungi il connettore Supabase da claude.ai, Impostazioni, Connettori.',
    selection_required: 'Hai più connettori Supabase: scegli quale usare quando la pagina te lo chiede.', not_in_manifest: 'Serve il tuo consenso per leggere Supabase. Tocca Riprova e consenti.',
    approval_required: 'Serve il tuo consenso per leggere Supabase. Tocca Riprova e consenti.', server_unavailable: 'Supabase non risponde in questo momento. Riprova tra poco.' }[c] || 'Dati non raggiungibili ora (' + (c || 'formato inatteso') + ').';
}

/* Area di prova: le voci inserite qui stanno nella tabella vetro_docs, mai nel Diario vero.
   Una voce di prova copre quella vera solo finché quella vera non cambia (campo base). */
const PV = { items: {} };
const realKey = x => x ? JSON.stringify([!!x.saltato, (x.serie || []).map(s => [numv(s.rip), numv(s.kg)])]) : '';
const realEx = (d, n) => (L.base ? L.base.palestra : []).find(x => x.data === d && !x.riscaldamento && !x.prova && x.esercizio === n);
function applyProva() {
  if (!L.base) return; let pal = L.base.palestra.slice(); const ovr = Object.assign({}, L.base.OVR);
  Object.keys(PV.items).forEach(id => { const t = PV.items[id];
    if (t.col === 'piano') ovr[t.data] = Object.assign({}, ovr[t.data], { libera: !!t.libera });
    else if (t.col === 'palestra') { const r = realEx(t.data, t.esercizio); if (realKey(r) !== (t.base || '')) return; pal = pal.filter(x => x !== r); pal.push(Object.assign({}, t, { id, _t: 1 })); } });
  L.raw.palestra = pal; L.OVR = ovr;
}
/* Coda sul telefono: in palestra il segnale può mancare, le voci partono appena torna la rete. */
const coda = () => { try { return JSON.parse(ls('coda') || '{}') || {}; } catch (e) { return {}; } };
let flushP = null;
function invia() {
  return flushP = flushP || (async () => { try {
    for (const [id, v] of Object.entries(coda())) {
      const r = v ? await sb.from('vetro_docs').upsert({ id: 'prova/' + id, data: v, updated_at: new Date().toISOString() }) : await sb.from('vetro_docs').delete().eq('id', 'prova/' + id);
      if (r.error) throw r.error; const c = coda(); if (JSON.stringify(c[id]) === JSON.stringify(v)) { delete c[id]; ls('coda', JSON.stringify(c)); }
    } return !Object.keys(coda()).length; } catch (e) { console.error(e); return false; } finally { flushP = null; } })();
}
async function loadProva() {
  if (Object.keys(coda()).length) await invia();
  const { data, error } = await sb.from('vetro_docs').select('id,data').like('id', 'prova/%'); if (error) { console.error(error); return false; }
  const it = {}; data.forEach(r => it[r.id.slice(6)] = r.data); metti(it); return true;
}
function metti(it) { const c = coda(); for (const id in c) if (c[id]) it[id] = c[id]; else delete it[id]; PV.items = it; ls('prova', JSON.stringify(it)); }
/* true se la voce è arrivata sul server, false se resta in coda sul telefono */
async function saveProva(id, v) {
  if (v) PV.items[id] = v; else delete PV.items[id];
  const c = coda(); c[id] = v || null; ls('coda', JSON.stringify(c)); ls('prova', JSON.stringify(PV.items));
  await (flushP || 0); await invia(); return !(id in coda());
}

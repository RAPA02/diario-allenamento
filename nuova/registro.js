/* Scrittura nei dati veri del Diario (tabella diario_docs), nello stesso formato dell'app precedente.
   Ogni modifica entra subito nella copia locale (J) e nella coda sul telefono; dalla coda parte per il server appena c'è rete.
   Chiave: 'palestra/<id>' con la voce intera, 'piano/<data>' con { libera }; null = voce da eliminare. */
let J = null;
const RECENTI = {}; // voci inviate da poco: coprono una lettura partita prima dell'invio
const coda = () => { try { return JSON.parse(ls('invio') || '{}') || {}; } catch (e) { return {}; } };
const setCoda = c => ls('invio', JSON.stringify(c));
const nCoda = () => Object.keys(coda()).length;
/* un giorno del piano si scrive intero con { doc } (sposta, riposo) oppure solo nel campo libera */
const tabella = () => OSPITE ? 'vu_docs' : 'diario_docs';
const conLibera = (d, on) => { const o = Object.assign({}, d); if (on) o.libera = true; else delete o.libera; return o; };
function innesta(k, v) {
  const i = k.indexOf('/'), col = k.slice(0, i), id = k.slice(i + 1), docs = J.docs, x = docs.findIndex(r => r.col === col && r.id === id);
  const data = col === 'piano' ? 'doc' in v ? v.doc : conLibera(x < 0 ? {} : docs[x].data, v.libera) : v;
  if (!data || !Object.keys(data).length) { if (x >= 0) docs.splice(x, 1); } else if (x < 0) docs.push({ col, id, data }); else docs[x] = { col, id, data };
}
/* dati appena letti (o copia locale) + modifiche non ancora comprese nella lettura */
function adotta(j, inizio) {
  J = typeof j === 'string' ? JSON.parse(j) : j; J.docs = J.docs || [];
  for (const k in RECENTI) if (RECENTI[k].t >= inizio) innesta(k, RECENTI[k].v); else delete RECENTI[k];
  const c = coda(); for (const k in c) innesta(k, c[k]);
  applyPayload(J); salvaCopia();
}
const salvaCopia = () => ls('dati', JSON.stringify({ t: L.gAt, j: J }));
async function spedisci(k, v) {
  const i = k.indexOf('/'), col = k.slice(0, i), id = k.slice(i + 1), T = () => sb.from(tabella()); let data = v;
  if (col === 'piano' && 'doc' in v) data = v.doc;
  else if (col === 'piano') { // si cambia solo "libera": il resto del piano resta quello che c'è ora sul server
    const r = await T().select('data').eq('col', col).eq('id', id).maybeSingle(); if (r.error) throw r.error;
    data = conLibera(r.data && r.data.data, v.libera); if (!Object.keys(data).length) data = null;
  }
  const r = data ? await T().upsert({ col, id, data }) : await T().delete().eq('col', col).eq('id', id); if (r.error) throw r.error;
}
let flushP = null;
function invia() {
  return flushP = flushP || (async () => {
    for (const [k, v] of Object.entries(coda())) try {
      await spedisci(k, v); RECENTI[k] = { v, t: Date.now() };
      const c = coda(); if (JSON.stringify(c[k]) === JSON.stringify(v)) { delete c[k]; setCoda(c); }
    } catch (e) { console.error(e); }
    flushP = null; return !nCoda();
  })();
}
/* true se tutto è arrivato sul server, false se qualcosa resta in coda sul telefono */
async function registra(l) {
  const c = coda(); l.forEach(([k, v]) => { if (v && 'libera' in v && k.startsWith('piano/') && c[k] && 'doc' in c[k]) v = { doc: conLibera(c[k].doc, v.libera) }; c[k] = v; innesta(k, v); }); setCoda(c); applyPayload(J); salvaCopia(); rifai();
  await (flushP || 0); await invia(); if (ui.ready && !document.body.classList.contains('open')) render(false);
  return !l.some(([k]) => k in coda());
}

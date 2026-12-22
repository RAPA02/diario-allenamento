/* Area di prova: le voci inserite qui stanno nel database di questa pagina, mai nel Diario vero.
   Una voce di prova copre quella vera solo finché quella vera non cambia (campo base). */
const PV = { items: {}, db: null, wait: 0, off: false };
const realKey = x => x ? JSON.stringify([!!x.saltato, (x.serie || []).map(s => [numv(s.rip), numv(s.kg)])]) : '';
const realEx = (d, n) => (L.base ? L.base.palestra : []).find(x => x.data === d && !x.riscaldamento && !x.prova && x.esercizio === n);
function applyProva() {
  if (!L.base) return; let pal = L.base.palestra.slice(); const ovr = Object.assign({}, L.base.OVR);
  Object.keys(PV.items).forEach(id => { const t = PV.items[id];
    if (t.col === 'piano') ovr[t.data] = Object.assign({}, ovr[t.data], { libera: !!t.libera });
    else if (t.col === 'palestra') { const r = realEx(t.data, t.esercizio); if (realKey(r) !== (t.base || '')) return; pal = pal.filter(x => x !== r); pal.push(Object.assign({}, t, { id, _t: 1 })); } });
  L.raw.palestra = pal; L.OVR = ovr;
}
async function loadProva() {
  try { PV.db = PV.db || (window.claude && await window.claude.use('db')); if (!PV.db) throw 0; const s = await PV.db.collection('prova').get(); PV.off = false;
    if (!PV.wait) { const it = {}; s.docs.forEach(d => it[d.id] = Object.assign({}, d.data())); PV.items = it; }
    return true; } catch (e) { if (e) console.error(e); PV.off = true; return false; }
}
/* restituisce false se la voce resta solo in questa schermata */
async function saveProva(id, v) {
  if (v) PV.items[id] = v; else delete PV.items[id];
  if (!PV.db) return false; PV.wait++;
  try { const r = PV.db.doc('prova/' + id); await (v ? r.set(v) : r.delete()); return true; } catch (e) { console.error(e); return false; } finally { PV.wait--; }
}

/* Accesso e lettura dei dati. Le scritture stanno in registro.js. */
const sb = window.supabase.createClient('https://gzzkvdmijxizoohasquo.supabase.co', 'sb_publishable_nn-QvRTenbao7CNgTNBzEQ_Ab0Xvl1p', { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'vetro-auth', detectSessionInUrl: false } });
let acceso = false;
async function loadPayload() {
  if (nCoda()) await invia(); const inizio = Date.now();
  if (!ls('ruolo')) { const r = await sb.rpc('vu_attivo'); if (r.error) throw r.error; ls('ruolo', r.data ? 'ospite' : 'proprietario'); OSPITE = !!r.data; }
  const { data, error } = await sb.rpc(OSPITE ? 'vu_sync' : 'vetro_sync');
  /* accesso negato: il ruolo salvato può essere vecchio, al prossimo tentativo si richiede */
  if (error) { if (error.code === '42501') try { localStorage.removeItem('vetro-ruolo'); } catch (e) { } throw error; }
  L.gAt = Date.now(); adotta(data, inizio);
  if (!OSPITE && !X.priv.attivita.length) await loadPriv();
}
/* storico Strava, record e tappe: riga privata, le attività sono righe "aammgg,tipo,min,km,fc,dislivello" */
function mettiPriv(d) {
  const T = { a: 'altro', b: 'bici', w: 'cammino', c: 'corsa', p: 'palestra' }, n = v => v ? +v : null;
  X.priv = { record: d.record || [], tappe: d.tappe || [], fasi: d.fasi || [], attivita: d.csv.split(';').map(r => { const [g, t, m, km, fc, el] = r.split(','); return { d: '20' + g.slice(0, 2) + '-' + g.slice(2, 4) + '-' + g.slice(4), t: T[t], min: +m, km: n(km), fc: n(fc), el: n(el) }; }) };
}
async function loadPriv() { const { data } = await sb.from('vetro_docs').select('data').eq('id', 'privato').maybeSingle(); if (data) { mettiPriv(data.data); ls('priv', JSON.stringify(data.data)); } }
function daCache() {
  OSPITE = ls('ruolo') === 'ospite';
  try { const c = JSON.parse(ls('dati') || 'null'); if (!c) return false; const p = JSON.parse(ls('priv') || 'null'); if (p) mettiPriv(p); L.gAt = c.t; adotta(c.j, Date.now()); return true; } catch (e) { console.error(e); return false; }
}
function errText(e) {
  if (!navigator.onLine) return 'Sei offline. Riprova con la rete.';
  if (e && e.code === '42501') return 'Questo account non è quello del Diario. Esci ed entra con il tuo.';
  return 'Dati non raggiungibili ora. Riprova tra poco.';
}
function mostraLogin(on) { $('#login').hidden = !on; document.body.classList.toggle('fuori', on); }
/* su questo telefono è entrato un altro account: via le copie di quello di prima */
function chiEntra(s) {
  const u = s.user.id, p = ls('chi'); if (p && p !== u) { CHIAVI.forEach(k => { try { localStorage.removeItem('vetro-' + k); } catch (e) { } }); ls('chi', u); location.reload(); return false; }
  ls('chi', u); return true;
}
const CHIAVI = ['dati', 'priv', 'invio', 'prova', 'coda', 'ruolo', 'bozza', 'chi', 'chiave'];
async function entra() {
  sb.auth.onAuthStateChange((ev, s) => setTimeout(() => {
    if (ev === 'SIGNED_IN' && s && !acceso) { if (!chiEntra(s)) return; acceso = true; mostraLogin(false); load(false); } else if (ev === 'SIGNED_OUT') { acceso = false; mostraLogin(true); }
  }, 0));
  const { data, error } = await sb.auth.getSession();
  if (data && data.session) { if (!acceso && chiEntra(data.session)) { acceso = true; mostraLogin(false); load(false); } }
  else if (!error || !ui.ready) mostraLogin(true);
}
async function esci() {
  // mai uscire con serie non ancora salvate: la coda sta solo su questo telefono
  if (nCoda() && !await invia()) { closeSheet(); toast('Ci sono serie non ancora inviate: esci quando torna la rete'); return; }
  try { await sb.auth.signOut({ scope: 'local' }); } catch (e) { } CHIAVI.forEach(k => { try { localStorage.removeItem('vetro-' + k); } catch (e) { } }); location.reload(); }
document.querySelector('#login form').addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, b = f.querySelector('button'), m = document.querySelector('#lg-msg'); b.disabled = true; m.textContent = '';
  const { error } = await sb.auth.signInWithPassword({ email: f.email.value.trim(), password: f.password.value }); b.disabled = false;
  if (error) m.textContent = /invalid/i.test(error.message) ? 'Email o password errate.' : !navigator.onLine ? 'Sei offline: serve la rete per entrare.' : 'Accesso non riuscito. Riprova tra poco.'; else f.password.value = '';
});
if ('serviceWorker' in navigator) {
  const c0 = navigator.serviceWorker.controller; let fatto1 = false;
  addEventListener('load', () => navigator.serviceWorker.register('sw.js', { scope: './' }).catch(e => console.error(e)));
  /* versione nuova: si ricarica da sola, ma mai con un pannello aperto */
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (c0 && c0.scriptURL.includes('/nuova/') && !fatto1 && !document.body.classList.contains('open')) { fatto1 = true; location.reload(); } });
}

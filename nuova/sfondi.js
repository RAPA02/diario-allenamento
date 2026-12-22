// Sfondi disegnati: SVG generati, tutti i colori dipendono da --hu e --ka (colore del tema)
const Sfondi = (() => {
  const col = (l, c, h = 0, a = 1) => `oklch(${l} calc(${c}*var(--ka)) calc(var(--hu) + ${h})/${a})`;
  const seme = s => { let t = s; return () => { t = t + 0x6D2B79F5 | 0; let r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296; }; };
  const stop = (o, c) => `<stop offset="${o}" style="stop-color:${c}"/>`;
  const lin = (id, st, v = 'x1="0" y1="0" x2="0" y2="1"') => `<linearGradient id="${id}" ${v}>${st.map(s => stop(...s)).join('')}</linearGradient>`;
  const rad = (id, st, v = '') => `<radialGradient id="${id}" ${v}>${st.map(s => stop(...s)).join('')}</radialGradient>`;
  const f1 = n => n.toFixed(1);
  // profilo di montagna: spezzata frattale
  const cresta = (r, n, amp, ruv) => { let a = [r() * .6, r() * .6]; let k = 1; for (let i = 0; i < n; i++) { const b = []; for (let j = 0; j < a.length - 1; j++) b.push(a[j], (a[j] + a[j + 1]) / 2 + (r() - .5) * k); b.push(a[a.length - 1]); a = b; k *= ruv; } const m = Math.min(...a), M = Math.max(...a); return a.map(v => (v - m) / (M - m) * amp); };
  const rumore = s => { const g = {}, r = seme(s), v = (x, y) => g[x + ',' + y] ??= r(), t = u => u * u * (3 - 2 * u); for (let y = -1; y < 40; y++) for (let x = -1; x < 40; x++) v(x, y); return (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = t(x - i), b = t(y - j); return (v(i, j) * (1 - a) + v(i + 1, j) * a) * (1 - b) + (v(i, j + 1) * (1 - a) + v(i + 1, j + 1) * a) * b; }; };
  const D = {
    creste(W, H) {
      const L = W > H, r = seme(L ? 41 : 23), N = 6; let d = '', g = '';
      const sx = W * .72, sy = H * (L ? .17 : .25), R = Math.min(W, H) * .16;
      for (let i = 0; i < N; i++) {
        const t = i / (N - 1), y0 = H * (.40 + .125 * i), amp = H * (.17 - .012 * i) * (L ? 1.15 : .8), p = cresta(r, 7, amp, .52), n = p.length - 1;
        d += `<path fill="url(#cr${i})" d="M0 ${H}` + p.map((v, j) => `L${f1(W * j / n)} ${f1(y0 - v)}`).join('') + `L${W} ${H}Z"/>`;
        g += `<linearGradient id="cr${i}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${f1(y0 - amp)}" y2="${f1(y0 + H * .2)}">${stop(0, col(f1(5.0 - 3.3 * t) / 10, .075 + .015 * t, 8 - 10 * t))}${stop(1, col((6.0 - 3.6 * t) / 10, .07, 14 - 10 * t))}</linearGradient>`;
      }
      return `<defs>${lin('cs', [[0, col(.33, .075, 6)], [.35, col(.47, .085, 8)], [.55, col(.66, .07, 18)], [1, col(.6, .07, 18)]])}${rad('ca', [[0, col(.86, .05, 30, .75)], [.35, col(.76, .06, 26, .28)], [1, col(.7, .06, 26, 0)]])}${g}</defs><rect width="${W}" height="${H}" fill="url(#cs)"/><circle cx="${sx}" cy="${sy}" r="${R * 3}" fill="url(#ca)"/><circle cx="${sx}" cy="${sy}" r="${R * .42}" style="fill:${col(.93, .035, 30, .9)}"/>${d}`;
    },
    livello(W, H) {
      const L = W > H;
      const q = rumore(7), sc = 300, f = (x, y) => q(x / sc + 3, y / sc + 3) * .72 + q(x / sc * 2.1 + 9, y / sc * 2.1 + 5) * .23 + q(x / sc * 4.3, y / sc * 4.3 + 12) * .05;
      const s = 9, nx = Math.ceil(W / s) + 1, ny = Math.ceil(H / s) + 1, F = []; for (let j = 0; j <= ny; j++) { F.push([]); for (let i = 0; i <= nx; i++) F[j].push(f(i * s, j * s)); }
      let out = '';
      for (let k = 0; k < 24; k++) {
        const z = .14 + k * .032; let d = '';
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
          const a = F[j][i], b = F[j][i + 1], c = F[j + 1][i + 1], e = F[j + 1][i], x = i * s, y = j * s, p = [];
          if (a > z !== b > z) p.push([x + s * (z - a) / (b - a), y]); if (b > z !== c > z) p.push([x + s, y + s * (z - b) / (c - b)]);
          if (e > z !== c > z) p.push([x + s * (z - e) / (c - e), y + s]); if (a > z !== e > z) p.push([x, y + s * (z - a) / (e - a)]);
          for (let m = 0; m + 1 < p.length; m += 2) d += `M${f1(p[m][0])} ${f1(p[m][1])}L${f1(p[m + 1][0])} ${f1(p[m + 1][1])}`;
        }
        const for4 = k % 4 === 0; out += `<path d="${d}" style="stroke:${col(.86, .06, 10, for4 ? .5 : .24)};stroke-width:${for4 ? 1.7 : 1}"/>`;
      }
      return `<defs>${rad('ve', [[0, col(.40, .07, 4, .92)], [.6, col(.40, .07, 4, .74)], [1, col(.40, .07, 4, 0)]])}${lin('ls', [[0, col(.42, .085, 8)], [.5, col(.35, .075, 0)], [1, col(.23, .05, -4)]])}${rad('la', [[0, col(.58, .11, 14, .8)], [1, col(.5, .1, 14, 0)]])}</defs><rect width="${W}" height="${H}" fill="url(#ls)"/><ellipse cx="${W * .9}" cy="${H * .42}" rx="${W * .7}" ry="${H * .33}" fill="url(#la)"/><g fill="none" stroke-linecap="round">${out}</g><ellipse cx="${W * (L ? .2 : .3)}" cy="${H * .04}" rx="${W * (L ? .42 : .95)}" ry="${H * (L ? .24 : .2)}" fill="url(#ve)"/>`;
    },
    pista(W, H) {
      const L = W > H, cx = L ? W * .30 : -W * .38, cy = L ? H * 1.32 : H * .80, r0 = L ? H * .62 : W * .62, w = L ? H * .118 : W * .165; let o = '';
      for (let i = 8; i >= 0; i--) o += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r0 + w * i)}" style="fill:${i ? col(.335 + (i % 2) * .022 + i * .008, .092, i % 2 ? 4 : 0) : col(.25, .055, -10)};stroke:${col(.94, .02, 0, .72)};stroke-width:${L ? 3 : 2.4}"/>`;
      let n = ''; const a0 = L ? -1.12 : -.62;
      for (let i = 1; i <= 8; i++) { const rr = r0 + w * (i - .5), x = cx + rr * Math.cos(a0), y = cy + rr * Math.sin(a0); n += `<text x="0" y="0" transform="translate(${f1(x)} ${f1(y)}) rotate(${f1((a0 * 180 / Math.PI))})" text-anchor="middle" dominant-baseline="central" style="font:700 ${f1(w * .5)}px Manrope;fill:${col(.95, .02, 0, .5)}">${i}</text>`; }
      const l1 = a0 - .1, c = Math.cos(l1), s = Math.sin(l1), lg = `<path d="M${f1(cx + r0 * c)} ${f1(cy + r0 * s)}L${f1(cx + (r0 + w * 8) * c)} ${f1(cy + (r0 + w * 8) * s)}" style="stroke:${col(.95, .02, 0, .8)};stroke-width:${L ? 6 : 5}"/>`;
      return `<defs>${rad('ve', [[0, col(.31, .07, 4, .92)], [.6, col(.31, .07, 4, .74)], [1, col(.31, .07, 4, 0)]])}${lin('pl', [[0, col(.2, .05, 0, .55)], [.35, col(.3, .06, 0, 0)], [1, col(.14, .03, 0, .6)]])}${rad('pa', [[0, col(.75, .1, 14, .34)], [1, col(.6, .1, 14, 0)]])}</defs><rect width="${W}" height="${H}" style="fill:${col(.28, .062, -8)}"/>${o}${lg}${n}<ellipse cx="${W * .85}" cy="${H * .3}" rx="${W * .7}" ry="${H * .4}" fill="url(#pa)"/><rect width="${W}" height="${H}" fill="url(#pl)"/><ellipse cx="${W * (L ? .2 : .3)}" cy="${H * .04}" rx="${W * (L ? .42 : .95)}" ry="${H * (L ? .24 : .2)}" fill="url(#ve)"/>`;
    },
    aurora(W, H) {
      const L = W > H, r = seme(12); let st = '', g = '', t = '';
      for (let i = 0; i < (L ? 150 : 90); i++) st += `<circle cx="${f1(r() * W)}" cy="${f1(r() * H * .7)}" r="${f1(.4 + r() * r() * 1.3)}" style="fill:rgba(255,255,255,${(.25 + r() * .6).toFixed(2)})"/>`;
      const tende = [[.44, .30, 24, .62, 1.1, 0], [.60, .34, -22, .5, .8, 2.2], [.36, .2, 60, .34, 1.5, 4]];
      tende.forEach(([y, h, hu, a, fr, ph], k) => {
        g += lin('au' + k, [[0, col(.72, .13, hu, 0)], [.55, col(.72, .14, hu, a * .45)], [.88, col(.82, .13, hu * .6, a)], [1, col(.8, .12, hu * .6, 0)]]);
        const n = L ? 230 : 110, q = rumore(30 + k); let s = '';
        for (let i = 0; i < n; i++) { const u = i / n, x = u * W * 1.1 - W * .05 + Math.sin(u * 9 * fr + ph) * W * .035, yy = H * (y + .075 * Math.sin(u * 5.2 * fr + ph) + .03 * Math.sin(u * 13 * fr + ph)), hh = H * h * (.55 + .75 * q(u * 16, 1)), op = .16 + .5 * q(u * 24, 3); s += `<rect x="${f1(x)}" y="${f1(yy - hh)}" width="${f1(W / n * 4.2)}" height="${f1(hh)}" fill="url(#au${k})" opacity="${op.toFixed(2)}"/>`; }
        t += `<g>${s}</g>`;
      });
      const m = (y, a, c, s) => { const p = cresta(seme(s), 7, H * a, .5), n = p.length - 1; return `<path style="fill:${c}" d="M0 ${H}` + p.map((v, j) => `L${f1(W * j / n)} ${f1(H * y - v)}`).join('') + `L${W} ${H}Z"/>`; };
      return `<defs>${lin('as', [[0, col(.19, .05, 6)], [.5, col(.31, .075, 2)], [.8, col(.4, .08, -6)], [1, col(.2, .04, 0)]])}${g}</defs><rect width="${W}" height="${H}" fill="url(#as)"/>${st}${t}${m(.80, .13, col(.24, .05, 0), 5)}${m(.90, .11, col(.16, .035, 0), 77)}`;
    }
  };
  let n = 0;
  // gli id dei gradienti sono resi unici: lo stesso disegno può stare nello sfondo e nelle miniature
  const svg = (k, W, H) => { const u = '-' + n++; return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" aria-hidden="true">${D[k](W, H).replace(/id="(\w+)"/g, `id="$1${u}"`).replace(/url\(#(\w+)\)/g, `url(#$1${u})`)}</svg>`; };
  return { ha: k => k in D, svg };
})();

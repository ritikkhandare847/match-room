/* Calculation: page aur test dono isi file ko use karte hain */
const Core = (() => {
  const sig = z => 1 / (1 + Math.exp(-z)), logit = p => Math.log(p / (1 - p));
  const Phi = x => { const t = 1 / (1 + .2316419 * Math.abs(x)), d = .3989423 * Math.exp(-x * x / 2), p = d * t * (.3193815 + t * (-.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p };
  const inv = p => { let a = -5, b = 5; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; Phi(m) < p ? a = m : b = m } return a };
  const TOP = { ODI: 7, T20I: 7, TEST: 7 }, BMIN = { ODI: .42, T20I: .3, TEST: .9 };
  const canBowl = (p, f) => p.ws >= BMIN[f] && ((p.bowl && p.bowl.b / p.bowl.i >= 9) || (!p.bowl && p.bg && p.bs < 13));
  function pickXI(T, f, out = [], inn = [], fixed) {
    if (fixed && fixed.length === 11) return T.pl.filter(p => fixed.includes(p.id));
    const s = p => p.xw + (p.c ? 9 : 0) + (inn.includes(p.id) ? 20 : 0) + (p.bs / 40 + p.ws / (f === 'TEST' ? 3 : 1.2)) * .5;
    const pool = T.pl.filter(p => !out.includes(p.id)).sort((a, b) => s(b) - s(a)), xi = pool.slice(0, 11), rest = pool.slice(11);
    const wk = p => p.wk, noKeeperInfo = !T.pl.some(wk);
    const swap = (need, ok) => { for (let g = 0; g < 6 && !need(); g++) { const c = rest.find(ok); if (!c) break; const v = [...xi].reverse().find(p => !ok(p) && !p.c && !inn.includes(p.id) && !(p.wk && xi.filter(wk).length < 2)); if (!v) break; xi[xi.indexOf(v)] = c; rest.splice(rest.indexOf(c), 1) } };
    if (!noKeeperInfo) swap(() => xi.some(wk), wk);
    swap(() => xi.filter(p => canBowl(p, f)).length >= 5, p => canBowl(p, f));
    return xi;
  }
  const topBat = xi => [...xi].sort((a, b) => b.bs - a.bs), topBowl = (xi, f) => [...xi].sort((a, b) => b.ws - a.ws).filter(p => f === undefined || p.bg || p.bowl);
  const sum = (a, k) => a.reduce((s, p) => s + p[k], 0);
  function win(d, xa, xb, wet = 0) {
    const f = d.fmt, w = d.model.coef, x = d.x, B = xi => sum(topBat(xi).slice(0, 7), 'bs'), W = xi => sum(topBowl(xi).slice(0, 5), 'ws');
    const parts = { elo: w.elo * x.elo, bat: w.bat * Math.log(B(xa) / B(xb)), bowl: w.bowl * Math.log(W(xa) / W(xb)), home: w.home * x.home, venue: w.venue * x.venue, h2h: w.h2h * x.h2h };
    let z = Object.values(parts).reduce((a, b) => a + b, 0) * (1 - Math.min(.25, wet)); const dr = d.draw || 0, k = (1 - dr);
    return { a: sig(z) * k, b: sig(-z) * k, draw: dr, z, parts, aBat: sig(z + w.first) * k, aChase: sig(z - w.first) * k };
  }
  /* is gend / is over mein out hone ka chance */
  function outP(d, bt, bw, ph) {
    const L = d.lg.map(x => x[0]), La = (L[0] + L[1] + L[2]) / 3, t = (a, i) => a[0][i] + a[1][i] + a[2][i];
    const rb = (t(bt.bp, 2) + 60 * La * 1.5) / (t(bt.bp, 0) + 60), rw = (t(bw.wp, 2) + 90 * La * .9) / (t(bw.wp, 0) + 90);
    const b = (bt.bp[ph][2] + 120 * L[ph] * rb / La) / (bt.bp[ph][0] + 120), w = (bw.wp[ph][2] + 120 * L[ph] * rw / La) / (bw.wp[ph][0] + 120);
    const v = bt.vt && bt.vt[bw.bg], ty = v ? ((v[2] + 120 * rb) / (v[0] + 120)) / rb : 1, m = d.mu[bt.id + '-' + bw.id] || [0, 0, 0, 0, 0, 0], K = d.fmt === 'TEST' ? 200 : 100;
    const p0 = Math.min(.3, Math.max(.004, L[ph] * (b * w / L[ph] * ty / L[ph]) ** .7)), p = (m[2] + K * p0) / (m[0] + K);
    return { ball: p, over: 1 - (1 - p) ** 6, m, thin: m[0] < 30, type: v };
  }
  const phase = (f, over) => f === 'ODI' ? (over < 10 ? 0 : over < 40 ? 1 : 2) : f === 'TEST' ? (over < 30 ? 0 : over < 80 ? 1 : 2) : (over < 6 ? 0 : over < 15 ? 1 : 2);
  const at = (T, balls, w) => { w = Math.min(9, w); const o = Math.max(0, balls) / 6, i = Math.floor(o), g = o - i, j = Math.min(T.length - 1, i + 1); return T[i][w] * (1 - g) + T[j][w] * g };
  /* pre = batting-first team ke match se pehle ke chances. return: usi team ke abhi ke chances */
  function live(d, pre, s) {
    if (!d.lt) return null; const N = d.fmt === 'ODI' ? 300 : 120, { mean, sd } = d.lt, left = N - s.balls, z0 = inv(Math.min(.97, Math.max(.03, pre)));
    if (s.inn === 1) { const rem = (left + N) / (2 * N), w = s.wk, proj = w > 9 ? s.runs : s.runs + at(mean, left, w), sr = w > 9 ? 0 : at(sd, left, w); return { p: Phi((proj - mean[N / 6][0] * 1.10) / Math.hypot(sr, sd[N / 6][0] * .72) + z0 * Math.sqrt(rem)), proj } }
    const need = s.target - s.runs; if (need <= 0) return { p: .001, need, left }; if (left <= 0 || s.wk > 9) return { p: .999, need, left };
    const q = Phi(-(at(mean, left, s.wk) - need + .5 + at(mean, left, s.wk) * .04) / Math.max(4, at(sd, left, s.wk) * .92) + z0 * Math.sqrt(left / (2 * N)));
    return { p: Math.min(.995, Math.max(.005, q)), need, left };
  }
  /* naya live model: ground ka normal score, bache hue batsman aur match se pehle ka chance. Har over ka apna wazan */
  function live2(d, pre, s, rq = 0, par = d.lv.par) {
    const N = d.fmt === 'ODI' ? 300 : 120, { mean, sd } = d.lt, V = d.lv, S0 = sd[N / 6][0], over = s.inn === 1 && s.wk > 9, balls = over ? N : Math.min(N, s.balls), left = N - balls, P = logit(Math.min(.97, Math.max(.03, pre)));
    const go = (C, x) => { const i = Math.max(0, Math.min(C.length - 1, Math.round(balls / 6) - 1)), c = C[i]; return Math.min(.995, Math.max(.005, sig(x.reduce((a, v, j) => a + v * c[j], c[4])))) };
    if (s.inn === 1) { const proj = s.runs + (over ? 0 : at(mean, left, s.wk) * par / V.base), z = (proj - par) / S0; return { p: go(V.c1, [P, z, rq * left / N, z * balls / N]), proj } }
    const need = s.target - s.runs; if (need <= 0) return { p: .001, need, left }; if (left <= 0 || s.wk > 9) return { p: .999, need, left };
    return { p: go(V.c2, [P * Math.sqrt(left / N), (need - at(mean, left, s.wk) * par / V.base) / Math.max(3, at(sd, left, s.wk)), rq * left / N, need * 6 / left / (par / (N / 6)) - 1]), need, left };
  }
  /* Test match: purane Test par sikha hua model. pre = match se pehle ka z (A ke paksh mein), A = pehle batting wali team */
  function liveTest(tl, pre, s) {
    const T = tl.rem, { inn, batA, ra, rb } = s; let M = ra - rb + (batA ? 1 : -1) * T[inn - 1][Math.min(10, s.wk)];
    for (let i = inn; i < 4; i++) M += T[i][0] * (i % 2 ? -1 : 1);
    const wr = 10 - Math.min(10, s.wk) + 10 * (4 - inn), cl = (v, a, b) => Math.min(b, Math.max(a, v)), x = cl(M / Math.sqrt(wr + 1.5) / 12, -4, 4), sl = cl((Math.max(0, 2700 - s.balls) - wr * 58) / 600, -2, 2.5), ax = Math.abs(x), f = [x, x ** 3 / 10, sl, Math.min(sl, 0), ax, ax * sl, x * sl, wr / 40], e = tl.w.map((w, k) => tl.b[k] + w.reduce((a, c, i) => a + c * f[i], 0) + (k === 0 ? .5 : k === 2 ? -.5 : 0) * pre * wr / 40 * .7), m = Math.max(...e), q = e.map(v => Math.exp(v - m)), t = q[0] + q[1] + q[2];
    return { a: q[0] / t, draw: q[1] / t, b: q[2] / t };
  }
  /* Top 5 ka live hisaab: ab tak jo kiya + aage jitna karne ki ummeed. Purane ODI, T20I aur Test (2018-2023) par seekha, 2024-2026 par jaancha.
     c: start = is team ki (batting/bowling) kitni innings shuru hui, live = abhi chal rahi hai, balls, wk, fin = match khatam, per[id] = {v: ab tak ke run/wicket, app: aa chuka, out, b: phenki hui gend} */
  const TL = { ODI: [60, 30, .2], T20I: [10, 28, .2], TEST: [1.8, 1.2, .7, .3, .3] };
  function liveTop(f, pl, r, c) {
    const P = TL[f], N = f === 'ODI' ? 300 : 120, bat = r === 'bat', ge = (l, n) => { let s = 0, t = Math.exp(-l); for (let i = 0; i < n; i++) { s += t; t *= l / (i + 1) } return Math.max(0, 1 - s) };
    const nx = pl.filter(p => !c.per[p.id]?.app).sort((a, b) => b.bs - a.bs), L = Math.max(0, N - c.balls);
    return pl.map(p => { const x = c.per[p.id] || { v: 0, b: 0 }, e = bat ? p.bs : p.ws; let a = 0;
      if (!c.fin) {
        if (f === 'TEST') { const q = e / 1.75, fut = Math.max(0, 2 - c.start) * q * (bat ? P[2] : P[4]); a = fut + (c.live ? bat ? x.out ? 0 : q * (x.app ? P[0] : P[1]) : q * P[3] * (10 - c.wk) / 10 : 0) }
        else if (!c.start) a = e;
        else if (c.live) {
          if (bat) { if (x.app) a = x.out ? 0 : e * (1 - Math.exp(-L / P[0])) * 1.15; else { const n = nx.indexOf(p) + 1, l = L / P[1]; a = e * ge(l, n) * (1 - Math.exp(-L * Math.max(.1, 1 - n / (l + 1)) / P[0])) } }
          else { const Q = N / 5, q = Math.min(Q, p.bowl ? p.bowl.b / Math.max(1, p.bowl.i) : 0) || 6, d = x.b || 0; a = e * P[2] * Math.max(0, Math.min(Q - d, L / 2, Math.max(q - d, d > 0 ? Q - d : 0))) / Math.max(12, q) }
        }
      }
      return { p, x, add: a, e: x.v + a } }).sort((a, b) => b.e - a.e || (bat ? b.p.bs - a.p.bs : b.p.ws - a.p.ws));
  }
  return { live2, liveTop, liveTest, sig, logit, pickXI, topBat, topBowl, canBowl, win, outP, phase, live };
})();
if (typeof module !== 'undefined') module.exports = Core;

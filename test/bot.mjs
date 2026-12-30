// Plays a whole campaign the way a decent player would: node test/bot.mjs [seed] [quiet] [nights]
import { G } from './load.mjs';
const { NODES, NODE, CARS, REGIONS, LAST, PROPS, costOf, wagonsOf, freight, trainStats, createRun, vrng, num } = G;
const seed = +process.argv[2] || 1, quiet = process.argv[3] === 'q', nights = +process.argv[4] || 1, rnd = vrng(seed * 977);
const sv = { res: {}, up: {}, train: ['repeater'], region: 0, stage: REGIONS.map(() => 4), lit: REGIONS.map(() => 0), lv: 0 }, lv = id => sv.up[id] || 0;
const ok = n => { if (!n.req) return true; const [a, b] = n.req.split(':'); return lv(a) >= +b; };
export function order(train) { // hill climb on the number the yard shows
  let T = train.slice(), b = trainStats(sv, T).dps; for (let i = 0; i < 60; i++) { const a = rnd() * T.length | 0, c = rnd() * T.length | 0, U = T.slice(); [U[a], U[c]] = [U[c], U[a]]; const d = trainStats(sv, U).dps; if (d >= b) { b = d; T = U; } } return T;
}
function fillTrain() { const own = []; for (const k in CARS) for (let i = 0; i < NODE['car_' + k].val(lv('car_' + k)); i++) own.push(k); const n = wagonsOf(sv.up); if (own.length <= n) { sv.train = order(own); return; } let best = null, bd = 0; for (let t = 0; t < 14; t++) { const o = own.slice().sort(() => rnd() - .5), T = order(o.slice(0, n)), d = trainStats(sv, T).dps; if (d > bd) { bd = d; best = T; } } sv.train = best; }
function shop() { const got = []; for (let g = 0; g < 40; g++) {
  const c = NODES.filter(n => ok(n) && lv(n.id) < n.max && !(n.of && !sv.train.includes(n.of))).map(n => { const c = costOf(n, lv(n.id)); return [n, c, Math.max(...Object.keys(c).map(k => c[k] / Math.max(1e-9, sv.res[k] || 0)))]; }).filter(q => q[2] <= 1).map(q => [...q, q[2] * (q[0].slot ? .1 : q[0].car ? .35 : ['tank', 'dmg', 'loot'].includes(q[0].id) ? .5 : 1) * (.7 + rnd() * .6)]).sort((a, b) => a[3] - b[3]);
  if (!c.length) break; const [n, cost] = c[0]; for (const k in cost) sv.res[k] -= cost[k]; sv.up[n.id] = lv(n.id) + 1; got.push(n.id); fillTrain(); } return got; }
const nofinds = process.env.NOFINDS; // events happen, but the bot does not go for them
export function ride(o, dt = 1 / 30, cap = 1500) {
  const S = createRun(o); let aim = 0, tick = 0, worst = 0; const B = S.beacon, dps = S.st.dps; let press = 0;
  while (S.phase !== 'over' && S.phase !== 'won' && S.t < cap) {
    if (tick-- <= 0) { tick = 12; const L = S.loco, h = S.head || L, dB = Math.hypot(B.x - L.x, B.y - L.y); let bs = -1e9; const go = !B.lit && S.fuel > dB / S.st.speed * 1.1 && (o.go || B.hp / dps < 90); // o.go: nothing left to buy, so try anyway
      if (go || dB < 330 && !B.lit) press = 1; const T = S.finds.filter(f => !f.done && !f.woken && !(f.k === 'nest' && S.fuel < 14)).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y))[0]; for (let i = -4; i <= 4; i++) { const a = h.a + i * .38; let s = -Math.abs(i) * .15 + rnd() * .3; const x = h.x + Math.cos(a) * 110, y = h.y + Math.sin(a) * 110; let n = 0; S.each(x, y, 62, p => { const P = PROPS[p.k]; let v = 0; for (const k in P.loot) v += P.loot[k]; s += .05 + (P.f ? 1.2 : 0) - (p.hp > S.st.ram * (S.R.ram || 1) * 6 && Math.hypot(p.x - h.x - Math.cos(a) * 40, p.y - h.y - Math.sin(a) * 40) < 30 ? .25 : 0); n++; });
        if (S.water(x, y)) s -= .4; if (press && !B.lit) s += 5 * Math.cos(a - Math.atan2(B.y - h.y, B.x - h.x)) * (dB > 170 ? 1 : 0); else if (T && !nofinds) s += 4 * Math.cos(a - Math.atan2(T.y - h.y, T.x - h.x)); else s += .5 * Math.cos(a - Math.atan2(h.y, h.x)); if (s > bs) { bs = s; aim = a; } } }
    const t0 = performance.now(); S.step(dt, { aim, lamp: aim, stoke: S.st.hot > 0 && S.fuel > S.st.fuel * .4 }); S.fx.length = 0; worst = Math.max(worst, performance.now() - t0);
  }
  S.worst = worst; return S;
}
if (process.argv[1].endsWith('bot.mjs')) {
  let T = 0, cl = 0, worst = 0, last = 0, flat = 0, dry = 0; const finds = {}, dealt = {}, secs = {}, per = []; const t0 = Date.now();
  for (let run = 1; run <= 320 && Date.now() - t0 < 100000; run++) {
    const r = sv.region, S = ride({ region: r, seed: seed * 1000 + run, stats: trainStats(sv), lv: sv.lv, stage: sv.stage[r], relit: !!sv.lit[r], events: run > 1 && !process.env.NOEVENTS, go: dry > 1 }); for (const k of S.found) finds[k] = (finds[k] || 0) + 1; worst = Math.max(worst, S.worst); S.cars.forEach((c, i) => { if (c.kind === 'gun') { const q = r + c.type; dealt[q] = (dealt[q] || 0) + S.dealt[i] / c.dps; secs[q] = (secs[q] || 0) + S.t; } });
    T += S.t + 20; if (!sv.lv) { const q = per[r] || (per[r] = [0, 0, 0]); q[0] += S.t + 20; q[1]++; if (!(S.beacon.stage < sv.stage[r])) q[2]++; } const home = freight(sv, S); for (const k in home) S.loot[k] = (S.loot[k] || 0) + home[k]; for (const k in S.loot) sv.res[k] = (sv.res[k] || 0) + S.loot[k]; const st = Math.max(0, S.beacon.stage), won = S.beacon.lit && !S.beacon.pre; if (!S.beacon.pre) sv.stage[r] = won ? 4 : Math.max(1, st);
    const got = shop(); dry = got.length ? 0 : dry + 1; flat = Math.max(flat, dry);
    if (!quiet || won) console.log(`${seed}|night ${sv.lv + 1} run ${run} ${(T / 60).toFixed(1)}m ${REGIONS[r].id} ${S.t.toFixed(0)}s d${S.best | 0} k${S.kills} bcn${won ? 'LIT' : st} dps${num(S.st.dps)} n${S.cars.length} +[${Object.entries(S.loot).map(([k, v]) => k + num(v)).join(' ')}] bought ${got.join(',') || '-'}`);
    if (won) { sv.lit[r] = 1; if (r === LAST) { if (++cl === nights) break; sv.lv++; sv.lit = REGIONS.map(() => 0); sv.region = 0; continue; } sv.region = r + 1; last = T; }
  }
  console.log(`${seed}| per region, minutes/rides/rides without a notch: ${per.map((q, i) => REGIONS[i].id + ' ' + (q[0] / 60).toFixed(0) + '/' + q[1] + '/' + q[2]).join(', ')}\n${seed}| ${cl === nights ? 'FINISHED' : 'not finished'} at ${(T / 60).toFixed(0)} min, longest streak without a purchase ${flat}, worst step ${worst.toFixed(1)} ms, train of ${sv.train.length} ${sv.train.join('-')}, levels bought ${NODES.reduce((s, n) => s + lv(n.id), 0)} of ${NODES.reduce((s, n) => s + n.max, 0)}, not maxed: ${NODES.filter(n => lv(n.id) < n.max).map(n => n.id + ' ' + lv(n.id) + '/' + n.max).join(', ')}, found ${JSON.stringify(finds)}\n  damage vs. number shown: ${Object.keys(dealt).map(k => k + ' ' + (dealt[k] / secs[k]).toFixed(2)).join(', ')}`);
}

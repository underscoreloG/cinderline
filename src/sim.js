// ---------- SIM: rules only, no DOM. Seeded, fixed step. ----------
const NT = (() => { const r = vrng(1337), a = new Uint8Array(65536); for (let i = 0; i < 65536; i++) a[i] = r() * 256; return a; })();
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const a = NT[(i & 255) + (j & 255) * 256], b = NT[(i + 1 & 255) + (j & 255) * 256], c = NT[(i & 255) + (j + 1 & 255) * 256], d = NT[(i + 1 & 255) + (j + 1 & 255) * 256]; return (a + (b - a) * f + (c - a) * g + (a - b - c + d) * f * g) / 255; };
const fb = (x, y) => .62 * vn(x, y) + .26 * vn(x * 2.1 + 17, y * 2.1 + 17) + .12 * vn(x * 4.3 + 31, y * 4.3 + 31);
const angd = (a, b) => { let d = (b - a) % 6.283185307; if (d > Math.PI) d -= 6.283185307; if (d < -Math.PI) d += 6.283185307; return d; };

// from the second night on, every region is lifted toward the level of the last one, the first ones a little less
const rise = r => .2 + .8 * r / LAST;
const armorOf = (r, lv) => (REGIONS[r].armor || 0) * (lv ? Math.pow(2.3, lv) * REGIONS[r].night[0] * rise(r) : 1);
const payOf = (r, lv, relit) => REGIONS[r].pay * (lv ? Math.pow(1.8, lv) * REGIONS[r].night[1] : 1) * (relit ? 1.25 : 1);
const beaconPay = (r, loot, pay, f) => { const R = REGIONS[r]; for (const k of R.main) f(k, 40 * loot * pay * (k === R.main[0] ? 1 : .8) * (R.beacon.pay || 1)); };
// What the lit regions send home after a ride. One crate holds what the best thing of that region pays. Leaving and turning back brings next to nothing.
const freight = (sv, S) => { const o = {}; if (S.st.freight) REGIONS.forEach((R, r) => { if (sv.lit[r] && r !== S.region) for (const k of R.main) o[k] = (o[k] || 0) + Math.max(...[...R.trees, ...R.rocks].map(q => PROPS[q[0]].loot[k] || 0)) * S.st.freight * S.st.loot * payOf(r, S.lv) * Math.min(1, S.t / 60); }); return o; };
function trainStats(sv, train = sv.train, extra = []) {
  const v = id => NODE[id].val(sv.up[id] || 0), own = train.slice(0, wagonsOf(sv.up)), T = [...own, ...extra], cars = [], best = Math.max(...Object.keys(CARS).map(k => NODE['tune_' + k] ? v('tune_' + k) : 1));
  const st = { fuel: v('tank'), speed: v('speed'), ram: v('plow'), ramCost: v('skirt'), ramp: v('ramp'), stoke: v('stoke'), radius: v('steer'), lamp: v('lamp'), lit: v('lit'), loot: v('loot'), coal: v('coalv'), veins: v('veins'), express: v('express'), bounty: v('bounty'), wind: v('wind'), burnlamp: v('burnlamp'), shock: v('shock'), straight: v('straight'), silk: v('silk'), hot: v('hot'), freight: v('freight'), lode: v('lode'), fuse: v('fuse'), cars, couplings: [], dps: 0, tow: l => trainStats(sv, train, l) };
  T.forEach((k, i) => {
    const c = CARS[k], near = [T[i - 1], T[i + 1]].filter(Boolean), aid = a => near.filter(n => n === a).length, o = { type: k, i, kind: c.kind, fx: {}, names: [], loot: 1 };
    for (const q of COUPLINGS) { const other = q.a === k ? q.b : q.b === k ? q.a : 0; if (other && near.includes(other)) { o.fx[q.id] = 1; o.names.push(q.id); if (!st.couplings.includes(q.id)) st.couplings.push(q.id); } }
    if (k === 'tender') st.fuel += 9; if (k === 'cargo') st.loot *= 1.15;
    if (c.kind === 'gun') {
      o.dmg = c.dmg * v('dmg') * v('steel') * v('sap') * v('void') * (i < own.length ? v('tune_' + k) : best) * (1 + .2 * aid('tender') + .25 * aid('mirror')) * (1 + (o.names.length ? v('couple') : 0)); o.rate = c.rate * v('rate') * (1 + .5 * aid('dynamo'));
      o.range = c.range * (c.area ? 1 + (v('reach') - 1) * .6 : v('reach')) * (1 + .3 * aid('spotter')) * (o.fx.arcsaw && k === 'saw' ? 1.6 : 1); o.crit = v('crit') + .2 * aid('spotter') + (o.fx.grind ? .25 : 0); o.powder = .4 * aid('powder'); o.loot = 1 + .5 * aid('cargo');
      o.radius = (c.radius || 0) * (o.fx.comet && k === 'rocket' ? 1.6 : 1); o.chain = (c.chain || 0); o.salvo = (c.salvo || 1) + (o.fx.barrage ? 1 : 0);
      const hits = { repeater: 1 + (o.fx.live ? 2 : 0), saw: 2.5 * (o.fx.arcsaw ? 2 : 1), mortar: 1.6 * o.salvo, furnace: 5, storm: o.chain, rocket: 2 * o.salvo * (o.fx.comet ? 1.8 : 1), thumper: 8 * (o.fx.aftershock ? 2 : 1), lens: 2.5 * (o.fx.aurora ? 2 : 1), rail: 6 * (o.fx.sunshot ? 1.8 : 1) + (o.fx.arcrail ? 3 : 0) }[k];
      const arm = armorOf(sv.region || 0, sv.lv || 0); o.dps = Math.max(o.dmg * .15, o.dmg - arm) * o.rate * hits * (1 + o.crit * (BAL.crit - 1)) * (1 + o.powder * 1.6); st.dps += o.dps;
    }
    cars.push(o);
  });
  return st;
}

function createRun({ region = 0, seed = 1, stats, lv = 0, stage = 4, parked = false, relit = false, events = false }) {
  const R = REGIONS[region], rnd = vrng(seed), st = stats, HP = lv ? Math.pow(2.3, lv) * R.night[0] * rise(region) : 1, LT = payOf(region, lv, relit), ns = [rnd() * 200, rnd() * 200, rnd() * 200, rnd() * 200];
  const ba = (rnd() - .5) * 1.7, bd = R.beacon.d, bmax = lv ? REGIONS[LAST].beacon.hp * Math.pow(2.6, lv) * rise(region) : R.beacon.hp, ARM = armorOf(region, lv);
  const S = { R, region, st, lv, t: 0, parked, phase: parked ? 'parked' : 'ride', overT: 0, fuel: st.fuel, fx: [], loot: {}, kills: 0, dist: 0, stoke: false, best: 0, ns, dealt: st.cars.map(() => 0), contact: 0, fed: 0, winded: 0, roll: 0, finds: [], crew: {}, found: [],
    chunks: new Map(), moths: [], shots: [], burning: [], beacon: { b: 1, x: Math.cos(ba) * bd, y: Math.sin(ba) * bd, r: 24, max: bmax, hp: bmax * stage / 4, stage, lit: relit, pre: relit, litT: relit ? 100 : 0, ht: -9 }, stage0: stage };
  const B = S.beacon, grid = new Map(), gk = (x, y) => (Math.floor(x / 32) + 5000) * 10007 + Math.floor(y / 32) + 5000, later = [];
  S.water = (x, y) => R.water ? fb(x / 420 + ns[0], y / 420 + ns[1]) + Math.max(0, 1 - Math.hypot(x, y) / 420) * .6 + Math.max(0, 1 - Math.hypot(x - B.x, y - B.y) / 260) * .5 < R.water : false;
  // ---- world ----
  const pickW = (r, list, f) => { let s = 0; for (const [k, w] of list) s += w * (f ? f(k) : 1); r *= s; for (const [k, w] of list) { r -= w * (f ? f(k) : 1); if (r <= 0) return k; } return list[0][0]; };
  const rich = k => PROPS[k].f || PROPS[k].loot.iron > 1 || PROPS[k].loot.gold || PROPS[k].loot.glass > 2 ? st.veins : 1;
  function chunk(cx, cy) {
    const key = cx + ',' + cy; let c = S.chunks.get(key); if (c) return c; c = { cx, cy, props: [], decor: [] }; S.chunks.set(key, c); const r = vrng((cx * 73856093 ^ cy * 19349663 ^ (seed * 83492791 | 0)) | 0), n = 13, w = 256 / n;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = cx * 256 + (i + .5 + (r() - .5) * .75) * w, y = cy * 256 + (j + .5 + (r() - .5) * .75) * w, a = r(), b = r(), d = Math.hypot(x, y);
      if (d < BAL.clear || (Math.abs(y + 20) < 74 && Math.abs(x + 180) < 480) || Math.hypot(x - B.x, y - B.y) < 74) continue;
      const g = fb(x / 300 + ns[2], y / 300 + ns[3]), o = fb(x / 165 + ns[3], y / 165 + ns[2]), wet = S.water(x, y); let k = null;
      if (o > .625) { if (a < .5) k = pickW(b, R.rocks, rich); } else if (g > .455) { if (a < .22 + (g - .455) * 5.4) k = pickW(b, R.trees); } else if (a < .045) k = pickW(b, r() < .35 ? R.rocks : R.trees, rich);
      if (!k || (wet && !(k === 'reed' || k === 'cypress' && r() < .4))) continue;
      const P = PROPS[k], m = HP * (1 + d * BAL.distHp * (1 + d / 4000)), hp = P.hp * m, p = { x, y, k, t: PID.indexOf(k), v: r() * 3 | 0, hp, max: hp, r: P.r, ht: -9, burn: 0, inc: 0, m, c }; c.props.push(p); const q = gk(x, y); let l = grid.get(q); if (!l) grid.set(q, l = []); l.push(p);
    }
    for (let i = 0; i < 46; i++) { const x = cx * 256 + r() * 256, y = cy * 256 + r() * 256, k = pickW(r(), R.decor), h = r() * 3 | 0; if (!k || S.water(x, y) || (Math.abs(y + 30) < 42 && Math.abs(x) < 80) || Math.abs(y) < 14 && x < 60) continue; c.decor.push({ x, y, k, v: h }); }
    return c;
  }
  S.ensure = (x, y, rx, ry) => { for (let j = Math.floor((y - ry) / 256); j <= Math.floor((y + ry) / 256); j++) for (let i = Math.floor((x - rx) / 256); i <= Math.floor((x + rx) / 256); i++) chunk(i, j); };
  const each = (x, y, r, f) => { const x0 = Math.floor((x - r - 13) / 32), x1 = Math.floor((x + r + 13) / 32), y0 = Math.floor((y - r - 13) / 32), y1 = Math.floor((y + r + 13) / 32); for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) { const l = grid.get((i + 5000) * 10007 + j + 5000); if (l) for (let q = l.length - 1; q >= 0; q--) { const p = l[q]; if (!p) continue; const dx = p.x - x, dy = p.y - y, rr = r + p.r; if (dx * dx + dy * dy < rr * rr) f(p, dx, dy); } } };
  const foes = (x, y, r, f) => { for (const m of S.moths) if (!m.dead && Math.hypot(m.x - x, m.y - y) < r + 6) f(m); if (!B.lit && Math.hypot(B.x - x, B.y - y) < r + B.r) f(B); };
  S.each = each;
  // ---- chance finds: they have their own random numbers, so a ride without them plays exactly as before ----
  const er = vrng(seed ^ 0x5f3759df); let findT = 11 + er() * 7;
  const crates = n => Math.max(...[...R.trees, ...R.rocks].map(q => PROPS[q[0]].loot[n] || 0));
  // a share of what this ride brought so far, and never less than a few crates
  const hoard = (share, min) => { for (const k of R.main) gain(k, Math.max((S.loot[k] || 0) * share, crates(k) * min * st.loot * LT)); };
  const drop = p => { p.dead = true; const q = p.c.props; q.splice(q.indexOf(p), 1); const l = grid.get(gk(p.x, p.y)); l.splice(l.indexOf(p), 1); };
  function spawnFind() {
    const L = S.loco, near = S.finds.filter(f => !f.done).map(f => f.k); if (near.length > 1) return false;
    const left = Object.keys(CREW).filter(k => !S.crew[k]), k = pickW(er(), Object.keys(FINDS).filter(k => !near.includes(k) && (k !== 'crew' || left.length) && (k !== 'wagon' || S.cars.length < st.cars.length + 2)).map(k => [k, FINDS[k].w]));
    for (let i = 0; i < 12; i++) {
      const a = L.a + (er() < .5 ? -1 : 1) * (.25 + er() * .85), V = k !== 'star' && S.view, d = Math.max(k === 'star' ? 330 : 420, V ? Math.min(V.w / Math.abs(Math.cos(a) || 1e-6), V.h / Math.abs(Math.sin(a) || 1e-6)) + 70 : 0) + er() * 160, x = L.x + Math.cos(a) * d, y = L.y + Math.sin(a) * d;
      if (V && Math.abs(x - V.x) < V.w + 60 && Math.abs(y - V.y) < V.h + 60) continue; // never pops up in plain sight
      if (S.water(x, y) || Math.hypot(x, y) < 330 || Math.hypot(x - B.x, y - B.y) < 330 || S.finds.some(f => Math.hypot(f.x - x, f.y - y) < 300) || S.cars.some(c => Math.hypot(c.x - x, c.y - y) < 150)) continue;
      const f = { k, x, y, a: Math.round((er() - .5) * 4) * .3, t: 0 }; S.ensure(x, y, 130, 130);
      if (k !== 'star') { const l = []; each(x, y, k === 'nest' ? 26 : 38, p => l.push(p)); l.forEach(drop); }
      if (k === 'crew') f.who = left[er() * left.length | 0];
      if (k === 'wagon') { const g = Object.keys(CARS).filter(q => CARS[q].kind === 'gun'); Object.assign(f, { type: g[er() * g.length | 0], aim: f.a + .6, kick: 9, spin: 0 }); }
      if (k === 'star') f.fall = 1.5;
      if (k === 'nest') { const top = R.main[0], src = [...R.rocks, ...R.trees].map(q => q[0]).sort((a, b) => (PROPS[b].loot[top] || 0) - (PROPS[a].loot[top] || 0))[0], P = PROPS[src], D = Math.hypot(x, y), m = HP * (1 + D * BAL.distHp * (1 + D / 4000)); for (let j = 0; j < 14; j++) { const u = j / 14 * 6.28 + er() * .3, v = 44 + er() * 46, px = x + Math.cos(u) * v, py = y + Math.sin(u) * v; if (S.water(px, py)) continue; const c = chunk(Math.floor(px / 256), Math.floor(py / 256)), p = { x: px, y: py, k: src, t: PID.indexOf(src), v: er() * 3 | 0, hp: P.hp * m, max: P.hp * m, r: P.r, ht: -9, burn: 0, inc: 0, m, c }; c.props.push(p); const q = gk(px, py); if (!grid.has(q)) grid.set(q, []); grid.get(q).push(p); } }
      S.finds.push(f); S.fx.push(['find', x, y, k]); return true;
    }
    return false;
  }
  const got = (f, text, icon) => { f.done = S.t; S.found.push(f.k); S.fx.push(['got', f.x, f.y, f.k, text, icon || FINDS[f.k].icon]); };
  const calm = m => { const f = m.nest; if (f && --f.left <= 0 && !f.done) { hoard(.25, 14); got(f, 'The nest is empty. Its hoard is yours.'); } };
  function stepFinds(dt) {
    findT -= dt; if (findT <= 0) findT = !B.lit && Math.hypot(B.x - S.loco.x, B.y - S.loco.y) < 420 ? 4 : spawnFind() ? 20 + er() * 14 : 3;
    const L = S.loco, tail = S.cars[S.cars.length - 1] || L;
    for (let i = S.finds.length - 1; i >= 0; i--) {
      const f = S.finds[i], F = FINDS[f.k], d = Math.hypot(f.x - L.x, f.y - L.y); f.t += dt;
      if (d > 1000 && !(f.woken && !f.done)) { S.finds.splice(i, 1); continue; } if (f.done) continue;
      if (f.fall > 0) { if ((f.fall -= dt) <= 0) { f.t = 0; S.fx.push(['land', f.x, f.y]); const l = []; each(f.x, f.y, 34, p => l.push(p)); for (const p of l) { p.fa = Math.atan2(p.y - f.y, p.x - f.x); kill(p); } } continue; }
      if (F.life && f.t > F.life) { S.fx.push(['cold', f.x, f.y]); S.finds.splice(i, 1); continue; }
      if (f.k === 'wagon') { if (Math.hypot(f.x - tail.x, f.y - tail.y) < F.r) { const n = st.tow([...S.cars.slice(st.cars.length).map(c => c.type), f.type]), c = n.cars[n.cars.length - 1], q = S.cars[S.cars.length - 1]; if (q) { const { x, y, a, aim, spin, cd, kick } = q; Object.assign(q, n.cars[n.cars.length - 2], { x, y, a, aim, spin, cd, kick }); } S.cars.push({ ...c, x: f.x, y: f.y, a: f.a, aim: f.aim, spin: 0, cd: 1, kick: 9, join: { x: f.x, y: f.y, a: f.a, t0: S.t } }); S.dealt.push(0); got(f, CARS[f.type].name + ' hooked on for this ride.'); } continue; }
      if (d > F.r) continue;
      if (f.k === 'crew') { S.crew[f.who] = 1; got(f, CREW[f.who].name + ' climbs aboard: ' + CREW[f.who].text + '.', CREW[f.who].icon); }
      else if (f.k === 'coal') { const n = st.fuel * .3; S.fuel = Math.min(st.fuel * 1.25, S.fuel + n); S.fx.push(['fuel', f.x, f.y, n]); got(f, 'Coal taken: ' + Math.round(n) + ' more seconds of fire.'); }
      else if (f.k === 'star') { hoard(.1, 8); gain('ember', 1); got(f, 'Still hot! One ember, and more.'); }
      else if (f.k === 'nest' && !f.woken) { const n = 7 + region, h = R.moth.hp * HP * (1 + S.t / 90); f.woken = 1; f.left = n; for (let j = 0; j < n; j++) { const a = j / n * 6.28; S.moths.push({ moth: 1, nest: f, x: f.x + Math.cos(a) * 26, y: f.y + Math.sin(a) * 26, z: 20, a, hp: h, max: h, r: 6, inc: 0, ht: -9, ph: er() * 6 }); } S.fx.push(['wake', f.x, f.y]); }
    }
  }
  // ---- rails: the crew lays track ahead, the train follows the exact same path ----
  const PX = [], PY = [], PA = [], STEP = 4; for (let x = -640; x <= BAL.lead; x += STEP) { PX.push(x); PY.push(0); PA.push(0); } S.path = { x: PX, y: PY, a: PA, step: STEP };
  S.s = 640; let hx = BAL.lead, hy = 0, ha = 0, hs = 640 + BAL.lead, carry = 0;
  const at = s => { const q = Math.max(0, Math.min(PX.length - 1.001, s / STEP)), i = q | 0, f = q - i; return [PX[i] + (PX[i + 1] - PX[i]) * f, PY[i] + (PY[i + 1] - PY[i]) * f, PA[i] + angd(PA[i], PA[i + 1]) * f]; }; S.at = at;
  // two bogies per car, so long wagons lean into curves
  const pose = (s, half) => { const a = at(s + half), b = at(s - half); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], a[0] - b[0])]; };
  S.loco = { x: 0, y: 0, a: 0, v: parked ? 0 : 12 }; S.lamp = { a: 0, on: 1 }; S.cars = st.cars.map((c, i) => ({ ...c, x: 0, y: 0, a: 0, aim: Math.PI, spin: 0, cd: rnd(), kick: 9 }));
  const place = () => { const l = S.loco; [l.x, l.y, l.a] = pose(S.s, 14); S.cars.forEach((c, i) => { const p = pose(S.s - (BAL.locoLen / 2 + 3 + BAL.carLen * (i + .5)), 11); c.x = p[0]; c.y = p[1]; c.a = p[2]; const j = c.join; if (j) { const u = Math.min(1, (S.t - j.t0) / .7), e = u * u * (3 - 2 * u); c.x = j.x + (c.x - j.x) * e; c.y = j.y + (c.y - j.y) * e; c.a = j.a + angd(j.a, c.a) * e; if (u >= 1) c.join = null; } }); }; place();
  // ---- damage ----
  const mirrors = S.cars.filter(c => c.type === 'mirror'), regrow = []; let grown = 0; S.lampR = st.lamp;
  const gain = (k, n) => { S.loot[k] = (S.loot[k] || 0) + n; };
  const lit = p => { const l = S.loco, dx = p.x - l.x, dy = p.y - l.y; return dx * dx + dy * dy < S.lampR * S.lampR && Math.abs(angd(S.lamp.a, Math.atan2(dy, dx))) < .42 || mirrors.some(c => (p.x - c.x) ** 2 + (p.y - c.y) ** 2 < 12100); }; S.isLit = lit;
  function kill(p, car) {
    if (p.dead) return; p.dead = true; const D = Math.hypot(p.x, p.y);
    if (p.moth) { S.fuel = Math.min(st.fuel, S.fuel + st.bounty); gain(R.main[0], (1 + region) * st.loot * LT * st.silk); calm(p); S.fx.push(['moth', p.x, p.y, p.z]); return; }
    const q = p.c.props; q[q.indexOf(p)] = q[q.length - 1]; q.pop(); const l = grid.get(gk(p.x, p.y)), i = l.indexOf(p); l[i] = l[l.length - 1]; l.pop();
    const P = PROPS[p.k], rich = st.lode && rnd() < st.lode, m = (rich ? 10 : 1) * (S.stoke ? 1 + st.hot : 1) * (S.crew.scrapper ? 1.3 : 1) * st.loot * LT * (1 + D * (BAL.distLoot + (st.express - .38) / 1000)) * (car ? car.loot : 1); S.kills++; if (R.regrow && !P.f) regrow.push([S.t + R.regrow, p]); for (const k in P.loot) gain(k, P.loot[k] * m); if (rich) S.fx.push(['lode', p.x, p.y]);
    if (P.f) { S.fuel = Math.min(st.fuel * 1.25, S.fuel + P.f * st.coal); S.fx.push(['fuel', p.x, p.y, P.f * st.coal]); }
    S.fx.push(['kill', p.x, p.y, p.k, p.v, p.fa || 0, p.burn > 0 ? 1 : 0]); if (car && car.fx.splinter && car.type === 'saw') { let n = 0; each(p.x, p.y, 90, t => { if (n < 3 && t !== p && !t.dead && rnd() < .3) { n++; shoot('riv', p.x, p.y, 8, t, car.dmg * 2, { ...car, fx: {} }, 300); } }); }
    if (P.boom) later.push({ t: .09, x: p.x, y: p.y, r: P.boom[0] * st.fuse, d: P.boom[1] * st.fuse * p.m * Math.max(1, st.lit + .6), car: null, k: p.k });
  }
  function hit(p, d, car, noPow) {
    if (p.dead || p.lit) return; if (ARM && !p.moth) d = Math.max(d * .15, d - ARM); if (lit(p)) d *= 1 + st.lit; else if (R.fade) d *= .5; if (p.burn > 0 && car && car.type !== 'furnace' && (car.fx.tracer || car.fx.napalm || car.fx.magma || car.fx.hellfire)) d *= 1.6; if (car && rnd() < car.crit) { d *= BAL.crit; if (p.b || rnd() < .25) S.fx.push(['crit', p.x, p.y]); }
    if (car) S.dealt[car.i] += Math.min(d, p.hp); p.ht = S.t; p.hp -= d;
    if (car && car.powder && !noPow) { S.fx.push(['pop', p.x, p.y]); each(p.x, p.y, 24, q => { if (q !== p) hit(q, d * car.powder, car, 1); }); hit(p, d * car.powder, car, 1); }
    if (p.b) { const s = Math.max(0, Math.ceil(B.hp / B.max * 4)); while (B.stage > s) { B.stage--; gain('ember', 1 + (lv > 0 ? 1 : 0)); S.fx.push(['notch', B.x, B.y, B.stage]); } if (B.hp <= 0 && !B.lit) { B.lit = true; B.litT = 0; S.fuel = Math.max(S.fuel, 14); beaconPay(region, st.loot, LT, gain); S.fx.push(['lit', B.x, B.y]); for (const m of S.moths) kill(m); } return; }
    if (p.hp <= 0) { p.fa = Math.atan2(p.y - (car ? car.y : S.loco.y), p.x - (car ? car.x : S.loco.x)); kill(p, car); }
  }
  const ignite = (p, dps, car, gen = 0) => { if (p.b || p.moth || p.dead) return; const t = 3.2 * (R.wet ? .5 : 1); if (p.burn <= 0) { S.burning.push(p); p.gen = gen; } p.burn = t; p.bd = Math.max(p.bd || 0, dps); p.bc = car; };
  const blast = (x, y, r, d, car, fire, kind) => { S.fx.push(['boom', x, y, r, kind || '']); each(x, y, r, (p, dx, dy) => { const f = 1 - .45 * Math.min(1, Math.hypot(dx, dy) / r); hit(p, d * f, car, 1); if (fire) ignite(p, d * .9, car); }); foes(x, y, r, p => hit(p, d, car, 1)); if (car && car.powder) later.push({ t: .12, x, y, r: r * .8, d: d * car.powder, car: { ...car, powder: 0 }, k: 'pow' }); };
  // ---- guns: they prefer what the lamp is on ----
  const best = (c, r, far) => { let b = null, bs = 1e9; for (const m of S.moths) { const d = Math.hypot(m.x - c.x, m.y - c.y); if (!m.dead && d < r && m.inc < m.hp && d - 90 < bs) { bs = d - 90; b = m; } } if (!B.lit) { const d = Math.hypot(B.x - c.x, B.y - c.y) - B.r; if (d < r && d - 70 < bs) { bs = d - 70; b = B; } } if (b && !far) return b; each(c.x, c.y, r - 12, (p, dx, dy) => { if (p.inc >= p.hp) return; const s = (far ? -Math.hypot(dx, dy) * .6 : Math.hypot(dx, dy)) - (lit(p) ? 80 : 0) + rnd() * 34; if (s < bs) { bs = s; b = p; } }); return b; };
  const shoot = (k, x, y, z, t, d, car, sp, o = {}) => { const D = Math.hypot(t.x - x, t.y - y), s = { k, x0: x, y0: y, z0: z, x, y, z, tx: t.x, ty: t.y, tg: t, d, car, t: 0, T: Math.max(.05, D / sp + (o.lag || 0)), D, ...o }; if (!t.b) t.inc += d; S.shots.push(s); return s; };
  const FIRE = {
    repeater(c) { const t = best(c, c.range); if (!t) return 0; c.aim = Math.atan2(t.y - c.y, t.x - c.x); const o = Math.sin(S.t * 90) > 0 ? 2 : -2; shoot('riv', c.x + Math.cos(c.aim) * 15 - Math.sin(c.aim) * o, c.y + Math.sin(c.aim) * 15 + Math.cos(c.aim) * o, 13, t, c.dmg, c, 460); S.fx.push(['shot', c.x + Math.cos(c.aim) * 17, c.y + Math.sin(c.aim) * 17, 13, c.aim]); return 1; },
    mortar(c) { const t = best(c, c.range); if (!t) return 0; c.aim = Math.atan2(t.y - c.y, t.x - c.x); for (let i = 0; i < c.salvo; i++) { const q = i ? { x: t.x + (rnd() - .5) * 60, y: t.y + (rnd() - .5) * 60, inc: 0 } : t; shoot('shell', c.x + Math.cos(c.aim) * 8, c.y + Math.sin(c.aim) * 8, 24, q, c.dmg, c, 260, { lag: .35 + i * .12 }); } S.fx.push(['mortar', c.x + Math.cos(c.aim) * 9, c.y + Math.sin(c.aim) * 9, 26, c.aim]); return 1; },
    rocket(c) { let n = 0; for (let i = 0; i < c.salvo; i++) { const t = best(c, c.range, 1); if (!t) break; n++; c.aim = Math.atan2(t.y - c.y, t.x - c.x); shoot('rocket', c.x, c.y, 18, t, c.dmg, c, 230, { lag: .25 + i * .13, w: (rnd() - .5) * 90 }); } if (n) S.fx.push(['launch', c.x, c.y, 18, c.aim]); return n; },
    saw(c) { let n = 0; each(c.x, c.y, c.range, p => { n++; hit(p, c.dmg, c); if (n < 3) S.fx.push(['saw', p.x, p.y, p.t]); }); foes(c.x, c.y, c.range, p => { n++; hit(p, c.dmg, c); }); return n; },
    thumper(c) { let n = 0; each(c.x, c.y, c.range * .7, () => n++); foes(c.x, c.y, c.range, () => n += 3); if (n < 2) return 0; const slam = (r = c.range) => { each(c.x, c.y, r, p => { hit(p, c.dmg, c); if (c.fx.magma) ignite(p, c.dmg * .9, c); }); foes(c.x, c.y, r, p => hit(p, c.dmg, c)); S.fx.push(['slam', c.x, c.y, r, c.fx.magma ? 1 : 0]); c.kick = 0; }; slam(); if (c.fx.aftershock) later.push({ t: .32, f: () => slam(c.range * 1.4) }); return 1; },
    storm(c) { let t = best(c, c.range); if (!t) return 0; const J = 62 * (R.wet ? 2 : 1), seen = new Set(), pts = [[c.x, c.y, 26]]; for (let i = 0; i < c.chain && t; i++) { seen.add(t); pts.push([t.x, t.y, t.moth ? t.z : 10]); const q = t; hit(t, c.dmg * Math.pow(.9, i), c); t = null; let bs = 1e9; for (const m of S.moths) { const d = Math.hypot(m.x - q.x, m.y - q.y); if (!m.dead && !seen.has(m) && d < J && d < bs) { bs = d; t = m; } } each(q.x, q.y, J, (p, dx, dy) => { const d = Math.hypot(dx, dy) + rnd() * 24; if (d < bs && !seen.has(p) && !p.dead) { bs = d; t = p; } }); if (!t && !B.lit && Math.hypot(B.x - q.x, B.y - q.y) < J && i < 2) t = B; } S.fx.push(['bolt', pts]); return 1; },
    furnace(c) { const t = best(c, c.range); if (!t) return 0; c.aim = Math.atan2(t.y - c.y, t.x - c.x); each(c.x, c.y, c.range, (p, dx, dy) => { if (Math.abs(angd(c.aim, Math.atan2(dy, dx))) < .42) { hit(p, c.dmg, c); ignite(p, c.dmg * 1.5, c); } }); foes(c.x, c.y, c.range, p => { if (Math.abs(angd(c.aim, Math.atan2(p.y - c.y, p.x - c.x))) < .5) hit(p, c.dmg * 2.4, c); }); S.fx.push(['flame', c.x + Math.cos(c.aim) * 14, c.y + Math.sin(c.aim) * 14, 19, c.aim, c.range]); return 1; },
    lens(c) { let n = 0; for (let b = 0; b < (c.fx.aurora ? 2 : 1); b++) { const a = c.aim + b * Math.PI, ca = Math.cos(a), sa = Math.sin(a); for (let q = 24; q < c.range; q += 40) each(c.x + ca * q, c.y + sa * q, 22, (p, dx, dy) => { const rx = p.x - c.x, ry = p.y - c.y, u = rx * ca + ry * sa, w = Math.abs(rx * sa - ry * ca); if (w < p.r + 3 && u >= q - 20 && u < q + 20) { hit(p, c.dmg, c); n++; } }); foes(c.x, c.y, c.range, p => { const rx = p.x - c.x, ry = p.y - c.y, u = rx * ca + ry * sa, w = Math.abs(rx * sa - ry * ca); if (u > 0 && w < p.r + 8) { hit(p, c.dmg, c); n++; } }); } return 1; },
    rail(c) { const a = c.aim = S.lamp.a, ca = Math.cos(a), sa = Math.sin(a), wide = c.fx.sunshot ? 18 : 9, got = []; for (let q = 10; q < c.range; q += 40) each(c.x + ca * q, c.y + sa * q, 21 + wide, (p, dx, dy) => { const rx = p.x - c.x, ry = p.y - c.y, u = rx * ca + ry * sa; if (Math.abs(rx * sa - ry * ca) < p.r * .6 + wide && u >= q - 20 && u < q + 20) got.push(p); }); foes(c.x, c.y, c.range, p => { const rx = p.x - c.x, ry = p.y - c.y; if (rx * ca + ry * sa > 0 && Math.abs(rx * sa - ry * ca) < p.r + wide) got.push(p); }); if (!got.length) return 0; for (const p of got) hit(p, c.dmg * (p.b ? 4 : 1), c); // a lone big target takes what a crowd would
      S.fx.push(['rail', c.x, c.y, c.x + ca * c.range, c.y + sa * c.range, wide]); if (c.fx.arcrail) { let n = 0; for (const p of got.slice(0, 6)) each(p.x, p.y, 50, q => { if (n < 6 && !q.dead && !got.includes(q) && rnd() < .5) { n++; S.fx.push(['bolt', [[p.x, p.y, 10], [q.x, q.y, 10]], 1]); hit(q, c.dmg * .6, c, 1); } }); } return 1; },
  };
  let ramT = 0, burnT = 0, mothT = 7;
  S.step = (dt, inp = {}) => {
    S.t += dt; const L = S.loco;
    if (S.parked) return; S.lampR = st.lamp * (S.crew.keeper ? 1.35 : 1) * (R.fade ? .35 + .65 * Math.min(1, S.fuel / st.fuel) : 1);
    while (grown < regrow.length && regrow[grown][0] <= S.t) { const p = regrow[grown++][1]; if (Math.hypot(p.x - L.x, p.y - L.y) < 90 || S.cars.some(c => Math.hypot(p.x - c.x, p.y - c.y) < 40)) { regrow.push([S.t + R.regrow, p]); continue; } p.dead = false; p.hp = p.max; p.burn = p.bd = p.inc = 0; p.ht = S.t; p.c.props.push(p); S.fx.push(['grow', p.x, p.y]); const q = gk(p.x, p.y); grid.get(q).push(p); }
    if (inp.lamp != null) S.lamp.a += angd(S.lamp.a, inp.lamp) * Math.min(1, dt * 9);
    S.stoke = !!inp.stoke && S.phase === 'ride'; const dead = S.phase !== 'ride'; if (dead) { S.overT += dt; S.lamp.on = Math.max(0, S.lamp.on - dt * .7); if (S.overT > 2.6) S.phase = 'over'; }
    // speed
    const slow = S.contact > 0 ? .5 : 1; S.contact -= dt; const want = dead ? 0 : st.speed * (S.stoke ? st.stoke : 1) * (1 + st.straight * S.roll) * slow; L.v += (want - L.v) * Math.min(1, dt * (want < L.v ? (dead ? 1.3 : 5) : 2)); const ds = L.v * dt; S.s += ds; S.dist += ds; S.best = Math.max(S.best, Math.hypot(L.x, L.y));
    // the railhead stays a fixed lead ahead and does the steering
    const need = S.s + BAL.lead + L.v * .12; while (hs < need) { let turn = 0; if (inp.aim != null) turn = angd(ha, inp.aim); else if (inp.turn) turn = inp.turn * 9; const m = STEP / (st.radius * (S.crew.layer ? .65 : 1)); const bx = B.x - hx, by = B.y - hy, D = Math.hypot(bx, by); if (D < 96 && Math.abs(angd(ha, Math.atan2(by, bx))) < 1.75) turn = angd(ha, Math.atan2(by, bx)) > 0 ? -9 : 9; for (const f of S.finds) if (f.k !== 'star') { const fx = f.x - hx, fy = f.y - hy; if (Math.hypot(fx, fy) < 88 && Math.abs(angd(ha, Math.atan2(fy, fx))) < 1.5) turn = angd(ha, Math.atan2(fy, fx)) > 0 ? -9 : 9; } ha += Math.max(-m, Math.min(m, turn)); hx += Math.cos(ha) * STEP; hy += Math.sin(ha) * STEP; hs += STEP; PX.push(hx); PY.push(hy); PA.push(ha); } S.head = { x: hx, y: hy, a: ha };
    const a0 = L.a; place(); S.roll = Math.max(0, Math.min(1, S.roll + (Math.abs(angd(a0, L.a)) < ds * .005 ? dt / 2.5 : -dt * 1.2))); S.ensure(L.x, L.y, 760, 620);
    // plow
    ramT += dt; if (ramT > .125) { ramT = 0; const fx = L.x + Math.cos(L.a) * 22, fy = L.y + Math.sin(L.a) * 22; let hits = null; each(fx, fy, 9, p => { (hits = hits || []).push(p); hit(p, st.ram * (R.ram || 1) * (S.stoke ? 1.6 : 1), null); S.fx.push(['ram', p.x, p.y, p.t, p.dead ? 1 : 0]); if (!p.dead) { S.contact = .16; S.fuel -= st.ramCost; } }); if (hits && st.shock) { each(fx, fy, 38, q => { if (!hits.includes(q)) hit(q, st.ram * st.shock * (R.ram || 1) * (S.stoke ? 1.6 : 1), null); }); S.fx.push(['shock', fx, fy]); } }

    // fuel
    if (!dead && (!B.lit || B.pre)) { const nearB = !B.lit && Math.hypot(B.x - L.x, B.y - L.y) < 420; S.burnRate = (1 + ((S.t - S.fed) / st.ramp) ** 2) * (1 + (R.cold || 0)) * (S.stoke ? BAL.stokeBurn : 1) * (nearB ? 1.25 : 1) * (S.crew.stoker ? .8 : 1); S.fuel -= dt * S.burnRate; if (S.fuel <= 0 && st.wind && !S.winded) { S.winded = 1; S.fed = S.t * .3; S.fuel = st.wind; S.fx.push(['wind', L.x, L.y, st.wind]); } else if (S.fuel <= 0) { S.fuel = 0; S.phase = 'dying'; S.fx.push(['out']); } }
    if (B.lit) { B.litT += dt; if (B.litT > 7 && !B.pre && S.phase === 'ride') S.phase = 'won'; }
    if (events && S.phase === 'ride') stepFinds(dt);
    // guns
    for (const c of S.cars) { c.kick += dt; c.spin += dt * 16; if (c.kind !== 'gun' || S.phase === 'over') continue; if (c.type === 'lens') c.aim += dt * 1.5; if (c.type === 'rail') c.aim = S.lamp.a; if (dead) continue; c.cd -= dt * c.rate * (S.crew.gunner ? 1.25 : 1); let g = 0; while (c.cd <= 0 && g++ < 4) { if (FIRE[c.type](c)) { c.cd += 1; if (c.type !== 'saw' && c.type !== 'thumper') c.kick = 0; } else { c.cd = .15; } } }
    for (let i = later.length - 1; i >= 0; i--) { const q = later[i]; if ((q.t -= dt) <= 0) { later.splice(i, 1); if (q.f) q.f(); else blast(q.x, q.y, q.r, q.d, q.car, 0, q.k); } }
    // shots
    for (let i = S.shots.length - 1; i >= 0; i--) {
      const s = S.shots[i]; s.t += dt; if (s.tg.moth || s.k === 'riv') { s.tx = s.tg.x; s.ty = s.tg.y; } const u = Math.min(1, s.t / s.T); s.x = s.x0 + (s.tx - s.x0) * u; s.y = s.y0 + (s.ty - s.y0) * u; const ez = s.tg.moth ? s.tg.z : s.tg.b ? 30 : 6; s.z = s.z0 + (ez - s.z0) * u; if (s.k === 'shell') s.z += Math.sin(u * 3.14) * (30 + s.D * .28); if (s.k === 'rocket') { const w = Math.sin(u * 3.14) * s.w; s.x += -(s.ty - s.y0) / (s.D || 1) * w; s.y += (s.tx - s.x0) / (s.D || 1) * w; s.z += Math.sin(u * 3.14) * 34; }
      if (u >= 1) { S.shots.splice(i, 1); if (!s.tg.b) s.tg.inc -= s.d; const c = s.car; if (s.k === 'riv') { hit(s.tg, s.d, c); S.fx.push(['tick', s.x, s.y, s.z]); if (c.fx.tracer) ignite(s.tg, s.d * 2.2, c); if (c.fx.live) { const pts = [[s.x, s.y, 10]]; let n = 0; each(s.x, s.y, 46, p => { if (n < 2 && p !== s.tg && !p.dead && rnd() < .5) { n++; pts.push([p.x, p.y, 10]); hit(p, s.d * .7, c, 1); } }); if (n) S.fx.push(['bolt', pts, 1]); } } else blast(s.x, s.y, c.radius, s.d, c, c.fx.napalm && s.k === 'shell' || c.fx.hellfire && s.k === 'rocket', s.k); }
    }
    // fire
    burnT += dt; if (burnT > .25) { burnT = 0; if (st.burnlamp && !dead) each(L.x, L.y, S.lampR, p => { if (!lit(p)) return; p.hp -= p.max * st.burnlamp * .25; if (rnd() < .03) S.fx.push(['singe', p.x, p.y]); if (p.hp <= 0) { p.fa = Math.atan2(p.y - L.y, p.x - L.x); kill(p); } }); for (let i = S.burning.length - 1; i >= 0; i--) { const p = S.burning[i]; if (p.dead || p.burn <= 0) { S.burning[i] = S.burning[S.burning.length - 1]; S.burning.pop(); p.burn = 0; continue; } p.burn -= .25; const d = p.bd * .25; if (p.bc) S.dealt[p.bc.i] += Math.min(d, p.hp); p.hp -= d; if (PROPS[p.k].flam && p.gen < (R.dry ? 9 : 5) && rnd() < (R.dry ? .26 : .13)) each(p.x, p.y, 16, q => { if (q !== p && q.burn <= 0 && !q.dead && rnd() < .5 * (PROPS[q.k].flam || 0)) ignite(q, p.bd * .9, p.bc, p.gen + 1); }); if (p.hp <= 0) { p.fa = rnd() * 6.28; kill(p, p.bc); } } }
    // moths come to the light
    if (!dead && !B.lit) { mothT -= dt * (Math.hypot(B.x - L.x, B.y - L.y) < 460 ? 2.4 : 1); if (mothT <= 0) { mothT = R.moth.every * Math.max(.35, 1 - S.t / 260) * (.7 + rnd() * .6); const a = rnd() * 6.28, n = 1 + (rnd() * Math.min(4, 1 + S.t / 40) | 0), h = R.moth.hp * HP * (1 + S.t / 90); for (let i = 0; i < n; i++) S.moths.push({ moth: 1, x: L.x + Math.cos(a) * 470 + rnd() * 50, y: L.y + Math.sin(a) * 430 + rnd() * 50, z: 20, a, hp: h, max: h, r: 6, inc: 0, ht: -9, ph: rnd() * 6 }); } }
    for (let i = S.moths.length - 1; i >= 0; i--) { const m = S.moths[i]; if (m.dead) { S.moths[i] = S.moths[S.moths.length - 1]; S.moths.pop(); continue; } const lx = L.x + Math.cos(L.a) * 20, ly = L.y + Math.sin(L.a) * 20, d = Math.hypot(lx - m.x, ly - m.y), a = Math.atan2(ly - m.y, lx - m.x) + Math.sin(S.t * 3 + m.ph) * .7; m.a += angd(m.a, a) * Math.min(1, dt * 4); const v = Math.max(105, L.v * 1.35); m.x += Math.cos(m.a) * v * dt; m.y += Math.sin(m.a) * v * dt; m.z = 20 + Math.sin(S.t * 7 + m.ph) * 5; if (d < 14 && !dead) { m.dead = true; const n = S.crew.beekeeper ? 0 : BAL.moth; S.fuel -= n; S.fx.push(['bite', m.x, m.y, m.z, n]); calm(m); } }

  };
  S.ensure(0, 0, 900, 700); return S;
}

// What a coupling is really worth: the same four wagons, pair together against pair apart. node test/pairs.mjs [region]
import { G } from './load.mjs'; import { ride } from './bot.mjs';
const { CARS, COUPLINGS, trainStats } = G, r = +process.argv[2] || 0, L = [[2, 1, 1], [5, 3, 2], [8, 5, 4], [10, 7, 6], [12, 8, 6], [12, 9, 6], [12, 10, 6]][r], up = { slots: 6, tank: L[0], dmg: L[0], rate: L[1], reach: L[2] - 1, speed: L[1], plow: L[1] + 2, crit: Math.min(r, 4), lit: Math.min(r, 4), couple: Math.min(r, 4), steel: r > 3 ? 4 : 0, sap: r > 4 ? 4 : 0, void: r > 5 ? 4 : 0 }; for (const k in CARS) up['tune_' + k] = L[1] + (r > 2 ? 1 : 0);
const go = train => { let d = 0; for (let s = 1; s <= 6; s++) { const S = ride({ region: r, seed: s * 57, stats: trainStats({ up, train }), stage: 4 }, 1 / 30, 40); d += S.dealt.reduce((a, b) => a + b, 0) / S.t; } return d; };
const out = COUPLINGS.map(q => { const on = ['cargo', q.a, q.b, 'cargo'], off = [q.a, 'cargo', 'cargo', q.b]; return q.id + ' ' + (go(on) / go(off)).toFixed(2); });
console.log('region', r, out.join(', '));

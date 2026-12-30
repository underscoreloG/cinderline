// Same rides, one weapon at a time, plus good order against random order: node test/guns.mjs [region]
import { G } from './load.mjs'; import { ride } from './bot.mjs';
const { CARS, trainStats, vrng } = G, r = +process.argv[2] || 0, L = [[2, 1, 1], [5, 3, 2], [8, 5, 4], [10, 7, 6], [12, 8, 6], [12, 9, 6], [12, 10, 6]][r];
const up = { slots: 6, tank: L[0], dmg: L[0], rate: L[1], reach: L[2] - 1, speed: L[1], plow: L[1] + 2, crit: Math.min(r, 4), lit: Math.min(r, 4), couple: Math.min(r, 4), steel: r > 3 ? 4 : 0, sap: r > 4 ? 4 : 0, void: r > 5 ? 4 : 0, loot: 0 }; for (const k in CARS) up['tune_' + k] = L[1] + (r > 2 ? 1 : 0);
const go = train => { let d = 0, k = 0, t = 0; for (let s = 1; s <= 5; s++) { const S = ride({ region: r, seed: s * 31, stats: trainStats({ up, region: r, train }), stage: 4 }, 1 / 30, 60); d += S.dealt.reduce((a, b) => a + b, 0) / S.t; k += S.kills / S.t; t += S.t; } return [d / 5, k / 5]; };
const base = go(['repeater', 'repeater', 'repeater', 'repeater']); console.log('region', r, 'damage and kills per second against four repeaters');
for (const g in CARS) if (CARS[g].kind === 'gun') { const q = go([g, g, g, g]); console.log('  ' + g.padEnd(9), (q[0] / base[0]).toFixed(2), (q[1] / base[1]).toFixed(2)); }
const set = ['repeater', 'storm', 'powder', 'mortar', 'furnace', 'saw', 'dynamo', 'rocket', 'rail', 'mirror'], rnd = vrng(5), rs = Array.from({ length: 40 }, () => { const T = set.slice().sort(() => rnd() - .5); return [trainStats({ up, region: r, train: T }).dps, T]; }).sort((a, b) => a[0] - b[0]);
const lo = go(rs[2][1]), hi = go(rs[37][1]); console.log('  best order / worst order: shown x' + (rs[37][0] / rs[2][0]).toFixed(2) + ', ridden x' + (hi[0] / lo[0]).toFixed(2) + ' damage, x' + (hi[1] / lo[1]).toFixed(2) + ' kills');

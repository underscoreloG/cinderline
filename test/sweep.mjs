// Tries other numbers without editing the game: node test/sweep.mjs seed '{"pay":[..],"hp":[..],"cost":1.5}' (last three regions)
import { G } from './load.mjs'; const o = JSON.parse(process.argv[3]);
[4, 5, 6].forEach((r, i) => { const R = G.REGIONS[r]; if (o.pay) R.pay = o.pay[i]; if (o.hp) R.beacon.hp = o.hp[i] * 1e6; }); if (o.cost) ['steel', 'sap', 'void'].forEach((k, i) => { const n = G.NODE[k]; n.cost[k] = o.cost[i]; if (o.grow) n.grow = o.grow; });
process.argv = [process.argv[0], 'bot.mjs', process.argv[2], 'q']; await import('./bot.mjs?run');

// Loads the rules (no DOM) so node can play the game.
import fs from 'node:fs';
const r = f => fs.readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
export const G = new Function(['data.js', 'vox.js', 'sim.js'].map(r).join('\n') + '\nreturn {FINDS,CREW,RES,BAL,PROPS,REGIONS,LAST,CARS,COUPLINGS,NODES,NODE,costOf,wagonsOf,freight,trainStats,createRun,vrng,num};')();

// ---------- DATA: every number that shapes balance and look ----------
const RES = {
  wood: { name: 'Wood', c: '#d79a5b' }, stone: { name: 'Stone', c: '#a9b4c4' }, iron: { name: 'Iron', c: '#e0794a' },
  resin: { name: 'Resin', c: '#ffb52e' }, gold: { name: 'Gold', c: '#ffe066' }, glass: { name: 'Glass', c: '#7df0ff' }, steel: { name: 'Steel', c: '#c3d0dc' }, sap: { name: 'Sap', c: '#8dff8a' }, void: { name: 'Void glass', c: '#c77dff' }, ember: { name: 'Embers', c: '#ff5a36' },
};
const BAL = {
  fuel: 34, burnRamp: 1 / 95, speed: 62, lead: 58, radius: 62, ram: 5, ramCost: .16, lamp: 210, lit: .15, stokeSpeed: 1.6, stokeBurn: 2.1,
  locoLen: 44, carLen: 36, clear: 120, distHp: .00022, distLoot: .00038, crit: 3, moth: 1.4,
};
// mat: what flies off when it breaks. f: seconds of fuel. boom: [radius, damage].
const PROPS = {
  pine: { hp: 6, r: 7, loot: { wood: 1 }, mat: 'wood', flam: 1 }, oak: { hp: 11, r: 9, loot: { wood: 2 }, mat: 'wood', flam: 1 }, birch: { hp: 5, r: 6, loot: { wood: 1 }, mat: 'wood', flam: 1 },
  boulder: { hp: 16, r: 10, loot: { stone: 2 }, mat: 'rock' }, ironrock: { hp: 26, r: 11, loot: { iron: 2, stone: 1 }, mat: 'rock' }, coal: { hp: 12, r: 9, loot: { stone: 1 }, f: 1.5, mat: 'rock' },
  puff: { hp: 3, r: 7, loot: { wood: 1 }, boom: [46, 16], mat: 'soft' },
  cypress: { hp: 46, r: 9, loot: { wood: 4 }, mat: 'wood', flam: 1 }, willow: { hp: 64, r: 10, loot: { wood: 6 }, mat: 'wood', flam: 1 }, reed: { hp: 16, r: 6, loot: { wood: 1 }, mat: 'soft', flam: 1 },
  bogrock: { hp: 130, r: 11, loot: { stone: 7, iron: 2 }, mat: 'rock' }, resintree: { hp: 100, r: 9, loot: { resin: 2, wood: 2 }, mat: 'wood', flam: 1 }, peat: { hp: 80, r: 9, loot: { stone: 2 }, f: 1.6, mat: 'soft' }, glowcap: { hp: 22, r: 8, loot: { resin: 1 }, boom: [56, 110], mat: 'soft' },
  cactus: { hp: 300, r: 7, loot: { wood: 11 }, mat: 'soft' }, drytree: { hp: 260, r: 7, loot: { wood: 14 }, mat: 'wood', flam: 1 }, spire: { hp: 900, r: 13, loot: { stone: 26, iron: 9 }, mat: 'rock' }, goldrock: { hp: 820, r: 11, loot: { gold: 6, stone: 8 }, mat: 'rock' },
  barrel: { hp: 120, r: 6, loot: { iron: 5 }, boom: [70, 900], mat: 'wood', flam: 1 }, seam: { hp: 460, r: 10, loot: { stone: 8 }, f: 1.6, mat: 'rock' },
  frostpine: { hp: 2100, r: 9, loot: { wood: 46 }, mat: 'wood', flam: .35 }, iceboulder: { hp: 4300, r: 12, loot: { stone: 78, iron: 30 }, mat: 'glass' }, crystal: { hp: 4200, r: 10, loot: { glass: 7, gold: 5 }, boom: [52, 2600], mat: 'glass' }, glasstree: { hp: 2900, r: 8, loot: { glass: 5, resin: 12 }, mat: 'glass' }, vent: { hp: 2600, r: 10, loot: { stone: 30 }, f: 1.5, mat: 'rock' },
  wreck: { hp: 6000, r: 11, loot: { iron: 60, stone: 40 }, mat: 'metal' }, pylon: { hp: 9000, r: 8, loot: { steel: 3, iron: 50 }, mat: 'metal' }, pipes: { hp: 5000, r: 9, loot: { iron: 45 }, mat: 'metal' }, gastank: { hp: 3000, r: 9, loot: { steel: 1 }, boom: [66, 9000], mat: 'metal' },
  scrap: { hp: 11000, r: 12, loot: { stone: 130, iron: 90 }, mat: 'metal' }, engine: { hp: 13000, r: 12, loot: { steel: 9, gold: 12 }, mat: 'metal' }, coke: { hp: 7000, r: 10, loot: { stone: 60 }, f: 1.05, mat: 'rock' },
  giantfern: { hp: 14000, r: 8, loot: { wood: 130 }, mat: 'wood', flam: .6 }, fruit: { hp: 22000, r: 9, loot: { sap: 4, resin: 40 }, mat: 'wood', flam: .6 }, strangler: { hp: 27000, r: 10, loot: { wood: 220 }, mat: 'wood', flam: .6 }, spore: { hp: 8000, r: 8, loot: { sap: 1 }, boom: [60, 26000], mat: 'soft' },
  knot: { hp: 34000, r: 12, loot: { stone: 190, steel: 6 }, mat: 'soft' }, sapwell: { hp: 36000, r: 11, loot: { sap: 9, gold: 26 }, mat: 'soft' }, emberroot: { hp: 22000, r: 10, loot: { stone: 90 }, f: 1.05, mat: 'wood' },
  shade: { hp: 45000, r: 9, loot: { wood: 420 }, mat: 'soft' }, husk: { hp: 58000, r: 8, loot: { iron: 260, steel: 9 }, mat: 'soft' }, obelisk: { hp: 85000, r: 9, loot: { void: 4, stone: 260 }, mat: 'rock' }, rift: { hp: 26000, r: 8, loot: { void: 1 }, boom: [62, 90000], mat: 'glass' },
  monolith: { hp: 105000, r: 13, loot: { stone: 560, gold: 60 }, mat: 'rock' }, voidrock: { hp: 115000, r: 11, loot: { void: 9, sap: 9 }, mat: 'glass' }, emberstone: { hp: 70000, r: 10, loot: { stone: 200 }, f: 1.1, mat: 'rock' },
};
const PID = Object.keys(PROPS);
// trees: [type, weight] inside groves. rocks: inside outcrops. rare: sprinkled on outcrop cores.
const REGIONS = [
  { id: 'pines', name: 'Hollow Pines', rule: 'The first stretch of line. Glowing puffballs burst and set each other off.', trees: [['pine', 7], ['birch', 2], ['oak', 3], ['puff', .5]], rocks: [['boulder', 6], ['ironrock', 3], ['coal', 2.4]], decor: [['tuft', 6], ['fern', 2], ['flower', 1], [0, 1]],
    pay: .7, night: [8750, 9], beacon: { d: 1500, hp: 3600 }, moth: { hp: 5, every: 5.5 }, main: ['wood', 'stone', 'iron'],
    g: ['#0f211f', '#16302a', '#1f4234', '#2c5a3e', '#46774a'], dirt: '#3b2f2b', water: 0,
    amb: [.115, .17, .25], moon: [.30, .42, .58], fog: [.10, .19, .22], fogAmt: .22, dawn: [1.0, .62, .38], grade: { sat: 1.12, lift: [.004, .014, .026], gain: [1.05, 1.0, .97] } },
  { id: 'fen', name: 'Drowned Fen', rule: 'Everything is wet. Lightning jumps twice as far, but fire burns out in half the time.', wet: 1, trees: [['cypress', 6], ['willow', 3], ['reed', 4], ['resintree', 2.2], ['glowcap', .8]], rocks: [['bogrock', 5], ['peat', 2.6], ['resintree', 1.6]], decor: [['tuft', 5], ['cattail', 2.5], ['cap', .8], [0, 2]],
    pay: .23, night: [1125, 6.1], beacon: { d: 2100, hp: 60000 }, moth: { hp: 40, every: 4.6 }, main: ['resin', 'wood', 'iron'],
    g: ['#101c26', '#172a31', '#203b3b', '#335347', '#54714c'], dirt: '#2c2a2c', water: .47,
    amb: [.10, .175, .235], moon: [.30, .46, .52], fog: [.10, .24, .25], fogAmt: .48, dawn: [1.0, .70, .52], grade: { sat: 1.1, lift: [.002, .016, .026], gain: [.98, 1.04, 1.0] } },
  { id: 'mesa', name: 'Red Mesa', rule: 'Rock plates: every hit loses 6 damage, more on later nights, so heavy shots win. Fire spreads twice as fast.', armor: 6, dry: 1, trees: [['cactus', 5], ['drytree', 5], ['barrel', 1.1]], rocks: [['spire', 5], ['goldrock', 3.4], ['seam', 2.6], ['barrel', .5]], decor: [['dry', 5], ['bone', .12], ['pebble', 2.4], [0, 4]],
    pay: .055, night: [190, 6.1], beacon: { d: 2700, hp: 760000, pay: 1.6 }, moth: { hp: 300, every: 4 }, main: ['gold', 'stone', 'iron'],
    g: ['#33202c', '#50303a', '#744640', '#94624a', '#b58a5e'], dirt: '#4a2a30', water: 0,
    amb: [.17, .145, .24], moon: [.50, .40, .42], fog: [.24, .14, .16], fogAmt: .18, dawn: [1.0, .60, .30], grade: { sat: 1.0, lift: [.012, .006, .022], gain: [1.05, .99, .95] } },
  { id: 'frost', name: 'Frostglass', rule: 'The cold eats fuel 30% faster. Crystals burst into shards that crack their neighbours.', cold: .3, trees: [['frostpine', 7], ['glasstree', 2.4], ['crystal', 1]], rocks: [['iceboulder', 5], ['crystal', 3.2], ['vent', 2.6]], decor: [['drift', 1.1], ['shard', .5], ['icetuft', 3], ['pebble', .8], [0, 6]],
    pay: .086, night: [25, 1.83], beacon: { d: 3300, hp: 2300000, pay: 2.4 }, moth: { hp: 2200, every: 3.4 }, main: ['glass', 'gold', 'stone'],
    g: ['#3a4660', '#566682', '#7a8ea8', '#a3b8c8', '#d6e4ea'], dirt: '#2c3450', water: .30,  ice: 1,
    amb: [.125, .16, .25], moon: [.32, .42, .58], fog: [.13, .18, .28], fogAmt: .26, dawn: [1.0, .74, .62], grade: { sat: 1.0, lift: [.006, .010, .026], gain: [.98, 1.0, 1.06] } },
  { id: 'rust', name: 'Rustyard', rule: 'A drowned scrapyard. Your plow hits 5 times as hard here, so drive straight through things.', ram: 5, trees: [['wreck', 6], ['pipes', 4], ['pylon', 3], ['gastank', .9]], rocks: [['scrap', 5], ['engine', 3.2], ['coke', 2.6]], decor: [['bolt', 3], ['dry', 3], ['plate', 1.4], ['pebble', 1.6], [0, 4]],
    pay: .018, night: [9, 1.83], beacon: { d: 3300, hp: 54000000, pay: 2.4 }, moth: { hp: 6500, every: 3.4 }, main: ['steel', 'gold', 'iron'],
    g: ['#1d2326', '#2c3432', '#46483c', '#6a5a40', '#94744a'], dirt: '#4a2f26', water: .40,
    amb: [.15, .165, .19], moon: [.44, .46, .40], fog: [.20, .19, .14], fogAmt: .34, dawn: [1.0, .68, .40], grade: { sat: .98, lift: [.010, .012, .012], gain: [1.04, 1.01, .92] } },
  { id: 'over', name: 'Overgrowth', rule: 'What you break grows back after 15 seconds and pays again, except coal. Circle a good spot.', regrow: 15, trees: [['giantfern', 6], ['strangler', 3.4], ['fruit', 2.8], ['spore', .9]], rocks: [['knot', 5], ['sapwell', 3.2], ['emberroot', 2.6]], decor: [['fern', 6], ['frond', 3], ['cap', 1.4], ['flower', 1.6], [0, 1]],
    pay: .0105, night: [3.4, 1.46], beacon: { d: 3400, hp: 640000000, pay: 2.4 }, moth: { hp: 20000, every: 3.4 }, main: ['sap', 'gold', 'wood'],
    g: ['#0b2320', '#10362b', '#195238', '#2c7a40', '#6aa844'], dirt: '#2a2030', water: .22,
    amb: [.10, .19, .20], moon: [.34, .56, .46], fog: [.08, .26, .20], fogAmt: .36, dawn: [1.0, .80, .46], grade: { sat: 1.16, lift: [.004, .018, .020], gain: [.98, 1.05, .98] } },
  { id: 'dark', name: 'The Last Dark', rule: 'Your lamp shrinks as the fire dies, and anything outside the light takes half damage.', fade: 1, trees: [['shade', 6], ['husk', 4], ['obelisk', 2.6], ['rift', 1]], rocks: [['monolith', 5], ['voidrock', 3.2], ['emberstone', 2.8]], decor: [['wisp', 2], ['shard', .8], ['pebble', 2], ['ashtuft', 4], [0, 5]],
    pay: .0098, night: [1, 1.22], beacon: { d: 3600, hp: 4200000000, pay: 2.4 }, moth: { hp: 60000, every: 3 }, main: ['void', 'gold', 'stone'],
    g: ['#0d0a18', '#171128', '#241a3c', '#392852', '#5c4076'], dirt: '#1a0f1e', water: .18,
    amb: [.065, .052, .115], moon: [.17, .14, .31], fog: [.12, .07, .20], fogAmt: .34, dawn: [1.0, .78, .56], grade: { sat: 1.08, lift: [.006, .002, .020], gain: [1.02, .97, 1.06] } },
];
const LAST = REGIONS.length - 1;
// Chance finds along the line. w: how often, r: how close you must pass, life: seconds before it is gone, hint: shown the first time.
const FINDS = {
  crew: { w: 3, r: 80, c: '#ffd27a', icon: 'camp', name: 'Stranded crew', hint: 'Someone is waving a lantern out there. Pass close to take them aboard. The yellow arrow shows the way.' },
  coal: { w: 2.4, r: 80, c: '#ff9a4a', icon: 'coal', name: 'Coal stage', hint: 'An old coal stage, still full. Pass close to refill part of your fire.' },
  wagon: { w: 2, r: 80, c: '#8fe6ff', icon: 'lostcar', name: 'Lost wagon', hint: 'A lost wagon stands on a siding. Your last wagon has to pass close to it, then it hooks on for this ride.' },
  nest: { w: 2, r: 190, c: '#ff5a86', icon: 'nest', name: 'Moth nest', hint: 'A moth nest in a rich grove. Come close and they all wake up. Get rid of them and the hoard is yours.' },
  star: { w: 1.6, r: 55, c: '#e6b8ff', icon: 'star', name: 'Fallen star', life: 15, hint: 'A star fell. Run over it before it goes cold.' },
};
// Who you may find. Each one changes one rule until the ride ends.
const CREW = {
  stoker: { name: 'A stoker', icon: 'stoke', text: 'the fire burns 20% slower' },
  gunner: { name: 'A gunner', icon: 'rate', text: 'every wagon fires 25% faster' },
  scrapper: { name: 'A scrapper', icon: 'loot', text: 'everything pays 30% more' },
  keeper: { name: 'A lamp keeper', icon: 'lamp', text: 'your lamp reaches 35% farther' },
  beekeeper: { name: 'A moth keeper', icon: 'moth', text: 'moth bites cost no fuel' },
  layer: { name: 'A track layer', icon: 'curve', text: 'you turn 35% tighter' },
};
// Attack cars. dmg per hit, rate per second, range in px. Every number shows in the yard.
const CARS = {
  repeater: { name: 'Repeater', kind: 'gun', dmg: 3.6, rate: 3.6, range: 150, c: '#e8b04a', text: 'Fast rivets at a single target.' },
  saw: { name: 'Saw car', kind: 'gun', dmg: 4, rate: 6, range: 36, area: 1, c: '#c7d3de', text: 'Spinning blades cut everything beside the car.' },
  mortar: { name: 'Mortar', kind: 'gun', dmg: 20, rate: .62, range: 200, radius: 34, c: '#7d8f5a', text: 'Lobs a shell that hits everything where it lands.' },
  furnace: { name: 'Furnace', kind: 'gun', dmg: 2.2, rate: 3, range: 88, burn: 3, c: '#ff7a2e', text: 'Sets things on fire. Fire keeps burning and spreads.' },
  storm: { name: 'Storm coil', kind: 'gun', dmg: 9, rate: .95, range: 140, chain: 4, c: '#7fd8ff', text: 'Lightning that jumps from target to target.' },
  rocket: { name: 'Rocket rack', kind: 'gun', dmg: 15, rate: .42, range: 280, radius: 28, salvo: 3, c: '#e2574c', text: 'Three rockets at the farthest targets it can see.' },
  thumper: { name: 'Thumper', kind: 'gun', dmg: 11, rate: .42, range: 105, area: 1, c: '#b48ade', text: 'Slams the ground and hits everything around the car.' },
  lens: { name: 'Sunlens', kind: 'gun', dmg: 4.2, rate: 8, range: 175, beam: 1, c: '#fff0a8', text: 'A sweeping beam that cuts through everything in line.' },
  rail: { name: 'Rail gun', kind: 'gun', dmg: 30, rate: .4, range: 340, c: '#8dff8a', text: 'One huge shot, straight where your lamp points. It goes through everything.' },
  powder: { name: 'Powder car', kind: 'aid', c: '#8a5a44', text: 'Neighbours\' hits explode for 40% of their damage.' },
  dynamo: { name: 'Dynamo', kind: 'aid', c: '#58c79a', text: 'Neighbours fire 50% faster.' },
  spotter: { name: 'Spotter', kind: 'aid', c: '#6fa8ff', text: 'Neighbours reach 30% farther and crit 20% more often.' },
  cargo: { name: 'Cargo car', kind: 'aid', c: '#b98a52', text: 'All loot +15%. Neighbours\' kills drop 50% more.' },
  tender: { name: 'Tender', kind: 'aid', c: '#5c6474', text: '+9 s of fuel. Neighbours deal 20% more damage.' },
  mirror: { name: 'Mirror car', kind: 'aid', c: '#e9eef0', text: 'Everything within 110 m of it counts as lit. Neighbours deal 25% more damage.' },
};
// Two cars side by side form a coupling. fx is read by the simulation.
const COUPLINGS = [
  { id: 'live', a: 'repeater', b: 'storm', name: 'Live rounds', text: 'Rivets arc to 2 more targets.' },
  { id: 'tracer', a: 'repeater', b: 'furnace', name: 'Tracer', text: 'Rivets set targets on fire and hit burning ones 60% harder.' },
  { id: 'napalm', a: 'mortar', b: 'furnace', name: 'Napalm', text: 'Shells set the whole blast on fire and hit burning targets 60% harder.' },
  { id: 'arcsaw', a: 'saw', b: 'storm', name: 'Arc saw', text: 'Blades reach 60% farther.' },
  { id: 'splinter', a: 'saw', b: 'repeater', name: 'Splinters', text: 'Saw kills throw splinters at 3 targets.' },
  { id: 'barrage', a: 'mortar', b: 'rocket', name: 'Barrage', text: 'One more shell and one more rocket.' },
  { id: 'aftershock', a: 'thumper', b: 'mortar', name: 'Aftershock', text: 'Every slam is followed by a second one, 40% wider.' },
  { id: 'aurora', a: 'lens', b: 'storm', name: 'Aurora', text: 'The lens casts a second beam.' },
  { id: 'comet', a: 'rocket', b: 'lens', name: 'Comet', text: 'Rocket blasts are 60% wider.' },
  { id: 'magma', a: 'thumper', b: 'furnace', name: 'Magma', text: 'Slams set everything on fire and hit burning targets 60% harder.' },
  { id: 'hellfire', a: 'rocket', b: 'furnace', name: 'Hellfire', text: 'Rockets set the whole blast on fire and hit burning targets 60% harder.' },
  { id: 'grind', a: 'saw', b: 'thumper', name: 'Grindstone', text: 'Both land triple hits 25% more often.' },
  { id: 'arcrail', a: 'rail', b: 'storm', name: 'Arc rail', text: 'The shot arcs to 6 more targets along its way.' },
  { id: 'sunshot', a: 'rail', b: 'lens', name: 'Sunshot', text: 'The shot is twice as wide.' },
];
// ---------- UPGRADE MAP ----------
// val(level) is the number the simulation uses, fmt prints it, so what you read is what you get.
const pct = v => Math.round(v * 100) + '%', sec = v => (Math.round(v * 10) / 10) + ' s', mul = v => 'x' + (v < 10 ? v.toFixed(2) : v.toFixed(1)), num = v => { const a = Math.abs(v); return a >= 1e9 ? (v / 1e9).toFixed(1) + 'B' : a >= 1e6 ? (v / 1e6).toFixed(a >= 1e7 ? 0 : 1) + 'M' : a >= 1e4 ? (v / 1e3).toFixed(a >= 1e5 ? 0 : 1) + 'k' : a < 10 && v % 1 ? v.toFixed(1) : String(Math.round(v)); };
const LINES = { eng: { name: 'Engine line', c: '#4fd0c0' }, har: { name: 'Harvest line', c: '#8fce5a' }, gun: { name: 'Gun line', c: '#ff8a4a' }, aid: { name: 'Support line', c: '#7da2ff' }, yard: { name: 'Main line', c: '#ffd166' } };
const N = (id, line, x, y, req, name, text, max, cost, grow, val, fmt, extra) => ({ id, line, x, y, req, name, text, max, cost, grow, val, fmt, ...extra });
const NODES = [
  N('slots', 'yard', 0, 0, null, 'Train length', 'Wagons the engine can pull.', 10, { wood: 16 }, 1, l => 2 + l, v => v + ' wagons', { icon: 'coupler', slot: 1, costs: [{ wood: 16 }, { wood: 70, stone: 25 }, { wood: 260, stone: 120, iron: 50 }, { resin: 26, ember: 2 }, { resin: 150, ember: 3 }, { gold: 60, resin: 300, ember: 4 }, { gold: 420, ember: 5 }, { gold: 1500, glass: 40, ember: 5 }, { glass: 420, ember: 6 }, { glass: 1700, ember: 6 }] }),
  N('couple', 'yard', 0, -2, 'slots:3', 'Tight couplings', 'Extra damage for every wagon in a named coupling.', 4, { resin: 40, ember: 1 }, 5, l => .2 * l, v => '+' + pct(v), { icon: 'link' }),
  N('slot_steel', 'yard', -1, -2, 'couple:1', 'Steel frames', 'Room for one more wagon.', 1, { steel: 400 }, 1, l => l, v => '+' + v + ' wagon', { icon: 'frame', slot: 1 }),
  N('slot_sap', 'yard', -2, -2, 'slot_steel:1', 'Rooted couplers', 'Room for one more wagon.', 1, { sap: 700 }, 1, l => l, v => '+' + v + ' wagon', { icon: 'root', slot: 1 }),
  N('slot_void', 'yard', -3, -2, 'slot_sap:1', 'Void drawbar', 'Room for one more wagon.', 1, { void: 400 }, 1, l => l, v => '+' + v + ' wagon', { icon: 'hook', slot: 1 }),
  // engine
  N('tank', 'eng', -1, 0, 'slots:0', 'Bigger firebox', 'Seconds of fuel you leave the station with.', 10, { wood: 10 }, 2.05, l => BAL.fuel + 6 * l, sec, { icon: 'fuel' }),
  N('speed', 'eng', -2, 0, 'tank:1', 'Valve gear', 'Top speed. Faster means more ground per second of fuel.', 8, { wood: 22, stone: 6 }, 2.5, l => 62 + 9 * l, v => Math.round(v) + ' km/h', { icon: 'speed' }),
  N('plow', 'eng', -3, 0, 'speed:1', 'Iron plow', 'Damage each time the plow hits something. 8 hits a second.', 10, { stone: 12, iron: 4 }, 2.4, l => BAL.ram * Math.pow(1.85, l), num, { icon: 'plow' }),
  N('skirt', 'eng', -4, 0, 'plow:2', 'Riveted skirt', 'Fuel lost per plow hit that does not break the target.', 5, { stone: 90, iron: 40 }, 2.9, l => BAL.ramCost * Math.pow(.72, l), v => v.toFixed(2) + ' s', { icon: 'shield' }),
  N('ramp', 'eng', -2, 1, 'speed:2', 'Dry coal', 'The fire gets hungrier as you ride. Time until it burns double.', 6, { wood: 120, iron: 25 }, 2.8, l => 75 + 7 * l, sec, { icon: 'coal' }),
  N('stoke', 'eng', -3, 1, 'ramp:1', 'Blower', 'Stoke speed, while you hold the button.', 4, { iron: 70, wood: 100 }, 4, l => 1.6 + .2 * l, mul, { icon: 'stoke' }),
  N('steer', 'eng', -4, 1, 'stoke:1', 'Track crew', 'Tightest curve the crew can lay. Smaller is better.', 4, { wood: 260, iron: 80 }, 4, l => BAL.radius * Math.pow(.87, l), v => Math.round(v) + ' m', { icon: 'curve' }),
  N('lamp', 'eng', -2, -1, 'speed:1', 'Headlamp', 'How far the lamp reaches.', 6, { wood: 30, iron: 8 }, 2.9, l => BAL.lamp + 32 * l, v => Math.round(v) + ' m', { icon: 'lamp' }),
  N('lit', 'eng', -3, -1, 'lamp:1', 'Marked by light', 'Extra damage to anything your lamp is on.', 6, { iron: 45, stone: 60 }, 3, l => BAL.lit + .12 * l, v => '+' + pct(v), { icon: 'eye' }),
  N('wind', 'eng', -1, -1, 'tank:4', 'Second wind', 'Once per ride, a dead fire relights with this much fuel and half its hunger.', 4, { resin: 60, iron: 400 }, 4.2, l => l && 4 + 2 * l, sec, { icon: 'wind' }),
  N('burnlamp', 'eng', -4, -1, 'lit:2', 'Burning lamp', 'Health that things in your lamp lose every second. Beacons and moths do not.', 5, { gold: 60, resin: 200 }, 3.4, l => .03 * l, pct, { icon: 'glassfire' }),
  N('shock', 'eng', -5, 0, 'skirt:1', 'Shock plow', 'Share of the plow damage that also hits everything around the plow.', 5, { iron: 900, stone: 1200 }, 3.4, l => .4 * l, pct, { icon: 'shock' }),
  N('straight', 'eng', -5, 1, 'steer:1', 'Long straights', 'Speed the train builds up while it runs straight. Curves take it away.', 5, { resin: 40, wood: 1500 }, 3.4, l => .1 * l, v => '+' + pct(v), { icon: 'straight' }),
  // harvest
  N('loot', 'har', 0, 1, 'slots:1', 'Sawmill', 'Everything you gather, multiplied.', 10, { wood: 30, stone: 10 }, 2.35, l => 1 + .22 * l, mul, { icon: 'loot' }),
  N('coalv', 'har', 0, 2, 'loot:1', 'Clean burn', 'Fuel you get from glowing coal.', 6, { stone: 40, wood: 50 }, 2.7, l => 1 + .2 * l, mul, { icon: 'burn' }),
  N('veins', 'har', 1, 2, 'coalv:1', 'Prospector', 'How often ore and coal turn up.', 5, { stone: 110, iron: 40 }, 3, l => 1 + .35 * l, mul, { icon: 'pick' }),
  N('express', 'har', -1, 2, 'coalv:1', 'Night express', 'Extra loot per kilometre from the station.', 5, { wood: 220, iron: 60 }, 3, l => .38 + .22 * l, v => '+' + pct(v) + ' / km', { icon: 'moon' }),
  N('bounty', 'har', -2, 2, 'express:1', 'Moth nets', 'Fuel you win back for every soot moth you burn.', 4, { resin: 14, wood: 200 }, 3.4, l => .35 * l, v => '+' + v.toFixed(2) + ' s', { icon: 'moth' }),
  N('silk', 'har', -3, 2, 'bounty:1', 'Moth silk', 'What a burned soot moth pays.', 4, { resin: 50, wood: 900 }, 3.6, l => 1 + .5 * l, mul, { icon: 'silk' }),
  N('hot', 'har', -1, 1, 'loot:3', 'Hot haul', 'Extra loot from everything you break while you stoke.', 5, { wood: 700, iron: 160 }, 3.4, l => .06 * l, v => '+' + pct(v), { icon: 'hot' }),
  N('freight', 'har', 1, 1, 'loot:4', 'Morning freight', 'What every other lit region sends home after each ride. Rides under a minute bring less.', 5, { wood: 500, stone: 260 }, 3.4, l => 20 * l, v => v + ' crates', { icon: 'freight' }),
  N('lode', 'har', 2, 2, 'veins:2', 'Motherlode', 'Chance that something you break pays 10 times.', 5, { iron: 700, stone: 900 }, 3.4, l => .01 * l, pct, { icon: 'lode' }),
  N('fuse', 'har', 3, 2, 'lode:1', 'Short fuses', 'Reach and damage of the explosions you set off in nature.', 5, { gold: 30, iron: 1200 }, 3.4, l => 1 + .05 * l, mul, { icon: 'fuse' }),
  // guns
  N('dmg', 'gun', 1, 0, 'slots:0', 'Gunsmith', 'Damage of every wagon.', 12, { wood: 12 }, 2.2, l => Math.pow(1.24, l), mul, { icon: 'dmg' }),
  N('rate', 'gun', 2, 0, 'dmg:2', 'Loaders', 'Fire rate of every wagon.', 7, { wood: 60, stone: 30 }, 2.6, l => 1 + .11 * l, mul, { icon: 'rate' }),
  N('reach', 'gun', 3, 0, 'rate:1', 'Long barrels', 'Range of every wagon.', 5, { stone: 80, iron: 30 }, 3, l => 1 + .08 * l, mul, { icon: 'range' }),
  N('crit', 'gun', 4, 0, 'reach:1', 'Weak points', 'Chance to hit for triple damage.', 6, { iron: 120, stone: 100 }, 2.9, l => .05 * l, pct, { icon: 'crit' }),
  N('steel', 'gun', 5, 0, 'crit:4', 'Steel rifling', 'Damage of every wagon, on top of the gunsmith.', 10, { steel: 110 }, 1.95, l => Math.pow(1.22, l), mul, { icon: 'steel' }),
  N('sap', 'gun', 6, 0, 'steel:1', 'Living powder', 'Damage of every wagon, on top of the rest.', 10, { sap: 190 }, 1.95, l => Math.pow(1.22, l), mul, { icon: 'sap' }),
  N('void', 'gun', 7, 0, 'sap:1', 'Void lenses', 'Damage of every wagon, on top of the rest.', 14, { void: 90 }, 1.8, l => Math.pow(1.22, l), mul, { icon: 'void' }),
];
{ // wagons: one node to buy copies, one to tune. Both hang off the gun and support lines.
  const G = [['repeater', 1, -1, 'dmg:1', { wood: 45 }, { wood: 24, stone: 8 }], ['mortar', 2, -1, 'rate:1', { wood: 60, stone: 40 }, { stone: 45, iron: 10 }], ['saw', 3, -1, 'reach:1', { iron: 34, wood: 90 }, { iron: 30, wood: 80 }], ['furnace', 4, -1, 'reach:1', { iron: 60, stone: 90 }, { iron: 45, stone: 60 }], ['storm', 5, -1, 'crit:1', { iron: 130, resin: 6 }, { resin: 12, iron: 80 }], ['thumper', 6, -1, 'crit:2', { resin: 60, stone: 500 }, { resin: 40, stone: 400 }], ['rocket', 7, -1, 'crit:2', { resin: 120, iron: 400 }, { resin: 70, iron: 300 }], ['lens', 8, -1, 'crit:3', { gold: 60, resin: 200 }, { gold: 45, resin: 120 }], ['rail', 9, -1, 'crit:4', { steel: 60, iron: 9000 }, { steel: 30, gold: 400 }]];
  for (const [k, x, y, req, buy, tune] of G) { NODES.push(N('car_' + k, 'gun', x, y, req, CARS[k].name, CARS[k].text, 3, buy, 6, l => l + (k === 'repeater' ? 1 : 0), v => v + ' owned', { car: k })); NODES.push(N('tune_' + k, 'gun', x, y - 1, k === 'repeater' ? 'dmg:1' : 'car_' + k + ':1', CARS[k].name + ' tuning', 'Damage of every ' + CARS[k].name.toLowerCase() + '.', 9, tune, 2.45, l => Math.pow(1.3, l), mul, { icon: 'tune', of: k })); }
  const A = [['tender', 2, 1, 'rate:1', { wood: 130, iron: 24 }], ['cargo', 3, 1, 'reach:1', { wood: 240, iron: 50 }], ['spotter', 4, 1, 'crit:1', { iron: 160, stone: 260 }], ['dynamo', 5, 1, 'crit:1', { resin: 26, iron: 220 }], ['powder', 6, 1, 'crit:2', { resin: 70, stone: 600 }], ['mirror', 7, 1, 'crit:4', { sap: 40, glass: 3000 }]];
  for (const [k, x, y, req, buy] of A) NODES.push(N('car_' + k, 'aid', x, y, req, CARS[k].name, CARS[k].text, 3, buy, 7, l => l, v => v + ' owned', { car: k }));
}
const NODE = Object.fromEntries(NODES.map(n => [n.id, n]));
const wagonsOf = up => NODES.reduce((s, n) => s + (n.slot ? n.val(up[n.id] || 0) : 0), 0);
const costOf = (n, l) => { if (n.costs) return n.costs[l]; const o = {}; for (const k in n.cost) o[k] = Math.ceil(n.cost[k] * Math.pow(n.grow, l)); return o; };

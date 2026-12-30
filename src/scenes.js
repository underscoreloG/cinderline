// ---------- SCENES: the drawing on each line map card, made of the game's own models seen from the side ----------
const SCENE = (() => {
  const H = 54, HZ = 31, TR = 46; // height, horizon and rail rows, in card pixels
  const rgb8 = h => hex3(h).map(v => v * 255), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // front row: [model, x 0..1, foot row, size, flip]. back: models of the two hazy rows. sky: top, middle, horizon
  const DEF = {
    pines: { sky: ['#0c1730', '#1b3a52', '#4d8286'], back: ['pine', 'pine', 'oak'], front: [['pine', .04, 41, .72], ['birch', .15, 39, .5], ['oak', .27, 40, .56], ['pine', .41, 39, .6, 1], ['ironrock', .53, 42, .5], ['pine', .63, 40, .74], ['puff', .73, 43, .6], ['pine', .98, 42, .66, 1]], low: ['tuft', 'fern', 'tuft', 'flower'], fly: '#d8f08a' },
    fen: { sky: ['#0d1a2c', '#1f4350', '#6b9a86'], back: ['cypress', 'willow', 'cypress'], wet: 1, mist: 1, front: [['cypress', .05, 39, .72], ['willow', .24, 39, .66], ['resintree', .43, 40, .6], ['glowcap', .55, 41, .62], ['cypress', .66, 39, .7, 1], ['reed', .75, 42, .5], ['reed', .98, 42, .56]], low: ['cattail', 'reed', 'cattail', 'cap'], fly: '#ffc45e' },
    mesa: { sky: ['#241636', '#6a2f4c', '#d8784e'], buttes: 1, back: ['spire', 'drytree'], front: [['spire', .06, 40, .7], ['cactus', .2, 41, .58], ['goldrock', .32, 42, .56], ['drytree', .46, 40, .56], ['spire', .61, 40, .62, 1], ['barrel', .72, 43, .5], ['cactus', .98, 42, .62, 1]], low: ['dry', 'pebble', 'dry', 'pebble'] },
    frost: { sky: ['#0e1a3c', '#294a78', '#90b8d4'], peaks: 1, aurora: 1, back: ['frostpine', 'frostpine'], wet: 1, front: [['frostpine', .05, 40, .7], ['crystal', .19, 42, .66], ['frostpine', .31, 39, .58, 1], ['glasstree', .45, 40, .62], ['iceboulder', .59, 42, .54], ['frostpine', .69, 40, .72], ['crystal', .98, 42, .6, 1]], low: ['icetuft', 'pebble', 'icetuft', 'shard'], snow: 1 },
    rust: { sky: ['#15191d', '#3f4035', '#a98a50'], works: 1, back: ['wreck', 'pylon', 'scrap'], wet: 1, mist: 1, front: [['pylon', .07, 40, .56], ['wreck', .2, 42, .6], ['gastank', .34, 41, .6], ['pylon', .47, 39, .5], ['engine', .58, 42, .56, 1], ['pipes', .71, 41, .6], ['scrap', .98, 42, .6]], low: ['bolt', 'dry', 'plate', 'dry'] },
    over: { sky: ['#06201f', '#14503f', '#6fae62'], back: ['strangler', 'giantfern', 'fruit'], vines: 1, front: [['strangler', .05, 41, .74], ['giantfern', .19, 42, .66], ['fruit', .33, 40, .64], ['spore', .46, 42, .6], ['strangler', .58, 40, .66, 1], ['giantfern', .71, 42, .58, 1], ['fruit', .99, 41, .62]], low: ['fern', 'frond', 'flower', 'fern'], fly: '#a6ff9a' },
    dark: { sky: ['#07050f', '#1c1233', '#4b2f74'], eclipse: 1, back: ['shade', 'obelisk', 'husk'], front: [['shade', .05, 41, .68], ['obelisk', .19, 41, .66], ['rift', .32, 42, .7], ['husk', .45, 41, .62], ['monolith', .58, 42, .54], ['shade', .7, 40, .66, 1], ['voidrock', .97, 42, .62]], low: ['ashtuft', 'wisp', 'ashtuft', 'pebble'], eyes: 1 },
  };
  const cache = {};
  // one voxel model as a small picture: front view tipped a little so the tops show, averaged down to size k
  const shot = (key, make, k) => cache[key + k] || (cache[key + k] = (() => {
    const v = make(), w = v.w, h = v.h + Math.ceil(v.d * .4), big = new Float32Array(w * h * 5);
    for (let y = 0; y < v.d; y++) for (let z = 0; z < v.h; z++) for (let x = 0; x < w; x++) {
      const id = v.a[x + w * (y + v.d * z)]; if (!id) continue; const M = VMAT[id], top = !v.g(x, y, z + 1), l = M.e > .3 ? 255 : 255 * ((top ? 1.3 : .92) + (v.g(x + 1, y, z) ? 0 : .22) - (v.g(x - 1, y, z) ? 0 : .22)), o = (x + w * (v.h - 1 - z + (y * .4 | 0))) * 5;
      big[o] = M.c[0] * l; big[o + 1] = M.c[1] * l; big[o + 2] = M.c[2] * l; big[o + 3] = 1; big[o + 4] = M.e;
    }
    const W2 = Math.ceil(w * k), H2 = Math.ceil(h * k), p = new Float32Array(W2 * H2 * 5);
    for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) {
      const s = [0, 0, 0, 0, 0]; let n = 0; for (let b = y / k | 0; b < Math.min(h, (y + 1) / k); b++) for (let a = x / k | 0; a < Math.min(w, (x + 1) / k); a++) { const o = (a + b * w) * 5; n++; for (let i = 0; i < 5; i++) s[i] += big[o + i]; }
      if (s[3] < n * .4) continue; const o = (x + y * W2) * 5; for (const i of [0, 1, 2, 4]) p[o + i] = s[i] / s[3]; p[o + 3] = 1;
    }
    return { w: W2, h: H2, p, foot: Math.round(v.d * .22 * k) };
  })());
  const nature = (t, k, n = 0) => shot(t + n, () => {
    const v = NATURE[t](vrng(77 + n * 131 + t.length * 7 + t.charCodeAt(0)));
    if (t === 'willow') for (let x = 0; x < v.w; x++) { const e = Math.abs(x - 19) - 7; if (e > 0) v.box(x, 0, 40 - e ** 1.4 | 0, x, v.d - 1, v.h - 1, 0); } // from the side its curtain of leaves is a box, so round the shoulders
    return v;
  }, k);

  // o: lit, known, sel (the train stands here), stage 1..4 of the beacon's shadow
  return (r, W, o) => {
    const R = REGIONS[r], D = DEF[R.id], rnd = vrng(r * 97 + 5), buf = new Float32Array(W * H * 3), glows = [];
    const set = (x, y, c, a = 1) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (x + y * W) * 3; for (let j = 0; j < 3; j++) buf[i + j] += (c[j] - buf[i + j]) * a; };
    const add = (x, y, c, a) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (x + y * W) * 3; for (let j = 0; j < 3; j++) buf[i + j] += c[j] * a; };
    const glow = (x, y, q, c, a) => { for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) { const d = Math.hypot(i, j) / q; if (d < 1) add(x + i, y + j, c, a * (1 - d) ** 2); } };
    const S = o.lit ? [mix(rgb8(D.sky[1]), [96, 110, 160], .6), [226, 142, 112], R.dawn.map(v => v * 255)] : D.sky.map(rgb8), haze = mix(S[1], S[2], .45), G = R.g.map(rgb8), tint = o.lit ? [1.3, 1.12, .98] : [1.12, 1.14, 1.2];
    // a sprite standing at column x, row y. far 0..1 sinks it into the haze
    const put = (s, x, y, far = 0, flip = 0, edge = 0) => { const x0 = Math.round(x - s.w / 2), y0 = y - s.h + 1 + s.foot; if (edge) for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) if (s.p[(i + j * s.w) * 5 + 3]) for (const [a, b] of [[1, 0], [-1, 0], [0, -1]]) set(x0 + i + a, y0 + j + b, [10, 13, 20]); for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const q = ((flip ? s.w - 1 - i : i) + j * s.w) * 5; if (!s.p[q + 3]) continue; const e = s.p[q + 4], c = [0, 1, 2].map(n => s.p[q + n] * (e > .3 ? 1 : tint[n])); set(x0 + i, y0 + j, far ? mix(c, haze, far) : c); if (e > .45 && !far) glows.push([x0 + i, y0 + j, c, e]); } };

    // sky, in dithered steps
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const t = Math.min(1, Math.floor(y / HZ * 9 + BAY[(x & 3) + (y & 3) * 4] / 16) / 9), c = t < .5 ? mix(S[0], S[1], t * 2) : mix(S[1], S[2], t * 2 - 1); set(x, y, c); }
    if (!o.lit) for (let i = 0; i < W / 3; i++) set(rnd() * W, rnd() * 20, [225, 232, 255], .15 + rnd() * .5);
    const disc = (cx, cy, q, c, a = 1) => { for (let y = -q; y <= q; y++) for (let x = -q; x <= q; x++) if (Math.hypot(x, y) <= q + .2) set(cx + x, cy + y, c, a); };
    const mx = Math.round(W * .52);
    if (o.lit) { glow(mx, HZ - 4, 24, [255, 190, 90], .5); disc(mx, HZ - 6, 7, [255, 236, 180]); }
    else if (D.eclipse) { glow(mx, 13, 24, [150, 80, 255], .55); disc(mx, 13, 9, [214, 176, 255]); disc(mx, 13, 8, [6, 4, 12]); }
    else { glow(mx, 9, 15, [120, 150, 190], .35); disc(mx, 9, 4, [226, 232, 226]); set(mx - 1, 8, [180, 190, 196]); set(mx + 1, 10, [180, 190, 196]); set(mx + 2, 8, [196, 204, 208]); }
    if (D.aurora && !o.lit) for (let x = 0; x < W; x++) { const y = 9 + Math.sin(x * .07 + 1) * 4 + vn(x / 9, 3) * 4, l = 7 + vn(x / 3, 8) * 8; for (let k = 0; k < l; k++) add(x, y + k - 3, k < l * .5 ? [70, 255, 190] : [130, 110, 255], .4 * (1 - k / l)); }

    // what stands on the horizon
    const wall = (x, y, c) => { for (; y < H; y++) set(x, y, c); };
    if (D.peaks) for (const [n, f, h] of [[0, .55, 20], [1, .25, 13]]) for (let x = 0; x < W; x++) { const u = x / (24 - n * 7) + n * 3.3, t = Math.abs(u - Math.floor(u) - .5) * 2, y = HZ - h * (1 - t) * (.6 + .5 * vn(Math.floor(u) * 3.7, n)) - vn(x / 2, n) * 2 | 0; for (let j = y; j < H; j++) set(x, j, mix(j - y < 5 - (x & 1) * 2 ? [232, 244, 252] : u % 1 > .5 ? [52, 80, 124] : [92, 128, 170], haze, f)); }
    if (D.buttes) for (const [n, f, h] of [[0, .6, 17], [1, .3, 11]]) for (let x = 0; x < W; x++) { const q = vn(x / (13 - n * 3) + n * 20, 4), y = HZ - (q > .56 ? h : q > .5 ? h * .72 : q > .43 ? h * .35 : 1) | 0; for (let j = y; j < H; j++) set(x, j, mix(rgb8(['#dd8250', '#b14f3a', '#7f3232', '#b14f3a', '#993f36'][(j + n) % 5]), haze, f)); }
    if (D.works) { const c = mix([26, 27, 27], haze, .32); for (let x = 0; x < W; x++) wall(x, HZ - 3 - (vn(Math.floor(x / 7), 9) * 9 | 0) - (x % 7 < 3 ? 1 : 0), c); for (const f of [.13, .28, .4, .66, .77]) { const x = W * f | 0, h = 15 + rnd() * 9 | 0; for (let k = 0; k < 3; k++) wall(x + k, HZ - h, c); set(x + 1, HZ - h, [255, 110, 60]); for (let k = 0; k < 26; k++) { const u = k / 26; disc(x + 1 + u * 18, HZ - h - 2 - u * 9 + Math.sin(k) * 1.2 | 0, 1 + u * 2.4 | 0, mix([44, 44, 42], haze, .4), .16); } } for (let i = 0; i < W / 4; i++) set(rnd() * W, HZ - 1 - rnd() * 5, [255, 190, 90], .75); }
    if (!D.peaks && !D.buttes && !D.works) for (let x = 0; x < W; x++) wall(x, HZ - 3 - vn(x / 15, r) * 6 | 0, mix(G[1], haze, .5));
    for (const [k, y, f, gap] of [[.26, HZ + 1, .62, 7], [.4, HZ + 4, .34, 13]]) for (let x = rnd() * 5, i = 0; x < W + 5; x += gap * (.7 + rnd() * .6), i++) { const t = D.back[i % D.back.length]; if (rnd() < .85) put(nature(t, k, i % 3), x, y + rnd() * 2 | 0, f, i & 1); if (k < .3) continue; }

    // ground, then pools that mirror what is above them
    for (let x = 0; x < W; x++) for (let y = HZ + 2 + vn(x / 9, 40 + r) * 3 | 0; y < H; y++) { const q = vn(x / 11, y / 3 + r * 9) * 2.6 + vn(x / 3, y) * 1.1 + (y - HZ) / 26 + BAY[(x & 3) + (y & 3) * 4] / 26; if (y < HZ + 6 && buf[(x + y * W) * 3 + 1] > 0 && y < HZ + 3) continue; set(x, y, G[Math.max(0, Math.min(4, q | 0))].map((v, i) => v * tint[i]), y < HZ + 5 ? .8 : 1); }
    for (const [t, x, y, k, flip] of D.front) put(nature(t, k, t.length % 3), x * W, y, 0, flip);
    const bx = Math.round(W * .86), bk = .34; put(shot('beacon' + (o.lit ? 1 : 0), () => MODELS.beacon(o.lit), bk), bx, 42); if (!o.lit) { const s = Math.min(3, 4 - Math.max(1, o.stage)); put(shot('snuf' + s, () => MODELS.snuffer(s), bk), bx, 43); }
    if (D.wet) { const src = buf.slice(), y0 = 43, c = R.ice ? [120, 176, 214] : mix(G[1], S[1], .5); for (let y = y0; y < H; y++) for (let x = 0; x < W; x++) if (vn(x / 13 + 7, y / 5 + r) > .47) { const up = Math.max(0, 2 * y0 - y - 1), i = (Math.max(0, Math.min(W - 1, x + (y & 1 ? 1 : 0))) + up * W) * 3; set(x, y, mix([src[i], src[i + 1], src[i + 2]], c, R.ice ? .55 : .4)); if (rnd() < .03) set(x, y, [210, 226, 230], .5); } }

    // the line, and the train on the region you are about to ride
    for (let x = 0; x < W; x++) { if (x % 4 < 2) for (let y = TR; y < TR + 4; y++) set(x, y, y === TR + 3 ? [30, 22, 22] : [84, 58, 44]); set(x, TR, [168, 180, 196]); set(x, TR + 1, [52, 58, 72], .7); set(x, TR + 3, [196, 206, 218]); }
    if (o.sel) { const x = Math.round(W * .3); put(shot('car', () => MODELS.car('cargo'), .54), x - 22, TR + 1, 0, 0, 1); put(shot('loco', () => MODELS.loco(), .54), x, TR + 1, 0, 0, 1); for (let k = 0; k < 34; k++) for (let j = -k * .22; j <= k * .22; j++) add(x + 12 + k, TR - 9 + j + k * .12, [255, 214, 130], .42 * (1 - k / 34)); for (let k = 0; k < 9; k++) disc(x + 7 - k * 2.2 | 0, TR - 20 - k * 1.5 | 0, 1 + k / 3 | 0, [206, 208, 214], .3 - k * .025); }
    for (let x = 3, i = 0; x < W; x += 7 + rnd() * 9, i++) put(nature(D.low[i % 4], .55, i % 3), x, H - 1 - (rnd() * 2 | 0), 0, i & 1);
    if (D.vines) for (let x = 0; x < W; x++) { const l = 2 + vn(x / 7, 2) * 6 + (x % 9 === 4 ? 5 + vn(x, 5) * 11 : 0); for (let y = 0; y < l; y++) set(x + (y > 6 ? Math.sin(y * .7) * .8 : 0), y, rgb8(['#0d3328', '#1a5a38', '#123f2c'][(x * 7 + y * 3) % 3])); if (x % 18 === 4) set(x, l, [224, 80, 138]); }

    // light and air
    for (const [x, y, c, e] of glows) if ((x + y) % 2 === 0) glow(x, y, 4, c, .1 * e);
    const by = 43 - 88 * bk | 0; if (o.lit) { glow(bx, by, 20, [255, 214, 130], .8); for (const s of [-1, 1]) for (let k = 0; k < W * .6; k++) for (let j = -k * .07; j <= k * .07; j++) add(bx + s * k, by + j - k * .04, [255, 220, 150], .22 * (1 - k / (W * .6))); } else glow(bx, by, 11, [255, 60, 110], .75);
    if (D.mist) for (let y = HZ - 2; y < TR; y++) for (let x = 0; x < W; x++) { const q = vn(x / 17 + y * .3, y / 3 + 60); if (q > .5) set(x, y, haze, (q - .5) * 1.1); }
    if (D.snow) for (let i = 0; i < W / 2.4; i++) set(rnd() * W, rnd() * H, [240, 248, 255], .4 + rnd() * .6);
    if (D.fly) for (let i = 0; i < W / 14; i++) { const x = rnd() * W | 0, y = HZ - 6 + rnd() * 18 | 0; set(x, y, rgb8(D.fly)); glow(x, y, 3, rgb8(D.fly), .3); }
    if (D.eyes) for (let i = 0; i < W / 24; i++) { const x = 4 + rnd() * (W - 12) | 0, y = HZ + 2 + rnd() * 8 | 0; for (const k of [0, 3]) { set(x + k, y, [255, 63, 110]); glow(x + k, y, 3, [255, 40, 90], .25); } }

    const im = new ImageData(W, H); for (let i = 0; i < W * H; i++) { const l = o.known ? 0 : .78; for (let j = 0; j < 3; j++) im.data[i * 4 + j] = buf[i * 3 + j] * (1 - l) + [16, 22, 34][j] * l; im.data[i * 4 + 3] = 255; } return im;
  };
})();

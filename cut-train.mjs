// Cuts the train sounds in src/sfx from the full recordings in originals/. Needs ffmpeg: node cut-train.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const at = p => fileURLToPath(new URL(p, import.meta.url));
const ff = a => { const r = spawnSync('ffmpeg', ['-hide_banner', '-nostdin', '-y', ...a], { encoding: 'utf8' }); if (r.status) throw new Error(r.stderr.slice(-600)); return r.stderr; };
const GAR = 'garratt406.ogg', MP3 = ['-ac', '1', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '56k', '-map_metadata', '-1'];
const LEVEL = 'acompressor=threshold=-40dB:ratio=6:attack=5:release=120:makeup=12dB'; // evens out far-away recordings

// name: [file, from, to, fade out, low cut in Hz, extra filter]
const CLIPS = {
  chuff1: [GAR, 15.07, 15.52, .2, 80], chuff2: [GAR, 16.00, 16.42, .2, 80], chuff3: [GAR, 16.83, 17.27, .2, 80], chuff4: [GAR, 18.35, 18.77, .2, 80],
  clack1: ['3020.mp3', 33.165, 33.40, .12, 350], clack2: ['3020.mp3', 34.565, 34.74, .1, 350], clack3: ['3020.mp3', 6.165, 6.33, .1, 350],
  whistle1: ['3013.mp3', .6, 2.0, .15, 300, LEVEL], whistle2: ['3014.mp3', .5, 1.95, .1, 300, LEVEL], whistle3: ['3011.mp3', .75, 2.95, .2, 300],
  steam: ['3021.mp3', 28.4, 31.4, .7, 120], stop: ['3015.mp3', 1.2, 5.85, 1, 120, LEVEL],
};
for (const [name, [file, a, b, out, cut, extra]] of Object.entries(CLIPS)) {
  const fx = [`highpass=f=${cut}`, extra, 'afade=t=in:d=0.004', `afade=t=out:st=${(b - a - out).toFixed(3)}:d=${out}`].filter(Boolean).join(','), src = ['-ss', String(a), '-t', (b - a).toFixed(3), '-i', at('originals/' + file)];
  const peak = +ff([...src, '-af', `aformat=channel_layouts=mono,${fx},volumedetect`, '-f', 'null', '-']).match(/max_volume: (-?[\d.]+)/)[1];
  ff([...src, '-af', `aformat=channel_layouts=mono,${fx},volume=${(-2 - peak).toFixed(1)}dB`, ...MP3, at(`src/sfx/${name}.mp3`)]);
}

// roll: three stretches laid over each other so no single chuff stands out, then the last 2 s blended into the start.
// 0.2 s of the loop is repeated at each end: the game loops from 0.2 to 8.2, clear of the gaps MP3 leaves.
const L = 8, X = 2, src = at('originals/3020.mp3');
ff(['-i', src, '-filter_complex', [
  ...[7.2, 12.5, 24].map((s, i) => `[0]atrim=${s}:${s + L + X},asetpts=PTS-STARTPTS,aformat=channel_layouts=mono,highpass=f=60,lowpass=f=2500[s${i}]`),
  '[s0][s1][s2]amix=3:normalize=0,asplit[m1][m2]',
  `[m1]atrim=${X}:${L + X},asetpts=PTS-STARTPTS,afade=t=out:st=${L - X}:d=${X}:curve=qsin[body]`, `[m2]atrim=0:${X},asetpts=PTS-STARTPTS,afade=t=in:d=${X}:curve=qsin,adelay=${(L - X) * 1000}[head]`,
  '[body][head]amix=2:normalize=0:duration=first,loudnorm=I=-20:TP=-3,aresample=44100,asplit=3[a][b][c]',
  `[a]atrim=${L - .2}:${L},asetpts=PTS-STARTPTS[x]`, '[c]atrim=0:0.2,asetpts=PTS-STARTPTS[z]', '[x][b][z]concat=n=3:v=0:a=1[o]'].join(';'), '-map', '[o]', ...MP3, at('src/sfx/roll.mp3')]);

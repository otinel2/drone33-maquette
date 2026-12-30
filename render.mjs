import { chromium } from 'playwright'; import fs from 'fs'; import { build } from 'esbuild'; import { execFileSync } from 'child_process';
const exe = fs.readFileSync('shot.mjs', 'utf8').match(/executablePath: '([^']+)'/)[1], js = (await build({ entryPoints: ['src/render.js'], bundle: true, write: false, format: 'iife' })).outputFiles[0].text;
const C = [165, 13, -50], S = [112, 3, -150], ch = [S[0] - 14, 27, S[2] + 56], cl = [S[0] + 2, 14, S[2]];
const J = {
  'chateau-visible': { pos: [172, 30, -2], look: [165, 20, -50], sh: [.17, 0], day: .72, az: 1.1 }, 'chateau-thermique': { pos: [172, 30, -2], look: [165, 20, -50], sh: [.17, 0], day: .5, az: 1.1, th: 1 },
  'toitures-thermique': { pos: [-22, 27, 104], look: [-78, 5, 66], day: .3, az: 2, th: 1, fov: 34 },
  'photovoltaique-thermique': { pos: [186, 'py+17', -84], look: [209, 'py+0', -112], day: .7, az: 1, th: 1, pv: 1, fov: 40, drone: [-2.6, 1.5, -9], dr: [0, -.3, .06] },
  'chantier-ortho': { pos: [S[0] + 4, 112, S[2] + 1], look: [S[0] + 4, 0, S[2]], day: .8, az: .8, cont: 1, fov: 40, drone: [3, 1.2, -13], dr: [0, .5, 0] },
  'chantier-cubage': { pos: [S[0] + 4, 16, S[2] + 44], look: [S[0] + 17, 4, S[2] + 9], day: .8, az: .5, heap: 1, fov: 36 },
  'ouvrage-inspection': { pos: [30, 5, 34], look: [44, 3, 0], day: .8, az: 1.9, fov: 34, drone: [1.6, .7, -8.5], dr: [0, -.5, .05] },
  'industrie': { pos: [-140, 44, 40], look: [-200, 16, -20], day: .8, az: 2.4, fov: 36, drone: [1.7, .6, -8.5], dr: [-.1, -.4, -.08] },
}; for (let i = 0; i < 5; i++) J['chantier-' + i] = { pos: ch, look: cl, sh: [.15, -.02], day: [.95, .82, .9, .74, .62][i], az: [.4, .2, .7, 1.1, .5][i], stage: i, fov: 40 };
const cs = { pos: [172, 30, -2], look: [165, 20, -50], sh: [.17, 0], az: 1.1 }, dc = { pos: [-10, 40, 95], look: [-60, 24, 20] };
Object.assign(J, {
  'chateau-points': { ...cs, day: .12, points: 6 }, 'chateau-solide': { ...cs, day: .72 },
  'vignes-visible': { pos: [168, 62, 128], look: [176, 12, 44], sh: [.1, 0], day: .8, az: .9, fov: 44 }, 'vignes-ndvi': { pos: [168, 62, 128], look: [176, 12, 44], sh: [.1, 0], day: .8, az: .9, fov: 44, th: 1, ndvi: 1 },
  'vignes-rangs': { pos: [168.8, 'gv+5', 118], look: [173, 'gv+1', 70], day: .56, az: 4.4, fov: 44, drone: [1.6, .8, -8.5], dr: [-.1, .1, 0] },
  'projet-avant': { pos: ch, look: cl, sh: [.15, -.02], day: .85, az: .5, stage: 0, fov: 40 }, 'projet-apres': { pos: ch, look: cl, sh: [.15, -.02], day: .85, az: .5, stage: 4, fov: 40 },
  'hotel': { set: ['hotel'], pos: [30, 22, 42], look: [0, 4, -2], sh: [.13, 0], day: .55, az: .7, fov: 38, drone: [2, 1.9, -10], dr: [0, .5, .05] }, 'hotel-piscine': { set: ['hotel'], pos: [22, 9, 26], look: [0, 3.4, 0], day: .36, az: .6, fov: 40 },
  'festival': { set: ['festival'], pos: [14, 17, 46], look: [-2, 6, -14], sh: [.1, 0], day: .06, az: 2, fov: 42, drone: [1.5, 1.5, -9.5], dr: [-.1, 0, -.06] }, 'festival-foule': { set: ['festival'], pos: [-26, 13, 2], look: [4, 2.5, 4], day: .06, az: 2, fov: 42 },
  'energie': { set: ['energie'], pos: [34, 40, 58], look: [0, 21, -14], sh: [.15, 0], day: .62, az: .6, fov: 42, drone: [.9, -.7, -9.5], dr: [0, .3, .05] }, 'energie-ligne': { set: ['energie'], pos: [-28, 26, 34], look: [-7, 19, 12], day: .8, az: .8, fov: 38, drone: [-1.9, -.7, -9], dr: [0, -.7, 0] },
  'maison-avant': { set: ['maison'], pos: [13, 19, 30], look: [0, 3.6, 0], sh: [.15, 0], day: .78, az: .9, fov: 34 }, 'maison-apres': { set: ['sinistre'], pos: [13, 19, 30], look: [0, 3.6, 0], sh: [.15, 0], day: .78, az: .9, fov: 34 }, 'toiture-detail': { set: ['sinistre'], pos: [3, 17, 15], look: [-1.5, 6.5, 2], day: .85, az: .9, fov: 38, drone: [2.5, .9, -9], dr: [.1, .5, 0] },
  'commerce': { set: ['commerce'], pos: [13, 9, 30], look: [0, 4.6, 0], sh: [.14, 0], day: .22, az: 1.4, fov: 38, drone: [1.7, 1.75, -10], dr: [0, .5, .05] },
  'monument': { pos: [6, 50, 86], look: [-40, 34, 40], sh: [.12, 0], day: .6, az: .7, fov: 40, drone: [1.5, -.9, -9.5], dr: [0, .5, .06] }, 'bordeaux-quais': { pos: [30, 15, 70], look: [-10, 8, 0], day: .4, az: 1.8, fov: 48 },
  'fissures': { pos: [36.5, 6.2, 25], look: [38.2, 2.4, 4.5], sh: [.13, 0], day: .85, az: 1.5, fov: 34, set: ['fissures'] },
  'cotes': { pos: [-10, 38, 92], look: [-38, 35, 40], day: .7, az: .9, fov: 46, dims: 1, drone: [2, -1.2, -9], dr: [0, .4, .05] },
  'bim': { pos: [S[0] - 20, 24, S[2] + 38], look: [S[0], 10, S[2]], day: .8, az: .5, fov: 38, stage: 3 },
  'drone-face': { ...dc, sh: [.17, 0], day: .3, az: 2.8, drone: [0, .1, -3.9], dr: [0, 3.55, 0], fov: 38 }, 'drone-vol': { pos: [60, 30, 60], look: [-10, 14, 0], day: .5, az: 2.4, drone: [.3, .1, -4.6], dr: [-.18, -.7, .16], fov: 40 }, 'drone-piste': { pos: [105, 8.4, 84], look: [95, 4, 75], day: .22, az: 3.4, fov: 34, pad: 1, drone: null },
});
for (let i = 0; i < 6; i++) J['temps-' + i] = { pos: [108, 34, 48], look: [-50, 12, 0], sh: [.08, 0], day: [.03, .42, .7, 1, .5, .05][i], az: 1.6 + i * .55, fov: 40 };
for (let i = 0; i < 5; i++) J['relief-' + i] = { pos: [172, 158, 33], look: [172, 0, 32], sh: [.12, 0], day: .7, az: 1, cont: [.001, .28, .5, .72, 1][i], fov: 46 };
for (let i = 0; i < 5; i++) J['visee-' + i] = { set: ['mats'], mast: [15, 23, 31, 39, 50][i], pos: ['mx+88', 58, 2], look: ['mx+0', 25, 2], sh: [.13, 0], day: .3, az: 2.2, fov: 58 };
const only = process.argv[2], b = await chromium.launch({ executablePath: exe, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 500)));
await p.setContent('<body></body>'); await p.addScriptTag({ content: js }); fs.mkdirSync('img', { recursive: true });
for (const [n, o] of Object.entries(J)) if (!only || new RegExp(only).test(n)) { const u = await p.evaluate(o => { for (const k of ['pos', 'look']) o[k] = o[k].map(v => typeof v === 'string' ? (v[0] === 'm' ? mx : v[0] === 'g' ? g(168.8, 100) : py) + +v.slice(3) : v); if (o.dims) setU('dim', 1); if (o.pad) { setU('dim', 0); } const r = shot(o); setU('dim', 0); return [r, window.okLaser]; }, o); fs.writeFileSync('img/' + n + '.png', Buffer.from(u[0].split(',')[1], 'base64')); if (n === 'fissures') console.log(await p.evaluate(() => [[36.2, 3.4, 4.6], [44.1, 3.3, 4.6], [36, -.7, 5.8]].map(where))); if (o.mast) console.log(n, o.mast, u[1]); }
if (!only) fs.writeFileSync('img/drone.png', Buffer.from((await p.evaluate(() => sprite())).split(',')[1], 'base64')); await b.close();

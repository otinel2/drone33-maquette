import { build } from 'esbuild'; import { writeFileSync, readFileSync, mkdirSync, copyFileSync, readdirSync } from 'fs'; import { html } from './src/gen.mjs'; import { page, data, singles, notFound } from './src/pages.mjs';
const o = { bundle: true, minify: true, write: false, target: 'es2020' }, out = async (f, x = {}) => (await build({ ...o, entryPoints: [f], loader: { '.woff2': 'dataurl' }, ...x })).outputFiles;
const esc = s => s.replace(/<\/script/g, '<\\/script'), j = (await out('src/main.js', { format: 'iife' }))[0].text, c = (await out('src/style.css', { target: 'es2022' }))[0].text;
const home = html(c, esc(j)); writeFileSync('drone33.html', home);
// dossier Vercel : mêmes adresses que le site actuel
const V = 'vercel/drone33-maquette', W = (p, s) => { mkdirSync(V + p, { recursive: true }); writeFileSync(V + p + 'index.html', s); }; mkdirSync(V + '/assets', { recursive: true });
const FUSION = { '/services/cartographie-mesures/': '/services/cartographie-topographie/', '/services/architecture-immobilier/': '/metiers/immobilier-architecte-lotisseur/', '/services/agriculture-vignes/': '/metiers/chateau-vignoble-agriculture/', '/services/modelisation-3d-old/': '/services/modelisation-3d/' };
let h = home; const T = ' target="_blank" rel="noopener"'; for (const p of [...Object.values(data).map(d => d.path), ...Object.keys(singles)]) h = h.replaceAll(`href="https://drone33.fr${p}"${T}`, `href="${p}"`); for (const [a, b] of Object.entries(FUSION)) h = h.replaceAll(`href="https://drone33.fr${a}"${T}`, `href="${b}"`); W('/', h);
for (const f of readdirSync('web')) copyFileSync('web/' + f, V + '/assets/' + f);
const pj = (await out('src/pages.js', { format: 'iife' }))[0].text;
for (const f of await out('src/pages.css', { target: 'es2022', loader: { '.woff2': 'file' }, outdir: V + '/assets', assetNames: '[name]' })) writeFileSync(V + '/assets/' + f.path.split('/').pop(), f.contents);
writeFileSync(V + '/assets/pages.js', pj);
const opt = { css: '<link rel="stylesheet" href="/assets/pages.css">', js: '<script src="/assets/pages.js" defer></script>', img: (n, x = 'webp') => `/assets/${n}.${x}`, local: true }, all = { '/': h };
for (const [k, d] of Object.entries(data)) W(d.path, all[d.path] = page(k, opt)); for (const [p, f] of Object.entries(singles)) W(p, all[p] = f(opt)); writeFileSync(V + '/404.html', notFound(opt));
// en production, passer permanent à true après contrôle dans la Search Console
const conf = { trailingSlash: true, redirects: Object.entries(FUSION).map(([source, destination]) => ({ source, destination, permanent: false })), headers: [{ source: '/(.*)', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }, { source: '/assets/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400' }] }] };
writeFileSync(V + '/vercel.json', JSON.stringify(conf, null, 2));
// même réglage à la racine, lu par Vercel quand le projet est importé depuis GitHub
writeFileSync('vercel.json', JSON.stringify({ framework: null, buildCommand: 'npm run build', outputDirectory: V, ...conf }, null, 2) + '\n');
// aperçu autonome : tout le site dans un seul fichier, pour le lire sans hébergement
const css = (await out('src/pages.css', { target: 'es2022' }))[0].text, A = {}; for (const f of readdirSync('web')) A[f] = `data:${f.endsWith('mp4') ? 'video/mp4' : 'image/webp'};base64,` + readFileSync('web/' + f).toString('base64');
const safe = s => JSON.stringify(s).replace(/<\//g, '<\\/').replace(/<!--/g, '<\\!--').replace(/<script/g, '<\\script'), names = { '/': 'Accueil' };
const bridge = `<script>addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a)return;const u=a.getAttribute('href');if(u[0]==='/'){e.preventDefault();parent.postMessage({go:u},'*')}else if(u[0]==='#'&&!document.documentElement.classList.contains('fx')){e.preventDefault();const t=document.querySelector(u);t&&t.scrollIntoView()}},true)</` + `script>`;
writeFileSync('drone33-apercu.html', `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Drone 33, aperçu de la refonte</title><style>html,body{margin:0;height:100%;background:#050505;overflow:hidden}iframe{border:0;width:100%;height:100%;display:block}</style></head><body><iframe title="Aperçu du site" allow="autoplay"></iframe><script>
const P=${safe(all)},A=${JSON.stringify(A)},C=${safe(css)},J=${safe(pj)},B=${safe(bridge)},f=document.querySelector('iframe');
function go(u,push){const p=u.split('#')[0]||'/';let h=P[p];if(!h)return;h=h.replace('<link rel="stylesheet" href="/assets/pages.css">',()=>'<style>'+C+'</style>').replace('<script src="/assets/pages.js" defer></'+'script>',()=>'<script>'+J+'</'+'script>').replace(/\\/assets\\/([\\w-]+\\.(?:webp|mp4))/g,(m,n)=>A[n]||m);const i=h.lastIndexOf('</body>');f.srcdoc=h.slice(0,i)+B+h.slice(i);if(push)try{history.pushState(u,'')}catch{}}
addEventListener('message',e=>e.data&&e.data.go&&go(e.data.go,1));addEventListener('popstate',e=>go(e.state||'/'));go('/');
</script></body></html>`);
console.log(Object.keys(all).length, 'pages');

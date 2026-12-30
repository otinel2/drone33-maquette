import { services, metiers, soc, lp } from './gen.mjs';
import { content, hubs, works } from './content.mjs';
const LIVE = 'https://drone33.fr';
const logo = '<svg viewBox="0 0 64 34" aria-hidden="true"><path d="M2 4h20M42 4h20M12 4v7M52 4v7M12 11l12 3h16l12-3M24 14l3 6h10l3-6" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="26" r="5.6" fill="#c8000a"/></svg>';
export const data = {
thermographie: {
  path: '/services/thermographie/', name: 'Thermographie', kind: 's', type: 'Thermographie infrarouge par drone',
  title: 'Thermographie par drone à Bordeaux et en Gironde | Drone 33',
  desc: 'Thermographie infrarouge par drone à Bordeaux et en Gironde : ponts thermiques, fuites d’air, défauts d’isolation et panneaux photovoltaïques. Rapport et devis.',
  subject: 'Demande de thermographie par drone',
  faq: [
    ['À quoi sert une thermographie par drone ?', 'Elle montre les écarts de température à la surface d’un bâtiment ou d’une installation. On repère ainsi des ponts thermiques, des fuites d’air, un défaut d’isolation ou une cellule solaire défectueuse, sans échafaudage.'],
    ['Quand faut-il faire voler le drone ?', 'Pour un bâtiment, plutôt par temps froid et sec, tôt le matin, quand l’intérieur est chauffé et que le soleil n’a pas encore réchauffé les façades. Pour des panneaux solaires, c’est l’inverse : il faut un bon ensoleillement et une installation en production.'],
    ['Peut-on survoler un bâtiment en ville ?', 'Souvent, oui, mais cela dépend de l’adresse et du scénario de vol. Certaines zones demandent une autorisation ou un protocole. Drone 33 vérifie ces points avant de vous proposer une date.'],
    ['La thermographie remplace-t-elle un DPE ?', 'Non. Le diagnostic de performance énergétique est un document réglementaire réalisé par un diagnostiqueur certifié. La thermographie le complète : elle localise les défauts à corriger.'],
    ['Combien coûte une thermographie par drone ?', 'Le prix dépend de la surface, du nombre de bâtiments ou de panneaux, du lieu et du rapport attendu. Envoyez l’adresse et quelques photos pour recevoir un devis.'],
  ],
  body: (i, l) => `
<section class="hero cmp" aria-label="Comparaison visible et thermique">
<img src="${i('chateau-visible')}" width="1600" height="1000" alt="Un château et ses toitures vus par drone, en couleurs naturelles" fetchpriority="high">
<img class="top" src="${i('chateau-thermique')}" width="1600" height="1000" alt="Le même château en vision thermique : la toiture et les fenêtres apparaissent plus chaudes que les murs">
<div class="wipe" aria-hidden="true"><i></i></div>
<div class="htxt">%CRUMB%<h1>Thermographie par drone</h1><p>Voyez par où s’échappe la chaleur de votre bâtiment, ou quel panneau solaire ne produit plus. Drone 33 intervient à Bordeaux, en Gironde et en Charente-Maritime.</p><div class="cta"><a class="btn" href="${l('/#contact')}">Demander un devis</a></div></div>
<label class="rng"><span>Faites glisser pour comparer</span><input type="range" min="0" max="100" value="62" aria-label="Part de l’image en vision thermique"></label></section>
<section class="lead"><h2>L’essentiel</h2><p class="big">La thermographie par drone consiste à filmer un bâtiment ou une installation avec une caméra infrarouge. Chaque couleur correspond à une température, ce qui rend visibles des défauts que l’œil ne peut pas voir.</p></section>
<section class="duo"><figure><img loading="lazy" src="${i('toitures-thermique')}" width="1600" height="1000" alt="Toitures d’un quartier en vision thermique, avec des fenêtres nettement plus chaudes que les façades"></figure><div><h2>Bâtiments : trouver les pertes de chaleur</h2><p>Une toiture ou une façade se contrôle en un vol, y compris là où une échelle ne passe pas. Vous savez où intervenir avant d’engager des travaux.</p><ul class="pts"><li><b>Ponts thermiques</b> aux jonctions des murs, des planchers et de la toiture</li><li><b>Fuites d’air</b> autour des ouvertures</li><li><b>Défauts d’isolation</b>, invisibles depuis l’intérieur</li></ul></div></section>
<section class="duo rev"><figure><img loading="lazy" src="${i('photovoltaique-thermique')}" width="1600" height="1000" alt="Centrale solaire survolée par un drone en vision thermique, avec plusieurs cellules anormalement chaudes"></figure><div><h2>Solaire : repérer le panneau en défaut</h2><p>Une cellule abîmée ou une connexion endommagée chauffe plus que ses voisines. Vue du ciel, elle ressort immédiatement, même au milieu de centaines de panneaux.</p><p>Vous pouvez ainsi cibler la maintenance et prévenir une perte de production ou un problème de sécurité.</p></div></section>
<section class="steps"><h2>Comment se passe la mission</h2><ol><li><h3>Vous décrivez le besoin</h3><p>Adresse, type de bâtiment ou d’installation, et ce que vous cherchez à vérifier.</p></li><li><h3>Le vol est préparé</h3><p>Scénario de vol, sécurité des personnes, météo et moment de la journée favorable à la mesure.</p></li><li><h3>Le drone relève les températures</h3><p>Images thermiques et images classiques sont prises pendant la même intervention.</p></li><li><h3>Vous recevez un rapport</h3><p>Il présente l’état thermique relevé et des recommandations pratiques.</p></li></ol></section>
<section class="kit"><h2>Le matériel utilisé</h2><div class="tw"><table><thead><tr><th scope="col">Drone</th><th scope="col">Caméra thermique</th><th scope="col">Idéal pour</th></tr></thead><tbody><tr><th scope="row">DJI Mavic 3T</th><td>640 × 512 pixels, mesure par point ou par zone</td><td>Toitures, façades, accès étroits</td></tr><tr><th scope="row">DJI Matrice 30T</th><td>Intégrée, avec alertes de température</td><td>Sites industriels, grandes installations</td></tr></tbody></table></div></section>`,
  rel: ['Les métiers qui utilisent la thermographie', [['Châteaux, vignobles et agriculture', '/metiers/chateau-vignoble-agriculture/'], ['Restaurants, hôtels et gîtes', '/metiers/restaurant-hotel-gite/'], ['TP / BTP', '/metiers/btp-chantier-carriere/'], ['Télécom, énergie et solaire', '/metiers/telecom-energie-solaire/'], ['Assurance, justice et expertise', '/metiers/assurance-justice-expertise/']]],
  end: 'Un doute sur une toiture ou une installation solaire ?',
},
btp: {
  path: '/metiers/btp-chantier-carriere/', name: 'BTP, chantiers et carrières', kind: 'm', type: 'Suivi de chantier, cubature et inspection par drone',
  title: 'Suivi de chantier et cubature par drone à Bordeaux | Drone 33',
  desc: 'Drone pour le BTP à Bordeaux et en Gironde : suivi de chantier, cubature, orthoplan, relevé topographique et inspection d’ouvrages. Devis sur demande.',
  subject: 'Demande de prestation BTP par drone',
  faq: [
    ['Que peut faire un drone sur un chantier ?', 'Suivre l’avancement en photo et en vidéo, mesurer des volumes de matériaux, produire un orthoplan ou un modèle 3D du terrain, et inspecter des zones difficiles d’accès.'],
    ['Quelle est la différence entre cubature et orthoplan ?', 'La cubature calcule un volume, par exemple celui d’un tas de granulats. L’orthoplan est une vue aérienne redressée et à l’échelle, sur laquelle on peut mesurer des distances et des surfaces.'],
    ['Faut-il arrêter le chantier pendant le vol ?', 'Pas forcément. Le scénario de vol est préparé avec vous pour définir les zones à dégager et protéger les personnes présentes sur le site.'],
    ['Le drone remplace-t-il le géomètre ?', 'Non. Il lui fournit rapidement des données sur de grandes surfaces. Le bornage officiel d’un terrain reste réservé à un géomètre-expert.'],
    ['À quelle fréquence prévoir un suivi de chantier ?', 'Une fois par mois suffit souvent, avec un passage supplémentaire aux étapes clés. Les mêmes points de vue sont repris à chaque vol pour comparer facilement.'],
  ],
  body: (i, l) => `
<section class="hero stg" aria-label="Avancement d’un chantier en cinq étapes" data-names="terrain nu|fondations|premiers niveaux|structure complète|bâtiment terminé" data-end="3">
${['terrain nu avant travaux', 'terrassement et fondations', 'premiers niveaux de la structure', 'structure complète', 'bâtiment terminé'].map((a, n) => `<img class="s${n ? '' : ' on'}" src="${i('chantier-' + n)}" width="1600" height="1000" alt="Chantier vu par drone : ${a}"${n ? '' : ' fetchpriority="high"'}>`).join('')}
<div class="htxt">%CRUMB%<h1>Le drone au service de vos chantiers</h1><p>Suivi d’avancement, cubature, relevés et inspections : des images et des mesures exploitables, à Bordeaux, en Gironde et en Nouvelle-Aquitaine.</p><div class="cta"><a class="btn" href="${l('/#contact')}">Demander un devis</a></div></div>
<label class="rng"><span>Faites avancer le chantier : <output>terrain nu</output></span><input type="range" min="0" max="4" step="0.1" value="0" aria-label="Avancement du chantier"></label></section>
<section class="lead"><h2>L’essentiel</h2><p class="big">Un drone relève en quelques heures ce qui prend bien plus de temps au sol. Drone 33 fournit aux entreprises du BTP des photos, des plans, des volumes et des modèles 3D, sans échafaudage et sans exposer vos équipes.</p></section>
<section class="kit"><h2>Votre besoin, ce que vous recevez</h2><div class="tw"><table><thead><tr><th scope="col">Votre besoin</th><th scope="col">Ce que vous recevez</th><th scope="col">Le service</th></tr></thead><tbody>
<tr><th scope="row">Suivre l’avancement</th><td>Photos et vidéos reprises sous les mêmes angles, timelapse</td><td><a href="${l('/services/timelapse-hyperlapse/')}">Timelapse et hyperlapse</a></td></tr>
<tr><th scope="row">Mesurer des stocks</th><td>Volumes de déblais, de granulats ou de matières premières</td><td><a href="${l('/services/cartographie-topographie/')}">Cartographie et topographie</a></td></tr>
<tr><th scope="row">Relever un terrain</th><td>Orthoplan, modèle numérique de terrain (MNT) ou de surface (MNS)</td><td><a href="${l('/services/cartographie-topographie/')}">Cartographie et topographie</a></td></tr>
<tr><th scope="row">Contrôler un ouvrage</th><td>Images détaillées des fissures, fuites et corrosions</td><td><a href="${l('/services/inspection-mesure/')}">Inspection et mesure</a></td></tr>
<tr><th scope="row">Alimenter le BIM</th><td>Nuage de points ou maillage 3D, avec le partenaire GRBim</td><td><a href="${l('/services/modelisation-3d/')}">Modélisation 3D</a></td></tr></tbody></table></div></section>
<section class="duo" id="carriere"><figure><img loading="lazy" src="${i('chantier-cubage')}" width="1600" height="1000" alt="Trois tas de matériaux recouverts d’un maillage rouge servant à calculer leur volume"></figure><div><h2>Carrières : des volumes calculés depuis le ciel</h2><p>Le drone survole les tas et les fronts de taille, y compris dans les zones dangereuses. Les photos sont ensuite converties en relief, puis en volume.</p><p>Vos équipes restent à distance des engins et des talus, et vos stocks sont mis à jour plus souvent.</p></div></section>
<section class="duo rev" id="geometre"><figure><img loading="lazy" src="${i('chantier-ortho')}" width="1600" height="1000" alt="Vue verticale d’un chantier avec les courbes de niveau du terrain"></figure><div><h2>Géomètres : le terrain entier en un vol</h2><p>La photogrammétrie assemble des dizaines d’images en un plan à l’échelle, avec le relief. C’est surtout sur les grandes étendues que le gain de temps se voit.</p><p>Drone 33 travaille avec Geovivier pour compléter ses prestations en géomatique.</p></div></section>
<section class="duo" id="industrie"><figure><img loading="lazy" src="${i('ouvrage-inspection')}" width="1600" height="1000" alt="Drone inspectant les arches d’un pont en pierre au-dessus de l’eau"></figure><div><h2>Ouvrages et industrie : inspecter sans échafaudage</h2><p>Toitures, ponts, façades et structures industrielles se contrôlent de près, sans corde ni nacelle. Les défauts sont repérés avant la panne ou l’accident.</p><p>Pour une fuite de chaleur ou un échauffement, une caméra thermique complète l’inspection. <a href="${l('/services/thermographie/')}">Voir la thermographie par drone</a></p></div></section>
<section class="ref"><h2>Ils ont fait confiance à Drone 33</h2><p class="names">Eurovia, NGE, Fayat, Setec, Edycem, Oteis, Pichet, Département de la Gironde</p><blockquote><p>« Le travail est de qualité, Adrien Sifre est réactif et à l’écoute. »</p><footer>Pierre L., animateur sécurité chez Eurovia, après la cartographie d’un site de production</footer></blockquote></section>`,
  rel: ['Les services utiles sur un chantier', [['Cartographie et topographie', '/services/cartographie-topographie/'], ['Inspection et mesure', '/services/inspection-mesure/'], ['Modélisation 3D', '/services/modelisation-3d/'], ['Timelapse et hyperlapse', '/services/timelapse-hyperlapse/'], ['Thermographie', '/services/thermographie/']]],
  end: 'Un chantier à suivre ou des volumes à mesurer ?',
} };

/* ---------- gabarit commun ---------- */
const PAR = { s: ['Services', '/services/'], m: ['Métiers', '/metiers/'] };
const fig = (i, n, alt) => `<figure><img loading="lazy" src="${i(n)}" width="1600" height="1000" alt="${alt}"></figure>`;
const cell = c => Array.isArray(c) ? `<a href="${c[1]}">${c[0]}</a>` : c;
const table = ([h, cols, rows], rh = true) => `<section class="kit"><h2>${h}</h2><div class="tw"><table><thead><tr>${cols.map(c => c ? `<th scope="col">${c}</th>` : '<td></td>').join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, n) => n || !rh ? `<td data-c="${cols[n]}">${cell(c)}</td>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
const heros = {
  img: (h, i, t) => `<section class="hero still"><img src="${i(h.img)}" width="1600" height="1000" alt="${h.alt}" fetchpriority="high">${t}</section>`,
  cmp: (h, i, t) => `<section class="hero cmp"${h.end ? ` data-end="${h.end}" style="--op:${h.pos}%"` : ''}><img src="${i(h.a)}" width="1600" height="1000" alt="${h.aAlt}" fetchpriority="high"><img class="top" src="${i(h.b)}" width="1600" height="1000" alt="${h.bAlt}"><div class="wipe" aria-hidden="true"><i></i></div>${t}<label class="rng"><span>${h.label || 'Faites glisser pour comparer'}</span><input type="range" min="0" max="100" value="62" aria-label="${h.aria}"></label></section>`,
  stg: (h, i, t) => `<section class="hero stg" data-names="${h.names.join('|')}" data-end="${h.end}">${h.imgs.map((n, k) => `<img class="s${k ? '' : ' on'}" src="${i(n)}" width="1600" height="1000" alt="${h.alts[k]}"${k ? '' : ' fetchpriority="high"'}>`).join('')}${t}<label class="rng"><span>${h.label} : <output>${h.names[0]}</output></span><input type="range" min="0" max="${h.imgs.length - 1}" step="0.1" value="0" aria-label="${h.label}"></label></section>`,
  pano: (h, i, t) => `<section class="hero pano"><div class="pv" role="img" aria-label="${h.alt}" style="background-image:url(${i('panorama')})"></div>${t}<label class="rng"><span>${h.label}</span><input type="range" min="0" max="360" step="1" value="150" aria-label="Orientation de la vue, en degrés"></label></section>`,
  video: (h, i, t) => `<section class="hero film"><video src="${i(h.src, 'mp4')}" poster="${i(h.src)}" muted loop playsinline preload="metadata" aria-label="${h.alt}"></video>${t}<button class="pp" type="button">Mettre en pause</button></section>`,
  spot: (h, i, t) => `<section class="hero spot"><img src="${i(h.img)}" width="1600" height="1000" alt="${h.alt}" fetchpriority="high">${t}<div class="sp">${h.spots.map(([x, y, l], n) => `<button type="button" data-x="${x}" data-y="${y}" aria-label="${l}" aria-pressed="${!n}"></button>`).join('')}</div><p class="cap"><span>Touchez un repère :</span> <b role="status">${h.spots[0][2]}</b></p></section>`,
};
const body = d => (i, l) => {
  const t = `<div class="htxt">%CRUMB%<h1>${d.h1}</h1><p>${d.intro}</p><div class="cta"><a class="btn" href="/contact/">Demander un devis</a></div></div>`;
  return heros[d.hero.t](d.hero, i, t) + `<section class="lead"><h2>L’essentiel</h2><p class="big">${d.lead}</p></section>`
    + (d.kind === 'm' ? table(d.table) : '') + d.duos.map((u, n) => `<section class="duo${n % 2 ? ' rev' : ''}">${fig(i, u.img, u.alt)}<div><h2>${u.h}</h2>${u.p.map(x => `<p>${x}</p>`).join('')}${u.pts ? `<ul class="pts">${u.pts.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}</div></section>`).join('')
    + (d.kind !== 'm' ? table(d.table, d.table[1][0] !== 'Avant') : '') + (d.kit ? table(d.kit) : '')
    + (d.steps ? `<section class="steps"><h2>${d.steps[0]}</h2><ol>${d.steps[1].map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol></section>` : '')
    + (d.refs ? `<section class="ref solo"><h2>Ils ont fait confiance à Drone 33</h2><p class="names">${d.refs}</p></section>` : '');
};
for (const [k, d] of Object.entries(content)) data[k] = { subject: `Demande : ${d.name}`, ...d, body: body(d) };
export const extra = ['/services/', '/metiers/', '/realisations/', '/contact/'];
// local : la page existe dans la maquette ; sinon le lien mène au site actuel
export const link = local => u => { const [p] = u.split('#'); return local && ['/', ...extra, ...Object.values(data).map(d => d.path)].includes(p) ? u : LIVE + u; };
// espaces insécables devant la ponctuation double et dans les noms
const fr = s => s.replace(/ ([:?!»])(?=[\s<]|$)/g, '&nbsp;$1').replace(/« /g, '«&nbsp;').replace(/Drone 33/g, 'Drone&nbsp;33');

const ORG = { '@type': 'LocalBusiness', '@id': LIVE + '/#entreprise', name: 'Drone 33', url: LIVE + '/', telephone: '+33666523364', email: 'contact@drone33.fr', address: { '@type': 'PostalAddress', streetAddress: '213 avenue Marcel Dassault', postalCode: '33185', addressLocality: 'Le Haillan', addressCountry: 'FR' }, openingHours: ['Mo-Fr 09:00-19:00', 'Sa 09:00-12:00'] };
const strip = s => s.replace(/<[^>]+>/g, '');
const crumbs = (d, par) => ({ '@type': 'BreadcrumbList', itemListElement: [['Accueil', LIVE + '/'], ...(par ? [[par[0], LIVE + par[1]]] : []), [d.name, LIVE + d.path]].map(([name, item], n) => ({ '@type': 'ListItem', position: n + 1, name, item })) });
const NAV = [['Services', '/services/'], ['Métiers', '/metiers/'], ['Réalisations', '/realisations/'], ['Télé-pilote', '/tele-pilote-de-drone-gironde/'], ['Formations', '/formations/']];
function shell(d, main, ld, { css, js, img, local }, k = '') {
  const l = link(local), li = a => a.map(([n, u]) => `<li><a href="${u}">${n}</a></li>`).join(''), cur = u => d.path === u ? ' aria-current="page"' : d.path?.startsWith(u) ? ' aria-current="true"' : '';
  return `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${d.title}</title><meta name="description" content="${d.desc}">
<!-- Maquette : retirer noindex à la mise en ligne -->
<meta name="robots" content="noindex">${d.path ? `<link rel="canonical" href="${LIVE + d.path}">` : ''}<meta name="theme-color" content="#050505">
<meta property="og:title" content="${d.title}"><meta property="og:description" content="${d.desc}"><meta property="og:locale" content="fr_FR"><meta property="og:type" content="website">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': ld })}</script>
${css}</head><body class="${k}">
<a class="skip" href="#main">Aller au contenu</a>
<header id="top"><a class="logo" href="/" aria-label="Drone 33, accueil">${logo}<b>Drone 33</b></a><nav id="nav" aria-label="Menu principal">${NAV.map(([n, u]) => `<a href="${u}"${cur(u)}>${n}</a>`).join('')}</nav><a class="btn sm" href="/contact/">Contact</a><button id="burger" type="button" aria-expanded="false" aria-controls="nav">Menu</button></header>
<img id="fly" src="${img('drone')}" width="240" height="240" alt="" aria-hidden="true">
<main id="main">${fr(main)}</main>
<footer class="ft"><div><h2>Services</h2><ul class="cols">${li([...services.map(s => [lp(s[0]), s[2].replace(LIVE, '')]), ['Marketing', '/services/marketing-communication/'], ['TV et cinéma', '/services/tv-cinema/']])}</ul></div><div><h2>Métiers</h2><ul class="cols">${li(metiers.map(([n, u]) => [lp(n), '/metiers/' + u + '/']))}</ul></div><div><h2>Contact</h2><p>213 avenue Marcel Dassault<br>33185 Le Haillan</p><p>Du lundi au vendredi, 9h à 19h<br>Le samedi, 9h à 12h</p><ul>${soc.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${n}</a></li>`).join('')}<li><a href="${LIVE}/mentions-legales/">Mentions légales</a></li></ul></div></footer>
<p id="maq">Maquette non officielle, proposition de refonte</p>
${js}</body></html>`.replace(/href="(\/[^"\/][^"]*|\/)"/g, (m, u) => u.startsWith('/assets') ? m : `href="${l(u)}"`);
}
const end = (h, subject) => `<section class="end"><h2>${h}</h2><div><p>Décrivez votre projet en quelques lignes. Le devis dépend du lieu, de la surface et du rendu attendu.</p><div class="cta"><a class="btn inv" href="${subject ? `mailto:contact@drone33.fr?subject=${encodeURIComponent(subject)}` : '/contact/'}">Écrire à Drone 33</a><a class="btn out" href="tel:+33666523364">06 66 52 33 64</a></div></div></section>`;
const crumb = par => `<nav class="crumb" aria-label="Fil d’Ariane"><a href="/">Accueil</a>${par ? `<span aria-hidden="true">/</span><a href="${par[1]}">${par[0]}</a>` : ''}</nav>`;
export function page(k, o) {
  const d = data[k], url = LIVE + d.path, par = PAR[d.kind], l = link(o.local);
  const ld = [d.kind === 'p' ? { '@type': 'WebPage', '@id': url, name: d.title, description: d.desc, url, about: { '@id': ORG['@id'] } } : { '@type': 'Service', '@id': url + '#service', name: d.type, description: d.desc, url, areaServed: ['Bordeaux', 'Gironde', 'Charente-Maritime', 'Nouvelle-Aquitaine'], provider: { '@id': ORG['@id'] } }, ORG, crumbs(d, par),
    { '@type': 'FAQPage', mainEntity: d.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) }];
  const main = d.body(o.img, l).replace('%CRUMB%', crumb(par)).replaceAll('/#contact', '/contact/') + `
<section class="faq"><h2>Questions fréquentes</h2><div>${d.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
<section class="rel"><h2>${d.rel[0]}</h2><ul>${d.rel[1].map(([n, u]) => `<li><a href="${u}">${n}</a></li>`).join('')}</ul></section>` + end(d.end, d.subject);
  return shell(d, main, ld, o, k);
}
const plain = (par, h1, p) => `<section class="intro">${crumb(par)}<h1>${h1}</h1><p>${p}</p></section>`;
export const singles = {
  ...Object.fromEntries(Object.entries(hubs).map(([k, d]) => [d.path, o => shell(d, plain(null, d.h1, d.p) + `<section class="hub"><ul>${d.list.map(([n, u, im, t], x) => `<li><a href="${u}"${x ? '' : ' class="on"'}><img loading="lazy" src="${o.img(im)}" width="1600" height="1000" alt=""><b>${n}</b><span>${t}</span></a></li>`).join('')}</ul></section>` + end(d.end), [{ '@type': 'CollectionPage', name: d.title, url: LIVE + d.path, hasPart: d.list.map(([name, u]) => ({ '@type': 'WebPage', name, url: LIVE + u })) }, ORG, crumbs(d)], o, 'phub')])),
  '/realisations/': o => { const d = { path: '/realisations/', name: 'Réalisations', title: 'Réalisations par drone à Bordeaux et en Gironde | Drone 33', desc: 'Films et photos réalisés par Drone 33 : château Smith Haut Lafitte, 10 km des Quais de Bordeaux, phare du Cap Ferret, immobilier et évènements.' }, cat = [...new Set(works.map(w => w[2]))];
    return shell(d, plain(null, 'Nos réalisations', 'Vignobles, courses, monuments, immeubles : une sélection de tournages de Drone 33 dans la région et au-delà.') + `<section class="works"><div class="flt" role="group" aria-label="Filtrer les réalisations"><button type="button" aria-pressed="true" data-f="">Tout</button>${cat.map(c => `<button type="button" aria-pressed="false" data-f="${c}">${c}</button>`).join('')}</div><p class="vh" role="status"></p><ul>${works.map(([n, t, c, u]) => `<li data-c="${c}"><a href="${u}" target="_blank" rel="noopener"><b>${n}</b><span>${t}</span></a></li>`).join('')}</ul><p class="yt">D’autres films sont en ligne sur <a href="https://www.youtube.com/@Drone33" target="_blank" rel="noopener">la chaîne YouTube de Drone 33</a>.</p></section>` + end('Le prochain tournage, c’est le vôtre ?'), [{ '@type': 'CollectionPage', name: d.title, url: LIVE + d.path }, ORG, crumbs(d)], o); },
  '/contact/': o => { const d = { path: '/contact/', name: 'Contact', title: 'Contact et devis | Drone 33, télé-pilote à Bordeaux', desc: 'Demandez un devis à Drone 33 : 06 66 52 33 64, contact@drone33.fr, 213 avenue Marcel Dassault au Haillan. Du lundi au vendredi 9h-19h, le samedi 9h-12h.' };
    return shell(d, plain(null, 'Parlons de votre projet', 'Une adresse, une idée et une date suffisent pour commencer.') + FORM, [{ '@type': 'ContactPage', name: d.title, url: LIVE + d.path }, ORG, crumbs(d)], o); },
};
export const notFound = o => shell({ title: 'Page introuvable | Drone 33', desc: 'Cette page n’existe pas ou a changé d’adresse.' }, `<section class="intro lost"><h1>Signal perdu</h1><p>Cette page n’existe pas, ou elle a changé d’adresse. Repartez de l’accueil ou choisissez un service.</p><div class="cta"><a class="btn" href="/">Revenir à l’accueil</a><a class="btn out" href="/services/">Voir les services</a></div></section>`, [], o);
const FORM = `<section class="ctc"><form id="form" novalidate>
<fieldset class="civ"><legend>Civilité</legend><label><input type="radio" name="civ" value="Madame">Madame</label><label><input type="radio" name="civ" value="Monsieur">Monsieur</label></fieldset>
<label>Nom<input name="nom" autocomplete="family-name" required></label><label>Prénom<input name="prenom" autocomplete="given-name" required></label><label>E-mail<input name="mail" type="email" autocomplete="email" required></label><label>Téléphone (facultatif)<input name="tel" type="tel" autocomplete="tel"></label>
<label>Type de demande<select name="type">${['Informations générales', 'Marketing et communication', 'Architecture et immobilier', 'Cartographie et mesures', 'Modélisation 3D', 'Agriculture et vignes', 'TV et cinéma', 'Formation'].map(o => `<option>${o}</option>`).join('')}</select></label><label>Objet (facultatif)<input name="objet"></label>
<label class="w">Votre message<textarea name="msg" rows="5" required></textarea></label><label class="w ck"><input type="checkbox" name="ok" required><span>J’autorise ce site à conserver les données transmises via ce formulaire.</span></label>
<div class="w go"><button class="btn" type="submit">Préparer l’e-mail</button><p id="st" role="status"></p></div></form>
<address><a class="tel" href="tel:+33666523364">06 66 52 33 64</a><a class="tel" href="mailto:contact@drone33.fr">contact@drone33.fr</a><p>213 avenue Marcel Dassault<br>33185 Le Haillan</p><p>Du lundi au vendredi, de 9h à 19h<br>Le samedi, de 9h à 12h</p><p><a href="https://www.openstreetmap.org/search?query=213%20avenue%20Marcel%20Dassault%20Le%20Haillan" target="_blank" rel="noopener">Voir le plan d’accès</a></p></address></section>`;

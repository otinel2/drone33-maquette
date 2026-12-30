export const S='https://drone33.fr/services/',M='https://drone33.fr/metiers/';
export const services=[
['Vidéo & photo','Travellings, plans larges et détails au plus près : des images de votre lieu que personne ne peut prendre depuis le sol.',S+'video-photo/'],
['Visite virtuelle & panoramique','Un seul point de vue, 360 degrés autour. Vos visiteurs regardent où ils veulent, comme s’ils y étaient.',S+'visite-virtuelle-panoramique/'],
['Inspection & mesure','Toitures, façades, fissures, ouvrages : on relève et on mesure sans échafaudage ni nacelle.',S+'inspection-mesure/'],
['Cartographie & topographie','Le terrain entier survolé en un vol, puis restitué en plans, reliefs et cubages.',S+'cartographie-topographie/'],
['Visée laser & FH','Avant d’installer un faisceau hertzien, on vérifie que rien ne coupe la ligne entre les deux points.',S+'visee-laser/'],
['Thermographie','La caméra thermique montre ce que l’œil ne voit pas : pertes de chaleur, infiltrations, points chauds.',S+'thermographie/'],
['Modélisation 3D','Des centaines de photos deviennent un nuage de points, puis un maillage, puis un modèle exploitable en BIM.',S+'modelisation-3d/'],
['Timelapse & hyperlapse','Une journée, ou un chantier complet, condensés en quelques secondes.',S+'timelapse-hyperlapse/']];
const poles=[
['Marketing & communication','Films institutionnels, événements, réseaux sociaux. Le montage et les plans au sol sont assurés avec Laure Deville, journaliste d’entreprise.',S+'marketing-communication/'],
['Architecture & immobilier','Valorisez un bien ou situez un projet dans son quartier, jusqu’à l’intégration 3D réalisée avec CreAtech.',S+'architecture-immobilier/'],
['Agriculture & vignes','Un survol entre 50 et 100 mètres pour lire l’état des parcelles et repérer le stress hydrique.',S+'agriculture-vignes/'],
['TV & cinéma','Clips, publicités, documentaires : suivis de véhicules et prises de vues jusqu’à 120 mètres, en extérieur comme en intérieur.',S+'tv-cinema/']];
export const metiers=[['Assurances','assurance-justice-expertise'],['Châteaux, vignobles & agriculture','chateau-vignoble-agriculture'],['Évènementiel','evenementiel-sport-audiovisuel'],['Immobilier','immobilier-architecte-lotisseur'],['Restaurants & hôtels','restaurant-hotel-gite'],['Télécommunications','telecom-energie-solaire'],['Tourisme, monuments & loisirs','monument-chateau-golf'],['TP / BTP','btp-chantier-carriere'],['TPE / PME','entreprise-commerce-agence']];
const c1=['Netflix','TF1','Colas','Eurovia','Fayat','Pichet','Smith Haut Lafitte','NGE','Setec','Unikalo'],c2=['Département de la Gironde','Capifrance','Belfor','Afpa','Edycem','Ville de Saint-Médard','Fitness Park','Soval','Oteis','Ville de Carbon-Blanc'];
export const lp=t=>t.replace(' & ',' &amp;&nbsp;').replace(/&(?!amp|nbsp)/g,'&amp;');
const item=(k,t)=>([n,d,u],i)=>`<li class="item${i?'':' on'}" data-i="${i}"><h3><span>${lp(n)}</span></h3><p>${d}</p><a class="lk" href="${u}" target="_blank" rel="noopener">${t(n)}</a></li>`;
const row=(a,d)=>`<div class="mq" data-dir="${d}"><ul>${a.map(n=>`<li data-client="${n}">${n}</li>`).join('')}</ul><ul aria-hidden="true">${a.map(n=>`<li data-client="${n}">${n}</li>`).join('')}</ul></div>`;
export const soc=[['YouTube','https://www.youtube.com/@Drone33'],['Facebook','https://www.facebook.com/drone33fr/'],['Instagram','https://www.instagram.com/drone33fr'],['LinkedIn','https://www.linkedin.com/company/15870000']];
const ld={'@context':'https://schema.org','@type':'LocalBusiness',name:'Drone 33',url:'https://drone33.fr/',telephone:'+33666523364',email:'contact@drone33.fr',address:{'@type':'PostalAddress',streetAddress:'213 avenue Marcel Dassault',postalCode:'33185',addressLocality:'Le Haillan',addressRegion:'Nouvelle-Aquitaine',addressCountry:'FR'},openingHours:['Mo-Fr 09:00-19:00','Sa 09:00-12:00'],areaServed:['Bordeaux','Gironde','Nouvelle-Aquitaine']};
export const html=(css,js)=>`<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Drone 33 | Photos et vidéos aériennes par drone à Bordeaux</title>
<meta name="description" content="Prises de vues aériennes par drone à Bordeaux, en Gironde et en Nouvelle-Aquitaine : photo, vidéo, inspection, cartographie, thermographie et modélisation 3D.">
<!-- Maquette : retirer la ligne noindex à la mise en ligne -->
<meta name="robots" content="noindex"><meta name="theme-color" content="#050505">
<meta property="og:title" content="Drone 33, prises de vues aériennes par drone"><meta property="og:locale" content="fr_FR">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<style>${css}</style>
<script>
/* ASSETS : renseignez une URL ou un chemin pour remplacer les visuels générés. */
window.ASSETS={
  logo:'',            // ex. 'img/logo-drone33.png'
  clients:{           // ex. 'Netflix':'img/clients/netflix.svg'
  },
  metiers:['','','',''] // vidéos .mp4 plein écran : communication, immobilier, vignes, cinéma
};
</script></head><body>
<a class="skip" href="#contact">Aller au formulaire de contact</a>
<canvas id="gl" aria-hidden="true"></canvas><div id="vids" aria-hidden="true"></div>
<div id="load" aria-hidden="true"><i></i></div>
<header id="top"><a class="logo" href="#vol" aria-label="Drone 33, accueil"><svg viewBox="0 0 64 34" aria-hidden="true"><path d="M2 4h20M42 4h20M12 4v7M52 4v7M12 11l12 3h16l12-3M24 14l3 6h10l3-6" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="26" r="5.6" fill="#c8000a"/></svg><b>Drone 33</b></a>
<nav id="nav" aria-label="Menu principal"><a href="https://drone33.fr/services/" target="_blank" rel="noopener">Services</a><a href="https://drone33.fr/metiers/" target="_blank" rel="noopener">Métiers</a><a href="https://drone33.fr/realisations/" target="_blank" rel="noopener">Réalisations</a><a href="https://drone33.fr/tele-pilote-de-drone-gironde/" target="_blank" rel="noopener">Télé-pilote</a><a href="https://drone33.fr/formations/" target="_blank" rel="noopener">Formations</a><button id="snd" type="button" aria-pressed="false">Activer le son</button></nav>
<a class="btn sm" href="#contact">Contact</a><button id="burger" type="button" aria-expanded="false" aria-controls="nav"><span>Menu</span></button></header>
<div id="hud" aria-hidden="true"><span id="h-rec">REC</span><span id="h-alt"></span><span id="h-cap"></span></div>
<div id="vf" aria-hidden="true"><i></i><i></i><i></i><i></i></div><div id="d0" class="dim" aria-hidden="true"></div><div id="d1" class="dim" aria-hidden="true"></div>
<p id="maq">Maquette non officielle, proposition de refonte</p>
<main>
<section id="vol" data-s="hero"><div class="stage"><h1><span class="vh">Prises de vues aériennes par drone</span><span aria-hidden="true">${['Prises de vues','aériennes','par drone'].map(l=>`<span class="ln">${[...l].map(c=>c===' '?' ':`<i>${c}</i>`).join('')}</span>`).join(' ')}</span></h1>
<div class="intro"><p>Bâtiments, lieux publics, espaces naturels : depuis Bordeaux, Drone&nbsp;33 montre votre patrimoine sous un angle nouveau.</p><div class="cta"><a class="btn" href="#contact">Contactez-nous</a><button class="btn ghost" type="button" data-fly>Prendre les commandes</button></div></div></div></section>
<section id="services" data-s="services"><div class="stage"><h2 class="vh">Nos services par drone</h2><ul class="items">${services.map(item('s',n=>'Découvrir ce service')).join('')}</ul><ol class="idx" aria-label="Aller à un service">${services.map((s,i)=>`<li><button type="button" data-go="${i}">${lp(s[0])}</button></li>`).join('')}</ol></div></section>
<section id="metiers" data-s="metiers"><div class="stage"><h2 class="vh">Les métiers que nous accompagnons</h2><ul class="items">${poles.map(item('m',n=>'Voir les prestations')).join('')}</ul></div></section>
<section id="confiance" data-s="confiance"><h2>Ils nous ont fait confiance</h2>${row(c1,1)}${row(c2,-1)}<div class="duo"><p>Partenaire de l’Union Bordeaux Bègles, au sein de l’<a href="https://www.ubbrugby.com/entreprises/devenez-partenaire/ubb-business-club.html" target="_blank" rel="noopener">UBB Business Club</a>.</p><p>Aux côtés du <a href="https://www.zoo-bordeaux-pessac.com/public/" target="_blank" rel="noopener">Zoo de Bordeaux-Pessac</a> pour ses vidéos de communication.</p></div></section>
<section id="garanties" data-s="garanties"><h2>Un vol préparé, déclaré, assuré</h2><dl>
<div><dt>Enregistré à la DGAC</dt><dd>Exploitant UAS sous le numéro européen FRAtfxphwn2keugg. Chaque scénario de vol est étudié avant le décollage.</dd></div>
<div><dt>Couvert en RC professionnelle</dt><dd>Une assurance spécifique à l’activité drone couvre chaque intervention.</dd></div>
<div><dt>Membre de la FPDC</dt><dd>La Fédération Professionnelle du Drone Civil réunit les professionnels du secteur.</dd></div>
<div><dt>Des prix accessibles</dt><dd>Moins de moyens qu’un hélicoptère ou un avion, pour un déploiement rapide sur place. Tarif sur devis.</dd></div></dl>
<div class="fly"><p>Vous préférez voir par vous-même ?</p><button class="btn ghost" type="button" data-fly>Prendre les commandes</button></div></section>
<section id="contact" data-s="contact"><div class="land"><h2>Parlons de votre projet</h2></div><div class="pad"><form id="form" novalidate>
<fieldset class="civ"><legend>Civilité</legend><label><input type="radio" name="civ" value="Madame">Madame</label><label><input type="radio" name="civ" value="Monsieur">Monsieur</label></fieldset>
<label>Nom<input name="nom" autocomplete="family-name" required></label><label>Prénom<input name="prenom" autocomplete="given-name" required></label>
<label>E-mail<input name="mail" type="email" autocomplete="email" required></label><label>Téléphone (facultatif)<input name="tel" type="tel" autocomplete="tel"></label>
<label>Type de demande<select name="type">${['Informations générales','Marketing et communication','Architecture et immobilier','Cartographie et mesures','Modélisation 3D','Agriculture et vignes','TV et cinéma','Formation'].map(o=>`<option>${o}</option>`).join('')}</select></label><label>Objet (facultatif)<input name="objet"></label>
<label class="w">Votre message<textarea name="msg" rows="4" required></textarea></label>
<label class="w ck"><input type="checkbox" name="ok" required><span>J’autorise ce site à conserver les données transmises via ce formulaire.</span></label>
<div class="w end"><button class="btn" type="submit">Préparer l’e-mail</button><p id="st" role="status"></p></div></form>
<address><a class="big" href="tel:+33666523364">06 66 52 33 64</a><a class="big" href="mailto:contact@drone33.fr">contact@drone33.fr</a><p>213 avenue Marcel Dassault<br>33185 Le Haillan</p><p>Du lundi au vendredi, de 9h à 19h<br>Le samedi, de 9h à 12h</p></address></div>
<footer><div><h3>Métiers</h3><ul class="cols">${metiers.map(([n,u])=>`<li><a href="${M+u}/" target="_blank" rel="noopener">${lp(n)}</a></li>`).join('')}</ul></div><div><h3>Suivre Drone 33</h3><ul>${soc.map(([n,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${n}</a></li>`).join('')}</ul></div><div><h3>Informations</h3><ul><li><a href="https://drone33.fr/mentions-legales/" target="_blank" rel="noopener">Mentions légales</a></li><li><a href="https://drone33.fr/wp-content/uploads/2020/04/CGV-DRONE33.pdf" target="_blank" rel="noopener">CGV</a></li></ul></div></footer></section>
</main>
<div id="game" role="dialog" aria-modal="true" aria-label="Mode pilotage" hidden>
<div class="g-top"><div class="g-t"><b id="g-time">60</b><span>secondes</span></div><div class="g-t"><b id="g-n">0/5</b><span>photos</span></div><button id="g-x" class="btn ghost sm" type="button">Quitter</button></div>
<div id="g-marks"></div><div id="g-cross"><i></i><i></i><i></i><i></i></div><p id="g-tip" role="status"></p>
<a id="g-card" target="_blank" rel="noopener"><img alt=""><span><b></b><em></em></span></a>
<div class="joy" id="j1"><i></i><span>Monter / tourner</span></div><button id="g-shot" type="button" aria-label="Prendre la photo"></button><div class="joy" id="j2"><i></i><span>Avancer / glisser</span></div>
<div class="g-panel" id="g-start"><h2>À vous de piloter</h2><p>Photographiez les 5 lieux signalés en 60 secondes. Approchez-vous, cadrez, déclenchez.</p><dl class="keys"><div><dt>Z S</dt><dd>avancer, reculer</dd></div><div><dt>Q D</dt><dd>tourner</dd></div><div><dt>Espace</dt><dd>monter</dd></div><div><dt>Maj</dt><dd>descendre</dd></div><div><dt>Entrée</dt><dd>prendre la photo</dd></div><div><dt>Échap</dt><dd>quitter</dd></div></dl><p class="touch">À gauche, montez et tournez. À droite, avancez. Le bouton central prend la photo.</p><button class="btn" id="g-go" type="button">Décoller</button></div>
<div class="g-panel" id="g-end" hidden><h2 id="g-ttl"></h2><p id="g-sc"></p><div id="g-roll"></div><div class="cta"><button class="btn" id="g-dev" type="button">Demander un devis</button><button class="btn ghost" id="g-re" type="button">Rejouer</button></div></div></div>
<script>${js}</script></body></html>`;

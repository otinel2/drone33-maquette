# Drone 33, sources de la maquette
npm install && npm run build
- Mise en ligne : importer ce dépôt dans Vercel (Add New > Project), sans rien changer aux réglages. vercel.json fournit la commande et le dossier de sortie ; il est généré par build.mjs.
- vercel/drone33-maquette : le site complet (26 pages), à déployer avec « npx vercel --prod »
- drone33-apercu.html : tout le site dans un seul fichier, pour une lecture sans hébergement
## Où modifier
- src/content.mjs : textes, FAQ, titres et descriptions SEO des pages
- src/pages.mjs : gabarits, plus les pages Thermographie et BTP / src/pages.css, pages.js : styles et interactions
- src/gen.mjs : textes de l'accueil / src/world.js, main.js, game.js : 3D, vol au scroll, mode pilotage
- web/ : images et vidéos, produites par render.mjs et pano.mjs
## Avant la mise en ligne réelle
1. Exporter la Search Console (requêtes, pages, liens) avant tout changement.
2. Vérifier que les 4 pages fusionnées (voir FUSION dans build.mjs) ne portent pas de trafic utile, puis passer les redirections en 301.
3. Retirer noindex dans les pages et X-Robots-Tag dans vercel.json, ainsi que la mention « maquette ».
4. Faire valider les textes, remplacer les visuels 3D par de vraies photos, brancher le formulaire.

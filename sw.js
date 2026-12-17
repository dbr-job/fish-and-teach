/* Installation et jeu hors ligne. Réseau d'abord pour recevoir vos mises à jour. */
const CACHE="fish-teach-v27", IMAGES="fish-teach-images";
const FICHIERS=["./","index.html","css/style.css","js/icones.js","js/core.js","fonts/titres.woff","js/collection.js","js/duel.js","js/defis.js","js/tete.js","js/peche.js","js/bilan.js","js/controle.js","js/aquarium.js","js/spectacle.js","js/progres.js","js/ecrans.js","js/parents.js","data/remplacements.js","data/animaux.js","data/animaux-2.js","data/animaux-3.js","data/animaux-4.js","data/pecheurs.js","data/questions/_format.js","data/questions/francais.js","data/questions/maths.js","data/questions/histoire-geo-emc.js","data/questions/sciences.js","data/questions/langues.js","data/questions/orthographe.js","data/questions/cours-francais.js","data/questions/cours-histoire.js","data/questions/cours-geo.js","data/questions/cours-sciences.js","data/questions/cours-langues.js","data/questions/cours-orthographe.js","data/questions/programme-maths.js","data/questions/programme-francais.js","data/questions/programme-histoire-geo-emc.js","data/questions/programme-sciences.js","data/questions/programme-langues.js","data/questions/programme-orthographe.js","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FICHIERS)));self.skipWaiting()});
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET")return;
  if(u.hostname==="upload.wikimedia.org")e.respondWith(caches.open(IMAGES).then(async c=>(await c.match(e.request))||fetch(e.request).then(r=>{c.put(e.request,r.clone());return r})));
  else if(u.origin===location.origin)e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copie=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copie))}return r}).catch(()=>caches.match(e.request)));
});

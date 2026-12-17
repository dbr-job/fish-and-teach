/* Paramètres réservés au parent */
"use strict";
const MOT_DE_PASSE="UNLOCK"; // barrière simple pour l'enfant, pas une vraie sécurité
let parentOuvert=false, onglet="bilan";
function appliquerReglages(){const r=S.reglages;["dys","grand","calme"].forEach(k=>document.body.classList.toggle(k,!!r[k]))}
function ecranParents(){
  if(!parentOuvert){
    $("#vue").innerHTML=`<h1>🔒 Espace parent</h1><form class="panel pile" id="verrou"><label for="mdp">Mot de passe</label><input id="mdp" type="password" autocomplete="off" autocapitalize="characters"><button class="primaire">Déverrouiller</button><p id="mdpErreur" style="color:var(--ko)"></p></form>`;
    $("#verrou").onsubmit=e=>{e.preventDefault();if($("#mdp").value.trim()===MOT_DE_PASSE){parentOuvert=true;rendre()}else $("#mdpErreur").textContent="Mot de passe incorrect."};
    return;
  }
  const tabs={bilan:"Bilan",themes:"Thématiques",suivi:"Suivi",reglages:"Réglages",controles:"Contrôles",donnees:"Données"};
  $("#vue").innerHTML=`<h1>Espace parent</h1><div class="onglets">${Object.entries(tabs).map(([k,t])=>`<button data-act="onglet" data-k="${k}" class="${k===onglet?"on":""}">${t}</button>`).join("")}</div><div id="contenu"></div>`;
  ({bilan:pBilan,themes:pThemes,suivi:pSuivi,reglages:pReglages,controles:pControles,donnees:pDonnees})[onglet]();
}
let ouverts=new Set();
const estCours=t=>t.id.startsWith("c-");
function pThemes(){
  $("#contenu").innerHTML=`<p class="clair" style="margin-bottom:8px">Décochez ce qui n'a pas encore été vu en classe. Une matière sans thème actif disparaît de l'accueil. Les changements sont immédiats. 📘 = thème tiré de ses cours. 🆕 = reste du programme de 4ème, décoché au départ : cochez au fur et à mesure.</p><div class="panel pile"><button class="primaire" data-act="seulementCours">📘 Réviser surtout ses cours</button><span class="mini">Pour les matières qui ont des thèmes 📘, désactive les autres. En orthographe, tout reste actif. Les matières sans cours fourni ne changent pas.</span></div>`+
  PECHEURS.map(p=>{const t=themesDe(p.id,true),n=themesDe(p.id).length;return `<div class="panel"><details data-mat="${p.id}" ${ouverts.has(p.id)?"open":""}><summary>${p.emoji} ${esc(p.matiere)} — ${n}/${t.length} actifs</summary>
   <div class="ligne"><button data-act="tout" data-m="${p.id}" data-v="1">Tout activer</button><button data-act="tout" data-m="${p.id}" data-v="0">Tout désactiver</button></div>
   ${t.map(x=>`<label class="inter"><input type="checkbox" data-theme="${x.id}" ${S.themesOff.includes(x.id)?"":"checked"}><span class="grow">${esc(x.titre)} <span class="mini">(${x.questions.length} questions)</span></span></label><button class="mini" data-act="voirTheme" data-t="${x.id}">👁 Voir les questions</button>`).join("")}</details></div>`}).join("");
  document.querySelectorAll("[data-mat]").forEach(d=>d.ontoggle=()=>d.open?ouverts.add(d.dataset.mat):ouverts.delete(d.dataset.mat));
  document.querySelectorAll("[data-theme]").forEach(c=>c.onchange=()=>{const id=c.dataset.theme;S.themesOff=S.themesOff.filter(x=>x!==id);if(!c.checked)S.themesOff.push(id);majMissions();sauver();rendre(true)});
}
function pSuivi(){
  const jours=[...Array(14)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-i);return [d,S.jours[jour(d)]]}).filter(x=>x[1]);
  const th=THEMES.filter(t=>S.themeStats[t.id]?.total).map(t=>({t,s:S.themeStats[t.id],p:Math.round(S.themeStats[t.id].ok/S.themeStats[t.id].total*100)})).sort((a,b)=>a.p-b.p);
  $("#contenu").innerHTML=`<div class="panel"><h2>14 derniers jours</h2>${jours.map(([d,j])=>`<div>${d.toLocaleDateString("fr-FR",{weekday:"short",day:"numeric",month:"short"})} : ${j.duels} duel(s), ${j.ok}/${j.q} bonnes réponses</div>`).join("")||"Pas encore d'activité."}</div>
  <div class="panel"><h2>Réussite par thème (les plus fragiles d'abord)</h2>${th.map(x=>`<div>${pecheur(x.t.matiere).emoji} ${esc(x.t.titre)} : <b>${x.p} %</b> <span class="mini">(${x.s.ok}/${x.s.total})</span><div class="barre"><i style="width:${x.p}%"></i></div></div>`).join("")||"Pas encore de données."}</div>`;
}
function pReglages(){
  const r=S.reglages;if(r.aquarium===undefined)r.aquarium=true;const c=(k,t)=>`<label class="inter"><input type="checkbox" data-reg="${k}" ${r[k]?"checked":""}><span>${t}</span></label>`;
  $("#contenu").innerHTML=`<div class="panel"><h2>Duels</h2><label>Nombre de questions par duel<select data-reg="nbQ">${[3,5,7,10].map(n=>`<option value="${n}" ${r.nbQ===n?"selected":""}>${n} questions (or à partir de ${seuilDe(n)})</option>`).join("")}</select></label></div>
  <div class="panel"><h2>Mini-jeu de pêche</h2><label>Tickets à gagner par jour (missions du jour)<select data-reg="ticketsJour">${[0,1,2,3,4,5].map(n=>`<option value="${n}" ${ticketsParJour()===n?"selected":""}>${n?n+" ticket"+(n>1?"s":""):"0 : mini-jeu désactivé"}</option>`).join("")}</select></label><p class="mini">Un ticket = une partie. Le gain par missions est limité à ${stockMax()} en stock.</p></div>
  <div class="panel"><h2>Outils de test</h2><p class="mini">Tickets de pêche : <b id="nbTickets">${etatPeche().tickets}</b> · Or : <b id="nbOr">${S.or}</b></p>
    <div class="pile rangee"><button data-act="testTickets" data-n="1">+1 ticket</button><button data-act="testTickets" data-n="5">+5 tickets</button><button data-act="testTickets" data-n="-1">−1 ticket</button></div>
    <div class="pile rangee"><button data-act="testOr" data-n="100">+100 or</button><button data-act="testOr" data-n="1000">+1000 or</button><button data-act="testOr" data-n="-100">−100 or</button></div></div>
  <div class="panel"><h2>Confort</h2>${c("dys","Lecture aérée (police et espacements)")}${c("grand","Texte plus grand")}${c("calme","Animations réduites")}${c("sons","Sons")}${c("pause","Proposer une pause tous les 3 duels")}</div>
  <div class="panel"><h2>Aquarium</h2>${c("aquarium","Aquarium personnel (écran de décoration, sans récompense)")}</div>`;
  document.querySelectorAll("[data-reg]").forEach(el=>el.onchange=()=>{const k=el.dataset.reg;r[k]=k==="nbQ"||k==="ticketsJour"?+el.value:el.checked;sauver();appliquerReglages()});
}
function pDonnees(){
  const rep=ORDRE.map(r=>`${CONFIG.raretes[r].nom} : ${ANIMAUX.filter(a=>a.rarete===r).length}`).join(" · ");
  $("#contenu").innerHTML=`
  <div class="panel pile"><h2>Vérifier les pages Wikipédia</h2><p class="mini">Contrôle que chaque animal a une page et une image (connexion requise).</p><button data-act="verifier">Lancer la vérification</button><div id="rapport"></div></div>
  <div class="panel pile"><h2>Ajouter des animaux</h2><p class="mini">${ANIMAUX.length} animaux sur 4000. ${rep}.<br>Un titre exact de page Wikipédia par ligne. Ces ajouts restent sur ce téléphone ; pour les garder dans le jeu, copiez-les dans data/animaux.js.</p>
   <input type="text" id="famille" placeholder="Famille (ex. : Poissons)"><select id="rareteAjout">${ORDRE.map(r=>`<option value="${r}">${CONFIG.raretes[r].nom}</option>`).join("")}</select><textarea id="titres" rows="4" placeholder="Poisson-hachette"></textarea><button data-act="ajouterAnimaux">Ajouter</button>
   ${S.ajouts.length?`<button data-act="exporterAjouts">Afficher mes ajouts au format animaux.js</button>`:""}</div>
  <div class="panel pile"><h2>Sauvegarde</h2><p class="mini">La progression est enregistrée dans ce navigateur. Faites une copie de temps en temps : effacer les données du navigateur la supprimerait.</p>
   <button data-act="exporter">💾 Télécharger la sauvegarde</button><label>Restaurer un fichier de sauvegarde<input type="file" id="fichier" accept=".json,application/json"></label>
   <button data-act="reinit" style="color:var(--ko)">Réinitialiser la partie</button></div>`;
  $("#fichier").onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());if(typeof d.or!=="number"||!d.cartes||!d.reglages)throw 0;localStorage.setItem(CLE,JSON.stringify(d));location.reload()}catch(x){toast("Fichier de sauvegarde invalide")}};
}
async function verifierWiki(){
  const titres=[...new Set(ANIMAUX.map(a=>a.wiki))], pb=[];
  const out=$("#rapport");
  try{
    for(let i=0;i<titres.length;i+=40){
      out.textContent=`Vérification… ${i}/${titres.length}`;
      const lot=titres.slice(i,i+40);
      const url="https://fr.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&redirects=1&prop=pageimages%7Cpageprops&ppprop=disambiguation&piprop=thumbnail%7Cname&pithumbsize=320&pilimit=50&titles="+encodeURIComponent(lot.join("|"));
      const r=await fetch(url);if(!r.ok)throw 0;const q=(await r.json()).query;
      const suivre=(t,l)=>(l||[]).find(x=>x.from===t)?.to||t;
      lot.forEach(t=>{const f=suivre(suivre(t,q.normalized),q.redirects),p=q.pages.find(p=>p.title===f);
        if(!p||p.missing)pb.push(t+" : page introuvable");else if(p.pageprops&&"disambiguation" in p.pageprops)pb.push(t+" : page d'homonymie, préciser le titre");else if(!p.thumbnail)pb.push(t+" : pas d'image");else if(imageRefusee(p.pageimage))pb.push(t+" : image principale = carte (l'appli cherche une autre image de la page)")});
    }
    out.innerHTML=pb.length?`<b>${pb.length} titre(s) à corriger sur ${titres.length} :</b><textarea rows="8" readonly>${esc(pb.join("\n"))}</textarea>`:`✅ Les ${titres.length} pages sont correctes.`;
  }catch(e){out.textContent="Impossible de joindre Wikipédia. Vérifiez la connexion puis réessayez."}
}
function telecharger(nom,texte){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([texte],{type:"application/json"}));a.download=nom;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
const gardeParent=f=>b=>{if(parentOuvert)f(b)};
document.addEventListener("DOMContentLoaded",()=>Object.assign(ACTIONS,{
  seulementCours:gardeParent(()=>{PECHEURS.forEach(p=>{const t=themesDe(p.id,true);if(!t.some(estCours))return;const anciens=t.filter(x=>!estNouveau(x)),ids=anciens.map(x=>x.id);S.themesOff=S.themesOff.filter(x=>!ids.includes(x));if(p.id!=="orthographe")S.themesOff.push(...anciens.filter(x=>!estCours(x)).map(x=>x.id))});majMissions();sauver();rendre(true);toast("Thèmes mis à jour 📘")}),
  onglet:gardeParent(b=>{onglet=b.dataset.k;rendre()}),
  tout:gardeParent(b=>{const ids=themesDe(b.dataset.m,true).map(t=>t.id);S.themesOff=S.themesOff.filter(x=>!ids.includes(x));if(b.dataset.v==="0")S.themesOff.push(...ids);majMissions();sauver();rendre(true)}),
  voirTheme:gardeParent(b=>{const t=THEMES.find(x=>x.id===b.dataset.t);modal(`<h2>${esc(t.titre)}</h2><div class="fiche">${t.fiche.map(esc).join("<br>")}</div>${t.questions.map(q=>`<div class="panel"><b>${esc(q.q)}</b><br>✅ ${esc(q.choix[0])}<br><span class="mini">Autres choix : ${q.choix.slice(1).map(esc).join(" / ")}<br>${esc(q.expl)}</span></div>`).join("")}`)}),
  verifier:gardeParent(()=>verifierWiki()),
  testTickets:gardeParent(b=>{const p=etatPeche();p.tickets=Math.max(0,p.tickets+(+b.dataset.n));sauver();$("#nbTickets").textContent=p.tickets;toast("Tickets de pêche : "+p.tickets)}),
  testOr:gardeParent(b=>{S.or=Math.max(0,S.or+(+b.dataset.n));sauver();rendreEntete();$("#nbOr").textContent=S.or;toast("Or : "+S.or)}),
  ajouterAnimaux:gardeParent(()=>{const f=$("#famille").value.trim()||"Divers",r=$("#rareteAjout").value;let n=0;
    $("#titres").value.split("\n").map(s=>s.trim()).filter(Boolean).forEach(l=>{const [w,nom]=l.split("|");if(!carteParId.has(w)&&!S.ajouts.some(a=>a.id===w)){S.ajouts.push({id:w,wiki:w,nom:nom||w,famille:f,rarete:r});n++}});
    indexer();sauver();rendre(true);toast(n+" animal(aux) ajouté(s)")}),
  exporterAjouts:gardeParent(()=>{const g={};S.ajouts.forEach(a=>(g[JSON.stringify([a.famille,a.rarete])]=g[JSON.stringify([a.famille,a.rarete])]||[]).push(a.wiki+(a.nom!==a.wiki?"|"+a.nom:"")));
    const txt=Object.entries(g).map(([k,l])=>{const [f,r]=JSON.parse(k);return `ajouter(${JSON.stringify(f)},"${r}",\`\n${l.join("\n")}\n\`);`}).join("\n");
    modal(`<h2>À coller à la fin de data/animaux.js</h2><textarea rows="12" readonly>${esc(txt)}</textarea>`)}),
  exporter:gardeParent(()=>telecharger("fish-and-teach-sauvegarde-"+jour()+".json",JSON.stringify(S))),
  reinit:gardeParent(()=>modal(`<h2>Tout effacer ?</h2><p>Cartes, or et suivi seront supprimés.</p><div class="pile"><button data-act="fermer" class="primaire">Annuler</button><button data-act="confirmerReinit" style="color:var(--ko)">Effacer définitivement</button></div>`)),
  confirmerReinit:gardeParent(()=>{S=etatNeuf();sauver();location.reload()})
}));

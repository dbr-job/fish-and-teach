/* Collection, fusion des doublons, boutique */
"use strict";
function htmlCarte(a,{possedee=true,action="carte",extra="",sansEffet=false}={}){
  const c=S.cartes[a.id]||{}, r=CONFIG.raretes[a.rarete];
  const cls=["carte","r-"+a.rarete,c.effet&&!sansEffet?"fx-"+c.effet:"",possedee?"":"inconnue",extra].join(" ");
  return `<button class="${cls}" ${action?`data-act="${action}" data-id="${esc(a.id)}"`:""}>
    ${c.n>1?`<span class="nb">×${c.n}</span>`:""}
    <div class="img" ${possedee?`data-wiki="${esc(a.wiki)}"`:""}>${possedee?ICONES.poisson:"?"}</div>
    <span class="nom">${possedee?esc(a.nom):"???"}</span><span class="rar">${r.nom}</span></button>`;
}
/* Obtenir une carte déjà possédée la fusionne aussitôt : effet suivant, ou 50 % de la valeur boutique en or une fois les trois effets obtenus. */
function donnerCarte(id){
  const c=S.cartes[id];
  if(!c){S.cartes[id]={n:1,effets:[],effet:null};return {neuve:true}}
  mission("recycle",1);
  if(c.effets.length<EFFETS.length){const k=EFFETS[c.effets.length];c.effets.push(k);c.effet=k;return {neuve:false,fusion:{effet:k,or:0}}}
  const or=valeurDoublon(carteParId.get(id));S.or+=or;return {neuve:false,fusion:{effet:null,or}}
}
const EFFETS=Object.keys(CONFIG.effets), nomEffet=k=>CONFIG.effets[k][0];
const valeurDoublon = a=>Math.round(CONFIG.raretes[a.rarete].prix*CONFIG.fusionOr);
/* Ce que donneraient tous les doublons d'une carte (ou de toute la collection) */
function previsionFusion(ids){
  let effets=0,or=0,cartes=0;
  ids.forEach(id=>{const c=S.cartes[id],a=carteParId.get(id);if(!a||!c||c.n<2)return;const d=c.n-1,libres=EFFETS.length-c.effets.length;
    effets+=Math.min(d,libres);or+=Math.max(0,d-libres)*valeurDoublon(a);cartes++});
  return {effets,or,cartes};
}

let filtre={vue:"mes",rarete:"",famille:"",texte:"",page:0};
function ecranCollection(){
  const total=ANIMAUX.length, ok=nbPossedees(), prev=previsionFusion(Object.keys(S.cartes));
  const parR=ORDRE.map(r=>{const t=ANIMAUX.filter(a=>a.rarete===r);return `${CONFIG.raretes[r].nom} ${t.filter(a=>S.cartes[a.id]).length}/${t.length}`}).join(" · ");
  const familles=[...new Set(ANIMAUX.map(a=>a.famille))];
  const opt=(v,t,s)=>`<option value="${esc(v)}" ${v===s?"selected":""}>${esc(t)}</option>`;
  $("#vue").innerHTML=`<h1>Ma collection</h1>
  <div class="panel"><b>${ok} / ${total} animaux</b><div class="barre"><i style="width:${ok/total*100}%"></i></div><div class="mini">${parR}</div>
  ${aquariumActif()?`<button class="large" data-act="aquarium" style="margin-top:10px">🐠 Mon aquarium</button>`:""}
  ${prev.cartes?`<button class="primaire large" data-act="dedoublonner" style="margin-top:10px">Fusionner les doublons (${prev.cartes} carte(s))</button>`:""}</div>
  <div class="filtres">
    <select data-filtre="vue" aria-label="Affichage">${opt("mes","Mes cartes",filtre.vue)}${opt("toutes","Toutes",filtre.vue)}${opt("doublons","Doublons",filtre.vue)}</select>
    <select data-filtre="rarete" aria-label="Rareté">${opt("","Toutes raretés",filtre.rarete)}${ORDRE.map(r=>opt(r,CONFIG.raretes[r].nom,filtre.rarete)).join("")}</select>
    <select data-filtre="famille" aria-label="Famille">${opt("","Toutes familles",filtre.famille)}${familles.map(f=>opt(f,f,filtre.famille)).join("")}</select>
    <input type="search" data-filtre="texte" placeholder="Chercher (puis Entrée)" value="${esc(filtre.texte)}">
  </div><div id="liste"></div>`;
  listeCartes();
}
function listeCartes(){
  const q=filtre.texte.toLowerCase();
  const l=ANIMAUX.filter(a=>(filtre.vue==="toutes"||S.cartes[a.id])&&(filtre.vue!=="doublons"||S.cartes[a.id]?.n>1)
    &&(!filtre.rarete||a.rarete===filtre.rarete)&&(!filtre.famille||a.famille===filtre.famille)&&(!q||(S.cartes[a.id]&&a.nom.toLowerCase().includes(q))));
  const parPage=24, pages=Math.max(1,Math.ceil(l.length/parPage)); filtre.page=Math.min(filtre.page,pages-1);
  $("#liste").innerHTML=l.length?`<div class="grille">${l.slice(filtre.page*parPage,(filtre.page+1)*parPage).map(a=>htmlCarte(a,{possedee:!!S.cartes[a.id]})).join("")}</div>
    ${pages>1?`<div class="ligne" style="justify-content:center;margin-top:14px"><button data-act="page" data-v="-1" ${filtre.page?"":"disabled"}>◀</button><span>${filtre.page+1} / ${pages}</span><button data-act="page" data-v="1" ${filtre.page<pages-1?"":"disabled"}>▶</button></div>`:""}`
    :`<div class="panel">Aucune carte ici pour l'instant. Ouvre un booster ou gagne de l'or en duel ! 🎣</div>`;
  chargerImages($("#liste"));
}
function ficheCarte(id){
  const a=carteParId.get(id), c=S.cartes[id];
  if(!c){modal(`<h1>Animal mystère</h1><p>Rareté : <b>${CONFIG.raretes[a.rarete].nom}</b><br>Famille : ${esc(a.famille)}</p><p>Trouve-le dans un booster ou dans la boutique.</p>`);return}
  const suivant=EFFETS[c.effets.length], d=c.n-1;
  modal(`<div class="grande observable" data-act="observer" data-id="${esc(id)}" role="button" tabindex="0" aria-label="Observer la carte en grand">${htmlCarte(a,{action:""})}</div><p class="mini" style="text-align:center">Touche la carte pour l'observer en grand</p>
    <div class="panel"><h2>${esc(a.nom)}</h2><div class="mini">${esc(a.famille)}</div><p id="texteWiki">Chargement de l'explication…</p>
    <div class="ligne" style="margin-top:8px"><button data-act="lireWiki">${ICONES.son} Écouter</button></div><p class="mini" id="creditWiki"></p></div>
    <div class="panel"><h2>Effets</h2><ul class="effets-liste">${EFFETS.map((k,i)=>`<li class="${i<c.effets.length?"ok":""}">${i<c.effets.length?"✔":"🔒"} ${nomEffet(k)}</li>`).join("")}</ul>
    <p class="mini">${d?`Tu as ${d} doublon(s) : chacun peut être fusionné pour ${suivant?`obtenir l'effet ${nomEffet(suivant)}`:`gagner ${valeurDoublon(a)} ${ICONES.or}`}.`:"Obtiens des doublons de cette carte pour débloquer ses effets."}</p>
    ${d?`<button class="primaire" data-act="fusionner" data-id="${esc(id)}">Fusionner un doublon ${suivant?`: effet ${nomEffet(suivant)}`:`: +${valeurDoublon(a)} ${ICONES.or}`}</button>`:""}</div>
    <div class="pile"><button data-act="avatarCarte" data-id="${esc(id)}">Choisir comme avatar</button></div>`);
  wiki(a.wiki).then(d=>{const t=$("#texteWiki");if(!t)return;t.textContent=d.texte||"Pas de résumé disponible.";
    $("#creditWiki").innerHTML=`Texte : <a href="${esc(d.url)}" target="_blank" rel="noopener">Wikipédia</a> (CC BY-SA)${d.fichier?` · <a href="https://fr.wikipedia.org/wiki/Fichier:${encodeURIComponent(d.fichier)}" target="_blank" rel="noopener">Auteur et licence de l'image</a>`:""}`;
  }).catch(()=>{const t=$("#texteWiki");if(t)t.textContent="Explication indisponible : vérifie la connexion Internet."});
}
/* Fusionne un doublon : l'effet suivant, ou à défaut de l'or. Retourne ce qui a été obtenu. */
function fusionnerUn(id){
  const c=S.cartes[id],a=carteParId.get(id);if(!a||!c||c.n<2)return null;
  c.n--;mission("recycle",1);
  if(c.effets.length<EFFETS.length){const k=EFFETS[c.effets.length];c.effets.push(k);c.effet=k;return {effet:k,or:0}}
  const or=valeurDoublon(a);S.or+=or;return {effet:null,or};
}
function fusionner(id){
  const a=carteParId.get(id),r=fusionnerUn(id);if(!r)return;
  sauver();rendreEntete();verifierSucces();son(r.effet?"carte":"or");ficheCarte(id);rendre(true);
  if(r.effet)carteEnGrand(a,{parent:$("#modal"),texte:`Effet obtenu : ${nomEffet(r.effet)}`,bouton:"Super !"});
  else{toast(`+${r.or} 🪙`);pluieDeGains({or:r.or})}
}
function fusionnerTout(){
  const ids=Object.keys(S.cartes),p=previsionFusion(ids);
  ids.forEach(id=>{while(S.cartes[id]?.n>1)fusionnerUn(id)});
  sauver();rendreEntete();verifierSucces();son("or");toast(`${p.effets} effet(s) obtenu(s)${p.or?`, +${p.or} or`:""}`);
  if(p.or)pluieDeGains({or:p.or});
}

/* ---------- Boutique ---------- */
function etatBonus(){
  const n=new Date(), h=n.getHours(), b=CONFIG.bonus;
  if(h<b.debut||h>=b.fin)return {pret:false,msg:`Le bonus dort entre ${b.fin} h et ${b.debut} h 🌙`};
  const reste=S.bonusDernier+b.delaiH*3600e3-Date.now();
  if(reste>0&&reste<=b.delaiH*3600e3){const m=Math.ceil(reste/60e3);return {pret:false,msg:`Prochain bonus dans ${Math.floor(m/60)} h ${String(m%60).padStart(2,"0")}`}}
  return {pret:true,msg:"Ton bonus est prêt !"};
}
function vitrine(){
  if(!S.vitrine||S.vitrine.jour!==jour()){
    const libres=melange(ANIMAUX.filter(a=>!S.cartes[a.id])), poids={commune:55,rare:30,epique:12,legendaire:3}, choix=[];
    while(choix.length<3&&libres.length){
      const r=tirerRarete(poids,libres), i=libres.findIndex(a=>a.rarete===r);choix.push(libres.splice(i,1)[0].id);
    }
    S.vitrine={jour:jour(),ids:choix};sauver();
  }
  // Une carte obtenue ailleurs est remplacée ; une carte achetée ici reste marquée « acquise »
  S.vitrine.achats=S.vitrine.achats||[];
  S.vitrine.ids=S.vitrine.ids.map(id=>{
    if(carteParId.has(id)&&(!S.cartes[id]||S.vitrine.achats.includes(id)))return id;
    const l=ANIMAUX.filter(a=>!S.cartes[a.id]&&!S.vitrine.ids.includes(a.id));return l.length?hasard(l).id:null}).filter(Boolean);
  return S.vitrine.ids.map(id=>carteParId.get(id));
}
function tirerRarete(chances,pool){
  const dispo=ORDRE.filter(r=>chances[r]&&pool.some(a=>a.rarete===r));
  if(!dispo.length)return pool[0].rarete;
  let x=Math.random()*dispo.reduce((s,r)=>s+chances[r],0);
  for(const r of dispo){x-=chances[r];if(x<0)return r}return dispo[dispo.length-1];
}
function ecranBoutique(){
  const b=etatBonus(), v=vitrine();
  const offerts=Object.entries(S.boostersOfferts).filter(([,n])=>n>0);
  $("#vue").innerHTML=`<h1>La boutique</h1>
  <div class="panel ligne"><span class="sachet">${ICONES.or}</span><div class="grow"><b>Bonus gratuit</b><div class="mini" id="msgBonus">${b.msg}</div></div><button class="primaire" data-act="bonus" ${b.pret?"":"disabled"}>+${CONFIG.bonus.montant} ${ICONES.or}</button></div>
  <h2>3 cartes du jour</h2><div class="grille">${v.map(a=>{const eu=!!S.cartes[a.id],p=CONFIG.raretes[a.rarete].prix;
     return `<div class="pile">${htmlCarte(a,{action:"apercu"})}<button class="primaire" data-act="acheter" data-id="${esc(a.id)}" ${eu||S.or<p?"disabled":""}>${eu?"Acquise":p+" "+ICONES.or}</button></div>`}).join("")||"<p>Tu possèdes toute la collection !</p>"}</div>
  <p class="clair">La sélection change chaque jour.</p>
  <h2>Boosters</h2>
  ${offerts.map(([k,n])=>`<div class="panel ligne"><span class="sachet ${k}">${ICONES.poisson}</span><div class="grow"><b>${CONFIG.boosters[k].nom} offert × ${n}</b></div><button class="primaire" data-act="booster" data-k="${k}" data-offert="1">Ouvrir</button></div>`).join("")}
  ${Object.entries(CONFIG.boosters).map(([k,x])=>`<div class="panel"><div class="ligne"><span class="sachet ${k}">${ICONES.poisson}</span><div class="grow"><b>${x.nom}</b><div class="mini">${x.cartes} cartes${x.garantie?" · au moins 1 rare ou mieux":""}</div></div><button class="primaire" data-act="booster" data-k="${k}" ${S.or<x.prix?"disabled":""}>${x.prix} ${ICONES.or}</button></div>
   <details><summary class="mini">Voir les chances</summary><div class="mini">Par carte : ${ORDRE.map(r=>`${CONFIG.raretes[r].nom} ${x.chances[r]} %`).join(" · ")}</div></details></div>`).join("")}
  <p class="clair">Épique ou mieux garantie au plus tard au ${CONFIG.pitie}e booster. Tout s'achète avec l'or du jeu, jamais avec de l'argent réel.</p>`;
}
function ouvrirBooster(k,offert){
  const x=CONFIG.boosters[k];
  if(offert){if(!(S.boostersOfferts[k]>0))return;S.boostersOfferts[k]--}else{if(S.or<x.prix)return;S.or-=x.prix}
  const tirage=[];
  for(let i=0;i<x.cartes;i++){
    let chances=x.chances;
    const dernier=i===x.cartes-1, aEpique=tirage.some(t=>ORDRE.indexOf(t.a.rarete)>=2);
    if(dernier&&!aEpique&&S.sansEpique>=CONFIG.pitie-1)chances={epique:x.chances.epique,legendaire:x.chances.legendaire};
    else if(dernier&&x.garantie&&!tirage.some(t=>t.a.rarete!=="commune"))chances=Object.assign({},x.chances,{commune:0});
    const r=tirerRarete(chances,ANIMAUX), a=hasard(ANIMAUX.filter(c=>c.rarete===r));
    tirage.push({a,...donnerCarte(a.id)});
  }
  S.sansEpique=tirage.some(t=>ORDRE.indexOf(t.a.rarete)>=2)?0:S.sansEpique+1;
  mission("booster",1);compte("boosters");sauver();verifierSucces();rendre(true);
  ouvertureBooster(k,tirage);
}

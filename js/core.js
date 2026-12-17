/* Cœur : réglages d'équilibrage, sauvegarde, outils, chargement Wikipédia */
"use strict";
const CONFIG = {
  orDepart:100, seuil:0.6, pauseMin:10, orBase:20, orParBonneEnPlus:10, bonusSansFaute:15,
  bonus:{montant:25, delaiH:2, debut:9, fin:20},
  raretes:{
    commune:   {nom:"Commune",    prix:60},
    rare:      {nom:"Rare",       prix:150},
    epique:    {nom:"Épique",     prix:400},
    legendaire:{nom:"Légendaire", prix:1000}
  },
  boosters:{
    filet:  {nom:"Filet de pêche",     emoji:"🕸️", prix:100, cartes:3, chances:{commune:72,rare:22,epique:5,legendaire:1}},
    coffre: {nom:"Coffre des abysses", emoji:"🧰", prix:250, cartes:5, chances:{commune:56,rare:31,epique:10,legendaire:3}, garantie:"rare"}
  },
  quitte:{essais:3, mise:5, maxQuestions:5},  // Quitte ou double : parties par jour, or de départ, nombre maximal de questions
  pivotRatio:1.25,  // sur les cartes : largeur / hauteur à partir de laquelle l'image est pivotée
  pitie:10,  // au 10e booster sans épique ni légendaire, une épique est garantie
  // Effets obtenus en fusionnant des doublons, dans cet ordre. Au-delà : un doublon rapporte la moitié de la valeur boutique de la carte.
  effets:{brillant:["Brillant"],holo:["Holographique"],arcenciel:["Arc-en-ciel"]},
  fusionOr:0.5
};
const ORDRE = ["commune","rare","epique","legendaire"];
const CLE = "fishAndTeach.v1";

function etatNeuf(){return {or:CONFIG.orDepart, xp:0, cartes:{}, avatar:null, themesOff:[],
  stats:{}, themeStats:{}, bilan:{}, controles:[], revoir:{}, succes:{pris:{},c:{},titre:null}, vues:{}, erreurs:[], historique:[], jours:{}, missions:{}, bonusDernier:0,
  vitrine:null, themesVus:[], gains:{semaine:"",ids:[]}, blocages:{}, boostersOfferts:{filet:1}, sansEpique:0, ajouts:[],
  reglages:{nbQ:5, dys:false, grand:false, sons:true, calme:false, pause:true, ticketsJour:2}}}
let S = etatNeuf();
function charger(){try{const t=localStorage.getItem(CLE); if(t){const d=JSON.parse(t); S=Object.assign(etatNeuf(),d); S.reglages=Object.assign(etatNeuf().reglages,d.reglages);}}catch(e){}}
let alerteSauvegarde=false;
function sauver(){try{localStorage.setItem(CLE,JSON.stringify(S))}catch(e){if(!alerteSauvegarde){alerteSauvegarde=true;toast("⚠️ La sauvegarde ne fonctionne pas sur ce navigateur")}}}

const $ = s=>document.querySelector(s);
const esc = t=>String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const hasard = a=>a[Math.floor(Math.random()*a.length)];
const melange = a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const jour = (d=new Date())=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const semaine = ()=>{const d=new Date();d.setDate(d.getDate()-((d.getDay()+6)%7));return jour(d)};

let carteParId = new Map();
/* Les thèmes du lot « reste du programme » (identifiant "n-…") arrivent décochés, y compris
   dans une partie déjà commencée. Chacun n'est traité qu'une fois : le choix du parent reste ensuite. */
const estNouveau = t=>t.id.startsWith("n-");
function decocherNouveautes(){
  THEMES.filter(estNouveau).forEach(t=>{
    if(S.themesVus.includes(t.id))return;
    S.themesVus.push(t.id);
    if(!S.themesOff.includes(t.id))S.themesOff.push(t.id);
  });
}
/* Une référence du catalogue a changé de titre : la carte gagnée suit (quantité, cadres, effets, avatar, boutique) */
function migrerAnimaux(){
  const R=window.REMPLACEMENTS||{}, nv=id=>Object.prototype.hasOwnProperty.call(R,id)?R[id]:id;
  Object.keys(S.cartes).forEach(id=>{
    const n=nv(id);if(n===id)return;
    const a=S.cartes[id], b=S.cartes[n];
    S.cartes[n]=b?{...b,n:b.n+a.n,bords:[...new Set([...(b.bords||[]),...(a.bords||[])])],effets:[...new Set([...(b.effets||[]),...(a.effets||[])])],bord:b.bord||a.bord,effet:b.effet||a.effet}:a;
    delete S.cartes[id];
  });
  if(S.avatar)S.avatar=nv(S.avatar);
  if(S.vitrine){S.vitrine.ids=(S.vitrine.ids||[]).map(nv);if(S.vitrine.achats)S.vitrine.achats=S.vitrine.achats.map(nv)}
  // Un animal ajouté par les parents sous un ancien titre ne doit pas faire réapparaître la page défectueuse
  S.ajouts=S.ajouts.filter(a=>nv(a.id)===a.id);
}
/* Fin de la poussière et des bordures : la poussière devient de l'or (1 pour 1), les effets déjà achetés sont gardés dans l'ordre. */
function migrerFusion(){
  const ordre=Object.keys(CONFIG.effets);
  if(S.poussiere){S.or+=S.poussiere;S.convertie=S.poussiere}
  delete S.poussiere;
  Object.values(S.cartes).forEach(c=>{
    const niveau=Math.max(0,...(c.effets||[]).map(e=>ordre.indexOf(e)+1));
    c.effets=ordre.slice(0,niveau);c.effet=niveau?ordre[niveau-1]:null;delete c.bords;delete c.bord;
  });
}
function indexer(){
  migrerAnimaux();migrerFusion();migrerProgres();
  S.ajouts.forEach(a=>{if(!ANIMAUX.some(x=>x.id===a.id))ANIMAUX.push(a)});
  carteParId = new Map(ANIMAUX.map(a=>[a.id,a]));
}
const nbPossedees = ()=>Object.keys(S.cartes).filter(id=>carteParId.has(id)).length;

/* Thématiques actives */
const themesDe = (m,tous)=>THEMES.filter(t=>t.matiere===m && (tous||!S.themesOff.includes(t.id)));
const matieresActives = ()=>PECHEURS.filter(p=>themesDe(p.id).length);
const pecheur = id=>PECHEURS.find(p=>p.id===id);

/* Interface */
let minuteurToast;
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(minuteurToast);minuteurToast=setTimeout(()=>t.classList.remove("on"),2800)}
function modal(html,{fermable=true}={}){
  const m=$("#modal");m.innerHTML=`<div class="feuille" role="dialog" aria-modal="true">${fermable?'<button class="fermer" data-act="fermer" aria-label="Fermer">✕</button>':""}${html}</div>`;
  m.hidden=false; chargerImages(m);
}
const fermer = ()=>{$("#modal").hidden=true};

let audio;
function son(type){
  if(!S.reglages.sons)return;
  try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();
    const notes={bon:[660,880],faux:[300,240],or:[880,1175,1320],carte:[523,659,784,1046]}[type]||[600];
    notes.forEach((f,i)=>{const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.09;o.frequency.value=f;g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.17)});
  }catch(e){}
}
function lire(texte,langue="fr-FR"){
  if(!window.speechSynthesis){toast("Lecture vocale indisponible sur cet appareil");return}
  speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(texte.replace(/_{2,}/g," … "));u.lang=langue;u.rate=.9;speechSynthesis.speak(u);
}

/* ---------- Wikipédia : image + résumé, mis en cache sur l'appareil (IndexedDB) ---------- */
const memoire = new Map(), enCours = new Map();
let base;
function ouvrirBase(){
  if(base)return base;
  base=new Promise(ok=>{try{const r=indexedDB.open("fishAndTeachWiki",1);r.onupgradeneeded=()=>r.result.createObjectStore("w");r.onsuccess=()=>ok(r.result);r.onerror=()=>ok(null)}catch(e){ok(null)}});
  return base;
}
async function lireCache(k){const b=await ouvrirBase();if(!b)return null;return new Promise(ok=>{const r=b.transaction("w").objectStore("w").get(k);r.onsuccess=()=>ok(r.result||null);r.onerror=()=>ok(null)})}
async function ecrireCache(k,v){const b=await ouvrirBase();if(b)b.transaction("w","readwrite").objectStore("w").put(v,k)}
let actifs=0; const file=[];
function limiter(tache){return new Promise((ok,ko)=>{file.push({tache,ok,ko});suivant()})}
function suivant(){while(actifs<3&&file.length){const j=file.shift();actifs++;j.tache().then(j.ok,j.ko).finally(()=>{actifs--;suivant()})}}
// Fichiers qui ne montrent pas l'animal : cartes, localisation, aires de répartition, logos, icônes
const IMG_REFUSEE=/(^|[^a-z])(map|maps|carte|cartes|mapa|karte|range|distribution|locator|location|localisation|repartition|répartition|areal|aire|status|iucn|symbol|logo|icon|flag|drapeau|blank|diagram|schema|schéma|chart|graph|cladogram|phylogen|taxobox|commons-logo|question_book|ambox|occurrence|occurrences|gbif|biogeo|worldmap|extent)([^a-z]|$)/i;
const IMG_TYPES=/\.(jpe?g|png|webp)$/i;
function imageRefusee(f){return !!f&&(/(map|carte|mapa|range)\.(png|jpe?g|gif|svg|webp)$/i.test(f)||/(Distribution|Range|Map)[A-Z0-9_.-]/.test(f)&&false||IMG_REFUSEE.test(decodeURIComponent(f))||/\.svg$/i.test(f)||/\.(svg|gif)\.png$/i.test(f)&&IMG_REFUSEE.test(f))}
async function autreImage(titre){
  for(const h of ["fr","en"]){
    try{
      const r=await fetch("https://"+h+".wikipedia.org/api/rest_v1/page/media-list/"+encodeURIComponent(titre.replace(/ /g,"_")));
      if(!r.ok)continue;const j=await r.json();
      for(const it of (j.items||[])){
        if(it.type!=="image"||!it.title)continue;
        const nom=it.title.replace(/^(File|Fichier):/i,"");
        if(!IMG_TYPES.test(nom)||imageRefusee(nom))continue;
        const sets=it.srcset||[];if(!sets.length)continue;
        let src=sets[0].src;if(src.startsWith("//"))src="https:"+src;
        return {img:src,fichier:nom};
      }
    }catch(x){}
  }
  return null;
}
function wiki(titre){
  if(memoire.has(titre))return Promise.resolve(memoire.get(titre));
  if(enCours.has(titre))return enCours.get(titre);
  const p=(async()=>{
    let d=await lireCache(titre);
    if(d&&!d.v&&/\.png$/i.test(d.fichier||""))d=null;   // ancienne entrée avec un PNG : on la revérifie
    if(d&&d.img&&imageRefusee(d.fichier)){ // ancienne entrée dont l'image est une carte : on la corrige
      const b=await limiter(()=>autreImage(titre));
      d=Object.assign({},d,b?{img:b.img,fichier:b.fichier}:{img:null,fichier:null});ecrireCache(titre,d);
    }
    if(!d)d=await limiter(async()=>{
      const r=await fetch("https://fr.wikipedia.org/api/rest_v1/page/summary/"+encodeURIComponent(titre.replace(/ /g,"_")));
      let j=r.ok?await r.json():null;
      let source=j&&j.thumbnail?j:null;
      if(!source&&/^[A-Z][a-z]+ [a-z]+$/.test(titre)){ // nom scientifique sans image en français
        try{const e=await fetch("https://en.wikipedia.org/api/rest_v1/page/summary/"+encodeURIComponent(titre.replace(/ /g,"_")));
          if(e.ok){const x=await e.json();if(x.thumbnail&&x.thumbnail.source.includes("/wikipedia/commons/"))source=x}}catch(x){}
      }
      let groupe="";
      if(r.status===404&&/^[A-Z][a-z]+ [a-z]+$/.test(titre)){ // pas de page pour l'espèce : on présente son groupe
        try{const g=titre.split(" ")[0],f=await fetch("https://fr.wikipedia.org/api/rest_v1/page/summary/"+g);
          if(f.ok){const x=await f.json();if(x.type==="standard"&&x.extract)groupe="Cette espèce n'a pas encore de page en français. Voici son groupe, "+g+" : "+x.extract}}catch(x){}
      }
      if(!j&&!source&&!groupe)throw new Error(r.status);
      { // image principale suspecte : carte (d'après son nom) ou grand PNG panoramique (typique d'une carte de répartition)
        const oi=source&&source.originalimage, nom=oi?decodeURIComponent(oi.source.split("/").pop()):"";
        const panoramique=!!oi&&oi.width>=1.6*oi.height&&/\.png$/i.test(nom);
        if(source&&(imageRefusee(nom)||panoramique)){
          const b=await autreImage(titre);
          if(b)source={thumbnail:{source:b.img},originalimage:{source:"x/"+encodeURIComponent(b.fichier)}};
          else if(imageRefusee(nom))source=null;
        }
      }
      const o={v:2,img:source?source.thumbnail.source:null, fichier:source&&source.originalimage?decodeURIComponent(source.originalimage.source.split("/").pop()):null,
        texte:(j&&j.extract)||groupe, url:(j&&j.content_urls&&j.content_urls.mobile&&j.content_urls.mobile.page)||"https://fr.wikipedia.org/wiki/"+encodeURIComponent(titre)};
      ecrireCache(titre,o);return o;
    });
    memoire.set(titre,d);return d;
  })().finally(()=>enCours.delete(titre));
  enCours.set(titre,p);return p;
}
let observateur;
function poserImage(el){
  wiki(el.dataset.wiki).then(d=>{
    if(!d.img||el.querySelector("img"))return;
    const i=new Image();i.alt="";i.onload=()=>{
      // Sur une carte, une image au moins 25 % plus large que haute est pivotée de 90° vers la gauche
      if(el.matches(".carte .img")&&i.naturalWidth>=CONFIG.pivotRatio*i.naturalHeight){i.className="pivot";el.classList.add("a-pivot")}
      el.appendChild(i)};i.src=d.img;
  }).catch(()=>{});
}
function chargerImages(racine=document){
  const els=racine.querySelectorAll("[data-wiki]");
  if(!("IntersectionObserver" in window)){els.forEach(poserImage);return}
  observateur=observateur||new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){observateur.unobserve(e.target);poserImage(e.target)}}),{rootMargin:"200px"});
  els.forEach(e=>observateur.observe(e));
}

/* Niveau du joueur : 100 XP par niveau */
const niveau = ()=>1+Math.floor(S.xp/100);
function gagnerXP(n){const avant=niveau();S.xp+=n;const gain=niveau()-avant;if(gain>0)S.boostersOfferts.filet=(S.boostersOfferts.filet||0)+gain;return gain}
function serie(){let n=0;const d=new Date();if(!S.jours[jour(d)])d.setDate(d.getDate()-1);while(S.jours[jour(d)]){n++;d.setDate(d.getDate()-1)}return n}

/* Répétition espacée des questions ratées + succès (médailles et titres). */
"use strict";
const INTERVALLES=[1,3,7];   // jours avant chaque revoyure ; une 3e réussite d'affilée = question maîtrisée
const plusJours = n=>{const d=new Date();d.setDate(d.getDate()+n);return jour(d)};

/* Appelé au chargement : les anciennes sauvegardes gardent leurs erreurs, à revoir dès aujourd'hui. */
function migrerProgres(){
  S.revoir=S.revoir||{};S.succes=S.succes||{};S.succes.pris=S.succes.pris||{};S.succes.c=S.succes.c||{};S.succes.titre=S.succes.titre||null;
  S.erreurs.forEach(id=>{if(!S.revoir[id])S.revoir[id]={e:0,du:jour()}});
  Object.keys(S.revoir).forEach(id=>{if(!S.erreurs.includes(id))S.erreurs.push(id)});
}
const estDue = id=>{const r=S.revoir[id];return !!r&&r.du<=jour()};
const nbAVenir = ()=>Object.keys(S.revoir).filter(id=>!estDue(id)&&carteQuestion(id)).length;
const carteQuestion = id=>THEMES.some(t=>!S.themesOff.includes(t.id)&&t.questions.some(q=>q.id===id));
function planifier(id,ok){
  const R=S.revoir, r=R[id];
  if(!ok){R[id]={e:0,du:plusJours(INTERVALLES[0])};if(!S.erreurs.includes(id))S.erreurs.push(id);return}
  if(!r||r.du>jour())return;                       // réussie avant l'échéance : rien ne change
  r.e++;
  if(r.e>=INTERVALLES.length){delete R[id];S.erreurs=S.erreurs.filter(x=>x!==id);compte("maitrisees")}
  else r.du=plusJours(INTERVALLES[r.e]);
}
const compte = (k,n=1)=>{S.succes.c[k]=(S.succes.c[k]||0)+n};

/* ---------- Succès ---------- */
const somme = (obj,k)=>Object.values(obj).reduce((s,x)=>s+(x[k]||0),0);
function serieDeJours(){
  let n=0;const d=new Date();
  if(!(S.jours[jour(d)]?.q>0))d.setDate(d.getDate()-1);   // aujourd'hui pas encore joué : la série continue jusqu'à hier
  while(S.jours[jour(d)]?.q>0){n++;d.setDate(d.getDate()-1)}
  return n;
}
const nbRarete = r=>Object.keys(S.cartes).filter(id=>carteParId.get(id)?.rarete===r).length;
const SUCCES=[
  {id:"duel1",nom:"Première prise",desc:"Termine ton premier duel.",but:1,val:()=>somme(S.stats,"duels"),or:10},
  {id:"duel25",nom:"Pêcheur régulier",desc:"Termine 25 duels.",but:25,val:()=>somme(S.stats,"duels"),or:30},
  {id:"duel100",nom:"Capitaine du port",desc:"Termine 100 duels.",but:100,val:()=>somme(S.stats,"duels"),or:100},
  {id:"ok100",nom:"Cent bonnes réponses",desc:"Donne 100 bonnes réponses.",but:100,val:()=>somme(S.stats,"ok"),or:30},
  {id:"ok500",nom:"Cerveau en or",desc:"Donne 500 bonnes réponses.",but:500,val:()=>somme(S.stats,"ok"),or:100},
  {id:"ok2000",nom:"Encyclopédie vivante",desc:"Donne 2 000 bonnes réponses.",but:2000,val:()=>somme(S.stats,"ok"),or:250},
  {id:"sf1",nom:"Sans faute !",desc:"Gagne un duel sans aucune erreur.",but:1,val:()=>S.succes.c.sf||0,or:15},
  {id:"sf10",nom:"Maître du sans-faute",desc:"10 duels sans aucune erreur.",but:10,val:()=>S.succes.c.sf||0,or:80},
  {id:"serie3",nom:"Trois jours de suite",desc:"Révise 3 jours d'affilée.",but:3,val:()=>serieDeJours(),or:20},
  {id:"serie7",nom:"Une semaine complète",desc:"Révise 7 jours d'affilée.",but:7,val:()=>serieDeJours(),or:60},
  {id:"serie14",nom:"Régulier comme la marée",desc:"Révise 14 jours d'affilée.",but:14,val:()=>serieDeJours(),or:150},
  {id:"mem10",nom:"Mémoire d'éléphant",desc:"Maîtrise 10 questions ratées (réussies à 1, 3 puis 7 jours d'écart).",but:10,val:()=>S.succes.c.maitrisees||0,or:50},
  {id:"mem50",nom:"Rien ne m'échappe",desc:"Maîtrise 50 questions ratées.",but:50,val:()=>S.succes.c.maitrisees||0,or:200},
  {id:"col25",nom:"Petit aquarium",desc:"Possède 25 animaux.",but:25,val:()=>nbPossedees(),or:20},
  {id:"col100",nom:"Grand bassin",desc:"Possède 100 animaux.",but:100,val:()=>nbPossedees(),or:80},
  {id:"col300",nom:"Océanographe",desc:"Possède 300 animaux.",but:300,val:()=>nbPossedees(),or:250},
  {id:"epi3",nom:"Chasseur d'épiques",desc:"Possède 3 animaux épiques.",but:3,val:()=>nbRarete("epique"),or:40},
  {id:"leg1",nom:"Légende des abysses",desc:"Obtiens un animal légendaire.",but:1,val:()=>nbRarete("legendaire"),or:60},
  {id:"boost10",nom:"Ouvre-coffres",desc:"Ouvre 10 boosters.",but:10,val:()=>S.succes.c.boosters||0,or:30},
  {id:"sommet",nom:"Tout ou rien",desc:"Atteins le sommet du Quitte ou double.",but:1,val:()=>S.succes.c.sommet||0,or:50},
];
// Un succès par matière : 50 bonnes réponses dans chacune
PECHEURS.forEach(p=>SUCCES.push({id:"mat-"+p.id,nom:"Expert "+p.matiere,desc:`Donne 50 bonnes réponses en ${p.matiere}.`,but:50,val:()=>S.stats[p.id]?.ok||0,or:40}));

let filePetits=[], enAnnonce=false;
function annoncer(m){filePetits.push(m);if(!enAnnonce)suiteAnnonce()}
function suiteAnnonce(){const m=filePetits.shift();if(!m){enAnnonce=false;return}enAnnonce=true;toast(m);setTimeout(suiteAnnonce,3000)}
function verifierSucces(){
  if(!S.succes)return;
  const nouveaux=SUCCES.filter(s=>!S.succes.pris[s.id]&&s.val()>=s.but);
  if(!nouveaux.length)return;
  nouveaux.forEach(s=>{S.succes.pris[s.id]=jour();S.or+=s.or;if(!S.succes.titre)S.succes.titre=s.id;annoncer(`🏅 Succès : ${s.nom} (+${s.or} or)`)});
  sauver();rendreEntete();
}
function ecranSucces(){
  const fait=SUCCES.filter(s=>S.succes.pris[s.id]);
  modal(`<h1>Mes succès</h1><p class="mini">${fait.length} / ${SUCCES.length}. Choisis le titre affiché sur ton accueil.</p>
  ${SUCCES.slice().sort((a,b)=>!!S.succes.pris[b.id]-!!S.succes.pris[a.id]).map(s=>{const ok=!!S.succes.pris[s.id],v=Math.min(s.but,s.val());
    return `<div class="panel succes ${ok?"obtenu":""}"><div class="ligne"><span class="medaille" aria-hidden="true">${ok?"🏅":"🔒"}</span><div class="grow"><b>${esc(s.nom)}</b><div class="mini">${esc(s.desc)}</div>
      ${ok?"":`<div class="barre"><i style="width:${v/s.but*100}%"></i></div><div class="mini">${v} / ${s.but} · récompense ${s.or} ${ICONES.or}</div>`}</div>
      ${ok?`<button data-act="titre" data-id="${s.id}" ${S.succes.titre===s.id?"disabled":""}>${S.succes.titre===s.id?"Titre actuel":"Prendre ce titre"}</button>`:""}</div></div>`}).join("")}`);
}
const titreActuel = ()=>SUCCES.find(s=>s.id===S.succes?.titre)?.nom||"";

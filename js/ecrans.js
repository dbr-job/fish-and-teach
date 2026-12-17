/* Accueil, missions, navigation */
"use strict";
let vueActive="accueil";

/* ---------- Missions : 3 par jour, 3 par semaine ---------- */
function matieresDelaissees(){
  return melange(matieresActives()).sort((a,b)=>((S.stats[a.id]?.dernier)||0)-((S.stats[b.id]?.dernier)||0)).map(p=>p.id);
}
const JOURS_DE_COTE=3;
function joursSans(m){const d=S.stats[m]?.dernier;return d?Math.round((new Date(jour()+"T12:00")-new Date(jour(new Date(d))+"T12:00"))/864e5):null}
const miseDeCote = m=>{const j=joursSans(m);return j===null||j>=JOURS_DE_COTE};
const texteDelaisse = m=>{const j=joursSans(m);return j===null?"Jamais affronté":j===0?"Joué aujourd'hui":j===1?"Pas rejoué depuis hier":`Pas joué depuis ${j} jours`};
const relance = m=>Object.assign(prime(MODELES.explore(m),60,20),{delaisse:true});
/* Ajoute les missions « mises de côté » du jour (2 au maximum), y compris sur une sauvegarde existante */
function ajouterRelances(bloc){
  if(bloc.relance)return;
  bloc.relance=true;
  const cibles=matieresDelaissees().filter(miseDeCote);
  bloc.liste.forEach(x=>{if(x.matiere&&x.type==="duel"){x.delaisse=true;if(!x.pris){x.or=Math.max(x.or,60);x.poussiere=Math.max(x.poussiere,20)}}});
  for(const id of cibles){
    if(bloc.liste.filter(x=>x.delaisse).length>=2)break;
    if(!bloc.liste.some(x=>x.matiere===id))bloc.liste.push(relance(id));
  }
}
const MODELES={
  explore:  m=>({type:"duel",matiere:m,but:1,titre:`🧭 Cap sur ${pecheur(m).matiere}`,desc:`Termine un duel contre ${pecheur(m).nom}.`}),
  conquete: m=>({type:"victoire",matiere:m,but:2,titre:`🏝️ Conquête : ${pecheur(m).matiere}`,desc:"Gagne 2 duels dans cette matière."}),
  duels:    n=>({type:"duel",but:n,titre:"⚔️ Marin actif",desc:`Termine ${n} duels.`}),
  bonnes:   n=>({type:"bonnes",but:n,titre:"🐟 Pêche miraculeuse",desc:`Donne ${n} bonnes réponses.`}),
  tour:     n=>({type:"duel",distinct:true,but:n,vus:[],titre:"🌍 Tour du monde",desc:`Termine des duels dans ${n} matières différentes.`}),
  parfait:  n=>({type:"parfait",but:n,titre:"💎 Sans faute",desc:`Réussis ${n} duel(s) sans aucune erreur.`}),
  revision: n=>({type:"revision",but:n,titre:"🛟 Réparer le filet",desc:`Corrige ${n} anciennes erreurs avec le rattrapage.`}),
  victoires:n=>({type:"victoire",but:n,titre:"🏆 Loup de mer",desc:`Gagne ${n} duels.`}),
  booster:  n=>({type:"booster",but:n,titre:"🎁 Surprise !",desc:`Ouvre ${n} booster.`})
};
const prime=(m,or,poussiere=0,booster=null)=>Object.assign(m,{or,poussiere,booster,fait:0,pris:false});
function creerMissions(periode){
  const d=matieresDelaissees(), l=[], nbM=matieresActives().length;
  if(periode==="jour"){
    l.push(prime(MODELES.bonnes(8),30));
    const choix=[()=>prime(MODELES.duels(2),25,5),()=>prime(MODELES.victoires(1),25,10),()=>prime(MODELES.parfait(1),35,15)];
    if(questionsARevoir().length>=3)choix.push(()=>prime(MODELES.revision(3),30,10));
    l.push(hasard(choix)());
  }else{
    if(nbM>=2)l.push(prime(MODELES.tour(Math.min(5,nbM)),100,20,"coffre"));
    const cote=d.filter(miseDeCote), cible=cote[2]||cote[0]||d[0];
    if(cible)l.push(Object.assign(prime(MODELES.conquete(cible),100,30),{delaisse:miseDeCote(cible)}));
    l.push(prime(hasard([MODELES.bonnes(40),MODELES.victoires(8),MODELES.parfait(3)]),80,30,"filet"));
  }
  return l;
}
function majMissions(){
  for(const [p,cle] of [["jour",jour()],["semaine",semaine()]]){
    let m=S.missions[p];
    if(!m||m.cle!==cle)S.missions[p]={cle,liste:creerMissions(p)};
    else m.liste.forEach((x,i)=>{
      if(x.matiere&&x.type==="duel")x.desc=MODELES.explore(x.matiere).desc; // nom actuel du rival
      // remplace une mission devenue impossible (matière désactivée par le parent)
      if(x.matiere&&!themesDe(x.matiere).length&&!x.pris){const d=matieresDelaissees();if(d.length)m.liste[i]=x.delaisse?relance(d[0]):prime(MODELES.explore(d[0]),40,10)}});
  }
  ajouterRelances(S.missions.jour);
}
function mission(type,n,matiere){
  majMissions();
  ["jour","semaine"].forEach(p=>S.missions[p].liste.forEach(m=>{
    if(m.type!==type||(m.matiere&&m.matiere!==matiere)||m.fait>=m.but)return;
    if(m.distinct){if(m.vus.includes(matiere))return;m.vus.push(matiere)}
    m.fait=Math.min(m.but,m.fait+n);
    if(m.fait>=m.but)setTimeout(()=>toast("🎯 Mission réussie ! Récupère ta récompense."),600);
  }));
}
const aReclamer=()=>["jour","semaine"].reduce((s,p)=>s+(S.missions[p]?.liste.filter(m=>m.fait>=m.but&&!m.pris).length||0),0);
function reclamer(p,i){
  const m=S.missions[p].liste[i];if(!m||m.pris||m.fait<m.but)return;
  const origine=document.querySelector(`[data-act="reclamer"][data-p="${p}"][data-i="${i}"]`), depart=origine&&centre(origine);
  m.pris=true;S.or+=m.or+(m.poussiere||0);if(m.booster)S.boostersOfferts[m.booster]=(S.boostersOfferts[m.booster]||0)+1;
  const niv=gagnerXP(p==="jour"?15:40), tk=p==="jour"?gagnerTicket():"";sauver();son("or");toast((niv?"Récompense reçue + niveau supérieur ! 🎉":"Récompense reçue ! 🎉")+(tk?" "+tk:""));rendre(true);
  pluieDeGains({or:m.or+(m.poussiere||0),depart});
}
function actionMission(p,m,i){
  return m.pris?"<b>✅</b>":m.fait>=m.but?`<button class="primaire" data-act="reclamer" data-p="${p}" data-i="${i}">Récupérer</button>`:m.matiere?`<button data-act="preparer" data-m="${m.matiere}">Y aller</button>`:"";
}
const recompense = m=>`${m.or+(m.poussiere||0)} ${ICONES.or}${m.booster?` + 1 ${CONFIG.boosters[m.booster].nom}`:""}`;
function carteMission(p,m,i){
  return `<div class="panel"><b>${esc(sansPicto(m.titre))}</b><div>${esc(m.desc)}</div>
    <div class="barre"><i style="width:${m.fait/m.but*100}%"></i></div>
    <div class="ligne"><span class="grow mini">${m.fait}/${m.but} · Récompense : ${recompense(m)}</span>${actionMission(p,m,i)}</div></div>`;
}
function carteDelaissee(p,m,i){
  const r=pecheur(m.matiere), fini=m.fait>=m.but;
  return `<div class="relance ${m.pris?"faite":""}" style="--c:${r.couleur}">${portraitDe(r)}<div class="texte">
    <span class="nom-titre">${esc(r.matiere)}</span>
    <span class="etat">${fini?"Matière relancée":texteDelaisse(m.matiere)}</span>
    <span>${esc(m.desc)}${p==="semaine"?" (cette semaine)":""}</span>
    <div class="barre"><i style="width:${m.fait/m.but*100}%"></i></div>
    <div class="ligne"><span class="grow mini">${m.fait}/${m.but} · ${recompense(m)}</span>${actionMission(p,m,i)}</div></div></div>`;
}
function ecranMissions(){
  majMissions();sauver();
  const toutes=["jour","semaine"].flatMap(p=>S.missions[p].liste.map((m,i)=>({p,m,i})));
  const cote=toutes.filter(x=>x.m.delaisse&&x.m.matiere);
  const autresCote=matieresDelaissees().filter(id=>miseDeCote(id)&&!cote.some(x=>x.m.matiere===id))
    .sort((a,b)=>(S.stats[a]?.dernier||0)-(S.stats[b]?.dernier||0));
  const bloc=(p,titre,info)=>`<h2>${titre}</h2><p class="clair">${info}</p>${toutes.filter(x=>x.p===p&&!x.m.delaisse).map(x=>carteMission(p,x.m,x.i)).join("")}`;
  $("#vue").innerHTML=`<h1>Missions</h1>
  <h2>Matières mises de côté</h2>
  ${cote.length?`<p class="clair">Elles t'attendent, et leurs missions rapportent davantage.</p>${cote.map(x=>carteDelaissee(x.p,x.m,x.i)).join("")}`:'<p class="clair">Aucune matière mise de côté. Bravo, tu tournes bien.</p>'}
  ${autresCote.length?`<div class="panel"><b>À ne pas oublier non plus</b><div class="puces">${autresCote.map(id=>`<button data-act="preparer" data-m="${id}">${esc(pecheur(id).matiere)}<small>${texteDelaisse(id)}</small></button>`).join("")}</div></div>`:""}
  ${bloc("jour","Du jour","Nouvelles missions chaque jour à minuit.")}${bloc("semaine","De la semaine","Nouvelles missions chaque lundi. Pense à récupérer tes récompenses avant.")}`;
  chargerImages($("#vue"));
}

/* ---------- Accueil ---------- */
function ecranAccueil(){
  majMissions();
  const actives=epuisesEnBas(matieresActives(),p=>orMatiere(p.id)), delaissees=matieresDelaissees(), conseil=delaissees.find(id=>orMatiere(id)>0)||delaissees[0], aj=S.jours[jour()]||{q:0,ok:0,duels:0};
  const sept=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-i);return S.jours[jour(d)]}).filter(Boolean);
  const q7=sept.reduce((s,j)=>s+j.q,0), ok7=sept.reduce((s,j)=>s+j.ok,0), rev=questionsARevoir().length;
  const av=S.avatar&&carteParId.get(S.avatar);
  const defi=conseil&&pecheur(conseil);
  $("#vue").innerHTML=`
  <div class="profil"><div class="avatar" ${av?`data-wiki="${esc(av.wiki)}"`:""}>${ICONES.poisson}</div><div class="grow"><span class="chiffre">Niveau ${niveau()}</span><div class="barre"><i style="width:${S.xp%100}%"></i></div><div class="mini">Encore ${100-S.xp%100} XP pour un booster · série : ${serie()} jour(s)</div></div></div>
  ${defi?`<button class="defi" style="--c:${defi.couleur}" data-act="preparer" data-m="${defi.id}">${portraitDe(defi)}<span class="texte"><span class="sous">Défi conseillé en ${esc(defi.matiere)}</span><span class="nom-titre">${esc(defi.nom)}</span><span class="sous">${esc(defi.titre)}</span><span class="primaire go">${ICONES.duel} Défier</span></span></button>`:""}
  <div class="actions">${S.boostersOfferts.filet>0||S.boostersOfferts.coffre>0?`<button class="primaire large" data-act="aller" data-v="boutique">Un booster offert t'attend</button>`:""}
  ${etatBonus().pret?`<button class="large" data-act="aller" data-v="boutique">${ICONES.or} Ton bonus d'or est prêt</button>`:""}</div>
  <h2>Choisis ton rival</h2>
  <div class="pecheurs">${actives.map(p=>{const st=S.stats[p.id],or=orMatiere(p.id);return `<button class="pecheur ${or?"":"epuise"}" data-or="${or}" style="--c:${p.couleur}" data-act="preparer" data-m="${p.id}">
    ${portraitDe(p)}<span class="infos"><span class="nom-titre">${esc(p.nom)}</span><span class="matiere">${esc(p.matiere)}</span><small>${st&&st.total?Math.round(st.ok/st.total*100)+" % de réussite":"Jamais affronté"}</small><span class="restant">${or?`${or} ${ICONES.or} à gagner`:"Tout gagné"}</span></span></button>`}).join("")||"<p>Aucune matière active. Demande à un parent.</p>"}</div>
  ${rev?`<h2>Filet de rattrapage</h2><div class="panel"><p>${rev} question(s) à retravailler, sans pression. <span class="mini">3 ${ICONES.or} par question réparée qui n'a pas encore rapporté cette semaine.</span></p><button class="large" data-act="rattrapage">Rattraper (jusqu'à 5)</button></div>`:nbAVenir()?`<h2>Filet de rattrapage</h2><div class="panel"><p>Rien à revoir aujourd'hui. ${nbAVenir()} question(s) reviendront dans les prochains jours.</p></div>`:""}
  <h2>Mes récaps</h2>
  <div class="panel stats3"><div><b>${aj.duels}</b><span class="mini">duels aujourd'hui</span></div><div><b>${ok7}</b><span class="mini">bonnes réponses (7 j)</span></div><div><b>${q7?Math.round(ok7/q7*100)+" %":"–"}</b><span class="mini">réussite (7 j)</span></div></div>
  <div class="panel"><h2>Succès</h2>${titreActuel()?`<p>Titre : <b>${esc(titreActuel())}</b></p>`:""}<p class="mini">${Object.keys(S.succes.pris).length} / ${SUCCES.length} médailles</p><button class="large" data-act="succes">Voir mes succès</button></div>
  <div class="panel"><h2>Collection</h2>${nbPossedees()} / ${ANIMAUX.length} animaux<div class="barre"><i style="width:${nbPossedees()/ANIMAUX.length*100}%"></i></div></div>
  <div class="panel"><h2>Mes matières</h2>${actives.map(p=>{const st=S.stats[p.id],pc=st&&st.total?Math.round(st.ok/st.total*100):0;return `<div>${esc(p.matiere)} <span class="mini">${st&&st.total?pc+" % · "+st.duels+" duel(s)":"pas encore essayé"}</span><div class="barre"><i style="width:${pc}%"></i></div></div>`}).join("")}</div>
  <div class="panel"><h2>Derniers duels</h2>${S.historique.slice(0,5).map(h=>`<div>${h.mode==="quitte"?"Quitte ou double, ":""}${esc(pecheur(h.m)?.matiere||h.m)} : <b>${h.b}/${h.n}</b> ${h.or?`· +${h.or} ${ICONES.or}`:""}</div>`).join("")||'<span class="mini">Lance ton premier duel !</span>'}</div>`;
}

/* ---------- Navigation ---------- */
const VUES={accueil:["Accueil",ecranAccueil],defis:["Défis",()=>ecranDefis()],collection:["Collection",ecranCollection],missions:["Missions",ecranMissions],boutique:["Boutique",ecranBoutique],parents:["Paramètres",()=>ecranParents()]};
function rendreEntete(){
  $("#top").innerHTML=`<b>Fish &amp; Teach</b><span class="bourse"><span class="pill">${ICONES.or}${S.or}</span></span>`;
  $("#nav").innerHTML=Object.entries(VUES).filter(([k,v])=>!v[2]).map(([k,[n]])=>`<button data-act="aller" data-v="${k}" class="${k===vueActive||(k==="collection"&&vueActive==="aquarium")?"on":""}">${ICONES[k]}${n}${k==="missions"&&aReclamer()?'<i class="point"></i>':""}</button>`).join("");
}
function rendre(garderPosition){
  if(D)return;
  VUES[vueActive][1]();rendreEntete();chargerImages($("#vue"));if(!garderPosition)scrollTo(0,0);
}
function aller(v){fermerSpectacle();if(v!=="parents")parentOuvert=false;vueActive=v;fermer();$("#nav").hidden=false;rendre()}

const ACTIONS={
  aller:b=>aller(b.dataset.v), fermer:()=>fermer(),
  preparer:b=>preparer(b.dataset.m), lancer:b=>lancer(b.dataset.m,b.dataset.t), rattrapage:()=>revoirErreurs(),
  repondre:b=>repondre(+b.dataset.i), continuer:()=>continuer(),
  ecouter:()=>{const q=D.qs[D.i],p=pecheur(q.theme.matiere);lire(q.q+". . "+D.choix.filter(c=>!D.retires.includes(c)).join(". . "),p.voix);},
  moitie:()=>{if(!D.jokers.moitie)return;D.jokers.moitie--;D.retires.push(hasard(D.choix.filter(c=>c!==D.qs[D.i].choix[0])));afficherQuestion()},
  astuce:()=>{if(!D.jokers.astuce)return;D.jokers.astuce--;D.astuce=true;afficherQuestion()},
  abandon:()=>modal(`<h2>Quitter le duel ?</h2><div class="pile"><button class="primaire" data-act="fermer">Je continue 💪</button><button data-act="quitter">Quitter</button></div>`,{fermable:false}),
  quitter:()=>{D=null;aller("accueil")},
  carte:b=>ficheCarte(b.dataset.id),
  apercu:b=>{const a=carteParId.get(b.dataset.id);modal(`<div class="grande">${htmlCarte(a,{action:""})}</div><p style="text-align:center">${esc(a.famille)}</p>`)},
  page:b=>{filtre.page+=+b.dataset.v;listeCartes();scrollTo(0,0)},
  fusionner:b=>fusionner(b.dataset.id),
  dedoublonner:()=>{const p=previsionFusion(Object.keys(S.cartes));modal(`<h2>Fusionner tous les doublons ?</h2><p>Tu gardes un exemplaire de chaque carte.</p><p><b>${p.effets}</b> effet(s) à débloquer${p.or?` et <b>${p.or}</b> ${ICONES.or}`:""}.</p><div class="pile"><button class="primaire" data-act="toutFusionner">Oui, fusionner</button><button data-act="fermer">Non</button></div>`)},
  toutFusionner:()=>{fusionnerTout();fermer();rendre(true)},
  avatarCarte:b=>{S.avatar=b.dataset.id;sauver();toast("Nouvel avatar ! ⭐")},
  lireWiki:()=>lire($("#texteWiki").textContent),
  bonus:b=>{if(!etatBonus().pret)return;const depart=centre(b);S.or+=CONFIG.bonus.montant;S.bonusDernier=Date.now();sauver();son("or");rendre(true);pluieDeGains({or:CONFIG.bonus.montant,depart})},
  acheter:b=>{const a=carteParId.get(b.dataset.id),p=CONFIG.raretes[a.rarete].prix;
    modal(`<div class="grande">${htmlCarte(a,{action:""})}</div><div class="pile"><button class="primaire" data-act="confirmerAchat" data-id="${esc(a.id)}">Acheter pour ${p} ${ICONES.or}</button><button data-act="fermer">Annuler</button></div>`)},
  confirmerAchat:b=>{const a=carteParId.get(b.dataset.id),p=CONFIG.raretes[a.rarete].prix;if(S.cartes[a.id]||S.or<p)return;S.or-=p;donnerCarte(a.id);S.vitrine.achats.push(a.id);sauver();son("carte");fermer();rendre(true);toast(a.nom+" rejoint ta collection !")},
  booster:b=>ouvrirBooster(b.dataset.k,!!b.dataset.offert),
  reclamer:b=>reclamer(b.dataset.p,+b.dataset.i),
  observer:b=>{const a=carteParId.get(b.dataset.id);if(a&&S.cartes[a.id])carteEnGrand(a,{parent:$("#modal")})},
  succes:()=>ecranSucces(), titre:b=>{S.succes.titre=b.dataset.id;sauver();ecranSucces()},
  ouvrirDefi:b=>{DEFIS.find(d=>d.id===b.dataset.d).ecran();scrollTo(0,0)},
  tourner:()=>tournerRoue(), repondreQuitte:b=>repondreQuitte(+b.dataset.i), doubler:()=>doubler(),
  encaisser:()=>finirQuitte(true), terminerQuitte:()=>finirQuitte(false), ecouterQuitte:()=>ecouterQuitte()
};
function demarrer(){
  charger();indexer(); decocherNouveautes();appliquerReglages();setTimeout(()=>{if(S.convertie){annoncer(`Ta poussière (${S.convertie}) a été convertie en or.`);delete S.convertie;sauver();rendreEntete()}verifierSucces()},800);
  document.addEventListener("keydown",e=>{const o=e.target.closest?.(".observable");if(o&&(e.key==="Enter"||e.key===" ")){e.preventDefault();o.click()}});
  document.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(b&&!b.disabled&&ACTIONS[b.dataset.act])ACTIONS[b.dataset.act](b)});
  document.addEventListener("change",e=>{const f=e.target.dataset.filtre;if(f){filtre[f]=e.target.value;filtre.page=0;listeCartes()}});
  majMissions();sauver();rendre();
  setInterval(()=>{if(vueActive==="boutique"&&!D&&$("#modal").hidden)rendre(true)},60000);
  if("serviceWorker" in navigator&&location.protocol.startsWith("http")&&!window.VERSION_UN_FICHIER)navigator.serviceWorker.register("sw.js").catch(()=>{});
}

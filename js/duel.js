/* Duels de quiz */
"use strict";
let D=null, duelsDAffilee=0;
const seuilDe = n=>Math.ceil(n*CONFIG.seuil);
function orPour(bonnes,n){const s=seuilDe(n);return bonnes<s?0:CONFIG.orBase+(bonnes-s)*CONFIG.orParBonneEnPlus+(bonnes===n?CONFIG.bonusSansFaute:0)}

/* Une question ne rapporte de l'or qu'une fois par semaine (remise à zéro le lundi).
   Elle n'est « encaissée » que lorsque l'or est réellement versé. */
function encaissees(){
  if(!S.gains||S.gains.semaine!==semaine())S.gains={semaine:semaine(),ids:[]};
  return new Set(S.gains.ids);
}
function aEncaisser(qs){const faites=encaissees();return qs.filter(q=>!faites.has(q.id))}
/* Or encore à gagner sur une liste de questions (au maximum, avec des duels sans faute) */
function orRestant(qs){
  const nb=Math.min(S.reglages.nbQ,qs.length);
  return nb?Math.round(aEncaisser(qs).length*orPour(nb,nb)/nb):0;
}
const orMatiere = m=>orRestant(themesDe(m).flatMap(t=>t.questions));
/* Garde l'ordre habituel, mais place en bas ce qui n'a plus rien à rapporter */
const epuisesEnBas = (liste,reste)=>liste.slice().sort((a,b)=>(reste(a)===0)-(reste(b)===0));
const texteRestant = or=>or?`Jusqu'à ${or} ${ICONES.or} à gagner`:"Tout est gagné cette semaine";

/* Un questionnaire (un thème, ou le duel surprise d'une matière) se repose après avoir été joué. */
const cleSurprise = m=>"s:"+m;
function resteBlocage(k){
  const max=CONFIG.pauseMin*60000;
  let r=(S.blocages[k]||0)-Date.now();
  if(r>max){S.blocages[k]=Date.now()+max;r=max} // horloge du téléphone reculée
  return Math.max(0,r);
}
function bloquer(k){
  if(!k)return;
  for(const x in S.blocages)if(S.blocages[x]<=Date.now())delete S.blocages[x];
  S.blocages[k]=Date.now()+CONFIG.pauseMin*60000;
}
const themesLibres = m=>themesDe(m).filter(t=>!resteBlocage(t.id));
const chrono = ms=>{const s=Math.ceil(ms/1000);return Math.floor(s/60)+" min "+String(s%60).padStart(2,"0")+" s"};
function boutonDuel(m,t,texte,classe){
  const k=t||cleSurprise(m), r=resteBlocage(k);
  return `<button class="${classe}" data-act="lancer" data-m="${m}"${t?` data-t="${t}"`:""} ${r?`disabled data-fin="${Date.now()+r}" data-libre="${esc(texte)}"`:""}>${r?`De retour dans <span>${chrono(r)}</span>`:texte}</button>`;
}
setInterval(()=>document.querySelectorAll("[data-fin]").forEach(b=>{
  const r=b.dataset.fin-Date.now();
  if(r>0)b.querySelector("span").textContent=chrono(r);
  else{b.disabled=false;b.innerHTML=b.dataset.libre;delete b.dataset.fin}
}),1000);

const portraitDe = p=>`<span class="portrait">${p.image?`<img src="${esc(p.image)}" alt="">`:p.dessin}</span>`;
const portraitJoueur = ()=>{const a=S.avatar&&carteParId.get(S.avatar);return `<span class="portrait" ${a?`data-wiki="${esc(a.wiki)}"`:""}>${ICONES.poisson}</span>`};
const jauge = (total,restant)=>`<div class="jauge" aria-hidden="true">${Array.from({length:total},(_,i)=>`<i class="${i<restant?"":"vide"}"></i>`).join("")}</div>`;
function ecranVersus(p){
  document.getElementById("versus")?.remove();
  if(S.reglages.calme||window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)return;
  const v=document.createElement("div");v.id="versus";v.style.setProperty("--c",p.couleur);
  v.innerHTML=`<div class="moitie haut">${portraitDe(p)}<span class="nom-titre">${esc(p.nom)}</span></div><div class="moitie bas"><span class="nom-titre">Toi</span>${portraitJoueur()}</div><span class="eclair">VS</span>`;
  v.onclick=()=>v.remove();document.body.appendChild(v);chargerImages(v);setTimeout(()=>v.remove(),1500);
}

const leSavaisTu = p=>p.savais?`<p class="bulle" style="--c:${p.couleur}"><span class="mini">Le savais-tu ?</span><br>${esc(hasard(p.savais))}</p>`:"";

function preparer(m){
  const p=pecheur(m), th=themesDe(m), n=S.reglages.nbQ, dispo=th.reduce((s,t)=>s+t.questions.length,0), nb=Math.min(n,dispo);
  const total=orMatiere(m), liste=epuisesEnBas(th,t=>orRestant(t.questions));
  modal(`<div class="affiche" style="--c:${p.couleur}">${portraitDe(p)}<div><h1>${esc(p.nom)}</h1><div><b>${esc(p.titre)}</b></div><div class="mini">${esc(p.matiere)}</div></div></div>
  ${leSavaisTu(p)}
  <div class="fiche">${nb} questions, sans chronomètre.<br>Il faut ${seuilDe(nb)} bonnes réponses pour gagner de l'or.<br><b>${texteRestant(total)}</b> dans cette matière.<br>Chaque question rapporte une seule fois par semaine. Tout se recharge lundi.</div>
  ${themesLibres(m).length?boutonDuel(m,null,"Duel surprise","primaire large"):'<div class="fiche">Tous les questionnaires de cette matière se reposent. Défie un autre rival en attendant.</div>'}
  <p class="mini">Après une partie, le questionnaire se repose ${CONFIG.pauseMin} minutes.</p>
  <h2>Ou choisis un thème</h2>${liste.map(t=>{const or=orRestant(t.questions),k=aEncaisser(t.questions).length;return `<div class="panel theme ${or?"":"epuise"}" data-theme-duel="${t.id}"><b>${esc(sansPicto(t.titre))}</b>${t.id.startsWith("c-")?' <span class="mini">(ton cours)</span>':""}<div class="restant">${texteRestant(or)}${or?` <span class="mini">(${k} question${k>1?"s":""} sur ${t.questions.length})</span>`:""}</div><details><summary>Fiche mémo</summary><div class="fiche">${t.fiche.map(esc).join("<br>")}</div></details>${boutonDuel(m,t.id,or?"Duel sur ce thème":"M'entraîner (sans or)","large")}</div>`}).join("")}`);
}
function choisirQuestions(liste,n){
  // priorité aux questions qui rapportent encore de l'or, puis aux ratées, puis aux moins vues
  const faites=encaissees();
  return melange(liste).map(q=>({q,score:(faites.has(q.id)?100000:0)+(estDue(q.id)?-1.5:0)+(S.vues[q.id]||0)+Math.random()}))
    .sort((a,b)=>a.score-b.score).slice(0,n).map(x=>x.q);
}
const avecTheme = ths=>ths.flatMap(t=>t.questions.map(q=>Object.assign({},q,{theme:t})));
function lancer(m,tid){
  const cle=tid||cleSurprise(m);
  // le duel surprise ne pioche pas dans les thèmes au repos
  const th=tid?themesDe(m).filter(t=>t.id===tid):themesLibres(m);
  if(resteBlocage(cle)||!th.length){toast("Ce questionnaire se repose encore un peu.");return}
  demarrerDuel(m,melange(choisirQuestions(avecTheme(th),S.reglages.nbQ)),false);
  if(D)D.cle=cle;
}
function questionsARevoir(){return avecTheme(THEMES.filter(t=>!S.themesOff.includes(t.id))).filter(q=>estDue(q.id))}
function revoirErreurs(){const l=questionsARevoir();if(l.length)demarrerDuel(null,melange(l).slice(0,5),true)}
function demarrerDuel(m,qs,revision){
  if(!qs.length)return;
  fermer();D={m,qs,revision,i:0,res:[],jokers:{moitie:1,astuce:1}};preparerQuestion();$("#nav").hidden=true;afficherQuestion();scrollTo(0,0);if(!revision)ecranVersus(pecheur(m));
}
function preparerQuestion(){const q=D.qs[D.i];D.choix=melange(q.choix);D.retires=[];D.rep=null;D.astuce=false}
function afficherQuestion(){
  const q=D.qs[D.i], p=pecheur(D.m||q.theme.matiere), n=D.qs.length, fini=D.rep!==null, juste=D.rep===q.choix[0];
  const bonnes=D.res.filter(Boolean).length, erreurs=D.res.length-bonnes, seuil=seuilDe(n), permises=n-seuil;
  const objectif=D.revision?"Répare tes anciennes erreurs":bonnes>=seuil?"Victoire assurée, vise le sans-faute":erreurs>permises?"Termine pour apprendre les réponses":`Encore ${seuil-bonnes} bonne(s) réponse(s) pour gagner`;
  $("#vue").innerHTML=`<div class="arene">
    <div class="combattant">${portraitJoueur()}<b>Toi</b>${D.revision?"":jauge(permises,Math.max(0,permises-erreurs))+"<small>erreurs permises</small>"}</div>
    <span class="vs">VS</span>
    <div class="combattant ${fini?(juste?"secoue":"saute"):""}" style="--c:${p.couleur}">${portraitDe(p)}<b>${esc(p.nom)}</b>${D.revision?"":jauge(seuil,Math.max(0,seuil-bonnes))+"<small>sa résistance</small>"}</div></div>
  <div class="prises">${D.qs.map((_,i)=>`<i class="${i<D.res.length?(D.res[i]?"ok":"non"):i===D.i?"ici":""}">${i<D.res.length?(D.res[i]?"✓":"✕"):i+1}</i>`).join("")}</div>
  <p class="clair" style="text-align:center">${objectif}</p>
  <div class="carte-question" style="--c:${p.couleur}"><div class="mini">${esc(p.matiere)}, ${esc(sansPicto(q.theme.titre))}</div>${!fini&&encaissees().has(q.id)?'<div class="deja">Or déjà gagné cette semaine sur cette question</div>':""}<p class="question">${esc(q.q)}</p><button data-act="ecouter">${ICONES.son} Écouter</button></div>
  ${D.astuce?`<div class="fiche">${q.theme.fiche.map(esc).join("<br>")}</div>`:""}
  <div class="choix">${D.choix.map((c,i)=>D.retires.includes(c)?"":`<button data-act="repondre" data-i="${i}" ${fini?"disabled":""} class="${fini&&c===q.choix[0]?"bon":fini&&c===D.rep?"faux":""}">${fini&&c===q.choix[0]?"✓ ":fini&&c===D.rep?"✕ ":""}${esc(c)}</button>`).join("")}</div>
  ${fini?`<div class="panel" aria-live="polite"><b>${juste?hasard(["Bien joué.","Exact.","Coup réussi."]):"Pas cette fois. Voici le pourquoi."}</b><p>${esc(q.expl)}</p></div>
    <button class="primaire large" data-act="continuer">${D.i<n-1?"Question suivante":"Voir le résultat"}</button>`
  :`<div class="jokers"><button data-act="moitie" ${D.jokers.moitie&&D.choix.length>2?"":"disabled"}>Retirer une erreur (${D.jokers.moitie})</button><button data-act="astuce" ${D.jokers.astuce&&!D.revision?"":"disabled"}>Voir la fiche (${D.jokers.astuce})</button></div>`}
  <button class="quitter" data-act="abandon">Quitter le duel</button>`;
  chargerImages($("#vue"));
}
/* Suivi d'une réponse (duels et défis) : questions à revoir, réussite, activité du jour.
   Une question ratée puis réussie sort de la liste à revoir. */
function noterReponse(q,ok){
  S.vues[q.id]=(S.vues[q.id]||0)+1;
  planifier(q.id,ok);
  const m=q.theme.matiere, st=S.stats[m]=S.stats[m]||{duels:0,ok:0,total:0,dernier:0};
  st.total++;if(ok)st.ok++;
  const t=S.themeStats[q.theme.id]=S.themeStats[q.theme.id]||{ok:0,total:0};t.total++;if(ok){t.ok++;mission("bonnes",1)}
  S.jours[jour()]=S.jours[jour()]||{q:0,ok:0,duels:0};S.jours[jour()].q++;if(ok)S.jours[jour()].ok++;
  bilanReponse(q,ok);
}
function repondre(i){
  if(D.rep!==null)return;
  const q=D.qs[D.i];D.rep=D.choix[i];const ok=D.rep===q.choix[0];D.res.push(ok);
  bloquer(D.cle);
  if(ok&&D.revision)mission("revision",1);
  noterReponse(q,ok);
  sauver();verifierSucces();son(ok?"bon":"faux");afficherQuestion();
}
function continuer(){
  window.speechSynthesis&&speechSynthesis.cancel();
  if(D.i<D.qs.length-1){D.i++;preparerQuestion();afficherQuestion();scrollTo(0,0)}else terminer();
}
function terminer(){
  const n=D.qs.length, b=D.res.filter(Boolean).length, gagne=b>=seuilDe(n);
  // Seules les bonnes réponses pas encore payées cette semaine rapportent
  const justes=D.qs.filter((q,i)=>D.res[i]), nouvelles=aEncaisser(justes);
  // La révision rapporte peu : 3 🪙 par question réparée. En duel, part de l'or correspondant aux nouvelles réponses.
  const or=D.revision?nouvelles.length*3:(gagne&&b?Math.round(orPour(b,n)*nouvelles.length/b):0);
  if(or)S.gains.ids.push(...nouvelles.map(q=>q.id));
  const deja=b-nouvelles.length;
  const detail=(D.revision||gagne)&&deja?(or?`${nouvelles.length} bonne(s) réponse(s) payée(s). ${deja} avai(en)t déjà rapporté cette semaine.`:"Pas d'or : ces réponses avaient déjà rapporté cette semaine. Ça revient lundi."):"";
  const niv=gagnerXP(b*5+(D.revision?0:5));
  S.or+=or;
  const jr=S.jours[jour()]=S.jours[jour()]||{q:0,ok:0,duels:0};
  if(!D.revision){
    const st=S.stats[D.m];st.duels++;st.dernier=Date.now();jr.duels++;
    S.historique.unshift({d:Date.now(),m:D.m,b,n,or});S.historique=S.historique.slice(0,60);
    // Les missions ne comptent qu'un duel terminé
    mission("duel",1,D.m);if(gagne)mission("victoire",1,D.m);if(b===n){mission("parfait",1,D.m);compte("sf")}
  }
  bloquer(D.cle);duelsDAffilee++;sauver();verifierSucces();if(or)son("or");
  const titre=D.revision?"Rattrapage terminé":b===n?"Sans faute":gagne?"Victoire":"Pas encore";
  const ratees=D.qs.filter((q,i)=>!D.res[i]), m=D.m, joue=D.cle;
  D=null;$("#nav").hidden=false;rendreEntete();
  const r=m&&pecheur(m);
  $("#vue").innerHTML=`<div class="panel resultat ${gagne?"gagne":"perdu"}">${r?portraitDe(r):""}<h1>${titre}</h1><p class="chiffre">${b} / ${n}</p>
   ${r?leSavaisTu(r):""}
   <p><b>${or?`+${or} ${ICONES.or}`:!gagne&&!m?"":!gagne?`Pas d'or cette fois : il fallait ${seuilDe(n)} bonnes réponses. Tu as quand même gagné de l'expérience.`:""}</b></p>
   ${detail?`<p class="mini">${detail}</p>`:""}
   ${m?`<p class="mini">${texteRestant(orMatiere(m))} en ${esc(r.matiere)}.</p>`:""}
   ${joue?`<p class="mini">Ce questionnaire se repose ${CONFIG.pauseMin} minutes.</p>`:""}
   ${niv?`<p>Niveau ${niveau()} atteint : un booster t'attend dans la boutique.</p>`:""}</div>
   ${ratees.length?`<div class="panel"><h2>À retenir</h2>${ratees.map(q=>`<p style="margin-bottom:10px"><b>${esc(q.q)}</b><br>✓ ${esc(q.choix[0])}<br><span class="mini">${esc(q.expl)}</span></p>`).join("")}</div>`:""}
   ${S.reglages.pause&&duelsDAffilee%3===0?`<div class="fiche">${duelsDAffilee} parties à la suite, bravo ! C'est le bon moment pour une pause : bouge, bois un verre d'eau et reviens plus tard.</div>`:""}
   <div class="pile">${m?`<button class="primaire" data-act="preparer" data-m="${m}">Choisir un autre duel dans cette matière</button>`:""}<button data-act="aller" data-v="accueil">Retour à l'accueil</button></div>`;
  scrollTo(0,0);if(or)pluieDeGains({or,depart:centre($(".resultat .chiffre"))});
}

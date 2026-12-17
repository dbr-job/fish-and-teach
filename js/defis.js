/* Menu Défis. Pour ajouter un défi : un objet de plus dans la liste DEFIS. */
"use strict";
const DEFIS=[
  {id:"quitte", nom:"Quitte ou double", resume:"La roue choisit la matière. Réponds juste, puis décide : tu prends ton or, ou tu le remets en jeu ?", ecran:()=>ecranQuitte(), etat:()=>{const q=etatQuitte(), r=essaisRestants();return {texte:q.partie?"Une partie t'attend":r?`${r} partie(s) restante(s) aujourd'hui`:"Reviens demain",bouton:q.partie?"Reprendre ma partie":r?"Jouer":"Voir le défi"}}},
  {id:"peche", nom:"Pêche au gros", resume:"Un mini-jeu récompense : lance ta ligne, ferre, puis mouline sans casser le fil. Chaque partie coûte un ticket, gagné avec tes missions du jour.", ecran:()=>ecranPeche(), etat:()=>etatCartePeche()}
];
function ecranDefis(){
  $("#vue").innerHTML=`<h1>Défis</h1>${DEFIS.map(d=>{const e=d.etat();
    return `<div class="panel defi-carte" data-defi="${d.id}"><h2>${d.nom}</h2><p>${d.resume}</p>
    <p class="restant">${e.texte}</p>
    <button class="primaire large" data-act="ouvrirDefi" data-d="${d.id}">${e.bouton}</button></div>`}).join("")}`;
}

/* ---------- Quitte ou double ----------
   La partie en cours est sauvegardée : fermer le jeu ne permet ni de relancer la roue ni de changer de question. */
let rouleEnCours=false;
function etatQuitte(){
  const q=S.quitte=S.quitte||{jour:"",joues:0,partie:null};
  // « > » et non « différent » : reculer la date du téléphone ne redonne pas de parties
  if(jour()>q.jour){q.jour=jour();q.joues=0}
  return q;
}
const essaisRestants = ()=>Math.max(0,CONFIG.quitte.essais-etatQuitte().joues);
const gainApres = bonnes=>CONFIG.quitte.mise*Math.pow(2,bonnes);
function questionQuitte(p){
  for(const t of THEMES){const q=t.questions.find(x=>x.id===p.ids[p.i]);if(q)return Object.assign({},q,{theme:t})}
  return null;
}
function ecranQuitte(){
  const q=etatQuitte();
  if(q.partie){
    if(questionQuitte(q.partie)){afficherQuitte();return}
    q.partie=null;q.joues=Math.max(0,q.joues-1);sauver(); // question disparue : la partie est rendue
  }
  const r=essaisRestants(), M=matieresActives(), n=CONFIG.quitte.maxQuestions;
  $("#nav").hidden=false;
  $("#vue").innerHTML=`<h1>Quitte ou double</h1>
  ${htmlRoue(M)}
  <p class="clair" id="annonce" aria-live="polite" style="text-align:center">${r?`${r} partie(s) restante(s) aujourd'hui`:"Tu as joué tes "+CONFIG.quitte.essais+" parties. Reviens demain !"}</p>
  <button class="primaire large" data-act="tourner" ${r&&M.length?"":"disabled"}>Tourner la roue</button>
  <div class="fiche">Tu démarres avec ${CONFIG.quitte.mise} ${ICONES.or}.<br>Bonne réponse : ton or double.<br>Ensuite, tu quittes avec ton gain ou tu doubles.<br><b>Une erreur : 0.</b> L'or de ta bourse ne risque rien.<br>${n} questions au maximum (${gainApres(n)} ${ICONES.or}).</div>
  <button class="quitter" data-act="aller" data-v="defis">Retour aux défis</button>`;
}
function htmlRoue(M){
  const n=M.length||1, a=360/n, xy=(deg,r)=>{const t=(deg-90)*Math.PI/180;return (100+r*Math.cos(t)).toFixed(2)+" "+(100+r*Math.sin(t)).toFixed(2)};
  const court={maths:"Maths",geo:"Géo",physique:"Phys-Chimie",techno:"Techno",anglais:"Anglais",espagnol:"Espagnol",orthographe:"Orthographe"};
  const parts=M.map((p,i)=>`${n>1?`<path d="M100 100L${xy(i*a,96)}A96 96 0 ${a>180?1:0} 1 ${xy((i+1)*a,96)}Z"`:'<circle cx="100" cy="100" r="96"'} fill="${p.couleur}" stroke="#060b18" stroke-width="1.5"${n>1?"/>":"/>"}
    <text transform="rotate(${(i+.5)*a-90} 100 100)" x="190" y="103.500" text-anchor="end">${esc(court[p.id]||p.matiere)}</text>`).join("");
  return `<div class="roue-cadre"><span class="fleche" aria-hidden="true"></span><svg id="roue" viewBox="0 0 200 200" role="img" aria-label="Roue des matières">${parts}<circle cx="100" cy="100" r="15" fill="#060b18" stroke="#ffc247" stroke-width="3"/></svg></div>`;
}
function tournerRoue(){
  const q=etatQuitte(), M=matieresActives();
  if(rouleEnCours||q.partie||!essaisRestants()||!M.length)return;
  const k=Math.floor(Math.random()*M.length), m=M[k];
  const qs=choisirQuestions(avecTheme(themesDe(m.id)),CONFIG.quitte.maxQuestions);
  // La partie est décomptée et enregistrée avant l'animation
  q.joues++;q.partie={m:m.id,ids:melange(qs).map(x=>x.id),i:0,choix:null,rep:null,fini:false,gain:0};sauver();
  const partie=q.partie, calme=S.reglages.calme||window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const roue=$("#roue"), a=360/M.length;
  rouleEnCours=true;$('[data-act="tourner"]').disabled=true;$("#vue .quitter").hidden=true;$("#nav").hidden=true;
  roue.style.transition=calme?"none":"transform 3.6s cubic-bezier(.15,.75,.15,1)";
  roue.style.transform=`rotate(${(calme?0:360*5)+360-(k+.5)*a+(Math.random()-.5)*a*.6}deg)`;
  setTimeout(()=>{
    $("#annonce").innerHTML=`<span class="tirage" style="--c:${m.couleur}">${esc(m.matiere)}</span>`;son("carte");
    setTimeout(()=>{rouleEnCours=false;if(vueActive==="defis"&&etatQuitte().partie===partie){afficherQuitte();scrollTo(0,0)}},1300);
  },calme?100:3700);
}
function afficherQuitte(){
  const P=etatQuitte().partie, q=questionQuitte(P), p=pecheur(P.m), n=P.ids.length, repondu=P.rep!==null, juste=P.rep===q.choix[0];
  if(!P.choix){P.choix=melange(q.choix);sauver()}
  const enJeu=gainApres(P.i), bonnes=P.i+(juste?1:0), dernier=P.i>=n-1;
  $("#nav").hidden=true;
  const echelle=`<ol class="echelle" aria-label="Gains">${P.ids.map((_,i)=>`<li class="${i<bonnes?"ok":i===P.i?(repondu?"non":"ici"):""}">${gainApres(i+1)}</li>`).join("")}</ol>`;
  const suite=!repondu?"":!juste?`<button class="primaire large" data-act="terminerQuitte">Terminer</button>`
    :dernier?`<button class="primaire large" data-act="encaisser">Sommet atteint : prendre ${gainApres(bonnes)} ${ICONES.or}</button>`
    :`<h2 class="dilemme">Quitte ou double ?</h2><div class="pile"><button class="primaire" data-act="encaisser">Je quitte avec ${gainApres(bonnes)} ${ICONES.or}</button>
      <button data-act="doubler">Je double : ${gainApres(bonnes+1)} ${ICONES.or} ou rien</button></div>`;
  $("#vue").innerHTML=`<h1>Quitte ou double</h1>${echelle}
  <p class="clair" style="text-align:center">${!repondu?`Réponds juste pour atteindre ${gainApres(P.i+1)} ${ICONES.or}. Une erreur : 0.`:juste?`Tu tiens ${gainApres(bonnes)} ${ICONES.or}.`:`Perdu : les ${enJeu} ${ICONES.or} en jeu s'envolent.`}</p>
  <div class="carte-question" style="--c:${p.couleur}"><div class="mini">${esc(p.matiere)}, ${esc(sansPicto(q.theme.titre))}</div><p class="question">${esc(q.q)}</p><button data-act="ecouterQuitte">${ICONES.son} Écouter</button></div>
  <div class="choix">${P.choix.map((c,i)=>`<button data-act="repondreQuitte" data-i="${i}" ${repondu?"disabled":""} class="${repondu&&c===q.choix[0]?"bon":repondu&&c===P.rep?"faux":""}">${repondu&&c===q.choix[0]?"✓ ":repondu&&c===P.rep?"✕ ":""}${esc(c)}</button>`).join("")}</div>
  ${repondu?`<div class="panel" aria-live="polite"><b>${juste?"Bonne réponse.":"Voici le pourquoi."}</b><p>${esc(q.expl)}</p></div>`:""}${suite}
  ${repondu?"":'<button class="quitter" data-act="aller" data-v="defis">Mettre en pause</button>'}`;
}
function repondreQuitte(i){
  const P=etatQuitte().partie;if(!P||P.rep!==null)return;
  const q=questionQuitte(P);P.rep=P.choix[i];const ok=P.rep===q.choix[0];
  noterReponse(q,ok);sauver();son(ok?"bon":"faux");afficherQuitte();
  const s=$(".dilemme")||$('[data-act="terminerQuitte"]');s?.scrollIntoView({block:"nearest"});
}
function doubler(){
  const P=etatQuitte().partie;if(!P||P.rep===null||P.i>=P.ids.length-1||P.rep!==questionQuitte(P).choix[0])return;
  P.i++;P.rep=null;P.choix=null;sauver();afficherQuitte();scrollTo(0,0);
}
/* Fin de partie : le gain n'est versé que si la dernière réponse est juste */
function finirQuitte(encaisse){
  const Q=etatQuitte(), P=Q.partie;if(!P||P.rep===null)return;
  const q=questionQuitte(P), juste=P.rep===q.choix[0];if(encaisse!==juste)return;
  const gain=juste?gainApres(P.i+1):0, p=pecheur(P.m), r=essaisRestants();
  S.or+=gain;Q.partie=null;duelsDAffilee++;if(juste&&P.i>=P.ids.length-1)compte("sommet");
  S.historique.unshift({d:Date.now(),m:P.m,b:P.i+(juste?1:0),n:P.i+1,or:gain,mode:"quitte"});S.historique=S.historique.slice(0,60);
  const niv=gagnerXP((P.i+(juste?1:0))*5);sauver();verifierSucces();if(gain)son("or");rendreEntete();$("#nav").hidden=false;
  $("#vue").innerHTML=`<div class="panel resultat ${gain?"gagne":"perdu"}"><h1>${gain?"Gain empoché":"Tout perdu"}</h1><p class="chiffre">${gain} ${ICONES.or}</p>
  <p class="mini">${esc(p.matiere)}. ${r?`${r} partie(s) restante(s) aujourd'hui.`:"C'était ta dernière partie du jour."}</p>
  ${niv?`<p>Niveau ${niveau()} atteint : un booster t'attend dans la boutique.</p>`:""}</div>
  ${S.reglages.pause&&duelsDAffilee%3===0?`<div class="fiche">${duelsDAffilee} parties à la suite, bravo ! C'est le bon moment pour une pause : bouge, bois un verre d'eau et reviens plus tard.</div>`:""}
  <div class="pile">${r?`<button class="primaire" data-act="ouvrirDefi" data-d="quitte">Rejouer</button>`:""}<button data-act="aller" data-v="defis">Retour aux défis</button></div>`;
  scrollTo(0,0);if(gain)pluieDeGains({or:gain,depart:centre($(".resultat .chiffre"))});
}
function ecouterQuitte(){
  const P=etatQuitte().partie, q=questionQuitte(P);lire(q.q+". . "+P.choix.join(". . "),pecheur(P.m).voix);
}

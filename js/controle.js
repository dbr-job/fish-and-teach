/* Mode contrôle : questionnaires importés (générés par IA) dans l'espace parent.
   L'or récompense les PROGRÈS d'un essai à l'autre, pas la répétition. */
"use strict";
const CTL={
  parBonne:2,        // 1er essai : or par bonne réponse
  parPoint:3,        // essais suivants : or par point gagné au-dessus du meilleur score
  prime80:10,        // une seule fois : première fois à 80 % ou plus
  primeParfait:20,   // une seule fois : première fois à 100 %
  maxQuestions:60
};
const FORMAT_CTL="fish-and-teach-controle";

function matiereCtl(v){
  const s=String(v||"").trim().toLowerCase();
  const p=PECHEURS.find(p=>p.id===s||p.matiere.toLowerCase()===s||p.matiere.toLowerCase().startsWith(s)&&s.length>=4);
  return p?p.matiere:null;
}
/* Vérifie un contrôle ; renvoie {ok, erreurs[], controle} */
function validerControle(o,n){
  const e=[], pre=n?`Contrôle ${n} : `:"";
  if(!o||typeof o!=="object")return {erreurs:[pre+"ce n'est pas un objet JSON."]};
  const titre=String(o.titre||"").trim(); if(!titre)e.push(pre+"« titre » manquant.");
  const matiere=matiereCtl(o.matiere); if(!matiere)e.push(pre+`« matiere » inconnue (${esc(String(o.matiere||"vide"))}). Valeurs : ${PECHEURS.map(p=>p.matiere).join(", ")}.`);
  if(!Array.isArray(o.questions)||!o.questions.length)e.push(pre+"« questions » doit être une liste non vide.");
  else if(o.questions.length>CTL.maxQuestions)e.push(pre+`${o.questions.length} questions : maximum ${CTL.maxQuestions}.`);
  const qs=[];
  (Array.isArray(o.questions)?o.questions:[]).forEach((q,i)=>{
    const t=`${pre}question ${i+1} : `;
    if(!q||typeof q.q!=="string"||!q.q.trim())return e.push(t+"« q » manquant.");
    if(!Array.isArray(q.choix)||q.choix.length<2||q.choix.length>6)return e.push(t+"« choix » doit contenir de 2 à 6 réponses.");
    const ch=q.choix.map(c=>String(c).trim());
    if(ch.some(c=>!c))return e.push(t+"un choix est vide.");
    if(new Set(ch.map(c=>c.toLowerCase())).size!==ch.length)return e.push(t+"deux choix identiques.");
    qs.push({q:q.q.trim(),choix:ch,explication:String(q.explication||"").trim()});
  });
  if(e.length)return {erreurs:e};
  return {erreurs:[],controle:{titre,matiere,niveau:String(o.niveau||"").trim(),questions:qs}};
}
/* Accepte un contrôle seul, ou {controles:[…]}, ou une liste. */
function importerControles(texte){
  let j;
  try{j=JSON.parse(String(texte).trim().replace(/^```(?:json)?\s*/i,"").replace(/```\s*$/,""))}
  catch(err){return {erreurs:["Le texte n'est pas du JSON valide ("+err.message+"). Demande à l'IA de ne renvoyer que le JSON."],ajoutes:0}}
  const liste=Array.isArray(j)?j:Array.isArray(j&&j.controles)?j.controles:[j];
  const erreurs=[], bons=[];
  liste.forEach((o,i)=>{const r=validerControle(o,liste.length>1?i+1:0);erreurs.push(...r.erreurs);if(r.controle)bons.push(r.controle)});
  if(erreurs.length)return {erreurs,ajoutes:0};
  S.controles=S.controles||[];
  bons.forEach(c=>S.controles.push({id:"c"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),date:jour(),essais:[],meilleur:0,primes:{80:0,100:0},...c}));
  sauver();
  return {erreurs:[],ajoutes:bons.length};
}

/* ---------- Or : seulement pour les progrès ---------- */
function gainControle(c,pts){
  const total=c.questions.length, best=c.meilleur||0, premier=!c.essais.length;
  const lignes=[]; let or=0;
  if(premier){or+=pts*CTL.parBonne;if(pts)lignes.push(`${pts} bonne(s) réponse(s) × ${CTL.parBonne}`)}
  else if(pts>best){const g=(pts-best)*CTL.parPoint;or+=g;lignes.push(`+${pts-best} point(s) de progrès × ${CTL.parPoint}`)}
  const pc=total?pts/total:0;
  if(pc>=0.8&&!c.primes[80]){or+=CTL.prime80;lignes.push(`première fois à 80 % : +${CTL.prime80}`)}
  if(pts===total&&!c.primes[100]){or+=CTL.primeParfait;lignes.push(`première note parfaite : +${CTL.primeParfait}`)}
  return {or,lignes,premier,record:!premier&&pts>best};
}

/* ---------- Passage ---------- */
let CT=null;
const ctl=id=>(S.controles||[]).find(c=>c.id===id);
function lancerControle(id){
  const c=ctl(id); if(!c)return;
  CT={id,i:0,rep:[],ordres:c.questions.map(q=>melange(q.choix.map((t,k)=>k)))};
  afficherQuestionCtl();
}
function afficherQuestionCtl(){
  const c=ctl(CT.id), q=c.questions[CT.i], ordre=CT.ordres[CT.i], n=c.questions.length;
  $("#nav").hidden=true;
  $("#vue").innerHTML=`<div class="ctl-tete"><span>${esc(c.titre)}</span><span>${CT.i+1} / ${n}</span></div>
  <div class="ctl-barre"><i style="width:${CT.i/n*100}%"></i></div>
  <div class="panel"><h2 style="margin:0">${esc(q.q)}</h2></div>
  <div class="choix">${ordre.map(k=>`<button data-act="repCtl" data-k="${k}">${esc(q.choix[k])}</button>`).join("")}</div>
  <p class="mini" style="text-align:center">Mode contrôle : pas de correction avant la fin.</p>
  <button class="quitter" data-act="abandonCtl">Abandonner</button>`;
}
function repondreCtl(k){
  if(!CT)return;
  CT.rep.push(k);
  if(CT.i+1<ctl(CT.id).questions.length){CT.i++;afficherQuestionCtl()}else finirControle();
}
function finirControle(){
  const c=ctl(CT.id), rep=CT.rep, ok=c.questions.map((q,i)=>rep[i]===0), pts=ok.filter(Boolean).length, total=c.questions.length;
  const g=gainControle(c,pts);
  // suivi : stats de matière, jour, bilan hebdomadaire
  const mid=(PECHEURS.find(p=>p.matiere===c.matiere)||{}).id, st=S.stats[mid]=S.stats[mid]||{duels:0,ok:0,total:0,dernier:0};
  st.total+=total;st.ok+=pts;
  const J=S.jours[jour()]=S.jours[jour()]||{q:0,ok:0,duels:0};J.q+=total;J.ok+=pts;
  c.questions.forEach((q,i)=>bilanReponse({id:"ctl-"+c.id+"-"+i,theme:{id:"ctl-"+c.id,matiere:mid}},ok[i]));
  c.essais.push({d:jour(),pts,total});
  const avant=c.meilleur||0; c.meilleur=Math.max(avant,pts);
  if(pts/total>=0.8)c.primes[80]=1; if(pts===total)c.primes[100]=1;
  if(g.or){S.or+=g.or;gagnerXP(Math.round(g.or/2))}
  sauver();rendreEntete();
  if(g.or)son("or");else son(pts===total?"bon":"carte");
  const note=Math.round(pts/total*20*10)/10;
  const rapport=g.or
    ?`<div class="panel ctl-gain"><b>+${g.or} ${ICONES.or}</b><div class="mini">${g.lignes.map(esc).join("<br>")}</div></div>`
    :`<div class="panel ctl-gain"><b>0 ${ICONES.or}</b><div class="mini">Pas de progrès cette fois (record : ${c.meilleur}/${total}). L'or récompense le moment où tu fais mieux que ton meilleur score.</div></div>`;
  $("#nav").hidden=false;
  $("#vue").innerHTML=`<h1>${esc(c.titre)}</h1>
  <div class="panel ctl-note"><div class="ctl-score">${pts}<small>/${total}</small></div><div>${note} / 20${g.record?" · 🏆 nouveau record":""}${g.premier?"":` · précédent record ${avant}/${total}`}</div></div>
  ${rapport}
  <h2>Correction</h2>
  ${c.questions.map((q,i)=>`<div class="panel ctl-corr ${ok[i]?"ok":"ko"}"><b>${i+1}. ${esc(q.q)}</b>
    <div>${ok[i]?"✅":"❌"} Ta réponse : ${esc(q.choix[rep[i]])}</div>
    ${ok[i]?"":`<div>Bonne réponse : <b>${esc(q.choix[0])}</b></div>`}
    ${q.explication?`<div class="mini">${esc(q.explication)}</div>`:""}</div>`).join("")}
  <div class="pile"><button class="primaire" data-act="lancerCtl" data-id="${c.id}">Réessayer pour battre mon record</button><button data-act="aller" data-v="defis">Retour aux défis</button></div>`;
  CT=null;scrollTo(0,0);
}

/* ---------- Écran enfant ---------- */
function ecranControles(){
  const L=S.controles||[];
  $("#nav").hidden=false;
  $("#vue").innerHTML=`<h1>Mode contrôle</h1>
  <p class="clair">Des contrôles préparés par tes parents. L'or ne tombe que quand tu fais <b>mieux qu'avant</b> : refaire le même score ne rapporte rien.</p>
  ${L.length?L.map(c=>{const b=c.meilleur||0,n=c.questions.length;
    return `<div class="panel"><h2>${esc(c.titre)}</h2><p class="mini">${esc(c.matiere)} · ${n} questions${c.essais.length?` · record ${b}/${n} · ${c.essais.length} essai(s)`:" · jamais tenté"}</p>
    <button class="primaire large" data-act="lancerCtl" data-id="${c.id}">${c.essais.length?"Retenter":"Commencer"}</button></div>`}).join("")
  :`<div class="panel">Aucun contrôle pour l'instant. Tes parents peuvent en importer dans l'espace parent, onglet Contrôles.</div>`}
  <button class="quitter" data-act="aller" data-v="defis">Retour aux défis</button>`;
}
DEFIS.push({id:"controle",nom:"Mode contrôle",resume:"Un vrai contrôle sans correction avant la fin. Tu gagnes de l'or en progressant d'un essai à l'autre.",
  ecran:()=>ecranControles(),
  etat:()=>{const L=S.controles||[];return {texte:L.length?`${L.length} contrôle(s) disponible(s)`:"Aucun contrôle importé",bouton:"Ouvrir"}}});

/* ---------- Espace parent ---------- */
function promptControle(){
  return `Tu es professeur en collège (France, classe de 4ème). Crée un contrôle de révision sous forme de QCM sur le sujet : [SUJET OU LEÇON, par exemple « La Révolution française »].
Matière : [une valeur parmi : ${PECHEURS.map(p=>p.matiere).join(", ")}]
Nombre de questions : [15]

Réponds UNIQUEMENT avec un bloc JSON valide, sans texte avant ni après, exactement dans ce format :
{
  "format": "${FORMAT_CTL}",
  "titre": "Titre court du contrôle",
  "matiere": "Histoire",
  "niveau": "4ème",
  "questions": [
    {
      "q": "Texte de la question ?",
      "choix": ["BONNE réponse", "Mauvaise réponse 1", "Mauvaise réponse 2", "Mauvaise réponse 3"],
      "explication": "Une phrase qui explique la bonne réponse."
    }
  ]
}

Règles :
- Dans "choix", la BONNE réponse est TOUJOURS la première (l'application mélange l'ordre à l'affichage).
- 3 ou 4 choix par question, plausibles, de longueur comparable, sans doublon.
- Questions courtes et claires, une seule bonne réponse possible.
- Difficulté progressive : commence facile, termine plus difficile.
- Phrases simples (l'élève est dysorthographique) ; pas de piège de formulation.
- Pas de retour à la ligne dans les textes, guillemets doubles échappés (\\").
- Appuie-toi sur le texte de cours suivant si je l'ai collé ci-dessous.

[COLLER ICI LE COURS, OPTIONNEL]`;
}
function pControles(){
  const L=S.controles||[];
  $("#contenu").innerHTML=`<div class="panel"><h2>Importer un contrôle</h2>
  <p class="mini">Demande à une IA de générer le contrôle avec le modèle ci-dessous, puis colle le résultat (ou choisis le fichier .json).</p>
  <textarea id="ctlPrompt" readonly rows="8" style="width:100%;font-size:.8rem">${esc(promptControle())}</textarea>
  <div class="pile"><button data-act="copierPromptCtl">Copier le modèle de demande</button></div>
  <textarea id="ctlJson" rows="6" style="width:100%;margin-top:8px" placeholder="Colle ici le JSON renvoyé par l'IA"></textarea>
  <input type="file" id="ctlFichier" accept=".json,application/json,text/plain">
  <div class="pile"><button class="primaire" data-act="importerCtl">Importer</button></div>
  <div id="ctlMsg" aria-live="polite"></div></div>
  <div class="panel"><h2>Contrôles importés (${L.length})</h2>
  ${L.length?L.map(c=>`<div class="ctl-ligne"><div><b>${esc(c.titre)}</b><div class="mini">${esc(c.matiere)} · ${c.questions.length} questions · ${c.essais.length} essai(s)${c.essais.length?" · record "+c.meilleur+"/"+c.questions.length:""}</div>
    ${c.essais.length?`<div class="mini">Essais : ${c.essais.map(e=>e.pts+"/"+e.total).join(" → ")}</div>`:""}</div>
    <div class="pile"><button data-act="razCtl" data-id="${c.id}">Remettre à zéro</button><button data-act="supprCtl" data-id="${c.id}">Supprimer</button></div></div>`).join(""):`<p class="mini">Aucun contrôle.</p>`}</div>
  <div class="panel"><h2>Or gagné</h2><p class="mini">1er essai : ${CTL.parBonne} 🪙 par bonne réponse. Ensuite : ${CTL.parPoint} 🪙 par point gagné <b>au-dessus du meilleur score</b>, rien si le score n'augmente pas. Primes uniques : ${CTL.prime80} 🪙 à 80 %, ${CTL.primeParfait} 🪙 pour un 100 %.</p></div>`;
  const f=$("#ctlFichier");
  if(f)f.onchange=()=>{const x=f.files[0];if(!x)return;const r=new FileReader();r.onload=()=>{$("#ctlJson").value=r.result};r.readAsText(x)};
}
document.addEventListener("DOMContentLoaded",()=>{
  const parent=f=>b=>{if(parentOuvert)f(b)};
  Object.assign(ACTIONS,{
    lancerCtl:b=>{lancerControle(b.dataset.id);scrollTo(0,0)},
    repCtl:b=>repondreCtl(+b.dataset.k),
    abandonCtl:()=>{CT=null;ecranControles()},
    copierPromptCtl:parent(()=>{const t=promptControle();(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast("Modèle copié"),()=>{const a=$("#ctlPrompt");a.select();toast("Sélectionné : copie avec Ctrl+C")})}),
    importerCtl:parent(()=>{
      const r=importerControles($("#ctlJson").value), m=$("#ctlMsg");
      if(r.erreurs.length){m.innerHTML=`<div class="panel" style="border-color:var(--ko)"><b>Import refusé</b><ul>${r.erreurs.map(x=>`<li>${x}</li>`).join("")}</ul><p class="mini">Copie ce message à l'IA et demande-lui de corriger.</p></div>`;return}
      toast(r.ajoutes+" contrôle(s) importé(s)");pControles();
    }),
    razCtl:parent(b=>{const c=ctl(b.dataset.id);if(c){c.essais=[];c.meilleur=0;c.primes={80:0,100:0};sauver();pControles()}}),
    supprCtl:parent(b=>{if(!confirm("Supprimer ce contrôle ?"))return;S.controles=S.controles.filter(c=>c.id!==b.dataset.id);sauver();pControles()})
  });
});

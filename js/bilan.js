/* Bilan hebdomadaire (espace parent) : temps passé, réponses par matière, questions les plus ratées.
   Les données par matière et le temps sont notés à partir de cette version (S.bilan, par jour) ;
   les totaux de questions et de duels viennent de S.jours, qui existait déjà. */
"use strict";
const JOURS_COURTS=["L","M","M","J","V","S","D"];
const GARDE_BILAN_JOURS=120, SEUIL_FRAGILE=70, MIN_QUESTIONS=5;
let semBilan=0;   // 0 = cette semaine, -1 = la précédente, etc.

const jourBilan=(d=jour())=>S.bilan[d]=S.bilan[d]||{t:0,tp:0,m:{},r:{},pe:0,pp:0};
function bilanReponse(q,ok){
  const b=jourBilan(), m=q.theme.matiere, x=b.m[m]=b.m[m]||{q:0,ok:0};
  x.q++;if(ok)x.ok++;else b.r[q.id]=(b.r[q.id]||0)+1;
  const garde=Object.keys(S.bilan).sort();while(garde.length>GARDE_BILAN_JOURS)delete S.bilan[garde.shift()];
}
function bilanPeche(gagne){const b=jourBilan();b.pe++;if(gagne)b.pp++}

/* Temps actif : l'écran est visible et l'enfant a touché l'écran dans les 45 dernières secondes */
let derniereAction=0, ticksBilan=0;
function suivreTemps(){
  ["pointerdown","keydown","touchstart","scroll"].forEach(e=>addEventListener(e,()=>{derniereAction=Date.now()},{passive:true,capture:true}));
  setInterval(()=>{
    if(document.hidden||Date.now()-derniereAction>45000)return;
    const b=jourBilan();b.t+=5;if(typeof G!=="undefined"&&G&&!G.fini)b.tp+=5;
    if(++ticksBilan%4===0)sauver();
  },5000);
}

let indexQuestions=null;
function questionParId(id){
  if(!indexQuestions){indexQuestions=new Map();THEMES.forEach(t=>t.questions.forEach(q=>indexQuestions.set(q.id,{q,t})))}
  const m=/^ctl-(.+)-(\d+)$/.exec(id);
  if(m){const c=(S.controles||[]).find(x=>x.id===m[1]);const q=c&&c.questions[+m[2]];return q?{q:{id,q:q.q,choix:q.choix},t:{titre:c.titre,matiere:(PECHEURS.find(p=>p.matiere===c.matiere)||{}).id}}:undefined}
  return indexQuestions.get(id);
}

/* ---------- Calculs ---------- */
function joursSemaine(dec){
  const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7)+dec*7);
  return [...Array(7)].map((_,i)=>{const x=new Date(d);x.setDate(d.getDate()+i);return {d:x,id:jour(x)}});
}
function agreger(jours){
  const a={q:0,ok:0,duels:0,t:0,tp:0,pe:0,pp:0,actifs:0,m:{},r:{},parJour:[]};
  jours.forEach(({id})=>{
    const j=S.jours[id]||{q:0,ok:0,duels:0}, b=S.bilan[id]||{t:0,tp:0,m:{},r:{},pe:0,pp:0};
    a.q+=j.q;a.ok+=j.ok;a.duels+=j.duels||0;a.t+=b.t;a.tp+=b.tp;a.pe+=b.pe;a.pp+=b.pp;
    if(j.q>0||b.pe>0)a.actifs++;
    Object.entries(b.m).forEach(([m,x])=>{const y=a.m[m]=a.m[m]||{q:0,ok:0};y.q+=x.q;y.ok+=x.ok});
    Object.entries(b.r).forEach(([q,n])=>{a.r[q]=(a.r[q]||0)+n});
    a.parJour.push({q:j.q,ok:j.ok});
  });
  a.pc=a.q?Math.round(a.ok/a.q*100):null;
  return a;
}
const duree=s=>{const m=Math.round(s/60);return m<60?m+" min":Math.floor(m/60)+" h "+String(m%60).padStart(2,"0")};
const dateCourte=d=>d.toLocaleDateString("fr-FR",{day:"numeric",month:"short"});
const signe=n=>(n>0?"+":"")+n;

function construireBilan(){
  const jours=joursSemaine(semBilan), A=agreger(jours), P=agreger(joursSemaine(semBilan-1));
  const mats=PECHEURS.map(p=>({p,x:A.m[p.id]||{q:0,ok:0}})).map(o=>({...o,pc:o.x.q?Math.round(o.x.ok/o.x.q*100):null}));
  const suivies=mats.reduce((s,o)=>s+o.x.q,0);
  const evalues=mats.filter(o=>o.x.q>=MIN_QUESTIONS);
  const fort=[...evalues].sort((a,b)=>b.pc-a.pc)[0];
  const fragiles=evalues.filter(o=>o.pc<SEUIL_FRAGILE).sort((a,b)=>a.pc-b.pc);
  const actives=new Set(matieresActives().map(p=>p.id));
  const oubliees=mats.filter(o=>actives.has(o.p.id)&&o.x.q===0).map(o=>o.p);
  const ratees=Object.entries(A.r).sort((a,b)=>b[1]-a[1]).map(([id,n])=>({n,...(questionParId(id)||{})})).filter(o=>o.q).slice(0,5);
  return {jours,A,P,mats,suivies,fort,fragiles,oubliees,ratees};
}

function conseil(B){
  const {A,fragiles,oubliees}=B;
  if(!A.q)return "Aucune question cette semaine. Un petit duel de 5 questions par jour suffit pour garder le rythme.";
  if(oubliees.length)return `Une idée : lui proposer un duel en ${oubliees[0].matiere}, pas encore travaillée cette semaine.`;
  if(fragiles.length)return `Une idée : revoir les questions ratées en ${fragiles[0].p.matiere} (${fragiles[0].pc} % de réussite).`;
  return "Bonne semaine, rien de particulier à signaler. Continuez comme ça.";
}
function resumeTexte(B){
  const {jours,A,P,fort,fragiles,oubliees,ratees}=B, deb=dateCourte(jours[0].d), fin=dateCourte(jours[6].d);
  const L=[`Bilan Fish & Teach, semaine du ${deb} au ${fin}`];
  L.push(`Jours actifs : ${A.actifs}/7. Temps de jeu : ${A.t?duree(A.t):"non mesuré"}.`);
  L.push(`Questions : ${A.q}, réussite : ${A.pc===null?"–":A.pc+" %"}${A.pc!==null&&P.pc!==null?` (${signe(A.pc-P.pc)} pts vs semaine précédente)`:""}. Duels : ${A.duels}.`);
  if(A.pe)L.push(`Pêche : ${A.pe} partie(s), ${A.pp} poisson(s) attrapé(s).`);
  if(fort)L.push(`Point fort : ${fort.p.matiere} (${fort.pc} %).`);
  if(fragiles.length)L.push(`À retravailler : ${fragiles.map(o=>`${o.p.matiere} (${o.pc} %)`).join(", ")}.`);
  if(oubliees.length)L.push(`Pas travaillées : ${oubliees.map(p=>p.matiere).join(", ")}.`);
  if(ratees.length){L.push("Questions les plus ratées :");ratees.forEach(o=>L.push(`- ${o.q.q} → ${o.q.choix[0]} (×${o.n})`))}
  L.push(conseil(B));
  return L.join("\n");
}

/* ---------- Affichage ---------- */
function pBilan(){
  const B=construireBilan(), {jours,A,P,mats,suivies,fort,fragiles,oubliees,ratees}=B;
  const hier=jour(), max=Math.max(10,...A.parJour.map(j=>j.q));
  const delta=(a,b,u="")=>a===null||b===null?"":`<span class="mini ${a-b>=0?"plus":"moins"}">${signe(a-b)}${u} vs sem. préc.</span>`;
  const tuile=(v,l,extra="")=>`<div class="tuile"><b>${v}</b><span class="mini">${l}</span>${extra}</div>`;
  const barres=jours.map((j,i)=>{const x=A.parJour[i],h=Math.round(x.q/max*100),ko=x.q-x.ok;
    return `<div class="col ${j.id===hier?"auj":""}"><span class="mini">${x.q||""}</span><div class="pile-barre" title="${x.ok}/${x.q} bonnes réponses"><i class="ko" style="height:${x.q?ko/x.q*h:0}%"></i><i class="ok" style="height:${x.q?x.ok/x.q*h:0}%"></i></div><span class="mini">${JOURS_COURTS[i]}</span></div>`}).join("");
  const lignesMat=mats.filter(o=>o.x.q>0).sort((a,b)=>a.pc-b.pc).map(o=>`<div class="mat-ligne"><span>${o.p.emoji} ${esc(o.p.matiere)}</span><b>${o.pc} %</b><span class="mini">${o.x.ok}/${o.x.q}${o.x.q<MIN_QUESTIONS?" (peu de données)":o.pc<SEUIL_FRAGILE?" · à retravailler":""}</span><div class="barre"><i style="width:${o.pc}%"></i></div></div>`).join("");
  const obs=[];
  obs.push(`${A.actifs} jour(s) actif(s) sur 7${A.t?`, ${duree(A.t)} de jeu au total (${duree(A.t/Math.max(1,A.actifs))} par jour actif)`:""}.`);
  if(fort)obs.push(`Point fort : ${fort.p.emoji} ${esc(fort.p.matiere)} (${fort.pc} %).`);
  if(fragiles.length)obs.push(`À retravailler : ${fragiles.map(o=>`${o.p.emoji} ${esc(o.p.matiere)} (${o.pc} %)`).join(", ")}.`);
  if(oubliees.length)obs.push(`Pas travaillées cette semaine : ${oubliees.map(p=>`${p.emoji} ${esc(p.matiere)}`).join(", ")}.`);
  if(semBilan===0)obs.push(`Série en cours : ${serieDeJours()} jour(s). Questions à revoir en attente : ${Object.keys(S.revoir).length}.`);
  if(A.pe)obs.push(`Pêche : ${A.pe} partie(s), ${A.pp} poisson(s) attrapé(s)${A.tp?`, ${duree(A.tp)} passées dessus`:""}.`);
  $("#contenu").innerHTML=`
  <div class="panel bilan-tete"><button data-act="bilanSem" data-d="-1" aria-label="Semaine précédente">◀</button>
    <div><h2>${semBilan===0?"Cette semaine":semBilan===-1?"Semaine dernière":"Il y a "+(-semBilan)+" semaines"}</h2><span class="mini">du ${dateCourte(jours[0].d)} au ${dateCourte(jours[6].d)}</span></div>
    <button data-act="bilanSem" data-d="1" aria-label="Semaine suivante" ${semBilan>=0?"disabled":""}>▶</button></div>
  ${A.q||A.pe?`
  <div class="tuiles">${tuile(A.actifs+"/7","jours actifs")}${tuile(A.t?duree(A.t):"–","temps de jeu",A.t?"":'<span class="mini">non mesuré</span>')}${tuile(A.q,"questions",delta(A.q,P.q||null))}${tuile(A.pc===null?"–":A.pc+" %","réussite",delta(A.pc,P.pc," pts"))}${tuile(A.duels,"duels")}${tuile(A.pe,"parties de pêche")}</div>
  <div class="panel"><h2>Questions par jour</h2><div class="barres">${barres}</div><p class="mini"><i class="leg ok"></i> bonnes réponses <i class="leg ko"></i> erreurs</p></div>
  <div class="panel"><h2>Par matière</h2>${lignesMat||'<p class="mini">Le détail par matière se remplit à partir de cette version du jeu.</p>'}${suivies&&suivies<A.q?'<p class="mini">Le détail par matière ne compte que les réponses données depuis la mise à jour.</p>':""}</div>
  <div class="panel"><h2>Questions les plus ratées</h2>${ratees.length?ratees.map(o=>`<div class="rate"><b>${pecheur(o.t.matiere).emoji} ${esc(o.q.q)}</b><br><span class="mini">Bonne réponse : ${esc(o.q.choix[0])} · ratée ${o.n} fois</span></div>`).join(""):'<p class="mini">Aucune erreur notée cette semaine.</p>'}</div>
  <div class="panel"><h2>À retenir</h2><ul class="obs">${obs.map(t=>`<li>${t}</li>`).join("")}</ul><p class="conseil">${esc(conseil(B))}</p></div>
  <div class="panel pile"><button data-act="bilanCopie">📋 Copier le résumé (à envoyer par message)</button></div>`
  :`<div class="panel"><p>Aucune activité cette semaine.</p><p class="mini">${esc(conseil(B))}</p></div>`}
  <p class="mini" style="margin:8px 2px">Le temps de jeu compte uniquement les moments où l'écran est ouvert et utilisé.</p>`;
}
document.addEventListener("DOMContentLoaded",()=>{
  suivreTemps();
  Object.assign(ACTIONS,{
    bilanSem:b=>{if(!parentOuvert)return;semBilan=Math.min(0,semBilan+(+b.dataset.d));pBilan()},
    bilanCopie:async()=>{if(!parentOuvert)return;const t=resumeTexte(construireBilan());
      try{await navigator.clipboard.writeText(t);toast("Résumé copié")}catch(e){modal(`<h2>Résumé</h2><textarea rows="12" style="width:100%" readonly>${esc(t)}</textarea>`)}}
  });
});

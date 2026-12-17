/* Mise en scène des récompenses : ouverture des boosters et pluie d'or.
   La récompense est toujours donnée et sauvegardée AVANT l'animation : on peut tout fermer sans rien perdre. */
"use strict";
const animationsReduites = ()=>S.reglages.calme||!!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const TEINTES={commune:["#e8f1ff","#8fa8cc"],rare:["#bfe6ff","#2f9bff"],epique:["#efc8ff","#b04dff"],legendaire:["#fff3b0","#ffab12","#ff6a00"]};
const rang = a=>ORDRE.indexOf(a.rarete);

/* ---------- Sons (synthétisés) ---------- */
function bruitage(type){
  if(!S.reglages.sons)return;
  try{
    audio=audio||new (window.AudioContext||window.webkitAudioContext)();audio.resume?.();
    const t=audio.currentTime;
    const note=(f,debut,duree,vol=.07,forme="sine",fin)=>{const o=audio.createOscillator(),g=audio.createGain();o.type=forme;o.frequency.setValueAtTime(f,t+debut);if(fin)o.frequency.exponentialRampToValueAtTime(fin,t+debut+duree);g.gain.setValueAtTime(.001,t+debut);g.gain.exponentialRampToValueAtTime(vol,t+debut+.02);g.gain.exponentialRampToValueAtTime(.001,t+debut+duree);o.connect(g).connect(audio.destination);o.start(t+debut);o.stop(t+debut+duree+.02)};
    const souffle=(debut,duree,vol,f0,f1)=>{const n=Math.floor(audio.sampleRate*duree),b=audio.createBuffer(1,n,audio.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);const s=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();s.buffer=b;f.type="bandpass";f.frequency.setValueAtTime(f0,t+debut);f.frequency.exponentialRampToValueAtTime(f1,t+debut+duree);g.gain.value=vol;s.connect(f).connect(g).connect(audio.destination);s.start(t+debut)};
    if(type==="charge"){note(90,0,1,.09,"sawtooth",420);souffle(0,1,.12,200,2400)}
    if(type==="eclate"){note(150,0,.5,.18,"sine",40);souffle(0,.6,.35,3000,300);note(1320,.05,.5,.04,"triangle")}
    if(type==="retourne")souffle(0,.22,.18,800,3200);
    if(type==="tension"){note(180,0,1.1,.07,"triangle",720);note(184,0,1.1,.05,"triangle",736)}
    if(type==="piece")note(1568,0,.12,.035,"triangle",2093);
    if(type==="fusion"){note(440,0,.35,.06,"sawtooth",1320);[1046,1397,1760,2349].forEach((f,i)=>note(f,.25+i*.06,.4,.04,"triangle"));souffle(.2,.5,.12,2000,7000)}
    const accords={commune:[660,880],rare:[523,784,1046],epique:[392,587,784,988,1175],legendaire:[262,392,523,659,784,1046,1319,1568]}[type];
    if(accords){accords.forEach((f,i)=>note(f,i*.07,.55+(type==="legendaire"?.8:0),.06,"triangle"));if(type==="epique"||type==="legendaire"){note(80,0,.7,.2,"sine",38);souffle(0,.9,.14,6000,1500)}}
  }catch(e){}
}
const vibrer = m=>{if(!animationsReduites())try{navigator.vibrate?.(m)}catch(e){}};

/* ---------- Particules ---------- */
let toile, grains=[], boucle=0;
function eclats(x,y,couleurs,n=40,{force=7,gravite=.16,taille=4}={}){
  if(animationsReduites())return;
  if(!toile){toile=document.createElement("canvas");toile.id="particules";toile.setAttribute("aria-hidden","true");document.body.appendChild(toile)}
  const r=Math.min(2,window.devicePixelRatio||1);
  if(toile.width!==Math.round(innerWidth*r)||toile.height!==Math.round(innerHeight*r)){toile.width=Math.round(innerWidth*r);toile.height=Math.round(innerHeight*r)}
  for(let i=0;i<n&&grains.length<450;i++){const a=Math.random()*Math.PI*2,v=force*(.25+Math.random()*.75);
    grains.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-force*.25,g:gravite,t:taille*(.4+Math.random()),c:hasard(couleurs),vie:1,u:.012+Math.random()*.016,trait:Math.random()<.55})}
  if(!boucle)boucle=requestAnimationFrame(dessinerGrains);
}
function dessinerGrains(){
  const c=toile.getContext("2d"),r=toile.width/innerWidth;
  c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,innerWidth,innerHeight);c.globalCompositeOperation="lighter";
  grains=grains.filter(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.vx*=.975;p.vy*=.975;p.vie-=p.u;if(p.vie<=0)return false;
    c.globalAlpha=Math.min(1,p.vie*1.6);c.fillStyle=c.strokeStyle=p.c;
    if(p.trait){c.lineWidth=p.t*.6;c.lineCap="round";c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*2.6,p.y-p.vy*2.6);c.stroke()}
    else{c.beginPath();c.arc(p.x,p.y,p.t*p.vie,0,7);c.fill()}
    return true});
  boucle=grains.length?requestAnimationFrame(dessinerGrains):0;
  if(!boucle)c.clearRect(0,0,innerWidth,innerHeight);
}
const centre = el=>{const r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]};
function rejouer(el,classe){el.classList.remove(classe);void el.offsetWidth;el.classList.add(classe)}

/* ---------- Ouverture d'un booster ---------- */
let scene=null;
function fermerSpectacle(){
  if(!scene)return;
  scene.minuteurs.forEach(clearTimeout);scene.el.remove();scene=null;grains=[];document.body.classList.remove("en-scene");
}
const plusTard = (f,ms)=>{const s=scene;s.minuteurs.push(setTimeout(()=>{if(scene===s)f()},ms))};
function ouvertureBooster(k,tirage){
  fermerSpectacle();fermer();
  const x=CONFIG.boosters[k], el=document.createElement("div");
  el.id="spectacle";el.className="pack-"+k;el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");el.setAttribute("aria-label",x.nom);
  const moitie=c=>`<span class="moitie-pack ${c}"><span class="emblem">${ICONES.poisson}</span><b>${x.nom}</b><small>${x.cartes} cartes</small></span>`;
  el.innerHTML=`<div class="rayons" aria-hidden="true"></div>
    <div class="phase-pack"><button class="booster3d" aria-label="Ouvrir le ${x.nom}">${moitie("g")}${moitie("d")}</button><p class="consigne">Touche le booster pour l'ouvrir</p></div>
    <div class="phase-cartes" hidden><p class="consigne" aria-live="polite">Touche une carte pour la retourner</p>
      <div class="table n${tirage.length}">${tirage.map((t,i)=>`<div class="place r-${t.a.rarete}" style="--i:${i}"><div class="flip"><div class="face dos" aria-hidden="true"><span class="sceau">${ICONES.poisson}</span></div><div class="face avant">${htmlCarte(t.a,{action:"",sansEffet:!!t.fusion?.effet})}</div></div>
        <span class="etiquette ${t.neuve?"neuve":""}">${etiquetteCarte(t)}</span><button class="toucher" aria-label="Retourner la carte ${i+1}"></button></div>`).join("")}</div>
      <button class="tout">Tout révéler</button><button class="primaire large spectacle-fin" hidden>Ajouter à ma collection</button></div>
    <div class="flash" aria-hidden="true"></div>`;
  document.body.appendChild(el);document.body.classList.add("en-scene");
  scene={el,tirage,vues:new Set(),minuteurs:[],occupe:false,ouvert:false};
  chargerImages(el);el.querySelectorAll(".carte").forEach(c=>c.tabIndex=-1);
  const pack=el.querySelector(".booster3d");
  pack.onclick=()=>eventrer(pack);pack.focus({preventScroll:true});
  el.querySelectorAll(".place").forEach((p,i)=>p.querySelector(".toucher").onclick=()=>toucherCarte(i));
  el.querySelector(".tout").onclick=()=>toutReveler();
  el.querySelector(".spectacle-fin").onclick=()=>{fermerSpectacle();rendre(true)};
}
function eventrer(pack){
  if(scene.ouvert)return;scene.ouvert=true;
  const el=scene.el, calme=animationsReduites();
  const montrer=()=>{
    el.querySelector(".phase-pack").hidden=true;el.querySelector(".phase-cartes").hidden=false;el.classList.add("distribue");
    el.querySelector(".toucher").focus({preventScroll:true});
  };
  if(calme){montrer();return}
  pack.classList.add("charge");el.querySelector(".consigne").textContent="…";bruitage("charge");vibrer([20,80,30,60,40]);
  const meilleure=scene.tirage.reduce((m,t)=>rang(t.a)>rang(m.a)?t:m).a;
  const fuite=setInterval(()=>{if(!pack.isConnected||pack.classList.contains("eclate")){clearInterval(fuite);return}const [cx,cy]=centre(pack);eclats(cx,cy,TEINTES.rare,7,{force:6,gravite:.02,taille:3})},110);
  plusTard(()=>{
    clearInterval(fuite);const [cx,cy]=centre(pack);
    pack.classList.add("eclate");rejouer(el.querySelector(".flash"),"on");rejouer(el,"onde");bruitage("eclate");vibrer(90);
    eclats(cx,cy,["#fff",...TEINTES[meilleure.rarete==="commune"?"rare":meilleure.rarete]],110,{force:13,taille:5});
    plusTard(montrer,480);
  },1050);
}
function toucherCarte(i){
  if(!scene||scene.occupe)return;
  if(scene.vues.has(i)){vedette(i);return}
  const t=scene.tirage[i], place=scene.el.querySelectorAll(".place")[i];
  if(rang(t.a)<2||animationsReduites()){retourner(i);if(rang(t.a)>=2){scene.occupe=true;plusTard(()=>{scene.occupe=false;vedette(i)},250+(t.fusion?900:0))}return}
  // Épique ou légendaire : la carte fait monter la tension avant de se retourner
  const duree=t.a.rarete==="legendaire"?1500:850;
  scene.occupe=true;place.classList.add("tension");scene.el.classList.add("sombre");bruitage("tension");vibrer([30,60,30,60,60]);
  const aspire=setInterval(()=>{if(!place.isConnected||!place.classList.contains("tension")){clearInterval(aspire);return}const [cx,cy]=centre(place);eclats(cx,cy,TEINTES[t.a.rarete],t.a.rarete==="legendaire"?12:7,{force:7,gravite:-.04,taille:3})},100);
  plusTard(()=>{clearInterval(aspire);place.classList.remove("tension");retourner(i);plusTard(()=>{scene.occupe=false;vedette(i)},650+(t.fusion?900:0))},duree);
}
function retourner(i){
  if(scene.vues.has(i))return;scene.vues.add(i);
  const t=scene.tirage[i], r=t.a.rarete, place=scene.el.querySelectorAll(".place")[i];
  place.classList.add("revelee");
  place.querySelector(".toucher").setAttribute("aria-label",`${t.a.nom}, ${CONFIG.raretes[r].nom}, ${t.neuve?"nouvelle":texteFusion(t)}. Voir en grand`);
  bruitage("retourne");
  if(t.fusion)plusTard(()=>animerFusion(i),animationsReduites()?0:420);
  plusTard(()=>{const [cx,cy]=centre(place);bruitage(r);eclats(cx,cy,TEINTES[r],[16,38,70,130][rang(t.a)],{force:[4,7,10,13][rang(t.a)]});
    if(rang(t.a)>=2){rejouer(scene.el,"onde");vibrer(r==="legendaire"?[80,50,140]:70)}},animationsReduites()?0:260);
  if(scene.vues.size===scene.tirage.length){
    scene.el.querySelector(".tout").hidden=true;scene.el.querySelector(".spectacle-fin").hidden=false;
    const n=scene.tirage.filter(x=>x.neuve).length, f=scene.tirage.length-n;
    scene.el.querySelector(".phase-cartes .consigne").textContent=`${n?n+" nouvel(s) animal(aux)":""}${n&&f?" et ":""}${f?f+" fusion(s)":""} ! Touche une carte pour la voir en grand.`;
  }
}
const texteFusion = t=>!t.fusion?"doublon":t.fusion.effet?`effet ${nomEffet(t.fusion.effet)}`:`+${t.fusion.or} or`;
const etiquetteCarte = t=>t.neuve?"Nouvelle !":!t.fusion?"Doublon":t.fusion.effet?`Fusion : ${nomEffet(t.fusion.effet)}`:`Fusion : +${t.fusion.or} ${ICONES.or}`;
/* Une carte déjà possédée se fond dans l'exemplaire de la collection : l'effet s'applique, ou l'or tombe */
function animerFusion(i){
  const t=scene.tirage[i], place=scene.el.querySelectorAll(".place")[i], carte=place.querySelector(".avant .carte");
  if(t.fusion.effet)carte.classList.add("fx-"+t.fusion.effet);
  if(animationsReduites()){if(!t.fusion.effet)pluieDeGains({or:t.fusion.or});return}
  place.classList.add("fusion");rejouer(place,"fusion");bruitage("fusion");vibrer(40);
  const [cx,cy]=centre(place), couleurs=t.fusion.effet?["#fff","#ff5ee7","#5ef2ff","#fff35e"]:["#ffd24a","#fff"];
  eclats(cx,cy,couleurs,50,{force:9});
  const b=document.createElement("span");b.className="bulle-fusion";b.innerHTML=t.fusion.effet?`✨ ${nomEffet(t.fusion.effet)}`:`+${t.fusion.or} ${ICONES.or}`;place.appendChild(b);
  plusTard(()=>b.remove(),1700);
  if(!t.fusion.effet)pluieDeGains({or:t.fusion.or,depart:[cx,cy]});
}
/* « Tout révéler » : des plus communes aux plus rares, puis la meilleure est mise en vedette */
function toutReveler(){
  if(scene.occupe)return;
  const reste=scene.tirage.map((t,i)=>i).filter(i=>!scene.vues.has(i)).sort((a,b)=>rang(scene.tirage[a].a)-rang(scene.tirage[b].a));
  if(!reste.length)return;
  const meilleur=reste[reste.length-1];scene.occupe=true;scene.el.querySelector(".tout").hidden=true;
  reste.forEach((i,k)=>plusTard(()=>{
    if(k<reste.length-1){retourner(i);return}
    scene.occupe=false;
    if(rang(scene.tirage[i].a)>=2)toucherCarte(i);else retourner(i);
  },animationsReduites()?0:k*320));
}
/* Carte en grand : elle s'incline sous le doigt et ses reflets suivent le mouvement */
function vedette(i){
  const t=scene.tirage[i], el=scene.el;
  el.classList.add("sombre");
  carteEnGrand(t.a,{parent:el,texte:t.neuve?"Nouvel animal dans ta collection":"Fusion : "+texteFusion(t),bouton:"Continuer",
    fin:()=>{el.classList.remove("sombre");el.querySelectorAll(".toucher")[i]?.focus({preventScroll:true})}});
}
/* Carte en grand : elle s'incline sous le doigt, ses reflets suivent le mouvement.
   Sert à l'ouverture des boosters et à la fiche de la collection. */
function carteEnGrand(a,{parent=document.body,texte="",bouton="Fermer",fin=()=>{}}={}){
  const r=a.rarete;
  parent.querySelector(":scope>.vedette")?.remove();
  const v=document.createElement("div");v.className="vedette r-"+r;
  v.setAttribute("role","dialog");v.setAttribute("aria-label",a.nom);
  v.innerHTML=`<div class="rayons forts" aria-hidden="true"></div><p class="bandeau">${CONFIG.raretes[r].nom}</p>
    <div class="socle"><div class="inclinable">${htmlCarte(a,{action:""})}<span class="reflet" aria-hidden="true"></span></div></div>
    <p class="consigne">${texte?texte+"<br>":""}<small>Fais glisser ton doigt sur la carte</small></p><button class="primaire">${bouton}</button>`;
  parent.appendChild(v);chargerImages(v);v.querySelector(".carte").tabIndex=-1;
  const b=v.querySelector(":scope>button"), c=v.querySelector(".inclinable");
  const clavier=e=>{if(!v.isConnected){document.removeEventListener("keydown",clavier,true);return}if(e.key==="Escape"){e.stopPropagation();b.click()}};
  document.addEventListener("keydown",clavier,true);
  b.onclick=()=>{document.removeEventListener("keydown",clavier,true);v.remove();fin()};
  b.focus({preventScroll:true});
  if(animationsReduites())return;
  const incliner=e=>{const k=c.getBoundingClientRect(),px=Math.max(0,Math.min(1,(e.clientX-k.left)/k.width)),py=Math.max(0,Math.min(1,(e.clientY-k.top)/k.height));
    c.classList.add("tenue");c.style.setProperty("--rx",((.5-py)*26).toFixed(1)+"deg");c.style.setProperty("--ry",((px-.5)*30).toFixed(1)+"deg");c.style.setProperty("--px",(px*100).toFixed(0)+"%");c.style.setProperty("--py",(py*100).toFixed(0)+"%")};
  const lacher=()=>{c.classList.remove("tenue");["--rx","--ry","--px","--py"].forEach(p=>c.style.removeProperty(p))};
  c.onpointermove=incliner;c.onpointerdown=incliner;c.onpointerleave=c.onpointercancel=c.onpointerup=lacher;
  if(rang(a)>=2){const pluie=n=>{if(!v.isConnected||n<=0)return;eclats(innerWidth*Math.random(),innerHeight*(.1+Math.random()*.35),TEINTES[r],r==="legendaire"?26:12,{force:5,gravite:.09});setTimeout(()=>pluie(n-1),240)};pluie(r==="legendaire"?9:5)}
}

/* ---------- Pluie d'or et de poussière : les gains volent vers la bourse ---------- */
/* À appeler après la mise à jour de S et de l'en-tête. depart = [x, y] à l'écran. */
let tourDeBourse=0;
function pluieDeGains({or=0,depart}={}){
  if(animationsReduites())return;
  const [x,y]=depart||[innerWidth/2,innerHeight*.45], tour=++tourDeBourse;
  [[or,0,"or","#ffd24a"]].forEach(([montant,rangPastille,icone,couleur])=>{
    if(!(montant>0))return;
    const pastille=document.querySelectorAll("#top .pill")[rangPastille];if(!pastille)return;
    const total=S[icone], n=Math.min(18,Math.max(6,Math.round(montant/6))), [bx,by]=centre(pastille);
    const afficher=v=>{if(tour===tourDeBourse&&pastille.isConnected)pastille.innerHTML=ICONES[icone]+v};
    afficher(total-montant);
    const etiquette=document.createElement("div");etiquette.className="gain-flottant";etiquette.style.cssText=`left:${x}px;top:${y+rangPastille*46}px;color:${couleur}`;etiquette.innerHTML=`+${montant} ${ICONES[icone]}`;
    document.body.appendChild(etiquette);setTimeout(()=>etiquette.remove(),1500);
    eclats(x,y,[couleur,"#fff"],34,{force:8});
    let arrivees=0;
    for(let i=0;i<n;i++){
      const p=document.createElement("span");p.className="piece-volante";p.innerHTML=ICONES[icone];document.body.appendChild(p);
      const ex=x+(Math.random()-.5)*170, ey=y+(Math.random()-.5)*110;
      const arriver=()=>{if(!p.isConnected)return;p.remove();arrivees++;afficher(Math.round(total-montant+montant*arrivees/n));if(pastille.isConnected)rejouer(pastille,"recoit");if(arrivees%3===1)bruitage("piece")};
      if(!p.animate){arriver();continue}
      p.animate([{transform:`translate(${x}px,${y}px) scale(.3)`,opacity:0},{transform:`translate(${ex}px,${ey}px) scale(1.25)`,opacity:1,offset:.35},{transform:`translate(${bx}px,${by}px) scale(.8)`,opacity:1}],{duration:850,delay:i*45,easing:"cubic-bezier(.45,0,.55,1)",fill:"both"}).onfinish=arriver;
    }
    setTimeout(()=>afficher(S[icone]),n*45+1100); // sécurité : le compteur finit toujours juste
  });
}

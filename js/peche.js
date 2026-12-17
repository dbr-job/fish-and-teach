/* Mini-jeu « Pêche au gros » : une récompense qui se gagne avec des tickets (missions du jour).
   1) On maintient le bouton pour charger le lancer : plus on appuie, plus la ligne part loin.
   2) On attend la touche, puis on ferre.
   3) On maintient pour mouliner. Attention à la tension de la ligne : trop forte, elle casse ; trop molle, le poisson se décroche.
   Réglages : CONFIG.peche ci-dessous, et le nombre de tickets par jour dans l'espace parents. */
"use strict";
const PECHE_CFG={
  stockMin:3,                       // stock maximal de tickets (au moins ce nombre, ou le nombre de tickets par jour s'il est plus grand)
  or:{commune:6, rare:12, epique:25, legendaire:50}, consolation:3,
  appat:{coule:22, remonte:14, tire:58, rayon:64, temps:60},   // vitesses de l'appât (px/s), distance à laquelle un poisson le remarque, durée de pêche (s)
  poissons:[3,3,2],                 // poissons dans le bassin : près, moyen, loin
  zones:[  // près, moyen, loin : difficulté du combat et chances de chaque rareté
    {nom:"Près",  diff:.55, chances:{commune:80,rare:20}},
    {nom:"Moyen", diff:.8,  chances:{commune:40,rare:42,epique:18}},
    {nom:"Loin",  diff:1.1, chances:{rare:30,epique:48,legendaire:22}}
  ]
};
const ticketsParJour=()=>{const n=S.reglages.ticketsJour;return Number.isFinite(n)?Math.max(0,Math.min(5,n)):2};
const stockMax=()=>Math.max(PECHE_CFG.stockMin,ticketsParJour());
function etatPeche(){
  const p=S.peche=S.peche||{jour:"",gagnes:0,tickets:0,prises:0};
  if(jour()>p.jour){p.jour=jour();p.gagnes=0}   // « > » : reculer la date du téléphone ne redonne rien
  return p;
}
/* Appelée quand une mission du jour est récupérée. Renvoie le message à afficher, ou "". */
function gagnerTicket(){
  const p=etatPeche(), max=ticketsParJour();
  if(!max)return "";
  if(p.gagnes>=max)return "";
  if(p.tickets>=stockMax())return "🎟️ Ton stock de tickets est plein : va pêcher !";
  p.tickets++;p.gagnes++;return "🎟️ +1 ticket de pêche !";
}
const htmlTickets=n=>`<span class="tickets" aria-label="${n} ticket(s)">${"🎟️".repeat(Math.min(n,6))||"–"}</span>`;

/* ---------- Carte du menu Défis ---------- */
function etatCartePeche(){
  const p=etatPeche(), max=ticketsParJour();
  if(!max)return {texte:"Le mini-jeu est désactivé (réglage parents).",bouton:"Voir le jeu",off:true};
  return {texte:p.tickets?`${p.tickets} ticket(s) de pêche`:`Aucun ticket. Réussis une mission du jour pour en gagner (${Math.max(0,max-p.gagnes)} à gagner aujourd'hui).`,bouton:p.tickets?"Pêcher":"Voir le jeu"};
}
function ecranPeche(){
  if(G&&G.boucle){G.fini=true;G=null}
  const p=etatPeche(), max=ticketsParJour();
  $("#nav").hidden=false;
  $("#vue").innerHTML=`<h1>Pêche au gros</h1>
  <div class="panel peche-accueil"><div class="grand-tickets">${htmlTickets(p.tickets)}</div>
  <p class="clair" style="text-align:center">${max?`${p.tickets} ticket(s) en stock (${stockMax()} au maximum).<br>Tu en gagnes en récupérant tes missions du jour : ${Math.max(0,max-p.gagnes)} à gagner aujourd'hui.`:"Le mini-jeu est désactivé par un parent."}</p>
  <button class="primaire large" data-act="lancerPeche" ${max&&p.tickets?"":"disabled"}>${p.tickets?"Aller pêcher (1 ticket)":"Pas de ticket"}</button></div>
  <div class="fiche"><b>Comment jouer</b><br>1. Maintiens le bouton : plus tu appuies, plus ta ligne part loin. Les poissons les plus gros et les plus rares sont au fond, loin du ponton (les dorés, minuscules, sont les plus précieux et les plus difficiles à ferrer).<br>2. L'appât coule doucement. Maintiens le bouton pour le ramener vers toi et le placer près d'un poisson : s'il le remarque, il s'approche et mord. Appuie vite pour ferrer.<br>3. Le combat : maintiens pour mouliner. Garde la jauge dans le vert : trop haut, la ligne casse ; trop bas, le poisson s'échappe.<br>Un poisson attrapé rapporte de l'or.</div>
  <button class="quitter" data-act="aller" data-v="defis">Retour aux défis</button>`;
}

/* ---------- Le jeu ---------- */
const PW=360, PH=480, SURFACE=205, BOUT=[104,118], FOND=PH-100, BAIT_RETOUR=106;
const ZONES_X=[[116,166],[174,248],[262,338]];
const COULEUR_RARETE={commune:"#9aa5b1",rare:"#4fd1c5",epique:"#b98cff",legendaire:"#ffd84a"};
const TAILLES_RARETE={commune:1.05,rare:.82,epique:.58,legendaire:.34};   // plus un poisson est rare, plus il est petit
const ZONE_VERTE={commune:[17,81],rare:[27,73],epique:[34,66],legendaire:[40,60]};   // jauge de tension : plus c'est rare, plus la zone verte est étroite
let G=null;
function lancerPeche(){
  const p=etatPeche();
  if(!ticketsParJour()||!p.tickets)return;
  G={phase:"attente",t:0,charge:0,vol:0,x0:0,x:0,bites:0,attente:0,fenetre:0,tension:40,dist:0,restant:0,surge:0,avert:0,prochain:1.5,mou:0,msg:"",appui:false,fini:false,ticketPris:false,
    zone:0,diff:.5,bulles:[],message:0,bait:null,pris:null,msgT:0,poissons:creerBassin(),calme:S.reglages.calme||window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,boucle:true,dernier:0};
  $("#nav").hidden=true;
  $("#vue").innerHTML=`<h1>Pêche au gros</h1>
  <canvas id="pcv" width="${PW}" height="${PH}" aria-label="Scène de pêche : la ligne, le flotteur et la jauge de tension"></canvas>
  <button class="primaire large peche-bouton" id="pBtn" aria-live="polite">Maintiens pour lancer</button>
  <button class="quitter" data-act="quitterPeche">Quitter</button>`;
  const b=$("#pBtn");
  b.onpointerdown=e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(x){}appuiPeche(true)};
  b.onpointerup=b.onpointercancel=e=>{e.preventDefault();appuiPeche(false)};
  b.oncontextmenu=e=>e.preventDefault();
  b.onkeydown=e=>{if(e.code==="Space"||e.key==="Enter"){e.preventDefault();if(!e.repeat)appuiPeche(true)}};
  b.onkeyup=e=>{if(e.code==="Space"||e.key==="Enter"){e.preventDefault();appuiPeche(false)}};
  G.dernier=performance.now();requestAnimationFrame(bouclePeche);
}
function appuiPeche(v){
  if(!G||G.fini)return;
  if(v===G.appui)return;G.appui=v;
  if(G.phase==="touche"){ferrerPeche();return}     // appuyer ou relâcher au bon moment ferre le poisson
  if(v&&G.phase==="attente"){G.phase="charge";G.charge=0}
  else if(!v&&G.phase==="charge")lancerLigne();
}
function lancerLigne(){
  const p=etatPeche();
  if(!G.ticketPris){p.tickets=Math.max(0,p.tickets-1);G.ticketPris=true;sauver()}   // le ticket est dépensé au lancer
  G.puissance=Math.max(.08,G.charge);G.phase="vol";G.vol=0;
  G.cible=G.puissance;
  G.x0=BOUT[0];G.x=BOUT[0];son("bon");
}
const xCible=p=>110+p*215;
function ferrerPeche(){
  const f=G.pris,b=G.bait;G.hx=b.x;G.hy=b.y;G.puissance=Math.max(.05,Math.min(1,(b.x-110)/215));
  G.phase="combat";G.t=0;G.tension=45;G.dist=15+G.puissance*45;G.restant=G.dist;G.zv=ZONE_VERTE[f.rar];G.exces=0;G.zone=f.zone;G.diff=PECHE_CFG.zones[f.zone].diff*(f.rar==="legendaire"?1.1:1);
  G.surge=0;G.avert=0;G.prochain=1.2;G.mou=0;G.message=0;f.etat="mord";son("carte");
  if(navigator.vibrate&&!G.calme)try{navigator.vibrate(60)}catch(x){}
}
function terminerPeche(gagne,raison){
  if(G.fini)return;G.fini=true;G.boucle=false;
  const zone=PECHE_CFG.zones[G.zone||0];
  let a=null,or=0;
  if(gagne){
    const rar=G.pris?G.pris.rar:tirerRarete(zone.chances,ANIMAUX);a=hasard(ANIMAUX.filter(x=>x.rarete===rar));or=PECHE_CFG.or[rar];
  }else or=PECHE_CFG.consolation;
  S.or+=or;etatPeche().prises+=gagne?1:0;bilanPeche(gagne);sauver();rendreEntete();son(gagne?"or":"faux");
  const p=etatPeche(), reste=p.tickets;
  $("#nav").hidden=false;G=null;
  $("#vue").innerHTML=`<div class="panel resultat ${gagne?"gagne":"perdu"}"><h1>${gagne?"Belle prise !":"Raté"}</h1>
    ${gagne?`<div class="peche-prise">${htmlCarte(a,{action:"",possedee:true})}</div><p class="mini">${esc(a.nom)}, ${CONFIG.raretes[a.rarete].nom}</p>`:`<p>${esc(raison)}</p>`}
    <p class="chiffre">+${or} ${ICONES.or}</p>${gagne?"":`<p class="mini">Lot de consolation.</p>`}
    <p class="mini">${reste?`Il te reste ${reste} ticket(s).`:"Plus de ticket. Réussis une mission du jour pour en gagner."}</p></div>
  <div class="pile">${reste?`<button class="primaire" data-act="lancerPeche">Pêcher encore</button>`:""}<button data-act="aller" data-v="defis">Retour aux défis</button></div>`;
  chargerImages($("#vue"));scrollTo(0,0);if(or)pluieDeGains({or,depart:centre($(".resultat .chiffre"))});
}
function bouclePeche(now){
  if(!G||G.fini||!document.getElementById("pcv")){if(G)G.boucle=false;return}
  const dt=Math.min(.05,(now-G.dernier)/1000);G.dernier=now;G.dtd=dt;majPeche(dt);if(!G||G.fini)return;dessinerPeche();
  requestAnimationFrame(bouclePeche);
}
function majPeche(dt){
  G.t+=dt;const btn=$("#pBtn");let txt=null;
  if(G.phase==="attente")txt="Maintiens pour lancer";
  if(G.phase==="charge"){G.charge=Math.min(1,G.charge+dt/1.5);if(G.charge>=1){G.appui=false;lancerLigne()}txt="Relâche pour lancer ! "+Math.round(G.charge*100)+" %"}
  if(G.phase==="vol"){
    G.vol+=dt/.8;G.x=G.x0+(xCible(G.cible)-G.x0)*Math.min(1,G.vol);
    if(G.vol>=1){G.phase="appat";G.bait={x:G.x,y:SURFACE+4};if(G.temps===undefined)G.temps=PECHE_CFG.appat.temps;son("carte");
      if(G.eclab){eclabousser(G.x,SURFACE+2,14);G.rides.push({x:G.x,t0:performance.now()/1000})}}
    txt="…";
  }
  if(G.phase==="appat"){majAppat(dt);if(!G||G.fini)return;txt=G.appui?"Tu ramènes l'appât…":"Maintiens : ramener l'appât"}
  if(G.phase==="touche"){G.fenetre-=dt;txt="Ça mord ! Appuie !";
    if(G.fenetre<=0){const f=G.pris;f.etat="fuit";f.cool=6;f.vu=true;G.pris=null;G.phase="appat";G.msg="Trop tard : il s'est éloigné.";G.msgT=2.5}}
  G.msgT-=dt;majPoissons(dt);
  if(G.phase==="saut"){G.tsaut+=dt;txt="Attrapé !";if(G.tsaut>=1.9){terminerPeche(true);return}}
  if(G.phase==="rate"){G.trate+=dt;txt="…";if(G.trate>=1.5){terminerPeche(false,G.raison);return}}
  if(G.phase==="combat"){combatPeche(dt);if(!G||G.fini)return;txt=G.appui?"Tu moulines…":"Maintiens pour mouliner"}
  if(btn&&txt!==null&&btn.textContent!==txt)btn.textContent=txt;
}
function creerBassin(){
  const L=[];
  PECHE_CFG.poissons.forEach((n,zone)=>{for(let i=0;i<n;i++){
    const [a,b]=ZONES_X[zone], rar=tirerRarete(PECHE_CFG.zones[zone].chances,ANIMAUX);
    L.push({zone,rar,x:a+Math.random()*(b-a),y:SURFACE+40+Math.random()*(FOND-SURFACE-60),dir:Math.random()<.5?-1:1,vx:0,vy:0,cible:null,dur:0,etat:"nage",cool:Math.random()*1.5,t:0,ardeur:.8+Math.random()*.4,vu:false,attaque:0,delai:0,refuse:false});
  }});
  return L;
}
/* L'appât coule doucement ; en maintenant le bouton on le ramène vers le pêcheur (il remonte un peu). */
function rater(raison){if(!G||G.phase==="rate"||G.fini)return;G.phase="rate";G.raison=raison;G.trate=0;G.appui=false;son("faux")}
function majAppat(dt){
  const A=PECHE_CFG.appat,b=G.bait;
  if(G.appui){b.x-=A.tire*dt;b.y-=A.remonte*dt}else b.y+=A.coule*dt;
  b.y=Math.max(SURFACE+6,Math.min(FOND,b.y));
  if(b.x<=BAIT_RETOUR){G.bait=null;G.phase="attente";G.charge=0;G.msg="Appât récupéré : relance !";G.msgT=2.5;G.poissons.forEach(f=>{f.vu=false});return}
  G.temps-=dt;
  if(G.temps<=0)rater("Le temps est écoulé : les poissons se sont éloignés.");
}
/* Chaque poisson nage dans sa zone. S'il voit l'appât de près, il s'intéresse, s'approche, puis mord. */
function majPoissons(dt){
  const A=PECHE_CFG.appat, appat=G.phase==="appat"?G.bait:null;
  G.poissons.forEach(f=>{
    if(f===G.pris)return;
    f.t+=dt;f.cool-=dt;
    const [za,zb]=ZONES_X[f.zone];let vit=20+f.zone*5;
    if(f.etat==="nage"||f.etat==="fuit"){
      if(!f.cible||Math.hypot(f.cible[0]-f.x,f.cible[1]-f.y)<8||f.t>f.dur){f.cible=[za+Math.random()*(zb-za),SURFACE+34+Math.random()*(FOND-SURFACE-54)];f.t=0;f.dur=3+Math.random()*3}
      if(f.etat==="fuit"){vit*=2.2;if(f.cool<=0)f.etat="nage"}
      if(appat&&f.etat==="nage"){
        const d=Math.hypot(appat.x-f.x,appat.y-f.y);
        if(d<A.rayon){
          if(!f.vu){f.vu=true;
            if(f.cool<=0&&Math.random()<.78){f.etat="curieux";f.attaque=0;f.delai=.35+Math.random()*.55;f.refuse=Math.random()<.2}else f.cool=4}
        }else f.vu=false;
      }
    }
    if(f.etat==="curieux"){
      if(!appat){f.etat="nage";f.vu=false}
      else{
        const d=Math.hypot(appat.x-f.x,appat.y-f.y);
        f.cible=[appat.x-8*f.dir,appat.y];vit=62*f.ardeur;
        if(d>A.rayon*1.5){f.etat="nage";f.cool=3;f.vu=false}
        else if(d<16){
          f.attaque+=dt;
          if(f.refuse&&f.attaque>f.delai*.6){f.etat="fuit";f.cool=5;f.vu=true}
          else if(f.attaque>=f.delai){G.pris=f;G.phase="touche";G.fenetre=1.5;f.etat="mord";son("or");if(navigator.vibrate&&!G.calme)try{navigator.vibrate([80,40,80])}catch(x){}}
        }
      }
    }
    if(f.cible){const dx=f.cible[0]-f.x,dy=f.cible[1]-f.y,d=Math.hypot(dx,dy)||1,k=Math.min(1,dt*3);f.vx+=(dx/d*vit-f.vx)*k;f.vy+=(dy/d*vit-f.vy)*k}
    f.x+=f.vx*dt;f.y=Math.max(SURFACE+22,Math.min(FOND+6,f.y+f.vy*dt));f.x+=0;
    if(Math.abs(f.vx)>6)f.dir=f.vx>0?1:-1;
  });
}
function combatPeche(dt){
  G.t+=dt;
  // Les à-coups du poisson : un avertissement bref, puis il tire
  G.prochain-=dt;
  if(G.surge>0){G.surge-=dt}
  else if(G.avert>0){G.avert-=dt;if(G.avert<=0){G.surge=.6+Math.random()*.6*G.diff;if(navigator.vibrate&&!G.calme)try{navigator.vibrate(40)}catch(x){}}}
  else if(G.prochain<=0){G.avert=.4;G.prochain=2+Math.random()*2/G.diff}
  const tire=G.surge>0?1:0;
  let d=(G.appui?34:-40)+tire*G.diff*40;
  if(G.avert>0&&G.appui)d+=6;
  G.tension=Math.max(0,Math.min(110,G.tension+d*dt));
  const dedans=G.tension>=G.zv[0]&&G.tension<=G.zv[1];
  if(G.appui){G.dist-=dt*(tire?5:14)*(dedans?1:.5)}
  else G.dist+=dt*(tire?2*G.diff:0);
  G.dist=Math.min(G.dist,G.restant+25);
  if(G.tension>G.zv[1])G.exces+=dt;else G.exces=Math.max(0,G.exces-dt*2);
  if(G.tension>=100||G.exces>1){rater("La ligne a cassé : trop de tension. Relâche quand le poisson tire !");return}
  if(G.tension<G.zv[0]){G.mou+=dt;if(G.mou>2.5){rater("Le poisson s'est décroché : la ligne était trop molle. Moulinet plus vite !");return}}else G.mou=0;
  if(G.dist<=0){G.phase="saut";G.tsaut=0;G.appui=false;son("or");return}
}
/* ---------- Graphismes (canvas) ---------- */

function chemin(x,px,py,w,h,r){x.beginPath();x.moveTo(px+r,py);x.arcTo(px+w,py,px+w,py+h,r);x.arcTo(px+w,py+h,px,py+h,r);x.arcTo(px,py+h,px,py,r);x.arcTo(px,py,px+w,py,r);x.closePath()}
function texte(x,s,px,py,taille,col,align="center"){x.font=`800 ${taille}px system-ui,sans-serif`;x.textAlign=align;x.lineJoin="round";x.lineWidth=taille>16?5:4;x.strokeStyle="rgba(4,14,32,.65)";x.strokeText(s,px,py);x.fillStyle=col;x.fillText(s,px,py)}
function dessPoisson(x,cx,cy,s,dir,col,al,wag){
  x.save();x.translate(cx,cy);x.scale(dir*s,s);x.globalAlpha=al;
  x.fillStyle=col;x.beginPath();x.moveTo(-26,0);x.bezierCurveTo(-14,-17,14,-17,29,0);x.bezierCurveTo(14,15,-14,15,-26,0);x.fill();
  x.save();x.translate(-24,0);x.rotate(wag);x.beginPath();x.moveTo(4,0);x.lineTo(-19,-13);x.quadraticCurveTo(-13,0,-19,13);x.closePath();x.fill();x.restore();
  x.fillStyle="rgba(255,255,255,.28)";x.beginPath();x.ellipse(3,6,18,5,0,0,7);x.fill();
  x.fillStyle="rgba(0,0,0,.2)";x.beginPath();x.moveTo(-8,-13);x.quadraticCurveTo(3,-27,13,-13);x.fill();
  x.strokeStyle="rgba(0,0,0,.25)";x.lineWidth=1.5;x.beginPath();x.arc(12,0,9,-1,1);x.stroke();
  x.fillStyle="#fff";x.beginPath();x.arc(20,-3,3.4,0,7);x.fill();x.fillStyle="#08142a";x.beginPath();x.arc(21,-3,1.7,0,7);x.fill();
  x.restore();
}
function fabriquerFond(){
  const c=document.createElement("canvas");c.width=PW;c.height=PH;const x=c.getContext("2d");
  let g=x.createLinearGradient(0,0,0,SURFACE);g.addColorStop(0,"#0d2150");g.addColorStop(.45,"#5a3d8c");g.addColorStop(.8,"#ff8f5e");g.addColorStop(1,"#ffd28a");x.fillStyle=g;x.fillRect(0,0,PW,SURFACE);
  for(let i=0;i<45;i++){x.fillStyle=`rgba(255,255,255,${.25+Math.random()*.6})`;x.fillRect(Math.random()*PW,Math.random()*95,1.4,1.4)}
  g=x.createRadialGradient(285,SURFACE-26,4,285,SURFACE-26,90);g.addColorStop(0,"rgba(255,235,170,.95)");g.addColorStop(.25,"rgba(255,190,110,.5)");g.addColorStop(1,"rgba(255,150,90,0)");x.fillStyle=g;x.fillRect(180,SURFACE-120,180,150);
  x.fillStyle="#fff1b8";x.beginPath();x.arc(285,SURFACE-26,23,0,7);x.fill();
  const mont=(cote,haut,couleur)=>{x.fillStyle=couleur;x.beginPath();x.moveTo(0,SURFACE);for(let i=0;i<=12;i++)x.lineTo(i*30,SURFACE-cote-Math.abs(Math.sin(i*1.7+haut))*haut);x.lineTo(PW,SURFACE);x.fill()};
  mont(18,40,"rgba(88,58,130,.75)");mont(6,26,"#2c2159");
  g=x.createLinearGradient(0,SURFACE,0,PH);g.addColorStop(0,"#3fa0c9");g.addColorStop(.3,"#1a6396");g.addColorStop(.7,"#0a2d52");g.addColorStop(1,"#040f20");x.fillStyle=g;x.fillRect(0,SURFACE,PW,PH-SURFACE);
  // fond marin : sable et rochers
  x.fillStyle="#1d3b4d";x.beginPath();x.moveTo(0,PH-84);for(let i=0;i<=12;i++)x.lineTo(i*30,PH-84+Math.sin(i*.9)*7);x.lineTo(PW,PH);x.lineTo(0,PH);x.fill();
  [[40,PH-78,22,12],[150,PH-72,30,14],[300,PH-80,26,13]].forEach(([px,py,rx,ry])=>{x.fillStyle="#13293a";x.beginPath();x.ellipse(px,py,rx,ry,0,0,7);x.fill();x.fillStyle="rgba(255,255,255,.07)";x.beginPath();x.ellipse(px-6,py-5,rx*.5,ry*.4,0,0,7);x.fill()});
  // ponton
  x.fillStyle="#7a5330";chemin(x,-6,SURFACE-5,92,13,3);x.fill();x.strokeStyle="rgba(0,0,0,.3)";x.lineWidth=1;for(let i=0;i<5;i++){x.beginPath();x.moveTo(i*18,SURFACE-5);x.lineTo(i*18,SURFACE+8);x.stroke()}
  x.fillStyle="#4d331c";x.fillRect(8,SURFACE+8,9,92);x.fillRect(62,SURFACE+8,9,92);x.fillStyle="rgba(120,200,160,.25)";x.fillRect(8,SURFACE+40,9,60);x.fillRect(62,SURFACE+40,9,60);
  x.fillStyle="#ffd36b";x.beginPath();x.arc(74,SURFACE-17,3.5,0,7);x.fill();x.fillStyle="#4d331c";x.fillRect(73,SURFACE-14,2,9);
  return c;
}
function dessAppat(x,bx,by,t){
  x.save();x.translate(bx,by);x.scale(1.3,1.3);
  x.fillStyle="rgba(255,255,255,.14)";x.beginPath();x.arc(0,0,9+Math.sin(t*5)*1.2,0,7);x.fill();
  x.strokeStyle="#cfd6df";x.lineWidth=1.5;x.beginPath();x.arc(1,5,4,-.3,Math.PI*.9);x.stroke();
  x.fillStyle="#ff7fa8";x.beginPath();x.ellipse(1,0,5.5,3.2,.5,0,7);x.fill();
  x.fillStyle="#ffc2d4";x.beginPath();x.ellipse(-1,-1,2.6,1.2,.5,0,7);x.fill();
  x.restore();
}
/* Le pêcheur : un pantin de papier découpé à la tête de la photo. Le haut du crâne s'ouvre comme un volet quand il parle,
   et tout bouge par à-coups, image par image. Renvoie la position de sa main (là où la canne est tenue). */
const IMG_TETE=new Image();IMG_TETE.src=TETE_PECHEUR;
function dessPecheur(x,t,plie,tendu,moulinet){
  const gx=34,gy=SURFACE-5,pas=Math.floor(t*8), saccade=pas%2;
  const parle=G.phase==="saut"||G.phase==="rate", surpris=G.phase==="touche";
  const ouvert=parle?(saccade?.8:.12):surpris?.95:(G.phase==="combat"&&G.surge>0?(saccade?.6:.2):G.phase==="charge"?.25:0);
  const contour=()=>{x.strokeStyle="#1b1b1b";x.lineWidth=1.4;x.stroke()};
  const piece=(a,b,w,h,c)=>{x.fillStyle=c;x.beginPath();x.rect(a,b,w,h);x.fill();contour()};
  x.save();x.translate(gx,gy+(parle&&saccade?-1.5:0));
  const pencher=-plie*.004+tendu*.05+(G.phase==="rate"?-.18:0);x.rotate(pencher);
  // seau
  x.save();x.translate(37,0);x.fillStyle="#7c8794";x.beginPath();x.moveTo(-8,-13);x.lineTo(10,-13);x.lineTo(8,0);x.lineTo(-6,0);x.closePath();x.fill();contour();x.restore();
  // bottes et jambes (rectangles plats)
  piece(-13,-6,10,6,"#2f5d3e");piece(2,-6,11,6,"#2f5d3e");piece(-10,-21,6,15,"#3b5b9c");piece(4,-21,6,15,"#3b5b9c");
  // corps
  piece(-12,-42,25,22,"#f2b52a");x.strokeStyle="#b97f10";x.lineWidth=1.2;x.beginPath();x.moveTo(1,-42);x.lineTo(1,-20);x.stroke();
  piece(-9,-34,7,6,"#e0a41c");piece(5,-34,7,6,"#e0a41c");
  // bras arrière qui se balance
  x.save();x.translate(-11,-39);x.rotate(.25+(saccade?.18:-.05)+(parle?(saccade?-.5:0):0));piece(-3,0,6,17,"#d89b17");x.fillStyle="#e8b48a";x.beginPath();x.arc(0,19,3.2,0,7);x.fill();contour();x.restore();
  // tête : photo détourée, coupée en deux au niveau de la bouche
  const T=46, cx=0, cy=-64+(saccade&&!parle?-1:0), dx=cx-T/2, dy=cy-T/2, coupe=dy+T*TETE_COUPE, haut=Math.max(0,ouvert), tx0=dx+T*TETE_X[0], tx1=dx+T*TETE_X[1];
  const prete=IMG_TETE.complete&&IMG_TETE.naturalWidth>0, W=IMG_TETE.naturalWidth||1, H=IMG_TETE.naturalHeight||1, cp=H*TETE_COUPE;
  const trait=(yy)=>{x.strokeStyle="#1b1b1b";x.lineWidth=1.3;x.beginPath();x.moveTo(tx0+1,yy);x.lineTo(tx1-1,yy);x.stroke()};
  if(haut>0){x.fillStyle="#5a1818";x.fillRect(tx0+2,coupe,tx1-tx0-4,haut*8+1)}
  // mâchoire (en bas)
  if(prete)x.drawImage(IMG_TETE,0,cp,W,H-cp,dx,coupe+haut*8,T,dy+T-coupe);
  if(haut>0)trait(coupe+haut*8+.6);
  // crâne (en haut), qui pivote autour du bord gauche de la coupe
  x.save();x.translate(tx0,coupe);x.rotate(-haut*.55);x.translate(-tx0,-coupe);
  if(prete)x.drawImage(IMG_TETE,0,0,W,cp,dx,dy,T,coupe-dy);
  if(haut>0)trait(coupe-.6);
  x.restore();
  // bras avant qui tient la canne
  const ang=-.5+tendu*.22-plie*.012+(saccade&&G.phase!=="rate"?.04:0), sx=11, sy=-38, L=19;
  x.save();x.translate(sx,sy);x.rotate(ang);piece(0,-3,L,6,"#f2b52a");x.fillStyle="#e8b48a";x.beginPath();x.arc(L+1,0,3.6,0,7);x.fill();contour();x.restore();
  const hx=sx+Math.cos(ang)*(L+1), hy=sy+Math.sin(ang)*(L+1);
  x.restore();
  const c=Math.cos(pencher),sn=Math.sin(pencher);
  return [gx+hx*c-hy*sn, gy+hx*sn+hy*c];
}
/* Bulle de bande dessinée au-dessus du pêcheur. */
function bulle(x,txt,py){
  x.font="800 14px system-ui,sans-serif";const w=Math.min(PW-30,x.measureText(txt).width+26),px=Math.max(12,Math.min(PW-w-12,24));
  x.fillStyle="#fff";x.strokeStyle="#111";x.lineWidth=2.4;chemin(x,px,py,w,32,12);x.fill();x.stroke();
  x.beginPath();x.moveTo(px+22,py+31);x.lineTo(46,py+52);x.lineTo(px+40,py+31);x.closePath();x.fillStyle="#fff";x.fill();x.beginPath();x.moveTo(px+22,py+31);x.lineTo(46,py+52);x.lineTo(px+40,py+31);x.stroke();
  x.fillStyle="#fff";x.fillRect(px+24,py+29,15,4);
  x.fillStyle="#111";x.textAlign="center";x.fillText(txt,px+w/2,py+21);
}
function eclabousser(px,py,n,force=1){for(let i=0;i<n;i++)G.eclab.push({x:px,y:py,vx:(Math.random()-.5)*90*force,vy:-(60+Math.random()*110)*force,vie:.7+Math.random()*.4})}
function dessinerPeche(){
  const c=$("#pcv");if(!c)return;const x=c.getContext("2d");
  const t=performance.now()/1000, dt=G.dtd||.016;
  if(!G.fond){G.fond=fabriquerFond();G.eclab=[];G.rides=[];G.bulles=[]}
  x.clearRect(0,0,PW,PH);x.drawImage(G.fond,0,0);
  // nuages
  x.fillStyle="rgba(255,205,190,.28)";[[30,62,.9],[170,92,.6],[250,44,1.1]].forEach(([b,py,v])=>{const cx=((b+t*6*v)%(PW+140))-70;
    [[0,0,30,8],[-16,3,20,6],[18,3,22,6]].forEach(([dx,dy,rx,ry])=>{x.beginPath();x.ellipse(cx+dx,py+dy,rx,ry,0,0,7);x.fill()})});
  // reflet du soleil
  for(let i=0;i<7;i++){x.fillStyle=`rgba(255,226,160,${.5-i*.06})`;const w=36-i*3+Math.sin(t*2+i)*4;x.fillRect(285-w/2,SURFACE+4+i*9,w,2)}
  // rayons de lumière sous l'eau
  for(let i=0;i<4;i++){const bx=70+i*80+Math.sin(t*.5+i)*14;x.fillStyle="rgba(190,235,255,.06)";x.beginPath();x.moveTo(bx,SURFACE);x.lineTo(bx+26,SURFACE);x.lineTo(bx+70,PH-90);x.lineTo(bx+20,PH-90);x.fill()}
  // zones
  const z=[[88,168],[168,255],[255,346]];
  PECHE_CFG.zones.forEach((zn,i)=>{x.fillStyle=`rgba(0,10,30,${.04+i*.1})`;x.fillRect(z[i][0],SURFACE,z[i][1]-z[i][0],PH-SURFACE-90);
    x.strokeStyle="rgba(255,255,255,.14)";x.setLineDash([4,5]);x.beginPath();x.moveTo(z[i][0],SURFACE+4);x.lineTo(z[i][0],PH-92);x.stroke();x.setLineDash([]);
    x.fillStyle="rgba(5,20,45,.45)";chemin(x,(z[i][0]+z[i][1])/2-24,SURFACE+14,48,17,8);x.fill();texte(x,zn.nom,(z[i][0]+z[i][1])/2,SURFACE+27,11,"#dff3ff")});
  // algues
  [[120,0],[205,1],[262,2],[330,3],[48,4]].forEach(([px,k])=>{x.strokeStyle=`rgba(${60+k*10},190,130,.75)`;x.lineWidth=4;x.lineCap="round";x.beginPath();x.moveTo(px,PH-78);
    for(let j=1;j<=5;j++)x.lineTo(px+Math.sin(t*1.4+k+j*.7)*(3+j*2),PH-78-j*13);x.stroke()});
  // les poissons du bassin
  G.poissons.forEach(f=>{
    if(f===G.pris)return;
    const s=TAILLES_RARETE[f.rar],col=COULEUR_RARETE[f.rar],vif=f.etat==="curieux"?2.2:1;
    if(f.rar==="legendaire"){x.fillStyle=`rgba(255,216,74,${.14+Math.sin(t*3+f.x)*.05})`;x.beginPath();x.arc(f.x,f.y,34*s,0,7);x.fill()}
    else if(f.rar==="epique"){x.fillStyle="rgba(185,140,255,.1)";x.beginPath();x.arc(f.x,f.y,28*s,0,7);x.fill()}
    dessPoisson(x,f.x,f.y,s,f.dir,col,.92,Math.sin(t*(5+Math.hypot(f.vx,f.vy)*.12)*vif+f.x)*.45);
    if(f.etat==="curieux")texte(x,"?",f.x,f.y-24*s,15,"#fff3a8");
  });
  // bulles
  if(Math.random()<.08)G.bulles.push({x:90+Math.random()*250,y:PH-90,r:1+Math.random()*2.5,v:18+Math.random()*25});
  G.bulles=G.bulles.filter(b=>{b.y-=b.v*dt;b.x+=Math.sin(b.y*.05)*.3;if(b.y<SURFACE)return false;x.strokeStyle="rgba(220,245,255,.5)";x.lineWidth=1;x.beginPath();x.arc(b.x,b.y,b.r,0,7);x.stroke();return true});
  // surface agitée
  x.strokeStyle="rgba(255,255,255,.7)";x.lineWidth=2;x.beginPath();for(let i=0;i<=PW;i+=6){const y=SURFACE+Math.sin(i*.05+t*2)*1.6;i?x.lineTo(i,y):x.moveTo(i,y)}x.stroke();
  x.fillStyle="rgba(255,255,255,.12)";x.beginPath();for(let i=0;i<=PW;i+=6)x.lineTo(i,SURFACE+3+Math.sin(i*.07+t*1.6)*2);x.lineTo(PW,SURFACE-1);x.lineTo(0,SURFACE-1);x.fill();
  // pêcheur
  const plie=G.phase==="charge"?G.charge*16:0, tendu=G.phase==="combat"?Math.min(1,G.tension/80):0;
  const bout=[BOUT[0]-plie+tendu*6,BOUT[1]-plie*.4+tendu*16+(G.phase==="touche"?5+Math.sin(t*40)*2:0)];
  const main=dessPecheur(x,t,plie,tendu,(G.phase==="appat"||G.phase==="combat")&&G.appui);
  x.strokeStyle="#c98d4a";x.lineWidth=3;x.lineCap="round";x.beginPath();x.moveTo(main[0],main[1]);x.quadraticCurveTo(76,BOUT[1]+34-plie,bout[0],bout[1]);x.stroke();
  x.strokeStyle="#7a5330";x.lineWidth=4.5;x.beginPath();x.moveTo(main[0]-6,main[1]+3);x.lineTo(main[0]+8,main[1]-4);x.stroke();
  x.fillStyle="#cfd6df";x.beginPath();x.arc(main[0]+4,main[1]+4,4.5,0,7);x.fill();x.fillStyle="#7d8896";x.beginPath();x.arc(main[0]+4,main[1]+4,1.8,0,7);x.fill();
  if(G.phase==="appat"||G.phase==="combat"){const a=G.appui?t*14:0;x.strokeStyle="#333";x.lineWidth=1.6;x.beginPath();x.moveTo(main[0]+4,main[1]+4);x.lineTo(main[0]+4+Math.cos(a)*6,main[1]+4+Math.sin(a)*6);x.stroke()}
  // appât
  let bx=G.x||BOUT[0], by=SURFACE+2, vis=true;
  if(G.phase==="attente"||G.phase==="charge")vis=false;
  if(G.phase==="vol"){const k=Math.min(1,G.vol);by=bout[1]+(SURFACE+2-bout[1])*k-Math.sin(k*Math.PI)*90}
  if((G.phase==="appat"||G.phase==="touche")&&G.bait){bx=G.bait.x;by=G.bait.y}
  if(G.phase==="combat"||G.phase==="saut"){const k=Math.max(0,Math.min(1,1-G.dist/Math.max(G.restant,1)));
    bx=G.hx+(124-G.hx)*k;by=G.hy+(SURFACE+14-G.hy)*Math.pow(k,.8)+(G.phase==="combat"&&G.surge>0&&!G.calme?Math.sin(t*40)*3:0)}
  G.pos=[bx,by];
  // aperçu de la portée pendant la charge
  if(G.phase==="charge"){const px=xCible(Math.max(.08,G.charge));x.strokeStyle="rgba(255,226,140,.9)";x.lineWidth=2;x.setLineDash([3,4]);x.beginPath();x.moveTo(px,SURFACE-34);x.lineTo(px,SURFACE+60);x.stroke();x.setLineDash([]);
    x.fillStyle="#ffd36b";x.beginPath();x.moveTo(px-7,SURFACE-42);x.lineTo(px+7,SURFACE-42);x.lineTo(px,SURFACE-31);x.fill()}
  // ronds dans l'eau
  G.rides=G.rides.filter(r=>{const a=(t-r.t0)/1.6;if(a>1)return false;x.strokeStyle=`rgba(255,255,255,${.6*(1-a)})`;x.lineWidth=1.5;x.beginPath();x.ellipse(r.x,SURFACE+3,6+a*26,2+a*6,0,0,7);x.stroke();return true});
  // ligne et appât
  if(vis&&G.phase!=="saut"){
    const tremble=(G.phase==="combat"&&G.surge>0&&!G.calme)?Math.sin(t*60)*2:0, cassante=G.phase==="combat"&&G.tension>G.zv[1];
    x.strokeStyle=cassante?"#ff6a5f":"rgba(255,255,255,.9)";x.lineWidth=cassante?2.2:1.4;x.beginPath();x.moveTo(bout[0],bout[1]);
    x.quadraticCurveTo((bout[0]+bx)/2,(bout[1]+by)/2+(1-tendu)*30+tremble,bx,by);x.stroke();
    dessAppat(x,bx,by,t);
    if(G.phase==="touche"){x.save();x.translate(bx,SURFACE-18);x.scale(1+Math.sin(t*20)*.1,1+Math.sin(t*20)*.1);texte(x,"!",0,0,34,"#ffd36b");x.restore()}
  }
  // poisson accroché
  if((G.phase==="touche"||G.phase==="combat")&&G.pris){
    const f=G.pris,s=TAILLES_RARETE[f.rar],sec=(G.surge>0&&!G.calme)||G.phase==="touche", w=sec?Math.sin(t*38)*(G.phase==="touche"?2.5:5):Math.sin(t*5)*2;
    if(G.surge>0){x.fillStyle="rgba(255,90,79,.18)";x.beginPath();x.arc(bx+24,by,40+Math.sin(t*20)*3,0,7);x.fill()}
    dessPoisson(x,bx+28*s+w,by+Math.abs(w)*.4,s,-1,COULEUR_RARETE[f.rar],.95,Math.sin(t*(sec?30:8))*.5);
    if(sec&&Math.random()<.4)G.bulles.push({x:bx+10,y:by,r:2+Math.random()*2,v:50});
  }
  // le poisson saute hors de l'eau
  if(G.phase==="saut"){const k=Math.min(1,G.tsaut/.9), px=bx-(bx-60)*k, py=SURFACE-Math.sin(k*Math.PI)*110-k*30;
    dessPoisson(x,px,py,TAILLES_RARETE[G.pris.rar]*1.1,-1,COULEUR_RARETE[G.pris.rar],1,Math.sin(t*30)*.6);
    if(!G.saute){G.saute=true;eclabousser(bx,SURFACE,22,1.3)}
    }
  // paroles du pêcheur
  if(G.phase==="saut")bulle(x,"Et un poisson pour Jocelyne !",34);
  if(G.phase==="rate")bulle(x,"Manquat !",34);
  // éclaboussures
  G.eclab=G.eclab.filter(p=>{p.vy+=260*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vie-=dt;if(p.vie<=0||p.y>SURFACE+4&&p.vy>0)return false;x.fillStyle=`rgba(235,250,255,${Math.min(1,p.vie*1.6)})`;x.beginPath();x.arc(p.x,p.y,2,0,7);x.fill();return true});
  // consignes
  if(G.phase==="attente"||G.phase==="charge")texte(x,"Plus tu appuies, plus ça part loin",PW/2,56,15,"#fff");
  if(G.phase==="appat"||G.phase==="touche")texte(x,"Ramène l'appât près d'un poisson",PW/2,56,14,"#fff");
  if(G.msgT>0&&G.msg&&G.phase!=="combat"&&G.phase!=="saut"&&G.phase!=="rate")texte(x,G.msg,PW/2,80,13,"#ffe9a8");
  // jauge de puissance et jauge de distance
  const barre=(py,k,degrade)=>{x.fillStyle="rgba(4,14,32,.6)";chemin(x,20,py,PW-40,22,11);x.fill();
    if(k>0.01){x.save();chemin(x,20,py,PW-40,22,11);x.clip();x.fillStyle=degrade;x.fillRect(20,py,(PW-40)*k,22);x.fillStyle="rgba(255,255,255,.25)";x.fillRect(20,py,(PW-40)*k,8);x.restore()}
    x.strokeStyle="rgba(255,255,255,.85)";x.lineWidth=2;chemin(x,20,py,PW-40,22,11);x.stroke()};
  if(G.phase==="charge"||G.phase==="attente"){
    const gg=x.createLinearGradient(20,0,PW-20,0);gg.addColorStop(0,"#5ad1a0");gg.addColorStop(.5,"#ffc247");gg.addColorStop(1,"#ff6a4f");
    barre(PH-56,G.charge||0,gg);x.strokeStyle="rgba(255,255,255,.5)";x.lineWidth=1;[.34,.67].forEach(k=>{x.beginPath();x.moveTo(20+(PW-40)*k,PH-56);x.lineTo(20+(PW-40)*k,PH-34);x.stroke()});
  }
  if((G.phase==="appat"||G.phase==="touche")&&G.temps!==undefined){
    const gt=x.createLinearGradient(20,0,PW-20,0);gt.addColorStop(0,"#ff8a5c");gt.addColorStop(1,"#ffd36b");
    barre(PH-56,Math.max(0,G.temps)/PECHE_CFG.appat.temps,gt);texte(x,Math.ceil(Math.max(0,G.temps))+" s",PW/2,PH-62,12,"#fff");
  }
  // combat : tension et distance
  if(G.phase==="combat"){
    const gx=PW-46,gy=64,gh=250,haut=v=>gy+gh-gh*v/100, [vb,vh]=G.zv, alerte=G.tension>vh;
    if(alerte){x.fillStyle=`rgba(255,70,60,${.25+Math.sin(t*18)*.15})`;chemin(x,gx-8,gy-8,40,gh+16,12);x.fill()}
    x.fillStyle="rgba(4,14,32,.65)";chemin(x,gx,gy,24,gh,10);x.fill();
    x.save();chemin(x,gx,gy,24,gh,10);x.clip();
    x.fillStyle="#d64a42";x.fillRect(gx,haut(100),24,haut(vh)-haut(100));x.fillStyle="#4cc48e";x.fillRect(gx,haut(vh),24,haut(vb)-haut(vh));x.fillStyle="#4a78d6";x.fillRect(gx,haut(vb),24,haut(0)-haut(vb));
    x.fillStyle="rgba(0,0,0,.35)";x.fillRect(gx,gy,24,haut(Math.min(100,G.tension))-gy);x.restore();
    x.strokeStyle="rgba(255,255,255,.9)";x.lineWidth=2;chemin(x,gx,gy,24,gh,10);x.stroke();
    const ny=haut(Math.min(100,G.tension));x.fillStyle="#fff";x.beginPath();x.moveTo(gx-4,ny);x.lineTo(gx-15,ny-8);x.lineTo(gx-15,ny+8);x.fill();x.fillRect(gx-4,ny-1.5,32,3);
    texte(x,"Casse",gx+12,gy-10,11,"#ffb4ac");texte(x,"Mou",gx+12,gy+gh+16,11,"#b4c8ff");
    const k=Math.max(0,Math.min(1,G.dist/Math.max(G.restant,1)));
    const gd=x.createLinearGradient(20,0,PW-20,0);gd.addColorStop(0,"#5bd0ff");gd.addColorStop(1,"#3b8dff");
    barre(PH-56,1-k,gd);dessPoisson(x,20+(PW-40)*(1-k)-2,PH-45,.42,1,COULEUR_RARETE[G.pris?G.pris.rar:"commune"],1,0);
    texte(x,Math.max(0,Math.ceil(G.dist))+" m",PW/2,PH-62,12,"#fff");
    if(G.surge>0)texte(x,"Il tire ! Relâche !",PW/2-16,60,22,"#ff6a5f");
    else if(G.avert>0)texte(x,"Attention…",PW/2-16,60,22,"#ffd36b");
    else if(G.mou>.2)texte(x,"Ligne molle : moulinet !",PW/2-16,60,15,"#a9c4ff");
  }
}
function quitterPeche(){if(G){G.fini=true;G.boucle=false;G=null}$("#nav").hidden=false;aller("defis")}
document.addEventListener("DOMContentLoaded",()=>Object.assign(ACTIONS,{
  lancerPeche:()=>lancerPeche(), quitterPeche:()=>quitterPeche()
}));

/* Aquarium personnel : un bassin animé avec les cartes préférées.
   Aucune récompense : c'est un coin de collectionneur, pas une source d'or. */
"use strict";
const AQ={
  max:10,
  fonds:{lagon:["Lagon","#7fe3ff","#1b86c9","#0a3d78"],abysses:["Abysses","#173a78","#0b1e4a","#030a1f"],corail:["Corail","#ffd0a8","#ff7f8e","#6a2a6e"],nuit:["Nuit","#5a4fb0","#2a2670","#0c0b2b"]},
  largeur:{commune:92,rare:70,epique:54,legendaire:40},   // plus rare = plus petit
  zone:{commune:[.55,.95],rare:[.3,.8],epique:[.15,.6],legendaire:[.05,.4]}, // part de la hauteur (0 = surface)
  vitesse:{commune:34,rare:44,epique:56,legendaire:70}
};
VUES.aquarium=["Aquarium",()=>ecranAquarium(),true]; // écran caché de la barre de navigation
const aquariumActif=()=>S.reglages.aquarium!==false;
function etatAq(){
  const a=S.aquarium=S.aquarium||{};
  if(!a.nom)a.nom="Mon aquarium";if(!AQ.fonds[a.fond])a.fond="lagon";
  a.ids=(a.ids||[]).filter(id=>S.cartes[id]).slice(0,AQ.max);
  return a;
}
let AQE=null; // scène en cours

function ecranAquarium(){
  if(!aquariumActif()){aller("collection");return}
  const a=etatAq(), f=AQ.fonds[a.fond];
  $("#nav").hidden=false;
  $("#vue").innerHTML=`<h1>${esc(a.nom)}</h1>
  <div id="aq" class="aq" style="--h1:${f[1]};--h2:${f[2]};--h3:${f[3]}">
    <div class="aq-lumiere"></div><div class="aq-bulles">${[...Array(9)].map((_,i)=>`<i style="--x:${8+i*10.5}%;--d:${5+i%4*2}s;--t:${i*.9}s;--s:${6+i%3*4}px"></i>`).join("")}</div>
    <div class="aq-algues"><i style="--x:6%;--h:70px"></i><i style="--x:14%;--h:46px"></i><i style="--x:84%;--h:82px"></i><i style="--x:93%;--h:52px"></i></div>
    <div class="aq-sable"></div><div id="aqPoissons"></div>
    ${a.ids.length?"":`<p class="aq-vide">Ton bassin est vide.<br>Choisis des cartes pour les voir nager.</p>`}
  </div>
  <p class="mini" style="text-align:center">${a.ids.length} / ${AQ.max} poissons · touche un poisson pour voir sa carte</p>
  <div class="pile"><button class="primaire large" data-act="aqChoisir">Choisir mes poissons</button>
  <div class="pile rangee"><button data-act="aqFond">Fond : ${f[0]}</button><button data-act="aqNom">Renommer</button></div>
  <button class="quitter" data-act="aller" data-v="collection">Retour à la collection</button></div>`;
  demarrerAquarium();
}

function demarrerAquarium(){
  arreterAquarium();
  const cuve=$("#aq"), conteneur=$("#aqPoissons");if(!cuve)return;
  const a=etatAq(), W=()=>cuve.clientWidth, H=()=>cuve.clientHeight, lent=animationsReduites()?.35:1;
  const poissons=a.ids.map(id=>{
    const an=carteParId.get(id), c=S.cartes[id], w=AQ.largeur[an.rarete]||70, z=AQ.zone[an.rarete]||[.2,.8];
    const el=document.createElement("button");el.className=`aq-p r-${an.rarete}`;el.dataset.act="carte";el.dataset.id=id;el.setAttribute("aria-label",an.nom);
    el.style.setProperty("--w",w+"px");
    el.innerHTML=`<span class="aq-flip"><span class="aq-queue"></span><span class="aq-corps img ${c.effet?"fx-"+c.effet:""}" data-wiki="${esc(an.wiki)}">${ICONES.poisson}</span></span>`;
    conteneur.appendChild(el);
    const p={el,flip:el.firstChild,w,h:w*.64,z,v:AQ.vitesse[an.rarete]||40,x:Math.random()*Math.max(1,W()-w),y:H()*(z[0]+Math.random()*(z[1]-z[0])),vx:0,vy:0,tx:0,ty:0,dir:1,ph:Math.random()*6,chg:0};
    return p;
  });
  chargerImages(conteneur);
  const cible=p=>{p.tx=Math.random()*Math.max(1,W()-p.w);p.ty=Math.max(0,H()*(p.z[0]+Math.random()*(p.z[1]-p.z[0]))-p.h/2);p.chg=3+Math.random()*4};
  poissons.forEach(cible);
  let dernier=performance.now();
  cuve.onpointerdown=e=>{
    if(animationsReduites()||e.target.closest(".aq-p"))return;
    const r=cuve.getBoundingClientRect(), px=e.clientX-r.left, py=e.clientY-r.top;
    poissons.forEach(p=>{const dx=p.x+p.w/2-px, dy=p.y+p.h/2-py, d=Math.hypot(dx,dy);
      if(d<160){const k=(1-d/160)*260/(d||1);p.vx+=dx*k/60;p.vy+=dy*k/60;p.chg=1.5;p.tx=Math.min(Math.max(0,p.x+dx*3),W()-p.w);p.ty=Math.min(Math.max(0,p.y+dy*2),H()-p.h-30)}});
  };
  const boucle=t=>{
    if(!document.body.contains(cuve)){AQE=null;return}
    const dt=Math.min(.05,(t-dernier)/1000);dernier=t;
    poissons.forEach(p=>{
      p.chg-=dt;if(p.chg<=0)cible(p);
      const dx=p.tx-p.x, dy=p.ty-p.y, d=Math.hypot(dx,dy)||1, vit=p.v*lent;
      p.vx+=(dx/d*vit-p.vx)*Math.min(1,dt*1.6);p.vy+=(dy/d*vit*.5-p.vy)*Math.min(1,dt*1.6);
      poissons.forEach(o=>{if(o===p)return;const ex=p.x-o.x, ey=p.y-o.y, dd=Math.hypot(ex,ey);if(dd>0&&dd<(p.w+o.w)*.55){p.vx+=ex/dd*40*dt;p.vy+=ey/dd*40*dt}});
      p.x+=p.vx*dt;p.y+=p.vy*dt;
      p.x=Math.min(Math.max(0,p.x),Math.max(0,W()-p.w));p.y=Math.min(Math.max(0,p.y),Math.max(0,H()-p.h-26));
      if(Math.abs(p.vx)>6)p.dir=p.vx>0?1:-1;
      const onde=animationsReduites()?0:Math.sin(t/420+p.ph)*3;
      p.el.style.transform=`translate(${p.x.toFixed(1)}px,${(p.y+onde).toFixed(1)}px)`;
      p.flip.style.transform=`scaleX(${p.dir}) rotate(${Math.max(-.35,Math.min(.35,p.vy/90))*p.dir}rad)`;
    });
    AQE.raf=requestAnimationFrame(boucle);
  };
  AQE={cuve,poissons};AQE.raf=requestAnimationFrame(boucle);
}
function arreterAquarium(){if(AQE){cancelAnimationFrame(AQE.raf);AQE=null}}

/* Choix des poissons : cartes possédées, les plus rares et les plus fusionnées d'abord */
function choisirPoissonsAq(){
  const a=etatAq(), O=ORDRE.slice().reverse();
  const L=ANIMAUX.filter(x=>S.cartes[x.id]).sort((x,y)=>O.indexOf(x.rarete)-O.indexOf(y.rarete)||S.cartes[y.id].effets.length-S.cartes[x.id].effets.length||x.nom.localeCompare(y.nom,"fr"));
  if(!L.length){modal(`<h2>Pas encore de carte</h2><p>Ouvre un booster ou passe à la boutique : tes cartes pourront ensuite nager ici.</p><div class="pile"><button data-act="fermer" class="primaire">Fermer</button></div>`);return}
  modal(`<h2>Mes poissons <span id="aqNb">${a.ids.length}</span> / ${AQ.max}</h2><p class="mini">Touche une carte pour la mettre dans le bassin ou l'en retirer.</p>
  <div class="grille aq-choix">${L.map(x=>htmlCarte(x,{action:"aqToggle",extra:a.ids.includes(x.id)?"choisie":""})).join("")}</div>
  <div class="pile"><button class="primaire" data-act="aqFini">Valider</button></div>`);
  chargerImages(document);
}
document.addEventListener("DOMContentLoaded",()=>{
  Object.assign(ACTIONS,{
    aquarium:()=>{aller("aquarium")},
    aqChoisir:()=>choisirPoissonsAq(),
    aqToggle:b=>{const a=etatAq(), id=b.dataset.id, i=a.ids.indexOf(id);
      if(i>=0){a.ids.splice(i,1);b.classList.remove("choisie")}
      else if(a.ids.length>=AQ.max){toast("Bassin plein : "+AQ.max+" poissons au maximum");return}
      else{a.ids.push(id);b.classList.add("choisie")}
      sauver();const n=$("#aqNb");if(n)n.textContent=a.ids.length},
    aqFini:()=>{fermer();ecranAquarium()},
    aqFond:()=>{const a=etatAq(), k=Object.keys(AQ.fonds);a.fond=k[(k.indexOf(a.fond)+1)%k.length];sauver();ecranAquarium()},
    aqNom:()=>{const a=etatAq(), n=prompt("Nom de ton aquarium",a.nom);if(n&&n.trim()){a.nom=n.trim().slice(0,28);sauver();ecranAquarium()}}
  });
});

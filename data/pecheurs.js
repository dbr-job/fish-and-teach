/* Les rivaux : une figure célèbre par matière, en portraits vectoriels (SVG) dessinés pour le jeu,
   style affiche gravée : quatre tons par personnage, lumière latérale, hachures.
   Ce sont des interprétations (aucun portrait fidèle de Pythagore n'est connu, par exemple).
   Les bulles ne font pas parler ces personnes : elles donnent des repères « Le savais-tu ? ».
   Pour utiliser votre propre image carrée : ajoutez image:"img/moliere.png" au personnage. */
(()=>{
const p=(d,f,x="")=>`<path d="${d}" fill="${f}" ${x}/>`;
const l=(d,c,w=1.5,x="")=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const c=(x,y,r,f,z="")=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${z}/>`;
const t=(x,y,txt,s,f,z="")=>`<text x="${x}" y="${y}" font-size="${s}" font-family="Georgia,serif" text-anchor="middle" fill="${f}" ${z}>${txt}</text>`;
const op=v=>`opacity="${v}"`;
/* Mèches effilées : [x1,y1, cx,cy, x2,y2, largeur] */
const m=(liste,f,x="")=>liste.map(([a,b,u,v,d,e,w=4])=>p(`M${a} ${b}Q${u} ${v} ${d} ${e}Q${u+w} ${v+w*.45} ${a} ${b}Z`,f,x)).join("");

const VISAGES={
  ovale:"M71 74C71 52 83 43 100 43C117 43 129 52 129 74L128 93L123 109L111 123L104 128H95L88 123L77 109L72 93Z",
  long:"M72 72C72 50 84 42 100 42C116 42 128 50 128 72L127 96L122 113L111 129L104 134H95L88 129L78 113L73 96Z",
  large:"M70 74C70 52 83 43 100 43C117 43 130 52 130 74L130 96L126 112L113 124L105 127H95L87 124L74 112L70 96Z",
  fin:"M73 76C73 53 85 44 100 44C115 44 127 53 127 76L125 94C121 108 110 123 100 125C90 123 79 108 75 94Z"};

function tete(id,P,o){
  const forme=VISAGES[o.visage||"ovale"], f=o.femme;
  /* regard : orbite en creux, paupière lourde, iris à demi couvert */
  const oeil=(x,s)=>p(`M${x-8} 86.5Q${x} 81.5 ${x+8} 86Q${x+1} 90.5 ${x-8} 86.5Z`,s<0?P.hi:P.mid,op(s<0?.9:.75))
    +c(x+.8,85.8,2.9,P.ink)+c(x-.2,85,.75,P.hi)
    +p(`M${x-10} 86.8Q${x-1} 79.4 ${x+9.5} 84.8L${x+9} 86.3Q${x-1} 82.6 ${x-10} 86.8Z`,P.ink)
    +(f?l(`M${x+s*8} 84.6L${x+s*12.5} 82.5`,P.ink,1.6):"")
    +l(`M${x-5} 90Q${x+1} 91.6 ${x+6} 89.4`,P.deep,.9,op(.75))
    +l(`M${x-8} 80.6Q${x} 77.6 ${x+8} 80.2`,P.deep,1,op(.6));
  const b=o.sourcil??1;
  const sourcils=f?p("M76 78.5Q85 72.5 96 76.5L95.6 78Q85 75.4 76 78.5Z",P.ink,op(.9))+p("M124 78.5Q115 72.5 104 76.5L104.4 78Q115 75.4 124 78.5Z",P.ink)
    :p(`M74.5 ${79-b}Q84 ${72.5-b} 97 ${78.5}L96 ${81+b*.6}Q85 ${77} 74.5 ${79-b}Z`,o.poil||P.ink)+p(`M125.500 ${79-b}Q116 ${72.5-b} 103 ${78.5}L104 ${81+b*.6}Q115 ${77} 125.500 ${79-b}Z`,o.poil2||o.poil||P.ink);
  const levre=o.levre||"#6e2a30", levre2=o.levre2||"#a4595a";
  const bouche=f?p("M90 112.5Q95 108.8 98.5 110.6L100 110L101.5 110.600Q105 108.800 110 112.500Q100 114.5 90 112.500Z",levre)+p("M91 113Q100 114.5 109 113Q105 119.500 100 119.500Q95 119.500 91 113Z",levre2)+l("M90 112.600Q100 114.600 110 112.600",P.ink,1.1)
    :p("M88.500 113.800Q94 110.800 98.500 112L100 111.600L101.500 112Q106 110.800 112 113.600Q100 115.600 88.500 113.800Z",levre)+l("M88.500 114Q100 115.400 112 113.800",P.ink,1.5)+p("M93.500 119.500Q100 121.500 107 119.300Q101 124 93.500 119.500Z",levre,op(.75));
  return `<defs><clipPath id="v-${id}"><path d="${forme}"/></clipPath></defs>
  ${p(f?"M89 108H111L113 150H87Z":"M85 106H115L119 150H81Z",P.mid)}${p(f?"M89 112Q101 134 112 116L113 150H103Z":"M85 112Q101 140 116 116L119 150H104Z",P.deep)}
  ${p("M72 82Q64 80 65 92Q67 104 75 104Z",P.mid)}${p("M128 82Q136 80 135 92Q133 104 125 104Z",P.deep)}
  ${p(forme,P.hi)}
  <g clip-path="url(#v-${id})">
    ${p("M107 38L110 62L104 75L103.500 91L109 103L103.500 108L113 112L107.500 121L108 140H142V38Z",P.mid)}
    ${f?"":p("M111 91L124 93L113.500 104Z",P.hi,op(.92))}
    ${p("M131 38L121 62L125 80L124.500 100L116 116L104 134H142V38Z",P.deep,op(f?.55:.92))}
    ${p("M74 78.500L97.500 76.500L96 84Q86 79 76 85.500Z",P.mid,op(.8))}
    ${p("M102.500 76.500L127 78.500L125 87Q115 79 104 85Z",P.deep,op(.8))}
    ${f?"":p("M70 94L79 106L90 117L82 117.500L73 108Z",P.mid,op(.75))}
    <rect x="102" y="40" width="40" height="100" fill="url(#t-${id})" opacity=".35"/>
  </g>
  ${oeil(86,-1)}${oeil(114,1)}${sourcils}
  ${l("M97.500 81L96.800 93",P.mid,1.2,op(.7))}
  ${p("M101.500 83L104 99L109 103.500L104.500 105.500L102 101Z",P.deep,op(f?.4:.75))}
  ${p("M90.500 103Q93 99.500 95.500 103Q98 102 100 105.500Q103 103 105.500 104Q109 101 110.500 104.500Q107 108 104 106.500Q100 109 96.500 106.500Q92.500 107.500 90.500 103Z",o.nez||"#6e3230",op(f?.65:.9))}
  ${o.rides?l("M83 62Q97 58 108 61M86 69Q98 66 110 68M92 104Q87 108 86 116M110 104Q115 108 116 115M73 88l6 4M74 93l5 1",P.deep,1,op(.7))+l("M98.500 72L99.500 79M103 72L102.500 78",P.deep,1.1):""}
  ${bouche}`;
}
function portrait(id,P,o){
  return `<svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs><pattern id="t-${id}" width="3.600" height="3.600" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect width="1.200" height="3.600" fill="${P.ink}"/></pattern>
<pattern id="d-${id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(25)"><circle cx="3" cy="3" r="1.300" fill="${P.acc}"/></pattern>
<linearGradient id="g-${id}" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".62" stop-color="#000"/></linearGradient>
<mask id="k-${id}"><rect width="200" height="200" fill="url(#g-${id})"/></mask></defs>
<rect width="200" height="200" fill="${P.ink}"/>
${c(78,84,82,P.deep)}${p("M0 150L200 38V92L0 200Z",P.mid,op(.2))}
<rect width="200" height="200" fill="url(#d-${id})" mask="url(#k-${id})" opacity=".5"/>
${o.decor||""}${o.arriere||""}
${p("M8 202L18 172L40 156L76 144L85 134H115L124 144L162 156L184 172L194 202Z",o.habit||P.ink)}
${p("M18 172L40 156L76 144L66 162L38 172L26 202H8Z",P.mid,op(.45))}
${l("M115 135L124 144L162 156L184 172L193 200",P.acc,2)}
${o.col||""}
${tete(id,P,o)}
${o.avant||""}
${o.rim?l(o.rim,P.acc,1.8):l("M126.500 60Q129 67 129 76",P.acc,1.4,op(.9))}
${o.objet||""}
</svg>`;
}
const pal=(ink,deep,mid,hi,acc)=>({ink,deep,mid,hi,acc});
const D={};

/* Molière */
{const P=pal("#15060d","#561428","#a8484c","#f0d3b4","#ff6f7d");
D.francais=[P,{poil:"#2a0d12",
 decor:l("M170 0Q148 56 176 104Q196 140 172 200M188 0Q172 60 194 108",P.mid,3,op(.7))+l("M156 0Q134 50 158 96",P.deep,6),
 arriere:p("M100 28C74 26 58 42 58 60C44 70 52 84 45 96C36 108 52 118 43 132C36 148 56 150 52 166C66 174 80 166 82 150L118 150C122 168 142 176 152 164C146 150 166 144 156 130C148 116 166 106 154 94C148 82 158 68 142 60C142 40 124 28 100 28Z",P.ink),
 col:p("M78 136L100 146L122 136L132 176L104 168L100 153L96 168L68 176Z",P.hi)+p("M100 146L122 136L132 176L104 168Z",P.mid)+l("M100 153V170",P.deep,1.5),
 avant:p("M70 90C64 54 80 38 101 38C126 38 138 56 130 90C126 70 118 58 106 55L101 48C94 60 78 62 70 90Z",P.ink)
  +m([[100,40,70,46,66,84,5],[96,44,76,56,74,70,3],[62,60,46,80,60,98,5],[52,96,40,118,58,130,5],[56,128,42,146,62,160,5],[72,100,60,116,70,138,4],[66,48,52,56,52,72,3]],P.mid)
  +m([[104,40,134,48,134,82,4],[142,66,158,84,144,100,3],[146,100,162,118,146,134,3],[132,104,142,122,132,140,3],[148,134,160,150,142,160,3]],P.deep)
  +p("M99 108.500Q91 106 83 113.500Q92 111 100 111.500Q108 111 117 113.500Q109 106 101 108.500Z",P.ink)+p("M97.500 120H102.500L100 127Z",P.ink),
 objet:p("M14 200Q14 154 54 112Q52 148 34 176L28 200Z",P.hi)+m([[18,192,18,158,52,115,9]],P.mid)+l("M16 200L50 122",P.deep,1.5)}]}

/* Pythagore */
{const P=pal("#040c20","#12336a","#4a76ab","#dcecf6","#6cc4ff");
D.maths=[P,{rides:true,nez:"#1c3f70",levre:"#1c3f70",levre2:"#6c8fb8",poil:P.hi,poil2:P.mid,sourcil:1,
 decor:`<g fill="none" stroke="${P.acc}" stroke-width="1.200" opacity=".7"><path d="M22 90V50L70 90Z"/><path d="M22 90v22h48V90M22 50H-6v40h28M22 50L54 12L102 52L70 90"/><path d="M22 84h6v6"/><circle cx="166" cy="62" r="25"/><path d="M166 37V87M141 62H191M148 44L184 80"/></g>`+t(166,22,"a² + b² = c²",11,P.hi),
 habit:P.mid,col:p("M52 152L96 202H156L170 178L142 152L124 144L100 176L76 144Z",P.hi,op(.85))+p("M100 176L124 144L170 164L140 202H112Z",P.deep,op(.75))+l("M60 154L104 202M72 148L110 196M130 150L112 196M148 158L128 202",P.ink,1.3,op(.7)),
 avant:p("M71 84C64 78 62 64 72 54C70 66 75 70 76 74Z",P.hi)+p("M129 84C136 78 138 64 128 54C130 66 125 70 124 74Z",P.mid)+l("M76 53Q100 45 124 53",P.acc,3)+m([[84,50,92,45,108,47,2]],P.hi)
  +p("M73 96L77 116L74 132L83 148L82 162L92 168L100 188L108 168L118 162L117 148L126 132L123 116L127 96L119 112L111 108L100 111L89 108L81 112Z",P.hi)
  +p("M100 118L112 112L123 108L127 96L123 116L126 132L117 148L118 162L108 168L100 188L103 156Z",P.mid)
  +m([[84,120,78,142,90,160,4],[92,122,88,150,98,172,4],[100,124,96,146,100,164,3],[78,106,76,122,82,138,3]],P.mid)
  +m([[112,122,122,142,108,160,4],[108,128,112,150,102,176,3],[121,114,124,126,118,142,3]],P.deep)
  +p("M99 108C90 104 83 108 78 122C88 113 94 113 100 114C106 113 112 113 122 122C117 108 110 104 101 108Z",P.hi)+l("M100 111C106 110 113 112 118 117",P.mid,2),
 objet:l("M170 202L156 136M170 202L192 142",P.acc,4)+c(173,132,6,"none",`stroke="${P.acc}" stroke-width="3"`)+l("M156 136L171 133M176 134L192 142",P.acc,3)}]}

/* Napoléon */
{const P=pal("#060914","#1c2c55","#6a6482","#eed2b2","#ffbd4a");
D.histoire=[pal(P.ink,P.deep,"#9a6a66",P.hi,P.acc),{visage:"large",poil:"#1d1210",sourcil:2.2,
 decor:`<g opacity=".8">`+p("M12 0H50V78L40 70L31 78L21 70L12 78Z","#26488f")+p("M25 0H37V74L31 78L25 74Z","#c9c0b0")+p("M37 0H50V78L40 70L37 72Z","#8e2634")+`</g>`+l("M154 120L196 92M162 134L200 108M170 148L200 128",P.acc,1.2,op(.55)),
 habit:"#101a38",col:p("M76 144L100 166L124 144L134 202H66Z","#e6d9c4")+p("M100 166L124 144L134 202H104Z","#a89a8c")+p("M76 140L96 202H64L60 156ZM124 140L104 202H136L140 156Z","#0b1228")+p("M80 128L99 148L85 160L69 140Z","#8e2634")+p("M120 128L101 148L115 160L131 140Z","#5c1622")+[170,184,198].map(y=>c(77,y,2.8,P.acc)+c(123,y,2.8,"#a9741f")).join("")+p("M14 174L26 154L58 148L65 163L38 168L22 186Z",P.acc)+p("M186 174L174 154L142 148L135 163L162 168L178 186Z","#a9741f")+l("M20 183l-4 17M28 176l-2 22M37 171l-1 20M180 183l4 17M172 176l2 22M163 171l1 20","#a9741f",2.2),
 avant:p("M71 86C68 70 70 60 76 56H124C132 62 132 72 129 86L124 70L112 66L106 74L104 66L96 79L97 67L87 70L83 77L82 68L75 72Z","#1d1210")+m([[108,64,100,66,96,80,5],[88,64,78,68,74,86,4]],"#1d1210")
  +p("M70 66Q100 58 130 66L129 73Q100 65 71 73Z",P.ink,op(.5))
  +p("M22 66C34 46 54 44 68 36C78 16 90 12 100 12C112 12 124 18 134 36C148 44 168 46 178 66C160 56 146 57 132 61Q100 68 68 61C54 57 40 56 22 66Z",P.ink)
  +p("M100 12C112 12 124 18 134 36C148 44 168 46 178 66C160 56 146 57 132 61Q116 64 104 65Z","#141c34")+l("M22 66C40 56 54 57 68 61Q100 68 132 61C146 57 160 56 178 66",P.acc,2.4)+l("M100 14C112 14 124 20 133 37C146 45 164 48 176 63",P.acc,1)
  +c(124,38,9,"#26488f")+c(124,38,5.6,"#c9c0b0")+c(124,38,2.6,"#8e2634"),
 rim:"M128.800 78L129.500 92"}]}

/* Marco Polo */
{const P=pal("#03161a","#0d4a4c","#96644a","#e8c39a","#3fe0c0");
D.geo=[P,{poil:"#241006",sourcil:1.6,
 decor:`<g transform="translate(166 54)" stroke="${P.acc}" fill="none" stroke-width="1" opacity=".8"><circle r="28"/><circle r="20"/><path d="M0-40L6-6L40 0L6 6L0 40L-6 6L-40 0L-6-6Z"/><path d="M-20-20L20 20M20-20L-20 20"/></g><path d="M0 0L6-6L0-40Z" transform="translate(166 54)" fill="${P.acc}" opacity=".6"/>`+l("M6 40Q36 24 40 52T26 92Q10 112 20 140","#e8c39a",1.6,'stroke-dasharray="4 5" opacity=".7"')+l("M15 135l10 10M25 135l-10 10",P.hi,2),
 arriere:p("M70 64C54 90 62 116 56 134L82 138L118 138L144 134C138 116 146 90 130 64Z","#241006"),
 habit:"#2c1a12",col:p("M56 150Q76 140 85 134L100 156L115 134Q124 140 144 150L134 170L100 184L66 170Z","#7a5438")+m([[62,150,70,164,66,172],[72,152,80,170,78,180],[84,156,92,172,90,184],[110,158,112,174,118,180],[124,150,130,164,134,170]],"#c79a6a")+l("M50 170L128 202","#120906",8)+l("M50 168L128 200",P.deep,2),
 avant:p("M69 84C66 66 72 56 78 56H122C130 62 134 72 131 84L124 68Q108 62 98 70Q86 74 76 70Z","#241006")+m([[72,74,64,96,72,116,4],[128,74,136,96,128,116,3]],P.deep)
  +p("M68 58C60 36 76 18 104 18C130 18 146 34 138 60Q104 46 68 58Z","#7d2a22")+p("M112 20C136 24 146 38 138 60C150 62 160 84 152 102C146 80 136 70 128 62Q124 40 112 20Z","#4a1712")+m([[74,46,84,24,112,22,5]],"#b54a36")
  +p("M63 66Q100 48 140 66L139 53Q104 38 64 53Z","#3a2417")+m([[68,62,70,52,76,50,2],[80,57,83,48,90,46,2],[95,54,99,45,105,45,2],[110,54,115,47,121,49,2],[124,58,130,52,136,56,2]],"#b08454")
  +p("M73 98L76 114L86 128L100 135L114 128L124 114L127 98L119 112L111 109L100 111.500L89 109L81 112Z","#241006")+m([[80,112,84,124,96,132,3],[90,114,92,124,100,132,3]],"#6a3a1e")+p("M99 108C92 105 87 108 82 117C90 112 96 112 100 112.500C104 112 110 112 118 117C113 108 108 105 101 108Z","#241006")+l("M92 115.500Q100 117 108 115.500",P.mid,1.6),
 objet:p("M134 170L180 156L190 188L144 202Z","#d9bd8a")+p("M180 156L190 188L194 186L185 154Z","#8d7144")+l("M142 174L176 164M145 182L164 176M148 190L180 180","#6b4a28",1.3)}]}

/* Olympe de Gouges */
{const P=pal("#0e0820","#33205f","#b07a8e","#f6dccc","#b99bff");
D.emc=[P,{femme:true,visage:"fin",
 decor:`<g stroke="${P.acc}" stroke-width="1.300" fill="none" opacity=".65"><path d="M34 22V100M16 36L52 36M16 36L5 66H27ZM52 36L41 66H63ZM22 100H46"/><path d="M5 66Q16 78 27 66M41 66Q52 78 63 66"/></g>`+t(170,66,"§",54,P.acc,op(.5)),
 arriere:p("M100 20C72 18 56 38 58 56C42 66 46 86 52 92C40 106 50 120 56 124C50 140 62 156 78 152L86 120H114L122 152C140 156 152 138 144 124C156 112 156 98 146 90C158 76 150 62 142 56C144 36 128 20 100 20Z","#241238"),
 habit:"#251648",col:p("M73 142L100 150L127 142L150 168Q126 170 100 194Q74 170 50 168Z","#efe4ea")+p("M100 150L127 142L150 168Q126 170 100 194Z","#a894b4")+l("M74 148L100 190L126 148M84 146L100 172L116 146",P.deep,1.1,op(.7))+c(124,172,9,"#26488f")+c(124,172,5.6,"#e6ddd0")+c(124,172,2.6,"#8e2634"),
 avant:p("M70 86C64 50 82 40 100 40C118 40 136 50 130 86C128 70 122 60 112 56C102 66 82 62 70 86Z","#241238")+p("M66 54Q98 30 135 55L134 63Q100 40 67 62Z",P.acc)+p("M100 36Q122 40 135 55L134 63Q120 50 100 46Z","#6c52b0")
  +m([[96,28,70,32,62,56,6],[88,34,64,56,70,84,3],[58,62,46,82,58,94,5],[54,96,44,114,60,122,5],[60,124,52,142,72,150,4],[74,92,62,108,72,134,5],[106,48,90,64,74,68,4]],"#7a5278")
  +m([[110,26,136,34,138,52,4],[142,64,156,80,144,92,3],[144,96,156,114,140,124,3],[128,92,138,112,128,136,4]],"#4a2c58")
  +c(70,108,2.6,P.hi)+c(130,108,2.6,P.mid)+l("M88 134Q100 141 112 134",P.ink,3)+p("M100 138.500L103 143L100 147.500L97 143Z",P.acc),
 rim:"M127.500 76L126.500 88",
 objet:`<g transform="rotate(-9 36 172)">`+p("M10 142H60V202H10Z","#e4d6c4")+p("M10 142H60V150H10Z","#b4a290")+t(35,163,"Droits",12,"#33205f",'font-weight="700"')+l("M17 173h36M17 180h36M17 187h26M17 194h32","#6a5878",1.2)+`</g>`}]}

/* Darwin */
{const P=pal("#07140d","#1f4228","#99755c","#e6cbaa","#92e070");
D.svt=[P,{rides:true,visage:"long",poil:"#e9e6da",poil2:"#a3a594",sourcil:2.6,
 decor:`<g fill="none" stroke="${P.acc}" stroke-width="1.100" opacity=".65"><path d="M0 26Q34 14 52 52Q18 62 0 26ZM2 28L50 51M14 32l3 12M24 36l5 14M35 42l5 12"/><path d="M0 92Q30 82 48 110Q18 124 0 92ZM2 94L46 110M14 98l2 12M26 102l4 13"/><path d="M164 112Q164 90 164 72M164 96L146 80L138 58M146 80L134 74M164 84L182 64L180 44M182 64L196 58M164 72L156 48L162 28M156 48L144 36"/></g>`+t(172,22,"I think",11,P.hi,'font-style="italic" '+op(.85)),
 habit:"#12130f",col:p("M82 138L100 172L118 138Z","#cfc8b4")+l("M76 146L96 202M124 146L106 202",P.deep,2),
 avant:p("M72 100C62 94 58 76 65 64C66 78 72 80 75 78Z","#e9e6da")+p("M128 100C138 94 142 76 135 64C134 78 128 80 125 78Z","#a3a594")+m([[82,50,94,43,108,46,3]],"#fbf4e4",op(.7))+m([[68,70,62,82,70,96,3],[74,78,66,88,70,100,2]],"#c3c3b2")
  +p("M72 94L72 110L66 126L74 140L72 154L84 162L88 178L98 176L102 190L110 176L120 176L118 164L130 154L127 140L135 126L128 110L128 94L120 112L111 106L100 110L89 106L80 112Z","#e4e1d4")
  +p("M100 116L111 108L128 94L128 110L135 126L127 140L130 154L118 164L120 176L110 176L102 190L104 150Z","#989c8a")
  +m([[82,118,72,142,86,158,4],[90,124,82,150,96,172,4],[99,128,94,152,102,178,3],[76,108,70,122,76,138,3],[88,140,84,156,90,170,3]],"#a8ab99")
  +m([[114,120,126,142,112,160,4],[108,130,116,154,104,174,3],[124,110,132,122,124,140,3]],"#5f6857")
  +p("M99 106.500C88 102 80 108 73 127C86 115 94 113.500 100 115C106 113.500 114 115 127 127C120 108 112 102 101 106.500Z","#f6f2e6")+m([[101,109,114,108,124,124,5]],"#a8ab99"),
 objet:l("M130 184Q164 174 200 180","#3c2a16",5)+p("M146 168L124 182L153 177Z","#2c1c0e")+p("M148 172Q150 155 168 154Q172 146 180 146Q188 148 186 158Q184 178 164 178Q152 178 148 172Z","#6d4a28")+p("M152 170Q166 180 180 168Q178 178 164 178Z","#b08a58")+p("M185 149L199 156L185 160Z","#e0a846")+c(179,153,2,P.ink)+l("M160 177v6M170 176v6","#e0a846",1.8)}]}

/* Einstein */
{const P=pal("#0a0824","#2a1f66","#9a6e72","#e9ccb2","#ffdf45");
const blanc="#ece8ee",gris="#a49cb8",sombre="#625a82";
D.physique=[P,{rides:true,poil:gris,poil2:sombre,sourcil:.4,
 decor:`<g fill="none" stroke="${P.acc}" stroke-width="1.200" opacity=".7" transform="translate(167 50)"><ellipse rx="31" ry="11"/><ellipse rx="31" ry="11" transform="rotate(60)"/><ellipse rx="31" ry="11" transform="rotate(120)"/><circle r="4" fill="${P.acc}"/><circle cx="31" r="2.500" fill="${P.acc}"/></g>`+t(36,28,"E = mc²",16,P.acc,'transform="rotate(-8 36 28)"'),
 arriere:p("M70 112L54 112L60 102L40 100L54 90L34 78L54 74L40 56L62 60L56 38L76 48L78 24L92 40L104 20L110 40L128 24L128 46L150 36L142 58L166 56L148 74L168 84L146 90L158 106L140 102L146 116L130 108Z",gris)
  +m([[72,66,46,60,36,40,5],[70,76,44,76,30,92,5],[74,60,58,36,62,22,5],[90,48,82,26,90,12,5],[72,96,52,98,42,114,4],[80,52,52,48,44,30,3]],blanc)
  +m([[128,66,152,58,166,40,5],[130,78,156,78,170,94,5],[122,56,142,36,138,20,5],[110,48,118,26,110,12,5],[128,96,146,100,156,118,4]],sombre),
 habit:"#241f33",col:p("M80 136L100 158L120 136L128 148L114 170L100 162L86 170L72 148Z","#d8d2dc")+p("M100 158L120 136L128 148L114 170Z","#8f86a4")+p("M72 146L96 202H62L54 156ZM128 146L104 202H138L146 156Z","#171325")+l("M100 164V202",P.ink,2),
 avant:p("M71 84C64 62 74 50 82 50L80 40L92 46L98 34L106 44L116 36L116 46L130 44L124 52C136 58 134 72 129 84L124 62L116 64L110 56L102 63L94 55L86 63L80 60L76 70Z",blanc)
  +m([[100,52,86,34,68,38,6],[88,56,70,48,58,58,5],[80,62,64,64,60,78,4],[104,50,112,32,128,30,5],[96,54,98,38,90,28,3]],blanc)+m([[112,52,130,42,146,50,5],[122,60,140,60,146,74,5],[126,72,138,78,136,92,3]],gris)
  +p("M100 106C90 102 82 106 76 120L84 117L85 121L91 116L94 119.500L100 115.500Z","#e4dfe6")+p("M100 106C110 102 118 106 124 120L116 117L115 121L109 116L106 119.500L100 115.500Z",gris)+m([[96,108,86,108,80,118,2],[98,109,92,111,89,117,2]],gris)+m([[104,108,114,108,120,118,2]],sombre),
 objet:p("M152 152h13v16l16 27q3 7-5 7h-35q-8 0-5-7l16-27Z","none",`stroke="${P.hi}" stroke-width="1.800"`)+p("M146 184h25l9 12q2 6-6 6h-31q-8 0-6-6Z",P.acc,op(.75))+c(157,176,2.6,P.acc)+c(161,143,3,"none",`stroke="${P.acc}" stroke-width="1.400"`)}]}

/* Ada Lovelace */
{const P=pal("#021520","#0b4258","#ae7a76","#f3d6c2","#35e0ff");
const anglaise=(x,s)=>[0,1,2,3].map(i=>{const y=86+i*14,w=9-i;return p(`M${x-w*s} ${y}Q${x+w*s*1.5} ${y+3} ${x+w*s*.2} ${y+18}Q${x-w*s*.2} ${y+10} ${x-w*s} ${y}Z`,"#170d0c")+m([[x-w*s*.6,y+2,x+w*s*.9,y+5,x+w*s*.2,y+15,2*s]],s>0?"#3f2826":"#7a504a")}).join("");
D.techno=[P,{femme:true,visage:"fin",
 decor:[[36,52,23,14],[64,88,12,9],[170,40,16,11]].map(([x,y,r,n])=>c(x,y,r,"none",`stroke="${P.acc}" stroke-width="6" stroke-dasharray="${(Math.PI*r/n).toFixed(1)} ${(Math.PI*r/n).toFixed(1)}" opacity=".45"`)+c(x,y,r-5,"none",`stroke="${P.acc}" stroke-width="1.200" opacity=".7"`)+c(x,y,2.5,P.acc)).join("")+["0110 1001","1011 0010","0101 1100","1100 0111","0011 1010"].map((s,i)=>t(168,84+i*13,s,9,P.acc,op(.8-i*.12))).join(""),
 arriere:p("M100 42C70 42 62 62 66 88L74 120H126L134 88C138 62 130 42 100 42Z","#170d0c")+p("M82 48C76 30 88 20 100 20C114 20 124 30 118 48Z","#170d0c")+m([[86,40,86,24,106,24,5]],"#6a443e"),
 habit:"#0d2c42",col:p("M62 156Q80 146 87 138Q100 168 113 138Q120 146 138 156L128 172Q100 196 72 172Z","#dfeef2")+p("M100 160Q108 156 113 138Q120 146 138 156L128 172Q116 183 100 184Z","#8db4c0")+p("M87 136Q100 170 113 136L108 128H92Z",P.mid)+l("M68 160l10 8M76 168l8 8M88 176l5 8M112 176l-5 8M124 168l-8 8M132 160l-10 8",P.deep,1.1)+p("M100 163L107 171L100 182L93 171Z",P.acc,'stroke="#c9a04a" stroke-width="2"'),
 avant:p("M71 94C60 56 76 40 100 41C124 40 140 56 129 94C128 70 118 54 101 50C82 54 72 70 71 94Z","#170d0c")+l("M100.500 42V51",P.mid,1)+m([[98,46,76,52,70,82,4],[96,44,72,46,66,70,2]],"#7a504a")+m([[103,46,124,52,130,82,3]],"#3f2826")+anglaise(68,-1)+anglaise(132,1)+l("M69 57Q100 36 131 57",P.acc,2)+p("M100 38.500L104 46L100 52L96 46Z",P.acc),
 rim:"M127.500 76L126.500 88"}]}

/* Shakespeare */
{const P=pal("#14050e","#4e1430","#a4605a","#efd0b0","#ff5f6e");
D.anglais=[P,{visage:"long",poil:"#2c130c",sourcil:.8,
 decor:`<g opacity=".55">`+p("M8 8H56V42H8Z","#223a7c")+l("M8 8L56 42M56 8L8 42","#ddd2c4",6)+l("M8 8L56 42M56 8L8 42","#a02838",2)+l("M32 8V42M8 25H56","#ddd2c4",10)+l("M32 8V42M8 25H56","#a02838",5)+`</g>`+t(164,44,"To be, or not",13,P.hi,'font-style="italic" transform="rotate(7 164 44)" '+op(.8))+t(168,60,"to be…",13,P.hi,'font-style="italic" transform="rotate(7 168 60)" '+op(.8)),
 arriere:p("M72 58C52 70 54 96 55 112C54 130 64 142 76 142L84 104H116L124 142C136 142 146 130 145 112C146 96 148 70 128 58Z","#2c130c"),
 habit:"#10080c",col:p("M64 138L86 134L100 150L114 134L136 138L154 166L114 160L100 172L86 160L46 166Z","#eee0cc")+p("M100 150L114 134L136 138L154 166L114 160L100 172Z","#ad9a8e")+l("M100 150V172M72 142L62 162M128 142L138 162",P.deep,1.2)+[181,193].map(y=>c(100,y,2.6,"#c9a04a")).join("")+l("M58 178L84 202M142 178L116 202",P.deep,1.5),
 avant:p("M72 96C62 82 64 64 76 52C72 66 76 70 78 74C73 78 74 86 72 96Z","#2c130c")+p("M128 96C138 82 136 64 124 52C128 66 124 70 122 74C127 78 126 86 128 96Z","#2c130c")+m([[70,66,56,88,60,112,5],[62,104,54,124,70,138,4],[75,98,64,114,72,132,3]],"#80452c")+m([[130,66,144,88,140,112,3],[138,104,146,124,130,138,3]],"#52261a")+m([[84,50,96,43,112,47,4]],"#fae6cc",op(.55))
  +p("M99 108.500C91 105 86 112 78 112Q84 119 92 114Q96 112 100 112.500Q104 112 108 114Q116 119 122 112C114 112 109 105 101 108.500Z","#2c130c")+p("M77 100L81 116L89 128L100 138L111 128L119 116L123 100L117 116L108 119L104 126H96L92 119L83 116Z","#2c130c",op(.88))+p("M96 120H104L100 130Z","#2c130c")+l("M92 115.500Q100 117 108 115.500",P.mid,1.5)+c(69,108,4,"none",'stroke="#e7b84e" stroke-width="2"'),
 objet:p("M184 190Q194 144 154 106Q154 146 170 176Z","#eadcc4")+m([[184,190,188,148,156,110,10]],"#9a8478")+l("M188 202L158 116",P.deep,1.5)}]}

/* Cervantes */
{const P=pal("#1a0905","#622410","#a96a46","#ecc9a2","#ffb52e");
const dents=(cx,cy,rx,ry,n,a0=0,a1=Math.PI)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return [+(cx-Math.cos(a)*rx).toFixed(1),+(cy+Math.sin(a)*ry).toFixed(1)]});
const ext=dents(100,138,54,38,22),int=dents(100,132,24,17,22);
const plis=ext.slice(0,-1).map((a,i)=>{const b=ext[i+1],u=int[i],v=int[i+1],mx=((a[0]+b[0])/2).toFixed(1),my=((a[1]+b[1])/2+5).toFixed(1);return p(`M${u}L${a}Q${mx} ${my} ${b}L${v}Z`,i%2?(i>11?"#9a7a66":"#c9ae94"):(i>11?"#c4a78e":"#f4e4cc"),`stroke="${P.deep}" stroke-width=".700"`)}).join("");
D.espagnol=[P,{visage:"long",poil:"#2e1508",sourcil:1.2,
 decor:c(160,56,34,P.acc,op(.8))+p("M0 138Q50 112 108 134T200 126V202H0Z",P.ink,op(.8))+p("M26 132L33 74H49L56 128Z",P.ink)+p("M30 76L41 60L52 76Z",P.ink)+`<g transform="translate(41 74) rotate(20)" fill="none" stroke="${P.hi}" stroke-width="1.300"><path d="M0 0L-8-40H4ZM0 0L40-8V4ZM0 0L8 40H-4ZM0 0L-40 8V-4Z"/><path d="M-6-30H3M-4-20H2M30-6V3M20-4V2M6 30H-3M4 20H-2M-30 6V-3M-20 4V-2"/></g>`,
 habit:"#180c09",
 avant:p("M71 88C64 58 76 40 102 40C128 40 138 58 130 88C128 70 124 62 116 58C108 66 96 54 84 62Q76 68 71 88Z","#2e1508")+m([[114,46,92,40,76,62,6],[104,52,86,52,80,68,3],[78,54,68,66,70,82,3]],"#8a4c24")+m([[120,48,134,62,130,80,3]],"#5a2e14")
  +p("M84 117L92 121L100 119L108 121L116 117L113 132L100 160L87 132Z","#2e1508")+m([[90,122,90,140,99,156,3],[100,122,98,136,100,150,2]],"#8a4c24")
  +plis+p("M90 140L100 162L110 140L104 134H96Z","#2e1508")+m([[96,138,96,150,100,159,2]],"#8a4c24")
  +p("M99 108.500C91 105 86 111 78 111Q73 111 72 104Q71 118 85 116Q93 112 100 112.500Q107 112 115 116Q129 118 128 104Q127 111 122 111C114 111 109 105 101 108.500Z","#2e1508")+l("M93 116Q100 117.500 107 116",P.mid,1.5),
 objet:p("M146 178L184 170L192 198L154 202Z","#7a2c14")+l("M154 183L180 177M157 191L172 188",P.acc,2)}]}

/* Pierre Larousse */
{const P=pal("#04101f","#103a66","#9a6c62","#eaccb0","#55c8ff");
D.orthographe=[P,{visage:"large",poil:"#201510",sourcil:1.4,
 decor:[["A",30,46,38,-12],["é",62,96,28,10],["ç",168,46,34,12],["&amp;",172,102,26,-8],["à",22,130,22,8]].map(([s,x,y,z,r])=>t(x,y,s,z,P.acc,`opacity=".6" transform="rotate(${r} ${x} ${y})"`)).join(""),
 habit:"#0b121f",col:p("M82 136L100 160L118 136L114 176H86Z","#e6e0d6")+p("M100 160L118 136L114 176H100Z","#9d9ca6")+p("M100 156L78 146L80 166ZM100 156L122 146L120 166Z","#05080f")+c(100,156,4,"#05080f")+p("M76 144L94 202H60L56 154ZM124 144L106 202H140L144 154Z","#16263e"),
 avant:p("M70 90C60 54 78 40 100 40C126 40 140 56 130 90C130 72 124 60 116 56Q110 66 94 60Q82 58 78 70Q73 76 70 90Z","#201510")+m([[112,45,90,38,74,64,6],[100,52,84,52,78,68,3],[74,58,64,72,70,86,3]],"#6a4a38")+m([[118,48,134,60,130,82,3]],"#3c281c")
  +p("M70 90L72 112L80 126L92 136H108L120 126L128 112L130 90L124 108L117 106L112 118L100 116L88 118L83 106L76 108Z","#201510")+m([[78,106,78,120,92,134,4],[88,120,90,128,100,134,3]],"#6a4a38")+p("M99 107.500C91 104 86 109 83 117Q92 111.500 100 112.500Q108 111.500 117 117C114 109 109 104 101 107.500Z","#201510")+l("M92 115.500Q100 117 108 115.500",P.mid,1.6),
 objet:p("M122 170Q142 160 158 170Q174 160 194 170V200Q174 190 158 201Q142 190 122 200Z","#e9ddc2")+p("M158 170Q174 160 194 170V200Q174 190 158 201Z","#bfae90")+l("M130 176q10-4 20 1M130 183q10-4 20 1M130 190q10-4 20 1M167 177q10-5 20-1M167 184q10-5 20-1","#4a5a74",1.3)+l("M122 201Q142 192 158 202Q174 192 194 201","#8e2634",3)}]}

window.PECHEURS=[
{id:"francais",matiere:"Français",nom:"Molière",titre:"1622 – 1673, auteur et comédien",emoji:"📖",
 savais:["Il s'appelait en réalité Jean-Baptiste Poquelin.","Il a écrit des comédies célèbres comme « L'Avare » et « Le Bourgeois gentilhomme ».","En 1673, il meurt quelques heures après avoir joué « Le Malade imaginaire »."]},
{id:"maths",matiere:"Mathématiques",nom:"Pythagore",titre:"vers 580 – 495 av. J.-C., savant grec",emoji:"📐",
 savais:["Il est né sur l'île grecque de Samos.","La propriété du triangle rectangle qui porte son nom était déjà connue avant lui, notamment à Babylone.","Aucun texte écrit de sa main ne nous est parvenu."]},
{id:"histoire",matiere:"Histoire",nom:"Napoléon",titre:"1769 – 1821, général puis empereur",emoji:"🏰",
 savais:["Il est né à Ajaccio, en Corse, en 1769.","Le Code civil est promulgué en 1804, l'année où il devient empereur.","Vaincu à Waterloo en 1815, il finit sa vie sur l'île de Sainte-Hélène."]},
{id:"geo",matiere:"Géographie",nom:"Marco Polo",titre:"1254 – 1324, voyageur vénitien",emoji:"🌍",
 savais:["Ce marchand de Venise a voyagé jusqu'en Chine au XIIIe siècle.","En Chine, il a séjourné à la cour de l'empereur mongol Kubilai Khan.","Le récit de ses voyages est connu sous le titre « Le Devisement du monde »."]},
{id:"emc",matiere:"EMC",nom:"Olympe de Gouges",titre:"1748 – 1793, femme de lettres",emoji:"⚖️",
 savais:["En 1791, elle rédige la « Déclaration des droits de la femme et de la citoyenne ».","Elle a aussi pris position contre l'esclavage.","Pendant la Terreur, en 1793, elle est condamnée à mort et guillotinée."]},
{id:"svt",matiere:"SVT",nom:"Darwin",titre:"1809 – 1882, naturaliste anglais",emoji:"🌿",
 savais:["De 1831 à 1836, il fait le tour du monde à bord d'un navire, le Beagle.","En 1859, il publie « L'Origine des espèces ».","Il explique l'évolution des espèces par la sélection naturelle."]},
{id:"physique",matiere:"Physique-Chimie",nom:"Einstein",titre:"1879 – 1955, physicien",emoji:"⚗️",
 savais:["En 1905, il publie plusieurs articles qui bouleversent la physique, dont la relativité restreinte.","Il a reçu le prix Nobel de physique de 1921, notamment pour l'effet photoélectrique.","Sa formule E = mc² relie l'énergie et la masse."]},
{id:"techno",matiere:"Technologie",nom:"Ada Lovelace",titre:"1815 – 1852, pionnière de l'informatique",emoji:"⚙️",
 savais:["En 1843, elle publie des notes sur la machine analytique imaginée par Charles Babbage.","Ses notes contiennent ce que l'on présente souvent comme le premier programme informatique.","Elle avait compris que de telles machines pourraient faire plus que des calculs."]},
{id:"anglais",matiere:"Anglais LV1",nom:"Shakespeare",titre:"1564 – 1616, English playwright",emoji:"🇬🇧",langue:"en-GB",
 savais:["He was born in Stratford-upon-Avon. Il est né à Stratford-upon-Avon.","He wrote « Romeo and Juliet » and « Hamlet ».","Playwright veut dire « auteur de pièces de théâtre »."]},
{id:"espagnol",matiere:"Espagnol LV2",nom:"Cervantes",titre:"1547 – 1616, escritor español",emoji:"🇪🇸",langue:"es-ES",
 savais:["Es el autor de « Don Quijote ». Il est l'auteur de « Don Quichotte ».","La première partie de « Don Quichotte » paraît en 1605.","Blessé à la bataille de Lépante en 1571, il perd l'usage de sa main gauche."]},
{id:"orthographe",matiere:"Orthographe",nom:"Larousse",titre:"Pierre Larousse, 1817 – 1875",emoji:"✏️",facile:true,
 savais:["Il est né en 1817 à Toucy, dans l'Yonne.","Il a dirigé le « Grand Dictionnaire universel du XIXe siècle ».","Il a d'abord été instituteur."]}
].map(d=>{const [P,o]=D[d.id];return Object.assign(d,{dessin:portrait(d.id,P,o),voix:"fr-FR",couleur:P.acc})});
})();

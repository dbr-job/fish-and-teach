/* =====================================================================
   FISH & TEACH — CATALOGUE DES ANIMAUX
   POUR AJOUTER DES ANIMAUX : une ligne par animal dans le bon bloc.
       Titre exact de la page Wikipédia en français
   ou  Titre de la page|Nom affiché sur la carte
   Image et explication sont chargées automatiquement depuis Wikipédia.
   Un bloc = ajouter("Famille", "rarete", `...`)
   raretés : commune, rare, epique, legendaire
   Vous pouvez ajouter autant de blocs que vous voulez, même à la fin,
   ou dans un nouveau fichier (à déclarer dans index.html).
   Le titre sert d'identifiant. Si vous changez celui d'un animal, ajoutez
   "ancien titre": "nouveau titre" dans data/remplacements.js pour garder la carte.
   Proportions conseillées : 60 % communes, 27 % rares, 10 % épiques, 3 % légendaires.
   ===================================================================== */
window.ANIMAUX = window.ANIMAUX || [];
function ajouter(famille, rarete, liste){
  liste.split("\n").map(s=>s.trim()).filter(Boolean).forEach(l=>{
    const [wiki, nom] = l.split("|");
    window.ANIMAUX.push({id:wiki, wiki, nom:nom||wiki, famille, rarete});
  });
}

ajouter("Poissons","commune",`
Sardine
Maquereau commun
Hareng
Anchois
Truite arc-en-ciel
Truite fario
Saumon atlantique
Carpe commune
Gardon (poisson)|Gardon
Brochet|Grand brochet
Perche commune
Sandre
Tanche
Brème commune
Gobio gobio|Goujon
Ablette
Vairon (poisson)|Vairon
Rotengle
Chevesne
Silure glane
Anguille d'Europe
Lotte de rivière
Épinoche
Chabot commun
Dicentrarchus labrax|Bar commun
Daurade royale
Merlu commun
Merlan
Cabillaud
Églefin
Lieu jaune
Lieu noir
Sole commune
Plie commune
Turbot
Limande
Mullus barbatus|Rouget-barbet de vase
Congre
Orphie
Saint-pierre
Chinchard commun
Sprat
Mallotus villosus|Capelan
Éperlan
Mérou brun
Rascasse rouge
Trachinus draco|Grande vive
Mulet cabot
Sar commun
Oblade
Saupe
Girelle
Serran commun
Poisson rouge
Carassin commun
Guppy
Néon bleu
Poisson zèbre|Poisson-zèbre
Combattant
Scalaire (poisson)|Scalaire
Tilapia du Nil
Black-bass à grande bouche
Perche-soleil
Gambusia holbrooki|Gambusie
`);
ajouter("Poissons","rare",`
Poisson-clown
Poisson-chirurgien bleu
Poisson-ange royal
Poisson-papillon
Poisson-perroquet
Poisson-coffre
Poisson-globe
Diodon
Poisson-lion
Poisson-pierre
Hippocampe (poisson)|Hippocampe
Syngnathe
Poisson volant
Rémora commun
Barracuda
Murène commune
Baliste
Thon rouge
Espadon
Acipenser baerii|Esturgeon de Sibérie
Piranha
Arowana argenté
Baudroie commune|Lotte de mer (baudroie)
Grondin (poisson)|Grondin
Pterois miles|Rascasse volante de l'océan Indien
Poisson-archer
Anguille électrique|Gymnote (anguille électrique)
`);
ajouter("Poissons","epique",`
Môle (poisson)|Poisson-lune
Marlin bleu
Arapaïma
Poisson-éléphant
Périophthalme
Dragon des mers feuillu
Rhinomuraena quaesita|Murène ruban
Poisson-scie
Protoptère
Régalec|Régalec, le roi des harengs
`);
ajouter("Poissons","legendaire",`
Cœlacanthe
Psychrolutes marcidus|Blobfish
`);

ajouter("Requins et raies","commune",`
Petite roussette
Squalus blainville|Aiguillat coq
Raie bouclée
Pastenague commune
`);
ajouter("Requins et raies","rare",`
Requin-marteau
Requin bleu
Requin-taureau
Requin-nourrice
Requin à pointes noires
Torpille (poisson)|Torpille
Raie aigle
`);
ajouter("Requins et raies","epique",`
Grand requin blanc
Requin-tigre
Requin pèlerin
Raie manta
Requin-renard
`);
ajouter("Requins et raies","legendaire",`
Requin-baleine
Requin du Groenland
Requin-lutin
`);

ajouter("Mammifères marins","commune",`
Phoque commun
Phoque gris
Grand dauphin
Dauphin commun
Marsouin commun
Loutre d'Europe
`);
ajouter("Mammifères marins","rare",`
Loutre de mer
Otarie de Californie
Morse (animal)|Morse
Lamantin
Dugong
Globicéphale
Phoque à capuchon
Léopard de mer
`);
ajouter("Mammifères marins","epique",`
Orque
Béluga (cétacé)|Béluga
Baleine à bosse
Grand cachalot
Rorqual commun
Éléphant de mer
`);
ajouter("Mammifères marins","legendaire",`
Narval
Baleine bleue
Vaquita
`);

ajouter("Mollusques","commune",`
Moule commune
Magallana gigas|Huître creuse du Pacifique
Coquille Saint-Jacques
Pétoncle
Buccinum undatum|Bulot
Bigorneau
Patelle
Palourde
Coque commune
Couteau (mollusque)|Couteau
Haliotis tuberculata|Ormeau
Seiche commune
Calmar
Poulpe commun
Limnée
`);
ajouter("Mollusques","rare",`
Nautilus pompilius|Nautile
Nudibranche
Bénitier géant
Lièvre de mer
Murex pecten|Peigne de Vénus
`);
ajouter("Mollusques","epique",`
Pieuvre à anneaux bleus
Pieuvre mimétique
Calmar géant
`);
ajouter("Mollusques","legendaire",`
Calmar colossal
`);

ajouter("Crustacés","commune",`
Cancer pagurus|Tourteau
Crabe vert
Étrille
Araignée de mer
Homard européen
Langoustine
Crevette grise
Bouquet (crevette)|Bouquet
Écrevisse à pattes rouges
Écrevisse de Louisiane
Balane
Gammare
Daphnie
`);
ajouter("Crustacés","rare",`
Bernard-l'ermite
Langouste
Crabe violoniste
Pouce-pied
Krill antarctique
`);
ajouter("Crustacés","epique",`
Crevette-mante
Crabe de cocotier
`);
ajouter("Crustacés","legendaire",`
Crabe-araignée géant du Japon
`);

ajouter("Cnidaires et échinodermes","commune",`
Aurelia aurita|Méduse commune
Actinie rouge|Tomate de mer
Anemonia viridis|Anémone verte
Étoile de mer commune
Paracentrotus lividus|Oursin violet
Concombre de mer
Ophiure
Corail rouge
Gorgonacea|Gorgone
`);
ajouter("Cnidaires et échinodermes","rare",`
Méduse à crinière de lion
Pelagia noctiluca
Galère portugaise
Comatule
`);
ajouter("Cnidaires et échinodermes","epique",`
Acanthaster pourpre
Cuboméduse
`);
ajouter("Cnidaires et échinodermes","legendaire",`
Turritopsis nutricula|La méduse « immortelle »
`);

ajouter("Reptiles et amphibiens","commune",`
Grenouille comestible
Grenouille rousse
Triton alpestre
Cistude
Couleuvre à collier
`);
ajouter("Reptiles et amphibiens","rare",`
Tortue verte
Tortue caouanne
Iguane marin
Alligator d'Amérique
`);
ajouter("Reptiles et amphibiens","epique",`
Tortue luth
Crocodile marin
Gavial du Gange
`);
ajouter("Reptiles et amphibiens","legendaire",`
Axolotl
`);

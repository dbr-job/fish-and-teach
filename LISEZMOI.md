# Fish & Teach — mode d'emploi

## Installer sur le téléphone (recommandé)
1. Décompressez le zip.
2. Mettez le dossier « fish-and-teach » en ligne sur un hébergeur de sites statiques (Netlify Drop : glisser le dossier sur app.netlify.com/drop ; ou GitHub Pages).
3. Ouvrez l'adresse sur le téléphone, puis « Ajouter à l'écran d'accueil »
   (iPhone : Safari > Partager ; Android : Chrome > menu ⋮).
Gardez toujours la même adresse : la progression est liée à elle.

## Premier réglage (parent)
Paramètres > UNLOCK > Thématiques : décochez ce qui n'a pas été vu en classe.
Puis Données > Vérifier les pages Wikipédia, et relisez les questions (👁).

## Les cours de votre enfant
Les thèmes marqués 📘 viennent de ses cours (fichiers data/questions/cours-*.js).
Paramètres > Thématiques > « 📘 Réviser surtout ses cours » désactive les thèmes généraux
des matières concernées (en orthographe, tout reste actif).

## Le reste du programme 🆕
Les thèmes 🆕 (fichiers data/questions/programme-*.js, identifiant « n-… ») arrivent décochés,
y compris dans une partie déjà commencée. Cochez-les au fur et à mesure. « Réviser surtout
ses cours » n'y touche pas. La répartition du programme sur la 5e, la 4e et la 3e peut varier
selon les collèges (surtout en SVT, physique-chimie, technologie et langues).

## Collection : 1 210 animaux (data/animaux.js à animaux-4.js)
Les nouveaux sont désignés par leur nom scientifique (avant le |), le nom français est après.
Si l'espèce n'a pas de page en français, le jeu cherche l'image sur le Wikipédia anglais
et présente le groupe de l'animal.

## Si la vérification signale une page défectueuse
Remplacez le titre dans data/animaux*.js, puis ajoutez la ligne "ancien titre": "nouveau titre" dans data/remplacements.js : la carte déjà gagnée est conservée.
116 références ont ainsi été remplacées. Relancez Données > Vérifier les pages Wikipédia pour contrôler le résultat.
Si une référence est de nouveau remplacée, faites aussi pointer l'ancienne ligne directement vers le dernier titre.

## Ajouter des animaux : data/animaux.js
Une ligne par animal (titre exact de la page Wikipédia en français, ou Titre|Nom affiché),
dans un bloc ajouter("Famille","rarete", `...`). Ne renommez pas un animal déjà gagné.

## Ajouter des questions : data/questions/
Question|Bonne réponse|Mauvaise|Mauvaise|Explication
La 1re réponse est la bonne ; le jeu mélange. L'identifiant d'un thème doit être unique.
Nouveau fichier : le déclarer dans index.html et dans sw.js.

## Prix, gains, chances : début de js/core.js

## Les rivaux (data/pecheurs.js)
Figures célèbres liées aux matières. Noms, dates et phrases « Le savais-tu ? » (champ savais) sont modifiables. Pour remplacer un portrait par votre propre illustration
carrée (version hébergée) : ajoutez image:"img/nyx.png" au personnage et placez le fichier dans img/.

## Police des titres
Big Shoulders (licence libre OFL, texte dans le dossier fonts/).

## L'or des questionnaires
Chaque question ne rapporte de l'or qu'une fois par semaine ; tout se recharge le lundi.
Elle n'est comptée que lorsque l'or est versé (duel gagné). L'or affiché « à gagner » est un
maximum, atteint avec des duels sans faute. Duels et rattrapage suivent la même règle.

Après une partie, le questionnaire joué (un thème, ou le duel surprise de la matière) se repose
10 minutes (`pauseMin` dans `js/core.js`). Le repos démarre dès la première réponse.

## Menu Défis : Quitte ou double
La roue tire une matière parmi celles qui ont des thèmes cochés. On démarre avec 5 pièces ; chaque bonne réponse double (10, 20, 40, 80, 160). Après chacune, on quitte ou on double ; une erreur fait tomber à 0. L'or déjà possédé n'est jamais retiré.
3 parties par jour. Une partie compte dès que la roue tourne ; si le jeu est fermé, elle reprend à la même question.
La règle « une question rapporte une fois par semaine » ne s'applique pas ici : la limite est le nombre de parties.
Réglages dans js/core.js : quitte:{essais, mise, maxQuestions}. Un autre défi s'ajoute dans la liste DEFIS de js/defis.js.

## Ouverture des récompenses (js/spectacle.js)
Booster : on le touche pour l'ouvrir, puis on retourne les cartes une à une (ou "Tout révéler"). La lueur du dos annonce la rareté. Épique et légendaire ont une mise en scène spéciale. Une carte retournée se revoit en grand et s'incline sous le doigt.
Les gains d'or (missions, duels, Quitte ou double, bonus) volent vers la bourse.
Les cartes et l'or sont enregistrés avant l'animation : fermer le jeu ne fait rien perdre.
Paramètres > "Animations réduites" supprime les mouvements, particules et flashs.

## Répétition espacée et succès (js/progres.js)
Une question ratée revient au rattrapage après 1 jour, puis 3, puis 7 jours. Réussie à chaque revoyure, elle est « maîtrisée » et disparaît. Ratée de nouveau, elle repart à 1 jour. Les anciennes erreurs sont à revoir dès le premier lancement.
31 succès (médailles) donnent un peu d'or une seule fois et un titre affiché sur l'accueil. La liste est SUCCES dans js/progres.js ; un succès par matière est ajouté automatiquement.

Dans la collection, toucher la carte au-dessus de la fiche l'ouvre en grand, comme à l'ouverture d'un booster (fonction carteEnGrand de js/spectacle.js). Seules les cartes possédées s'observent.

## Fusion des doublons (effets des cartes)
Il n'y a plus de poussière ni de bordures. Obtenir une carte déjà possédée la fusionne aussitôt (animation au retournement dans le booster) : elle donne l'effet suivant : Brillant, puis Holographique, puis Arc-en-ciel ; ensuite chaque doublon rapporte 50 % de la valeur boutique de la carte en or (CONFIG.fusionOr). Les doublons déjà en stock (anciennes sauvegardes) se fusionnent avec le bouton de la fiche ou « Fusionner les doublons » dans la collection.
Mise à jour d'une ancienne sauvegarde : la poussière est convertie en or (1 pour 1), les bordures disparaissent, les effets déjà achetés sont gardés (un effet avancé débloque aussi les précédents).

## Matières mises de côté
L'écran Missions les affiche en tête : matières jamais jouées ou délaissées depuis 3 jours ou plus,
avec des récompenses plus élevées.

## Mettre à jour sans perdre la progression
Sauvegardez (Paramètres > Données), puis remplacez les fichiers à la même adresse.
Netlify : page « Deploys » du site existant (et non Netlify Drop, qui crée un nouveau site).

## Bon à savoir
- Images et textes viennent de Wikipédia : connexion nécessaire au premier affichage.
- Hors ligne (site hébergé) : le jeu et les images déjà vues restent généralement disponibles.
- Sauvegarde dans le navigateur : exportez-la de temps en temps (Paramètres > Données).
- Le mot de passe parent est une barrière simple, visible dans le code.

## Images de cartes géographiques
Si l'image principale Wikipédia d'un animal est une carte (nom de fichier contenant map, carte, range, distribution, locator, svg…), l'appli cherche une autre image sur la page (liste des médias fr puis en). Sans alternative, la carte affiche l'icône par défaut. Les entrées déjà en cache sont corrigées automatiquement. La vérification des animaux (parents) signale aussi ces cas.

## Mini-jeu « Pêche au gros » (récompense à tickets)
- Menu Défis > Pêche au gros. Une partie coûte 1 ticket, dépensé au lancer (js/peche.js).
- Tickets : 1 ticket à chaque mission du jour récupérée, dans la limite du réglage « Tickets à gagner par jour » (espace parents, 0 à 5 ; 0 désactive le jeu, 2 par défaut). Stock limité à 3 (ou au réglage s'il est plus grand). Le plafond ne se réinitialise pas en reculant la date.
- Jeu : maintenir pour charger le lancer (plus loin = poissons plus rares et combat plus dur), ferrer quand le flotteur plonge, maintenir pour mouliner en gardant la tension dans le vert (au-dessus de 100 la ligne casse, trop molle le poisson se décroche).
- Gain : or selon la rareté du poisson (PECHE_CFG.or), 3 pièces de consolation en cas d'échec. Réglages d'équilibrage en haut de js/peche.js et dans combatPeche().

### Pêche : poissons visibles et appât (mise à jour)
- Tous les poissons du bassin sont visibles dès le début (3 près, 3 au milieu, 2 au fond). La couleur indique la rareté : gris commune, turquoise rare, violet épique, doré légendaire. Plus un poisson est rare, plus il est petit (le légendaire est minuscule) et plus la zone verte de la jauge de tension est étroite (ZONE_VERTE dans js/peche.js). Hors de la zone verte le moulinet est deux fois plus lent ; rester trop longtemps au-dessus casse la ligne.
- Après le lancer, l'appât coule doucement. En maintenant le bouton on le ramène vers le pêcheur (il remonte un peu). Un poisson qui le voit de près s'approche (« ? »), puis mord ; appuyer ou relâcher à ce moment ferre. Trop tard, il s'éloigne.
- Durée de pêche : 60 s par partie (appât en l'air et combat non comptés). Ramener l'appât jusqu'au ponton permet de relancer sans reperdre de ticket. Réglages : PECHE_CFG.appat et PECHE_CFG.poissons en haut de js/peche.js.
- Espace parents > Paramètres > Outils de test : ajouter ou retirer des tickets et de l'or.

### Mise à jour du 04/12 (soir)
- Thaumatichthys (image = carte du monde) remplacé par la Baudroie commune (sauvegardes migrées). Détection renforcée : en plus des noms de fichier de type carte (occurrences, gbif…), un grand PNG panoramique (largeur ≥ 1,6 × hauteur) est considéré comme une carte de répartition et remplacé par une autre image de la page s'il en existe une. Les anciennes entrées en cache avec un PNG sont revérifiées.
- Pêche : poissons environ 30 % plus petits (TAILLES_RARETE), zone verte un peu plus étroite et à-coups un peu plus forts (ZONE_VERTE, combatPeche), pêcheur redessiné (ciré jaune, bob à hameçons, barbe, cache-nez, seau avec poisson ; il se penche quand la ligne tire et tourne la manivelle du moulinet).

### Pêcheur à la tête de la photo (pêche au gros)
- Le pêcheur est un pantin de papier découpé (corps plat, mouvements saccadés) dont la tête est la photo fournie (js/tete.js, PNG détouré sur la silhouette exacte du visage, contour sombre intégré). Le haut du crâne s'ouvre comme un volet à la hauteur de la bouche (TETE_COUPE) quand il parle, quand ça mord et pendant les à-coups.
- Il dit « Et un poisson pour Jocelyne ! » quand il réussit (la prise saute hors de l'eau pendant ce temps) et « Manquat ! » quand il rate (ligne cassée, poisson décroché, temps écoulé). Textes dans bulle() / peche.js.
- Pour changer la photo : remplacer TETE_PECHEUR dans js/tete.js par un PNG transparent découpé sur la tête, puis régler TETE_COUPE (hauteur de la bouche) et TETE_X (largeur de la tête à cette hauteur).

## Bilan hebdomadaire (espace parent > Bilan)
- Onglet affiché en premier dans l'espace parent. Navigation semaine par semaine (lundi à dimanche).
- Contenu : jours actifs, temps de jeu, questions, réussite (avec écart par rapport à la semaine précédente), duels, parties de pêche ; graphique des questions par jour (bonnes réponses / erreurs) ; réussite par matière avec les matières à retravailler (moins de 70 %, au moins 5 questions) ; les 5 questions les plus ratées avec la bonne réponse ; points forts, matières non travaillées, série en cours, conseil ; bouton « Copier le résumé » (texte à envoyer par message).
- Données : js/bilan.js, état S.bilan par jour (temps actif, réponses par matière, erreurs par question, parties de pêche), conservé 120 jours. Le temps compte les moments où l'écran est visible et touché dans les 45 dernières secondes. Le détail par matière et le temps commencent à la mise à jour ; les totaux de questions et de duels existaient déjà (S.jours).

## Mode contrôle
Défis > Mode contrôle. Espace parent > onglet Contrôles : copier le modèle de demande, le donner à une IA, coller le JSON renvoyé (ou choisir le fichier) puis Importer. Format : titre, matiere, questions[{q, choix (bonne réponse en premier), explication}]. Pas de correction avant la fin. Or : 2 par bonne réponse au 1er essai, ensuite 3 par point au-dessus du meilleur score (rien si pas de progrès), primes uniques à 80 % (10) et 100 % (20). Réglages dans l'objet CTL de js/controle.js.

## Aquarium personnel
Collection > Mon aquarium. Il choisit jusqu'à 10 cartes possédées (AQ.max dans js/aquarium.js) ; elles nagent dans le bassin avec leur photo et leur effet de fusion (brillant, holo, arc-en-ciel). Plus la carte est rare, plus le poisson est petit. Toucher un poisson ouvre sa fiche ; toucher l'eau le fait fuir. Nom du bassin et 4 fonds au choix. Aucune récompense : décoration pure. Désactivable dans Paramètres > Réglages > Aquarium. Animations réduites respectées.

## Animation d'ouverture
Écran d'accueil animé (poisson, bulles, titre) d'environ 3 s au lancement, une fois par session ; toucher l'écran pour passer. Version courte et statique si « Animations réduites » est activé. Code : bloc #intro dans index.html + fin de css/style.css.

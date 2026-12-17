/* =====================================================================
   BANQUE DE QUESTIONS
   theme("matiere", "identifiant-unique", "Titre", "Fiche mémo (| = nouvelle ligne)", `
   Question|Bonne réponse|Mauvaise|Mauvaise|Explication
   `)
   
   La 1re réponse est TOUJOURS la bonne (le jeu mélange ensuite).
   La dernière case est TOUJOURS l'explication. 2 à 4 réponses possibles.
   Ne pas utiliser le caractère | à l'intérieur d'un texte.
   ===================================================================== */
window.THEMES = [];
function theme(matiere, id, titre, fiche, bloc){
  const questions = bloc.split("\n").map(s=>s.trim()).filter(Boolean).map(l=>{
    const p = l.split("|").map(s=>s.trim());
    return {q:p[0], choix:p.slice(1,-1), expl:p[p.length-1], id:id+"::"+p[0]+"::"+p[1]};
  });
  window.THEMES.push({matiere, id, titre, fiche:fiche.split("|"), questions});
}

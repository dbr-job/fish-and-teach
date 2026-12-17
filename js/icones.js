/* Icônes dessinées pour le jeu */
"use strict";
const trace=d=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICONES={
  accueil:trace('<path d="M12 3v18M5 14c0 4 3 7 7 7s7-3 7-7M3 15l2-2 2 2M17 15l2-2 2 2M8 8h8"/><circle cx="12" cy="4.500" r="1.5"/>'),
  defis:trace('<circle cx="12" cy="13" r="8"/><path d="M12 5v16M4 13h16M6.300 7.300l11.400 11.400M17.700 7.300L6.300 18.700M10 2h4l-2 4z"/>'),
  collection:trace('<rect x="8" y="4" width="12" height="16" rx="2"/><path d="M5 7l-1.500.5a2 2 0 0 0-1.300 2.500L5 19M11 12c2-3 5-2 6 0-1 2-4 3-6 0l-1 2v-4z"/>'),
  missions:trace('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.500"/><path d="M12 12l8-8M17 4h3v3"/>'),
  boutique:trace('<path d="M4 9h16l-1.500 11h-13zM8 9V7a4 4 0 0 1 8 0v2M10 13.500h4"/>'),
  parents:trace('<rect x="5" y="10.500" width="14" height="10" rx="2"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500M12 14.500v2"/>'),
  son:trace('<path d="M4 10v4h4l5 4V6l-5 4zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>'),
  duel:trace('<path d="M4 4l11 11M20 4L9 15M13 19l6-6M5 13l6 6M17 17l3 3M7 17l-3 3"/>'),
  poisson:trace('<path d="M3 12c4-7 11-7 15 0-4 7-11 7-15 0zM18 12l4-4v8zM8 11h.010"/>'),
  or:'<svg class="ic" viewBox="0 0 24 24" aria-label="or" role="img"><circle cx="12" cy="12" r="10" fill="#ffc247" stroke="#9a6400" stroke-width="1.500"/><circle cx="12" cy="12" r="6.500" fill="none" stroke="#9a6400" stroke-width="1.300"/><path d="M8.500 12c2-3 4.500-3 6 0-1.500 3-4 3-6 0zM14.500 12l2-2v4z" fill="#9a6400"/></svg>',
  poussiere:'<svg class="ic" viewBox="0 0 24 24" aria-label="poussière" role="img"><path d="M12 2l5 8-5 12-5-12z" fill="#38e1d6"/><path d="M12 2l5 8h-10z" fill="#b6fff8"/><path d="M19 3v4M17 5h4M4 16v4M2 18h4" stroke="#b6fff8" stroke-width="1.600" stroke-linecap="round"/></svg>'
};
const sansPicto = t=>t.replace(/^[^\p{L}\p{N}]+/u,"");

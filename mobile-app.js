/* Téléphone : range « Importer » et « Mes parcours » comme dans une appli */
(function(){
  if(!matchMedia('(max-width:860px)').matches) return;
  const panel=document.getElementById('planPanel'), saved=document.getElementById('savedBlock');
  const jump=document.getElementById('savedJumpBtn'), imp=document.getElementById('routeImportBtn'), actions=document.querySelector('.save__actions');
  if(!panel||!saved||!jump||!imp||!actions) return;
  panel.querySelectorAll('.vbar,.ptabs').forEach(e=>e.remove());
  actions.insertBefore(jump, actions.children[1]||null);   // Enregistrer | Mes parcours
  jump.classList.add('btn--ghost');
  // barre du haut de l'écran « Mes parcours » + bouton d'import
  const bar=document.createElement('div'); bar.className='saved__bar';
  bar.innerHTML='<strong>Mes parcours</strong><button type="button" class="saved__close" aria-label="Fermer">✕</button>';
  saved.prepend(imp);
  saved.prepend(bar);
  imp.classList.add('saved__import');
  const fermer=()=>document.body.classList.remove('m-saved');
  bar.querySelector('.saved__close').addEventListener('click',fermer);
  // le bouton ouvre l'écran plein (et ne rouvre pas le tiroir derrière)
  jump.addEventListener('click',e=>{e.stopImmediatePropagation();document.body.classList.add('m-saved');},true);
  // choisir un parcours ferme l'écran et montre la carte
  document.getElementById('savedList').addEventListener('click',e=>{ if(e.target.closest('[data-load]')) fermer(); });
})();

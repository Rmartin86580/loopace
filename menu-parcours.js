/* Page Parcours : menu de gauche en cartes flottantes sur la carte (style menu-parcours.css) */
(function(){
  const panel=document.getElementById('planPanel'); if(!panel) return;
  document.body.classList.add('menu-flottant');
  panel.removeAttribute('data-tab');
  panel.querySelectorAll('[data-ptab]').forEach(b=>b.remove());
  setTimeout(()=>window.dispatchEvent(new Event('resize')),300);
  if(/[?&]demo=1/.test(location.search)) document.body.classList.add('saved-open');
  /* bouton « Mes parcours » : ouvre / ferme la liste */
  document.getElementById('savedJumpBtn')?.addEventListener('click',()=>document.body.classList.toggle('saved-open'));
})();

/* Passer du grand écran au téléphone (ou l'inverse) : la page se recharge pour reprendre la bonne mise en page */
(function(){
  const mq=matchMedia('(max-width:860px)');
  const onChange=()=>location.reload();
  if(mq.addEventListener) mq.addEventListener('change',onChange); else mq.addListener(onChange);
})();

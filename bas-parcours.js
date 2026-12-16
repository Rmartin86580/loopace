/* Page Parcours (ordinateur) : distance, outils, enregistrement et profil regroupés dans une barre en bas */
(function(){
  if(!matchMedia('(min-width:861px)').matches) return;
  const stats=document.querySelector('.planner__panel>.stats-card'), act=document.getElementById('routeActions');
  if(!stats||!act) return;
  const dock=document.createElement('div'); dock.className='dock';
  document.body.appendChild(dock); dock.append(stats,act);
  document.body.classList.add('has-dock');
})();

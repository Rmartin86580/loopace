/* Bloc du bas : stats + actions + profil regroupés sur une seule ligne */
(function(){
  if(!matchMedia('(min-width:861px)').matches) return;
  const stats=document.querySelector('.planner__panel>.stats-card'), act=document.getElementById('routeActions');
  if(!stats||!act) return;
  const dock=document.createElement('div'); dock.className='dock';
  document.body.appendChild(dock); dock.append(stats,act);
  document.body.dataset.bas='4';
})();

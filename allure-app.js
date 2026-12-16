/* Allure : onglets « Sur mon parcours » / « Calcul simple » ; temps de passage repliés sur téléphone */
(function(){
  const tabs=[...document.querySelectorAll('.tool-choice__item')];
  const route=document.getElementById('routeSection'), calc=document.getElementById('calcSection');
  if(tabs.length<2||!route||!calc) return;
  const [tRoute,tCalc]=tabs;
  const set=(m)=>{ document.body.dataset.mode=m;
    tRoute.setAttribute('aria-selected',m==='route'); tCalc.setAttribute('aria-selected',m==='calc'); };
  tRoute.addEventListener('click',e=>{e.preventDefault();set('route');window.scrollTo(0,0);});
  tCalc.addEventListener('click',e=>{e.preventDefault();set('calc');window.scrollTo(0,0);});
  const veutRoute=/[?&]route=/.test(location.search)||location.hash==='#routeSection';
  set(veutRoute?'route':'calc');
  // natation : pas de prédiction sur parcours → on cache l'onglet et on reste sur le calcul simple
  const sync=()=>{ tRoute.hidden=route.hidden; if(route.hidden&&document.body.dataset.mode==='route') set('calc'); };
  new MutationObserver(sync).observe(route,{attributes:true,attributeFilter:['hidden']}); sync();
  const sp=document.querySelector('.splits > h2');
  if(sp) sp.addEventListener('click',()=>sp.parentElement.classList.toggle('is-open'));
})();
(function(){
  const b=document.getElementById('equivHelp'), n=document.getElementById('equivNote');
  if(!b||!n) return;
  b.addEventListener('click',()=>{ n.hidden=!n.hidden; b.setAttribute('aria-expanded',String(!n.hidden)); });
})();

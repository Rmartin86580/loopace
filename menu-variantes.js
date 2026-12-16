(function(){
  const panel=document.getElementById('planPanel'); if(!panel) return;
  const V=['a','b','c','d'], noms={a:'A étapes',b:'B icônes',c:'C flottant',d:'D bloc unique'};
  const bar=document.createElement('div'); bar.className='vbar'; panel.prepend(bar);
    const q='c';
  if(V.includes(q)){ document.body.classList.add('v-'+q); panel.removeAttribute('data-tab');
    panel.querySelectorAll('[data-ptab]').forEach(b=>b.remove());
    const mk=(items,att,def)=>{bar.innerHTML='';panel.dataset[att]=def;items.forEach(([k,t])=>{const b=document.createElement('button');b.innerHTML=t;b.dataset.k=k;b.onclick=()=>{panel.dataset[att]=k;bar.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))};if(k==def)b.classList.add('on');bar.appendChild(b)})};
    if(q==='a') mk([['1','1 · Départ'],['2','2 · Tracé'],['3','3 · Finir']],'step','1');
    if(q==='b'){mk([['search','<b>⌕</b>Lieu'],['trace','<b>✎</b>Tracé'],['saved','<b>☰</b>Parcours']],'sec','search');
      const t=document.createElement('button');t.innerHTML='<b>⇤</b>Réduire';t.onclick=()=>{panel.dataset.open=panel.dataset.open==='0'?'1':'0'};bar.appendChild(t);}
    if(q==='d'){panel.dataset.more='0';const t=document.createElement('button');t.textContent='+ Plus d\'options';t.onclick=()=>{const o=panel.dataset.more==='1';panel.dataset.more=o?'0':'1';t.textContent=o?'+ Plus d\'options':'− Moins d\'options'};bar.appendChild(t);}
  }
    setTimeout(()=>window.dispatchEvent(new Event('resize')),300);
  if(/[?&]demo=1/.test(location.search)) document.body.classList.add('saved-open');
  /* bouton « Mes parcours » : ouvre / ferme la liste */
  document.getElementById('savedJumpBtn')?.addEventListener('click',()=>document.body.classList.toggle('saved-open'));
  /* un parcours enregistré rouvre le tracé */
  document.getElementById('savedList')?.addEventListener('click',()=>{if(q==='b')setTimeout(()=>{panel.dataset.sec='trace';bar.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.k==='trace'))},60)});
})();

/* Passer du grand écran au téléphone (ou l'inverse) : la page se recharge pour reprendre la bonne mise en page */
(function(){
  const mq=matchMedia('(max-width:860px)');
  const onChange=()=>location.reload();
  if(mq.addEventListener) mq.addEventListener('change',onChange); else mq.addListener(onChange);
})();

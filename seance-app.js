/* Séance sur téléphone : onglets « Ma séance » / « Ma boucle », bouton « Choisir mon départ », détail des étapes replié */
(function(){
  const grid=document.querySelector('.se-grid'); if(!grid) return;
  const cards=grid.querySelectorAll(':scope > .se-card'); if(cards.length<2) return;
  const nav=document.createElement('div'); nav.className='container se-stepper'; nav.setAttribute('role','tablist');
  nav.innerHTML='<button type="button" role="tab" data-step="1"><b>1</b>Ma séance</button><button type="button" role="tab" data-step="2"><b>2</b>Ma boucle</button>';
  grid.parentNode.insertBefore(nav,grid);
  const set=(n)=>{ document.body.dataset.step=n;
    nav.querySelectorAll('button').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.step===String(n))));
    window.scrollTo(0,0);
    setTimeout(()=>window.dispatchEvent(new Event('resize')),60); };      // la carte se redessine à la bonne taille
  nav.addEventListener('click',e=>{const b=e.target.closest('button'); if(b) set(b.dataset.step);});
  const next=document.createElement('button'); next.type='button'; next.className='se-next'; next.textContent='Choisir mon départ →';
  next.addEventListener('click',()=>set(2));
  cards[0].appendChild(next);
  // détail des étapes : replié (téléphone)
  const steps=document.getElementById('workoutSteps');
  if(steps){
    const t=document.createElement('button'); t.type='button'; t.className='se-steps-toggle'; t.setAttribute('aria-expanded','false');
    const label=()=>{ const n=steps.children.length; t.firstChild&&(t.firstChild.textContent=''); t.dataset.n=n; t.textContent=n?`Voir le détail (${n} ${n>1?'étapes':'étape'})`:'Détail des étapes'; };
    t.addEventListener('click',()=>{ const o=steps.classList.toggle('is-open'); t.setAttribute('aria-expanded',String(o)); });
    steps.parentNode.insertBefore(t,steps); label();
    new MutationObserver(label).observe(steps,{childList:true});
  }
  set(1);
})();

/* ===== Séance v2 ===== */
(function(){
  const $=(id)=>document.getElementById(id);
  const card=document.querySelector('.se-card'); if(!card) return;
  const money=(m)=> m.sec!=null ? fmtDuration(m.sec) : (m.dist>=1000 ? fmtNum(m.dist/1000,2)+' km' : Math.round(m.dist)+' m');

  /* 1. résumé en une phrase */
  const sum=document.createElement('p'); sum.className='se-summary'; sum.id='workoutSummary'; sum.hidden=true;
  $('workoutTotals').parentNode.insertBefore(sum,$('workoutTotals'));
  function kindTxt(m,inRepeat,last){
    if(m.kind==='warm') return "d'échauffement";
    if(m.kind==='hard') return "d'effort";
    return inRepeat ? 'de récup' : last ? 'de retour au calme' : 'facile';
  }
  function item(it,last){
    if(it.repeat){
      const inner=flatten(it.children).map(s=>measured.get(s.effort)).filter(Boolean);
      return `<b>${it.repeat} ×</b> (${inner.map(x=>`${money(x)} ${kindTxt(x,true,false)}`).join(' + ')})`;
    }
    if(!it.effort) return it.open ? 'une étape libre (bouton Lap)' : '';
    const m=measured.get(it.effort); if(!m) return '';
    return `${money(m)} ${kindTxt(m,false,last)}`;
  }
  function renderSummary(){
    if(typeof workout==='undefined'||!workout||!workoutTree.length){ sum.hidden=true; return; }
    const parts=workoutTree.map((it,i)=>item(it,i===workoutTree.length-1)).filter(Boolean);
    if(!parts.length){ sum.hidden=true; return; }
    const txt=parts.length>1 ? parts.slice(0,-1).join(', ')+', puis '+parts[parts.length-1] : parts[0];
    const ex=card.dataset.seance==='example';
    sum.innerHTML=(ex?'<small>Exemple de séance</small>':'')+txt.charAt(0).toUpperCase()+txt.slice(1)+'.';
    sum.hidden=false;
  }

  /* 2. un seul grand bloc d'import tant que la séance est l'exemple */
  const drop=document.createElement('div'); drop.className='se-drop';
  drop.innerHTML='<strong>Importe ou colle ta séance</strong><span>Un fichier de ta montre (.fit, .zwo…) ou le texte copié depuis ton appli.</span><button type="button" class="se-drop__main">Importer ma séance</button><button type="button" class="se-drop__link">ou coller du texte</button>';
  card.querySelector('.se-fit').before(drop);
  drop.querySelector('.se-drop__main').addEventListener('click',()=>$('sessionImportBtn').click());
  drop.querySelector('.se-drop__link').addEventListener('click',()=>$('editTextBtn').click());
  const more=document.createElement('button'); more.type='button'; more.className='btn btn--ghost se-textbar__more'; more.textContent='Importer une autre';
  more.addEventListener('click',()=>$('sessionImportBtn').click()); $('textBar').appendChild(more);
  function syncState(){
    const st=$('textBar').hidden ? 'editing' : /Exemple/.test($('textBarLabel').textContent) ? 'example' : 'loaded';
    card.dataset.seance=st; renderSummary();
  }
  new MutationObserver(syncState).observe($('textBar'),{attributes:true,attributeFilter:['hidden']});
  new MutationObserver(syncState).observe($('textBarLabel'),{childList:true,characterData:true,subtree:true});
  new MutationObserver(renderSummary).observe($('workoutTotals'),{childList:true});

  /* 3. objectif (puis résultat) affiché sur la carte */
  const goal=document.createElement('div'); goal.className='se-goal'; goal.hidden=true;
  document.querySelector('.se-map').appendChild(goal);
  /* 7. alerte si la boucle sort de la fourchette de la séance */
  const alert=document.createElement('div'); alert.className='se-alert'; alert.hidden=true;
  $('loopResult').insertBefore(alert,$('loopResult').firstChild);
  const km=(m)=>fmtNum(m/1000,1)+' km';
  function syncGoal(){
    const target=Number(String($('loopKm').value).replace(',','.'))*1000;
    const has=typeof loop!=='undefined'&&loop;
    let out=false;
    if(has){
      const d=loop.distance, gain=loop.gain!=null?` · D+ ${loop.gain} m`:'';
      if(workout?.exact && !loopKmTouched){
        const lo=workout.distMin, hi=workout.distMax, margin=Math.max(300,workout.dist*0.03);
        const range=Math.round(lo/100)!==Math.round(hi/100) ? `entre ${km(lo)} et ${km(hi)}` : `environ ${km(workout.dist)}`;
        if(d<lo-margin||d>hi+margin){
          out=true;
          alert.className='se-alert';
          alert.innerHTML=`<span><b>${d<lo?'Trop courte':'Trop longue'} :</b> cette boucle fait ${fmtNum(d/1000,2)} km, la séance demande ${range}.</span><button type="button" class="btn">Réessayer</button>`;
          alert.querySelector('button').onclick=()=>{ if(!$('loopBtn').disabled) $('loopBtn').click(); };
        } else {
          alert.className='se-alert is-ok';
          alert.innerHTML=`<span>✓ La boucle fait ${fmtNum(d/1000,2)} km : elle entre dans la distance de ta séance (${range}).</span>`;
        }
        alert.hidden=false;
      } else alert.hidden=true;
      goal.hidden=false; goal.classList.toggle('is-warn',out);
      goal.innerHTML=`Boucle : <b>${fmtNum(d/1000,2)} km</b>${gain}`;
    } else {
      alert.hidden=true;
      if(target>=500){ goal.hidden=false; goal.classList.remove('is-warn'); goal.innerHTML=`Objectif : <b>${fmtNum(target/1000,1)} km</b>`; }
      else goal.hidden=true;
    }
  }
  $('loopKm').addEventListener('input',syncGoal);
  ['loopDist','loopGain'].forEach(id=>new MutationObserver(syncGoal).observe($(id),{childList:true,characterData:true,subtree:true}));
  new MutationObserver(syncGoal).observe($('loopResult'),{attributes:true,attributeFilter:['hidden']});
  new MutationObserver(syncGoal).observe($('workoutTotals'),{childList:true});

  syncState(); syncGoal();
})();

/* ===== Séance v3 : version ordinateur ===== */
(function(){
  const $=(id)=>document.getElementById(id);
  const desk=window.matchMedia('(min-width: 961px)');
  const mapBox=document.querySelector('.se-map'), res=$('loopResult'), card2=document.querySelectorAll('.se-card')[1];
  if(!mapBox||!res||!card2) return;

  /* 3. le résultat sur la carte (ordinateur) */
  const home=res.parentNode, homeNext=res.nextSibling;
  function place(){
    if(desk.matches){ res.classList.add('se-result--float'); mapBox.appendChild(res); }
    else { res.classList.remove('se-result--float'); home.insertBefore(res,homeNext); }
    document.body.classList.toggle('se-desk',desk.matches);
    setTimeout(()=>window.dispatchEvent(new Event('resize')),80);
  }
  desk.addEventListener('change',place); place();

  /* 4. profil d'altitude coloré par étapes, sous la carte */
  const prof=document.createElement('div'); prof.className='se-prof'; prof.hidden=true;
  prof.innerHTML='<div class="se-prof__head"><span>Profil de la boucle</span><span id="seProfInfo"></span></div><svg id="seProf" viewBox="0 0 600 100" preserveAspectRatio="none" aria-label="Profil d\'altitude de la boucle"></svg><div class="se-prof__legend"><span><i class="se-dot se-dot--warm"></i>Échauffement</span><span><i class="se-dot se-dot--easy"></i>Facile / récup</span><span><i class="se-dot se-dot--hard"></i>Effort</span></div>';
  mapBox.after(prof);
  const svg=prof.querySelector('#seProf');
  const bounds=()=>{ // [{from,to,kind,s}] en fraction de la boucle
    if(!workout||!workout.vDist) return [{from:0,to:1,kind:'easy',s:null}];
    let acc=0; return workout.steps.map(s=>{ const from=acc/workout.vDist; acc+=s.vDist; return {from,to:acc/workout.vDist,kind:s.kind,s}; });
  };
  function drawProf(){
    if(typeof loop==='undefined'||!loop||!loop.profile||loop.profile.length<2){ prof.hidden=true; return; }
    const p=loop.profile, total=p[p.length-1][0], el=p.map(x=>x[1]);
    const min=Math.min(...el), max=Math.max(...el), range=Math.max(max-min,20);
    const X=d=>d/total*600, Y=e=>92-((e-min)/range)*80;
    const col=KIND_COLORS();
    const at=(f)=>{ const d=f*total; let i=1; while(i<p.length-1&&p[i][0]<d) i++; const t=(d-p[i-1][0])/((p[i][0]-p[i-1][0])||1); return [d,p[i-1][1]+(p[i][1]-p[i-1][1])*t,i]; };
    let html='';
    for(const b of bounds()){
      const [d0,e0]=at(b.from),[d1,e1,i1]=at(b.to), [, , i0]=at(b.from);
      const pts=[[d0,e0],...p.slice(i0,i1),[d1,e1]];
      html+=`<path d="M${X(d0).toFixed(1)},100${pts.map(([d,e])=>`L${X(d).toFixed(1)},${Y(e).toFixed(1)}`).join('')}L${X(d1).toFixed(1)},100Z" fill="${col[b.kind]}" opacity=".55"/>`;
    }
    html+=`<path d="${p.map(([d,e],i)=>`${i?'L':'M'}${X(d).toFixed(1)},${Y(e).toFixed(1)}`).join('')}" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="2" vector-effect="non-scaling-stroke"/><g id="seProfHi"></g>`;
    svg.innerHTML=html;
    $('seProfInfo').textContent=`${Math.round(min)} – ${Math.round(max)} m`;
    prof.hidden=false;
  }
  ['loopGain','loopDist'].forEach(id=>new MutationObserver(drawProf).observe($(id),{childList:true,characterData:true,subtree:true}));
  new MutationObserver(drawProf).observe($('workoutTotals'),{childList:true});
  drawProf();

  /* 5. une étape au survol : elle s'éclaire sur la carte et sur le profil */
  const hiLayer=L.layerGroup().addTo(map);
  const leafs=(items,out=[])=>{ for(const it of items){ if(it.repeat) leafs(it.children,out); else if(it.effort) out.push(it.effort); else if(it.open) out.push(null);} return out; };
  function highlight(efforts){
    hiLayer.clearLayers(); const g=$('seProfHi'); if(g) g.innerHTML='';
    if(!efforts||!efforts.length||typeof loop==='undefined'||!loop||!workout||!workout.vDist) return;
    const line=loop.line, cum=[0];
    for(let i=1;i<line.length;i++) cum.push(cum[i-1]+haversine(line[i-1],line[i]));
    const total=cum[cum.length-1];
    const pt=(d)=>{ let i=1; while(i<line.length-1&&cum[i]<d) i++; const t=(d-cum[i-1])/((cum[i]-cum[i-1])||1); return [[line[i-1][0]+(line[i][0]-line[i-1][0])*t,line[i-1][1]+(line[i][1]-line[i-1][1])*t],i]; };
    bounds().forEach(b=>{
      if(!b.s||!efforts.includes(b.s.effort)) return;
      const d0=b.from*total,d1=b.to*total,[a,i0]=pt(d0),[z,i1]=pt(d1);
      L.polyline([a,...line.slice(i0,i1),z],{color:'#fff',weight:10,opacity:.95,interactive:false}).addTo(hiLayer);
      if(g) g.insertAdjacentHTML('beforeend',`<rect x="${(b.from*600).toFixed(1)}" y="0" width="${Math.max(2,(b.to-b.from)*600).toFixed(1)}" height="100" fill="#fff" opacity=".28"/>`);
    });
  }
  const list=$('workoutSteps');
  list.addEventListener('mouseover',e=>{
    const head=e.target.closest('.se-repeat__head'), li=e.target.closest('li.se-step');
    const all=leafs(workoutTree), lis=[...list.querySelectorAll('li.se-step')];
    if(head){ const inner=[...head.parentNode.querySelectorAll('li.se-step')].map(x=>all[lis.indexOf(x)]); return highlight(inner.filter(Boolean)); }
    if(li) highlight([all[lis.indexOf(li)]].filter(Boolean));
  });
  list.addEventListener('mouseleave',()=>highlight(null));
  // ordinateur : détail des étapes ouvert par défaut (il défile dans la colonne)
  if(desk.matches){ list.classList.add('is-open'); const t=document.querySelector('.se-steps-toggle'); if(t) t.setAttribute('aria-expanded','true'); }

  /* 6. un fichier de séance déposé n'importe où sur la page + Entrée = créer la boucle */
  const zone=document.createElement('div'); zone.className='se-dropall'; zone.innerHTML='<div>Dépose ta séance ici<small>.fit, .zwo, .tcx, .erg, .mrc ou .txt</small></div>'; document.body.appendChild(zone);
  let depth=0;
  const hasFiles=e=>e.dataTransfer&&[...e.dataTransfer.types||[]].includes('Files');
  window.addEventListener('dragenter',e=>{ if(hasFiles(e)){ depth++; zone.classList.add('is-on'); } });
  window.addEventListener('dragleave',e=>{ if(hasFiles(e)&&--depth<=0){ depth=0; zone.classList.remove('is-on'); } });
  window.addEventListener('dragover',e=>{ if(hasFiles(e)) e.preventDefault(); });
  window.addEventListener('drop',e=>{
    depth=0; zone.classList.remove('is-on');
    if(e.defaultPrevented||!e.dataTransfer||!e.dataTransfer.files.length) return;
    e.preventDefault(); importFiles(e.dataTransfer.files);
  });
  $('loopKm').addEventListener('keydown',e=>{ if(e.key==='Enter'&&!$('loopBtn').disabled){ e.preventDefault(); $('loopBtn').click(); } });
})();

/* Accueil (ordinateur) : « Reprendre » en bandeau, calcul rapide dans le premier écran */
(function(){
  const desk=window.matchMedia('(min-width: 861px)');
  const hero=document.querySelector('.h-hero'), grid=document.querySelector('.h-hero__grid'), text=document.querySelector('.h-hero__text');
  if(!hero||!grid||!text) return;

  /* « Reprendre » : bandeau pleine largeur sous le premier écran */
  const resume=document.getElementById('resume');
  if(resume){
    const next=resume.nextElementSibling;
    const band=document.createElement('section'); band.className='h-resume-band'; band.innerHTML='<div class="container"></div>';
    hero.after(band);
    const sync=()=>{ band.hidden=!desk.matches||resume.hidden; };
    const place=()=>{ if(desk.matches) band.firstChild.appendChild(resume); else text.insertBefore(resume,next); sync(); };
    new MutationObserver(sync).observe(resume,{attributes:true,attributeFilter:['hidden']});
    desk.addEventListener('change',place); place();
  }

  /* Calcul rapide : distance + temps → allure */
  const q=document.createElement('div'); q.className='h-quick';
  q.innerHTML='<div class="h-quick__head"><strong>Calcul rapide</strong><span>Distance + temps, et voilà ton allure.</span></div>'
   +'<label>Distance<div class="h-quick__in"><input id="qDist" type="text" inputmode="decimal" autocomplete="off" value="10"><em>km</em></div></label>'
   +'<div class="h-quick__chips"><button type="button" data-d="5">5 km</button><button type="button" data-d="10">10 km</button><button type="button" data-d="21.0975">Semi</button><button type="button" data-d="42.195">Marathon</button></div>'
   +'<label>Temps<div class="h-quick__in"><input id="qTime" type="text" inputmode="numeric" autocomplete="off" value="50:00" placeholder="h:mm:ss"></div></label>'
   +'<div class="h-quick__res" id="qRes"><span>Ton allure</span><strong id="qPace">5:00 /km</strong><em id="qSpeed">12 km/h</em></div>'
   +'<div class="h-quick__eq" id="qEq"></div><p class="h-quick__note" id="qNote" hidden>Estimations (formule de Riegel), pas des promesses.</p>'
   +'<a class="h-quick__more" href="allure.html#routeSection">Et sur mon parcours, montées comprises →</a>';
  grid.appendChild(q);
  const $=(id)=>q.querySelector('#'+id), pad=n=>String(n).padStart(2,'0');
  const num=v=>Number(String(v).replace(',','.').replace(/\s/g,''));
  function parseTime(v){
    const s=String(v).trim().toLowerCase().replace(/\s/g,'').replace(/min$/,'');
    if(!s) return NaN;
    const h=s.match(/^(\d+)h(\d+)?$/); if(h) return Number(h[1])*3600+Number(h[2]||0)*60;
    const p=s.split(':').filter(x=>x!==''); if(!p.length||p.some(x=>!/^\d+$/.test(x))) return NaN;
    const n=p.map(Number); return n.length===1?n[0]*60:n.length===2?n[0]*60+n[1]:n.length===3?n[0]*3600+n[1]*60+n[2]:NaN;
  }
  const fmtT=s=>{ s=Math.round(s); const h=Math.floor(s/3600),m=Math.floor(s%3600/60),r=s%60; return h?`${h}:${pad(m)}:${pad(r)}`:`${m}:${pad(r)}`; };
  const fmtP=s=>{ s=Math.round(s); return `${Math.floor(s/60)}:${pad(s%60)}`; };
  const EQ=[['5 km',5],['10 km',10],['Semi',21.0975],['Marathon',42.195]];
  function calc(){
    const d=num($('qDist').value), t=parseTime($('qTime').value), ok=d>0&&t>0;
    $('qRes').classList.toggle('is-empty',!ok);
    if(!ok){ $('qPace').textContent='—'; $('qSpeed').textContent='Remplis la distance et le temps.'; $('qEq').innerHTML=''; $('qNote').hidden=true; return; }
    $('qPace').textContent=fmtP(t/d)+' /km'; $('qSpeed').textContent=(Math.round(d/(t/3600)*10)/10).toLocaleString('fr-FR')+' km/h';
    if(d>=1.5&&d<=100){
      $('qEq').innerHTML=EQ.map(([l,k])=>`<div><span>${l}</span><strong>${Math.abs(k-d)/k<.01?fmtT(t):fmtT(t*Math.pow(k/d,1.06))}</strong></div>`).join('');
      $('qNote').hidden=false;
    } else { $('qEq').innerHTML=''; $('qNote').hidden=true; }
  }
  q.addEventListener('input',calc);
  q.querySelector('.h-quick__chips').addEventListener('click',e=>{ const b=e.target.closest('[data-d]'); if(!b) return; $('qDist').value=String(b.dataset.d).replace('.',','); calc(); });
  calc();
})();

(() => {
  'use strict';
  const root=document.documentElement;
  const slider=document.querySelector('#ratio');
  const presets=[...document.querySelectorAll('.preset')];
  const beer=document.querySelector('#beerPercent');
  const milk=document.querySelector('#milkPercent');
  const abv=document.querySelector('#abv');
  const tasteName=document.querySelector('#tasteName');
  const tasteText=document.querySelector('#tasteText');
  const glassLabel=document.querySelector('#glassLabel');
  const toggle=document.querySelector('.motion');
  const hero=document.querySelector('.hero');
  const stage=document.querySelector('.glass-stage');
  const glass=document.querySelector('.glass');
  let lastRatio=null;
  const nav=[...document.querySelectorAll('header nav a')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const pointer=matchMedia('(pointer:fine) and (hover:hover)');
  let manualOff=false, observer=null, scheduled=false;
  const clamp=(v)=>Math.max(0,Math.min(100,v));
  const round=(v)=>Math.round((v+Number.EPSILON)*100)/100;
  const fmt=(v)=>String(Math.round(v*10)/10)+'%';
  const color=(a,b,f)=>'#'+a.map((x,i)=>Math.round(x+(b[i]-x)*f).toString(16).padStart(2,'0')).join('');
  const update=(raw)=>{
    const pct=clamp(Number(raw));
    if(!Number.isFinite(pct))return;
    const ratio=pct/100;
    slider.value=String(pct);
    beer.textContent=fmt(pct);
    milk.textContent=fmt(100-pct);
    glassLabel.textContent=fmt(pct)+' KELLY / '+fmt(100-pct)+' MILKIS';
    abv.innerHTML=round(4.5*ratio).toFixed(2)+'<span>%</span>';
    if(lastRatio!==null && lastRatio!==pct && !manualOff && !reduced.matches){abv.classList.remove('changed');void abv.offsetWidth;abv.classList.add('changed');}
    lastRatio=pct;
    slider.setAttribute('aria-valuetext','켈리 '+fmt(pct)+', 밀키스 '+fmt(100-pct));
    root.style.setProperty('--beer',pct+'%');
    root.style.setProperty('--mix-color',color([232,231,218],[203,140,54],ratio));
    root.style.setProperty('--mix-light',color([255,254,244],[250,208,128],ratio));
    presets.forEach(b=>{const active=Math.abs(Number(b.dataset.ratio)-pct)<.05;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
    let title,desc;
    if(pct===0){title='밀키스 단독';desc='밀키스의 달콤하고 부드러운 풍미입니다. 이 설정의 계산상 도수는 0%입니다.'}
    else if(pct<40){title='밀키스 중심';desc='달콤한 우유 풍미가 더 두드러지고 라거 풍미가 상대적으로 약할 것으로 예상됩니다.'}
    else if(pct<65){title='균형형';desc='밀키스의 달콤한 풍미와 라거의 맥아 향이 함께 느껴질 것으로 예상됩니다.'}
    else if(pct<100){title='라거 중심';desc='맥아 풍미가 상대적으로 선명하고 밀키스의 달콤함이 곁들여질 것으로 예상됩니다.'}
    else{title='켈리 단독';desc='라거 본래의 맥아 풍미와 탄산감입니다. 계산상 도수는 4.5%입니다.'}
    tasteName.textContent=title;tasteText.textContent=desc;
  };
  slider.addEventListener('input',()=>update(slider.value));
  presets.forEach(b=>b.addEventListener('click',()=>update(Number(b.dataset.ratio))));
  const onScroll=()=>{
    scheduled=false;
    const y=scrollY;
    root.style.setProperty('--progress',String(Math.max(0,Math.min(1,y/Math.max(1,root.scrollHeight-innerHeight)))));
    if(!manualOff&&!reduced.matches)hero.style.setProperty('--photo-y',Math.min(25,y*.04)+'px');
    const line=innerHeight*.4;
    let active='';
    nav.forEach(link=>{const sec=document.querySelector(link.hash);if(sec&&sec.getBoundingClientRect().top<=line)active=link.hash});
    nav.forEach(link=>{link.classList.toggle('current',link.hash===active);if(link.hash===active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')});
  };
  const tick=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(onScroll)}};
  const resetStage=()=>{stage.style.removeProperty('--spot-x');stage.style.removeProperty('--spot-y');glass.style.removeProperty('--tilt-x');glass.style.removeProperty('--tilt-y');};
  stage.addEventListener('pointermove',e=>{if(manualOff||reduced.matches||!pointer.matches)return;const r=stage.getBoundingClientRect();const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;stage.style.setProperty('--spot-x',x*100+'%');stage.style.setProperty('--spot-y',y*100+'%');glass.style.setProperty('--tilt-y',(x-.5)*13+'deg');glass.style.setProperty('--tilt-x',(.5-y)*10+'deg');},{passive:true});
  stage.addEventListener('pointerleave',resetStage);
  const configure=()=>{
    if(observer)observer.disconnect();
    const off=manualOff||reduced.matches;
    if(off){resetStage();hero.style.setProperty('--photo-x','0px');hero.style.setProperty('--photo-y','0px');}
    root.classList.toggle('motion-off',off);
    root.classList.toggle('js',!off&&'IntersectionObserver'in window);
    toggle.textContent=off?'모션 켜기':'모션 끄기';
    toggle.setAttribute('aria-pressed',String(off));toggle.disabled=reduced.matches;
    if(root.classList.contains('js')){
      observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}}),{threshold:.08});
      document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
    }else document.querySelectorAll('.reveal').forEach(el=>el.classList.add('visible'));
    tick();
  };
  hero.addEventListener('pointermove',e=>{if(manualOff||reduced.matches||!pointer.matches)return;const rect=hero.getBoundingClientRect();hero.style.setProperty('--photo-x',((e.clientX-rect.left)/rect.width-.5)*10+'px')},{passive:true});
  hero.addEventListener('pointerleave',()=>hero.style.setProperty('--photo-x','0px'));
  window.addEventListener('scroll',tick,{passive:true});window.addEventListener('resize',tick,{passive:true});
  toggle.hidden=false;toggle.addEventListener('click',()=>{manualOff=!manualOff;configure()});if(reduced.addEventListener)reduced.addEventListener('change',configure);
  update(75);configure();
})();

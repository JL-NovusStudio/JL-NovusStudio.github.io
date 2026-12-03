(() => {
  'use strict';
  const root = document.documentElement;
  const menu = document.querySelector('#nav-menu');
  const menuButton = document.querySelector('.menu-button');
  const motionButton = document.querySelector('.motion-button');
  const hero = document.querySelector('#inicio');
  const video = document.querySelector('#heroVideo');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const visibleSections = [...document.querySelectorAll('.rv')];
  let pending = false, inView = true;
  function closeMenu(){menu.classList.remove('open');menuButton.setAttribute('aria-expanded','false');menuButton.setAttribute('aria-label','Abrir menú');}
  menuButton.addEventListener('click',()=>{const open=!menu.classList.contains('open');menu.classList.toggle('open',open);menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');});
  menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
  document.addEventListener('click',e=>{if(!e.target.closest('.dock'))closeMenu();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
  function paused(){return reduce.matches||root.dataset.motion==='off';}
  try{if(localStorage.getItem('novus-motion')==='off')root.dataset.motion='off';}catch{}
  function syncMedia(){
    const stop=paused();motionButton.setAttribute('aria-pressed',String(stop));motionButton.setAttribute('aria-label',stop?'Activar animaciones':'Pausar animaciones');motionButton.textContent=stop?'▷':'Ⅱ';motionButton.disabled=reduce.matches;
    if(stop||!inView||document.hidden){video.pause();}else{const play=video.play();if(play)play.catch(()=>{});}
    if(stop)visibleSections.forEach(el=>el.classList.add('in'));
    schedule();
  }
  motionButton.addEventListener('click',()=>{root.dataset.motion=root.dataset.motion==='off'?'on':'off';try{localStorage.setItem('novus-motion',root.dataset.motion);}catch{}syncMedia();});
  reduce.addEventListener('change',syncMedia);document.addEventListener('visibilitychange',syncMedia);
  if('IntersectionObserver' in window){
    const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.08});
    visibleSections.forEach(el=>io.observe(el));root.classList.add('has-reveal');
    const mediaObserver=new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;syncMedia();},{threshold:.01});mediaObserver.observe(hero);
  }
  const links=[...menu.querySelectorAll('a')];const sections=links.map(a=>document.querySelector(a.getAttribute('href')));
  function schedule(){if(!pending){pending=true;requestAnimationFrame(frame);}}
  function frame(){pending=false;const y=scrollY,max=document.documentElement.scrollHeight-innerHeight;root.style.setProperty('--read-progress',max>0?Math.min(1,y/max):0);const r=hero.getBoundingClientRect(),span=Math.max(1,hero.offsetHeight-innerHeight);root.style.setProperty('--hero-progress',paused()?0:Math.max(0,Math.min(1,-r.top/span)));let active=0;sections.forEach((s,i)=>{if(s&&s.getBoundingClientRect().top<230)active=i;});links.forEach((a,i)=>{a.classList.toggle('on',i===active);if(i===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',()=>{if(innerWidth>1080)closeMenu();schedule();},{passive:true});
  const toggle=document.querySelector('#toggle');function themeLabel(){toggle.setAttribute('aria-label',root.dataset.theme==='dark'?'Activar modo claro':'Activar modo oscuro');}
  toggle.addEventListener('click',themeLabel);themeLabel();
  syncMedia();
})();

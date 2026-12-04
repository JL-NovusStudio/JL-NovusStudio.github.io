(() => {
  'use strict';
  const root=document.documentElement, menu=document.querySelector('#nav-menu'), menuButton=document.querySelector('.menu-button');
  const hero=document.querySelector('#inicio'), video=document.querySelector('#heroVideo'), header=document.querySelector('#top'), progressBar=document.querySelector('.read-progress');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)'), sections=[...menu.querySelectorAll('a')].map(a=>document.querySelector(a.getAttribute('href'))), links=[...menu.querySelectorAll('a')], reveals=[...document.querySelectorAll('.rv')];
  const connection=navigator.connection||navigator.mozConnection||navigator.webkitConnection;
  const lite=(navigator.deviceMemory&&navigator.deviceMemory<=4)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4)||Boolean(connection&&connection.saveData);
  root.dataset.performance=lite?'lite':'standard';
  let inView=true, blocked=false, mediaFailed=false, pending=false, playingAttempt=false, active=-1;
  let geometry={heroTop:0,heroHeight:0,viewport:innerHeight,maxScroll:1,tops:[]};
  // Motion preferences still apply to decorative CSS and scrolling, not hero playback.
  function stopped(){return reduce.matches;}
  function closeMenu(){menu.classList.remove('open');menuButton.setAttribute('aria-expanded','false');menuButton.setAttribute('aria-label','Abrir menú');}
  menuButton.addEventListener('click',()=>{const open=!menu.classList.contains('open');menu.classList.toggle('open',open);menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');});
  menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
  document.addEventListener('click',e=>{if(!e.target.closest('.dock'))closeMenu();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
  function updateMediaUI(){
    root.dataset.mediaState=mediaFailed?'error':blocked?'blocked':video.paused?'loading':'playing';
  }
  video.muted=true;video.defaultMuted=true;video.playsInline=true;
  video.autoplay=true;video.loop=true;video.controls=false;
  video.setAttribute('muted','');video.setAttribute('playsinline','');video.setAttribute('webkit-playsinline','');
  const useMobile=matchMedia('(max-width: 800px)').matches||lite;
  video.src=useMobile?video.dataset.mobile:video.dataset.desktop;
  video.preload='auto';
  function playVideo(){
    if(!inView||document.hidden||playingAttempt||!video.paused)return;
    video.muted=true;playingAttempt=true;
    try{
      const attempt=video.play();
      if(attempt&&typeof attempt.then==='function')attempt.then(()=>{
        playingAttempt=false;blocked=false;mediaFailed=false;updateMediaUI();
      }).catch(()=>{playingAttempt=false;blocked=true;updateMediaUI();});
      else playingAttempt=false;
    }catch{playingAttempt=false;blocked=true;updateMediaUI();}
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause();else playVideo();});
  video.addEventListener('playing',()=>{blocked=false;mediaFailed=false;updateMediaUI();});
  let reloads=0;
  video.addEventListener('error',()=>{
    mediaFailed=true;playingAttempt=false;updateMediaUI();
    if(reloads++<1)setTimeout(()=>{video.load();playVideo();},1500);
  });
  video.addEventListener('canplay',playVideo);
  video.addEventListener('loadeddata',playVideo);
  video.addEventListener('pause',()=>{updateMediaUI();if(inView&&!document.hidden)setTimeout(playVideo,250);});
  // Real gestures can resume muted autoplay when a device's power policy blocks it.
  ['pointerup','touchend','click','keydown'].forEach(type=>document.addEventListener(type,playVideo,{passive:true}));
  setInterval(()=>{if(inView&&!document.hidden&&video.paused)playVideo();},2000);
  if('IntersectionObserver' in window){
    const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.06});reveals.forEach(el=>io.observe(el));root.classList.add('has-reveal');
    const mediaObserver=new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;if(inView)playVideo();else video.pause();updateMediaUI();},{threshold:.01});mediaObserver.observe(hero);
  }
  function measure(){const y=scrollY;geometry={heroTop:hero.getBoundingClientRect().top+y,heroHeight:hero.offsetHeight,viewport:innerHeight,maxScroll:Math.max(1,document.documentElement.scrollHeight-innerHeight),tops:sections.map(s=>s?s.getBoundingClientRect().top+y:Infinity)};schedule();}
  function schedule(){if(!pending){pending=true;requestAnimationFrame(frame);}}
  function frame(){
    pending=false;const y=scrollY;
    progressBar.style.transform='scaleX('+Math.min(1,y/geometry.maxScroll)+')';
    header.classList.toggle('scrolled',y>20);header.classList.toggle('dz',geometry.heroTop+geometry.heroHeight-y>80);
    const amount=!stopped()&&!lite&&innerWidth>1080?Math.max(0,Math.min(1,(y-geometry.heroTop)/Math.max(1,geometry.heroHeight-geometry.viewport))):0;
    hero.style.setProperty('--hero-progress',amount.toFixed(3));
    let next=0;geometry.tops.forEach((top,i)=>{if(top-y<230)next=i;});
    if(next!==active){active=next;links.forEach((a,i)=>{a.classList.toggle('on',i===active);if(i===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}
  }
  addEventListener('scroll',schedule,{passive:true});let resizeTimer;
  addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(innerWidth>1080)closeMenu();measure();},100);},{passive:true});
  addEventListener('pageshow',()=>{measure();playVideo();});
  addEventListener('load',measure,{once:true});
  document.querySelectorAll('img[loading="lazy"]').forEach(img=>img.addEventListener('load',measure,{once:true}));
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(measure);
  const toggle=document.querySelector('#toggle');function themeLabel(){toggle.setAttribute('aria-label',root.dataset.theme==='dark'?'Activar modo claro':'Activar modo oscuro');}toggle.addEventListener('click',themeLabel);themeLabel();
  root.dataset.motion='on';
  measure();playVideo();
})();

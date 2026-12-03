(() => {
  'use strict';
  const root=document.documentElement, menu=document.querySelector('#nav-menu'), menuButton=document.querySelector('.menu-button'), motionButton=document.querySelector('.motion-button');
  const hero=document.querySelector('#inicio'), video=document.querySelector('#heroVideo'), retry=document.querySelector('#mediaRetry'), retryLabel=retry.querySelector('.media-retry-label'), header=document.querySelector('#top'), progressBar=document.querySelector('.read-progress');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)'), sections=[...menu.querySelectorAll('a')].map(a=>document.querySelector(a.getAttribute('href'))), links=[...menu.querySelectorAll('a')], reveals=[...document.querySelectorAll('.rv')];
  const connection=navigator.connection||navigator.mozConnection||navigator.webkitConnection;
  const lite=(navigator.deviceMemory&&navigator.deviceMemory<=4)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4)||Boolean(connection&&connection.saveData);
  root.dataset.performance=lite?'lite':'standard';
  let choice=null, inView=true, blocked=false, mediaFailed=false, pending=false, playingAttempt=false, active=-1;
  let geometry={heroTop:0,heroHeight:0,viewport:innerHeight,maxScroll:1,tops:[]};
  // Only remember choices in this tab. Legacy saved pauses never silently stop a new visit.
  try{const saved=sessionStorage.getItem('novus-motion-v2');if(saved==='on'||saved==='off')choice=saved;}catch{}
  function stopped(){return choice==='off'||(choice!=='on'&&reduce.matches);}
  function setChoice(value){choice=value;try{sessionStorage.setItem('novus-motion-v2',value);}catch{}applyPreference();}
  function closeMenu(){menu.classList.remove('open');menuButton.setAttribute('aria-expanded','false');menuButton.setAttribute('aria-label','Abrir menú');}
  menuButton.addEventListener('click',()=>{const open=!menu.classList.contains('open');menu.classList.toggle('open',open);menuButton.setAttribute('aria-expanded',String(open));menuButton.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');});
  menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
  document.addEventListener('click',e=>{if(!e.target.closest('.dock'))closeMenu();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
  function updateMediaUI(){
    const stop=stopped(), needsPlay=blocked||mediaFailed||stop;
    motionButton.setAttribute('aria-pressed',String(stop));motionButton.disabled=false;
    motionButton.setAttribute('aria-label',needsPlay?'Reproducir animación':'Pausar animaciones');motionButton.title=needsPlay?'Reproducir animación':'Pausar animaciones';motionButton.textContent=needsPlay?'▷':'Ⅱ';
    retry.hidden=!(needsPlay&&inView);
    retryLabel.textContent=mediaFailed?'Reintentar animación':'Reproducir animación';
    root.dataset.mediaState=stop?'paused':mediaFailed?'error':blocked?'blocked':video.paused?'loading':'playing';
  }
  video.muted=true;video.defaultMuted=true;video.playsInline=true;
  video.setAttribute('muted','');video.setAttribute('playsinline','');video.setAttribute('webkit-playsinline','');
  const useMobile=matchMedia('(max-width: 800px)').matches||lite;
  video.src=useMobile?video.dataset.mobile:video.dataset.desktop;
  video.preload='metadata';
  function playVideo(userAction=false){
    if(stopped()||!inView||document.hidden){video.pause();updateMediaUI();return;}
    if(playingAttempt&&!userAction)return;
    if(mediaFailed&&userAction){mediaFailed=false;video.load();}
    video.muted=true;playingAttempt=true;
    let attempt;
    try{attempt=video.play();}catch{playingAttempt=false;blocked=true;updateMediaUI();return;}
    if(attempt&&typeof attempt.then==='function')attempt.then(()=>{playingAttempt=false;blocked=false;mediaFailed=false;updateMediaUI();}).catch(error=>{
      playingAttempt=false;
      // A pause caused by leaving the hero is expected, not a playback failure.
      if(error.name==='AbortError'&&(stopped()||!inView||document.hidden))return;
      blocked=true;updateMediaUI();
    });else{playingAttempt=false;updateMediaUI();}
  }
  function applyPreference(){
    root.dataset.motion=stopped()?'off':'on';
    if(stopped()){video.pause();reveals.forEach(el=>el.classList.add('in'));}
    else playVideo();
    updateMediaUI();measure();
  }
  function manualPlay(){setChoice('on');playVideo(true);}
  retry.addEventListener('click',manualPlay);
  motionButton.addEventListener('click',()=>{if(stopped()||blocked||mediaFailed)manualPlay();else setChoice('off');});
  const onReducedChange=()=>{if(choice===null)applyPreference();};
  if(reduce.addEventListener)reduce.addEventListener('change',onReducedChange);else if(reduce.addListener)reduce.addListener(onReducedChange);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause();else playVideo();});
  video.addEventListener('playing',()=>{blocked=false;mediaFailed=false;updateMediaUI();});
  video.addEventListener('error',()=>{mediaFailed=true;playingAttempt=false;updateMediaUI();});
  video.addEventListener('canplay',()=>{if(!blocked)playVideo();});
  video.addEventListener('pause',updateMediaUI);
  // Autoplay may be blocked by power saving or browser policy. A real gesture retries it.
  function gestureRetry(event){if(blocked&&!stopped()&&!event.target.closest('.motion-button,.media-retry'))playVideo(true);}
  document.addEventListener('pointerup',gestureRetry,{passive:true});
  document.addEventListener('keydown',gestureRetry);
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
  applyPreference();
  // If a browser leaves playback pending, always offer a real user-gesture path.
  setTimeout(()=>{if(!stopped()&&inView&&!document.hidden&&(video.readyState<2||video.paused)){blocked=true;updateMediaUI();}},6000);
})();

(()=>{'use strict';const $=s=>document.querySelector(s), img='assets/images/', vid='assets/videos/';const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;document.documentElement.classList.add('js');const dialog=$('#lightbox'),viewer=$('#viewer');function openViewer(src,caption,type='image'){viewer.replaceChildren();let node=document.createElement(type==='video'?'video':'img');if(type==='video'){node.controls=true;node.playsInline=true;node.setAttribute('playsinline','');node.preload='metadata';const source=document.createElement('source');source.src=src;source.type='video/mp4';node.append(source);node.addEventListener('error',()=>{const msg=document.createElement('p');msg.textContent='No se pudo cargar el video. ';const link=document.createElement('a');link.href=src;link.textContent='Abrir archivo MP4';msg.append(link);viewer.append(msg)},{once:true});}else{node.alt=caption;node.src=src;}viewer.append(node);$('#viewer-caption').textContent=caption;if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');if(type==='video'){node.load();node.play().catch(()=>{});}}function closeViewer(){const v=viewer.querySelector('video');if(v){v.pause();v.removeAttribute('src');v.querySelectorAll('source').forEach(x=>x.remove());v.load();}if(typeof dialog.close==='function')dialog.close();else{dialog.removeAttribute('open');viewer.replaceChildren()}}dialog.querySelector('.close').onclick=closeViewer;dialog.addEventListener('click',e=>{if(e.target===dialog)closeViewer()});dialog.addEventListener('close',()=>viewer.replaceChildren());document.querySelectorAll('[data-open=mural]').forEach(button=>button.onclick=()=>openViewer(img+button.dataset.muralFile,button.dataset.muralCaption));
function videos(id,entries){const root=$(id);entries.forEach(([file,title,sub])=>{const b=document.createElement('button');b.className='video-item';if(file==='pena-4')b.classList.add('desktop-extra');b.type='button';b.innerHTML=`<span class="video-poster"><img loading="lazy" src="${img+file}.jpg" alt=""><span class="play"><span aria-hidden="true">▶</span></span></span><strong>${title}</strong><small>${sub}</small>`;b.setAttribute('aria-label','Reproducir '+title);b.onclick=()=>openViewer(vid+file+'.mp4',title+' · '+sub,'video');root.append(b)})}videos('#restoration',[['restauracion-1','Primer día','Inicio de la recuperación'],['restauracion-2','Segundo día','El regreso de Ricardo Geri'],['restauracion-3','Tercer día','Trabajo de restauración'],['restauracion-4','El proceso continúa','Registro complementario']]);videos('#memory-videos',[['memoria-1','La Flor Exacta','Archivo Provincial de la Memoria'],['memoria-2','La obra y la memoria','Registro de la exposición']]);videos('#music-videos',[['concierto','Paola Bernal','Concierto en CasaRitual'],['pena-1','Jordy Vivas','Sonidos andinos']]);
const art=[['archivo-3-3.jpg','La Flor Exacta · material gráfico'],['archivo-3-1.jpg','Folleto de exposición'],['archivo-3-2.jpg','Folleto de exposición · otra vista'],['archivo-1-3.jpg','Registro fotográfico de la muestra'],['archivo-1-4.jpg','Registro en el Archivo Provincial de la Memoria']];const gallery=$('#art-gallery');
// V5 — lateral exhibition carousel, adapted from the supplied 21st.dev reference.
const arrow=dir=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${dir===-1?'m15 5-7 7 7 7':'m9 5 7 7-7 7'}"/></svg>`;
gallery.innerHTML=`<div class="art-viewport"><div class="art-track"></div></div><div class="art-footer"><button type="button" class="art-arrow" aria-label="Imagen anterior">${arrow(-1)}</button><span class="art-caption" aria-live="polite" aria-atomic="true"></span><button type="button" class="art-arrow" aria-label="Imagen siguiente">${arrow(1)}</button></div>`;
gallery.setAttribute('role','region');gallery.setAttribute('aria-roledescription','carrusel');
const stage=gallery.querySelector('.art-viewport'),track=gallery.querySelector('.art-track'),buttons=gallery.querySelectorAll('.art-arrow'),artCaption=gallery.querySelector('.art-caption');
const total=art.length,wrapArt=n=>((n%total)+total)%total;
let current=0,physical=2,wrapping=false,wrapTimer=0,lastSwipe=0;
const slides=[];
for(let p=-2;p<total+2;p++){
 const logical=wrapArt(p),[file,caption]=art[logical],slide=document.createElement('div'),button=document.createElement('button'),photo=new Image();
 slide.className='art-slide';slide.dataset.logical=String(logical);slide.dataset.clone=String(p<0||p>=total);slide.setAttribute('role','group');slide.setAttribute('aria-roledescription','diapositiva');slide.setAttribute('aria-label',`${logical+1} de ${total}`);
 button.type='button';button.className='art-photo';photo.src=img+file;photo.alt=caption;photo.loading=p===0?'eager':'lazy';photo.decoding='async';photo.draggable=false;
 button.append(photo);slide.append(button);track.append(slide);slides.push(slide);
 button.addEventListener('click',()=>{if(Date.now()-lastSwipe<350||wrapping)return;if(logical===current){openViewer(photo.src,caption);return;}const direction=logical===wrapArt(current-1)?-1:logical===wrapArt(current+1)?1:0;if(direction)moveArt(direction);else selectArt(logical);});
 if(matchMedia('(hover: hover) and (pointer: fine)').matches&&!reduced){button.addEventListener('pointermove',e=>{if(!slide.classList.contains('active'))return;const r=button.getBoundingClientRect();button.style.setProperty('--art-x',`${(e.clientX-r.left-r.width/2)/65}px`);button.style.setProperty('--art-y',`${(e.clientY-r.top-r.height/2)/65}px`)});button.addEventListener('pointerleave',()=>{button.style.removeProperty('--art-x');button.style.removeProperty('--art-y')});}
}
function renderArt(instant=false){
 track.classList.toggle('art-instant',instant);
 track.style.setProperty('--art-position',String(physical));
 slides.forEach((slide,i)=>{const active=i===physical,clone=slide.dataset.clone==='true',button=slide.firstElementChild;slide.classList.toggle('active',active);slide.classList.toggle('near',Math.abs(i-physical)===1);slide.classList.toggle('before',i<physical);slide.classList.toggle('after',i>physical);slide.setAttribute('aria-hidden',String(clone||!active));button.tabIndex=active&&!clone?0:-1;button.setAttribute('aria-label',`${active?'Ampliar':'Ver'} ${art[Number(slide.dataset.logical)][1]}`);if(!active){button.style.removeProperty('--art-x');button.style.removeProperty('--art-y')}});
 artCaption.textContent=`${current+1} / ${total} · ${art[current][1]}`;
 if(instant){void track.offsetWidth;track.classList.remove('art-instant');}
}
function finishWrap(){if(!wrapping)return;clearTimeout(wrapTimer);physical=current+2;renderArt(true);wrapping=false;}
track.addEventListener('transitionend',e=>{if(e.target===track&&e.propertyName==='transform')finishWrap()});
function moveArt(direction){if(wrapping)return;current=wrapArt(current+direction);physical+=direction;wrapping=physical<2||physical>=total+2;renderArt(reduced);if(wrapping){if(reduced)finishWrap();else wrapTimer=setTimeout(finishWrap,820)}}
function selectArt(n){if(wrapping)return;current=wrapArt(n);physical=current+2;renderArt(reduced);}
buttons[0].onclick=()=>moveArt(-1);buttons[1].onclick=()=>moveArt(1);
gallery.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();const wasPhoto=e.target.classList.contains('art-photo');moveArt(e.key==='ArrowLeft'?-1:1);if(wasPhoto)buttons[e.key==='ArrowLeft'?0:1].focus({preventScroll:true})}});
let startX=0,startY=0;stage.addEventListener('touchstart',e=>{startX=e.changedTouches[0].clientX;startY=e.changedTouches[0].clientY},{passive:true});stage.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;if(Math.abs(d)>40&&Math.abs(d)>Math.abs(dy)*1.15){lastSwipe=Date.now();moveArt(d<0?1:-1)}},{passive:true});stage.addEventListener('click',e=>{if(Date.now()-lastSwipe<350){e.preventDefault();e.stopPropagation()}},true);renderArt(true);
const house=[["casaritual-v8/casa-carteles.jpeg","Carteles de CasaRitual"],["casaritual-v8/casa-entrada-noche.jpeg","La entrada iluminada · Foto: Magdalena Audap Soubie"],["casaritual-v8/casa-exterior-noche.jpeg","CasaRitual al anochecer · Foto: Magdalena Audap Soubie"],['185605.jpg','Obras y materiales del taller'],['185612.jpg','Sala de exposición'],['185651.jpg','Luz del jardín'],['185856.jpg','Obras y memoria']];// Window Grid: gallery frames open from alternating bottom corners.
const houseGallery=$('#house-gallery');
const windowFrames=[];
house.forEach(([file,cap],index)=>{
  const f=document.createElement('figure'),b=document.createElement('button'),pane=document.createElement('span'),i=new Image(),c=document.createElement('figcaption');
  f.className='window-item';
  b.type='button';b.className='window-frame';b.setAttribute('aria-label','Ampliar '+cap);
  pane.className='window-pane';i.src=img+file;i.alt=cap;i.loading='lazy';i.decoding='async';c.textContent=cap;
  pane.append(i);b.append(pane);b.onclick=()=>openViewer(i.src,cap);f.append(b,c);houseGallery.append(f);windowFrames.push(b);
});
if(!reduced&&'IntersectionObserver' in window&&window.CSS&&CSS.supports('clip-path','inset(74% 0 0 74%)')){
  const opening=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('window-open')}),{rootMargin:'-15% 0px -15% 0px',threshold:0});
  const leaving=new IntersectionObserver(entries=>entries.forEach(e=>{if(!e.isIntersecting&&!e.target.matches(':focus-within'))e.target.classList.remove('window-open')}),{threshold:0});
  houseGallery.classList.add('window-motion');
  windowFrames.forEach(frame=>{opening.observe(frame);leaving.observe(frame);frame.addEventListener('focus',()=>frame.classList.add('window-open'));});
}
function editorialGallery(id,items){const root=$(id);if(!root)return;items.forEach(([file,cap])=>{const f=document.createElement('figure'),b=document.createElement('button'),i=new Image(),c=document.createElement('figcaption');b.type='button';b.className='editorial-photo';i.src=img+file;i.alt=cap;i.loading='lazy';i.decoding='async';c.textContent=cap;b.append(i);b.setAttribute('aria-label','Ampliar '+cap);b.onclick=()=>openViewer(i.src,cap);f.append(b,c);root.append(f)})}
editorialGallery('#book-gallery',[["casaritual-v8/feria-libros-01.jpeg","Libros de la feria"],["casaritual-v8/feria-libros-02.jpeg","Encuentro literario al aire libre"],["casaritual-v8/feria-libros-03.jpeg","La feria en CasaRitual"],["casaritual-v8/feria-libros-04.jpeg","Lecturas y libros"],["casaritual-v8/feria-libros-magdalena.webp","Feria del Libro · Foto: Magdalena Audap Soubie"],['archivo-2-1.jpg','Primera edición · enero de 2026'],['archivo-2-2.jpg','Primera edición · enero de 2026']]);
editorialGallery('#january-art-gallery',[["casaritual-v8/muestras-enero-01.jpeg","Obras en exposición"],["casaritual-v8/muestras-enero-02.jpeg","Montaje en la sala"],["casaritual-v8/muestras-enero-03.jpeg","Detalle de obra y montaje"],["casaritual-v8/muestras-enero-04.jpeg","Obras y objetos expositivos"],["casaritual-v8/muestras-enero-05.jpeg","Exposición en el interior de la casa"]]);
editorialGallery('#exhibition-gallery',[["casaritual-v8/flor-exacta-sala.jpeg","La Flor Exacta · sala de exposición"],["casaritual-v8/firma-mattalia.jpeg","Firma de Jorge Mattalía"],["casaritual-v8/flor-exacta-instalacion.jpeg","La Flor Exacta · instalación"],["casaritual-v8/muestras-detalle.webp","Detalle de una obra expuesta"]]);
editorialGallery('#concert-gallery',[["casaritual-v8/concierto-instrumentos.jpeg","Instrumentos y preparativos · Foto: Magdalena Audap Soubie"],["casaritual-v8/concierto-guitarra-01.jpeg","Concierto acústico"],["casaritual-v8/concierto-guitarra-02.jpeg","La música en CasaRitual"],["casaritual-v8/concierto-guitarra-03.jpeg","Registro de concierto"],["casaritual-v8/concierto-guitarra-04.jpeg","Guitarra y canción"],["casaritual-v8/concierto-encuentro.jpeg","Encuentro musical"]]);
editorialGallery('#school-gallery',[["casaritual-v8/escuelas-01.jpeg","Llegada de estudiantes a CasaRitual"],["casaritual-v8/escuelas-02.jpeg","Encuentro con la comunidad educativa"],["casaritual-v8/escuelas-03.jpeg","Recorrido por la muestra"],["casaritual-v8/escuelas-04.jpeg","Fotografía grupal de una visita"],["casaritual-v8/escuelas-05.jpeg","Conversaciones en la casa"],["casaritual-v8/escuelas-06.jpeg","Visita educativa en el exterior"]]);
editorialGallery('#itinerant-gallery',[["casaritual-v8/itinerante-01.webp","Encuentro y conversación sobre memoria"],["casaritual-v8/itinerante-02.webp","Pabla comparte la obra de Jorge Mattalía"]]);
const spread=[['185519.jpg','Jorge en su taller'],['185927.jpg','La prensa de grabado'],['185444.jpg','La casa antes de su recuperación'],['185541.jpg','El proceso de recuperación'],['casaritual-v8/casa-fachada.jpeg','CasaRitual hoy'],['casaritual-v8/casa-bienvenidos.webp','Bienvenidos a CasaRitual'],['casaritual-v8/estanteria-nini.jpeg','La Estantería de Niní']];spread.forEach(([file,cap],i)=>{const d=document.createElement('button');d.type='button';d.className='spread-photo';d.style.zIndex=String(10-Math.abs(i-3));const p=new Image();p.src=img+file;p.alt=cap;p.loading='lazy';const label=document.createElement('span');label.textContent=cap;d.append(p,label);d.setAttribute('aria-label','Ampliar '+cap);d.onclick=()=>openViewer(p.src,cap);$('#spread-photos').append(d)});const compare=$('#compare');$('#compare-range').oninput=e=>compare.style.setProperty('--split',e.target.value+'%');
const reveal=document.querySelectorAll('.reveal,.gallery-reveal');if('IntersectionObserver'in window&&!reduced){const io=new IntersectionObserver(items=>items.forEach(x=>{if(x.isIntersecting){x.target.classList.add('seen');io.unobserve(x.target)}}),{threshold:.08});reveal.forEach(x=>io.observe(x))}else reveal.forEach(x=>x.classList.add('seen'));const clamp=x=>Math.max(0,Math.min(1,x));const timeline=$('#timeline'),spreadEl=$('#spread'),cards=[...document.querySelectorAll('.spread-photo')],chapters=['obra','artista','casa'].map(x=>document.getElementById(x));let pending=false;function draw(){pending=false;const vh=innerHeight,sy=scrollY;$('#reading').style.transform=`scaleX(${clamp(sy/Math.max(1,document.documentElement.scrollHeight-vh))})`;let active='';chapters.forEach(s=>{if(s.getBoundingClientRect().top<vh*.45)active=s.id});document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+active));const t=timeline.getBoundingClientRect();$('.timeline-progress').style.transform=`scaleY(${clamp((vh*.55-t.top)/t.height)})`;if(reduced||innerWidth<=900)return;const r=spreadEl.getBoundingClientRect(),p=clamp((-r.top+70)/Math.max(1,r.height-vh+70)),smooth=p*p*(3-2*p),mobile=false;cards.forEach((c,i)=>{const o=i-3,abs=Math.abs(o),x=o*(4+Math.min(180,innerWidth*.105)*smooth),y= -o*3+abs*5*smooth,rot=o*(3.5-2*smooth),ry=mobile?0:-o*8*smooth;c.style.transform=`translate(-50%,-50%) translate3d(${x}px,${y}px,0) rotateZ(${rot}deg) rotateY(${ry}deg) scale(${.82+.18*smooth-abs*.035*smooth})`})}function request(){if(!pending){pending=true;requestAnimationFrame(draw)}}addEventListener('scroll',request,{passive:true});addEventListener('resize',request);draw();const docModal=$('#doc-modal'), docPages=$('#doc-pages'), docZoom=$('#doc-zoom');const documents={biografia:{title:'Biografía de Jorge Alberto Mattalía',pages:5},dosier:{title:'CasaRitual Mattalía · Dosier institucional',pages:6}};let previousDocFocus=null;function closeDoc(){if(docModal.close)docModal.close();else docModal.removeAttribute('open');document.body.classList.remove('modal-open');previousDocFocus?.focus();}document.querySelectorAll('[data-doc]').forEach(a=>a.addEventListener('click',e=>{const key=a.dataset.doc,d=documents[key];if(!d)return;e.preventDefault();previousDocFocus=a;$('#doc-title').textContent=d.title;$('#doc-original').href='assets/docs/'+key+'.pdf';docPages.replaceChildren();docPages.classList.remove('zoomed');docZoom.textContent='Ampliar páginas';for(let i=1;i<=d.pages;i++){const f=document.createElement('figure');const p=new Image();p.src='assets/docs/'+key+'-'+i+'.jpg';p.alt=d.title+' — página '+i;p.loading=i===1?'eager':'lazy';p.decoding='async';const cap=document.createElement('figcaption');cap.textContent='Página '+i+' de '+d.pages;f.append(p,cap);docPages.append(f);}if(docModal.showModal)docModal.showModal();else docModal.setAttribute('open','');document.body.classList.add('modal-open');docPages.scrollTop=0;docModal.querySelector('.doc-close').focus();}));docModal.querySelector('.doc-close').onclick=closeDoc;docModal.addEventListener('click',e=>{if(e.target===docModal)closeDoc()});docModal.addEventListener('close',()=>{document.body.classList.remove('modal-open');docPages.replaceChildren();previousDocFocus?.focus()});docZoom.onclick=()=>{const z=docPages.classList.toggle('zoomed');docZoom.textContent=z?'Ajustar al ancho':'Ampliar páginas'};})();

// V9 — Background music and exclusive playback of archival audio / video.
(()=>{
  'use strict';
  const music=document.getElementById('site-music');
  const toggle=document.getElementById('music-toggle');
  const status=document.getElementById('music-status');
  if(!music||!toggle||!status)return;
  let wanted=true, owner=null, attempt=0, failed=false;
  const sync=()=>{
    const audible=!music.paused&&!music.ended;
    const suspended=wanted&&!!owner;
    const on=audible||suspended;
    toggle.classList.toggle('music-on',audible);
    toggle.classList.toggle('music-suspended',suspended);
    toggle.setAttribute('aria-pressed',String(on));
    toggle.setAttribute('aria-label',(on?'Desactivar':'Activar')+' música: Los pájaros de Mattalía, José Luis Aguirre');
    status.textContent=audible?'Desactivar':suspended?'En pausa':failed?'Activar':'Activar';
  };
  const stopMusic=()=>{attempt++;music.autoplay=false;music.pause();sync()};
  const tryMusic=()=>{
    if(!wanted||owner){sync();return}
    const token=++attempt;
    music.volume=.45;
    const result=music.play();
    if(result&&typeof result.then==='function')result.then(()=>{
      if(token!==attempt)return;
      if(!wanted||owner)music.pause();
      sync();
    }).catch(()=>{
      if(token!==attempt)return;
      // Preserve autoplay intent even when the browser requires an interaction.
      // A real pointer or keyboard gesture below retries playback automatically.
      failed=true;sync();
    });
    sync();
  };
  toggle.addEventListener('click',()=>{
    if(wanted&&(!music.paused||owner)){wanted=false;stopMusic()}
    else{wanted=true;failed=false;tryMusic()}
  });
  music.addEventListener('play',()=>{if(!wanted||owner)music.pause();sync()});
  music.addEventListener('pause',sync);
  music.addEventListener('playing',()=>{failed=false;sync()});
  music.addEventListener('error',()=>{wanted=false;failed=true;sync()});
  const isOther=target=>target instanceof HTMLMediaElement&&target!==music;
  document.addEventListener('play',e=>{
    const media=e.target;
    if(!isOther(media))return;
    const previous=owner;
    owner=media;
    stopMusic();
    if(previous&&previous!==media&&!previous.paused)previous.pause();
    sync();
  },true);
  const release=media=>{
    if(owner!==media)return;
    owner=null;
    if(wanted)tryMusic();else sync();
  };
  for(const event of ['pause','ended','error','emptied']){
    document.addEventListener(event,e=>{if(isOther(e.target))release(e.target)},true);
  }
  document.getElementById('lightbox')?.addEventListener('close',()=>{
    if(owner&&owner.tagName==='VIDEO'){const video=owner;owner=null;video.pause();if(wanted)tryMusic();else sync()}
  });
  // Retry from a genuine activation if audible autoplay was refused. Do not
  // interfere with the music toggle, the archival recording or video controls.
  const unlockMusic=e=>{
    if(!e.isTrusted||!wanted||owner||!music.paused)return;
    if(e.type==='keydown'&&(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.key==='Escape'||e.key==='Tab'))return;
    const target=e.target instanceof Element?e.target:null;
    if(target?.closest('#music-toggle,audio,video,.video-item,#lightbox,.voice-player'))return;
    failed=false;tryMusic();
  };
  document.addEventListener('click',unlockMusic,true);
  document.addEventListener('touchend',unlockMusic,{capture:true,passive:true});
  document.addEventListener('keydown',unlockMusic,true);
  // The HTML autoplay attribute starts loading before this controller runs.
  // Explicit playback covers browsers which allow script-triggered autoplay.
  tryMusic();
})();

// V10 — Two mural photographs; slow crossfade and accessible manual controls.
(()=>{
  const hero=document.getElementById('inicio'), play=document.getElementById('hero-mural-play');
  if(!hero||!play)return;
  const images=[...hero.querySelectorAll('.hero-mural')],buttons=[...hero.querySelectorAll('[data-hero-mural]')];
  if(images.length!==2||buttons.length!==2)return;
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  let current=0, automatic=!preference.matches, visible=true, timer=0;
  const display=index=>{
    current=index;
    images.forEach((image,i)=>{image.classList.toggle('is-active',i===index);image.setAttribute('aria-hidden',String(i!==index))});
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
    hero.classList.toggle('hero-portrait-active',index===1);
  };
  const sync=()=>{
    clearInterval(timer);
    const label=automatic?'Pausar cambio automático':'Reanudar cambio automático';
    play.setAttribute('aria-label',label+' de murales');play.title=label;
    play.innerHTML=automatic?'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 5v14M15 5v14"/></svg>':'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M8 5l12 7-12 7z"/></svg>';
    if(automatic&&visible&&!document.hidden)timer=setInterval(()=>display((current+1)%images.length),8500);
  };
  const choose=index=>{display((index+images.length)%images.length);sync()};
  buttons.forEach((button,i)=>button.addEventListener('click',()=>choose(i)));
  hero.querySelector('.hero-arrow-prev').addEventListener('click',()=>choose(current-1));
  hero.querySelector('.hero-arrow-next').addEventListener('click',()=>choose(current+1));
  hero.querySelector('.hero-mural-controls').addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();choose(current+(e.key==='ArrowLeft'?-1:1))}
  });
  const media=hero.querySelector('.hero-media');
  let touch=null;
  media.addEventListener('touchstart',e=>{
    if(e.touches.length!==1){touch=null;return}
    touch={x:e.touches[0].clientX,y:e.touches[0].clientY};
  },{passive:true});
  media.addEventListener('touchcancel',()=>{touch=null},{passive:true});
  media.addEventListener('touchend',e=>{
    if(!touch)return;
    const dx=e.changedTouches[0].clientX-touch.x,dy=e.changedTouches[0].clientY-touch.y;
    touch=null;
    if(Math.abs(dx)>45&&Math.abs(dx)>1.25*Math.abs(dy))choose(current+(dx<0?1:-1));
  },{passive:true});
  play.addEventListener('click',()=>{automatic=!automatic;sync()});
  document.addEventListener('visibilitychange',sync);
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()},{threshold:.15}).observe(hero);
  if(preference.addEventListener)preference.addEventListener('change',e=>{if(e.matches){automatic=false;sync()}});
  display(0);sync();
})();

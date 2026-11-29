// Reveal all current page components and restart cleanly after accessibility changes.
(()=>{
 const pref=matchMedia('(prefers-reduced-motion: reduce)'),desktop=matchMedia('(min-width:1024px) and (pointer:fine)').matches;
 const targets='.home-heading,.home-course,.home-story,.home-next-grid article,.facts-heading,.fact-card,.audience-card,.department-card,.faq details,.practice>div,.contact>div,.parents>div,.day-route article,.newsroom-heading,.news-card,.section-head,.program,.partner-cards>a,.staff-grid article,.service-grid>a,.project-showcase article,.detail-content>section,.visit-layout,.grade-profile,.admissions-quicklinks,.real-compare-card,.saved-item,.page-context,.about>div,.commission-intro,.request-intro,.request-form,.admission-overview article,.social-profile,.student-life-photo,.page-explanation';
 const heroes='.hero-copy,.hero-visual,.page-heading';let observer=null,watched=new WeakSet(),played=new WeakSet(),scheduled=false;
 const running=new Set(),fallback=new Set();
 const disabled=()=>pref.matches||document.documentElement.classList.contains('low-vision')||document.visibilityState==='hidden';
 function inView(el){const r=el.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight-18&&r.height>0&&!el.closest('[hidden],.tool-support')}
 function play(el,delay=0){if(disabled()||played.has(el))return;played.add(el);const hero=el.matches(heroes),image=desktop&&el.matches('.hero-visual'),from=image?'translateX(18px) scale(1.015)':desktop?'translateY(16px)':'translateY(8px)',duration=desktop?(hero?650:460):350;
  if(typeof el.animate==='function'){try{const a=el.animate([{opacity:hero ? 0.16 : 0,transform:from},{opacity:1,transform:'translate(0) scale(1)'}],{duration,delay,easing:'cubic-bezier(.2,.65,.25,1)',fill:'none'});running.add(a);a.onfinish=a.oncancel=()=>running.delete(a);return}catch{}}
  el.style.setProperty('--metu-reveal-from',from);el.style.setProperty('--metu-reveal-duration',duration+'ms');el.style.setProperty('--metu-reveal-delay',delay+'ms');el.classList.add('metu-reveal');fallback.add(el);el.addEventListener('animationend',()=>{el.classList.remove('metu-reveal');fallback.delete(el)},{once:true});
 }
 function scan(){if(disabled())return;let order=0;document.querySelectorAll(targets).forEach(el=>{if(!played.has(el)&&inView(el))play(el,Math.min(order++*45,135))})}
 function collect(){if(disabled())return;document.querySelectorAll(targets).forEach(el=>{if(played.has(el)||watched.has(el)||el.closest('[hidden],.tool-support'))return;if(observer){watched.add(el);observer.observe(el)}});if(!observer)scan()}
 function stop(){observer?.disconnect();observer=null;watched=new WeakSet();for(const a of [...running])a.cancel();running.clear();for(const el of fallback)el.classList.remove('metu-reveal');fallback.clear()}
 function start(){stop();played=new WeakSet();if(disabled())return;if('IntersectionObserver'in window)observer=new IntersectionObserver(entries=>{let order=0;for(const entry of entries)if(entry.isIntersecting&&!disabled()){observer.unobserve(entry.target);play(entry.target,Math.min(order++*45,135))}},{threshold:.08,rootMargin:'0px 0px -18px 0px'});document.querySelectorAll(heroes).forEach((el,i)=>{if(inView(el))play(el,i*90)});collect()}
 window.addEventListener('scroll',()=>{if(observer||scheduled||disabled())return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;scan()})},{passive:true});
 pref.addEventListener?.('change',start);document.addEventListener('metu-accessibility-change',start);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')stop();else start()});window.addEventListener('pagehide',stop);window.addEventListener('pageshow',e=>{if(e.persisted)start()});
 ['main','#news-grid','#program-grid','#real-compare-cards','#saved-programs','#page-content'].forEach(id=>{const el=document.querySelector(id);if(el)new MutationObserver(collect).observe(el,{childList:true})});start();
})();
// Delegated press feedback includes controls created by filters and dialogs.
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),animations=new Map(),ripples=new Set();
 function stop(){animations.forEach(a=>a.cancel());animations.clear();for(const r of [...ripples])r.remove()}
 function feedback(event){
  if(reduced.matches||document.documentElement.classList.contains('low-vision')||typeof Element.prototype.animate!=='function')return;
  if(event.type==='pointerdown'&&(event.button!==0||event.isPrimary===false))return;if(event.type==='click'&&event.detail!==0)return;
  const control=event.target.closest?.('button,.btn,summary,.dock-items>a,.section-navigation a,.hub-card>a,.hub-primary a,.hub-aside a,.section-more');if(control?.matches('a,summary,.setting-button,.menu,[role=tab]'))return;if(!control||control.matches(':disabled,[aria-disabled="true"]'))return;
  animations.get(control)?.cancel();const animation=control.animate([{transform:'scale(1)'},{transform:'scale(.978)',offset:.38},{transform:'scale(1)'}],{duration:260,easing:'cubic-bezier(.2,.7,.3,1)'});animations.set(control,animation);animation.onfinish=animation.oncancel=()=>{if(animations.get(control)===animation)animations.delete(control)};
  control.querySelectorAll(':scope > .interaction-ripple').forEach(e=>e.remove());const rect=control.getBoundingClientRect(),size=Math.max(rect.width,rect.height,40)*2;const ripple=document.createElement('span');ripple.className='interaction-ripple';ripple.setAttribute('aria-hidden','true');ripple.dataset.noTranslate='';const x=event.type==='pointerdown'&&Number.isFinite(event.clientX)?Math.max(0,Math.min(rect.width,event.clientX-rect.left)):rect.width/2,y=event.type==='pointerdown'&&Number.isFinite(event.clientY)?Math.max(0,Math.min(rect.height,event.clientY-rect.top)):rect.height/2;
  ripple.style.width=ripple.style.height=size+'px';ripple.style.left=x-size/2+'px';ripple.style.top=y-size/2+'px';if(getComputedStyle(control).position==='static')control.style.position='relative';control.classList.add('has-press-feedback');control.append(ripple);const pulse=ripple.animate([{transform:'scale(.08)',opacity:.13},{transform:'scale(1)',opacity:0}],{duration:480,easing:'cubic-bezier(.2,.6,.3,1)'});const record={remove(){clearTimeout(record.timer);pulse.cancel();ripple.remove();ripples.delete(record)}};record.timer=setTimeout(()=>record.remove(),510);ripples.add(record);pulse.finished?.then(()=>record.remove(),()=>record.remove());
 }
 document.addEventListener('pointerdown',feedback,{passive:true});document.addEventListener('click',feedback);
 reduced.addEventListener?.('change',()=>{if(reduced.matches)stop()});document.addEventListener('metu-accessibility-change',()=>{if(document.documentElement.classList.contains('low-vision'))stop()});
})();

// Free the reading area on phones; reveal navigation when the reader scrolls up.
(()=>{
 const dock=document.querySelector('.mobile-dock');
 if(!dock)return;
 const mobile=matchMedia('(max-width: 760px)');
 let previous=Math.max(0,window.scrollY),travel=0,direction=0,scheduled=false,keyboard=false;
 function show(hidden){
  document.body.classList.toggle('dock-is-hidden',hidden);
  dock.inert=hidden;
  if(hidden)dock.setAttribute('aria-hidden','true');else dock.removeAttribute('aria-hidden');
 }
 function update(){
  scheduled=false;
  const y=Math.max(0,Math.min(window.scrollY,Math.max(0,document.documentElement.scrollHeight-window.innerHeight)));
  const delta=y-previous;previous=y;
  if(!mobile.matches||y<100||(keyboard&&dock.contains(document.activeElement))){travel=0;direction=0;show(false);return}
  if(Math.abs(delta)<1)return;
  const next=delta>0?1:-1;
  travel=next===direction?travel+Math.abs(delta):Math.abs(delta);direction=next;
  if(travel>=14){show(direction>0);travel=0}
 }
 document.addEventListener('keydown',e=>{if(e.key==='Tab')keyboard=true});
 document.addEventListener('pointerdown',()=>{keyboard=false},{passive:true});
 window.addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(update)}},{passive:true});
 mobile.addEventListener?.('change',()=>{previous=Math.max(0,window.scrollY);travel=0;direction=0;show(false)});
 window.addEventListener('pageshow',()=>{previous=Math.max(0,window.scrollY);show(false)});
})();

// Observe cards rather than tiny number glyphs; keep semantic final values stable.
(()=>{
 const pref=matchMedia('(prefers-reduced-motion: reduce)');
 const values=[...document.querySelectorAll('.fact-value[data-count]')];
 if(!values.length||!('IntersectionObserver'in window)||typeof requestAnimationFrame!=='function')return;
 const active=new Map();let observer=null,completed=new WeakSet();
 const disabled=()=>pref.matches||document.documentElement.classList.contains('low-vision');
 const valueFor=card=>card.querySelector('.fact-value[data-count]');
 function finish(value){const state=active.get(value);if(state)cancelAnimationFrame(state.frame);const visual=value.querySelector('[data-count-visual]');if(visual)visual.textContent=value.dataset.count;active.delete(value)}
 function stop(){observer?.disconnect();observer=null;for(const value of [...active.keys()])finish(value);values.forEach(value=>{if(disabled())finish(value)})}
 function setup(){if(disabled()){stop();return}if(observer)return;
  observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;const card=entry.target,value=valueFor(card);if(!value||completed.has(value))continue;observer?.unobserve(card);if(disabled()){finish(value);continue}completed.add(value);const visual=value.querySelector('[data-count-visual]');if(!visual)continue;visual.textContent='0';const target=Number(value.dataset.count),state={start:performance.now(),frame:0};active.set(value,state);
   function tick(now){if(disabled()||document.visibilityState==='hidden'){finish(value);return}const progress=Math.max(0,Math.min(1,(now-state.start)/1600)),next=String(Math.floor(target*progress));if(visual.textContent!==next)visual.textContent=next;if(progress<1)state.frame=requestAnimationFrame(tick);else finish(value)}state.frame=requestAnimationFrame(tick);
  }},{threshold:.35,rootMargin:'0px 0px -5% 0px'});
  values.forEach(value=>{const card=value.closest('.fact-card');if(card&&!completed.has(value))observer.observe(card)})
 }
 pref.addEventListener?.('change',()=>{if(disabled())stop();else setup()});
 document.addEventListener('metu-accessibility-change',()=>{if(disabled())stop();else setup()});
 window.addEventListener('pageshow',event=>{if(event.persisted){stop();completed=new WeakSet();setup()}});
 setup();
})();

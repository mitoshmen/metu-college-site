(()=>{
 const gallery=document.querySelector('.hero-carousel');if(!gallery)return;
 const images=[...gallery.querySelectorAll('.hero-photo img')];if(images.length<2)return;
 const root=document.documentElement,reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const copy={ru:{title:'Фотографии METU College',alts:['Студенты колледжа METU в учебной аудитории','Студенты колледжа с дипломом фестиваля национальной кухни','Студенты METU с наградой конкурса по метрологии']},kk:{title:'METU College фотосуреттері',alts:['METU колледжінің студенттері оқу аудиториясында','Колледж студенттері ұлттық тағамдар фестивалінің дипломымен','METU студенттері метрология байқауының марапатымен']},en:{title:'METU College photos',alts:['METU College students in a classroom','College students with a national cuisine festival diploma','METU students with a metrology competition award']}};
 let index=0,visible=true,timer=null,fade=null,loading=false,version=0,decoding=null;
 const allowed=()=>!reduced.matches&&visible&&!document.hidden&&!root.classList.contains('low-vision');
 images.forEach((img,i)=>{img.classList.add('hero-slide');img.hidden=i!==0;img.classList.toggle('is-active',i===0);img.setAttribute('aria-hidden',String(i!==0));img.style.zIndex=i===0?'1':'0'});
 function labels(){const t=copy[root.lang]||copy.ru;gallery.setAttribute('aria-label',t.title);images.forEach((img,i)=>img.alt=t.alts[i])}
 function schedule(){clearTimeout(timer);timer=null;if(allowed()&&!loading&&!fade)timer=setTimeout(change,6500)}
 function finish(){if(!fade)return;const f=fade;fade=null;clearTimeout(f.timeout);f.animation?.cancel();f.previous.hidden=true;f.previous.classList.remove('is-active');f.previous.style.zIndex='0';f.next.style.zIndex='1';schedule()}
 function loaded(img,signal){return new Promise((resolve,reject)=>{let settled=false;const timeout=setTimeout(()=>done(false),12000);const ok=()=>done(true),bad=()=>done(false);function done(success){if(settled)return;settled=true;clearTimeout(timeout);img.removeEventListener('load',ok);img.removeEventListener('error',bad);signal.removeEventListener('abort',bad);success?resolve():reject(Error('image unavailable'))}signal.addEventListener('abort',bad,{once:true});if(typeof img.decode==='function')img.decode().then(ok,bad);else if(img.complete)done(!!img.naturalWidth);else{img.addEventListener('load',ok,{once:true});img.addEventListener('error',bad,{once:true})}})}
 async function change(){timer=null;if(!allowed()||loading||fade)return;loading=true;const stamp=version,nextIndex=(index+1)%images.length,next=images[nextIndex],previous=images[index];next.loading='eager';next.hidden=false;next.style.zIndex='2';decoding=new AbortController();try{await loaded(next,decoding.signal);if(stamp!==version||!allowed()){next.hidden=true;return}next.classList.add('is-active');previous.setAttribute('aria-hidden','true');next.setAttribute('aria-hidden','false');index=nextIndex;
 // Keep the previous image fully opaque underneath while the incoming image fades in.
 const animation=next.animate?.([{opacity:0},{opacity:1}],{duration:1100,easing:'cubic-bezier(.4,0,.2,1)',fill:'none'});fade={previous,next,animation,timeout:setTimeout(finish,1150)};if(animation?.finished)animation.finished.then(finish,()=>{});
 }catch{next.hidden=true;next.classList.remove('is-active')}finally{decoding=null;loading=false;if(!fade)schedule()}}
 function sync(){version++;decoding?.abort();clearTimeout(timer);timer=null;if(!allowed())finish();else schedule()}
 document.addEventListener('visibilitychange',sync);reduced.addEventListener?.('change',sync);document.addEventListener('metu-accessibility-change',sync);
 if('IntersectionObserver'in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()},{threshold:.1}).observe(gallery);
 let lastLanguage=root.lang;new MutationObserver(()=>{if(root.lang!==lastLanguage){lastLanguage=root.lang;labels()}}).observe(root,{attributes:true,attributeFilter:['lang']});labels();schedule();
})();

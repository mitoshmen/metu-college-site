(()=>{
 const root=document.documentElement,reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover: hover) and (pointer: fine)');
 const bar=document.createElement('div');bar.className='reading-progress';bar.setAttribute('aria-hidden','true');document.body.append(bar);
 let progressFrame=false;function progress(){progressFrame=false;const total=document.documentElement.scrollHeight-window.innerHeight;bar.style.transform='scaleX('+(total>0?Math.max(0,Math.min(1,window.scrollY/total)):0)+')'}function queue(){if(!progressFrame){progressFrame=true;requestAnimationFrame(progress)}}window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',queue);if('ResizeObserver'in window)new ResizeObserver(queue).observe(document.body);queue();
 let active=null,pending=false,point=null;
 document.addEventListener('pointermove',e=>{if(reduced.matches||!fine.matches||root.classList.contains('low-vision'))return;const card=e.target.closest?.('.program,.news-card,.directory-grid>a');if(active&&active!==card)active.classList.remove('is-pointer-active');active=card;if(!card)return;point={x:e.clientX,y:e.clientY};if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;if(!active||!point)return;const box=active.getBoundingClientRect();active.classList.add('motion-surface','is-pointer-active');active.style.setProperty('--pointer-x',point.x-box.left+'px');active.style.setProperty('--pointer-y',point.y-box.top+'px')})},{passive:true});
 document.addEventListener('pointerout',e=>{if(active&&!(e.relatedTarget instanceof Node&&active.contains(e.relatedTarget))){active.classList.remove('is-pointer-active');active=null}},{passive:true});
 const reset=()=>{active?.classList.remove('is-pointer-active');active=null};reduced.addEventListener?.('change',reset);document.addEventListener('metu-accessibility-change',reset);
 if(document.querySelector('#page-content')){const link=document.createElement('a');link.href='../pages/news.html';link.dataset.noTranslate='';document.querySelector('.footer-links')?.append(link);const labels={ru:'Новости колледжа',kk:'Колледж жаңалықтары',en:'College news'};function label(){link.textContent=labels[root.lang]||labels.ru}let language=root.lang;new MutationObserver(()=>{if(root.lang!==language){language=root.lang;label()}}).observe(root,{attributes:true,attributeFilter:['lang']});label()}
})();

// Short visible labels keep the five mobile destinations readable in every language.
(()=>{
 const root=document.documentElement,dock=document.querySelector('.dock-items');if(!dock)return;
 const labels={ru:{short:['Главная','Каталог','Выбор','Приём','Поиск'],full:['Главная','Программы','Мой выбор','Поступление','Поиск']},kk:{short:['Басты','Каталог','Таңдау','Түсу','Іздеу'],full:['Басты бет','Мамандықтар','Менің таңдауым','Оқуға түсу','Іздеу']},en:{short:['Home','Courses','Saved','Apply','Search'],full:['Home','Programmes','My choice','Admissions','Search']}};
 function render(){const t=labels[root.lang]||labels.ru;[...dock.children].forEach((item,i)=>{item.dataset.noTranslate='';const label=item.querySelector('.dock-label');if(label&&t.short[i]){if(label.textContent!==t.short[i])label.textContent=t.short[i];if(item.getAttribute('aria-label')!==t.full[i])item.setAttribute('aria-label',t.full[i])}})}
 let dockLanguage=root.lang;new MutationObserver(()=>{if(root.lang!==dockLanguage){dockLanguage=root.lang;render()}}).observe(root,{attributes:true,attributeFilter:['lang']});new MutationObserver(render).observe(dock,{childList:true,subtree:true,characterData:true});render();
})();

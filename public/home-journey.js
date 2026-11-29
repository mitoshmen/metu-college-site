(()=>{
 const route=document.querySelector('.home-journey'),hero=document.querySelector('.home-page .hero'),doc=document.documentElement;
 if(!route)return;
 const reduced=matchMedia('(prefers-reduced-motion:reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)'),small=matchMedia('(max-width:760px)'),saveData=!!navigator.connection?.saveData;
 if(saveData)doc.dataset.calmVisuals='true';
 const tabs=[...route.querySelectorAll('[role=tab]')],panels=[...route.querySelectorAll('[role=tabpanel]')],status=route.querySelector('.journey-status');let active=0;
 const canMove=()=>fine.matches&&!reduced.matches&&!saveData&&!doc.classList.contains('low-vision');
 function labels(){const prefix={ru:'Выбран этап:',kk:'Таңдалған кезең:',en:'Selected stage:'}[doc.lang]||'Выбран этап:';status.textContent=prefix+' '+tabs[active].textContent.trim()}
 function select(index,focus=false){active=index;tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;panels[i].hidden=i!==index});route.dataset.journeyStage=tabs[index].id.replace('journey-tab-','');labels();if(focus)tabs[index].focus({preventScroll:true})}
 tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>select(i));tab.addEventListener('keydown',event=>{let index=i;if(event.key==='ArrowRight')index=(i+1)%tabs.length;else if(event.key==='ArrowLeft')index=(i+tabs.length-1)%tabs.length;else if(event.key==='Home')index=0;else if(event.key==='End')index=tabs.length-1;else if(small.matches&&event.key==='ArrowDown')index=(i+2)%tabs.length;else if(small.matches&&event.key==='ArrowUp')index=(i+tabs.length-2)%tabs.length;else return;event.preventDefault();select(index,true)})});
 route.classList.add('journey-enhanced');route.querySelector('.journey-tabs').hidden=false;select(0);
 new MutationObserver(labels).observe(doc,{attributes:true,attributeFilter:['lang']});
})();

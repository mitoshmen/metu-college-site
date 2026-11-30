import{chromium}from'playwright';import assert from'node:assert/strict';
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:4173',browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});let states=0;const errors=[];
try{
for(const width of [320,393,430,1366]){const context=await browser.newContext({viewport:{width,height:900},isMobile:width<760,hasTouch:width<760,reducedMotion:'reduce'});const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
 for(const route of ['visit.html','pages/partners.html','pages/practice.html','pages/student-life.html','index.html']){
  await page.goto(base+'/'+route);await page.getByRole('button',{name:'Отклонить',exact:true}).click({timeout:500}).catch(()=>{});
  for(const lang of ['ru','kk','en']){await page.locator('#language').selectOption(lang);for(const theme of ['light','dark']){await page.evaluate(t=>document.documentElement.dataset.theme=t,theme);await page.evaluate(()=>document.fonts.ready);const issue=await page.evaluate(()=>{const card=document.querySelector('main .visit-layout');if(card){const bounds=card.getBoundingClientRect();for(const el of card.querySelectorAll('h1,p,.btn,.visit-summary')){const r=el.getBoundingClientRect();if(r.width>0&&(r.left<bounds.left-1||r.right>bounds.right+1||el.scrollWidth>el.clientWidth+2))return 'visit overflow: '+el.tagName+' '+el.textContent.slice(0,35)}}for(const el of document.querySelectorAll('.partner-text-card'))if(parseFloat(getComputedStyle(el).paddingLeft)<20)return 'partner padding';return null});assert.equal(issue,null,`${width} ${route} ${lang} ${theme}`);states++}}
  if(['pages/practice.html','pages/student-life.html','pages/partners.html'].includes(route)){const image=page.locator('main figure img').first();await image.scrollIntoViewIfNeeded();await image.evaluate(x=>x.decode());assert(await image.evaluate(x=>x.naturalWidth>0&&x.getBoundingClientRect().width<=innerWidth));}
 }
 await context.close();
}
for(const width of [320,393,430,1366]){const page=await browser.newPage({viewport:{width,height:900},isMobile:width<760,hasTouch:width<760});await page.goto(base+'/index.html');await page.getByRole('button',{name:'Отклонить',exact:true}).click({timeout:500}).catch(()=>{});await page.waitForTimeout(700);const cta=page.locator('main .hero-admission');await cta.scrollIntoViewIfNeeded();if(width<760)await cta.tap();else await cta.click();await page.waitForURL('**/pages/admissions.html');await page.close()}
assert.deepEqual(errors,[]);console.log(`PASS: ${states} rendered phone/desktop language/theme states; card containment, padding, loaded photos, four real touch/mouse admission navigations; no JavaScript exceptions.`);
}finally{await browser.close()}

const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({channel:'msedge'});try{
 const p=await browser.newPage({viewport:{width:1840,height:1000}});
 await p.goto('https://search.bilibili.com/all?keyword=latex',{waitUntil:'domcontentloaded'});
 await p.evaluate(()=>{window.GM_getValue=()=>({});window.GM_setValue=window.GM_registerMenuCommand=()=>{}});
 await p.addScriptTag({path:'bilibili-search-purify-plus.user.js'});
 const waitPage=n=>p.waitForFunction(n=>document.querySelector('.bsp-controls span')?.innerText.includes(`第 ${n} 页`),n,{timeout:30000});
 await waitPage(2);await p.uncheck('.bsp-controls input');await p.getByText('最多播放',{exact:true}).first().click();await p.waitForURL(/order=click/);await waitPage(1);await p.waitForTimeout(1700);
 console.log('排序后',await p.locator('.bsp-controls span').innerText());assert.equal(await p.locator('[data-bsp-extra]').count(),0);
 await p.check('.bsp-controls input');await waitPage(3);await p.uncheck('.bsp-controls input');console.log('续页',await p.locator('.bsp-controls span').innerText());
 await p.waitForTimeout(1500);
 const before=await p.locator('.bsp-controls span').innerText();
 await p.evaluate(()=>{
   window.originalExtra=document.querySelector('[data-bsp-extra]');
   window.originalBar=document.querySelector('.bsp-controls');
   const u=new URL(location.href);u.searchParams.set('vt','987654');history.replaceState(history.state,'',u);
   for(const selector of ['.vui_pagenation','.video-list > :first-child']){
     const el=document.querySelector(selector);el.replaceWith(el.cloneNode(true));
   }
 });
 await p.waitForTimeout(1200);
 assert.equal(await p.locator('.bsp-controls span').innerText(),before);
 assert(await p.evaluate(()=>window.originalExtra.isConnected&&window.originalBar.isConnected));
 console.log('跟踪参数、分页栏及首张卡片替换后保留进度',before);
 const titles=await p.locator('.video-list h3:visible').allTextContents();console.log(titles.filter(t=>!/latex/i.test(t)));assert(titles.length>0&&titles.every(t=>/latex/i.test(t.normalize("NFKC").replace(/[\s·._‐‑–—-]+/g,""))));assert(await p.locator('[data-bsp-extra]:visible').count()>0);
 await p.click('.bsp-controls button');await p.fill('[name=words]','latex');await p.click('#bsp-options [value=save]');assert.equal(await p.locator('.video-list h3:visible').count(),0);
 await p.getByText('恢复原分页',{exact:true}).click();assert.equal(await p.locator('[data-bsp-extra]').count(),0);assert(await p.isVisible('.vui_pagenation'));console.log('PASS');
}finally{await browser.close()}})();

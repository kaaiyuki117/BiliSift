const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const file = 'bilibili-search-purify-plus.user.js';
(async()=>{
 const browser=await chromium.launch(process.env.BILISIFT_BROWSER==='chromium'?{}:{channel:'msedge'});
 try{
  const p=await browser.newPage({viewport:{width:1200,height:700}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',async r=>{
   const n=Number(new URL(r.request().url()).searchParams.get('page')||1);
   const rows=Array.from({length:36},(_,i)=>`<div><div class="bili-video-card"><a href="/video/BV${n}_${i}"><h3>latex ${i%2?'教程':'乳胶'} ${n}-${i}</h3></a></div></div>`).join('');
   await r.fulfill({contentType:'text/html',body:`<!DOCTYPE html><meta charset=utf-8><style>.video-list{display:grid;grid-template-columns:repeat(4,1fr)}.bili-video-card{height:170px}h3{margin:0}</style><div class="video-list row">${rows}</div><div class="vui_pagenation"><b aria-current="page">${n}</b><button aria-label="下一页" ${n>=3?'disabled':''} onclick="location.search='?keyword=latex&page=${n+1}'">下一页</button></div>`});
  });
  await p.goto('https://search.bilibili.com/all?keyword=latex');
  await p.evaluate(()=>{window.GM_getValue=()=>({auto:false,cache:36});window.GM_setValue=(_,v)=>window.saved=JSON.parse(JSON.stringify(v));window.GM_registerMenuCommand=()=>{}});
  await p.addScriptTag({path:file});
  const count=()=>p.locator('.video-list h3:visible').count();
  assert.equal(await count(),36);
  await p.click('.bsp-controls button');await p.getByText('场景规则',{exact:true}).click();
  await p.check('fieldset:first-child input[type=checkbox]');
  await p.click('#add');await p.fill('fieldset:last-child input:not([type]) >> nth=0','自定义');await p.fill('fieldset:last-child input:not([type]) >> nth=1','rust');
  await p.getByText('配置备份',{exact:true}).click();
  const dl=p.waitForEvent('download');await p.click('#export');const path=await (await dl).path();
  await p.uncheck('fieldset:first-child input[type=checkbox]');await p.setInputFiles('#import',path);
  await p.waitForSelector('fieldset:first-child input:checked');
  await p.click('[value=save]');assert.equal(await count(),18);
  assert.equal(await p.evaluate(()=>saved.scenes.length),5);
  await p.selectOption('.bsp-controls select','black');
  for(const n of [2,3]){
   await p.locator('.bsp-controls').last().locator('button').first().evaluate(b=>b.click());
   await p.waitForFunction(n=>document.querySelector('.bsp-controls span').textContent.includes(`第 ${n} 页`),n);
  }
  await p.waitForTimeout(300);assert.equal(await p.locator('[data-bsp-extra]').count(),72);
  assert.equal(await p.locator('[data-bsp-extra] h3').count(),36);
  await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await p.waitForSelector('a[href="/video/BV3_35"]');
  await p.evaluate(()=>scrollTo(0,1800));await p.waitForTimeout(350);
  await p.check('.bsp-controls input');await p.evaluate(()=>scrollTo(0,1800));await p.waitForTimeout(300);await p.evaluate(()=>history.pushState({},'','/bangumi?keyword=latex'));await p.waitForTimeout(400);
  await p.evaluate(()=>{scrollTo(0,0);history.pushState({},'','/all?keyword=latex')});
  await p.waitForFunction(()=>scrollY>1750,null,{timeout:6000});assert.deepEqual(errors,[]);
  console.log('PASS: scenes, JSON round-trip, 72 cells / 36 active, remount, position');
 }finally{await browser.close()}
})();

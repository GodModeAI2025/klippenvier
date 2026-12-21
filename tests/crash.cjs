'use strict';
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const assert=require('node:assert/strict');
const url=pathToFileURL(path.resolve(process.env.KV_INDEX||'index.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.KV_CHROMIUM});
 try{
  const c=await browser.newContext();
  for(const slot of ['local','solo']){
   const p=await c.newPage();await p.goto(url);
   if(slot==='local')await p.click('#duel');
   await p.click('#'+slot);
   const session=await c.newCDPSession(p);
   await p.keyboard.press('1');
   const event=p.waitForEvent('crash',{timeout:6000});
   session.send('Page.crash').catch(()=>{});
   await event;
   const resumed=await c.newPage();
   await resumed.goto(url);
   if(slot==='local')await resumed.click('#duel');
   await resumed.click('#'+slot);
   await resumed.waitForSelector('#columns button[aria-disabled=false]');
   const moves=await resumed.evaluate(slot=>JSON.parse(localStorage.getItem('klippenvier.1.'+slot)).moves,slot);
   assert.equal(moves[0],'1');assert.equal(moves.length,slot==='local'?1:2);
   assert.match(await resumed.getAttribute('#columns button','aria-label'),/Sonne/);
   console.log(slot,'nach Renderer-Absturz vollständig wiederaufgenommen',moves.length);
   await resumed.close();
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

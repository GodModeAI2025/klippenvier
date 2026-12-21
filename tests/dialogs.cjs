'use strict';
const {chromium,webkit}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const assert=require('node:assert/strict');
const url=pathToFileURL(path.resolve(process.env.KV_INDEX||'index.html')).href;
(async()=>{
for(const engine of [chromium,webkit]){
 const name=engine.name(),browser=await engine.launch({executablePath:process.env['KV_'+name.toUpperCase()]});
 try{
  for(const [width,height] of [[320,568],[512,320],[390,844]]){
   const ctx=await browser.newContext({hasTouch:true,viewport:{width,height}});
   const p=await ctx.newPage();p.setDefaultTimeout(7500);await p.goto(url);
   const snap=async label=>{
     const fits=await p.evaluate(()=>{
       const d=document.getElementById('sheet'),r=d.getBoundingClientRect();
       return d.open&&d.scrollWidth<=d.clientWidth+1&&r.left>=0&&r.top>=0&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5;
     });
     assert(fits,label+' at '+width);
     if(name==='webkit'&&width===390||name==='chromium'&&width!==390)
       await p.screenshot({path:'.temp/'+name+width+'-'+label+'.png'});
   };
   for(const action of ['help','settings','practice','duel']){
     await p.tap('#'+action);await snap(action);await p.tap('#close');
   }
   await p.tap('#duel');await p.tap('#remote');await snap('lobby');
   await p.tap('#turn');await snap('turn');await p.tap('#turnBack');
   await p.tap('#join');await snap('join');await p.tap('#cancel');
   await p.tap('#duel');await p.tap('#remote');await p.tap('#invite');
   await p.waitForSelector('#out,#feedback:not(:empty)');
   if(await p.isVisible('#feedback')){
     console.log(name,'Hinweis bei fehlender Adresse:',await p.textContent('#feedback'));
     await p.getByText('Zurück zur Auswahl').tap();await p.tap('#close');
   }else await p.tap('#cancel');
   assert(await p.isVisible('#home'));console.log(name,width,'Dialoge passen');
   await ctx.close();
  }
 }finally{await browser.close()}
}
})().catch(err=>{console.error(err);process.exitCode=1});

'use strict';
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const url=pathToFileURL(path.resolve(process.env.KV_INDEX||'index.html')).href;
const col=x=>'#columns button:nth-child('+x+')';
const k=name=>'klippenvier.1.'+name;
(async()=>{
for(const engine of [chromium,webkit]){
 const name=engine.name(),browser=await engine.launch({executablePath:process.env['KV_'+name.toUpperCase()]});
 try{
 const errors=[];
 const ctx=await browser.newContext({viewport:{width:1024,height:768},reducedMotion:'reduce'});
 await ctx.addInitScript(()=>{
   if(window.Worker){
     const W=window.Worker;
     window.Worker=class extends W {constructor(...a){super(...a);this.addEventListener('message',()=>window.botUsed=true)}};
   }
   if(window.AudioContext){
     const create=AudioContext.prototype.createOscillator;
     AudioContext.prototype.createOscillator=function(){window.soundCount=(window.soundCount||0)+1;return create.call(this)};
   }
 });
 function observe(page){
   page.setDefaultTimeout(5800);
   page.on('pageerror',err=>{errors.push(String(err));console.log(name,String(err))});
   page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
 }
 let p=await ctx.newPage();observe(p);await p.goto(url);
 const click=sel=>p.click(sel);
 const text=sel=>p.textContent(sel);
 const read=key=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k(key));
 const seed=async(key,moves,round=1)=>{
   await p.evaluate(([key,moves,round])=>localStorage.setItem(key,JSON.stringify({moves,round})),[k(key),moves,round]);
   await p.reload();
 };
 const status=t=>p.waitForFunction(t=>document.getElementById('status').textContent===t,t);
 const idle=()=>p.waitForSelector('#columns button[aria-disabled=false]');
 const local=async()=>{await click('#duel');await click('#local')};
 if(await p.getAttribute('#repo','href')){
   assert.equal(await p.getAttribute('#repo','href'),'https://github.com/GodModeAI2025/klippenvier');
   assert.equal(await p.getAttribute('#repo','target'),'_blank');
 }else{
   await click('#repo');assert.equal(await text('#heading'),'Über Klippenvier');await click('#close');
 }
 await click('#mute');assert.equal((await read('settings')).muted,true);
 await click('#mute');assert.equal((await read('settings')).muted,false);
 await click('#settings');await p.focus('#volume');await p.keyboard.press('ArrowRight');
 assert.equal((await read('settings')).volume,56);
 await click('#adjust');await click('#lv2');assert.equal((await read('settings')).level,2);
 await p.reload();await click('#settings');assert.equal(await p.inputValue('#volume'),'56');
 await click('#close');await click('#help');assert.match(await text('#content'),/Enter/);
 await p.keyboard.press('Escape');
 await click('#solo');assert.equal(await text('#mode'),'Sturm');
 await click('#mode');await click('#lv0');assert.equal(await text('#mode'),'Brise');
 await click('#mode');await click('#lv1');assert.equal(await text('#mode'),'Wind');
 await p.keyboard.press('ArrowRight');
 // Nach dem Schließen des Dialogs liegt Spalte 4 unter dem ruhenden Zeiger.
 await p.dispatchEvent(col(4),'pointerenter',{pointerType:'mouse'});
 await p.keyboard.press('Enter');
 await p.keyboard.press('7');
 await status('Computer denkt …');await p.keyboard.press('6');await idle();
 const s=await read('solo');assert.equal(s.moves.length,2);assert.equal(s.moves[0],'5');
 const observations=await p.evaluate(()=>[window.botUsed,window.soundCount]);
 assert.equal(observations[0],true);assert(observations[1]>=6);
 await click('#back');await click('#solo');assert.equal((await read('solo')).moves,s.moves);
 await click('#again');await click('#no');assert.equal((await read('solo')).moves,s.moves);
 await click('#again');await click('#yes');await idle();assert.equal((await read('solo')).round,2);
 assert.equal((await read('solo')).moves.length,1);
 await seed('solo','121213',2);await click('#solo');await status('Türkis gewinnt');assert.equal((await read('solo')).moves,'1212131');
 await seed('solo','142434',2);await click('#solo');await idle();assert.equal((await read('solo')).moves,'1424344');
 await seed('solo','12',2);await click('#solo');await click('#again');await click('#yes');
 await p.waitForTimeout(1200);assert.deepEqual(await read('solo'),{round:3,moves:''});
 console.log(name,'Solo, Worker, Klang, Sieg, Block, Neustart und Einstellungen bestanden');
 await click('#back');await local();
 const from=await p.locator(col(2)).boundingBox(),to=await p.locator(col(6)).boundingBox();
 const drag=async(x,y)=>{
   await p.mouse.move(from.x+9,from.y+20);await p.mouse.down();
   await p.mouse.move(x,y,{steps:5});await p.mouse.up();
 };
 await drag(to.x+8,to.y-20);assert.equal((await read('local')).moves,'');
 await drag(to.x+8,to.y+30);await idle();assert.equal((await read('local')).moves,'6');
 await p.keyboard.press('ArrowLeft');await p.keyboard.press('Space');await idle();
 assert.equal((await read('local')).moves,'65');
 await seed('local','');await local();
 await p.dblclick(col(4));await idle();assert.equal((await read('local')).moves,'4');
 for(const x of '44444'){await p.keyboard.press(x);await idle()}
 await click(col(4));assert.match(await text('#note'),/voll/);assert.equal((await read('local')).moves,'444444');
 await p.keyboard.press('ArrowLeft');await p.keyboard.press('Enter');
 assert.equal((await read('local')).moves,'4444443');
 // Abrupt tab loss during a fall, without using the menu or waiting for the end of the animation.
 await p.close({runBeforeUnload:false});p=await ctx.newPage();observe(p);await p.goto(url);
 await local();assert.equal((await read('local')).moves,'4444443');await status('Türkis am Zug');
 assert.match(await p.getAttribute(col(3),'aria-label'),/Sonne/);
 await click('#mode');await click('#local');assert.equal((await read('local')).moves,'4444443');
 await seed('local','1223433446');await local();await click(col(4));await status('Bernstein gewinnt');
 await p.screenshot({path:'.temp/'+name+'win.png'});
 await p.keyboard.press('1');await p.click(col(1),{force:true});assert.equal((await read('local')).moves,'12234334464');
 await p.reload();await local();await status('Bernstein gewinnt');await click('#again');await status('Türkis am Zug');
 for(const [moves,result] of [
  ['715451561311163723724666632337222774454455','Remis'],
  ['217142515453721276666115373436225754764334','Türkis gewinnt']
 ]){
   await seed('local',moves.slice(0,-1));await local();await p.keyboard.press(moves.at(-1));await status(result);
   assert.equal((await read('local')).moves,moves);
 }
 console.log(name,'Lokal, Doppelklick, Kante, Spalte voll, Tabverlust, Endstand und Zug 42 bestanden');
 await click('#back');await click('#practice');await click('#p0');await click('#again');await click('#p0');
 await click(col(7));await status('Noch einmal?');await click('#again');
 for(const x of [3,4,4,4]){
   await click('#mode');assert.match(await text('#content'),new RegExp('Spalte '+x));
   await click('#close');await click(col(x));await status('Gelöst!');await click('#again');
 }
 assert.deepEqual(await read('solved'),[0,1,2,3]);await click('#close');
 await p.keyboard.press('Escape');await click('#reset');await click('#no');assert(await read('local'));
 await click('#settings');await click('#reset');await click('#yes');
 for(const key of ['local','settings','solo','solved'])assert.equal(await read(key),null);
 await ctx.close();
 const fallback=await browser.newContext({viewport:{width:390,height:844},hasTouch:true});
 await fallback.addInitScript(()=>{
   Object.defineProperty(window,'localStorage',{get(){throw Error('disabled')}});
   window.RTCPeerConnection=undefined;window.Worker=undefined;
 });
 p=await fallback.newPage();observe(p);await p.goto(url);
 assert(await p.isVisible('#storage'));await p.tap('#duel');await p.tap('#remote');await p.tap('#switch');
 await p.tap(col(3));await idle();assert.match(await p.getAttribute(col(3),'aria-label'),/Sonne/);
 if(name==='chromium'){
   const session=await p.context().newCDPSession(p);
   const send=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints});
   const point=async n=>{
     const r=await p.locator(col(n)).boundingBox();
     return {id:1,x:r.x+r.width/2,y:r.y+r.height/2};
   };
   await send('touchStart',await point(1));await send('touchMove',await point(5));await send('touchCancel');
   assert.match(await p.getAttribute(col(5),'aria-label'),/leer/);
   await send('touchStart',await point(1));await send('touchMove',await point(5));await send('touchEnd');
   await idle();assert.match(await p.getAttribute(col(5),'aria-label'),/Wellen/);
   assert.match(await p.getAttribute(col(1),'aria-label'),/leer/);
 }
 await p.tap('#back');await p.tap('#solo');await p.tap(col(4));await idle();await status('Bernstein am Zug');
 assert.match(await p.getAttribute(col(4),'aria-label'),/Sonne/);
 assert.deepEqual(errors,[]);
 console.log(name,'Alle Taktiken, Lösungswege, Reset und Ausweichwege bestanden');
 await fallback.close();
 }finally{await browser.close()}
}
})().catch(err=>{console.error(err);process.exitCode=1});

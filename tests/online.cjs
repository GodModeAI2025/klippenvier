'use strict';
const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const url=pathToFileURL(path.resolve(process.env.KV_INDEX||'index.html')).href;
const {position}=require('../src/rules');
const col=x=>'#columns button:nth-child('+x+')';
const status=(p,t)=>p.waitForFunction(t=>document.getElementById('status').textContent===t,t);
const idle=p=>p.waitForSelector('#columns button[aria-disabled=false]');
const waitNote=(p,t)=>p.waitForFunction(t=>document.getElementById('note').textContent.includes(t),t);
const checkBoard=async(p,moves,round)=>{
  const pos=position(moves,round);
  const target=Array.from({length:7},(_,x)=>Array.from({length:pos.h[x]},(_,y)=>pos.b[7*y+x]===1?'Sonne':'Wellen').join(', ')||'leer');
  for(let x=0;x<7;x++)assert.equal((await p.getAttribute(col(x+1),'aria-label')).split(', ').slice(1,-1).join(', '),target[x]);
};
(async()=>{
const launch=()=>process.env.KV_NETWORK==='webkit'?webkit.launch({executablePath:process.env.KV_WEBKIT}):chromium.launch({executablePath:process.env.KV_CHROMIUM,args:process.env.KV_DIRECT?['--disable-features=WebRtcHideLocalIpsWithMdns']:[]});
const browser=await launch(),second=await launch();
const errors=[];
try{
 const ch=await browser.newContext({viewport:{width:1024,height:740}}),cg=await second.newContext({viewport:{width:980,height:720}});
 // Observe a real, ordered RTC channel and replay test packets on that channel.
 for(const ctx of [ch,cg])await ctx.addInitScript(()=>{
   if(!window.RTCDataChannel)return;
   const Original=window.RTCPeerConnection;
   window.RTCPeerConnection=class extends Original{
     constructor(config) {
       super(config);
       this.addEventListener('datachannel',e=>{window.pipe=e.channel;e.channel.addEventListener('message',e=>window.receivedPacket=JSON.parse(e.data))});
       this.addEventListener('signalingstatechange',()=>console.log('connection signaling',this.signalingState));
       this.onicegatheringstatechange=()=>console.log('icegathering',this.iceGatheringState);
       this.addEventListener('icecandidate',e=>console.log('candidate',e.candidate?.type,e.candidate?.address?.endsWith('.local')?'mDNS':'other'));
       this.addEventListener('connectionstatechange',()=>console.log('connection',this.connectionState));
       this.addEventListener('iceconnectionstatechange',()=>console.log('ice',this.iceConnectionState));
     }
   };
   const send=RTCDataChannel.prototype.send;
   RTCDataChannel.prototype.send=function(data){
     const m=JSON.parse(data);
     if(!['ping','pong'].includes(m.type)){
       window.packet=m;window.pipe=this;
       if(m.type==='move')window.previousMove=m;
     }
     if(m.type==='move'&&window.loseOne){window.loseOne=false;return}
     send.call(this,data);
   };
 });
 let host=await ch.newPage(),guest=await cg.newPage();
 for(const p of [host,guest]){
   p.setDefaultTimeout(13500);
   p.on('pageerror',err=>{errors.push(String(err));console.log('error',String(err))});
   p.on('console',m=>{if(/^candidate|^connection|^ice/.test(m.text()))console.log(p===host?'host':'guest',m.text())});
   p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
   await p.goto(url);await p.click('#duel');await p.click('#remote');
 }
 async function connect(first=false){
   await host.click('#invite');
   await host.waitForSelector('#out');
   const offer=await host.inputValue('#out');
   assert(offer.startsWith('KV1-'));
   await guest.click('#join');
   if(first){
     await guest.fill('#code','keine Einladung');await guest.click('#process');
     await guest.waitForSelector('#feedback:not(:empty)');
     await host.click('#copy');
     await host.waitForSelector('#feedback:not(:empty)');
   }
   await guest.fill('#code',offer);await guest.click('#process');
   await guest.waitForSelector('#out');const answer=await guest.inputValue('#out');
   assert(answer.startsWith('KV1-'));
   if(first){
     await guest.click('#copy');await guest.waitForSelector('#feedback:not(:empty)');
     await host.fill('#code',offer);await host.click('#process');
     await host.waitForFunction(()=>document.querySelector('#feedback').textContent.includes('passt nicht'));
   }
   await host.fill('#code',answer);await host.click('#process');
   await host.waitForTimeout(1000);
   console.log('status',await host.textContent('#mode'),await guest.textContent('#mode'),await host.locator('#feedback').allTextContents(),await guest.locator('#feedback').allTextContents());
   for(const p of [host,guest])await p.waitForFunction(()=>document.querySelector('#mode').textContent==='Verbunden');
   await guest.waitForFunction(()=>!document.getElementById('note').textContent.includes('Spielstand'));
   assert.equal(await host.evaluate(()=>pipe.readyState),'open');
   assert.equal(await host.evaluate(()=>pipe.label),'klippenvier-v1');
 }
 await host.click('#invite');await host.waitForSelector('#out');await host.click('#cancel');
 await host.click('#duel');await host.click('#remote');
 await connect(true);
 console.log('RTC verbunden, ungültige Codes abgewiesen, Abbruch und beide Kopiertasten geprüft');
 let moves='',round=1;
 const play=async(p,x)=>{
   await idle(p);await p.click(col(x));moves+=x;
   const pos=position(moves,round);
   const target=pos.result===1?'Bernstein gewinnt':pos.next===2?'Türkis am Zug':'Bernstein am Zug';
   for(const page of [host,guest]){
     await status(page,target);await checkBoard(page,moves,round);
   }
 };
 await play(host,1);await play(guest,7);
 await guest.evaluate(()=>{pipe.send(JSON.stringify(previousMove))});
 await host.waitForTimeout(300);await checkBoard(host,moves,1);
 await play(host,2);
 // Simulate transmission loss only for the next proposal. No uncommitted stone should appear.
 await guest.evaluate(()=>window.loseOne=true);
 await guest.click(col(6));await waitNote(guest,'Bestätigung');
 await guest.click('#mode');await guest.click('#yes');
 await status(host,'Getrennt');await status(guest,'Getrennt');
 await checkBoard(host,moves,1);await checkBoard(guest,moves,1);
 await host.reload();await host.click('#duel');await host.click('#remote');
 await guest.click('#mode');
 await connect();
 await idle(guest);await checkBoard(guest,moves,1);
 await guest.evaluate(()=>{pipe.send(JSON.stringify({...previousMove,id:receivedPacket.id,moves:'172',round:0}));pipe.send(JSON.stringify({...previousMove,id:receivedPacket.id,x:99,moves:'172',round:1}))});
 await host.waitForTimeout(180);await checkBoard(host,moves,1);
 console.log('Verlust, Trennung, Neuladen und Wiedereinstieg mit 3 bestätigten Zügen geprüft');
 await play(guest,7);await play(host,3);await play(guest,6);await play(host,4);
 await guest.click(col(1),{force:true});await host.click(col(7),{force:true});
 for(const p of [host,guest])await checkBoard(p,moves,1);
 await host.click('#again');await waitNote(guest,'Revanche');await guest.click('#again');
 moves='';round=2;await idle(guest);
 await play(guest,5);await play(host,4);
 for(const p of [host,guest]){
   await checkBoard(p,moves,2);
   assert.match(await p.textContent('#round'),/Runde 2/);
   assert(!/candidate|KV1-|sdp|ice-pwd|fingerprint/.test(await p.evaluate(()=>JSON.stringify(localStorage))));
 }
 await guest.click('#back');await guest.click('#yes');await status(host,'Getrennt');
 assert.deepEqual(errors,[]);
 console.log('Realer WebRTC-Sieg, gesperrter Endstand, Revanche mit Wechsel und zwei neue Züge bestätigt');
}finally{await second.close();await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

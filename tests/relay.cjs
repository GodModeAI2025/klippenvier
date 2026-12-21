'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,webkit}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const url=pathToFileURL(path.resolve(process.env.KV_INDEX||'index.html')).href;
const [port,user,password]=fs.readFileSync(0,'utf8').trim().split('\n');
const pair=process.argv[2].split('-');
const turn='turn:127.0.0.1:'+port+'?transport=tcp';
const noSecrets=value=>!value.includes(user)&&!value.includes(password);
const click=(p,s)=>p.locator(s).click();
const text=(p,s)=>p.locator(s).textContent();
const ready=p=>p.waitForSelector('#columns button[aria-disabled=false]');
const waitForStatus=(p,t)=>p.waitForFunction(t=>document.getElementById('status').textContent===t,t);
let phase='Start',leak=false;
async function selectTurn(p,invalid=false){
  await click(p,'#turn');
  for(const field of ['turnURL','turnUser','turnPass'])assert.equal((await p.inputValue('#'+field)).length,0);
  await p.fill('#turnURL',turn);await p.fill('#turnUser',user);
  await p.fill('#turnPass',invalid?'rejected-'+password:password);
  await click(p,'#turnApply');await p.waitForSelector('#clearTurn');
  assert.equal(await p.locator('#turnPass').count(),0);
}
async function checkPair(p){
  const paths=await p.evaluate(async()=>{
    const rtc=window.currentRTC;
    const r=await rtc.getStats();
    let pair;
    r.forEach(s=>{if(s.type==='transport'&&s.selectedCandidatePairId)pair=r.get(s.selectedCandidatePairId)});
    if(!pair)r.forEach(s=>{if(s.type==='candidate-pair'&&s.state==='succeeded'&&(s.nominated||s.selected))pair=s});
    const selected=rtc.sctp?.transport?.iceTransport?.getSelectedCandidatePair?.();
    const local=selected?.local?.type||r.get(pair?.localCandidateId)?.candidateType;
    const remote=selected?.remote?.type||r.get(pair?.remoteCandidateId)?.candidateType;
    return {local,remote,policy:rtc.getConfiguration().iceTransportPolicy,state:rtc.iceConnectionState};
  });
  console.log('Ausgewählter Pfad',paths);
  assert.equal(paths.policy,'relay');
  assert.equal(paths.local,'relay');
  assert.equal(paths.remote,'relay');
}
async function verifiedCode(p,type){
  await p.waitForSelector('#out,#feedback:not(:empty)');
  if(!await p.isVisible('#out'))throw Error('Kein Verbindungscode');
  const code=await p.inputValue('#out');
  const content=Buffer.from(code.slice(4),'base64').toString('utf8');
  assert(noSecrets(code)&&noSecrets(content));
  const obj=JSON.parse(content);
  assert.deepEqual(Object.keys(obj).sort(),['id','sdp','type']);
  assert.equal(obj.type,type);
  const candidates=obj.sdp.split(/\r?\n/).filter(l=>l.startsWith('a=candidate:'));
  assert(candidates.length>0&&candidates.every(l=>/ typ relay\b/.test(l)));
  return code;
}
(async()=>{
  const browsers=[],pages=[];
  try{
    for(const name of pair){
      const browser=await ({chromium,webkit})[name].launch({executablePath:process.env['KV_'+name.toUpperCase()]});
      browsers.push(browser);
      const ctx=await browser.newContext({viewport:{width:950,height:720}});
      await ctx.addInitScript(()=>{
        const Base=window.RTCPeerConnection;
        window.RTCPeerConnection=class extends Base{
          constructor(options){super(options);window.currentRTC=this}
        };
      });
      const p=await ctx.newPage();pages.push(p);
      p.on('console',m=>{if(!noSecrets(m.text()))leak=true});
      p.on('pageerror',()=>{leak=true});
      p.on('request',req=>{if(/^https?:/.test(req.url()))leak=true});
      p.setDefaultTimeout(15500);
      await p.goto(url);await click(p,'#duel');await click(p,'#remote');
    }
    const [host,guest]=pages;
    async function checkPrivacy(){
      for(const p of pages){
        const data=await p.evaluate(()=>JSON.stringify([localStorage,sessionStorage,document.documentElement.outerHTML]));
        assert(noSecrets(data)&&!data.includes(turn));assert(!leak);
      }
    }
    phase='Validierung';
    await click(host,'#turn');
    await host.fill('#turnURL','turn:abc@127.0.0.1:3478');
    await host.fill('#turnUser',user);await host.fill('#turnPass',password);
    await click(host,'#turnApply');await host.waitForSelector('#feedback:not(:empty)');
    await click(host,'#turnBack');await selectTurn(host);await click(host,'#clearTurn');
    await checkPrivacy();
    phase='Abgewiesener Zugang';
    await selectTurn(host,true);await click(host,'#invite');
    await host.waitForSelector('#feedback:not(:empty)');
    assert.match(await text(host,'#feedback'),/Relay|TURN/);
    await host.getByText('Zurück zur Auswahl').click();await checkPrivacy();
    console.log('Ungültige Adresse, falscher Zugang, Rückweg und erneuter Aufbau geprüft');
    async function connect(){
      phase='Einladung';
      await selectTurn(host);await click(host,'#invite');
      const offer=await verifiedCode(host,'offer');
      phase='Antwort';
      await selectTurn(guest);await click(guest,'#join');
      await guest.fill('#code',offer);await click(guest,'#process');
      await guest.waitForSelector('#out,#feedback:not(:empty):not(:text-is("Antwort wird erstellt …"))');
      const answer=await verifiedCode(guest,'answer');
      phase='Verbindung';
      await host.fill('#code',answer);await click(host,'#process');
      for(const p of pages)await p.waitForFunction(()=>document.getElementById('mode').textContent==='Verbunden · TURN');
      await checkPrivacy();
      for(const p of pages)await checkPair(p);
    }
    await connect();
    let history='';
    async function move(p,x){
      phase='Zug '+(history.length+1);await ready(p);
      await click(p,'#columns button:nth-child('+x+')');history+=x;
      await host.waitForFunction(m=>JSON.parse(localStorage.getItem('klippenvier.1.host')).moves===m,history);
      if(history.length===7){
        for(const q of pages)await waitForStatus(q,'Bernstein gewinnt');
      }else await ready(p===host?guest:host);
      const labels=q=>q.locator('#columns button').evaluateAll(bs=>bs.map(b=>b.getAttribute('aria-label')));
      for(const q of pages)await q.waitForFunction(n=>[...document.querySelectorAll('#columns button')].reduce((count,b)=>count+(b.getAttribute('aria-label').match(/Sonne|Wellen/g)||[]).length,0)===n,history.length);
      assert.deepEqual(await labels(host),await labels(guest));
    }
    await move(host,1);await move(guest,7);await move(host,2);
    phase='Trennung';
    await click(guest,'#mode');await click(guest,'#yes');
    for(const p of pages){
      await waitForStatus(p,'Getrennt');
      await p.reload();await click(p,'#duel');await click(p,'#remote');
      assert.equal(await p.locator('#clearTurn').count(),0);
    }
    await connect();await ready(guest);
    assert.match(await guest.getAttribute('#columns button:nth-child(2)','aria-label'),/Sonne/);
    console.log('Beide Tabs neu geladen, neue Einladung, drei bestätigte Züge wiederaufgenommen');
    await move(guest,7);await move(host,3);await move(guest,6);await move(host,4);
    phase='Revanche';
    await click(host,'#again');await guest.waitForFunction(()=>document.getElementById('again').textContent==='Annehmen');
    await click(guest,'#again');history='';await ready(guest);
    await move(guest,5);await move(host,4);await checkPrivacy();
    for(const p of pages)assert.match(await text(p,'#round'),/Runde 2/);
    await click(guest,'#back');await click(guest,'#yes');await waitForStatus(host,'Getrennt');
    console.log(pair.join(' ↔ '),'TURN-Partie, Sieg, Revanche und Zugangsschutz bestanden');
  }finally{for(const b of browsers)await b.close()}
})().catch(err=>{
  // Never emit field values, SDP, traces or raw browser exceptions.
  console.error(pair.join(' ↔ '),'Abbruch bei',phase,'Fehlerklasse',err.name,err.stack?.split('\n').filter(l=>l.includes('relay.cjs:')).join(' '));
  process.exitCode=1;
});

const {chromium,webkit}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const url=pathToFileURL(path.resolve('index.html')).href;
const assert=require('node:assert/strict');
(async()=>{
for(const engine of [chromium,webkit]){
 const name=engine.name(),browser=await engine.launch({executablePath:process.env['KV_'+name.toUpperCase()]});
 try{
 for(const [width,height] of [[1440,900],[320,568],[390,844],[512,320],[850,600],[1024,768]]){
  const c=await browser.newContext({viewport:{width,height},hasTouch:width<600});
  const p=await c.newPage(),error=[];
  p.setDefaultTimeout(3000);
  p.on('pageerror',e=>{error.push(e);console.log(String(e))});
  p.on('request',req=>{if(/^https?:/.test(req.url()))error.push(req.url())});
  await p.goto(url);const prefix='.temp/'+name+width;
  await p.screenshot({path:prefix+'start.png'});
  const check=async()=>{
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    for(const b of await p.locator('button:visible').all()){
      const r=await b.boundingBox();
      if(r.x<-.5||r.y<-.5||r.x+r.width>width+.5||r.y+r.height>height+.5)console.log(name,width,await b.getAttribute('id'),r);
    }
  };
  await check();
  const tap=async sel=>width<600?p.tap(sel):p.click(sel);
  await tap('#duel');await tap('#local');
  for(const x of [4,5,4,3,6,3,5,6,5,2]){
    await tap('#columns button:nth-child('+x+')');
    await p.waitForFunction(()=>document.querySelector('#columns button').getAttribute('aria-disabled')==='false' && document.querySelectorAll('#columns button:not([aria-label*="leer"])').length>0);

  }
  await p.locator('#columns button').nth(3).hover();await p.waitForTimeout(220);
  await p.screenshot({path:prefix+'game.png'});await check();
  assert.equal(error.length,0);await c.close();
  console.log(name,width,'ok');
 }
 }finally{await browser.close()}
}
})().catch(e=>{console.error(e);process.exitCode=1});

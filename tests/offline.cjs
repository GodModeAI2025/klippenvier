'use strict';
// Check the release from a local file, with network access disabled.
// Intercept the GitHub navigation before it can leave the browser.
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium,webkit}=require('playwright');
const url=pathToFileURL(path.resolve(process.env.KV_INDEX||'index.html')).href;
const target='https://github.com/GodModeAI2025/klippenvier';

async function verify(engine){
  const name=engine.name();
  const browser=await engine.launch({executablePath:process.env['KV_'+name.toUpperCase()]});
  try {
    const ctx=await browser.newContext({offline:true,viewport:{width:390,height:844},hasTouch:true});
    const requests=[],errors=[];
    await ctx.route(/^https?:\/\//,async route=>{
      requests.push(route.request().url());
      await route.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>Test</title>'});
    });
    const page=await ctx.newPage();
    page.on('pageerror',err=>errors.push(err.name));
    page.setDefaultTimeout(7500);
    await page.goto(url);
    const link=page.getByRole('link',{name:'Privates Projekt auf GitHub öffnen'});
    assert(await link.locator('svg').isVisible());
    assert.equal(await link.getAttribute('href'),target);
    assert.equal(await link.getAttribute('target'),'_blank');
    assert.equal(await link.getAttribute('rel'),'noopener noreferrer');
    assert.deepEqual(requests,[]);
    const [popup]=await Promise.all([ctx.waitForEvent('page',{timeout:7500}),link.tap()]);
    await popup.waitForURL(target,{timeout:7500});
    assert.equal(await popup.evaluate(()=>window.opener===null),true);
    assert.equal(page.url(),url);
    await popup.close();
    await page.tap('#solo');
    await page.tap('#columns button:nth-child(3)');
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem('klippenvier.1.solo')).moves.length===2);
    await page.waitForSelector('#columns button[aria-disabled=false]');
    await page.tap('#back');
    await page.tap('#duel');
    await page.tap('#local');
    await page.keyboard.press('2');
    await page.waitForSelector('#columns button[aria-disabled=false]');
    assert.match(await page.getAttribute('#columns button:nth-child(2)','aria-label'),/Sonne/);
    await page.tap('#back');
    await page.tap('#practice');
    await page.tap('#p0');
    await page.keyboard.press('3');
    await page.waitForFunction(()=>document.getElementById('status').textContent==='Gelöst!');
    await page.tap('#back');
    await page.tap('#duel');
    await page.tap('#remote');
    await page.tap('#turn');
    for(const id of ['turnURL','turnUser','turnPass'])assert.equal(await page.inputValue('#'+id),'');
    if(name==='webkit')await page.screenshot({path:'.temp/webkit390-turn.png'});
    await page.tap('#turnBack');
    await page.tap('#close');
    assert.deepEqual(requests,[target]);
    assert.deepEqual(errors,[]);
    console.log(name,browser.version(),'Link-Klick mit abgefangener Navigation, Solo, Lokal, Taktik und leere TURN-Eingabe offline bestanden');
  } finally {await browser.close()}
}
(async()=>{for(const engine of [chromium,webkit])await verify(engine)})().catch(err=>{console.error(err);process.exitCode=1});

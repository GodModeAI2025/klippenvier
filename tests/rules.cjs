'use strict';
const {position,lines,choose}=require('../src/rules');
const test=require('node:test');
const assert=require('node:assert/strict');
const cases=[
  ['Senkrecht links','1212121',[0,7,14,21]],
  ['Waagerecht links','1727364',[0,1,2,3]],
  ['Waagerecht rechts','4152637',[3,4,5,6]],
  ['Diagonal aufwärts','12234334464',[0,8,16,24]],
  ['Diagonal abwärts','76654554424',[24,18,12,6]]
];
for(const [title,moves,line] of cases)test(title,()=>{
  for(const round of [1,2]){
    assert.equal(position(moves.slice(0,-1),round).result,0);
    const pos=position(moves,round);
    assert.deepEqual(pos.wins,[line]);assert.equal(pos.result,round);
    assert.equal(position(moves+'5',round),null);
    assert.equal(choose(moves,round,2),-1);
  }
});
test('Randüberlauf und Lücken ausgeschlossen, längere Linien und Mehrfachsieg',()=>{
  const b=Array(42).fill(0);
  [5,6,7,8].forEach(i=>b[i]=1);assert.deepEqual(lines(b,6,0),[]);
  assert.equal(position('172746').result,0);
  b.fill(0);[0,1,2,3,4,10,17,24].forEach(i=>b[i]=1);
  assert.deepEqual(lines(b,3,0),[[0,1,2,3,4],[3,10,17,24]]);
});
test('Illegaler Verlauf, volle Spalte und Startrecht',()=>{
  for(const m of ['0','1238',null,42,'1234x','1111111','222222222'])assert.equal(position(m),null);
  assert.equal(position('111111').next,1);
  assert.equal(position('',2).next,2);
  assert.equal(position('',3).next,1);
  assert.equal(position('',0),null);
});
test('Zug 42 – Sieg vor Remis',()=>{
  const draw='715451561311163723724666632337222774454455';
  const win='217142515453721276666115373436225754764334';
  assert.equal(position(draw).result,3);assert.equal(position(win).result,2);
  assert.equal(position(win.slice(0,-1)).result,0);
  assert.equal(position(draw.slice(0,-1)).result,0);
  assert.equal(choose(win.slice(0,-1),1,2),3);
});
test('Computer gewinnt vor Block und blockiert direkte Drohungen',()=>{
  for(const round of [1,2])for(const level of [1,2]){
    for(const [,s] of cases)assert.equal(choose(s.slice(0,-1),round,level),Number(s.at(-1))-1);
    assert.equal(choose('142434',round,level),3);
    assert.equal(choose('172736',round,level),3);
    assert.equal(choose('121212',round,level),0);
    assert.equal(choose('12234334465',round,level),3);
    assert.equal(choose('2637',round,level),3);
  }
});
test('Unabhängige Linienprüfung über 1.000 legale Partien',()=>{
  let seed=7777;
  for(let n=0;n<1000;n++){
    let moves='',pos=position(moves);
    while(!pos.result){
      const ids=[0,1,2,3,4,5,6].filter(i=>pos.h[i]<6);
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      moves+=ids[seed%ids.length]+1;
      pos=position(moves);const by=(x,y)=>pos.b[7*y+x];
      const groups=[];
      for(let y=0;y<6;y++)for(let x=0;x<7;x++){
        if(x<4)groups.push([0,1,2,3].map(d=>by(x+d,y)));
        if(y<3)groups.push([0,1,2,3].map(d=>by(x,y+d)));
        if(x<4&&y<3)groups.push([0,1,2,3].map(d=>by(x+d,y+d)));
        if(x>=3&&y<3)groups.push([0,1,2,3].map(d=>by(x-d,y+d)));
      }
      const win=groups.find(row=>row[0]&&row.every(item=>item===row[0]));
      assert.equal(pos.result,win?win[0]:moves.length===42?3:0);
    }
  }
});

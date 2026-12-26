'use strict';
function drawSeal(c,x,y,p,r=41,alpha=1) {
  c.save();c.translate(x,y);c.scale(r/41,r/41);c.globalAlpha=alpha;
  const teal=p===2, shadow=teal?'#024852':'#7b310c', bright=teal?'#aafcf1':'#fff3ba';
  function disk(size,fill) {
    c.fillStyle=fill;c.beginPath();c.arc(0,0,size,0,Math.PI*2);c.fill();
  }
  function metal(colors) {
    const g=c.createLinearGradient(-18,-35,18,35);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  c.shadowBlur=6;c.shadowOffsetY=3;c.shadowColor='#030812cc';
  disk(41,shadow);c.shadowBlur=0;c.shadowOffsetY=0;c.translate(0,-2);
  disk(40.5,metal(teal?['#ecfff7','#48d2cf','#078081','#76ece1']:['#fffbd9','#ffb43c','#c25c16','#ffca62']));
  disk(36.8,shadow);disk(35.5,bright);
  disk(34,metal(teal?['#73f8e5','#39cfc6','#0ea6ae']:['#ffdf80','#ffb138','#ed7619']));
  const gleam=c.createRadialGradient(-13,-19,1,0,0,34);
  gleam.addColorStop(0,'#fffde8ae');gleam.addColorStop(.59,'#ffffff00');gleam.addColorStop(1,shadow+'4d');
  disk(33.9,gleam);
  c.lineWidth=2.4;c.strokeStyle='#ffffe8ca';
  c.beginPath();c.arc(0,0,38.2,3.54,4.78);c.stroke();
  c.strokeStyle=shadow+'bb';c.beginPath();c.arc(0,0,38.1,.19,1.58);c.stroke();
  c.lineWidth=1.3;c.strokeStyle=shadow;c.setLineDash([1,4.52]);
  c.beginPath();c.arc(0,0,31.5,0,Math.PI*2);c.stroke();c.setLineDash([]);
  c.lineJoin=c.lineCap='round';
  function engraving(color) {
    c.strokeStyle=c.fillStyle=color;c.lineWidth=3.9;
    if(teal){
      for(let j=0;j<3;j++){
        const a=j*9-9;
        c.beginPath();
        c.moveTo(-20,a+2);c.bezierCurveTo(-11,a+5,-9,a-9,1,a-2);
        c.bezierCurveTo(8,a+4,11,a+4,20,a-2);c.stroke();
      }
    } else {
      c.beginPath();c.arc(0,0,10,0,Math.PI*2);c.stroke();
      for(let i=0;i<8;i++){
        c.rotate(Math.PI/4);c.beginPath();c.moveTo(0,-17);c.lineTo(0,i%2?-24:-21);c.stroke();
      }
    }
  }
  c.translate(0,1.8);engraving(bright);c.translate(0,-1.8);engraving(shadow);
  c.restore();
}
function board(canvas,motion) {
  const scale=2,tau=Math.PI*2;
  const bed=document.createElement('canvas'), c=bed.getContext('2d');
  bed.width=bed.height=canvas.height=canvas.width=700*scale;
  c.scale(scale,scale);
  let seed=883;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function circle(x,y,r,fill,stroke,width=1) {
    c.beginPath();c.arc(x,y,r,0,tau);
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
  }
  function grad(x,y,u,v,colors){
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g;
  }
  function path(points,color,stroke,width=1) {
    c.beginPath();
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    if(color){c.closePath();c.fillStyle=color;c.fill()}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
  }
  const py=i=>628-100*Math.floor(i/7),px=i=>50+100*(i%7);
  for(let n=0;n<7;n++) {
    c.save();c.translate(100*n,0);
    const y=70+rand()*6;
    path([0,687,0,y+17,10,y+3,75,y,94,y+6,100,y+22,100,685],'#071422');
    path([2,677,2,y+16,11,y+3,75,y,92,y+6,97,y+21,97,679],
      grad(0,0,98,1,['#566877','#354c60','#284054','#31465a','#1d3145']),'#112333',1.8);
    path([2,642,2,y+14,11,y,75,y-3,93,y+4,95,y+10,73,y+2,13,y+5,6,y+16],'#88959b');
    path([10,y,75,y-3,93,y+4],null,'#f1cb8b',1.6);
    for(let i=0;i<38;i++){
      const a=rand()*90+4,b=y+rand()*548+7;
      path([a,b,a+rand()*13-5,b+26,a+(50-a)*.64,b+65],rand()<.5?'#b4d2f111':'#07183223');
    }
    for(let i=0;i<1650;i++){
      c.fillStyle=rand()<.5?'#d2d7cf21':'#02091429';
      c.fillRect(4+rand()*90,81+rand()*586,.5+rand()*1.7,rand()*3);
    }
    for(let j=0;j<6;j++){
      const v=128+j*100;
      if(j>0) {
        const a=v-51;
        const seam=[3,a+rand()*14-8,20,a-5,34,a,69,a,86,a+rand()*12-5,96,a+16*rand()-8];
        path(seam,null,'#091725a1',2);
        path(seam.map((u,i)=>i%2?u+2:u),null,'#acc8d94f',1.4);
      }
      circle(50,v,45.3,grad(31,v-44,67,v+45,['#0f1f30','#223749','#6b7b83']));
      circle(50,v,42.5,grad(50,v-41,50,v+41,['#030f1f','#0a1c2a','#152b3b']),'#091421',1.6);
      const well=c.createRadialGradient(49,v+11,21,50,v,42);
      well.addColorStop(0,'#76c3d316');well.addColorStop(1,'#01081975');
      circle(50,v,42,well);
      c.strokeStyle='#9fdbeb5c';c.lineWidth=1.8;c.beginPath();c.arc(50,v,44,.68,2.38);c.stroke();
    }
    c.restore();
  }
  path([2,682,7,671,693,671,698,682,693,699,7,699],grad(0,671,0,699,['#dfb178','#976042','#582e20','#895039','#40281f']),'#23181b',2);
  for(let i=0;i<470;i++){
    const x=9+rand()*581,y=673+rand()*23;
    path([x,y,x+30,y-rand()*2,x+rand()*98,y+rand()*2],null,i%2?'#24121845':'#ffb8732a',rand()*1.3);
  }
  for(const x of [18,682])circle(x,684,5,grad(0,678,0,689,['#ffde8a','#a46d38']),'#3d241b',2);
  const k=canvas.getContext('2d');k.scale(scale,scale);
  // Zwei fertige Siegel statt bis zu 42 Verläufen pro Fallbild.
  const seals=[1,2].map(player=>{
    const stamp=document.createElement('canvas');
    stamp.width=stamp.height=100*scale;
    const ink=stamp.getContext('2d');ink.scale(scale,scale);
    drawSeal(ink,50,50,player);return stamp;
  });
  function seal(x,y,p,size=100){
    k.drawImage(seals[p-1],x-size/2,y-size/2,size,size);
  }
  function draw(pos,sel,playing,fall=null) {
    k.clearRect(0,0,700,700);k.drawImage(bed,0,0,700,700);
    for(let i=0;i<7;i++){
      const x=50+i*100, active=playing&&sel===i;
      if(active&&pos.h[i]<6) {
        const y=py(i+7*pos.h[i]), col=pos.next===1?'#ffc766':'#66ede2';
        k.fillStyle=col+'16';k.fillRect(x-47,73,94,y-73);
        k.strokeStyle=col;k.lineWidth=2;k.setLineDash([4,8]);
        k.beginPath();k.moveTo(x,56);k.lineTo(x,y-42);k.stroke();
        k.beginPath();k.arc(x,y,40,0,tau);k.stroke();k.setLineDash([]);
        k.globalAlpha=.54;seal(x,y,pos.next,85);k.globalAlpha=1;
        k.strokeStyle='#fff9dc';k.lineWidth=4;
        k.beginPath();k.moveTo(x-9,y-56);k.lineTo(x,y-48);k.lineTo(x+9,y-56);k.stroke();
      }
      k.beginPath();k.arc(x,35,active?25:20,0,tau);
      const full=pos.h[i]===6;
      k.fillStyle=full?'#652832':active?(pos.next===1?'#ffc766':'#66ede2'):'#081d32ed';k.fill();
      k.lineWidth=1.5;k.strokeStyle=active?'#fff5da':'#ccdeef61';k.stroke();
      k.fillStyle=full?'#ffd4c3':active?'#142036':'#e0e9fa'; k.textAlign='center';k.textBaseline='middle';
      k.font='bold 26px system-ui';k.fillText(full?'×':String(i+1),x,34);
    }
    for(let i=0;i<42;i++) if(pos.b[i]) {
      const x=px(i),y=py(i);
      if(fall!==null&&pos.last===i) {
        const p=Math.min(1,fall/.73),b=(fall-.73)/.27;
        seal(x,35+(y-35)*p*p-(b>0?Math.sin(b*Math.PI)*13*(1-b):0),pos.b[i]);
      } else {
        seal(x,y,pos.b[i]);
        if(i===pos.last && !pos.result){
          k.beginPath();k.arc(x,y-1,44,0,tau);
          k.strokeStyle='#fffae8';k.lineWidth=2.7;k.stroke();
        }
      }
    }
    if(fall===null)for(const row of pos.wins) {
      k.save();k.shadowBlur=24;k.shadowColor='#ffda65';k.strokeStyle='#fffae6';k.lineWidth=5;
      for(const i of row) {k.beginPath();k.arc(px(i),py(i),44,0,tau);k.stroke()}
      k.lineCap='round';k.beginPath();k.moveTo(px(row[0]),py(row[0]));k.lineTo(px(row.at(-1)),py(row.at(-1)));
      k.strokeStyle='#1013229a';k.lineWidth=12;k.stroke();
      k.strokeStyle='#fff9d4';k.lineWidth=6;k.stroke();k.restore();
    }
  }
  let frame;
  function drop(pos,sound,finish){
    let start=performance.now(),played=false;
    const duration=motion.matches?265:190+245*Math.sqrt(py(pos.last)/628);
    function animate(now){
      const f=Math.min(1,Math.max(0,(now-start)/duration));
      if(!played&&(motion.matches||f>=.73)){played=true;sound()}
      draw(pos,-1,false,motion.matches||f===1?null:f);
      if(f<1) frame=requestAnimationFrame(animate);else finish();
    }
    animate(start);
  }
  return {draw,drop,stop:()=>cancelAnimationFrame(frame)};
}

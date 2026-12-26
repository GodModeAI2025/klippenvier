'use strict';
function coast(canvas,motion) {
  const ctx=canvas.getContext('2d',{alpha:false});
  const still=document.createElement('canvas'), c=still.getContext('2d',{alpha:false});
  let seed=412, w,h,H,S,frame,tick=0,previous=0;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const pts=[],beacons=[];
  function shape(k,color,points) {
    k.beginPath();
    for(let i=0;i<points.length;i+=2) k.lineTo(points[i],points[i+1]);
    k.closePath(); k.fillStyle=color; k.fill();
  }
  function line(k,color,size,...p) {
    k.beginPath(); k.lineWidth=size; k.strokeStyle=color;
    for(let i=0;i<p.length;i+=2) k.lineTo(p[i],p[i+1]);
    k.stroke();
  }
  function block(color,x,y,a,b) {c.fillStyle=color;c.fillRect(x,y,a,b)}
  function glow(k,x,y,r,color) {
    const g=k.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    k.fillStyle=g;k.fillRect(x-r,y-r,2*r,2*r);
  }
  function gradient(y,end,colors) {
    const g=c.createLinearGradient(0,y,0,end);
    colors.forEach(([p,col])=>g.addColorStop(p,col));return g;
  }
  function build() {
    const d=Math.min(2,devicePixelRatio||1,2700/Math.max(innerWidth,innerHeight));
    w=innerWidth;h=innerHeight; H=h*.564; S=Math.min(h/890,w/1190);
    seed=3209; pts.length=beacons.length=0;
    canvas.width=still.width=Math.round(w*d);canvas.height=still.height=Math.round(h*d);
    c.setTransform(d,0,0,d,0,0);
    block(gradient(0,H,[[0,'#051728'],[.36,'#133b54'],[.67,'#576d80'],[.85,'#d08173'],[.96,'#ffb678'],[1,'#ffd9a1']]),0,0,w,h);
    glow(c,w*.48,H,h*.56,'#ffa2474a');
    for(let i=0;i<175;i++){
      const x=rand()*w,y=rand()*H*.66,r=rand()**3*1+.4;
      block('rgba(255,235,201,'+(rand()*.63+.13)+')',x,y,r,r);
      if(r>1.34){glow(c,x,y,6,'#ffe7c450');block('#fff3c377',x-2,y,5,1)}
    }
    // Schmale Sichel mit einem kühlen Hof über dem westlichen Leuchtfeuer.
    const moonX=w*.23,moonY=H*.36,r=Math.max(9,24*S);
    glow(c,moonX,moonY,r*4.4,'#a8def33f');
    c.save();c.translate(moonX,moonY);c.rotate(-.64);
    c.beginPath();c.arc(0,0,r,.12,Math.PI-.12);
    c.quadraticCurveTo(0,r*1.04,r*.993,r*.12);
    c.fillStyle='#ffeca9';c.fill();c.restore();
    // Long stratified cloud banks, cut into small facets by the wind.
    for(let j=0;j<26;j++) {
      const y=H*(.24+rand()*.74), x=rand()*w;
      const len=(.09+rand()*.38)*w, a=rand()*h*.045;
      if(x>w*.27 && x<w*.73 && y<H*.83) continue;
      for(let i=0;i<21;i++) {
        const f=rand(), u=x+(f-.5)*len,v=y-a*Math.sin(Math.PI*f)*rand();
        const b=rand()*len*.37,r=rand()*a*.46;
        shape(c,y>H*.63?'#483f5e23':'#9abad313',[u-b,v,u-b*.3,v-r,u,v-r*.84,u+b*.31,v-r*.26,u+b,v,u,v+r*.16]);
        if(i%3===0) line(c,y>H*.6?'#ffcd9a54':'#edd4c52a',.9,u-b*.7,v,u+b*.4,v);
      }
    }
    const sun=w*.5;
    glow(c,sun,H,h*.19,'#ffcc7cca');
    c.beginPath();c.arc(sun,H+h*.006,h*.047,0,7);c.fillStyle='#ffedb9';c.fill();
    block(gradient(H,h,[[0,'#759399'],[.11,'#406576'],[.27,'#265168'],[.57,'#103249'],[1,'#061626']]),0,H,w,h-H);
    for(let j=0;j<3;j++)for(const side of [1,-1]){
      const len=w*(.48-j*.063+rand()*.032),bottom=H+h*(j*.019);
      const points=[0,bottom], base=[];
      for(let i=0;i<=85;i++){
        const f=i/85;
        points.push(f*len,bottom-h*((.16-j*.009)*(1-f)**.9+(.01+rand()*.009)*Math.sin(f*19+j)*(1-f)**.3+rand()*.007));
        base.unshift(f*len);base.splice(1,0,bottom+rand()*2);
      }
      c.save();if(side<0){c.translate(w,0);c.scale(-1,1)}
      shape(c,['#665e70aa','#42546bee','#253e55'][j],points.concat(base));
      for(let i=0;i<18;i++) {let x=rand()*len*.88;block('#ffcf89a6',x,bottom-1-rand()*6,rand()*2,1)}
      c.restore();
    }
    for(let i=0;i<5000;i++){
      const x=rand()*w,f=rand()**1.65,y=H+f*(h-H);
      const len=(1+rand()*16)*(1+f*2.7),v=(1+rand()*1.7)*f;
      shape(c,rand()<.52?'#020e2124':'#96d9df28',[x-len*.5,y,x,y-v,x+len*.5,y,x+len*.2,y+v*.5]);
    }
    for(let i=0;i<690;i++){
      const f=rand()**2, x=sun+(rand()+rand()-1)*(h*.11+f*w*.24),y=H+f*h*.33;
      c.globalAlpha=rand()*(1-f)*.94;
      block(i%2?'#ffcc8f':'#ffb87c',x,y,1+rand()*h*.035,1+f*3);
    }
    c.globalAlpha=1;
    // A cutter just beyond the nearer headland.
    c.save();c.translate(.706*w,H+h*.044);c.scale(S,S);
    shape(c,'#152c41',[-16,0,18,0,11,5,-11,5]);line(c,'#1b3853',1.5,1,1,1,-45);
    shape(c,'#ffe1ae',[-15,-3,-5,-22,0,-41,0,-5]);shape(c,'#b0745d',[4,-32,11,-18,15,-3,4,-5]);
    c.restore();

    function cottage(x,y,s) {
      c.save();c.translate(x,y);c.scale(s,s);
      shape(c,'#c7a38b',[-30,0,-30,-24,-14,-39,1,-24,1,0]);block('#475063',1,-25,48,25);
      block('#333040',31,-44,7,18);shape(c,'#823e36',[-16,-42,33,-42,53,-23,0,-23]);
      line(c,'#2d2937',4,-33,-22,-15,-42,2,-23,54,-23);
      block('#563d3d',-20,-17,11,17);block('#ffca68',-19,-16,9,8);
      for(let i=0;i<3;i++){block('#211f31',7+i*14,-18,9,11);block('#feaf49',8+i*14,-17,6,9);glow(c,12+i*14,-12,16,'#ff962c85')}
      c.restore();
    }
    function lighthouse(x,y,s,side) {
      c.save();c.translate(x,y);c.scale(s*side,s);
      const tr=c.getTransform();beacons.push([tr.e/d,tr.f/d-190*s,s,side]);
      shape(c,'#172337',[-30,2,-17,-166,17,-166,30,2]);
      c.save();c.beginPath();c.moveTo(-29,0);c.lineTo(-16,-165);c.lineTo(16,-165);c.lineTo(29,0);c.clip();
      for(let j=0;j<5;j++) {
        const g=c.createLinearGradient(-24,0,25,0),colors=j%2?
          (side===1?['#422534','#8b3632','#db5530','#ff9952']:['#133649','#19636d','#269493','#72bfb0']):
          ['#414660','#9a979a','#ffdab2','#ffeac6'];
        colors.forEach((v,i)=>g.addColorStop([0,.52,.79,1][i],v));
        block(g,-30,-165+j*33,60,34);
      }
      for(let j=0;j<200;j++)block('#34191f24',rand()*52-26,-160*rand(),rand()*8,rand()*2);
      for(let i=0;i<4;i++){block('#1e283b',-5,-149+i*33,7,13);block('#ffcf72',-4,-147+i*33,4,9)}
      block('#152136',-10,-24,16,24);block('#df8a45',-8,-22,11,7);c.restore();
      shape(c,'#1c2438',[-28,-172,28,-172,16,-160,-16,-160]);block('#101e2d',-27,-175,54,5);
      block('#22283d',-16,-207,32,31);block('#ffb842',-13,-204,26,26);
      for(let i=-13;i<14;i+=9)block('#2c2534',i,-206,2,28);
      shape(c,'#17243a',[-23,-207,0,-226,23,-207]);
      shape(c,'#af5342',[0,-225,19,-209,4,-209]);block('#1a2333',-2,-238,4,19);
      block('#ffc75a',-3,-239,6,5);block('#142135',-23,-210,46,5);
      line(c,'#162130',2,-28,-187,28,-187);
      for(let i=-27;i<=27;i+=6)block('#132037',i,-187,1.8,13);
      glow(c,0,-191,65,'#ffad397e');glow(c,0,-191,32,'#ffbd27e3');glow(c,0,-191,13,'#fffada');
      block('#fff8bb',-5,-197,11,12);c.restore();
    }
    for(const dir of [1,-1]) {
      const x=dir>0?0:w,base=H+h*(dir>0?.104:.145);
      c.save();c.translate(x,base);c.scale(dir,1);
      const L=w*(dir>0?.33:.31),z=dir>0?.401:.432;
      const X=L*z,Y=-h*.169+(w<=600&&w<h?h*.038:0);
      // Fir silhouettes, a fence and the keeper's quarters.
      for(let i=0;i<52;i++){
        const a=rand()*X*.72,b=Y+(rand()-.6)*h*.05,sz=(14+rand()*104)*(1-a/X)*S;
        for(let j=0;j<7;j++){
          const by=b-sz*j/8,m=sz*(.19-j*.019);
          shape(c,'#102737',[a-m,by,a,by-sz*.34,a+m,by+2]);
        }
      }
      cottage(X+42*S,Y+12*S,.86*S);
      cottage(X-58*S,Y+3*S,.72*S);
      lighthouse(X,Y+3*S,(dir>0?1.06:.86)*S,dir);
      line(c,'#122132',1.6,X+73*S,Y-6*S,X+130*S,Y-2*S);
      for(let j=0;j<6;j++)block('#182338',X+(74+j*11)*S,Y-S*(13-j),2*S,22*S);
      const rock=[[0,-.179],[z-.14,-.17],[z,-.176],[z+.22,-.156],[z+.28,-.109],[.72,-.1],[.756,-.042],[.861,-.033],[.91,0],[1,.018],[.86,.047],[.66,.08],[.34,.116],[0,.195]];
      const ridge=rock.map(([u,v])=>[u*L,v*h]);
      shape(c,'#0e2032',ridge.flat());
      for(let j=0;j<9;j++){
        const [u,v]=ridge[j],[a,b]=ridge[j+1];
        const n=Math.floor(Math.abs(a-u)/Math.max(28*S,10))+2;
        for(let k=0;k<n;k++){
          const f=k/n,p=u+(a-u)*f,q=v+(b-v)*f;
          const dx=(a-u)/n, dy=(b-v)/n, m=L*(.017+rand()*.09),r=Math.min(h*(rand()*.145+.036),Math.max(3,h*(.026+.09*(1-p/L)**2)-q)),t=rand()*h*.014;
          const face=rand();
          shape(c,face<.3?'#1e3749':face<.65?'#263f4c':'#152b3e',[p,q-t,p+dx,q+dy-t,p+m*.7,q+r*.7,p-m*.6,q+r]);
          shape(c,'#0b192cba',[p,q-t,p+m*.23,q+r*.59,p-m*.48,q+r,p-m*.12,q+r*.34]);
          shape(c,j<7?'#625144':'#42515a',[p,q-t,p+dx,q+dy-t,p+dx*.44,q+6]);
          if(j<8)line(c,'#f3a55d75',1,p,q-t,p+dx,q+dy-t);
          if(j<4)for(let l=0;l<11;l++){
            const t0=p+dx*rand();
            line(c,'#433934',1,t0,q-t+3,t0+rand()*5*S,q-t-9*S*rand());
          }
        }
      }
      for(let i=0;i<140;i++){
        const f=rand(),p=L*(1.09-.83*f),q=h*(.022+f*f*.091+rand()*.022);
        shape(c,'#a8eeec66',[p,q,p+S*(8+rand()*58),q-rand()*4*S,p+S*4,q+S*2]);
        if(i<65)pts.push([x+p*dir,q+base,rand()*6.28,dir]);
      }
      // Near rocks and windblown grasses.
      for(let i=0;i<44;i++){
        const p=rand()*w*.42,q=(h-base)*(.25+.69*p/(w*.42)+rand()*.27),r=rand()*w*.115;
        shape(c,'#071522',[p-r,h,p-r,q+r*.34,p-r*.55,q,p+r*.19,q+r*.05,p+r,q+r*.6,p+r,h]);
        shape(c,'#162c3b',[p-r,q+r*.34,p-r*.55,q,p+r*.19,q+r*.05,p-r*.38,q+r*.13]);
        if(p<w*.21)for(let j=0;j<30;j++){
          const a=p+rand()*r*.33-r*.38,b=q+r*.1,len=S*(8+rand()*47);
          shape(c,'#071727',[a,b,a-len*.15,b-len*.6,a+len*.33,b-len,a,b-len*.58,a+3,b]);
        }
      }
      c.restore();
    }
    // Fine paper texture on the static artwork only.
    const texture=c.getImageData(0,0,still.width,still.height), data=texture.data;
    for(let i=0;i<data.length;i+=4){
      const noise=(rand()-.5)*9;
      data[i]+=noise;data[i+1]+=noise;data[i+2]+=noise;
    }
    c.putImageData(texture,0,0);ctx.setTransform(d,0,0,d,0,0);
    paint();
  }
  function paint() {
    ctx.drawImage(still,0,0,w,h);
    for(const [x,y,s,side] of beacons){
      // A swallowtail pennant, animated by the same wind on both summits.
      ctx.save();ctx.translate(x,y);ctx.scale(s,s);
      const gust=Math.sin(tick*3.1+side)*2.1,tail=Math.sin(tick*4.4)*3.3;
      line(ctx,'#16293c',2.2,0,-45,0,-64);
      shape(ctx,side>0?'#e37450':'#53bcaf',[1,-63,12,-63+gust,28,-62+tail,21,-57+tail,28,-52+tail,12,-54+gust,1,-53]);
      line(ctx,'#ffe0a6',1,1,-63,12,-63+gust,28,-62+tail);ctx.restore();
      const f=Math.sin(tick*.43+side*2),len=side*w*(.235+.047*f);
      const g=ctx.createLinearGradient(x,y,x+len,y);
      g.addColorStop(0,'#ffeaa994');g.addColorStop(1,'#ffebad00');
      ctx.globalAlpha=.6+.34*f;
      shape(ctx,g,[x,y-3*s,x+len,y+(f*30-55)*s,x+len,y+(f*30+46)*s,x,y+3*s]);
      ctx.globalAlpha=1;
      glow(ctx,x,y,s*(64+6*f),'#ffbc485d');
      glow(ctx,x,y,s*(15+f*2),'#fffacc9a');
    }
    for(let i=0;i<9;i++){
      const u=(i*.382+tick*.0035)%1.3-.15,x=w*u,y=H*(.515+.35*Math.sin(6*i+1));
      const size=(.8+Math.sin(i)*.45)*w*.09;
      shape(ctx,'#b5d8e512',[x-size,y,x-size*.24,y-size*.043,x,y-size*.033,x+size*.2,y-size*.016,x+size,y,x,y+size*.021]);
    }
    for(let i=0;i<7;i++){
      const x=w*((i<4?.205:.69)+(i%4)*.031+Math.sin(tick*.1+i)*.021);
      const y=H*(.665-.078*Math.sin(i*12+1)+Math.cos(tick*.37+i)*.015);
      const len=(6+i%3*3)*S,bend=len*(.26+Math.sin(i+tick*2)*.24);
      line(ctx,'#172434df',Math.max(1,1.9*S),x-len,y-bend,x-len*.46,y-bend-.6,x,y,x+len*.5,y-bend-1,x+len,y-bend);
    }
    for(const [x,y,phase,dir] of pts){
      const t=(tick*.7+phase)%1, s=Math.sin(t*Math.PI);
      ctx.globalAlpha=s*.46;
      line(ctx,'#c1f5f9',1.8*S,x,y,x+s*dir*S*19,y-s*S*1.6);
      ctx.fillStyle='#deffff';ctx.fillRect(x+s*dir*S*8,y-s*S*(4+phase*2),1.6,1.6);
    }
    ctx.globalAlpha=1;
  }
  function animate(now){
    if(now-previous>45){tick+=Math.min(.1,(now-previous)/1000);previous=now;paint()}
    frame=requestAnimationFrame(animate);
  }
  function restart(){
    cancelAnimationFrame(frame);
    if(document.hidden)return;
    build();
    if(!motion.matches)frame=requestAnimationFrame(animate);
  }
  let resize;
  addEventListener('resize',()=>{clearTimeout(resize);resize=setTimeout(restart,90)});
  motion.addEventListener('change',restart);
  document.addEventListener('visibilitychange',restart);
  restart();
}

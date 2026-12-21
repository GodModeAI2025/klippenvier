'use strict';
function rules() {
  // Row zero is the sea floor. Never wrap offsets across a column boundary.
  const inside = (x,y) => x>=0 && x<7 && y>=0 && y<6;
  function lines(b,x,y) {
    const stone=b[x+7*y], matches=[];
    if (!stone) return matches;
    for (const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]) {
      const row=[x+7*y];
      for(const sign of [-1,1]) {
        let i=x+sign*dx,j=y+sign*dy;
        while(inside(i,j) && b[i+7*j]===stone) {
          if(sign<0) row.unshift(i+7*j); else row.push(i+7*j);
          i+=sign*dx; j+=sign*dy;
        }
      }
      if(row.length>=4) matches.push(row);
    }
    return matches;
  }
  function position(moves,round=1) {
    if(typeof moves!=='string' || moves.length>42 || /[^1-7]/.test(moves) ||
       !Number.isSafeInteger(round) || round<1 || round>1e7) return null;
    const b=Array(42).fill(0), h=Array(7).fill(0);
    let next=round%2?1:2, result=0, wins=[],last=-1;
    for(const s of moves) {
      const x=Number(s)-1, y=h[x]++;
      if(result || y===6) return null;
      last=x+7*y;
      b[last]=next;
      wins=lines(b,x,y);
      if(wins.length) result=next;
      next=3-next;
    }
    if(!result && moves.length===42) result=3;
    return {b,h,next,result,wins,last};
  }

  const order=[3,2,4,1,5,0,6], windows=[];
  for(let x=0;x<7;x++) for(let y=0;y<6;y++) {
    for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]) {
      if(inside(x+3*dx,y+3*dy))
        windows.push([0,1,2,3].map(i=>x+i*dx+7*(y+i*dy)));
    }
  }
  function choose(moves,round,level) {
    const pos=position(moves,round);
    if(!pos || pos.result) return -1;
    const {b,h,next}=pos;
    let budget=level===2?97000:3000;
    function evaluate(p) {
      let sum=0;
      for(let i=3;i<42;i+=7) if(b[i]) sum+=b[i]===p?4:-4;
      for(const row of windows) {
        let a=0,c=0;
        for(const i of row) if(b[i]===p) a++; else if(b[i]) c++;
        if(!c) sum+=[0,1,7,43][a];
        if(!a) sum-=[0,1,7,43][c];
      }
      return sum;
    }
    function play(x,p) {
      const y=h[x]++;
      b[x+7*y]=p;
      return lines(b,x,y).length>0;
    }
    function undo(x) { b[x+7*(--h[x])]=0; }
    const legal=order.filter(x=>h[x]<6);
    for(const p of [next,3-next]) for(const x of legal) {
      const win=play(x,p);
      undo(x);
      if(win && (p===next || level>0 || Math.random()<.54)) return x;
    }
    if(level===0) return legal[Math.floor(Math.random()*legal.length)];
    // Iterative deepening keeps only complete frontiers. Negamax with alpha-beta cutoff.
    let candidate=legal[0];
    function search(depth,p,alpha,beta,root) {
      if(--budget<0) return 0;
      if(!depth) return evaluate(p);
      let best=-Infinity;
      for(const x of order) if(h[x]<6) {
        const value=play(x,p)?100000+depth:-search(depth-1,3-p,-beta,-alpha,false);
        undo(x);
        if(budget<0) return 0;
        if(value>best) {
          best=value;
          if(root) candidate=x;
        }
        alpha=Math.max(alpha,best);
        if(alpha>=beta) break;
      }
      return best===-Infinity?0:best;
    }
    let choice=candidate;
    for(let d=1;d<=Math.min(level===2?8:3,42-moves.length);d++) {
      const value=search(d,next,-Infinity,Infinity,true);
      if(budget<0) break;
      choice=candidate;
      if(Math.abs(value)>=100000) break;
    }
    return choice;
  }
  return {position,lines,choose};
}
if(typeof module!=='undefined') module.exports=rules();

'use strict';
(()=>{
const $=id=>document.getElementById(id);
const {position,choose}=rules(),motion=matchMedia('(prefers-reduced-motion: reduce)');
coast($('coast'),motion);
const view=board($('rock'),motion);
[1,2].forEach(p=>drawSeal($(p===1?'amber':'turq').getContext('2d'),58,59,p,51));
const paths={
  git:'M7 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M5 6v12m2 2a2 2 0 1 1-4 0 2 2 0 1 1 4 0M19 18V8q0-4-4-4h-4m3-3-3 3 3 3m7 13a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.8q-1 .4-1 2M12 17v.2',
  settings:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h5m4 0h9M11 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0m6 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0m-5 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  speaker:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
  muted:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
  back:'M15 5l-7 7 7 7',
  play:'M6 4q0-1.6 1.5-.8L21 11q1.6 1 0 2L7.5 20.8Q6 21.6 6 20z',
  pair:'M13 8a4.2 4.2 0 1 1-8.4 0A4.2 4.2 0 1 1 13 8M2 21v-1a6.8 5 0 0 1 13.6 0v1M16 4a4 4 0 0 1 0 8m2 3q4 .7 4 6',
  compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M17 7l-3.3 6.7L7 17l3.3-6.7zM11 11l2 2',
  chev:'M9 5l7 7-7 7',
  close:'M5 5l14 14m0-14L5 19',
  restart:'M4 10a8.6 8.6 0 1 1 1 7M4 4v6h6',
  link:'M10 14a5 5 0 0 1 0-7l4-4a5 5 0 0 1 7 7l-3 3m-4-3a5 5 0 0 1 0 7l-4 4a5 5 0 0 1-7-7l3-3',
  check:'M3 12l6 6L21 5',
  bars:'M5 19v-5m7 5V9m7 10V4',
  copy:'M8 8h13v13H8zM15 5V3H3v12h2'
};
function icon(name){return '<i aria-hidden="true"><svg viewBox="0 0 24 24" fill="'+(name==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg></i>'}
document.querySelectorAll('i[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
const puzzles=[
  ['Die Sandbank','172746',3,'Gewinne mit einem Wurf.','Die Sonne in Spalte 3 schließt unten die Lücke zwischen 2 und 4.'],
  ['Wache am Turm','142434',4,'Verhindere den nächsten Sieg der Wellen.','Drei Wellen stehen in Spalte 4 übereinander. Nur dein Siegel direkt darüber stoppt sie.'],
  ['Der Aufstieg','1223433446',4,'Vollende die Diagonale.','Spalte 4 trägt dein Siegel bis zur vierten Höhe. Die Sonnen steigen von links unten nach rechts oben.'],
  ['Zwei Auswege','2637',4,'Erzeuge zwei Gewinnchancen zugleich.','Mit Spalte 4 stehen drei Sonnen nebeneinander. Danach gewinnen sowohl 1 als auch 5. Nur eine Seite lässt sich blockieren.']
];
const levels=['Brise','Wind','Sturm'],explain=[
  'Leicht. Erkennt eigene Siege, lässt aber Lücken offen.',
  'Mittel. Blockiert direkte Gefahren und plant drei Züge voraus.',
  'Stark. Prüft längere Folgen mit bis zu acht Halbzügen.'
];
const colors=['','Bernstein','Türkis'],symbol=['frei','Sonne','Wellen'];
let mode='', round=1,moves='', pos=position(''),sel=3,task=0,attempt=0,solved=false;
let falling=false, generation=0,bot,botTimer,botUrl,connection=false,pending=false,ready=false,theirReady=false;
let waitingAck,signaling=false,serial=0,matched=false;
let turn=null,viaRelay=false;
const keys=['solo','local','host','settings','solved'],memory=Object.create(null);
const key=k=>'klippenvier.1.'+k;
function read(k){
  if(k in memory)return memory[k];
  let s;
  try{s=localStorage.getItem(key(k))}catch{$('storage').hidden=false}
  try{return memory[k]=JSON.parse(s||'null')}catch{return null}
}
function save(k,value){
  memory[k]=value;
  try{localStorage.setItem(key(k),JSON.stringify(value))}
  catch{$('storage').hidden=false}
}
function record(k){
  const r=read(k);
  return r&&Number.isSafeInteger(r.round)&&position(r.moves,r.round)?{moves:r.moves,round:r.round}:null;
}
const old=read('settings');
let level=levels[old?.level] && Number.isInteger(old.level)?old.level:1;
let volume=Number.isInteger(old?.volume)&&old.volume>=0&&old.volume<=100?old.volume:55;
let muted=old?.muted===true;
let stars=Array.isArray(read('solved'))?read('solved').filter(i=>puzzles[i]):[];
const remember=()=>save('settings',{level,volume,muted});
function persist(){
  if(['solo','local','host'].includes(mode))save(mode,{round,moves});
}
function labelHome(){
  $('solo').querySelector('span').textContent=record('solo')?'Solo fortsetzen':'Solo spielen';
}
labelHome();
const AC=window.AudioContext||window.webkitAudioContext;
let audio,gain;
function unlock(){
  if(!AC||muted||!volume)return;
  try{
    if(!audio){audio=new AC();gain=audio.createGain();gain.connect(audio.destination)}
    if(audio.state==='suspended')audio.resume().catch(()=>{});
    gain.gain.value=volume/100;
  }catch{audio=null;gain=null}
}
function tone(hz,length=.22,offset=0,power=.14,type='sine'){
  if(!audio||!gain||muted||!volume)return;
  const start=audio.currentTime+offset;
  const osc=audio.createOscillator(),env=audio.createGain();
  osc.type=type;osc.frequency.value=hz;
  env.gain.setValueAtTime(.0001,start);
  env.gain.exponentialRampToValueAtTime(power,start+.006);
  env.gain.exponentialRampToValueAtTime(.0001,start+length);
  osc.connect(env);env.connect(gain);osc.start(start);osc.stop(start+length+.01);
}
function sound(p,win=false){
  const f=p===1?392:293.66;
  tone(108,.13,0,.26,'triangle');tone(f,.38,.012);tone(f*2.016,.26,.01,.044);
  if(win)[1,1.25,1.5,2].forEach((a,i)=>tone(f*a,.69,i*.115+.18,.115));
}
function updateMute(){
  const off=muted||!volume;
  const label=!AC?'Web Audio ist hier nicht verfügbar':off?'Ton einschalten':'Ton ausschalten';
  $('mute').innerHTML=icon(off||!AC?'muted':'speaker');$('mute').disabled=!AC;
  $('mute').setAttribute('aria-label',label);$('mute').title=label;
  if(gain)gain.gain.value=off?0:volume/100;
}
updateMute();
$('mute').onclick=()=>{
  if(!volume){volume=55;muted=false}else muted=!muted;
  unlock();updateMute();remember();tone(392);
};
const sheet=$('sheet');
function show(title,html){
  cancelDrag();
  $('heading').textContent=title;
  $('content').innerHTML=html+'<p id="feedback" role="status"></p>';
  if(!sheet.open)sheet.showModal();
  sheet.scrollTop=0;$('close').focus({preventScroll:true});
}
function feedback(text){$('feedback').textContent=text}
function close(){
  turn=null;
  if(signaling){serial++;signaling=false;link.stop()}
  $('content').replaceChildren();sheet.close();
}
sheet.oncancel=e=>{e.preventDefault();close()};
$('close').onclick=close;
function option(id,name,label,sub){
  return '<button class="glass option" id="'+id+'">'+icon(name)+'<span>'+label+'<small>'+sub+'</small></span>'+icon('chev')+'</button>';
}
function confirmAction(title,text,label,action){
  show(title,'<p>'+text+'</p><button class="primary" id="yes">'+label+'</button><button class="glass" id="no">Abbrechen</button>');
  $('yes').onclick=()=>{close();action()};
  $('no').onclick=close;
}
if($('repo').tagName==='BUTTON')$('repo').onclick=()=>show('Über Klippenvier',
  '<p><b>Duell an der Steilküste</b></p><p>Die beiden Leuchttürme tragen dieselben Farben wie die Siegel. Achte auf ihre Wimpel und die Gischt am Fuß der Klippen.</p><p>Küste und Spielbrett entstehen direkt im Browser. Die Klänge werden bei jedem Einwurf neu erzeugt.</p><small>Kein Konto erforderlich. Nur das Duell auf zwei Geräten nutzt eine Netzwerkverbindung.</small>');
$('help').onclick=()=>show('So spielst du',
  '<p><b>Ziel</b><br>Verbinde mindestens vier eigene Siegel ohne Lücke – waagerecht, senkrecht oder diagonal. Ist das Brett ohne Sieg voll, endet die Runde remis.</p>'+
  '<p><b>Einwurf</b><br>Tippe eine Spalte an oder ziehe bis zur gewünschten Spalte. Lass dort los, um einzuwerfen. Außerhalb des Bretts brichst du ab. Der gestrichelte Kreis zeigt die Landung, ein × eine volle Spalte. Ist die Spalte voll, bleibst du am Zug. Der helle Ring markiert den letzten Wurf.</p>'+
  '<p><b>Parteien</b><br>Bernstein trägt die Sonne, Türkis die Wellen. Im Solo spielst du Bernstein. Bei jeder neuen Runde wechselt das Startrecht.</p>'+
  '<p><b>Tastatur</b><br>Mit <kbd>←</kbd> <kbd>→</kbd> wählen und <kbd>Enter</kbd> oder <kbd>Leertaste</kbd> einwerfen. <kbd>1</kbd> bis <kbd>7</kbd> werfen direkt ein. <kbd>Esc</kbd> öffnet die Einstellungen oder schließt einen Dialog.</p>');
function difficulty(){
  show('Computerstärke',levels.map((name,i)=>option('lv'+i,i===level?'check':'bars',name+(i===level?' · aktiv':''),explain[i])).join(''));
  levels.forEach((name,i)=>$('lv'+i).onclick=()=>{
    level=i;remember();close();
    if(mode==='solo'&&!falling){stopBot();render();scheduleBot()}
  });
}
function settings(){
  show('Einstellungen','<label>Lautstärke <output id="vol">'+volume+' %'+(muted?' · stumm':'')+'</output><input aria-label="Lautstärke" type="range" min="0" max="100" value="'+volume+'" id="volume"></label>'+
    (!AC?'<small>Web Audio ist hier nicht verfügbar.</small>':'')+
    option('adjust','bars','Computer · '+levels[level],explain[level])+
    '<p>Partien und Einstellungen bleiben in diesem Browser, sofern er die Speicherung erlaubt. Bei einem Duell auf zwei Geräten sichert nur das einladende Gerät die Partie. Codes werden nie gespeichert.</p>'+
    '<button class="glass danger" id="reset">Alle lokalen Daten löschen</button>');
  $('volume').disabled=!AC;
  $('volume').oninput=e=>{
    volume=+e.target.value;muted=!volume;
    $('vol').textContent=volume+' %';unlock();updateMute();remember();
  };
  $('volume').onchange=()=>tone(440);
  $('adjust').onclick=difficulty;
  $('reset').onclick=()=>confirmAction('Daten löschen?','Das beendet die aktuelle Partie und löscht alle Klippenvier-Spielstände, Taktikerfolge und Einstellungen in diesem Browser.','Alles löschen',()=>{
    leave();
    for(const k of keys){
      memory[k]=null;
      try{localStorage.removeItem(key(k))}catch{$('storage').hidden=false;$('storage').textContent='Speicher gesperrt. Frühere Daten ließen sich nicht löschen.'}
    }
    stars=[];level=1;volume=55;muted=false;updateMute();labelHome();
  });
}
$('settings').onclick=settings;
function duel(){
  const local=record('local'),host=record('host');
  show('Zu zweit',option('local','pair','An einem Gerät',local?'Runde '+local.round+' fortsetzen':'Abwechselnd am selben Brett spielen')+
    option('remote','link','Auf zwei Geräten',host?'Runde '+host.round+' verbinden oder Einladung annehmen':'Per WebRTC einladen oder beitreten'));
  $('local').onclick=()=>enter('local',local);
  $('remote').onclick=lobby;
}
$('duel').onclick=duel;
$('solo').onclick=()=>enter('solo',record('solo'));
function practice(){
  show('Taktik üben',puzzles.map(([name,,,goal],i)=>option('p'+i,stars.includes(i)?'check':'compass',(i+1)+' · '+name,goal)).join(''));
  puzzles.forEach((_,i)=>$('p'+i).onclick=()=>puzzle(i));
}
$('practice').onclick=practice;
function puzzle(i){task=i;enter('puzzle',{moves:puzzles[task][1],round:1})}
function stopBot(){
  clearTimeout(botTimer);
  bot?.terminate();bot=null;
  if(botUrl){URL.revokeObjectURL(botUrl);botUrl=null}
}
function cancelTurn(){
  drag=null;clickColumn=-1;
  generation++;stopBot();view.stop();falling=false;clearTimeout(waitingAck);
  ready=theirReady=pending=false;
}
function enter(kind,r=null){
  close();cancelTurn();unlock();
  mode=kind;round=r?.round||1;moves=r?.moves||'';pos=position(moves,round);
  sel=3;attempt=0;solved=false;
  $('home').hidden=$('repo').hidden=true;$('game').hidden=$('back').hidden=false;
  persist();render();scheduleBot();
}
function leave(){
  cancelTurn();disconnect();mode='';
  $('home').hidden=$('repo').hidden=false;$('game').hidden=$('back').hidden=true;
  labelHome();$('solo').focus({preventScroll:true});window.scrollTo(0,0);
}
$('back').onclick=()=>{
  if(online()&&connection)confirmAction('Duell verlassen?','Die Verbindung wird getrennt. Das einladende Gerät kann die Partie später neu verbinden.','Zum Menü',leave);
  else leave();
};
function online(){return mode==='host'||mode==='guest'}
function mine(){return mode==='guest'?2:1}
function canPlay(){
  return mode&&!falling&&!pending&&!pos.result&&!attempt&&
    (mode!=='solo'||pos.next===1)&&(!online()||connection&&matched&&pos.next===mine());
}
function note(text,important=false){
  $('note').textContent=text;$('note').classList.toggle('important',important);
}
function render(){
  if(!mode)return;
  const isTask=mode==='puzzle', botTurn=mode==='solo'&&pos.next===2;
  const done=!falling&&pos.result,who=done||pos.next;
  $('round').textContent=isTask?(task+1)+' / 4 · Taktik':
    'Runde '+round+' · '+(mode==='solo'?'Solo':mode==='local'?'Lokal':'Du bist '+colors[mine()]);
  const headline=done===3?'Remis':done?colors[done]+' gewinnt':
    online()&&!connection?'Getrennt':pending?'Bestätigung …':botTurn?'Computer denkt …':colors[pos.next]+' am Zug';
  $('status').textContent=isTask?(solved?'Gelöst!':attempt?'Noch einmal?':puzzles[task][0]):headline;
  $('amber').classList.toggle('active',who===1||who===3);
  $('turq').classList.toggle('active',who===2||who===3);
  if(!falling)view.draw(pos,sel,canPlay());
  for(const [x,button] of [...$('columns').children].entries()){
    const stack=Array.from({length:pos.h[x]},(_,i)=>symbol[pos.b[x+7*i]]).join(', ');
    button.setAttribute('aria-label','Spalte '+(x+1)+', '+(stack||'leer')+(pos.h[x]===6?', voll':', Ziel Höhe '+(pos.h[x]+1)));
    button.setAttribute('aria-disabled',String(!canPlay()));
  }
  const action=$('again'),control=$('mode');
  action.disabled=false;action.hidden=false;control.disabled=false;action.className='glass';
  if(isTask){
    control.innerHTML=icon('help')+'Lösung';
    control.onclick=()=>show('Der Schlüssel','<p><b>Spalte '+puzzles[task][2]+'</b></p><p>'+puzzles[task][4]+'</p>');
    action.innerHTML=solved?(task===3?'Übersicht':'Weiter')+icon('chev'):icon('restart')+(attempt?'Erneut':'Aufgaben');
    action.onclick=solved?(task===3?practice:()=>puzzle(task+1)):attempt?()=>puzzle(task):practice;
    note(solved?puzzles[task][4]:attempt?'Dieser Wurf löst die Aufgabe noch nicht.':puzzles[task][3]+' Du spielst Sonne.',!!attempt);
    return;
  }
  if(mode==='solo'){control.innerHTML=icon('bars')+levels[level];control.onclick=difficulty}
  if(mode==='local'){control.innerHTML=icon('pair')+'Zu zweit';control.onclick=duel}
  if(online()){
    control.innerHTML=icon('link')+(connection?(viaRelay?'Verbunden · TURN':'Verbunden'):'Verbinden');
    control.onclick=()=>connection?confirmAction('Verbindung trennen?','Der Spielstand bleibt auf dem einladenden Gerät erhalten.','Trennen',()=>{disconnect();render()}):lobby();
  }
  if(done){
    action.className='primary';action.textContent=ready?'Angefragt':theirReady?'Annehmen':'Revanche';
    action.onclick=()=>online()?requestRematch():nextRound();
    action.disabled=online()&&(!connection||!matched||pending||ready);
  }else if(online())action.hidden=true;
  else{
    action.innerHTML=icon('restart')+'Neustart';
    action.onclick=()=>confirmAction('Neue Runde?','Die aktuelle Stellung wird verworfen. '+colors[round%2?2:1]+' beginnt.','Neu starten',nextRound);
  }
  const hint=matchMedia('(pointer:coarse)').matches?'Spalte antippen oder ziehen':'Spalte anklicken · ← → und Enter · 1–7';
  let info=botTurn?'Türkis spielt die Wellen.':hint;
  if(online())info=pos.next===mine()?hint:'Warte auf den anderen Zug.';
  if(done)info=(done===3?'Alle Plätze belegt.':symbol[done]+' · '+moves.length+' Züge.')+' '+colors[round%2?2:1]+' beginnt die nächste Runde.';
  if(theirReady) info='Die Gegenseite möchte eine Revanche.';
  if(ready)info='Warte auf die Zustimmung zur Revanche.';
  if(online()&&!connection)info='Partie pausiert. Mit einer neuen Einladung fortsetzen.';
  if(pending)info='Zug gesendet. Warte auf Bestätigung.';
  note(info);
}
function nextRound(){
  enter(mode,{round:round+1,moves:''});
  if(online())snapshot();
}
function select(x,focus=false){
  sel=x;
  if(focus)$('columns').children[x].focus({preventScroll:true});
  if(canPlay()){
    view.draw(pos,sel,true);
    if(pos.h[x]===6)note('Spalte '+(x+1)+' ist voll. Wähle eine andere, du bleibst am Zug.',true);
    else if($('note').classList.contains('important'))render();
  }
}
function input(x){
  if(!canPlay()||sheet.open)return;
  unlock();select(x);
  if(pos.h[x]===6)return;
  if(mode==='guest'){
    requested=x;pending=true;render();
    if(!link.send({type:'move',round,moves,x}))lost();
    else waitingAck=setTimeout(lost,9500);
  }else put(x);
}
function put(x){
  const updated=position(moves+(x+1),round);
  if(!updated)return;
  const player=pos.next;
  moves+=x+1;pos=updated;persist();falling=true;
  for(const column of $('columns').children)column.setAttribute('aria-disabled','true');
  view.drop(pos,()=>sound(player,!!pos.wins.length),()=>{
    falling=false;
    if(mode==='host')snapshot();
    if(mode==='puzzle'){
      attempt=x+1;solved=attempt===puzzles[task][2];
      if(solved&&!stars.includes(task)){stars.push(task);save('solved',stars)}
    }
    render();scheduleBot();
  });
}
const columns=$('columns');
let drag=null,clickColumn=-1;
function columnAt(e){
  const r=columns.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>=r.right||e.clientY<r.top||e.clientY>=r.bottom)return -1;
  return Math.floor((e.clientX-r.left)*7/r.width);
}
function cancelDrag(e){
  if(!drag||(e?.pointerId!=null&&e.pointerId!==drag.id))return;
  drag=null;
  if(canPlay())view.draw(pos,sel,true);
}
columns.onpointerdown=e=>{
  if(!canPlay()||drag||!e.isPrimary||e.button!==0)return;
  drag={id:e.pointerId,x:columnAt(e)};
  clickColumn=-1;
  e.target.setPointerCapture(e.pointerId);
};
columns.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  const x=columnAt(e);
  if(x===drag.x)return;
  drag.x=x;
  if(x<0)view.draw(pos,-1,false);
  else select(x);
};
columns.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return;
  drag=null;
  const x=columnAt(e);
  if(x<0){if(canPlay())view.draw(pos,sel,true);return}
  // Nach einem Fingerzug erzeugt der Browser nicht immer einen Klick.
  if(e.pointerType==='touch'||columns.children[x]!==e.target)input(x);
  else clickColumn=x;
};
columns.onlostpointercapture=columns.onpointercancel=cancelDrag;
window.addEventListener('blur',cancelDrag);
for(let x=0;x<7;x++){
  const btn=document.createElement('button');
  btn.setAttribute('aria-keyshortcuts',String(x+1));
  btn.onpointermove=e=>{if(!drag&&e.pointerType!=='touch'&&x!==sel)select(x)};
  btn.onfocus=()=>select(x);
  btn.onclick=e=>{
    if(!e.detail)input(x);
    else if(e.detail===1&&clickColumn>=0)input(clickColumn);
    clickColumn=-1;
  };
  columns.append(btn);
}
document.addEventListener('keydown',e=>{
  if(sheet.open||e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
  if(e.repeat){
    if(e.key==='Enter'||e.key===' '||e.key==='Escape')e.preventDefault();
    return;
  }
  if(e.key==='Escape'){e.preventDefault();settings();return}
  if(!mode||drag)return;
  if(['ArrowRight','ArrowLeft'].includes(e.key)){
    e.preventDefault();select(Math.max(0,Math.min(6,sel+(e.key==='ArrowRight'?1:-1))),true);
  }else if(/^[1-7]$/.test(e.key)){
    e.preventDefault();if(canPlay()){select(+e.key-1,true);input(+e.key-1)}
  }else if((e.key==='Enter'||e.key===' ')&&(e.target===document.body||$('columns').contains(e.target))){
    e.preventDefault();input(sel);
  }
});
function scheduleBot(){
  if(mode!=='solo'||falling||pos.result||pos.next!==2)return;
  const g=generation,start=moves;
  const valid=()=>generation===g&&mode==='solo'&&moves===start&&!falling;
  function apply(x){
    if(!valid())return;
    stopBot();put(x);
  }
  function fallback(){if(valid()){stopBot();apply(choose(moves,round,Math.min(1,level)))}}
  botTimer=setTimeout(()=>{
    if(!valid())return;
    try{
      const js=rules.toString()+';onmessage=e=>postMessage(rules().choose(...e.data))';
      botUrl=URL.createObjectURL(new Blob([js],{type:'text/javascript'}));
      bot=new Worker(botUrl);
      const current=bot;
      bot.onmessage=e=>{if(current===bot)apply(e.data)};
      bot.onerror=e=>{e.preventDefault();if(current===bot)fallback()};
      bot.postMessage([moves,round,level]);
      botTimer=setTimeout(fallback,2700);
    }catch{fallback()}
  },370);
}
// The inviter is the single source of committed moves. The other player
// proposes a move against the complete previous history and waits for its echo.
function disconnect(){
  turn=null;viaRelay=false;
  serial++;signaling=false;link.stop();clearTimeout(waitingAck);
  connection=matched=pending=ready=theirReady=false;
}
function lost(){
  const duringSetup=signaling;
  const retryMessage=$('heading').textContent.includes('TURN')||turn?
    'Prüft TURN-Adresse und Zugang auf beiden Geräten. Tauscht anschließend frische Codes aus.':
    'Prüft euer Netz und tauscht neue Codes aus. Wenn das Netz die direkte Verbindung blockiert, richtet auf beiden Geräten einen eigenen TURN-Dienst ein.';
  disconnect();
  if(duringSetup){
    show('Keine Verbindung','<p>'+retryMessage+'</p><button class="primary" id="retry">Erneut versuchen</button>');
    $('retry').onclick=lobby;
  }else if(online()){render();note('Verbindung verloren. Neue Einladung zum Fortsetzen erstellen.',true)}
}
function snapshot(){
  if(connection&&mode==='host'&&!link.send({type:'state',moves,round}))lost();
}
function requestRematch(){
  if(!pos.result||!connection||!matched||ready||falling)return;
  ready=true;
  if(!link.send({type:'ready',round,moves})){lost();return}
  if(mode==='host'&&theirReady)nextRound();else render();
}
function received(msg){
  if(!connection || !Number.isSafeInteger(msg.round)||typeof msg.moves!=='string')return;
  if(msg.type==='state' && mode==='guest'){
    const p=position(msg.moves,msg.round);
    if(!p)return;
    if(!matched){
      matched=true;clearTimeout(waitingAck);
      enter('guest',msg);
      return;
    }
    if(msg.round===round+1&&msg.moves===''&&ready&&theirReady&&pos.result){
      enter('guest',msg);return;
    }
    if(msg.round!==round||msg.moves.length!==moves.length+1||!msg.moves.startsWith(moves)||pos.result)return;
    const x=+msg.moves.at(-1)-1;
    if(pos.next===2&&(!pending||x!==requested))return;
    pending=false;clearTimeout(waitingAck);
    if(falling)view.stop();
    put(x);
  }
  if(!matched||msg.round!==round||msg.moves!==moves)return;
  if(msg.type==='move'&&mode==='host'&&pos.next===2&&!pos.result&&!falling&&
    Number.isInteger(msg.x)&&msg.x>=0&&msg.x<7&&pos.h[msg.x]<6)put(msg.x);
  if(msg.type==='ready'&&pos.result&&!theirReady){
    theirReady=true;
    if(mode==='host'&&ready)nextRound();
    else if(!falling)render();
  }
}
let requested=-1;
const link=wire({
  open(host,relay){
    viaRelay=relay;turn=null;
    serial++;signaling=false;connection=true;matched=host;
    if(host){enter('host',record('host'));snapshot()}
    else{
      enter('guest');note('Verbunden. Warte auf den Spielstand.');
      waitingAck=setTimeout(lost,9500);
    }
  },
  message:received,closed:lost
});
function turnDialog(){
  turn=null;
  show('Eigener TURN-Dienst',
    '<p>Wenn die Direktverbindung scheitert, kann ein eigener Server die Daten weiterleiten. Richtet ihn auf beiden Geräten separat ein.</p>'+
    '<label>TURN-Adresse<input id="turnURL" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" maxlength="512" aria-describedby="turnFormat"></label>'+
    '<small id="turnFormat">Beginnt mit turn: oder turns: und enthält Host und optional Port. Für TCP kann am Ende ?transport=tcp stehen.</small>'+
    '<label>Benutzername<input id="turnUser" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" maxlength="512"></label>'+
    '<label>Passwort<input id="turnPass" type="password" autocomplete="new-password" maxlength="1024"></label>'+
    '<small>Nutze einen vertrauenswürdigen Dienst. Er sieht Netzwerkadressen und Datenmengen. Der Zugang gilt nur für diesen Aufbau und wird in der App nicht gespeichert oder mit dem Code geteilt.</small>'+
    '<button id="turnApply" class="primary">Für diesen Aufbau verwenden</button>'+
    '<button id="turnBack" class="glass">Ohne TURN zurück</button>');
  $('turnApply').onclick=()=>{
    turn=turnConfig($('turnURL').value,$('turnUser').value,$('turnPass').value);
    if(!turn){
      feedback('Prüfe Adresse, Benutzername und Passwort. Zugangsdaten gehören nur in die eigenen Felder.');
      $('feedback').scrollIntoView({block:'nearest'});return;
    }
    $('turnPass').value='';$('turnUser').value='';$('turnURL').value='';
    lobby();
  };
  $('turnBack').onclick=lobby;
}
function lobby(){
  if(!window.RTCPeerConnection||!window.RTCDataChannel||!window.crypto?.getRandomValues){
    show('Zwei Geräte','<p>WebRTC-Datenkanäle sind in diesem Browser nicht verfügbar. Verwende einen aktuellen Browser oder spielt an einem Gerät.</p>'+option('switch','pair','Lokal spielen','Abwechselnd einwerfen'));
    $('switch').onclick=()=>enter('local',record('local'));return;
  }
  const r=record('host');
  show('Zwei Geräte','<p>'+(turn?'Nur über TURN · für diesen Aufbau.':'Direktverbindung · möglichst im selben Netz.')+' Tauscht die Codes nur privat aus. Sie enthalten Netzwerkadressen.</p>'+
    option('invite','link',r?'Wieder einladen':'Einladung erstellen',r?'Runde '+r.round+' · '+r.moves.length+' Züge · Bernstein':'Du spielst Bernstein und sicherst die Partie.')+
    option('join','pair','Einladung annehmen','Du spielst Türkis. Der Stand der Einladung gilt.')+
    (turn?'<button id="clearTurn" class="glass">TURN-Zugang verwerfen</button>':
      option('turn','settings','Eigener TURN-Dienst','Optional bei getrennten Netzen oder gesperrter Direktverbindung')));
  if(turn)$('clearTurn').onclick=()=>{turn=null;lobby()};
  else $('turn').onclick=turnDialog;
  $('invite').onclick=()=>setup(true);
  $('join').onclick=()=>setup(false);
}
function setup(host){
  const token=++serial;
  const route=turn?' · TURN':'';
  signaling=true;
  const inputCode='<label>'+(host?'Antwort einfügen':'Einladung einfügen')+'<textarea id="code" maxlength="50000" rows="2" autocomplete="off" spellcheck="false"></textarea></label>';
  const outputCode='<label>'+(host?'Deine Einladung':'Deine Antwort')+'<textarea id="out" readonly rows="2" autocomplete="off" spellcheck="false"></textarea></label><button class="glass" id="copy">'+icon('copy')+'Code kopieren</button>';
  const cancel='<button class="glass" id="cancel">Abbrechen</button>';
  function bindCancel(){$('cancel').onclick=close}
  function showCode(code){
    $('out').value=code;
    $('copy').onclick=async()=>{
      $('out').focus();$('out').select();
      try{
        await navigator.clipboard.writeText(code);
        if(serial===token)feedback('Kopiert. Privat an die andere Person weitergeben.');
      }catch{if(serial===token)feedback('Code markiert. Bitte mit dem Kopierbefehl deines Geräts kopieren.')}
    };
  }
  function error(e){
    if(token!==serial)return;
    const badCode=e.name==='Error'&&/^(Bitte eine vollständige|Die Antwort passt)/.test(e.message);
    const known=e.name==='Error'&&/^(Kein Relay erreichbar|Keine lokale Netzwerkadresse)/.test(e.message);
    feedback(badCode||known?e.message:route?'TURN-Aufbau fehlgeschlagen. Prüfe die Adresse, den Zugang und den Transport.':'Aufbau fehlgeschlagen. Prüfe den Code oder versuche es mit eigenem TURN-Dienst.');
    if($('process'))$('process').disabled=false;
    if(!badCode){
      turn=null;link.stop();
      if($('process'))$('process').hidden=true;
      const retry=document.createElement('button');retry.className='primary';retry.textContent='Zurück zur Auswahl';
      retry.onclick=()=>{disconnect();lobby()};$('content').append(retry);
      $('feedback').scrollIntoView({block:'nearest'});
    }
  }
  if(host){
    show('Einladung','<p>'+(turn?'TURN-Verbindung':'Direktverbindung')+' wird vorbereitet …</p>'+cancel);bindCancel();
    link.offer(turn).then(code=>{
      if(token!==serial)return;
      turn=null;
      show('Einladung'+route,'<p>Gib diesen Code weiter. Füge dann die Antwort ein.</p>'+outputCode+inputCode+'<button class="primary" id="process">Verbinden</button>'+cancel);
      showCode(code);bindCancel();
      $('process').onclick=()=>{
        $('process').disabled=true;feedback('Warte auf die Verbindung …');
        link.complete($('code').value).catch(error);
      };
    }).catch(error);
  }else{
    show('Beitreten'+route,inputCode+'<button class="primary" id="process">Antwort erstellen</button>'+cancel);bindCancel();
    $('process').onclick=()=>{
      $('process').disabled=true;feedback('Antwort wird erstellt …');
      link.answer($('code').value,turn).then(code=>{
        if(token!==serial)return;
        turn=null;
        show('Deine Antwort'+route,'<p>Schicke den Code zurück. Sobald die andere Person ihn einsetzt, startet die Partie.</p>'+outputCode+'<small>Warte auf Verbindung. Falls der Aufbau ausbleibt, brich ab und tauscht neue Codes aus.</small>'+cancel);
        showCode(code);bindCancel();
      }).catch(error);
    };
  }
}
addEventListener('pagehide',()=>{
  if(connection||signaling||turn||$('turnPass')){disconnect();if(sheet.open)close();if(online())render()}
});
})();

'use strict';
// A direct connection unless this side explicitly selects its own TURN relay.
function turnConfig(address,user,secret) {
  const match=/^(turns?):(\[[a-f\d:.]+\]|[a-z\d](?:[a-z\d.-]*[a-z\d])?)(?::(\d{1,5}))?(?:\?transport=(tcp|udp))?$/i.exec(address.trim());
  if(!match||match[2].includes('..')||(match[3]&&(+match[3]===0||+match[3]>65535))||
    (match[1].toLowerCase()==='turns'&&match[4]?.toLowerCase()==='udp'))return null;
  try {new URL('https://'+match[2])} catch {return null}
  if(!user.trim()||!secret.trim())return null;
  return {urls:match[0].toLowerCase(),username:user.trim(),credential:secret};
}
function wire({open,message,closed}) {
  let pc,dc,id,host=false,watch,handshake,seen;
  const fail=()=>{stop();closed()};
  function stop(){
    clearTimeout(handshake);clearInterval(watch);
    const old=pc;
    pc=dc=id=null;
    old?.close();
  }
  function send(obj){
    if(dc?.readyState!=='open')return false;
    try{dc.send(JSON.stringify({...obj,id}));return true}
    catch{fail();return false}
  }
  function create(server){
    const relay=!!server;
    const socket=new RTCPeerConnection(relay?{iceServers:[server],iceTransportPolicy:'relay'}:{iceServers:[]});
    pc=socket;
    socket.onconnectionstatechange=()=>{
      if(pc===socket&&['closed','failed'].includes(pc.connectionState))fail();
    };
    socket.oniceconnectionstatechange=()=>{
      if(pc===socket&&socket.iceConnectionState==='failed')fail();
    };
    function attach(channel){
      if(socket!==pc||dc||channel.label!=='klippenvier-v1'){channel.close();return}
      dc=channel;
      dc.onclose=dc.onerror=()=>{if(channel===dc)fail()};
      dc.onopen=()=>{
        if(channel!==dc)return;
        clearTimeout(handshake);seen=Date.now();
        watch=setInterval(()=>{
          if(Date.now()-seen>30000)fail();
          else send({type:'ping'});
        },5000);
        open(host,relay);
      };
      dc.onmessage=event=>{
        if(channel!==dc||typeof event.data!=='string'||event.data.length>512)return;
        let msg;
        try{msg=JSON.parse(event.data)}catch{return}
        if(msg?.id!==id)return;
        seen=Date.now();
        if(msg.type==='ping')send({type:'pong'});
        else if(msg.type!=='pong')message(msg);
      };
    }
    if(host)attach(socket.createDataChannel('klippenvier-v1',{ordered:true}));
    else socket.ondatachannel=e=>attach(e.channel);
    return socket;
  }
  function parse(text,type){
    try{
      const data=text.trim().replace(/\s/g,'');
      if(!data.startsWith('KV1-')||data.length>50000)throw Error();
      const obj=JSON.parse(atob(data.slice(4)));
      if(obj.type!==type||!/^\d{1,10}(-\d{1,10}){3}$/.test(obj.id)||
        typeof obj.sdp!=='string'||!obj.sdp.startsWith('v=0')||!/^m=application /m.test(obj.sdp)||
        /^m=(?!application )/m.test(obj.sdp)||!/^a=candidate:/m.test(obj.sdp))throw Error();
      if(type==='answer'&&obj.id!==id)throw Error();
      return obj;
    } catch {throw Error(type==='offer'?'Bitte eine vollständige Einladung einsetzen.':'Die Antwort passt nicht zu dieser Einladung.')}
  }
  async function gather(socket,desc,relay){
    await socket.setLocalDescription(desc);
    if(socket.iceGatheringState!=='complete'){
      await new Promise(resolve=>{
        const timer=setTimeout(resolve,relay?9000:4800);
        socket.onicegatheringstatechange=()=>{
          if(socket.iceGatheringState==='complete'){clearTimeout(timer);resolve()}
        };
      });
    }
    if(socket!==pc)throw Error('Aufbau abgebrochen.');
    // The configuration stays private. Only the WebRTC description leaves the tab.
    const {type,sdp}=socket.localDescription;
    const candidates=sdp.split(/\r?\n/).filter(s=>s.startsWith('a=candidate:'));
    if(relay&&(!candidates.length||!candidates.every(s=>/ typ relay\b/.test(s))))
      throw Error('Kein Relay erreichbar. Prüfe TURN-Adresse, Zugang und Transport und versuche es erneut.');
    if(!candidates.length)throw Error('Keine lokale Netzwerkadresse verfügbar. Versuche ein anderes Netz, einen eigenen TURN-Dienst oder das Spiel an einem Gerät.');
    return 'KV1-'+btoa(JSON.stringify({type,sdp,id}));
  }
  async function offer(server){
    stop();host=true;id=crypto.getRandomValues(new Uint32Array(4)).join('-');
    const socket=create(server);
    return gather(socket,await socket.createOffer(),!!server);
  }
  async function answer(text,server){
    const obj=parse(text,'offer');
    stop();host=false;id=obj.id;
    const socket=create(server);
    await socket.setRemoteDescription(obj);
    return gather(socket,await socket.createAnswer(),!!server);
  }
  async function complete(text){
    const obj=parse(text,'answer'),socket=pc;
    if(!socket)throw Error('Erstelle zuerst eine neue Einladung.');
    await socket.setRemoteDescription(obj);
    if(socket===pc&&dc?.readyState!=='open')handshake=setTimeout(fail,23000);
  }
  return {stop,offer,answer,complete,send};
}

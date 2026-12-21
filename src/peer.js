'use strict';
// A single ordered data channel, no ICE servers and no network discovery service.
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
  function create(){
    const socket=new RTCPeerConnection({iceServers:[]});pc=socket;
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
        open(host);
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
  async function gather(socket,desc){
    await socket.setLocalDescription(desc);
    if(socket.iceGatheringState!=='complete'){
      await new Promise(resolve=>{
        const timer=setTimeout(resolve,4800);
        socket.onicegatheringstatechange=()=>{
          if(socket.iceGatheringState==='complete'){clearTimeout(timer);resolve()}
        };
      });
    }
    if(socket!==pc)throw Error('Aufbau abgebrochen.');
    const {type,sdp}=pc.localDescription;
    if(!/^a=candidate:/m.test(sdp))throw Error('Keine lokale Netzwerkadresse verfügbar. Versuche ein anderes Netz oder spiele am selben Gerät.');
    return 'KV1-'+btoa(JSON.stringify({type,sdp,id}));
  }
  async function offer(){
    stop();host=true;id=crypto.getRandomValues(new Uint32Array(4)).join('-');
    const socket=create();
    return gather(socket,await socket.createOffer());
  }
  async function answer(text){
    const obj=parse(text,'offer');
    stop();host=false;id=obj.id;
    const socket=create();
    await socket.setRemoteDescription(obj);
    return gather(socket,await socket.createAnswer());
  }
  async function complete(text){
    const obj=parse(text,'answer'),socket=pc;
    if(!socket)throw Error('Erstelle zuerst eine neue Einladung.');
    await socket.setRemoteDescription(obj);
    if(socket===pc&&dc?.readyState!=='open')handshake=setTimeout(fail,23000);
  }
  return {stop,offer,answer,complete,send};
}

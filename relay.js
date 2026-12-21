const googleMode=location.search.includes('google=1')
function relayKeys(){
 const key='relay-'+G.room
 if(!localStorage[key])localStorage[key]=JSON.stringify({room:crypto.randomUUID(),owner:crypto.randomUUID()})
 return JSON.parse(localStorage[key])
}
class Wire{
 constructor(){this.events={};this.open=true}
 on(k,f){this.events[k]=f}
 fire(k,d){this.events[k]?.(d)}
}
class GooglePeer extends Wire{
 constructor(host=false){
 super();this.host=host;this.clients=new Map();this.queue=[];this.states={};this.seen=new Set();this.ack=0
 if(host){this.keys=relayKeys();setTimeout(()=>this.poll(),0)}
 else setTimeout(()=>this.fire('open'),0)
 }
 destroy(){this.destroyed=true;clearTimeout(this.timer)}
 connect(){
 const c=this.client=new Wire()
 c.send=d=>{
 if(d.id)this.name=d.name
 if(d.ping&&Date.now()-this.sent<20000)return
 this.sent=Date.now()
 this.queue.push({name:this.name,n:crypto.randomUUID(),d:d.id?{ping:true}:d})
 this.wake()
 }
 setTimeout(()=>c.fire('open'),0);return c
 }
 wake(){if(!this.busy){clearTimeout(this.timer);this.timer=setTimeout(()=>this.poll(),80)}}
 receive({id:key,a,ts}){
 this.ack=Math.max(this.ack,ts)
 if(!a||this.seen.has(a.n)||typeof a.name!=='string'||!a.name.trim())return
 this.seen.add(a.n)
 let c=this.clients.get(key)
 if(!c){
 c=new Wire();this.clients.set(key,c)
 c.send=d=>{
 if(d.pong)return
 if(d.me)this.states[key]={state:d,seq:crypto.randomUUID(),error:this.states[key]?.error}
 else if(d.error)this.states[key]={...this.states[key],error:d.error,seq:crypto.randomUUID()}
 else this.refresh=true
 }
 this.fire('connection',c);c.fire('data',{id:key,name:a.name})
 if(!cons.has(key)){this.clients.delete(key);return}
 }
 c.last=Date.now()
 if(a.d&&!a.d.id)c.fire('data',a.d)
 }
 async poll(){
 if(this.destroyed||this.busy)return
 this.busy=true
 const batch=this.states;this.states={}
 const ctl=new AbortController(),deadline=setTimeout(()=>ctl.abort(),17000)
 try{
 const payload=this.host?{...this.keys,ack:this.ack,states:batch}:{room:hash.get('relay'),id,items:this.queue.slice(0,10)}
 const res=await fetch('https://script.google.com/macros/s/AKfycbxN7rVYFV19tmAoH745udzWFVqXKSs4q2fyIc84Xpa3ZgkLlYm_7xV4TpjDT1QwvwZf/exec',{method:'POST',credentials:'omit',body:JSON.stringify(payload),signal:ctl.signal})
 const x=await res.json()
 if(this.destroyed)return
 if(x.invalid||x.offline)throw Error('offline')
 if(this.host){
 if(!this.online){this.online=true;this.fire('open')}
 this.batching=true
 try{
 for(const m of x.q)try{this.receive(m)}catch(e){console.warn(e)}
 for(const [key,c] of this.clients)if(Date.now()-c.last>85000){this.clients.delete(key);c.open=false;c.fire('close')}
 }finally{this.batching=false}
 if(this.refresh){this.refresh=false;sync()}
 }else{
 this.queue.splice(0,x.n)
 const v=x.out
 if(v&&v.seq!==this.seq){
 this.seq=v.seq
 if(v.state)this.client.fire('data',v.state)
 if(v.error)this.client.fire('data',{error:v.error})
 }
 if(G)this.client.fire('data',{pong:true})
 }
 this.failed=0
 }catch(e){
 this.states={...batch,...this.states}
 this.failed=(this.failed||0)+1
 if(this.failed>=2){this.online=false;$('status').textContent='Google • повтор подключения…'}
 }finally{
 clearTimeout(deadline);this.busy=false
 if(!this.destroyed)this.timer=setTimeout(()=>this.poll(),this.failed?1800:this.host?(Object.keys(this.states).length?60:900):this.queue.length?120:G?3200+Math.random()*1300:1400)
 }
 }
}

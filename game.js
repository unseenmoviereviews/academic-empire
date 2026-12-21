const $=s=>document.getElementById(s),app=$('app'),base=location.href.split(/[?#]/)[0],hash=new URLSearchParams(location.hash.slice(1)),viaGoogle=typeof googleMode!=='undefined'&&googleMode
let offset=0,G,mode='',peer,link,id,demo=false,cons=new Map(),channel=new BroadcastChannel('ae-v1'),audio,st='',timeout,dirty=false
if(hash.get('teacher')&&/^[a-zA-Z0-9_-]{40,150}$/.test(hash.get('receiver'))){localStorage.aeReceiver=hash.get('receiver');localStorage.aeKey=hash.get('teacher');history.replaceState(null,'',base)}
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),btn=(txt,fn,c='')=>'<button class="'+c+'" onclick="'+fn+'">'+txt+'</button>',back=()=>btn('← В меню','location.href=base;location.reload()'),list=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),sum=a=>a.reduce((b,x)=>b+x,0),avg=a=>sum(a)/(a.length||1),clamp=(n,max=100)=>Math.min(max,Math.max(0,Math.round(n)||0)),rand=n=>Math.floor(Math.random()*n)
function toast(s){$('msg').textContent=s;clearTimeout(timeout);timeout=setTimeout(()=>$('msg').textContent='',4500)}
function beep(f=560){if(!audio)return;let o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;o.type='triangle';g.gain.setValueAtTime(.14,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.17);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.18)}
$('sound').onclick=()=>{if(audio){audio.close();audio=null}else audio=new AudioContext();$('sound').textContent=audio?'Звук вкл.':'Звук выкл.'}
document.addEventListener('click',e=>{if(e.target.closest('button'))beep()})
function setup(){app.innerHTML=`<section class=narrow><small>СЕТЕВАЯ ИГРА</small><h2>Штаб турнира</h2><p>После создания комнаты скопируйте ссылку и отправьте группе. Для видеоконференции показывайте только окно «Общий экран». Не закрывайте вкладку ведущего. ${viaGoogle?'Связь через Google. Отправьте новую ссылку группе.':'Для связи нужен WebRTC.'}</p><label>Количество команд</label><select id=n>${list(5,i=>'<option '+(i==2?'selected':'')+'>'+(i+2)+'</option>')}</select><div class=stack>${btn('Создать комнату','start(+$("n").value)'.replaceAll('"',"'"),'primary')}${localStorage.aeSeason5?btn('Продолжить • '+JSON.parse(localStorage.aeSeason5).room,'restore()'):''}${back()}</div><p>${localStorage.aeKey?'Журнал подключён на этом устройстве.':'Для записи в Google откройте личную ссылку из A3 журнала.'}</p></section>`}
function joinForm(){app.innerHTML=`<section class=narrow><h2>Вход в команду</h2><label>Код комнаты</label><input id=code inputmode=numeric maxlength=6 value="${esc(hash.get('room'))}"><label>Имя и фамилия или согласованный псевдоним</label><input id=who maxlength=60 autocomplete=name><p>Имя, ответы и баллы увидит преподаватель. В чате участники видят вашу роль и команду. Видеосвязь не требуется.</p><div class=stack>${btn('Подключиться','join()','primary')}${back()}</div><p id=net></p></section>`}
function start(n,b=false){demo=b;G=init(n);mode=b?'demo':'host'
if(b){id='demo';G.teams.forEach(t=>player(t.i?'Бот '+t.i:'Игрок',t.i?'bot'+t.i:id,t.i));if(b==='war'){G.solo=true;G.r=13};begin();return}
host()}
function restore(){mode='host';G=JSON.parse(localStorage.aeSeason5);while(G.orders.length<quiz.length)G.orders.push([1,2,3].sort(()=>Math.random()-.5));host()}
function host(){st='Подключение…';render();peer=viaGoogle?new GooglePeer(true):new Peer('ae-five-'+G.room)
peer.on('error',e=>{st=e.type==='unavailable-id'?'Код уже занят':'Ошибка сети • '+e.type;toast(st);$('status').textContent=st})
peer.on('open',()=>{st=viaGoogle?'Google • В сети':'В сети';sync()})
peer.on('disconnected',()=>{st='Нет связи';$('status').textContent=st;setTimeout(()=>{if(peer.disconnected&&!peer.destroyed)peer.reconnect()},2400)})
peer.on('connection',c=>{let p;c.on('data',d=>{
if(!d||typeof d!=='object')return
if(!p){if(!/^[a-f0-9-]{36}$/.test(d.id)||typeof d.name!=='string'||!d.name.trim())return
p=G.players.find(x=>x.key===d.id)
if(!p){if(G.phase!=='lobby'&&(!G.late||G.phase==='done'))return c.send({error:'Регистрация закрыта. Обратитесь к ведущему.'})
let t=G.teams.slice().sort((a,b)=>members(a.i).length-members(b.i).length)[0]
if(members(t.i).length>=6)return c.send({error:'Команды заполнены'})
p=player(d.name.slice(0,60),d.id,t.i);if(isWar()&&G.phase==='play')pair()}
cons.set(p.key,c);sync(p.key);return}
if(cons.get(p.key)!==c)return
if(d.ping){c.send({pong:true});return}
if(d.chat){if(now()-(c.chatTime||0)>650){c.chatTime=now();publishChat(p,d.chat,d.scope)}return}
if(d.brand&&p.role===0&&G.r<0){team(p).name=String(d.brand).trim().slice(0,22)||names[p.t];team(p).sign=signs[clamp(d.sign,5)];sync();return}
if(d.action==='economy'){let error=economyAction(p,d);if(error)c.send({error});else sync();return}
if(d.action==='ready'){ready(p);return}
if(d.action==='propose'||d.action==='signal'){if((d.action==='propose'&&can(p,d))||(d.action==='signal'&&G.phase==='play'&&d.r===G.r&&Number.isInteger(d.signal)&&d.signal>=0&&d.signal<5)){
if(d.action==='signal')p.signal=d.signal;else p.proposal=d.v;for(let q of members(p.t)){let target=cons.get(q.key);if(target?.open)target.send({plan:crew(q),round:G.r})}}return}
if(!accept(p,d))c.send({error:'Ход закрыт или данные неполны'});else sync()
});c.on('close',()=>{if(p&&cons.get(p.key)===c){cons.delete(p.key);sync()}})})}
function publicState(){return {...G,players:[],teams:G.teams.map(t=>({...t,count:members(t.i).length,ready:members(t.i).filter(entry).length,resume:members(t.i).some(p=>p.ready)})),orders:[]}}
function sync(fresh){if(peer?.batching){peer.refresh=true;return}if(!demo){
localStorage.aeSeason5=JSON.stringify(G);let s=publicState();channel.postMessage(s)
for(let p of G.players){let c=cons.get(p.key);if(c?.open)c.send({...s,me:p,supply:manager(p.t)?.role,crew:crew(p),foes:versus(p),history:viaGoogle||fresh===p.key?messages.filter(x=>x.team===-1||x.team===p.t).slice(-30):undefined,orders:G.orders,fin:p.role===2||(!p.role&&members(p.t).length<3),points:points(p),left:remaining()})}}
render()}
channel.onmessage=({data:d})=>{if(mode==='host'&&d.ask===G.room)channel.postMessage(publicState());if(mode==='wall'&&d.room===hash.get('wall')){G=d;render()}}
function remaining(){return G.paused??Math.max(0,(G.end||0)-now()-(mode==='client'?offset:0))}
function options(a,start=0){return a.map((x,i)=>'<option value="'+(i+start)+'">'+esc(x)+'</option>').join('')}
function movePlayer(i,v){let p=G.players[i];if(members(v).length>=6){toast('До шести игроков');return render()}p.t=v
for(let t of G.teams)members(t.i).forEach((x,j)=>x.role=j);sync()}
function csv(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows().map(row=>row.map(x=>'"'+String(x).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(';')).join('\r\n')],{type:'text/csv'}));a.download='Турнир-'+G.room+'.csv';a.click()}
function upload(){if(!localStorage.aeReceiver||!localStorage.aeKey)return toast('Откройте личную ссылку из ячейки A3 журнала в этом браузере, затем вернитесь сюда.')
let form=document.createElement('form'),x=document.createElement('input');form.method='post';form.target='_blank';form.enctype='text/plain';form.action='https://script.google.com/macros/s/'+localStorage.aeReceiver+'/exec'
x.type='hidden';x.name='{"pad":"';x.value='",'+JSON.stringify({key:localStorage.aeKey,room:G.room,rows:rows()}).slice(1);form.append(x);document.body.append(form);form.submit();form.remove()}

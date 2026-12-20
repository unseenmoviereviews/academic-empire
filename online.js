let messages=[],scope='team',unread=0,activeRoom='',lastSend=0,attempt=0,lastPacket=0,retry,watchdog,tries=0
const invite=()=>base+'#room='+G.room
async function copyInvite(){
try{await navigator.clipboard.writeText(invite());toast('Ссылка для группы скопирована')}
catch{let x=$('invite');x.hidden=false;x.value=invite();x.select();toast('Скопируйте выделенную ссылку')}}
function gate(){G.late=!G.late;sync()}
function publishChat(p,text,room){
if(typeof text!=='string'||!text.trim())return
let item={text:text.trim().slice(0,320),name:p?roles[p.role]+' · '+team(p).name:'Ведущий',team:p&&room==='team'?p.t:-1,at:now()}
messages.push(item);messages=messages.slice(-150)
for(let other of G.players){let c=cons.get(other.key);if(c?.open&&(item.team<0||item.team===other.t))c.send({message:item})}
if(item.team<0)notice(item)
}
function notice(item){
if(!item)return
if(!$('comm').open||((item.team===-1)!==(scope==='all'))){unread++;if(item.name==='Ведущий')toast('Ведущий • '+item.text)}
if(item.name==='Ведущий')$('announcement').textContent='Ведущий  /  '+item.text
drawChat()}
function initChat(){
if(!['host','client'].includes(mode))return
$('radio').hidden=false
if(mode==='host')scope='all'
$('teamBtn').hidden=mode==='host'
let note=messages.filter(x=>x.name==='Ведущий').at(-1)
$('announcement').textContent=note?'Ведущий  /  '+note.text:''
drawChat()}
function drawChat(){
$('radio').textContent='◉  Связь'+(unread?'  +'+unread:'')
$('teamBtn').classList.toggle('selected',scope==='team');$('allBtn').classList.toggle('selected',scope==='all')
$('line').placeholder=mode==='host'?'Объявление для всех':scope==='team'?'Написать команде':'Написать всем'
$('crew').innerHTML=scope==='team'?(G?.crew||[]).map(x=>'<span class="role">'+(x.online?'● ':'○ ')+roles[x.role]+'</span>').join(' '):'Сообщения видят все команды и ведущий.'
let log=$('talk'),bottom=log.scrollHeight-log.scrollTop-log.clientHeight<50
log.innerHTML=messages.filter(x=>scope==='all'?x.team<0:x.team===G.me?.t).slice(-60).map(x=>'<div><small>'+esc(x.name)+'　'+new Date(x.at).toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})+'</small><br>'+esc(x.text)+'</div>').join('')||'<p>Здесь пока нет сообщений.</p>'
if(bottom)log.scrollTop=log.scrollHeight}
function showChat(s){scope=s||(mode==='host'?'all':unread&&messages.at(-1)?.team===-1?'all':scope)
if(!$('comm').open)$('comm').showModal()
unread=0;drawChat();$('talk').scrollTop=$('talk').scrollHeight}
function transmit(e){e.preventDefault();let x=$('line')
if(!x.value.trim())return
if(now()-lastSend<750)return
if(mode==='host')publishChat(null,x.value,'all')
else if(link?.open)link.send({chat:x.value,scope});else return toast('Ожидаем восстановления связи')
lastSend=now();x.value=''}
function connectRoom(room,name){
clearTimeout(retry);clearInterval(watchdog)
let token=++attempt
if(peer)peer.destroy()
let session=peer=new Peer(),current=()=>attempt===token
function info(s){if(!current())return;if($('net'))$('net').textContent=s;$('status').textContent=s}
function reconnect(){
if(!current())return
attempt++;clearInterval(watchdog);session.destroy();tries++
let msg='Восстанавливаем связь • '+tries
$('status').textContent=msg;if($('net'))$('net').textContent=msg
if(!G&&tries>=3){$('net').textContent='Проверьте код, убедитесь, что ведущий в сети, и попробуйте войти снова.';$('status').textContent='Нет связи';return}
retry=setTimeout(()=>connectRoom(room,name),Math.min(9000,1200*tries))}
lastPacket=now()
watchdog=setInterval(()=>{if(!current())return
if(now()-lastPacket>26000)return reconnect()
if(link?.open)link.send({ping:true})},6000)
info(tries?'Восстанавливаем связь…':'Ищем штаб…')
session.on('error',reconnect)
session.on('open',()=>{
if(!current())return
let c=link=session.connect('academia-26-'+room,{reliable:true})
c.on('open',()=>c.send({id,name}));c.on('close',reconnect);c.on('error',reconnect)
c.on('data',d=>{
if(!current())return
lastPacket=now();tries=0
if(d.pong)return
if(d.message){messages.push(d.message);messages=messages.slice(-150);notice(d.message);return}
if(d.error){toast(d.error);info(d.error);if(!G){clearInterval(watchdog);attempt++;session.destroy()}return}
if(!d.me)return
if(d.me.work[d.r])sessionStorage.removeItem('aeDraft'+d.room+'-'+d.r)
let same=G&&G.r===d.r&&G.phase==='play'&&d.phase==='play'&&!d.me.work[d.r]&&!G.me.work[G.r]&&G.fin===d.fin
let newStage=!G||G.r!==d.r||G.phase!==d.phase
if(d.history){messages=d.history;delete d.history}
offset=d.end-now()-d.left;G=d
if(same){info('В сети • '+G.room);tick();if($('live'))$('live').innerHTML=board()+feed();initChat();return}
let oldBrand=$('brand')?.value,oldSign=$('sign')?.value
render()
if(oldBrand&&$('brand')){$('brand').value=oldBrand;$('sign').value=oldSign}
if(newStage){beep(820);scrollTo(0,0)}
})
})}
function join(){
let room=$('code').value.trim(),name=$('who').value.trim()
if(!/^\d{6}$/.test(room)||!name)return toast('Введите шесть цифр и имя')
id=localStorage['ae'+room]||crypto.randomUUID();localStorage['ae'+room]=id
mode='client';tries=0;history.replaceState(null,'',base+'#room='+room);connectRoom(room,name)}
function keyboard(e){
let menu=document.querySelector('.menu')
if(menu&&['ArrowUp','ArrowDown','Enter'].includes(e.key)&&document.activeElement!==$('sound')){
let a=[...menu.querySelectorAll('button')],i=Math.max(0,a.indexOf(document.activeElement))
e.preventDefault()
if(e.key==='Enter'){a[i].click();return}
a[(i+(e.key==='ArrowDown'?1:-1)+a.length)%a.length].focus();beep(420)}
if(e.key==='Escape'&&!mode&&!menu)home()}
document.addEventListener('keydown',keyboard)
function showChoices(){
for(let key of ['v','q0','q1','q2','power','ally']){
let x=$(key);if(x?.tagName!=='SELECT')continue
let panel=document.createElement('div');panel.className='choices'
let group=document.createElement('div');group.setAttribute('role','group');group.className='choices'
for(let o of x.options){if(o.value==='')continue
let b=document.createElement('button');b.type='button';b.textContent=o.textContent
function active(){b.setAttribute('aria-pressed',String(o.selected));b.classList.toggle('selected',o.selected)}
b.onclick=()=>{x.value=o.value;x.dispatchEvent(new Event('change'));draft()}
x.addEventListener('change',active);active();group.append(b)}
x.hidden=true;x.after(group)
}}


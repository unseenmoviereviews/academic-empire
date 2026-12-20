const $=s=>document.getElementById(s),app=$('app'),base=location.href.split(/[?#]/)[0],hash=new URLSearchParams(location.hash.slice(1))
let offset=0,G,mode='',peer,link,id,demo=false,cons=new Map(),channel=new BroadcastChannel('ae-v1'),audio,st='',timeout,dirty=false
if(hash.get('teacher')&&/^[a-zA-Z0-9_-]{40,150}$/.test(hash.get('receiver'))){localStorage.aeReceiver=hash.get('receiver');localStorage.aeKey=hash.get('teacher');history.replaceState(null,'',base)}
const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),btn=(txt,fn,c='')=>'<button class="'+c+'" onclick="'+fn+'">'+txt+'</button>',back=()=>btn('← В меню','location.href=base;location.reload()'),list=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),sum=a=>a.reduce((b,x)=>b+x,0),avg=a=>sum(a)/(a.length||1),clamp=(n,max=100)=>Math.min(max,Math.max(0,Math.round(n)||0)),rand=n=>Math.floor(Math.random()*n)
function toast(s){$('msg').textContent=s;clearTimeout(timeout);timeout=setTimeout(()=>$('msg').textContent='',4500)}
function beep(f=560){if(!audio)return;let o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;o.type='triangle';g.gain.setValueAtTime(.14,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.17);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.18)}
$('sound').onclick=()=>{if(audio){audio.close();audio=null}else audio=new AudioContext();$('sound').textContent=audio?'Звук вкл.':'Звук выкл.'}
document.addEventListener('click',e=>{if(e.target.closest('button'))beep()})
function home(){app.innerHTML=`<div class=home><div class=tag>DISC 01 &nbsp; / &nbsp; КОМАНДНАЯ СТРАТЕГИЯ</div><h1>АКАДЕМИЧЕСКАЯ<br><i>ИМПЕРИЯ</i></h1><div class=menu>${btn('▶　Войти в игру','joinForm()','primary')}${btn('◆　Преподаватель','setup()')}${btn('✦　Тренировка с ботами','start(4,true)')}${btn('◈　Правила турнира','rules()')}</div><footer>I &nbsp; БИТВА УНИВЕРСИТЕТОВ　 /　 II &nbsp; ПЕДАГОГИЧЕСКАЯ ВОЙНА</footer></div>`}
function rules(){app.innerHTML='<section class=narrow><h2>Две пары</h2>'+help()+back()+'</section>'}
function help(){return `<h3>01 / Битва университетов</h3>Шесть лет по 10 минут. Каждый голосует за одну программу, отвечает на три вопроса и пишет обоснование со своей позиции. При равенстве решает голос ректора среди лидеров, затем порядок вариантов. Финансист делает ставку. В малых командах его заменяет ректор. При одинаковых максимальных ставках лот остаётся на рынке без продажи. За год вуз получает 1 млн. Дорогая программа при нехватке средств заменяется первой.<p>Рейтинг вуза зависит от четырёх показателей, задолженности, числа студентов и резерва средств. Первое место даёт дополнительную единицу энергии.</p><h3>02 / Педагогическая война</h3>Шесть ходов по 8 минут. Первые два хода осваивайте свободные клетки, дальше атакуйте и защищайтесь. Голосуйте за соседнюю клетку по стороне. Флаги столиц неприкосновенны. Сила команды — среднее число верных ответов плюс оценка ведущего за решение (0–2). Для захвата нужно минимум 2. Ничья сохраняет границы. За ход получаете 1 энергию. Взаимный союз даёт обеим сторонам +0,5 силы и запрещает взаимные атаки на ход. <p>Каждый сектор даёт 2 очка, успешная атака ещё 1. В финале за 15 минут подготовьте реформу. Лучший проект по оценке ведущего с учётом теста получает 10 очков Министерства. При равенстве награда делится.</p><h3>Личный зачёт</h3>По 20 за игры пропорционально результату лидера, до 30 за тесты, до 15 за участие в роли и до 15 за аргументацию по оценке преподавателя. Бонус победителя турнира +5, максимум 100. Дождитесь подтверждения отправки. При обрыве вернитесь с того же устройства и браузера.<p></p>`}
function setup(){app.innerHTML=`<section class=narrow><h2>Штаб турнира</h2><p>Оставьте вкладку открытой. Подключите проектор как второй экран. Участники входят по QR-коду. Для сети нужен доступ к WebRTC.</p><label>Количество команд</label><select id=n>${list(5,i=>'<option '+(i==2?'selected':'')+'>'+(i+2)+'</option>')}</select><div class=stack>${btn('Создать комнату','start(+$("n").value)'.replaceAll('"',"'"),'primary')}${localStorage.aeSave?btn('Продолжить • '+JSON.parse(localStorage.aeSave).room,'restore()'):''}${back()}</div><p>${localStorage.aeKey?'Журнал подключён на этом устройстве.':'Для записи в Google откройте личную ссылку из A3 журнала.'}</p></section>`}
function joinForm(){app.innerHTML=`<section class=narrow><h2>Вход в команду</h2><label>Код комнаты</label><input id=code inputmode=numeric maxlength=6 value="${esc(hash.get('room'))}"><label>Имя и фамилия или согласованный псевдоним</label><input id=who maxlength=60 autocomplete=name><p>Имя, ответы и баллы увидит преподаватель. На проекторе будут только команды.</p><div class=stack>${btn('Подключиться','join()','primary')}${back()}</div><p id=net></p></section>`}
function init(n){return {room:String(100000+rand(900000)),r:-1,phase:'lobby',players:[],teams:Array.from({length:n},(_,i)=>({i,name:names[i],sign:signs[i],m:[50,50,50,50],cash:100,enrol:1000,debt:20,energy:2,wins:0,bonus:0,marks:{},power:0})),map:Array.from({length:36},(_,i)=>caps.slice(0,n).includes(i)?caps.indexOf(i):-1),log:[],orders:Array.from({length:39},()=>[1,2,3].sort(()=>Math.random()-.5))}}
const members=i=>G.players.filter(p=>p.t===i),team=p=>G.teams[p.t],entry=p=>p.work[G.r],score=(a,r)=>a?a.q.filter((v,i)=>G.orders[r*3+i][v]===1).length:0,now=()=>Date.now(),isWar=()=>G.r>=6,stage=()=>G.r<0?'Регистрация':G.phase==='done'?'Итоги турнира':isWar()?fronts[G.r-6][1]:'Год '+(G.r+1)+' / '+years[G.r][0]
function player(name,key,t){let p={name,key,t,role:members(t).length,work:{},grade:0,extra:0};G.players.push(p);return p}
function start(n,b=false){demo=b;G=init(n);mode=b?'demo':'host'
if(b){id='demo';G.teams.forEach(t=>player(t.i?'Бот '+t.i:'Игрок',t.i?'bot'+t.i:id,t.i));begin();return}
host()}
function restore(){mode='host';G=JSON.parse(localStorage.aeSave);host()}
function host(){st='Подключение…';render();peer=new Peer('academia-26-'+G.room)
peer.on('error',e=>{st=e.type==='unavailable-id'?'Код уже занят':'Ошибка сети • '+e.type;toast(st);$('status').textContent=st})
peer.on('open',()=>{st='В сети';sync()})
peer.on('disconnected',()=>{st='Нет связи';$('status').textContent=st;setTimeout(()=>{if(peer.disconnected&&!peer.destroyed)peer.reconnect()},2400)})
peer.on('connection',c=>{let p;c.on('data',d=>{
if(!d||typeof d!=='object')return
if(!p){if(!/^[a-f0-9-]{36}$/.test(d.id)||typeof d.name!=='string'||!d.name.trim())return
p=G.players.find(x=>x.key===d.id)
if(!p){if(G.phase!=='lobby')return c.send({error:'Регистрация закрыта. Обратитесь к ведущему.'})
let t=G.teams.slice().sort((a,b)=>members(a.i).length-members(b.i).length)[0]
if(members(t.i).length>=6)return c.send({error:'Команды заполнены'})
p=player(d.name.slice(0,60),d.id,t.i)}
cons.set(p.key,c);sync();return}
if(cons.get(p.key)!==c)return
if(d.brand&&p.role===0&&G.r<0){team(p).name=String(d.brand).trim().slice(0,22)||names[p.t];team(p).sign=signs[clamp(d.sign,5)];sync();return}
if(!accept(p,d))c.send({error:'Ход закрыт или данные неполны'});else sync()
});c.on('close',()=>{if(p&&cons.get(p.key)===c){cons.delete(p.key);sync()}})})}
function join(){let room=$('code').value,name=$('who').value.trim()
if(!/^\d{6}$/.test(room)||!name)return toast('Введите шесть цифр и имя')
id=localStorage['ae'+room]||crypto.randomUUID();localStorage['ae'+room]=id
mode='client';if(peer)peer.destroy();peer=new Peer()
let info=s=>{if($('net'))$('net').textContent=s;$('status').textContent=s}
info('Ищем штаб…');peer.on('error',()=>info('Нет связи. Проверьте код и сеть.'))
peer.on('open',()=>{link=peer.connect('academia-26-'+room,{reliable:true})
link.on('open',()=>link.send({id,name}));link.on('close',()=>info('Связь потеряна • войдите заново'))
link.on('data',d=>{if(d.error){toast(d.error);info(d.error);return}
if(d.me.work[d.r])sessionStorage.removeItem('aeDraft'+d.room+'-'+d.r);let same=G&&G.r===d.r&&G.phase==='play'&&d.phase==='play'&&!d.me.work[d.r]&&!G.me.work[G.r];offset=d.end-now()-d.left;G=d
if(same){$('status').textContent='В сети • '+G.room;tick();if($('live'))$('live').innerHTML=board()+feed();return}
render()})})
setTimeout(()=>{if(!G)info('Нет ответа. Проверьте код, попробуйте другую сеть.')},16000)}
function publicState(){return {...G,players:[],teams:G.teams.map(t=>({...t,count:members(t.i).length,ready:members(t.i).filter(entry).length,marks:{}})),orders:[]}}
function sync(){if(!demo){
localStorage.aeSave=JSON.stringify(G);let s=publicState();channel.postMessage(s)
for(let p of G.players){let c=cons.get(p.key);if(c?.open)c.send({...s,me:p,orders:G.orders,fin:p.role===2||(!p.role&&members(p.t).length<3),points:points(p),left:remaining()})}}
render()}
channel.onmessage=({data:d})=>{if(mode==='host'&&d.ask===G.room)channel.postMessage(publicState());if(mode==='wall'&&d.room===hash.get('wall')){G=d;render()}}
function remaining(){return G.paused??Math.max(0,(G.end||0)-now()-(mode==='client'?offset:0))}
function begin(){G.r++;G.phase='play';G.end=now()+60000*(G.r<6?10:G.r===12?15:8);G.paused=null
if(G.r===6)for(let t of G.teams)if(t.first===Math.max(...G.teams.map(x=>x.first)))t.energy++
sync();scrollTo(0,0)}
function pause(){if(G.paused!=null){G.end=now()+G.paused;G.paused=null}else G.paused=remaining();sync()}
function eligible(i){let free=G.map.map((v,j)=>j).filter(j=>G.map[j]!==i&&!caps.slice(0,G.teams.length).includes(j)&&[j-6,j+6,j%6?j-1:-1,j%6<5?j+1:-1].some(k=>G.map[k]===i));let open=free.filter(j=>G.map[j]<0);return G.r<8?open:free}
function accept(p,d){if(G.phase!=='play'||G.paused!=null||!remaining()||entry(p)||d.r!==G.r||!Array.isArray(d.q)||d.q.length!==3||!d.q.every(x=>[0,1,2].includes(x))||typeof d.text!=='string'||d.text.trim().length<12)return false
const v=+d.v;if(G.r<6?![0,1,2].includes(v):G.r<12&&!eligible(p.t).includes(v)&&eligible(p.t).length)return false
p.work[G.r]={q:d.q,text:d.text.slice(0,1500),v,bid:clamp(d.bid,team(p).cash),power:clamp(d.power,3),ally:Number.isInteger(d.ally)?d.ally:-1};return true}
function vote(t,k,def){let a=members(t.i).map(entry).filter(Boolean).map(x=>x[k]);return [...a].sort((x,y)=>a.filter(i=>i===y).length-a.filter(i=>i===x).length)[0]??def}
function log(s){G.log.unshift(stage()+' • '+s)}
function settle(){let r=G.r,T=G.teams
for(let t of T)t.power=avg(members(t.i).map(p=>score(entry(p),r)))+(t.marks[r]||0)
if(r<6){
let bids=T.map(t=>entry(members(t.i)[2]||members(t.i)[0]||{work:{}})?.bid||0),b=Math.max(...bids)
for(let t of T){
let y=years[r],v=vote(t,'v',0),a=y[v+2],won=b>0&&bids[t.i]===b&&bids.filter(x=>x===b).length===1
t.cash+=10;if(won){t.cash-=b;t.m[metrics.indexOf(lots[r])]+=9;log(t.name+' выигрывает лот за '+b*100+' тыс.')}
if(a[1]>t.cash)a=y[2]
if(!members(t.i).some(entry))a=['Пропуск',0,-5,-5,-5,-5]
t.cash-=a[1];t.m=t.m.map((x,i)=>clamp(x+a[i+2]+Math.round(t.power)-2));t.enrol+=Math.round((t.m[3]+t.m[1]-100)*.9);t.debt=clamp(t.debt+2-t.power-(t.m[0]-50)/20)
t.first=Math.round(avg(t.m)+t.enrol/100-t.debt*.6+t.cash/10);log(t.name+' • '+a[0])}
if(!b||bids.filter(x=>x===b).length>1)log('Лот не продан')}
else if(r<12){let targets={},allies=T.map(t=>vote(t,'ally',-1)),powers=T.map(t=>vote(t,'power',0)),guard=[],force=[]
for(let t of T){let i=t.i,p=powers[i],cost=[0,1,2,3][p],ally=allies[i]
if(ally!==i&&ally>=0&&allies[ally]===i){t.power+=.5;log(t.name+' • союз с '+T[ally].name)}
if(cost>t.energy)p=0;else t.energy-=cost;t.energy++
force[i]=t.power+(p===2?1:0);guard[i]=t.power+(p===1?2:0)
let j=vote(t,'v',-1),a=eligible(i).filter(k=>G.map[k]!==ally||ally===-1||allies[ally]!==i)
if(!a.includes(j))continue
for(let k of [j,...(p===3?a.filter(x=>x!==j).slice(0,1):[])])(targets[k]??=[]).push(i)}
for(let [j,ids] of Object.entries(targets)){ids.sort((a,b)=>force[b]-force[a]);let i=ids[0],v=G.map[j]
if(force[i]>=2&&force[i]>(guard[v]??0)&&force[i]>(force[ids[1]]??0)){G.map[j]=i;T[i].wins++;log(T[i].name+' занимает сектор '+(+j+1))}else log('Сектор '+(+j+1)+' удержан')}}
else{let high=Math.max(...T.map(t=>t.power)),best=T.filter(t=>t.power===high);if(high>0)for(let t of best){t.bonus=10/best.length;log('Министерство • '+t.name)}}
for(let t of T){t.second=r<6?0:G.map.filter(i=>i===t.i).length*2+t.wins+t.bonus}
G.phase='result';sync();scrollTo(0,0)}
function part(t,k){return Math.round(20*(t[k]||0)/Math.max(1,...G.teams.map(x=>x[k]||0)))}
function rank(t){return part(t,'first')+part(t,'second')}
function points(p){let a=Object.entries(p.work),q=Math.round(sum(a.map(([r,x])=>score(x,+r)))*30/39),role=Math.round(a.length*15/13),bonus=G.phase==='done'&&rank(team(p))===Math.max(...G.teams.map(rank))?5:0
return [part(team(p),'first'),part(team(p),'second'),q,role,p.grade,bonus,p.extra,clamp(rank(team(p))+q+role+p.grade+bonus+p.extra)]}
function board(){return '<section><small>ТУРНИРНАЯ ТАБЛИЦА　/　40</small>'+G.teams.slice().sort((a,b)=>rank(b)-rank(a)).map(t=>`<div class=team style="--c:${colors[t.i]}"><div class=row><b>${t.sign} ${t.i+1}. ${esc(t.name)}</b><strong>${rank(t)}</strong></div><small>${G.r<0?'Игроков '+(t.count??members(t.i).length):isWar()?'Секторов '+G.map.filter(x=>x===t.i).length+' • Энергия '+t.energy+' • Очки '+(t.second||0).toFixed(1):'Индекс '+(t.first||0)+' • '+(t.cash/10).toFixed(1)+' млн • '+t.enrol+' чел.'}</small> ${G.phase==='play'?'✓ '+(t.ready??members(t.i).filter(entry).length)+'/'+(t.count??members(t.i).length):''}</div>`).join('')+'</section>'}
function report(t){return `<section><h3>${t.sign} ${esc(t.name)}</h3>${list(4,i=>metrics[i]+' · '+t.m[i]+'<div class=bar><div style="width:'+t.m[i]+'%"></div></div>')}Бюджет ${(t.cash/10).toFixed(1)} млн ₽ · ${t.enrol} студентов · Долги у ${t.debt}%</section>`}
function map(i=-1){let a=i<0?[]:eligible(i);return `<section><small>КАРТА РЕГИОНА　/　⚑ СТОЛИЦА</small><div class=map>${G.map.map((v,j)=>'<button '+(a.includes(j)?'onclick="pick(this,'+j+')"':'disabled')+' data-land="'+((j*13+Math.floor(j/6))%5)+'" style="--c:'+(colors[v]||'#34486b')+'">'+(caps.slice(0,G.teams.length).includes(j)?'⚑':j+1)+'<br>'+(G.teams[v]?.sign||'·')+'</button>').join('')}</div>${i>=0?'Выберите цель с белой рамкой. <b id=target></b>':''}</section>`}
function pick(el,j){document.querySelector('.map .selected')?.classList.remove('selected');el.classList.add('selected');$('v').value=j;$('target').textContent='Сектор '+(j+1);draft()}
function feed(){return '<section><small>ХРОНИКА</small>'+G.log.slice(0,9).map(s=>'<p>'+esc(s)+'</p>').join('')+'</section>'}
function task(){return isWar()?'<small>'+fronts[G.r-6][0]+'</small><p>'+fronts[G.r-6][2]+'</p>':'<p>'+years[G.r][1]+'</p><strong>'+years[G.r][6]+'</strong>'}
function options(a,start=0){return a.map((x,i)=>'<option value="'+(i+start)+'">'+esc(x)+'</option>').join('')}
function action(p){let r=G.r,t=team(p),y=years[r],fin=demo||G.fin
return `<section><small>${esc(t.name)}　/　${roles[p.role]}</small><h3>Совет команды</h3>${task()}${!isWar()?`<p>Проголосуйте за программу. Цены в тысячах ₽.</p><select id=v><option value="">Выберите программу</option>${options(y.slice(2,5).map(a=>a[0]+' • '+a[1]*100))}</select><strong>Аукцион • ${y[5]}</strong><p>${lots[r]} +9. ${fin?'Введите ставку от 0 до '+t.cash+' единиц по 100 тыс. ₽.':'Ставку вводит финансист или ректор.'}</p>${fin?'<input id=bid type=number min=0 max='+t.cash+' value=0>':''}`:`<input type=hidden id=v value="${r===12||!eligible(p.t).length?-1:''}">${r===12?'':`<label>Тактика • энергия ${t.energy}</label><select id=power>${options(['Сохранить силы','Оборона +2 (1)','Натиск +1 (2)','Двойной удар (3)'].slice(0,t.energy+1))}</select><label>Предложить союз на ход</label><select id=ally><option value=-1>Без союза</option>${G.teams.filter(x=>x.i!==p.t).map(x=>'<option value='+x.i+'>'+esc(x.name)+'</option>').join('')}</select>`}`}</section>
<section><small>ЛИЧНЫЙ ЗАЧЁТ</small>${list(3,j=>{let k=3*r+j;return '<p>'+quiz[k][0]+'</p><select id=q'+j+'><option value="">Ваш ответ</option>'+options(G.orders[k].map(v=>quiz[k][v]))+'</select>'})}
<label>${isWar()?'Ответ на задание округа с позиции своей роли':duties[p.role]}</label><textarea id=reason maxlength=1500 placeholder="Обоснуйте решение на примере"></textarea>${btn('Зафиксировать ход','submitMove()','primary')}</section>`}
function draftKey(){return 'aeDraft'+G.room+'-'+G.r}
function draft(){if(mode!=='client'||!$('reason'))return
let fields={};for(let k of ['reason','q0','q1','q2','v','ally','power','bid'])if($(k))fields[k]=$(k).value
sessionStorage[draftKey()]=JSON.stringify(fields)}
function loadDraft(){let fields=JSON.parse(sessionStorage[draftKey()]||'{}')
for(let k of Object.keys(fields))if($(k))$(k).value=fields[k]
if(isWar()&&fields.v&&+fields.v>=0){let el=document.querySelectorAll('.map button')[+fields.v];if(el&&!el.disabled)pick(el,+fields.v)}}
app.addEventListener('input',draft)
function submitMove(){let q=[0,1,2].map(i=>$('q'+i).value),text=$('reason').value.trim()
if(q.includes('')||$('v').value===''||text.length<12)return toast('Выберите ход, три ответа и напишите обоснование от 12 знаков.')
let d={r:G.r,q:q.map(Number),text,v:+$('v').value,bid:+$('bid')?.value||0,power:+$('power')?.value||0,ally:+($('ally')?.value??-1)}
if(d.bid<0||d.bid>team(demo?G.players[0]:G.me).cash||d.bid%1)return toast('Проверьте размер ставки')
if(demo){if(!accept(G.players[0],d))return toast('Время истекло. Перезапустите тренировку.')
for(let p of G.players.slice(1)){let a=eligible(p.t);accept(p,{...d,q:d.q.map((v,j)=>rand(4)?G.orders[3*G.r+j].indexOf(1):rand(3)),v:isWar()?a[rand(a.length)]??-1:rand(3),bid:rand(13),ally:-1,power:rand(3),text:'Тренировочный ход'})}settle()}
else if(link?.open){link.send(d);toast('Отправка…')}else toast('Связь потеряна. Войдите повторно.')}
function brand(){link.send({brand:$('brand').value,sign:+$('sign').value})}
function participant(){let p=demo?G.players[0]:G.me,t=team(p),a=entry(p),r=G.r
let body=r<0?`<section><h2>${esc(t.name)}</h2>Вы в команде № ${p.t+1}. Ваша роль — ${roles[p.role]}. <p>${duties[p.role]}</p>${!p.role?'<input id=brand maxlength=22 value="'+esc(t.name)+'"><select id=sign>'+options(signs)+'</select>'+btn('Утвердить герб и название','brand()'):''}<p>Ждите старта.</p></section>`:G.phase==='done'?'<section><h2>Ваш результат • '+(demo?points(p):G.points).at(-1)+'/100</h2>'+back()+'</section>':G.phase==='play'&&!a?action(p):'<section><h3>'+(G.phase==='play'?'✓ Ход принят':'Разбор хода')+'</h3>'+(G.phase==='play'?'Дождитесь решения ведущего.':a?'Верных ответов '+score(a,r)+' из 3.'+list(3,j=>{let k=r*3+j;return '<p>'+quiz[k][0]+'<br>Вы выбрали «'+quiz[k][G.orders[k][a.q[j]]]+'». '+(G.orders[k][a.q[j]]===1?'✓':'<strong>Верно — '+quiz[k][1]+'</strong>')+'</p>'}):'Ход пропущен')+(demo?btn(r===12?'Итоги':'Дальше','advance()','primary'):'')+'</section>'
return '<div class=grid><div>'+(isWar()?map(G.phase==='play'&&!a&&r<12?t.i:-1):'')+body+'</div><div>'+(!isWar()?report(t):'')+'<div id=live>'+board()+(r>=0?feed():'')+'</div></div></div>'}
function advance(){if(G.r===12){G.phase='done';sync()}else begin()}
function evaluateRound(){if(G.phase==='play'){G.phase='review';sync()}else if(G.phase==='review')settle();else if(G.r<0&&!demo&&G.teams.some(t=>!members(t.i).length))toast('В каждой команде нужен игрок');else advance()}
function movePlayer(i,v){let p=G.players[i];if(members(v).length>=6){toast('До шести игроков');return render()}p.t=v
for(let t of G.teams)members(t.i).forEach((x,j)=>x.role=j);sync()}
function mark(i,v){G.teams[i].marks[G.r]=+v;localStorage.aeSave=JSON.stringify(G)}
function grading(i,k,v){G.players[i][k]=clamp(v,k==='grade'?15:5);sync()}
function roster(){return G.teams.map(t=>`<details ${G.phase==='review'?'open':''}><summary>${esc(t.name)} • ${members(t.i).length} чел.</summary>${members(t.i).map(p=>{let i=G.players.indexOf(p);return `<hr><b>${cons.has(p.key)?'●':'○'} ${esc(p.name)}</b> • ${roles[p.role]} · ${points(p).at(-1)} б.${G.r<0?'<select onchange="movePlayer('+i+',+this.value)">'+G.teams.map(u=>'<option value='+u.i+(u.i===t.i?' selected':'')+'>'+esc(u.name)+'</option>').join('')+'</select>':`<p>${entry(p)?score(entry(p),G.r)+'/3 • '+esc(entry(p).text):'Нет хода'}</p><details><summary>Все ответы и личная оценка</summary>${Object.entries(p.work).map(([r,a])=>'<p>№'+(+r+1)+' • '+score(a,+r)+'/3 • '+esc(a.text)+'</p>').join('')}Аргументация за турнир / 15<input type=number value=${p.grade} min=0 max=15 onchange="grading(${i},'grade',this.value)">Дополнительно / 5<input type=number min=0 max=5 value=${p.extra} onchange="grading(${i},'extra',this.value)"></details>`}`}).join('')}${G.phase==='review'?'Решение команды • 0–2<select onchange="mark('+t.i+',this.value)">'+[0,1,2].map(j=>'<option '+(t.marks[G.r]===j?'selected':'')+'>'+j+'</option>').join('')+'</select>':''}</details>`).join('')}
const events=[['Фестиваль науки',3,5],['Сокращение стипендий',1,-4],['Курс для наставников',2,5],['Сбой учебной платформы',0,-3]]
function incident(){if(G.incident===G.r)return;G.incident=G.r
if(isWar()){for(let t of G.teams)t.energy++;log('Поддержка выпускников • всем +1 энергия')}
else{let [s,i,d]=events[rand(events.length)];for(let t of G.teams)t.m[i]=clamp(t.m[i]+d);log(s+' • '+metrics[i]+' '+(d>0?'+':'')+d)}
sync()}
function controls(){let f=G.phase;return `<section><div class=row>${f==='done'?'':btn(({lobby:'Начать турнир',play:'Закрыть ход',review:'Подвести итог',result:G.r===12?'Завершить турнир':G.r===5?'Начать вторую пару':'Следующий ход'})[f],'evaluateRound()','primary')}${f==='play'?btn(G.paused==null?'Пауза':'Продолжить','pause()')+btn('+1 мин','extend()')+(G.incident!==G.r?btn('Событие','incident()'):''):''}${btn('Проектор',"window.open(base+'#wall='+G.room,'aeWall')")}${btn('CSV','csv()')}${btn('В Google Таблицы','upload()')}${back()}</div><p>${f==='review'?'Оцените обоснование каждой команды. 0 — нет решения, 1 — есть аргумент, 2 — есть пример и критерий проверки.':f==='done'?'Проверьте личные оценки и выгрузите журнал.':'В сети '+cons.size+' из '+G.players.length+' • сохранение на этом устройстве'}</p></section>`}
function extend(){if(G.paused!=null)G.paused+=60000;else G.end=Math.max(now(),G.end)+60000;sync()}
function render(){let hostMode=mode==='host',wall=mode==='wall',r=G.r
$('status').textContent=demo?'ТРЕНИРОВКА':(hostMode?st+' • ':'')+'Код '+G.room
let old=Array.from(app.querySelectorAll('details'),x=>x.open),same=app.dataset.step===r+G.phase
app.dataset.step=r+G.phase;app.className=wall?'wall':''
app.innerHTML=`<div class="row bill"><h2>${stage()}</h2><span id=clock></span>${demo?btn('В меню','location.reload()'):''}</div>`+(hostMode?controls():'')+(hostMode||wall?`<div class=grid><div>${r<0?'<section style="text-align:center"><small>ПРИСОЕДИНИТЬСЯ</small><h2>'+G.room+'</h2><div id=qr></div>'+base+'</section>':(isWar()?map():'')+'<section>'+task()+'</section>'}${board()}</div><div>${hostMode?roster():''}${r>=0?feed():''}${r>=0&&!isWar()?G.teams.map(report).join(''):''}</div></div>`:participant())+(wall?'':'<details><summary>Правила и баллы</summary>'+help()+'</details>')
if(same)app.querySelectorAll('details').forEach((x,i)=>x.open=old[i]??x.open)
if(mode==='client'&&$('reason'))loadDraft();if($('qr'))new QRCode($('qr'),{text:base+'#room='+G.room,width:210,height:210})
tick()}
function tick(){if(!G||!$('clock')||G.phase!=='play')return
let s=Math.ceil(remaining()/1000);$('clock').textContent=G.paused!=null?'Пауза':Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
if($('reason')&&mode==='client'){let button=$('reason').nextElementSibling;button.disabled=G.paused!=null||!s;button.textContent=G.paused!=null?'Игра приостановлена':!s?'Ход закрыт':'Зафиксировать ход'}
if(!s&&mode==='host'&&G.paused==null)evaluateRound()}
setInterval(tick,500)
function rows(){return [['Участник','Команда','Роль','Вуз','Карта','Тесты','Участие','Аргументы','Победа','Доп.','Итого',...years.map(y=>y[0]),...fronts.map(f=>f[1])],...G.players.map(p=>[p.name,team(p).name,roles[p.role],...points(p),...Array.from({length:13},(_,i)=>{let a=p.work[i];return a?score(a,i)+'/3 • '+a.text:''})])]}
function csv(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows().map(row=>row.map(x=>'"'+String(x).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(';')).join('\r\n')],{type:'text/csv'}));a.download='Турнир-'+G.room+'.csv';a.click()}
function upload(){if(!localStorage.aeReceiver||!localStorage.aeKey)return toast('Откройте личную ссылку из ячейки A3 журнала в этом браузере, затем вернитесь сюда.')
let form=document.createElement('form'),x=document.createElement('input');form.method='post';form.target='_blank';form.enctype='text/plain';form.action='https://script.google.com/macros/s/'+localStorage.aeReceiver+'/exec'
x.type='hidden';x.name='{"pad":"';x.value='",'+JSON.stringify({key:localStorage.aeKey,room:G.room,rows:rows()}).slice(1);form.append(x);document.body.append(form);form.submit();form.remove()}
if(hash.has('wall')){mode='wall';app.textContent='Ожидание ведущего…';channel.postMessage({ask:hash.get('wall')})}else if(hash.has('room'))joinForm();else if(hash.has('teacher'))setup();else home()

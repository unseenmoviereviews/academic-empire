const titleNames=['Битва университетов','Битва за земли'],mine=()=>demo?G.players[0]:G.me,stamp=()=> 'five'+G.room+'-'+G.r
function home(){app.innerHTML=`<div class=home><div class=tag>СЕЗОН　05　 /　 СЕТЕВОЙ ТУРНИР</div><h1>АКАДЕМИЧЕСКАЯ<br><i>ИМПЕРИЯ</i></h1><div class=menu>${btn('Войти в игру','joinForm()')}${btn('Создать комнату','setup()')}${btn('Тренировка • Университет','start(4,true)')}${btn('Тренировка • Гексы',"start(4,'war')")}${btn('Правила турнира','rules()')}</div><footer>↑ ↓　ВЫБОР　 /　 ENTER　СТАРТ　 /　 ESC　НАЗАД</footer></div>`}
function rules(){app.innerHTML='<section class=narrow><h2>Правила</h2>'+help()+back()+'</section>'}
function help(){return `<h3>Первая часть — 14 ходов, вторая — 25</h3><p>Каждый ход длится 5 минут. Обсудите план через «Связь», предложите вариант и сдайте три ответа. Команда видит предложения, личный тест остаётся закрытым. Можно менять предложение до фиксации хода. Учитываются только отправленные решения. При равенстве голосов решает участник с первой по списку ролью среди голосовавших за лидирующие варианты.</p>
<p>На разбор отведено 40 секунд. Дальше игра переходит сама. Между парами нажмите «Готов ко второй паре». Достаточно одного голоса от каждого вуза.</p>
<h3>01 / Битва университетов</h3><p>Подберите программу под условие. Каждый предлагает ставку в единицах по 100 тыс. ₽. Ставка вуза — округлённое среднее. Только единственный лидер покупает лот и получает +9 к показателю. В начале расчёта вуз получает 10 единиц. Если после торгов денег не хватит, программа сорвётся. Индекс учитывает четыре показателя, остаток бюджета, достигнутые цели и согласованность.</p>
<h3>02 / Битва за земли</h3><p>Выберите соседний гекс с яркой рамкой. Команда атакует одну цель по большинству голосов и одновременно защищает свои земли. Столицы неприкосновенны. Три вопроса у всех общие. Соперники в личных дуэлях меняются. При нечётном составе возможен второй соперник. Его результат усредняется с первым.</p>
<p>Каждый верный ответ даёт команде единицу силы. Сравнивается сумма у всех претендентов и владельца. Побеждает наибольшая сумма. Ничья оставляет границы прежними. Для свободной земли достаточно одного верного ответа, если нет конкурентов. Сила не расходуется на защиту. Каждый гекс приносит 3 очка. При захвате получаете ресурс. Древесину, камень и зерно можно обменять на 4 постоянных очка.</p>${ecoRules()}
<h3>Личный счёт / 100</h3><p>При отдельном запуске второй пары за земли до 20, за тесты до 40, за согласованность и дуэли по 20. В полном турнире за каждую пару до 20 пропорционально лидеру, за 117 ответов до 35, за согласованность до 15 и за дуэли до 10. В каждом ходу оцениваются четыре совпадения с большинством команды — цель и три ответа. Среди ответов на тест выбирается самый популярный вариант. Если он верный, его сторонники добавляют совпадения. Процент равен доле совпадений среди всех возможных голосов, включая пропуски. Его получают сдавшие ход. Победа в дуэли даёт 1, результативная ничья 0,5, поражение или 0:0 дают 0. Пропуск даёт 0 личных очков за ход.</p>`}
function board(){let best=Math.max(...G.teams.map(rank)),winners=G.teams.filter(t=>rank(t)===best).map(t=>esc(t.name));return '<section><small>ОБЩИЙ ЗАЧЁТ　 /　 '+(G.solo?20:40)+'</small>'+(G.phase==='done'?'<h3>Первое место • '+winners.join(' и ')+'</h3>':'')+G.teams.slice().sort((a,b)=>rank(b)-rank(a)).map(t=>`<div class=team style="--c:${colors[t.i]}"><div class=row><b>${t.sign} ${t.i+1} · ${esc(t.name)}</b><strong>${rank(t)}</strong></div><small>${G.r<0?'Игроков '+(t.count??members(t.i).length):isWar()?'Земли '+G.map.filter(x=>x===t.i).length+'　Комплекты '+t.sets+'　Очки '+t.second:'Индекс '+t.first+'　Целей '+t.missions+'　Бюджет '+t.cash}</small><div>${G.phase==='play'?'Сдали '+(t.ready??members(t.i).filter(entry).length)+' / '+(t.count??members(t.i).length):G.r>=0?'Верно '+t.force+'　Согласованность '+t.unity+'%':''}${G.phase==='break'&& (t.resume??members(t.i).some(p=>p.ready))?'　✓ Готовы':''}</div></div>`).join('')+'</section>'}
function feed(){return G.log.length?'<section><small>СВОДКА</small>'+G.log.slice(0,10).map(s=>'<div class=lineitem>'+esc(s)+'</div>').join('')+'</section>':''}
function report(t){return `<section><h3>${t.sign} ${esc(t.name)}</h3>${list(4,i=>metrics[i]+' · '+t.m[i]+'<div class=bar><div style="width:'+t.m[i]+'%"></div></div>')}Резерв · ${(t.cash/10).toFixed(1)} млн ₽</section>`}
const tiles=[
'<path fill="#456b3a" d="M0 68L30 37 52 48 76 19 100 75 50 110Z"/><path fill="#143e39" d="M4 72L27 23 49 72H36L53 89H6L17 72M48 76L72 29 96 77Z"/><path fill="#96bd55" d="M18 55L27 23 41 56 29 49 29 66M58 54L72 29 86 56 72 50 70 63"/>',
'<path fill="#404f6e" d="M0 79L32 18 46 42 63 11 100 73 50 110Z"/><path fill="#8e9caa" d="M0 76L32 18 22 68 48 48 63 11 61 59 96 75 48 87Z"/><path fill="#fff1c6" d="M15 50L32 18 44 41 29 34 50 38 63 11 84 47 63 31 54 46 41 53 31 42Z"/>',
'<path fill="#ba7630" d="M0 54Q43 30 100 62V83L50 115 0 84Z"/><path fill="#ffbf4c" d="M0 54L72 76 2 64M15 76L85 47 92 54 34 81M55 92L97 64 100 74Z"/><path fill="#fff09c" d="M40 42L40 16 54 9 55 45M31 49L23 27 36 35 45 56M61 39L70 20 75 35 65 51Z"/>']
function terrain(i){return '<svg viewBox="0 0 100 116" aria-hidden="true">'+tiles[land[i].k]+'</svg>'}
function hexes(i=-1){
let valid=i<0||G.phase!=='play'||entry(mine())?[]:eligible(i),t=G.teams[i]
return `<section class=atlas><small>ПРИГРАНИЧЬЕ　 /　 37 ГЕКСОВ</small><div class=hexes>${land.map(({x,y,k},j)=>{
let v=G.map[j],home=G.bases.includes(j),build=G.sites?.[j]??-1,own=t&&v===i&&G.phase==='play'&&!t.built&&build<0,active=valid.includes(j),label='№'+(j+1)+' '+resources[k]+' · '+(G.teams[v]?.name||'Свободно')+(build>=0?' • '+builds[build][0]:'')
return `<button type=button aria-label="${esc(label)}" title="${esc(label)}" id="land${j}" style="left:${(3+x+y/2)*100/7}%;top:${(y+3)*100/7.34}%;--team:${colors[v]||'#455471'}" class="hex ${home?'base':''} ${v<0?'wild':''}" ${own?'data-build onclick="chooseSite('+j+')"':active?'onclick="choose('+j+')"':'disabled'}><span>${terrain(j)}<b>${home?'⚑':j+1}</b><i>${G.teams[v]?.sign||''}</i>${build>=0?'<u>'+builds[build][3]+'</u>':''}</span></button>`}).join('')}</div>
<div class=legend>${resources.map((x,j)=>'<span>'+terrain([0,1,2].find(k=>land[k].k===j))+' '+x+(t?' ×'+t.stores[j]:'')+'</span>').join('')}</div>
${t?'<p id=target>'+(valid.length?'Бирюзовый контур — атака. Золотой — строительство на своём гексе.':'Нет доступных границ. Защищайте свои земли.')+'</p>':'<p>⚑ Столица　 •　 Один комплект ресурсов +4 очка</p>'}</section>`}
function task(){return isWar()?'Согласуйте основную цель. Каждое верное решение добавит единицу силы в атаке и обороне.':years[G.r][1]+'<p><strong>Цель • '+missions[G.r]+'</strong></p>'}
const calls=['Поддерживаю план','Предлагаю обсудить цель','Нужна помощь с №1','Нужна помощь с №2','Нужна помощь с №3']
function signalTeam(k){if(link?.open)link.send({r:G.r,action:'signal',signal:k})}
function council(){let p=mine(),a=demo?crew(p):G.crew
return '<small>СОВЕТ　 /　 ГОЛОСА СВОИХ</small>'+a.map(x=>'<div class=lineitem>'+(x.online?'● ':'○ ')+roles[x.role]+'　<strong>'+(x.v==null?'решает':isWar()?x.v<0?'оборона':'гекс '+(x.v+1):'вариант '+(x.v+1))+'</strong>'+(x.done?' ✓':'')+(x.signal!=null?'<br><small>↳ '+calls[x.signal]+'</small>':'')+'</div>').join('')+(demo?'':'<div class=signals>'+calls.map((x,k)=>btn(x,'signalTeam('+k+')')).join('')+'</div>'+btn('Обсудить с командой',"showChat('team')"))}
function refreshPlan(){if($('council'))$('council').innerHTML=council()}
function duel(p){let foes=demo?versus(p):G.foes
return '<div class=duel><b>'+esc(roles[p.role])+' · '+esc(team(p).name)+'</b><em>VS</em><b>'+foes.map(x=>esc(x.label)).join('<br>')+'</b></div>'}
let draft={},lastPress=0
function choose(v,notify=true){
draft.v=v;refreshExtra()
if($('target')&&v>=0){let x=G.map[v];$('target').textContent='№'+(v+1)+'　'+resources[land[v].k]+'　/　'+(G.teams[x]?.name||'Свободно')}
document.querySelectorAll('.hex,.strategy button').forEach(b=>b.classList.toggle('chosen',b.id==='land'+v))
if(notify){if(demo){mine().proposal=v;refreshPlan()}else if(link?.open)link.send({action:'propose',r:G.r,v});saveDraft()}}
function saveDraft(){if($('bid'))draft.bid=$('bid').value;sessionStorage[stamp()]=JSON.stringify(draft)}
function selectQ(j,v){draft.q[j]=v;for(let i=0;i<3;i++)$('q'+j+'_'+i).classList.toggle('chosen',i===v);saveDraft()}
function action(p){let y=years[G.r],t=team(p),r=G.r
return `<section><small>${esc(t.name)}　 /　${roles[p.role]}</small>${isWar()?duel(p):'<h3>'+y[0]+'</h3>'}<p>${task()}</p>${isWar()?'':`<div class=strategy>${list(3,j=>'<button id=land'+j+' onclick="choose('+j+')">'+(j+1)+'　'+y[j+2][0]+' · '+y[j+2][1]*100+' тыс. ₽</button>')}</div>
<p>Лот • ${y[5]}　 /　 ${lots[r]} +9</p><label>Ваша ставка от 0 до ${t.cash} по 100 тыс. ₽. В торгах участвует средняя ставка команды.</label><input id=bid type=number value=0 min=0 max=${t.cash} oninput="saveDraft()">`}</section>
<section id=council>${council()}</section><section><small>${isWar()?'ДУЭЛЬ ЗНАНИЙ':'ЛИЧНЫЙ ЗАЧЁТ'}　 /　 03</small>${list(3,j=>{let n=3*r+j;return '<p>'+(j+1)+'. '+quiz[n][0]+'</p>'+library(j)+'<div class=answers>'+list(3,k=>'<button id=q'+j+'_'+k+' onclick="selectQ('+j+','+k+')">'+quiz[n][G.orders[n][k]]+'</button>')+'</div>'})}
<p>После подтверждения изменить ответы нельзя.</p><button class=primary id=commit onclick="submitMove()">Зафиксировать ход</button></section>`}
function submitMove(){
saveDraft()
if(!Number.isInteger(draft.v)||draft.q.filter(Number.isInteger).length!==3)return toast('Выберите общую цель и ответьте на все три вопроса.')
if($('bid')&&(!$('bid').checkValidity()||!$('bid').value))return toast('Проверьте размер ставки.')
let d={...draft,r:G.r,bid:+draft.bid||0}
if(demo){if(accept(mine(),d))settle()}else if(link?.open){link.send(d);toast('Ожидаем подтверждение…')}else toast('Нет связи. Дождитесь подключения и сдайте ход ещё раз.')}
function brand(){if(link?.open)link.send({brand:$('brand').value,sign:+$('sign').value})}
function review(p){
let a=entry(p),r=G.r
return '<section><h3>'+(a?'Верно '+score(a,r)+' / 3':'Ход пропущен')+'</h3>'+
(a?.duels||[]).map(x=>'<div class=lineitem>Ваш соперник «'+esc(x.label)+'»　'+score(a,r)+' : '+x.n+'　'+(score(a,r)>x.n?'Победа':score(a,r)<x.n?'Поражение':'Ничья')+'</div>').join('')+
(!isWar()?'<p>Подходящий вариант • '+years[r][2+correct[r]][0]+'</p>':'')+
list(3,j=>{let n=3*r+j;return '<p>'+quiz[n][0]+'<br>'+(a&&G.orders[n][a.q[j]]!==1?'Ваш ответ • '+quiz[n][G.orders[n][a.q[j]]]+'<br>':'')+'<strong>'+(a&&G.orders[n][a.q[j]]===1?'✓ ':'→ ')+quiz[n][1]+'</strong></p>'})+'</section>'}
function participant(){
let p=mine(),t=team(p),a=entry(p),f=G.phase,open=f==='play'&&!a
let body=G.r<0?`<section><h2>${esc(t.name)}</h2>Команда № ${p.t+1}　 /　 ${roles[p.role]}<p>Обсудите название и тактику в чате. Предлагайте решения, затем каждый лично сдаёт ход.</p>${!p.role?'<input id=brand maxlength=22 value="'+esc(t.name)+'"><select id=sign>'+options(signs)+'</select>'+btn('Утвердить герб и название','brand()'):''}</section>`:open?action(p):f==='play'?'<section><h3>✓ Ход принят</h3>Дождитесь итогов. До конца хода помогите команде обсудить тактику.</section><section id=council>'+council()+'</section>':review(p)
let scores=demo?points(p):G.points
if(f==='done')body='<section><h2>Ваш результат • '+scores.at(-1)+'/100</h2>Вуз '+scores[0]+'　Земли '+scores[1]+'　Тесты '+scores[2]+'　Согласованность '+scores[3]+'　Дуэли '+scores[4]+'<p></p>'+back()+'</section>'+body
if(f==='break')body='<section>От каждой команды нужен один голос за старт второй пары.<p></p>'+(demo?btn('Начать вторую пару','begin()'):p.ready?'✓ Готовность принята':btn('Готов ко второй паре',"link.send({action:'ready'})",'primary'))+'</section>'+body
if(demo&&f==='result')body='<section>'+btn('Следующий ход','begin()','primary')+'</section>'+body
return '<div class=grid><div>'+(isWar()?hexes(t.i)+resourcePanel(p):'')+body+'</div><div>'+(!isWar()?report(t):'')+'<div id=live>'+board()+feed()+'</div></div></div>'}
function roster(){return G.teams.map(t=>'<details><summary>'+esc(t.name)+' • '+members(t.i).length+' чел.</summary>'+members(t.i).map(p=>{let i=G.players.indexOf(p);return '<hr>'+(cons.has(p.key)?'● ':'○ ')+esc(p.name)+' · '+roles[p.role]+(G.r<0?'<select onchange="movePlayer('+i+',+this.value)">'+G.teams.map(u=>'<option value='+u.i+(u.i===t.i?' selected':'')+'>'+esc(u.name)+'</option>').join('')+'</select>':' · '+points(p).at(-1)+' б. '+(entry(p)?'✓':''))}).join('')+'</details>').join('')}
function controls(){let f=G.phase;return `<section><div class=row>${f==='lobby'?btn('Запустить турнир','launch()','primary')+btn('Только вторая пара','launch(true)'):f==='break'?btn('Начать вторую пару','begin()','primary'):f==='done'?'':btn(G.paused==null?'Пауза':'Продолжить','pause()')}${btn('Скопировать ссылку','copyInvite()','share')}${f!=='lobby'&&f!=='done'?btn(G.late?'Закрыть вход':'Пустить опоздавших','gate()'):''}${btn('Общий экран',"window.open(base+'#wall='+G.room,'aeWall')")}${btn('CSV','csv()')}${btn('В Google Таблицы','upload()')}${back()}</div><input id=invite value="${invite()}" aria-label="Ссылка для студентов" onclick="this.select()" readonly>В сети ${cons.size} из ${G.players.length} • Не закрывайте вкладку ведущего</section>`}
function render(){
let host=mode==='host',wall=mode==='wall',r=G.r
$('status').textContent=demo?'ТРЕНИРОВКА':(host?st+' • ':'')+'Код '+G.room
let fields=['place','give','want'].map(k=>$(k)?.value);let old=Array.from(app.querySelectorAll('details'),x=>x.open),same=app.dataset.step===r+G.phase
app.dataset.step=r+G.phase;app.className=wall?'wall':''
app.innerHTML=`<div class="row bill"><h2>${stage()}</h2><span id=clock></span>${demo?btn('В меню','location.reload()'):''}</div>`+(host?controls():'')+(host||wall?`<div class=grid><div>${r<0?'<section style="text-align:center"><small>ПРИСОЕДИНИТЬСЯ</small><h2>'+G.room+'</h2><div id=qr></div>'+base+'</section>':(isWar()?hexes():'')+'<section>'+task()+'</section>'}${board()}</div><div>${host?roster():''}${feed()}${r>=0&&!isWar()?G.teams.map(report).join(''):''}</div></div>`:participant())+(wall?'':'<details><summary>Правила и баллы</summary>'+help()+'</details>')
if(same)app.querySelectorAll('details').forEach((x,i)=>x.open=old[i]??x.open)
initChat();if($('qr'))new QRCode($('qr'),{text:invite(),width:210,height:210})
if($('commit')){
draft=JSON.parse(sessionStorage[stamp()]||'{"q":[]}')
if($('bid'))$('bid').value=draft.bid||0
if(isWar()&&!eligible(mine().t).length)draft.v=-1
if(Number.isInteger(draft.v))choose(draft.v,false)
draft.q.forEach((v,j)=>{if(Number.isInteger(v))selectQ(j,v)})}
if(same)['place','give','want'].forEach((k,i)=>{if($(k)&&fields[i]!=null)$(k).value=fields[i]});applyEconomy();tick()}
function rows(){return [['Участник','Команда','Роль','Вуз','Земли','Тесты','Согласованность','Дуэли','Итого',...Array.from({length:TOTAL},(_,i)=>i<N?years[i][0]:'Дуэль '+(i-N+1))],...G.players.map(p=>[p.name,team(p).name,roles[p.role],...points(p),...Array.from({length:TOTAL},(_,i)=>{let a=p.work[i];return a?score(a,i)+'/3 • '+(a.v+1)+' • '+a.unity+'%'+(a.duels?' • '+a.duels.map(x=>x.label+' '+score(a,i)+':'+x.n).join(', '):''):''})])]}
if(hash.has('wall')){mode='wall';app.textContent='Ожидание ведущего…';channel.postMessage({ask:hash.get('wall')})}else if(hash.has('room'))joinForm();else if(viaGoogle||hash.has('teacher'))setup();else home()

const builds=[
 ['Деревня',[1,0,1],'Удваивает добычу гекса.','Д'],
 ['Крепость',[1,2,0],'Отражает один успешный захват и разрушается.','К'],
 ['Университет',[2,2,1],'+5 очков за каждый университет во владении.','У'],
 ['Библиотека',[2,0,0],'Каждому доступно одно исключение неверного ответа за ход.','Б'],
 ['Рынок',[0,1,1],'Открывает обмен с любым вузом один к одному.','Р'],
 ['Казармы',[0,1,2],'Позволяют выбрать вторую цель с полной силой команды.','А']]
const mat=['Древесина','Камень','Зерно'],stockText=a=>a.map((x,i)=>x?mat[i]+' ×'+x:'').filter(Boolean).join(' · ')
function holdings(i,k){return G.map.flatMap((x,j)=>x===i&&(k===undefined||G.sites?.[j]===k)?[j]:[])}
const hasSite=(i,k)=>holdings(i,k).length>0
function income(i){let a=[0,0,0];for(let j of holdings(i))a[land[j].k]+=G.sites?.[j]===0?2:1;return a}
function manager(i){let a=members(i),online=a.filter(x=>demo||cons.get(x.key)?.open);if(online.length)a=online;return a[(G.r-N)%a.length]}
function prepEconomy(){
G.sites??=Array(37).fill(-1);G.offers=[];G.seq??=0
for(let p of G.players){p.buildVote=null;p.hint=null}
for(let t of G.teams){
if(G.r===N)t.stores=[2,2,2]
t.built=null;t.converted=false;t.secondTarget=-1
if(demo&&t.i){
let spots=holdings(t.i).filter(j=>G.sites[j]===-1)
let possible=builds.map((b,k)=>k).filter(k=>spots.length&&canBuild(t,spots[0],k))
if(possible.length)purchase(t,spots[0],possible[rand(possible.length)])
let give=t.stores.indexOf(Math.max(...t.stores))
if(t.stores[give])G.offers.push({id:++G.seq,from:t.i,give,want:(give+1)%3})
}}
}
function canPay(t,c){return c.every((n,i)=>n<=t.stores[i])}
function canBuild(t,j,k){return !t.built&&Number.isInteger(j)&&G.map[j]===t.i&&G.sites[j]===-1&&Number.isInteger(k)&&!!builds[k]&&!(k===1&&G.bases.includes(j))&&!(k>=3&&hasSite(t.i,k))&&canPay(t,builds[k][1])}
function purchase(t,j,k){
let b=builds[k];t.stores=t.stores.map((x,i)=>x-b[1][i]);G.sites[j]=k;t.built=b[0]+' • №'+(j+1);log(t.name+' строит • '+t.built)}
function economyAction(p,d){
if(!isWar()||G.phase!=='play'||G.paused!=null||remaining()<=0||d.r!==G.r)return 'Ход закрыт'
let t=team(p),i=p.t,{j,k,give,want}=d
if(d.op==='build'){
if(!canBuild(t,j,k))return 'Место занято, объект недоступен или не хватает материалов'
p.buildVote=j*10+k
if(members(i).filter(x=>x.buildVote===p.buildVote).length>members(i).length/2)purchase(t,j,k)
}else if(d.op==='hint'){
if(entry(p)||p.hint||!hasSite(i,3)||![0,1,2].includes(j))return 'Подсказка недоступна'
p.hint={j,k:G.orders[3*G.r+j].indexOf(2+rand(2))}
}else{
if(manager(i)!==p)return 'Этот ход ведёт другой снабженец'
if(d.op==='convert'){
if(t.converted||!canPay(t,[1,1,1]))return 'Обмен недоступен'
t.converted=true;t.stores=t.stores.map(x=>x-1);t.sets++;log(t.name+' • комплект обменян на 4 очка')
}else if(d.op==='offer'){
if(!hasSite(i,4)||![0,1,2].includes(give)||![0,1,2].includes(want)||give===want||!t.stores[give])return 'Выберите разные ресурсы и проверьте запас'
G.offers=G.offers.filter(o=>o.from!==i)
G.offers.push({id:++G.seq,from:i,give,want})
}else if(d.op==='cancel'){G.offers=G.offers.filter(o=>o.from!==i)}
else if(d.op==='take'){
let o=G.offers.find(x=>x.id===d.id),u=G.teams[o?.from]
if(!o||u===t||(!hasSite(i,4)&&!hasSite(u.i,4))||!u.stores[o.give]||!t.stores[o.want])return 'Предложение недоступно или запас исчерпан'
u.stores[o.give]--;t.stores[o.give]++;t.stores[o.want]--;u.stores[o.want]++
G.offers=G.offers.filter(x=>x.id!==o.id)
log(u.name+' ↔ '+t.name+' • '+mat[o.give]+' за '+mat[o.want])
}else return 'Неизвестное действие'
}
G.offers=G.offers.filter(o=>G.teams[o.from].stores[o.give]>0)
G.rev=(G.rev||0)+1
return ''}
function collect(){
for(let t of G.teams){
t.harvest=income(t.i);t.stores=t.stores.map((n,j)=>n+t.harvest[j])
t.second=holdings(t.i).length*3+t.sets*4+holdings(t.i,2).length*5}
G.offers=[]}
function econ(op,x={}){
let d={action:'economy',r:G.r,op,...x}
if(demo){let error=economyAction(mine(),d);if(error)toast(error);else render()}
else if(link?.open)link.send(d);else toast('Дождитесь соединения')}
function chooseSite(j){if(!$('place'))return
$('place').value=j;prices();$('works').open=true;$('works').scrollIntoView({block:'center',behavior:'smooth'})}
function prices(){let p=mine(),t=team(p),j=+$('place').value
$('prices').innerHTML=builds.map(([name,c,info],k)=>'<button '+(canBuild(t,j,k)?'':'disabled')+' onclick="econ(\'build\',{j:'+j+',k:'+k+'})"><b>'+name+'</b>　'+stockText(c)+'<br>'+info+'</button>').join('')}
function secondPick(){draft.extra=+$('extra').value;saveDraft()}
function refreshExtra(){
if(!$('extra'))return
let a=eligible(mine().t).filter(j=>j!==draft.v)
$('extra').innerHTML='<option value="-1">Без второй атаки</option>'+a.map(j=>'<option value="'+j+'">№'+(j+1)+' • '+mat[land[j].k]+'</option>').join('')
if(!a.includes(draft.extra))draft.extra=-1
$('extra').value=draft.extra}
function resourcePanel(p){
let t=team(p),i=t.i,active=G.phase==='play',own=holdings(i),free=own.filter(j=>G.sites[j]===-1),supply=demo?p.role:G.supply,can=supply===p.role
let a=demo?crew(p):G.crew
return `<section class=depot><small>СКЛАД　 /　 ${esc(t.name)}</small><p>${stockText(t.stores)||'Склад пуст'}</p>
<div>${active?'Добыча при текущих границах':'Получено за ход'} • ${stockText(income(i))}</div>
<p>${own.filter(j=>G.sites[j]>=0).map(j=>'№'+(j+1)+' '+builds[G.sites[j]][0]).join(' · ')||'Нет построек'}</p>
${active?`<div>Снабженец • ${roles[supply]||'нет связи'}</div>
${t.built?'<p>Построено • '+t.built+'</p>':!free.length?'<p>Свободных участков нет. Захватите новый гекс.</p>':`<details id=works><summary>Строительство • голосов нужно ${Math.floor(a.length/2)+1}</summary>
<p>Выберите свой гекс и нажмите на постройку. Большинство сразу оплачивает проект. Серые варианты недоступны.</p>
<select id=place onchange="prices()">${free.map(j=>'<option value="'+j+'">№'+(j+1)+' · '+mat[land[j].k]+(G.bases.includes(j)?' • столица':'')+'</option>').join('')}</select><div id=prices></div></details>
${a.filter(x=>x.buildVote!=null).map(x=>roles[x.role]+' → '+builds[x.buildVote%10][0]+' №'+(1+Math.floor(x.buildVote/10))).join('<br>')}`}
<details id=bazaar><summary>Рынок и комплекты • заявок ${G.offers.filter(o=>hasSite(i,4)||hasSite(o.from,4)).length}</summary>
<p>Снабженец может обменять один комплект за ход и принять чужое предложение. Для публикации своего нужен рынок.</p>
${can&&!t.converted&&canPay(t,[1,1,1])?btn('Отдать по 1 каждого вида за +4 очка',"econ('convert')"):t.converted?'Комплект сдан':''}
${can&&hasSite(i,4)?'<p>Отдаём 1</p><select id=give>'+options(mat)+'</select>Получаем 1<select id=want>'+options(mat)+'</select>'+btn('Выставить обмен',"econ('offer',{give:+$('give').value,want:+$('want').value})"):''}
${G.offers.filter(o=>hasSite(i,4)||hasSite(o.from,4)).map(o=>'<div class=lineitem>'+esc(G.teams[o.from].name)+' отдаёт '+mat[o.give]+' за '+mat[o.want]+' '+(can?o.from===i?btn('Снять',"econ('cancel')"):btn('Принять',"econ('take',{id:"+o.id+"})"):'')+'</div>').join('')}
</details>
${!entry(p)&&hasSite(i,5)?'<label>Казармы • вторая цель</label><select id=extra onchange="secondPick()"></select>':''}`:
'Университеты • '+holdings(i,2).length*5+' очков'}</section>`}
function library(j){let p=mine();return isWar()&&hasSite(p.t,3)&&!p.hint?btn('Библиотека • убрать один неверный вариант',"econ('hint',{j:"+j+"})") :''}
function applyEconomy(){
if(!isWar()||!['client','demo'].includes(mode))return
if($('place'))prices()
refreshExtra()
let h=mine().hint
if(h&&$('commit')){let b=$('q'+h.j+'_'+h.k);b.disabled=true;b.textContent='Исключено библиотекой';if(draft.q[h.j]===h.k){draft.q[h.j]=null;b.classList.remove('chosen');saveDraft()}}}
function ecoRules(){return '<h3>Экономика</h3>На старте по две единицы каждого ресурса. После боёв каждый гекс, включая столицу, даёт владельцу одну единицу своего ресурса. На свободном своём гексе можно строить. Строительство одно за ход на команду, требуется больше половины голосов. Эффект действует сразу. При захвате здание переходит победителю. На столице крепость недоступна. Снабженец меняется по очереди среди подключённых. Он меняет один комплект за ход на 4 очка или сохраняет ресурсы, может заключать сделки. Заявки действуют до конца хода. Для обмена нужен рынок у инициатора. Баллы за земли и здания обновляются после боя.'+builds.map(([name,c,info])=>'<p><strong>'+name+'</strong> • '+stockText(c)+'<br>'+info+'</p>').join('')}

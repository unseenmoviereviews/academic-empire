const N=14,WAR=25,TOTAL=N+WAR,TURN=300000,READ=40000,now=()=>Date.now(),isWar=()=>G.r>=N
const land=[],dirs=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]],resources=['Лес','Камень','Зерно']
for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++)if(Math.abs(x+y)<=3)land.push({x,y,k:((x-y)%3+3)%3})
const cell=(x,y)=>land.findIndex(h=>h.x===x&&h.y===y)
land.forEach(h=>h.near=dirs.map(([x,y])=>cell(h.x+x,h.y+y)).filter(j=>j>=0))
function init(n){
let bases=Array.from({length:n},(_,i)=>{let [x,y]=dirs[Math.floor(6*i/n)];return cell(x*3,y*3)})
return {version:5,room:String(100000+rand(900000)),r:-1,phase:'lobby',players:[],teams:bases.map((b,i)=>({i,name:names[i],sign:signs[i],m:[50,50,50,50],cash:100,stores:[0,0,0],sets:0,first:0,second:0,missions:0,force:0,unity:0,history:[]})),bases,map:land.map((_,j)=>bases.indexOf(j)),log:[],orders:quiz.map(()=>[1,2,3].sort(()=>Math.random()-.5))}}
const members=i=>G.players.filter(p=>p.t===i),team=p=>G.teams[p.t],entry=p=>p.work[G.r],score=(a,r)=>a?a.q.filter((v,i)=>G.orders[r*3+i][v]===1).length:0
function stage(){return G.r<0?'Сбор команд':G.phase==='done'?'Итоги турнира':G.phase==='break'?'Перерыв между парами':(isWar()?'Дуэль ':'Совет ')+(G.r-(isWar()?N:0)+1)+' / '+(isWar()?WAR:N)+'　'+(isWar()?'Битва за земли':years[G.r][0])}
function player(name,key,t){let p={name,key,t,role:members(t).length,work:{},rivals:[],ready:false};G.players.push(p);return p}
function eligible(i){return G.map.flatMap((v,j)=>v!==i&&!G.bases.includes(j)&&land[j].near.some(k=>G.map[k]===i)?[j]:[])}
function legal(p,v){if(!Number.isInteger(v))return false
if(!isWar())return v>=0&&v<3
let a=eligible(p.t);return a.length?a.includes(v):v===-1}
function can(p,d){return G.phase==='play'&&G.paused==null&&remaining()>0&&!entry(p)&&d.r===G.r&&legal(p,d.v)}
function accept(p,d){
if(!can(p,d)||!Array.isArray(d.q)||d.q.length!==3||!d.q.every(x=>[0,1,2].includes(x)))return false
let extra=isWar()&&hasSite(p.t,5)&&legal(p,d.extra)&&d.extra!==d.v?d.extra:-1
p.work[G.r]={extra,q:d.q,v:d.v,bid:clamp(d.bid,team(p).cash)};p.proposal=d.v;return true}
function pair(){
let n=G.teams.length,shift=(G.r-N)%n,teams=G.teams.map((_,i)=>members((i+shift)%n))
let line=teams.flatMap((a,i)=>{let k=(((G.r-N)*(i+1))+i)%a.length;return [...a.slice(k),...a.slice(0,k)]})
for(let p of line)p.rivals=[]
let half=Math.floor(line.length/2)
function match(p,q){if(!p||!q||p.t===q.t)return;p.rivals.push(G.players.indexOf(q));q.rivals.push(G.players.indexOf(p))}
for(let j=0;j<half;j++)match(line[j],line[j+half])
for(let p of line)if(!p.rivals.length)match(p,line.filter(q=>p.t!==q.t).sort((a,b)=>a.rivals.length-b.rivals.length)[0])}
function versus(p,reveal=false){return p.rivals.map(i=>G.players[i]).filter(Boolean).map(q=>({label:roles[q.role]+' · '+team(q).name,n:!reveal&&G.phase==='play'?null:score(entry(q),G.r)}))}
function crew(p){return members(p.t).map(x=>({role:x.role,buildVote:x.buildVote,signal:x.signal,online:demo||cons.has(x.key),v:x.proposal,done:!!entry(x)}))}
function log(s){G.log.unshift('Ход '+(G.r-(isWar()?N:0)+1)+' • '+s);G.log.length=Math.min(24,G.log.length)}
function begin(){
G.r++;G.phase='play';G.end=now()+TURN;G.paused=null
for(let p of G.players){p.signal=null;p.proposal=null;p.ready=false}
if(isWar()){prepEconomy();pair();if(G.r===N)G.log=[]}
if(demo)for(let p of G.players.slice(1)){let a=eligible(p.t)
accept(p,{r:G.r,q:[0,1,2].map(j=>rand(3)?G.orders[G.r*3+j].indexOf(1):rand(3)),extra:a[1],v:isWar()?a[0]??-1:rand(3)?correct[G.r]:rand(3),bid:rand(10)})}
sync();scrollTo(0,0)}
function majorityVote(a){let b=a.filter(v=>v!=null);return b.sort((x,y)=>a.filter(i=>i===y).length-a.filter(i=>i===x).length)[0]??-1}
function settle(){
if(G.phase!=='play')return
let T=G.teams,r=G.r
for(let t of T){
let P=members(t.i),A=P.map(entry),v=majorityVote(A.map(a=>a?.v));t.target=v;if(isWar())t.secondTarget=hasSite(t.i,5)?majorityVote(A.map(x=>x?.extra).filter(y=>y!==v)):-1;t.force=sum(A.map(a=>score(a,r)))
let agree=A.filter(a=>a&&a.v===v).length
for(let j=0;j<3;j++){let answers=A.map(a=>a?.q[j]),best=majorityVote(answers);if(G.orders[3*r+j][best]===1)agree+=answers.filter(x=>x===best).length}
t.unity=Math.round(100*agree/(4*P.length));t.history.push(t.unity)
for(let p of P){let a=entry(p);if(!a)continue
a.unity=t.unity;a.war=isWar();a.agree=a.v===v
if(isWar()){let me=score(a,r);a.duels=versus(p,true);a.win=avg(a.duels.map(x=>me>x.n?1:(me===x.n&&me>0 ? 0.5 : 0)))}}
}
if(isWar())conquer();else develop()
G.phase=r===TOTAL-1?'done':r===13?'break':'result';G.end=G.phase==='result'?now()+READ:0;G.paused=null
sync();scrollTo(0,0)}
function develop(){
let r=G.r,y=years[r],offers=G.teams.map(t=>Math.round(avg(members(t.i).map(entry).filter(Boolean).map(a=>a.bid)))),high=Math.max(...offers)
for(let t of G.teams){
let v=t.target,won=high&&offers[t.i]===high&&offers.filter(x=>x===high).length===1
t.cash+=10
if(won){t.cash-=high;t.m[metrics.indexOf(lots[r])]+=9;log(t.name+' • '+y[5]+' за '+high*100+' тыс.')}
let plan=y[v+2],ok=v>=0&&t.cash>=plan[1],right=ok&&v===correct[r]
if(right)t.missions++
if(ok)t.cash-=plan[1]
let gain=Math.round(t.force/members(t.i).length)-2+(right?1:-1)
t.m=t.m.map((x,i)=>clamp(x+gain+(ok?plan[i+2]:-3)))
t.first=Math.round(avg(t.m)+t.cash/12+t.missions*6+avg(t.history)/8)
log(t.name+' • '+(v<0?'нет решения':!ok?'не хватило бюджета':plan[0]+(right?' ✓ цель достигнута':' • цель упущена')))}
if(!high||offers.filter(x=>x===high).length>1)log('Аукцион без победителя')}
function conquer(){
let T=G.teams,old=G.map.slice()
for(let j=0;j<land.length;j++){
let attack=T.filter(t=>t.target===j||t.secondTarget===j);if(!attack.length)continue
if(old[j]>=0)attack.push(T[old[j]])
attack.sort((a,b)=>b.force-a.force)
let w=attack[0],desc=attack.map(t=>t.name+' '+t.force).join(' / ')
if(w.force>0&&w.force>(attack[1]?.force??0)){
if(old[j]!==w.i&&G.sites?.[j]===1){G.sites[j]=-1;log('№'+(j+1)+' • крепость отбила атаку и разрушена');continue}
G.map[j]=w.i
log('№'+(j+1)+' • '+desc+' → '+w.name)}
else log('№'+(j+1)+' • '+desc+' • границы сохранены')}
collect()}
function part(t,k){return Math.round(20*(t[k]||0)/Math.max(1,...G.teams.map(x=>x[k]||0)))}
function rank(t){return part(t,'first')+part(t,'second')}
function points(p){
let a=Object.entries(p.work),test=Math.round(sum(a.map(([r,x])=>score(x,+r)))*35/(TOTAL*3)),unity=Math.round(sum(a.map(([,x])=>x.unity||0))*15/(TOTAL*100)),duel=Math.round(sum(a.map(([,x])=>x.win||0))*10/WAR)
if(G.solo){test=Math.round(sum(a.map(([r,x])=>score(x,+r)))*40/(WAR*3));unity=Math.round(sum(a.map(([,x])=>x.unity||0))*20/(WAR*100));duel=Math.round(sum(a.map(([,x])=>x.win||0))*20/WAR)}
return [part(team(p),'first'),part(team(p),'second'),test,unity,duel,rank(team(p))+test+unity+duel]}
function launch(war=false){if(G.teams.some(t=>!members(t.i).length))return toast('Заполните все команды')
if(war){G.solo=true;G.r=13};begin()}
function ready(p){if(G.phase!=='break')return;p.ready=true
if(G.teams.every(t=>members(t.i).some(x=>x.ready)))begin();else sync()}
function pause(){if(G.paused!=null){G.end=now()+G.paused;G.paused=null}else G.paused=remaining();sync()}
function tick(){if(!G||!$('clock')||!['play','result'].includes(G.phase))return
let s=Math.ceil(remaining()/1000);$('clock').textContent=G.paused!=null?'Пауза':(G.phase==='result'?'Далее ':'')+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
if($('commit'))$('commit').disabled=G.paused!=null||!s
if(!s&&G.paused==null&&(demo||mode==='host'))G.phase==='play'?settle():begin()}
setInterval(tick,400)


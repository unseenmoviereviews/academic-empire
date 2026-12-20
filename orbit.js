(()=>{
const canvas=document.getElementById('orbit'),g=canvas.getContext('2d'),tau=Math.PI*2
let w,h,last=-50,still=matchMedia('(prefers-reduced-motion:reduce)').matches,shown=false
function resize(){w=canvas.width=innerWidth;h=canvas.height=innerHeight;shown=false}
resize();addEventListener('resize',resize)
function aura(x,y,r,a,b){let grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,a);grad.addColorStop(.42,b);grad.addColorStop(1,'transparent');g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2)}
function poly(pts,c){g.beginPath();for(let [x,y] of pts)g.lineTo(x,y);g.closePath();g.fillStyle=c;g.fill();g.strokeStyle='#91cfff30';g.stroke()}
function tower(x,y,s,z){
let a=[x-s,y],b=[x+.12*s,y-.36*s],c=[x+s,y],d=[x-.12*s,y+.36*s]
g.globalAlpha=z
poly([a,b,c,d],'#5b99fa80')
poly([a,d,[d[0],h],[a[0],h]],'#153ccd66')
poly([d,c,[c[0],h],[d[0],h]],'#061352ab')
g.globalAlpha=1}
function draw(t){
requestAnimationFrame(draw)
if(t-last<40||document.querySelector('#app .bill')||still&&shown)return
last=t;shown=true;t/=1000
g.globalCompositeOperation='source-over';g.fillStyle='#010210';g.fillRect(0,0,w,h)
let narrow=w<760,x=w*(narrow?.5:.69),y=h*(narrow?.37:.48),s=Math.min(w*(narrow?.42:.275),h*.37)
aura(x,y,s*2.5,'#144ebb','#081f75')
aura(w*.25,h*.9,w*.75,'#141766','#080e3f')
for(let i=0;i<39;i++){
let xx=((i*.618034+t*.002)%1)*w,yy=h*(.71+.24*Math.sin(7*i+.26*t)+.09*Math.cos(i))
tower(xx,yy,14+(i%8)*8,.2+(i%4)*.095)}
g.globalCompositeOperation='lighter'
for(let i=1;i<130;i++){let a=i*423.76,r=(i*7.1%16)/7;g.fillStyle='rgba(91,159,255,'+(.26+.22*Math.sin(t+a))+')';g.fillRect((Math.sin(a)*.5+.5)*w,(i/130+t*.009)%1*h,r,r)}
function at(a){
let b=a+t*.24,rx=s*Math.cos(b),ry=s*Math.sin(b),k=.47+.3*Math.sin(t*.45),ang=-.5+.48*Math.sin(t*.39)
return [x+rx*Math.cos(ang)-ry*k*Math.sin(ang),y+rx*Math.sin(ang)+ry*k*Math.cos(ang),1+.32*Math.sin(b)]}
for(let j=0;j<8;j++){
let a=j*tau/8+t*.57
for(let m=25;m>=0;m--){
let [u,v,z]=at(a-m*.021),r=s*.067*z
g.globalAlpha=(1-m/26)**2
if(m===0){aura(u,v,r*5,'#428efc','#163c93');aura(u,v,r*1.35,'#fff','#74cfff');aura(u,v,r*.62,'#fff','#eeffff')}
else aura(u,v,r*1.65,'#195dc4','#081650')
}}
g.globalAlpha=1;g.globalCompositeOperation='source-over'
}
requestAnimationFrame(draw)
})()

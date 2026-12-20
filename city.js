(()=>{
const T=THREE,canvas=document.querySelector('#world'),scene=new T.Scene(),cam=new T.PerspectiveCamera(46,1,.2,300)
let renderer
try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:false})}catch{}
scene.fog=new T.FogExp2(0xf29c87,.012)
scene.add(new T.HemisphereLight(0xffe1db,0x726093,1.9))
let sun=new T.DirectionalLight(0xffd097,2.1);sun.position.set(40,25,10);scene.add(sun)
let seed=998,rnd=()=>((seed=seed*16807%2147483647)/2147483647)
const cube=new T.BoxGeometry(),cone=new T.ConeGeometry(.72,1,4),pine=new T.ConeGeometry(.56,1,7),groups=new Map()
function add(x,y,z,w,h,d,c,g=cube,angle=0){
let m=new T.Object3D();m.position.set(x,y+h/2,z);m.rotation.y=angle;m.scale.set(w,h,d);m.updateMatrix()
if(!groups.has(g))groups.set(g,[]);groups.get(g).push([m.matrix,c])}
let dark=0x343555,stone=0xe4ac7b,white=0xffddad,roof=0x376079
add(0,-1,0,180,1,160,0x486557)
for(let i=0;i<110;i++){
let x=rnd()*140-70,z=-23-rnd()*42,h=rnd()*15+4
add(x,0,z,5,h,5,0x635d81)
for(let j=1;j<h;j+=2)add(x,j,z+2.52,4,.42,.1,rnd()<.3?white:dark)
add(x,0,-80,35,rnd()*28+15,29,0x655d8a,pine)}
for(let x of [-17,0,17]){
add(x,0,7,6,.06,55,0x46415a)
for(let j=-14;j<34;j+=3)add(x,.07,j,.12,.02,1.6,white)
for(let s of [-1,1])add(x+s*3.4,0,7,.8,.18,55,0xc49686)}
add(0,.08,12,120,.03,5,0x46415a)
for(let x=-50;x<50;x+=3)add(x,.12,12,1.7,.01,.12,white)
function block(x,z,w,h,d){
add(x,0,z,w,h,d,stone)
for(let a=1;a<h-.5;a+=1.55){
add(x,a-.24,z,w+.2,.2,d+.2,white)
for(let b=.8;b<w;b+=1.25)add(x+b-w/2,a,z+d/2,.7,1,.1,rnd()<.3?0xffbd5f:dark)
for(let b=.8;b<d;b+=1.25)add(x-w/2,a,z+b-d/2,.1,1,.72,dark)}
add(x,h,z,w+.45,.32,d+.4,white);add(x,h+.32,z,w+.7,2,d+.6,roof,cone,Math.PI/4)}
block(0,-4,24,7,6)
for(let s of [-1,1]){block(s*10,-1,5,8.5,9);block(s*26,0,10,10,9);block(s*27,21,12,8,8)}
block(0,-3,7,12,7);block(0,-3,4,16,4)
add(0,16,-3,4.6,5,4.6,roof,cone,Math.PI/4)
add(0,20,-3,.12,3,.12,white);add(1,22,-3,2,.9,.08,0xe44638)
for(let i=0;i<12;i++){let a=i*Math.PI/6;add(Math.cos(a)*1.25,14.24+Math.sin(a)*1.25,-.89,.2,.2,.12,white)}
add(0,14.3,-.86,.1,.96,.1,dark);add(.38,14.3,-.86,.8,.1,.1,dark)
add(0,.1,1,7,5,.3,dark)
for(let i=-3;i<=3;i++)add(i*1.2,.45,2.6,.48,5.8,.48,white)
add(0,6,1.7,8.5,.6,3.1,white);add(0,6.6,1.7,9,2.3,4,roof,cone,Math.PI/4)
for(let i=0;i<5;i++)add(0,.13+i*.13,3,8.7,.13,5-i*.8,white)
for(let s of [-1,1])for(let i=0;i<16;i++){
let z=i*1.65+4;if(z>9&&z<16)continue
let x=s*(5+rnd()*7),h=rnd()*3+3
add(x,0,z,.4,1,.4,dark);add(x,.7,z,2.6,h,2.6,i%2?0x284f4d:0x668247,pine)
if(i%3===0){add(s*3.6,0,z,.11,3.2,.11,dark);add(s*3.6,3.2,z,.52,.58,.52,0xffe890)}}
for(let i=0;i<8;i++){let x=-20+i*5;add(x,.2,13,2.7,.65,1.3,i%2?dark:0xb04736);add(x,.8,13,1.6,.46,1.2,0x545778)}
for(let [g,items] of groups){let mesh=new T.InstancedMesh(g,new T.MeshLambertMaterial({flatShading:true}),items.length)
items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c))});scene.add(mesh)}
let ctx=!renderer&&canvas.getContext('2d')
function software(){
let w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);cam.updateMatrixWorld()
let vp=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse),polys=[]
for(let [g,arr] of groups)for(let [m,c] of arr){
let mat=vp.clone().multiply(m),v=new T.Vector3().applyMatrix4(mat);if(v.z>1||Math.abs(v.x)>2.4)continue
let pts=Array.from({length:g.attributes.position.count},(_,i)=>new T.Vector3().fromBufferAttribute(g.attributes.position,i).applyMatrix4(mat))
for(let i=0;i<g.index.count;i+=3){let p=pts[g.index.getX(i)],q=pts[g.index.getX(i+1)],r=pts[g.index.getX(i+2)]
if((q.x-p.x)*(r.y-p.y)<=(q.y-p.y)*(r.x-p.x)||Math.max(p.z,q.z,r.z)>1)continue
polys.push([v.z,p,q,r,'#'+new T.Color(c).multiplyScalar(i<12?.52:1).lerp(new T.Color(0xe78f82),Math.max(0,(v.z-.99)*56)).getHexString()])}}
ctx.lineWidth=.65
for(let [,p,q,r,col] of polys.sort((a,b)=>b[0]-a[0])){ctx.beginPath();for(let a of [p,q,r])ctx.lineTo((1+a.x)*w/2,(1-a.y)*h/2);ctx.closePath();ctx.strokeStyle=ctx.fillStyle=col;ctx.fill();ctx.stroke()}}
let last=-200
function draw(t){if(renderer&&!matchMedia('(prefers-reduced-motion:reduce)').matches)requestAnimationFrame(draw);if(renderer&&t&&canvas.offsetWidth===0)return;if(t-last<66&&t!==0)return;last=t
let wide=innerWidth>780;cam.position.set(-12+Math.sin(t/8500)*5,10+Math.sin(t/5000)*2,wide?36:49);cam.lookAt(wide?-12:0,wide?7:2,1)
if(renderer)renderer.render(scene,cam);else software()}
function size(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();canvas.width=Math.round(490*cam.aspect);canvas.height=490;if(renderer)renderer.setSize(canvas.width,490,false)}
size();draw(0);addEventListener('resize',()=>{size();if(!renderer)draw(0)})
})()


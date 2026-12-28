// Top-down explanatory model. Distances and slack are enlarged for legibility.
if (window.frameElement) new ResizeObserver(([box])=>{
  window.frameElement.style.height = Math.ceil(box.target.getBoundingClientRect().height)+'px'
}).observe(document.querySelector('main'))
const $ = id => document.getElementById(id)
const root=window.frameElement?.ownerDocument.documentElement
document.documentElement.classList.toggle('embedded',Boolean(root))
const theme=()=>document.documentElement.dataset.theme=root ? root.dataset.theme||'light' : matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'
theme()
if(root)new MutationObserver(theme).observe(root,{attributes:true,attributeFilter:['data-theme']})
else matchMedia('(prefers-color-scheme: dark)').addEventListener('change',theme)
const guides=[...$('guides').children]
const parts = [...$('team').children], straps = [...$('straps').children]
const links = parts.slice(1).map(()=> $('teamLines').appendChild(document.createElementNS('http://www.w3.org/2000/svg','path')))
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const dt=1/240, deg=a=>a*180/Math.PI
const offset=([x,y],a,r,h=0)=>[x+r*Math.cos(a)-h*Math.sin(a),y+r*Math.sin(a)+h*Math.cos(a)]
const pose=(node,p,a)=>node.setAttribute('transform',`translate(${p}) rotate(${deg(a)})`)
const spring=(q,target,w,z)=>{
  q.v+=((target-q.x)*w*w-2*z*w*q.v)*dt
  q.x+=q.v*dt
}
const state=()=>({x:0,v:0})
let heads,pole,body,lag,rate,speed,tension,steer,mode,clock,paused
function reset(){
  heads=parts.map(state);pole=state();body=state();lag=state();lag.x=3/75
  rate=steer=clock=0;speed=56;tension=3;mode='';paused=true
}
function step(){
  clock+=dt
  if(mode==='zig') steer=clock<1?-1:clock<2.1?1:clock<3.1?-1:0
  const goalSpeed=mode==='boost'?82:mode==='brake'?24:56
  const accel=clamp((goalSpeed-speed)*5,-42,32)
  speed+=accel*dt
  // Only a stretched strap exerts a pull. The stop limits compression.
  tension=lag.x>0?Math.max(0,75*lag.x+5*lag.v):0
  const stop=lag.x<-.22?-120*(lag.x+.22)-6*lag.v:0
  lag.v+=(3+.3*accel-tension+stop-1.1*lag.v)*dt
  lag.x=clamp(lag.x+lag.v*dt,-.4,.6)
  // Follow the course in a rotating frame. Only the leader sees the steering input.
  const change=clamp((steer*.84-rate)*3,-5,5)
  rate+=change*dt
  heads.forEach((head,i)=>{
    head.x-=rate*dt
    spring(head,i?heads[i-1].x:steer*.54,i?9.5:8,.62)
    head.x=clamp(head.x,-.95,.95)
  })
  const taut=.62+.38*clamp(tension/7,0,1.6)
  const lateral=clamp(rate*speed,-95,95)
  const force=(.1*lateral*Math.cos(pole.x)+5*(body.x-pole.x))
  spring(pole,force/(4.6**2*taut),4.6*Math.sqrt(taut),.16)
  const bind=45*(body.x-clamp(body.x,-.55,.55))
  const moment=.115*lateral*Math.cos(body.x)-.55*change+2.5*(pole.x-body.x)-bind
  spring(body,moment/(3.3**2*taut),3.3*Math.sqrt(taut),.13)
  if((mode==='zig'&&clock>4.8)||(['brake','boost'].includes(mode)&&clock>1.05))paused=true
}
let oblique=true
const faces=['edge','side','side','roof','dir']
for(const box of [...parts,$('sled')]){
  for(const cls of faces){
    const face=document.createElementNS('http://www.w3.org/2000/svg','path')
    face.setAttribute('class',cls)
    box.appendChild(face)
  }
}
// One pinhole camera for all geometry. z=0 is the linkage plane.
const azimuth=-.21, elevation=.83, distance=1650
const ca=Math.cos(azimuth), sa=Math.sin(azimuth)
const ce=Math.cos(elevation), se=Math.sin(elevation)
const focus=[125,0]
function project([x,y],z=0){
  if(!oblique)return [x,y]
  x-=focus[0]; y-=focus[1]
  const depth=-sa*x+ca*y
  const k=distance/(distance-ce*depth-se*z)
  return [(ca*x+sa*y)*k,(se*depth-ce*z)*k]
}
// Fixed framing per view. The crossbar pivot stays put throughout the maneuver.
const views={oblique:{tx:381,ty:130,scale:.96},top:{tx:266,ty:160,scale:.96}}
function projectBox(box,center,angle,length,width,height){
  const point=(x,y,z)=>project(offset(center,angle,x,y),z*height/2)
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]]
  const layer=z=>corners.map(([x,y])=>point(x*length/2,y*width/2,z))
  const top=layer(1), bottom=layer(-1)
  const [hidden,sideA,sideB,roof,arrow]=box.children
  const path=(points,close=false)=>'M'+points.join('L')+(close?'Z':'')
  const back=[]
  let n=0
  for(const face of [sideA,sideB])face.style.display='none'
  if(oblique)for(let i=0;i<4;i++){
    const j=(i+1)%4,a=top[i],b=top[j],c=bottom[j]
    // Projected winding selects the faces seen by the camera after a turn.
    if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]) < -0.001){
      const face=[sideA,sideB][n++]
      face.style.display=''
      face.setAttribute('d',path([a,b,c,bottom[i]],true))
      face.setAttribute('fill','currentColor')
      face.setAttribute('fill-opacity',i%2?.32:.20)
    }else back.push(i)
  }
  const edges=back.map(i=>path([bottom[i],bottom[(i+1)%4]]))
  for(const i of back)if(back.includes((i+3)%4))edges.push(path([bottom[i],top[i]]))
  hidden.setAttribute('d',edges.join(''))
  roof.setAttribute('d',path(top,true))
  roof.setAttribute('fill','currentColor')
  roof.setAttribute('fill-opacity',.13)
  const tip=length*.23
  arrow.setAttribute('d',path([point(-tip,0,1),point(tip,0,1)])+path([point(tip-9,-6,1),point(tip,0,1),point(tip-9,6,1)]))
  return top.reduce((highest,p)=>p[1]<highest[1]?p:highest)
}
for(const id of ['top','oblique'])$(id).onclick=()=>{
  oblique=id==='oblique'
  $('top').setAttribute('aria-pressed',String(!oblique))
  $('oblique').setAttribute('aria-pressed',String(oblique))
  draw()
}
function draw(){
  // Place both joints before placing the vehicle. Rotation never changes pole length.
  const tree=[0,0],prow=offset(tree,pole.x,-92)
  const pts=[]
  let pt=offset(tree,heads[3].x,118+lag.x*92)
  for(let i=3;i>=0;i--){
    pts[i]=pt
    if(i)pt=offset(pt,(heads[i].x+heads[i-1].x)/2,111)
  }
  const tips=pts.map((p,i)=>projectBox(parts[i],p,heads[i].x,68,38,35))
  const sledTip=projectBox($('sled'),offset(prow,body.x,-60),body.x,120,67,49)
  links.forEach((el,i)=>{
    const a=offset(pts[i],heads[i].x,-34),b=offset(pts[i+1],heads[i+1].x,34)
    el.setAttribute('d',`M${project(a)}L${project(b)}`)
  })
  const axis=heads[3].x, ends=[-1,1].map(k=>offset(tree,axis,0,35*k))
  const slack=tension<.01
  straps.forEach((el,i)=>{
    const side=i?1:-1,end=offset(pts[3],axis,-34,side*15)
    const mid=offset(tree,axis,(84+lag.x*92)/2,side*(25+(slack?30:0)))
    el.setAttribute('d',`M${project(ends[i])}Q${project(mid)} ${project(end)}`)
  })
  $('straps').setAttribute('stroke-dasharray',slack?'7 6':'none')
  const A=project(tree), B=project(prow), cross=ends.map(p=>project(p))
  $('pole').setAttribute('d',`M${A}L${B}`)
  $('tree').setAttribute('d',`M${cross[0]}L${cross[1]}`)
  pose($('joint1'),A,0);pose($('joint2'),B,0)
  const {tx,ty,scale}=oblique?views.oblique:views.top
  $('rig').setAttribute('transform',`translate(${tx} ${ty}) scale(${scale})`)
  $('angle').textContent=Math.abs(deg(heads[0].x-body.x)).toFixed(1)+'°'
  $('speed').textContent=Math.round(speed)+' m/s'
  $('load').textContent=slack?'松弛':'拉紧'
  $('steer').value=Math.round(steer*100)
  $('pause').textContent=paused?'继续':'暂停'
  for(const id of ['zig','boost','brake'])$(id).setAttribute('aria-pressed',String(mode===id))
  $('pause').classList.toggle('running',!paused)
  const center=(a,b)=>a.map((v,i)=>(v+b[i])/2)
  const strap=$('straps').lastElementChild
  const mid=strap.getPointAtLength(strap.getTotalLength()*.5)
  const anchors=[sledTip,cross[0],tips[0],center(A,B),[mid.x,mid.y]]
  anchors.forEach(([x,y],i)=>{
    const a=tx+scale*x,b=ty+scale*y
    guides[i].setAttribute('d',`M${[80,265,708,182,401][i]} ${i<3?-55:380}L${a} ${b+(i<3?-5:5)}`)
  })
}
let last=0, raf=0, remainder=0
function tick(now){
  raf=0
  if(paused)return
  remainder+=Math.min(.06,(now-last)/1000);last=now
  while(remainder>=dt&&!paused){step();remainder-=dt}
  draw();if(!paused)raf=requestAnimationFrame(tick)
}
function run(action){
  mode=action;clock=remainder=0;paused=false;last=performance.now()
  if(!raf)raf=requestAnimationFrame(tick)
  draw()
}
$('steer').oninput=e=>{steer=+e.target.value/100;run('manual')}
$('zig').onclick=()=>{reset();run('zig')}
for(const id of ['boost','brake'])$(id).onclick=()=>{if(mode===id&&paused)reset();run(id)}
$('pause').onclick=()=>{
  if(!paused){paused=true;draw();return}
  if(mode==='zig'&&clock>4.8){reset();run('zig');return}
  if(['boost','brake'].includes(mode)&&clock>1.05){run('manual');return}
  paused=false;last=performance.now();if(!raf)raf=requestAnimationFrame(tick);draw()
}
$('reset').onclick=()=>{reset();draw()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){paused=true;draw()}})
reset();mode='zig';for(let i=0;i<312;i++)step();paused=true;draw()

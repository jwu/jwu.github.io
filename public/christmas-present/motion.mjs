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

import samples from './response.mjs'
import poses from './stride.mjs'
const gait=new URLSearchParams(location.search).get('demo')==='gallop'
const svg=document.querySelector('svg')
svg.setAttribute('aria-label',gait?'四条腿的关节和落蹄顺序':'座椅上的髋、背、头三段响应')
const blue='var(--blue)',green='var(--pull)',orange='var(--ochre)',dim='var(--dim)'
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
const add=(a,b)=>a.map((x,i)=>x+b[i])
const mul=(a,k)=>a.map(x=>x*k)
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
const unit=a=>mul(a,1/Math.hypot(...a))
const dir=(a,b)=>unit(add(b,mul(a,-1)))
const camera=unit(gait?[-.47,-1,.39]:[-.79,-1,.76]),right=unit(cross([0,0,1],camera)),up=cross(camera,right)
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
const local=p=>add(p,[0,0,gait?-.60:-.37])
const depth=p=>dot(local(p),camera)
function screen(p){
 const scale=(gait?187:258)/(1-depth(p)/6)
 return [400+dot(local(p),right)*scale,215-dot(local(p),up)*scale]
}
let faces=[],notes=[],lines=[]
function box(a,b,width,thick,color){
 const axis=dir(a,b),side=mul(unit(cross(axis,Math.abs(axis[1])>.95?[0,0,1]:[0,1,0])),thick/2)
 const across=mul(unit(cross(side,axis)),width/2)
 const pts=[a,b].flatMap(p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>add(add(p,mul(side,s)),mul(across,t))))
 const center=mix(a,b,.5)
 for(const ids of [[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]){
  const f=ids.map(i=>pts[i]),normal=dir(center,mix(f[0],f[2],.5))
  if(dot(normal,add(mul(camera,6),mul(local(f[0]),-1)))<=0)continue
  const alpha=.24-.12*normal[2]+.05*normal[0]
  faces.push([depth(mix(f[0],f[2],.5)),`<polygon points="${f.map(screen).join(' ')}" stroke="${color}" fill="${color}" fill-opacity="${alpha}" stroke-width="1.35" vector-effect="non-scaling-stroke"/>`])
 }
}
function line(a,b,color=dim,dash='4 5'){
 lines.push(`<path d="M${a}L${b}" fill="none" stroke="${color}" stroke-width="1.6" stroke-dasharray="${dash}"/>`)
}
function note(name,p,x,y,color){
 const a=screen(p),left=x<400
 line(a,[x+(left?13:-13),y])
 notes.push(`<circle cx="${a[0]}" cy="${a[1]}" r="5" stroke="${color}" stroke-width="2.5" fill="var(--paper)"/><text x="${x}" y="${y+8}" text-anchor="${left?'end':'start'}">${name}</text>`)
}
const names=['右后','左后','右前','左前'],lands=[0,.11,.36,.51]
let mode=gait?1:0,t=gait?.36:.22,playing=false,last=0
function passenger(){
 const [shift,lean,nod]=samples[mode][Math.round(t*600)]
 // Local axes: forward, left, up. Right-turn inertia acts to the left.
 const lateral=mode===2
 const base=lateral?[0,shift,.12]:[shift,0,.12]
 const segment=(p,a,l)=>add(p,[lateral?0:l*Math.sin(a),lateral?l*Math.sin(a):0,l*Math.cos(a)])
 const neck=segment(base,lean,.49),top=segment(neck,lean+nod,.29)
 box([-.43,0,-.06],[.43,0,-.06],.95,.12,orange)
 box(add(base,[-.16,0,-.055]),add(base,[.16,0,-.055]),.32,.13,orange)
 box(base,neck,.31,.22,blue)
 box(segment(neck,lean+nod,.035),top,.25,.245,green)
 line(screen([0,0,0]),screen([0,0,1.05]))
 note('座椅',[-.39,-.35,0],105,350,orange)
 note('髋部',base,689,310,orange)
 note('背部',mix(base,neck,.55),689,185,blue)
 note('头部',mix(neck,top,.55),689,62,green)
 const cm=Math.abs(shift*100).toFixed(1)
 const direction=lateral?(shift>0?'左':'右'):(shift>0?'前':'后')
 $('time').textContent=(t*2.5).toFixed(2)+' s · 髋'+(cm==='0.0'?'居中':direction+'移 '+cm+' cm')
 const origin=[116,115]
 for(const [name,axis] of [['前',[1,0,0]],['左',[0,1,0]]]){
  const selected=(name==='左')===lateral
  const dx=dot(axis,right),dy=-dot(axis,up)
  const end=[116+74*dx,115+74*dy],color=selected?blue:dim
  line(origin,end,color,'none')
  for(const sign of [-1,1])line(end,[end[0]-13*dx+sign*6*dy,end[1]-13*dy-sign*6*dx],color,'none')
  notes.push(`<text x="${116+109*dx}" y="${121+109*dy}" text-anchor="middle" style="fill:${color}">${name}</text>`)
 }
 const label=t===0?'静止':t>(mode===0?.22:.44)?'回摆':(['急刹 · 前倾','加速 · 后仰','右转 · 左倾'][mode])
 notes.push(`<text x="116" y="165" text-anchor="middle">${label}</text>`)
}
function stride(){
 const f=t*24,k=Math.floor(f)%24
 const at=m=>poses[m][k].map((leg,i)=>leg.map((p,j)=>mix(p,poses[m][(k+1)%24][i][j],f%1)))
 const a=at(Math.floor(mode)),b=at(Math.ceil(mode))
 const legs=a.map((leg,i)=>leg.map((p,j)=>mix(p,b[i][j],mode%1)))
 const mid=i=>mix(legs[i][0],legs[i+1][0],.5)
 box(mid(0),mid(2),.42,.23,orange)
 const active=lands.findLastIndex(x=>t>=x)
 legs.forEach((leg,i)=>{
  const color=i===active?green:i%2?dim:blue
  for(let j=0;j<3;j++)box(leg[j],leg[j+1],[.105,.078,.1][j],[.13,.072,.085][j],color)
  note(names[i],leg[3],i<2?79:721,i%2?187:347,color)
  $('steps').children[i].setAttribute('aria-pressed',i===active)
 })
 $('time').textContent=Math.min(24,Math.floor(f)+1)+' / 24 帧 · '+Math.round(t*100)+'%'
}
function draw(){
 faces=[];notes=[];lines=[]
 if(gait)stride();else passenger()
 svg.innerHTML=lines.join('')+faces.sort((a,b)=>a[0]-b[0]).map(f=>f[1]).join('')+notes.join('')
 $('seek').value=Math.round(t*1000)
 $('pause').textContent=playing?'暂停':'播放'
 $('pause').classList.toggle('running',playing)
 Array.from($('modes').children).forEach((b,i)=>b.setAttribute('aria-pressed',mode===i))
}
let raf
function tick(now){
 t+=Math.max(0,Math.min(60,now-last))/(gait?2640:5000);last=now
 if(t>=1){if(gait)t%=1;else{t=1;playing=false}}
 draw();if(playing)raf=requestAnimationFrame(tick)
}
function set(value,play=false){
 cancelAnimationFrame(raf);playing=play;t=value;last=performance.now()
 draw();if(playing)raf=requestAnimationFrame(tick)
}
function buttons(id,labels,fn){
 labels.forEach((label,i)=>{
  const b=document.createElement('button');b.textContent=label
  b.onclick=()=>fn(i);$(id).append(b)
 })
}
buttons('modes',gait?['收步','奔跑','冲刺']:['急刹','加速','右转'],i=>{mode=i;if(gait){$('blend').value=i*100;draw()}else set(0,true)})
$('blend').parentElement.hidden=!gait
 $('blend').oninput=e=>{mode=e.target.value/100;draw()}
if(gait)buttons('steps',names.map((s,i)=>s+' '+Math.round(lands[i]*100)+'%'),i=>set(lands[i]))
$('seek').oninput=e=>set(+e.target.value/1000)
$('pause').onclick=()=>set(t>=1?0:t,!playing)
$('reset').onclick=()=>set(0)
for(const [id,d] of [['back',-1],['next',1]])$(id).onclick=()=>{
 const x=t+d/(gait?24:75)
 set(gait?(x+1)%1:Math.min(1,Math.max(0,x)))
}
draw()

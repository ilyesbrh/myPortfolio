const guide=document.createElement('div')
guide.innerHTML='<svg width="35" height="43" viewBox="0 0 35 43" fill="none" aria-hidden="true"><path d="M17 1Q18 19 34 21Q19 22 17 42Q16 23 1 21Q16 20 17 1" fill="currentColor"/><path d="M17 7Q18 20 29 21Q18 22 17 35Q16 22 6 21Q16 20 17 7" fill="#ffffec"/></svg>'
guide.id='readingLight'

guide.setAttribute('aria-hidden','true')
document.body.append(guide)
let focusedText=null
function clearGuide(){
 focusedText?.classList.remove('reading')
 focusedText=null
 guide.hidden=true
}
clearGuide()
function linesOf(el){
 if(el.matches('.brands>div')){
  const mark=el.querySelector('svg').getBoundingClientRect()
  return [{el,left:mark.left,right:mark.right,y:mark.bottom+scrollY,height:mark.height}]
 }
 const lines=[],walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT)
 const range=document.createRange()
 let node
 while((node=walker.nextNode())){
  if(!node.textContent.trim())continue
  range.selectNodeContents(node)
  for(const r of range.getClientRects()){
   if(!r.width||!r.height)continue
   const prev=lines.at(-1),y=r.bottom+scrollY
   if(prev&&Math.abs(prev.y-y)<r.height*.4&&r.left-prev.right<40){
    prev.right=Math.max(prev.right,r.right);prev.y=Math.max(prev.y,y)
    prev.height=Math.max(prev.height,r.height)
   }else lines.push({el,left:r.left,right:r.right,y,height:r.height})
  }
 }
 return lines
}
function tourPlan(){
 const items=[],H=innerHeight,maxY=Math.max(0,document.documentElement.scrollHeight-H)
 const safeTop=$('header').offsetHeight+12
 function group(start,finish,elements,slide=-1){
  const lines=elements.flatMap(el=>{
   const rows=linesOf(el)
   if(!rows.length)return []
   const left=Math.min(...rows.map(r=>r.left)),right=Math.max(...rows.map(r=>r.right))
   const y=Math.max(...rows.map(r=>r.y)),height=y-Math.min(...rows.map(r=>r.y-r.height))
   const weight=Math.sqrt(rows.reduce((sum,r)=>sum+(r.right-r.left)/r.height,0))
   return [{el,left,right,y,height,weight}]
  })
  const weights=lines.map(l=>Math.max(2,l.weight))
  const total=weights.reduce((a,b)=>a+b,0)
  let t=start
  for(let i=0;i<lines.length;i++){
   const l=lines[i],duration=(finish-start)*weights[i]/total
   const bounds=l.el.getBoundingClientRect()
   const center=bounds.height<H-safeTop-115?bounds.top+scrollY+bounds.height/2:l.y
   const proposed=Math.min(maxY,Math.max(0,center-(safeTop+H-66)*.5))
   const last=items.at(-1)?.scroll||0
   const scroll=slide>=0?0:Math.max(last,proposed)
   items.push({...l,start:t,end:t+duration,scroll,slide});t+=duration
  }
 }
 pages.forEach((page,i)=>group(i*7,i*7+5.45,[...page.querySelectorAll('h1,h2,p')],i))
 group(28,30.5,all('#about .portrait-choices button:nth-child(2)'))
 group(30.5,42,all('#about h2,#about p'))
 group(42,49,all('#work h2,.project h3'))
 group(49,54,all('#experience h2,.brands>div'))
 group(54,68,all('#craft h2,.methods h3,.methods p'))
 group(68,71,all('.desk h3'))
 group(71,74,all('.stack h3'))
 group(74,79,all('#contact h2,#contact p,#contact a'))
 return items
}
// Merge wrapped text into one target per heading, paragraph or company mark.
// The camera and the light share the same blended focus in viewport space.
const wake=[]
function flightPath(items,t,unit){
 const beat=t/(unit*(unit<.2?4:2))
 const phase=beat*Math.PI/4
 const angle=phase+.24*Math.sin(phase*1.5)+.19*Math.sin(phase*.5)
 let x=0,y=0,rx=0,ry=0,top=0,weight=1,best=-1,line=items[0]
 for(let i=0;i<items.length;i++){
  const a=items[i],b=items[i+1]
  let next=0
  if(b){
   const mid=(a.end+b.start)/2
   // A quintic crossfade gives both ends zero velocity and acceleration.
   const half=.86+(b.start-a.end)/2
   const u=clamp(.5+(t-mid)/(2*half))
   next=u*u*u*(10+u*(6*u-15))
  }
  const w=weight-next
  weight=next
  if(w>best){line=a;best=w}
  if(w>0){

   const scroll=a.scroll||0
   x+=w*Math.max(21,a.left-28)
   y+=w*(a.y-scroll-a.height*.46)
   rx+=w*Math.min(15,Math.max(4,a.left*.28))
   ry+=w*Math.min(44,a.height*.34)
   top+=w*scroll
  }
  if(!weight)break
 }
 // Layer slow, uneven sways instead of closing a loop at each measure.
 const dx=rx*(.61*Math.sin(angle*.69)+.23*Math.sin(phase*1.17+.7)+.12*Math.cos(t*.89))
 const dy=ry*(.68*Math.cos(t*1.23)+.32*Math.sin(angle*.57))+5*Math.sin(t*2.08)
 return {x:x+dx,y:y+dy+top,top,line,strength:best,pulse:(.5+.5*Math.cos(2*Math.PI*beat))**2}
}
let mistColor,cloud,glint
function haze(color){
 const tile=document.createElement('canvas')
 tile.width=tile.height=96
 const paint=tile.getContext('2d')
 const wash=paint.createRadialGradient(48,48,0,48,48,48)
 wash.addColorStop(0,color);wash.addColorStop(.28,color+'9c')
 wash.addColorStop(.62,color+'32');wash.addColorStop(1,color+'00')
 paint.fillStyle=wash;paint.fillRect(0,0,96,96)
 return tile
}
function drawWake(x,y,t,color,pulse){
 const w=innerWidth,h=innerHeight
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;wake.length=0}
 if(color!==mistColor){
  cloud=haze(color);glint=haze('#fff9dc');mistColor=color;wake.length=0
 }
 const prev=wake.at(-1)
 if(prev&&(t<prev.time||t-prev.time>.22))wake.length=0
 // Emit at a fixed time interval so soft light doesn't build up on faster displays.
 const step=.032
 if(!wake.length)wake.push({x,y,time:t})
 else for(let s=prev.time+step;s<=t;s+=step){
  const u=(s-prev.time)/(t-prev.time)
  wake.push({x:prev.x+(x-prev.x)*u,y:prev.y+(y-prev.y)*u,time:s})
 }
 while(wake.length&&t-wake[0].time>1.18)wake.shift()
 ctx.clearRect(0,0,w,h)
 ctx.save()
 function mist(tile,a,b,r,opacity){
  ctx.globalAlpha=opacity;ctx.drawImage(tile,a-r,b-r,2*r,2*r)
 }
 ctx.lineCap='round'
 const shade=document.documentElement.classList.contains('dark')?color:({ '#ffb128':'#db7900','#ff7850':'#e34645','#65caff':'#3274d8' }[color]||color)
 function thread(n){
  let before=null
  for(let i=0;i<=wake.length;i++){
   const p=wake[i]||{x,y,time:t},age=t-p.time
   if(age>.72)continue
   const u=age/.72,v=1-u
   const a=p.x+u*(8*Math.sin(t*5+u*5)+n*10*Math.sin(t*3+u*4))
   const b=p.y+u*(-27+9*Math.cos(t*3+u*5+n))
   if(before){
    ctx.globalAlpha=(n?.55:.9)*v*v
    ctx.strokeStyle=n?color:shade;ctx.lineWidth=(n?1.35:4)*v
    ctx.beginPath();ctx.moveTo(before[0],before[1]);ctx.lineTo(a,b);ctx.stroke()
    if(!n){
     ctx.strokeStyle='#fffbea';ctx.lineWidth=1.5*v;ctx.globalAlpha=.92*v
     ctx.stroke()
    }
   }
   before=[a,b]
  }
 }
 thread(-1);thread(1);thread(0)
 for(const p of wake){
  const age=t-p.time,f=age/1.18
  const sparkle=Math.max(0,Math.sin(age*7+p.time*41))**3
  const a=p.x+Math.sin(p.time*77)*(7+17*f),b=p.y-36*f+Math.cos(p.time*39)*10
  const opacity=(1-f)**1.5
  mist(cloud,a,b,4+4*sparkle,.54*opacity)
  ctx.globalAlpha=opacity*(.55+.45*sparkle);ctx.fillStyle=shade
  ctx.beginPath();ctx.arc(a,b,.8+1.5*sparkle,0,Math.PI*2);ctx.fill()
  if(sparkle>.55)mist(glint,a,b,3,.94*opacity)
 }
 mist(cloud,x,y,27+6*pulse,.58)
 mist(glint,x,y,10+3*pulse,.85)
 ctx.restore()
}
function readAlong(items,t,unit,trailColor,accent){
 if(!items.length)return
 const point=flightPath(items,t,unit)
 const {line:l}=point,pulse=accent??point.pulse
 const top=reduce.matches?l.scroll:point.top
 if(Math.abs(scrollY-top)>.5)window.scrollTo({top,behavior:'instant'})
 if(focusedText!==l.el){
  focusedText?.classList.remove('reading')
  focusedText=l.el;l.el.classList.add('reading')
 }
 if(reduce.matches)return
 const x=Math.min(innerWidth-17,Math.max(17,point.x))
 const y=Math.min(innerHeight-24,Math.max(24,point.y-top))
 drawWake(x,y,t/tourSpeed,trailColor,pulse)
 l.el.style.setProperty('--reading-glow',(3+11*pulse)+'px')
 guide.hidden=false
 guide.style.transform='translate3d('+x+'px,'+y+'px,0)'
 guide.style.setProperty('--radius',(.88+.32*pulse))
 guide.style.setProperty('--light',trailColor)
}
function fireworks(t,color){
 if(reduce.matches)return
 const w=innerWidth,h=innerHeight
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 ctx.clearRect(0,0,w,h)
 const colors=[color,'#ffb72b','#fca0de','#53e9dd','#fff1ad']
 const bursts=[[0,.18,.34],[.32,.82,.39],[.84,.5,.21],[1.38,.29,.45],[1.67,.73,.32],[2.25,.1,.24],[2.36,.88,.25],[2.75,.48,.29]]
 ctx.save();ctx.lineCap='round'
 bursts.forEach(([delay,x,y],b)=>{
  const a=t-delay,r=Math.min(w,h)*.225
  if(a<0||a>2.15)return
  if(a<.46){
   const f=1-(1-a/.46)**2
   ctx.strokeStyle=colors[b%5];ctx.lineWidth=2
   ctx.beginPath();ctx.moveTo(w*x,h*(1-f+f*y));ctx.lineTo(w*x,h*(1-f+f*y)+26);ctx.stroke();return
  }
  const life=(a-.46)/1.69
  for(let j=0;j<68;j++){
   const angle=j*2.39996+b,speed=r*(.48+.65*((j*37)%67)/67)
   const point=q=>[w*x+Math.cos(angle)*speed*(1-Math.exp(-4*q)),h*y+Math.sin(angle)*speed*(1-Math.exp(-4*q))+r*q*q*.8]
   ctx.globalAlpha=(1-life)*(.8+.2*Math.cos(j+life*31));ctx.strokeStyle=colors[(b+(j%4===0?2:0))%5]
   ctx.lineWidth=1.5+(j%3)*.65;ctx.beginPath()
   ctx.moveTo(...point(Math.max(0,life-.044)));ctx.lineTo(...point(life));ctx.stroke()
  }
  ctx.globalAlpha=1
 })
 ctx.restore()
}

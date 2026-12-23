const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const reduce=matchMedia('(prefers-reduced-motion: reduce)'), film=$('#film'), frame=$('#computer'), pages=all('.copy article')
const clamp=v=>Math.min(1,Math.max(0,v))
function theme(dark){document.documentElement.classList.toggle('dark',dark);$('#theme').textContent=dark?'☀':'☾';$('#theme').setAttribute('aria-label',dark?'Switch to light mode':'Switch to dark mode')}
try{theme(localStorage.theme==='dark')}catch{}
$('#theme').onclick=()=>{theme(!document.documentElement.classList.contains('dark'));try{localStorage.theme=document.documentElement.classList.contains('dark')?'dark':'light'}catch{}}
const stops=[0,58,108,180]
const ease=x=>x*x*(3-2*x)
$('#steps').innerHTML=['Introduction','User discovery','Product ownership','Full-stack and AI'].map(name=>'<button aria-label="'+name+'" title="'+name+'"></button>').join('')
const steps=all('#steps button')
const surface=document.createElement('canvas')
surface.width=surface.height=900
const brush=surface.getContext('2d',{alpha:true})
const groups=new Map(),frames=new Map()
let alignDisplay=()=>{}
let position=0,current=0,displayed=0,dir=1,flight=null,raf=0,painting=false
// Keep compressed frames in memory. Decode only a short window in the travel direction.
function pack(id){
 if(!groups.has(id)){
  const request=fetch('film/group'+id+'.bin',{signal:AbortSignal.timeout?.(8000)}).then(async res=>{
   if(!res.ok)throw Error('Missing frame pack')
   const data=await res.arrayBuffer(),view=new DataView(data),list=[]
   for(let p=0;p<data.byteLength;){
    const len=view.getUint32(p,true);p+=4
    if(p+len>data.byteLength||len<16)throw Error('Invalid pack')
    list.push(new Blob([new Uint8Array(data,p,len)],{type:'image/webp'}));p+=len
   }
   return list
  }).catch(()=>{groups.delete(id);return null})
  groups.set(id,request)
 }
 return groups.get(id)
}
async function decode(blob){
 if(window.createImageBitmap){
  try{return await createImageBitmap(blob)}catch{}
 }
 const img=new Image(),url=URL.createObjectURL(blob)
 try{img.src=url;await img.decode();return img}finally{URL.revokeObjectURL(url)}
}
function draw(i){
 const image=frames.get(i)?.image
 if(!image||displayed===i)return
 brush.clearRect(0,0,900,900);brush.drawImage(image,0,0,900,900)
 if(!painting){surface.id='computer';surface.setAttribute('role','img');surface.setAttribute('aria-label',frame.alt);frame.replaceWith(surface);painting=true}
 displayed=i
 alignDisplay(i)
}
function prepare(i){
 if(frames.has(i)||i<0||i>180)return
 const slot={}
 frames.set(i,slot)
 slot.ready=pack(Math.floor(i/12)).then(async list=>{
  const blob=list?.[i%12]||await fetch('film/'+i+'.webp').then(r=>r.blob())
  const image=await decode(blob)
  if(frames.get(i)!==slot){image.close?.();return}
  slot.image=image
  if(i===Math.round(position))draw(i)
 }).catch(()=>{slot.failed=true})
}
function buffer(i){
 for(let [key,slot] of frames)if(Math.abs(key-i)>19){slot.image?.close?.();frames.delete(key)}
 for(let j=0;j<=15;j++)prepare(i+j*dir)
 for(let j=1;j<=3;j++)prepare(i-j*dir)
}
function scene(value){
 value=Math.max(0,Math.min(180,value))
 if(value!==position)dir=Math.sign(value-position)
 position=value
 const n=Math.round(value)
 if(!reduce.matches){buffer(n);draw(n)}
 const band=value<=58?0:value<=108?1:2
 const f=(value-stops[band])/(stops[band+1]-stops[band])
 const mix=ease(clamp((f-.28)/.44))
 current=band+Number(f>=.5)
 pages.forEach((page,i)=>{
  const progress=i===band?-mix:i===band+1?1-mix:1
  const hidden=i!==current
  if(page.inert!==hidden)page.inert=hidden
  page.style.opacity=(1-Math.abs(progress))**2
  page.style.transform='translate3d(0,'+progress*48+'px,0)'
  steps[i].style.setProperty('--pct',(i<=band?100:i===band+1?100*f:0)+'%')
  steps[i].setAttribute('aria-current',String(!hidden))
 })
}
function cancelFlight(){
 cancelAnimationFrame(raf);flight=null;film.removeAttribute('aria-busy')
}
function jump(i){
 if(i<0||i>4)return
 cancelFlight()
 if(i===4){$('#about').scrollIntoView({behavior:reduce.matches?'instant':'smooth'});return}
 const from=position,to=stops[i],distance=Math.abs(to-from)
 if(!distance||reduce.matches){scene(to);return}
 dir=Math.sign(to-from);buffer(Math.round(from))
 flight={to};film.setAttribute('aria-busy','true')
 const duration=450+distance*14
 let elapsed=0,prev=0
 function tick(now){
  const next=Math.min(duration,elapsed+(prev?Math.min(34,now-prev):0))
  prev=now
  const value=from+(to-from)*ease(next/duration)
  const n=Math.round(value)
  const item=frames.get(n)
  // Never run the timeline ahead of an undecoded image.
  if(n===displayed||item?.image||item?.failed){
   elapsed=next;scene(value)
  }else prepare(n)
  if(elapsed<duration)raf=requestAnimationFrame(tick)
  else{scene(to);cancelFlight()}
 }
 raf=requestAnimationFrame(tick)
}
steps.forEach((b,i)=>b.onclick=()=>jump(i))
$('#step').onclick=()=>{if(!flight)jump(current+1)}
function heroActive(){
 return !reduce.matches&&scrollY<=1&&!document.querySelector('dialog[open]')&&!document.documentElement.classList.contains('touring')
}
const QUIET=210
let lastWheel=-Infinity,consumed=false,amount=0
function onWheel(e){
 if(e.ctrlKey||Math.abs(e.deltaY)<=Math.abs(e.deltaX)||document.querySelector('dialog[open]'))return
 const now=performance.now(),fresh=now-lastWheel>QUIET
 lastWheel=now
 if(fresh){consumed=false;amount=0}
 if(consumed){e.preventDefault();return}
 if(!heroActive())return
 if(e.deltaY<0&&position===0&&!flight)return
 e.preventDefault()
 if(flight){consumed=true;return}
 amount+=e.deltaY*(e.deltaMode===0?1:32)
 if(Math.abs(amount)<5)return
 consumed=true;jump(current+Math.sign(amount))
}
addEventListener('wheel',onWheel,{passive:false})
let swipe
addEventListener('touchstart',e=>{
 swipe=e.touches.length===1&&heroActive()?{x:e.touches[0].clientX,y:e.touches[0].clientY,used:!!flight}:null
},{passive:true})
addEventListener('touchmove',e=>{
 if(!swipe||e.touches.length!==1)return
 const dy=swipe.y-e.touches[0].clientY,dx=swipe.x-e.touches[0].clientX
 if(Math.abs(dy)<Math.abs(dx)&&!swipe.used)return
 if(e.cancelable)e.preventDefault()
 if(swipe.used||flight||Math.abs(dy)<30)return
 swipe.used=true;jump(current+Math.sign(dy))
},{passive:false})
for(const type of ['touchend','touchcancel'])addEventListener(type,()=>{swipe=null},{passive:true})
addEventListener('keydown',e=>{
 if(!heroActive()||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,textarea,select,[contenteditable]'))return
 if(e.key===' '&&e.target.closest('button,a'))return
 const delta=['ArrowDown','PageDown',' '].includes(e.key)?1:['ArrowUp','PageUp'].includes(e.key)?-1:0
 if(!delta)return
 e.preventDefault();if(!flight&&!e.repeat)jump(current+delta)
})
for(const link of all('a[href="#top"]'))link.addEventListener('click',()=>{cancelFlight();scene(0)})
reduce.addEventListener('change',()=>{cancelFlight();scene(0)})
scene(0)
if(!reduce.matches)pack(0).then(async()=>{
 for(let i=1;i<16&&!reduce.matches;i+=2)await Promise.all([pack(i),i<15?pack(i+1):null])
})
initProjects()
const obs=new IntersectionObserver(entries=>entries.forEach(({target:el,isIntersecting})=>{
 if(!isIntersecting)return
 obs.unobserve(el);el.classList.remove('waiting')
 if(el.dataset.count){let start=performance.now(),n=+el.dataset.count;function tick(now){let p=clamp((now-start)/1100);el.textContent=Math.round(n*(1-(1-p)**3))+(n===7?'+':'');if(p<1)requestAnimationFrame(tick)}requestAnimationFrame(tick)}
}),{rootMargin:'0px 0px -3%'})
if(!reduce.matches)all('section h2,.project,.job,.stack>div,.methods article,.brands>div,[data-count],pre').forEach(el=>{el.classList.add('reveal','waiting');obs.observe(el)})

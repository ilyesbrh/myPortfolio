const fs=require('fs'),vm=require('vm'),assert=require('assert')
let strokes=0,draws=0,now=100,listeners={},calls=new Map(),num=0
const gradient={addColorStop(){}};global.ResizeObserver=class{observe(){}};const brushMock=new Proxy({createLinearGradient(){return gradient},createRadialGradient(){return gradient},stroke(){strokes++},drawImage(){draws++}},{get:(o,k)=>o[k]||(()=>{})})
function mock(){return {clientWidth:660,querySelector(){return mock()},getContext(){return brushMock},append(){},classList:{add(){},toggle(){},remove(){},contains(){return false}},addEventListener(){},setAttribute(k,v){this[k]=v},removeAttribute(){},replaceWith(){},offsetHeight:600,style:{setProperty(k,v){this[k]=v}},focus(){},showModal(){this.open=true},close(){this.open=false},closest(){},scrollIntoView(){this.visited=true}}}
let nodes={},qs=k=>k==='dialog[open]'?null:(nodes[k]??=mock()),list=k=>nodes[k]??=Array.from({length:4},mock)
global.document={createElement:mock,body:mock(),querySelector:qs,querySelectorAll:list,activeElement:mock(),documentElement:mock(),addEventListener(){}}
global.window=global;global.addEventListener=(type,fn)=>(listeners[type]??=[]).push(fn);global.location={hash:''}
global.matchMedia=mock;global.Image=class{complete=true;naturalWidth=900}
global.IntersectionObserver=class{observe(){}}
global.fetch=async url=>({ok:true,arrayBuffer:async()=>new Uint8Array(fs.readFileSync(url)).buffer})
global.createImageBitmap=async blob=>{assert(blob.size>5000);return {close(){}}}
global.performance={now:()=>now}
global.requestAnimationFrame=f=>{calls.set(++num,f);return num}
global.cancelAnimationFrame=i=>calls.delete(i)
global.scrollTo=({top})=>scrollY=top
Object.assign(global,{qs,list,assert,scrollY:0,innerHeight:900,innerWidth:1280,listeners,report:()=>({strokes,draws}),pass:async ms=>{now+=ms;await new Promise(r=>setImmediate(r));const queue=[...calls.values()];calls.clear();queue.forEach(f=>f(now))}})
qs('#portraits').dataset={};qs('#portraits').children=[mock(),mock(),mock()]
nodes['.portrait-choices button']=['avatar','studio','code'].map(view=>({...mock(),dataset:{view}}))
const code=['app.js','cases.js','motion-chase.js','swarm.js','orbit.js','tour-score.js'].map(x=>fs.readFileSync(x,'utf8')).join('\n')
vm.runInThisContext(code+`
;(async()=>{
for(let b of choices){b.onclick();assert.equal(portraitBox.dataset.view,b.dataset.view)}
let points=[{start:0,end:1,left:30,right:550,y:300,height:24},{start:1,end:2,left:30,right:500,y:330,height:24},{start:3.5,end:5,left:150,right:520,y:610,height:32}]
for(let unit of [.3,.16,.13,30/86,30/112,.115]){
 let peak=0,last
 for(let t=0;t<5;t+=1/120){
  let p=flightPath(points,t,unit)
  assert(Number.isFinite(p.x+p.y))
  if(last)peak=Math.max(peak,Math.hypot(last.x-p.x,last.y-p.y))
  if(t>.4&&t<.55)assert(Math.abs(p.y-300)<25)
  last=p
 }
 assert(peak<23)
 console.log('Cursor continuity at 120 Hz, largest step in pixels',peak)
}
assert.equal(portraitBox.children[0]['aria-hidden'],'true')
selectPortrait('avatar')
assert.equal(portraitBox.children[0]['aria-hidden'],'false')
assert.equal(portraitBox.children[2]['aria-hidden'],'true')
for(const [i,p] of projects.entries()){
 location.hash='#/project/'+p[5]
 listeners.hashchange[0]()
 assert(qs('#case').open)
 assert(qs('#case').innerHTML.includes(p[0]))
 assert(qs('#case').innerHTML.includes('Next project'))
 if(i<4)assert(qs('#case').innerHTML.includes('case-ai'))
 if(i===2){
  list('.screen')[0].onclick()
  assert(qs('#viewer').open)
  assert(qs('#viewer').innerHTML.includes(storeImages[0]))
  qs('#viewer').onkeydown({key:'ArrowRight'})
  assert(qs('#viewer').innerHTML.includes(storeImages[1]))
 }
}
location.hash='#work';listeners.hashchange[0]();assert(!qs('#case').open)
console.log("All 8 routes, lightbox, case links and avatar visibility passed")
let wheel=d=>onWheel({deltaX:0,deltaMode:0,deltaY:d,preventDefault(){}})
for(let i=0;i<150;i++){wheel(125);await pass(16)}
assert.equal(position,58)
await pass(240);wheel(10);for(let i=0;i<120;i++)await pass(16)
assert.equal(position,108)
await pass(240);wheel(-10);for(let i=0;i<120;i++)await pass(16)
assert.equal(position,58)
steps[3].onclick();assert.equal(position,58)
let path=[];for(let i=0;i<180;i++){await pass(16);path.push(position)}
assert.equal(position,180);assert(path.some(v=>v>100&&v<110));assert(path.every((v,i)=>!i||v>=path[i-1]))
steps[0].onclick();for(let i=0;i<210;i++)await pass(16)
assert.equal(position,0)
listeners.touchstart[0]({touches:[{clientX:0,clientY:500}]})
for(let i=0;i<130;i++){listeners.touchmove[0]({touches:[{clientX:0,clientY:500-i*2}]});await pass(16)}
assert.equal(position,58)
const line={el:pages[0],start:0,end:2,slide:0,left:50,right:150,height:18,scroll:0,y:500}
readAlong([line],1,.5,'red')
assert.equal(guide.hidden,false);assert(guide.style.transform.startsWith('translate3d('));assert(!guide.style['--advance'])
fireworks(1.7,'orange');assert(report().strokes>100)
assert(report().draws>300);console.log('PASS wheel burst, quiet gap, reverse, long jumps, swipe, line tracking, finale',report())
})()
`)

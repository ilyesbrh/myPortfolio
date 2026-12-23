const assert=require('assert'),fs=require('fs')
let file=fs.readFileSync('tour-score.js','utf8')
eval(file.slice(file.indexOf('function pianoScore'),file.indexOf('function end()'))+`
async function test(i,s,online){
 let starts=[]
 function node(){
  const p={setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}}
  return {gain:p,frequency:p,detune:p,Q:p,delayTime:p,playbackRate:p,connect(x){return x},start(t){assert(Number.isFinite(t));starts.push(t)},stop(){}}
 }
 context={createGain:node,createOscillator:node,createBufferSource:node,createDelay:node,createBiquadFilter:node,createBuffer:()=>({getChannelData:()=>[]}),decodeAudioData:async()=>({}),currentTime:0}
 master=node()
 pianoFiles.clear()
 if(online)for(let k=42;k<=96;k+=3)pianoFiles.set(k,Promise.resolve(new ArrayBuffer(1)))
 s.unit/=1.3;const schedule=scorePlayer(i,s,.06)
 await new Promise(resolve=>setImmediate(resolve))
 for(let t=0;t<85;t+=.075){context.currentTime=t;schedule()}
 assert(starts.at(-1)>63 && starts.at(-1)<playSeconds+.06)
 let count=0
 for(let b=0;b*s.unit<playSeconds;b+=s.length)for(const [tick,,,part] of s.events)if((b+tick)*s.unit<playSeconds)count+=i===3?(part==='lead'?2:1):online?1:4
 assert.equal(starts.length,count)
 console.log(i,online,count,starts.at(-1))
}
const playSeconds=84/1.3;let context,master
;(async()=>{for(const online of [true,false]){await test(1,pianoScore(false),online)}await test(3,neonScore(),false)})()
`)

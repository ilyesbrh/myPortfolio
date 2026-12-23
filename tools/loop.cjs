const fs=require('fs'),vm=require('vm'),assert=require('assert')
const script=fs.readFileSync('swarm.js','utf8')
for(let i=0;i<4;i++){
 let calls=0,next
 const clock=[],gradient={addColorStop(){}}
 const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient},{get:(o,k)=>o[k]||(()=>calls++)})
 const panel={getContext:()=>g,style:{},clientWidth:680}
 const env={frame:{},$:()=>panel,displayed:0,reduce:{matches:false,addEventListener(){}},Image:class{naturalWidth=1448;complete=true},document:{addEventListener(){}},ResizeObserver:class{observe(){}},IntersectionObserver:class{observe(){}},requestAnimationFrame:f=>{next=f;return 1},clamp:x=>Math.max(0,Math.min(x,1)),ease:x=>x*x*(3-2*x),Math:Object.assign(Object.create(Math),{random:()=>i/4+.01})}
 vm.runInNewContext(script,env)
 for(let j=0;j<320;j++)next(j*34)
 assert(calls>10000);assert(!panel.style.transform.includes('NaN'));env.alignDisplay(60);assert(panel.hidden);env.alignDisplay(0);assert(!panel.hidden);console.log(env.frame.alt,calls)
}
const music=fs.readFileSync('tour-score.js','utf8')
const pick=vm.runInNewContext(music.slice(music.indexOf('function pickSong'),music.indexOf("all('#tracks .family"))+';pickSong')
for(const bank of [0,1])assert.deepStrictEqual([...new Set(Array.from({length:500},()=>pick(bank)))].sort(),[bank*2,bank*2+1])

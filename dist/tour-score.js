const moods=$('#moods'),player=$('#player'),canvas=$('#spark'),ctx=canvas.getContext('2d')
const songs=[
 {name:'First Light',color:'#ffb128',file:'piano.mp3',bpm:80},
 {name:'Rondo alla Turca',color:'#65caff'},
 {name:'After Hours',color:'#fb71ff',file:'electro.mp3',bpm:112},
 {name:'Neon Rush',color:'#51f5eb'}
]
let running=false,paused=false,muted=false,context,master,clock,full=false,priorDark,priorView
const tourSpeed=1.3, tourLength=84, playSeconds=tourLength/tourSpeed
const recordings=new Map()
function loadRecording(file){
 if(!recordings.has(file)){
  const request=fetch(file,{signal:AbortSignal.timeout?.(8000)}).then(r=>{
   if(!r.ok)throw Error('Missing recording')
   return r.arrayBuffer()
  }).catch(()=>{recordings.delete(file);return null})
  recordings.set(file,request)
 }
 return recordings.get(file)
}
function pickSong(side){return side*2+Math.floor(Math.random()*2)}
all('#tracks .family').forEach((button,side)=>button.onclick=()=>begin(pickSong(side)))
$('#magic').onclick=()=>{
 moods.showModal()
 for(const song of songs)if(song.file)loadRecording(song.file)
 loadPiano()
}
$('#later').onclick=()=>moods.close()
// Original myPortfolio arrangements. Each phrase starts on an absolute tick.
// Entries are MIDI pitches or [pitch, duration, optional spacing].
function pianoScore(playful){
 const events=[]
 function phrase(start,step,keys,bass=false){
  for(const entry of keys){
   const [key,duration=1,gap=step]=Array.isArray(entry)?entry:[entry]
   events.push([start,duration,key,bass?'bass':'lead'])
   start+=gap
  }
 }
 if(playful){
  const theme=[66,66,69,66,71,69,66,64]
  phrase(0,2,[61,61,61,61,...theme,66,66,69,66,[73,2,3],[71,2]])
  phrase(40,2,[...theme,66,64,63,64,[61,3]])
  phrase(70,2,[73,73,76,73,78,76,73,71,73,73,76,73,[80,2,3],[78,2]])
  phrase(102,2,[73,76,73,71,69,68,66,64,[66,3]])
  phrase(124,1,[61,64,66,69,71,73,76,78,[80,2,3],78,76,73,[71,2]])
  phrase(142,2,[...theme,[66,4]])
  phrase(164,1,[61,66,69,73,78,76,73,69,[73,6]])
  phrase(8,4,[42,49,42,49,42,49,[42,2]],true)
  phrase(40,4,[42,49,42,49,42,49,[42,3]],true)
  phrase(70,4,[45,52,45,52,45,52,[45,2]],true)
  phrase(102,4,[42,49,42,49,[42,3]],true)
  phrase(124,4,[[42,2],[45,2],[49,2,6],[42,2]],true)
  phrase(142,4,[42,49,42,49,[42,4]],true)
  phrase(164,4,[[42,2],[45,2],[42,6]],true)
  const base=events.slice()
  for(const [a,b,offset] of [[70,121,110],[164,178,70],[40,67,212],[124,140,158],[8,38,292]]){
   for(const [tick,...rest] of base)if(tick>=a&&tick<=b)events.push([tick+offset,...rest])
  }
 }else{
  const opening=[71,69,68,69,[72,2,3],74,72,71,72]
  phrase(0,1,[...opening,[76,2,3],77,76,75,76,83,81,80,81,83,81,80,81,[84,3]])
  phrase(30,1,[81,84,[81,2,2],79,[77,2,2],79,[76,2,2],74,[72,2,2],74,[76,3]])
  phrase(48,1,[...opening,[76,3]])
  phrase(63,1,[74,72,71,72,74,72,71,72,[69,3]])
  phrase(75,1,[[81,2,2],[81,2,2],81,83,81,79,[78,3]])
  phrase(87,1,[[78,2,2],[78,2,2],78,79,78,76,[74,3]])
  phrase(99,1,[69,71,72,74,76,77,79,81,83,84,86,88,[93,5]])
  for(const [tick,d,key] of [[4,2,57],[11,2,52],[18,2,57],[26,3,57],[30,2,53],[38,2,52],[44,3,45],[52,2,57],[59,3,45],[71,3,57],[75,2,45],[83,3,50],[87,2,45],[95,3,50],[99,2,45],[107,2,52],[111,5,45]])events.push([tick,d,key,'bass'])
 }
 return {events,length:playful?332:118,unit:playful?.16:.13}
}
function neonScore(){
 const events=[],riffs=[[48,51,55,58,60,58,55,51],[51,55,58,60,63,60,58,55],[46,50,53,56,58,56,53,50]]
 let length=0
 ;[30,36,60,58,56,40,38,44].forEach((span,i)=>{
  for(let u=0;u<span;u++){
   const tick=length+u
   if(u<span-6)events.push([tick,1,riffs[i%3][u%8],'lead'])
   if(u===span-6)events.push([tick,5,[60,63,65,67,63,67,70,72][i],'lead'])
   if(u%2===0)events.push([tick,2,[36,39,41,34][i%4],'bass'])
   else events.push([tick,1,0,'hat'])
   if(u%4===0)events.push([tick,1,0,'kick'])
   if(u%8===4)events.push([tick,1,0,'snare'])
  }
  length+=span
 })
 return {events,length,unit:.115}
}
// Salamander Grand Piano by Alexander Holm (CC BY 3.0), original portfolio samples.
const pianoFiles=new Map()
function loadPiano(){
 for(let m=42;m<=96;m+=3){
  if(pianoFiles.has(m))continue
  const name=['C','Ds','Fs','A'][m%12/3]+(Math.floor(m/12)-1)
  pianoFiles.set(m,fetch('tour/piano/'+name+'.mp3')
   .then(r=>r.ok?r.arrayBuffer():null).catch(()=>null))
 }
}
function scorePlayer(index,score,start){
 const ac=context, out=ac.createGain(),delay=ac.createDelay(),feedback=ac.createGain(),wet=ac.createGain()
 delay.delayTime.value=.27;feedback.gain.value=.22;wet.gain.value=.07
 out.gain.value=1.2;out.connect(master);out.connect(delay);delay.connect(feedback).connect(delay);delay.connect(wet).connect(master)
 const samples=new Map()
 if(index!==3)for(const [key,file] of pianoFiles)file.then(async bytes=>{
  if(bytes&&ac.state!=='closed')samples.set(key,await ac.decodeAudioData(bytes.slice(0)))
 }).catch(()=>{})
 let noise
 function play(time,d,key,part){
  const bass=part==='bass',dur=d*score.unit
  const gain=ac.createGain(),g=gain.gain
  gain.connect(out)
  function trigger(source,stop,target=gain){
   source.connect(target);source.start(time);source.stop(time+stop)
  }
  if(index!==3){
   const ring=Math.min(4,dur+(.34)*(bass?2.2:1)*2.4)
   const nearest=Math.round(key/3)*3
   if(samples.has(nearest)){
    const src=ac.createBufferSource()
    src.buffer=samples.get(nearest);src.playbackRate.value=2**((key-nearest)/12)
    g.setValueAtTime(bass?.24:.75,time);g.setValueAtTime(bass?.24:.75,time+ring*.55)
    g.linearRampToValueAtTime(.0001,time+ring);trigger(src,ring+.05)
   }else{
    for(const [offset,weight] of [[0,1],[12,.28],[19,.11],[24,.045]])
     note(key+offset,time,ring*(offset?.44:1),(bass?.15:.21)*weight)
   }
   return
  }
  if(part==='kick'){
   const osc=ac.createOscillator()
   osc.frequency.setValueAtTime(130,time);osc.frequency.exponentialRampToValueAtTime(42,time+.11)
   g.setValueAtTime(.5,time);g.exponentialRampToValueAtTime(.001,time+.22);trigger(osc,.26);return
  }
  const filter=ac.createBiquadFilter();filter.connect(gain)
  if(part==='hat'||part==='snare'){
   if(!noise){
    noise=ac.createBuffer(1,ac.sampleRate*.25,ac.sampleRate)
    const data=noise.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
   }
   const src=ac.createBufferSource(),hat=part==='hat'
   src.buffer=noise;filter.type=hat?'highpass':'bandpass';filter.frequency.value=hat?7400:1900
   g.setValueAtTime(hat?.11:.3,time);g.exponentialRampToValueAtTime(.001,time+(hat?.05:.16))
   trigger(src,hat?.08:.2,filter);return
  }
  const stop=Math.max(.12,dur)+.12
  filter.type='lowpass'
  g.setValueAtTime(.0001,time)
  if(bass){
   filter.frequency.value=340;g.linearRampToValueAtTime(.256,time+.01)
  }else{
   filter.frequency.setValueAtTime(4620,time);filter.frequency.exponentialRampToValueAtTime(2100,time+Math.min(dur,.3))
   filter.Q.value=5;g.linearRampToValueAtTime(.22,time+.006);g.setValueAtTime(.22,time+dur*.7)
  }
  g.linearRampToValueAtTime(.0001,time+stop)
  for(const cents of bass?[0]:[-5,5]){
   const osc=ac.createOscillator()
   osc.type='square';osc.detune.value=cents;osc.frequency.value=440*2**((key-69)/12)
   trigger(osc,stop+.05,filter)
  }
 }
 const {events,length,unit}=score
 events.sort((a,b)=>a[0]-b[0])
 let cursor=0,base=0
 return function schedule(){
  while(ac.state!=='closed'){
   const [tick,d,key,part]=events[cursor],time=start+(base+tick)*unit
   if(time>=start+playSeconds||time>ac.currentTime+.32)return
   if(time>=ac.currentTime-.03)play(time,d,key,part)
   if(++cursor===events.length){cursor=0;base+=length}
  }
 }
}

function note(key,time,length,volume,type='sine',kick=false){
 if(!key)return
 let o=context.createOscillator(),gain=context.createGain()
 o.type=type;o.frequency.setValueAtTime(440*2**((key-69)/12),time)
 if(kick)o.frequency.exponentialRampToValueAtTime(39,time+.085)
 gain.gain.setValueAtTime(0,time);gain.gain.linearRampToValueAtTime(volume,time+.009)
 gain.gain.exponentialRampToValueAtTime(.0001,time+length)
 o.connect(gain);gain.connect(master);o.start(time);o.stop(time+length+.02)
}
function end(){
 if(!running)return
 running=false;selectPortrait(priorView);clearGuide();clearInterval(clock);context.close();player.hidden=true
 ctx.clearRect(0,0,canvas.width,canvas.height);theme(priorDark)
 if(full&&document.fullscreenElement)document.exitFullscreen().catch(()=>{})
 full=false;document.documentElement.classList.remove('touring')
}
// Keep the accents tied to the actual score, including rests and pickup notes.
function accentClock(score,unit,melody){
 const times=[]
 if(score){
  const part=score.events.some(e=>e[3]==='kick')?'kick':'lead'
  for(let base=0;base*unit<tourLength;base+=score.length){
   for(const [tick,,,voice] of score.events)if(voice===part)times.push((base+tick)*unit)
  }
  times.sort((a,b)=>a-b)
 }else{
  for(let i=0;i*unit<tourLength;i++)if(i%2===0||melody[i%melody.length])times.push(i*unit)
 }
 let index=0,previous=-1
 const accents=times.filter(t=>{
  if(t-previous<.27)return false
  previous=t;return true
 })
 return t=>{
  while(index+1<accents.length&&accents[index+1]<=t)index++
  const decay=(t-accents[index])/.19
  const attack=(accents[index+1]-t)/.072
  return Math.max(Math.exp(-decay*decay),Number.isFinite(attack)?Math.exp(-attack*attack):0)
 }
}
// Measure transients in the actual recording for the guide's breathing light.
function playRecording(ac,buffer,start){
 const source=ac.createBufferSource(),meter=ac.createAnalyser()
 meter.fftSize=512;meter.smoothingTimeConstant=.24
 source.buffer=buffer;source.connect(meter).connect(master);source.start(start)
 const bins=new Uint8Array(meter.frequencyBinCount)
 let base=0,peak=0,last=start
 return ()=>{
  meter.getByteFrequencyData(bins)
  let value=0
  for(let i=0;i<24;i++)value+=bins[i]
  value/=24*255
  const dt=Math.max(0,ac.currentTime-last)
  last=ac.currentTime
  base+=(value-base)*(1-Math.exp(-dt*3))
  peak=Math.max(peak*Math.exp(-dt*6),clamp((value-base)*6+.28*value))
  return peak
 }
}
async function begin(index){
 if(running)return
 moods.close()
 priorView=portraitBox.dataset.view;selectPortrait('avatar')
 cancelFlight();scene(0);window.scrollTo({top:0,behavior:"instant"})
 let song=songs[index]
 context=new AudioContext();context.resume()
 master=context.createGain();master.gain.value=.5;master.connect(context.destination)
 priorDark=document.documentElement.classList.contains('dark')
 theme(index>=2);running=true;muted=paused=false
 document.documentElement.classList.add('touring')
 if(document.documentElement.requestFullscreen&&!document.fullscreenElement)document.documentElement.requestFullscreen().then(()=>{full=true}).catch(()=>{})
 $('#elapsed').style.transform='scaleX(0)';player.hidden=false;$('#song').textContent=song.name;$('#mute').textContent='Mute';$('#pause').textContent='Pause'
 const audio=context
 let buffer
 if(song.file){
  try{
   const bytes=await loadRecording(song.file)
   if(bytes&&audio.state!=='closed')buffer=await audio.decodeAudioData(bytes.slice(0))
  }catch{}
  if(audio!==context||!running)return
  if(!buffer){song=songs[++index];$('#song').textContent=song.name}
 }
 const color=song.color,start=audio.currentTime+.06
 let accent,grid,plan=null,W=0,H=0
 if(buffer){
  grid=30*tourSpeed/song.bpm
  accent=playRecording(audio,buffer,start)
 }else{
  const score=index===3?neonScore():pianoScore(false)
  grid=score.unit
  score.unit=grid/tourSpeed
  accent=accentClock(score,grid)
  const schedule=scorePlayer(index,score,start)
  schedule();clock=setInterval(schedule,75)
 }
 function run(){
 if(!running||audio!==context)return
 requestAnimationFrame(run)
 if(paused)return
 const t=Math.max(0,context.currentTime-start)*tourSpeed
 if(t>=tourLength){end();return}
 if(t>=29.2&&portraitBox.dataset.view==='avatar')selectPortrait('studio')
 if(!plan||W!==innerWidth||H!==innerHeight){
  W=innerWidth;H=innerHeight
  plan=tourPlan()
 }
 if(t<28){
  const i=Math.min(3,Math.floor(t/7))
  const p=reduce.matches?0:ease(clamp((t-i*7-5.45)/1.55))
  const value=stops[i]+((stops[i+1]??180)-stops[i])*p
  if(position!==value)scene(value)
 }
 $('#elapsed').style.transform='scaleX('+t/tourLength+')'
 if(t<79)readAlong(plan,t,grid,color,accent(t))
 else{clearGuide();fireworks(t-79,color)}
 }
 run()
}
$('#pause').onclick=()=>{paused=!paused;paused?context.suspend():context.resume();$('#pause').textContent=paused?'Resume':'Pause'}
$('#mute').onclick=()=>{muted=!muted;master.gain.value=muted?0:.5;$('#mute').textContent=muted?'Unmute':'Mute'}
$('#stop').onclick=end
document.addEventListener('keydown',e=>{if(running&&e.key==='Escape')end()})
document.addEventListener('fullscreenchange',()=>{if(full&&!document.fullscreenElement)end()})
document.addEventListener('click',e=>{if(running&&!player.contains(e.target)&&!moods.contains(e.target))end()},true)
addEventListener('wheel',()=>{if(running)end()},{passive:true})

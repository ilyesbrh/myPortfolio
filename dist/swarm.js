;(()=>{
 const panel=$('#arcade'),host=$('#frame'),g=panel.getContext('2d')
 let width=host.clientWidth,visible=true,active=false,loop=0,last=-100,elapsed=3.1
 const {sin,cos,round,PI}=Math
 // Project the front glass with the same lens and rotations as the 900px film.
 // Homogeneous coordinates preserve the perspective divide across the panel.
 alignDisplay=i=>{
  const fade=ease(clamp((31-i)/15))
  active=fade>0
  panel.hidden=!active
  if(!active)return
  const t=i/180,s=(a,b)=>ease(clamp((t-a)/(b-a)))
  const z=1.695+.72*(s(.02,.34)-s(.38,.57))
  const yaw=.51-1.11*s(0,.27)+6.32*s(.28,.79)+.45*s(.78,1)
  const pitch=-.03+.16*sin(6.28*t),roll=-.086+.16*sin(7*t)
  const scale=width/(7.28+2.1*(s(.14,.46)-s(.59,.82))+.58*sin(t*3.14))
  function project(x,y){
   const X=(x-72)*.0196,Y=.77+(54-y)*.0196
   const a=Y*cos(pitch)-z*sin(pitch),b=Y*sin(pitch)+z*cos(pitch)
   const c=X*cos(yaw)+b*sin(yaw),d=b*cos(yaw)-X*sin(yaw)
   const e=a*cos(.28)-d*sin(.28),w=1-(a*sin(.28)+d*cos(.28))/14
   return [width*.5*w+scale*(c*cos(roll)-e*sin(roll)),width*.472*w-scale*(e*cos(roll)+c*sin(roll)),0,w]
  }
  const origin=project(0,0),axis=(x,y)=>project(x,y).map((v,j)=>v-origin[j])
  panel.style.transform='matrix3d('+[...axis(1,0),...axis(0,1),0,0,1,0,...origin].join(',')+')'
  panel.style.opacity=fade
  play()
 }
 function orchestraScene(){
 const colors={k:'#211528',h:'#382239',b:'#70404c',l:'#a45d4d',s:'#f7a16d',f:'#ffcc95',w:'#fff4d8',p:'#385997',u:'#71b7fd',d:'#253369',r:'#f06641',o:'#ff9969',y:'#ffdf77',c:'#8ffeff'}
 const head=[
 '     bbbbbbbbb     ',
 '   bbhhbbbbhhhbb   ',
 '  bhhbbbhhhhhhhhb  ',
 ' bhhbhhhhhhhhkkhhb ',
 ' bhhhhhhkkkkksshhb ',
 ' hhkkkssffffffsskh ',
 ' hkksffffffffffskh ',
 ' hkksfhhhfffhhhfkh ',
 ' lsksfffffffffffksl',
 ' ssksffkkfffkkffkss',
 ' lsksffkkfffkkffksl',
 '  lhssfffssffffshl ',
 '   khsfffsffffshk  ',
 '   khhsshhhhsshhk  ',
 '    khhhhwwwhhhk   ',
 '     khhhllhhhk    ',
 '       kkkkk       ']
 const agent=[
 '  ooooooooo  ',
 ' owwwooooooo ',
 ' orrrrrrrrro ',
 'rorkkrrrkkroo',
 'rorkkrrrkkroo',
 ' rrrrrrrrrrr ',
 '  lllllllll  ',
 '  r r   r r  ']
 function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(round(x),round(y),w,h)}
 function sprite(rows,x,y,n=2){
  rows.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]!==' ')rect(x+i*n,y+j*n,n,n,colors[row[i]])})
 }
 function glow(x,y,r,color){
  const light=g.createRadialGradient(x,y,0,x,y,r)
  light.addColorStop(0,color);light.addColorStop(1,'transparent')
  rect(x-r,y-r,r*2,r*2,light)
 }
 function star(x,y,r,color){
  rect(x-r,y,2*r+1,1,color);rect(x,y-r,1,2*r+1,color)
 }
 const sky=g.createLinearGradient(0,0,0,108)
 sky.addColorStop(0,'#100921');sky.addColorStop(.8,'#492052');sky.addColorStop(1,'#da5960')
 const gold='#ffc452',mint='#66ffe7',night='#160d28'
 function line(x,y,a,b,w,color){
  const n=Math.max(Math.abs(a-x),Math.abs(b-y),1)
  for(let i=0;i<=n;i++)rect(x+(a-x)*i/n,y+(b-y)*i/n,w,w,color)
 }
 function noteAt(x,y,c,duo){
  rect(x,y,5,3,c);rect(x+4,y-10,2,12,c)
  rect(x+4,y-10,duo?10:5,3,c)
  if(duo){rect(x+12,y-10,2,10,c);rect(x+8,y-2,5,3,c)}
 }
 function keyboard(x,y,t,i,solo){
  const hot=i===1?solo:0,amp=i===1?1:1-solo
  const bounce=round((1+sin(t*8*PI+i))*amp+hot*4)
  const top=y-23-bounce
  glow(x,top+6,21,hot>.4?'#ffe263b0':'#ff623755')
  sprite(agent,x-13,top)
  // Headphones and glowing ear pads.
  rect(x-10,top-3,20,2,'#ac9fcc')
  for(const s of [-1,1]){
   rect(x+10*s-1,top-1,3,7,night)
   rect(x+13*s-2,top+4,5,8,night)
   rect(x+13*s-1,top+5,3,5,i===1?mint:gold)
  }
  if(solo>.6&&i!==1){
   rect(x-9,top+6,18,4,colors.r)
   rect(x-7,top+7,5,2,night);rect(x+3,top+7,5,2,night)
  }
  if(hot>.6){
   rect(x-10,top+4,21,5,night);rect(x-9,top+8,8,3,night);rect(x+2,top+8,8,3,night)
   rect(x-8,top+5,3,1,colors.w);rect(x+4,top+5,3,1,colors.w)
  }
  rect(x-16,y-4,33,12,night);rect(x-15,y-3,31,2,i===1?mint:gold)
  for(let j=0;j<10;j++){
   const k=x-14+j*3
   rect(k,y,2,6,colors.w)
   if(j%3)rect(k+1,y,2,3,night)
  }
  for(const s of [-1,1]){
   const f=t*8*PI+i+s*1.6
   const hand=x+s*7+round(amp*4*sin(f/2))
   const h=y-4-round(amp*3*(1+sin(f))+hot*2*sin(2*f))
   rect(hand-2,h,5,5,colors.o)
   rect(hand-1,h,3,1,colors.y)
   if(h>=y-4&&amp>.2)rect(hand-1,y,2,6,mint)
  }
 }
 // Each keyboard builds a district, then a single pulse lights the spires.
 function city(t){
  const spark=ease(clamp((t-5.8)/.55)),out=ease(clamp((8-t)/.8))*ease(clamp(t/.36))
  const towers=[[66,8,15,0],[75,10,26,1],[85,9,20,.6],[95,12,41,2.1],[108,8,25,1.7],[117,8,32,1.3],[126,8,16,.22]]
  const hue=['#4ce6ed','#fa87ed','#ffcc57']
  g.globalAlpha=out
  glow(100,33,45,'#4de5ff66')
  for(let i=0;i<towers.length;i++){
   const [x,w,h,start]=towers[i],q=ease(clamp((t-start)/3.45))
   const roof=51-round(h*q),c=hue[i%3]
   if(q===0)continue
   rect(x,roof,w,51-roof,'#201449')
   rect(x+w-3,roof,3,51-roof,'#564797')
   rect(x,roof,1,51-roof,c);rect(x,roof,w,2,c)
   for(let f=48;f>roof+2;f-=4){
    rect(x+2,f,w-5,2,spark>.55?'#ffeda1':c)
    rect(x+4,f,1,2,'#312460')
   }
   if(q<1){
    const flight=(t*2+i*.33)%1
    rect(x+2,roof-4-7*flight,3,2,'#fff6bb')
    glow(x+w/2,roof,9,c+'88')
   }else{
    rect(x+2,roof-3,w-4,3,c)
    if(i===3||i===5){
     rect(x+4,roof-8,1,7,colors.w)
     star(x+4,roof-7,1+round(2*spark),colors.y)
    }
   }
  }
  for(let k=0;k<6;k++)rect(62+4*k,51+k,74-8*k,1,k===0?mint:'#5d4fb6')
  if(spark>0){
   glow(99,18,24,'#ffb23977')
   for(const [x,y] of [[75,13],[86,21],[127,11],[110,7]])star(x,y,round(3*spark),colors.w)
  }
  g.globalAlpha=1
  for(let i=0;i<3;i++){
   const v=(t*2+i/3)%1
   const x=70+i*26
   g.globalAlpha=sin(v*PI)*out
   rect(x,66-11*v,2,3,hue[i]);rect(x+5,64-10*v,2,2,hue[i])
  }
  g.globalAlpha=1
 }
 function paint(t){
  // Eight seconds, sixteen beats. Each channel returns to its starting pose.
  const beat=2*PI*t/8,phase=beat*16
  const solo=ease(clamp((t-3.5)*3))*ease(clamp((6.3-t)*3))
  rect(0,0,144,108,sky)
  for(let i=0;i<36;i++){
   const x=(i*41)%144,y=(i*67)%80
   g.globalAlpha=.51+.4*sin(beat*3+i)
   rect(x,y,1,1,'#ffe0ff')
  }
  g.globalAlpha=1
  for(let i=0;i<5;i++){
   rect(i*4,0,5,78-i*7,i%2?'#831d44':'#521134')
   rect(139-i*4,0,5,78-i*7,i%2?'#831d44':'#521134')
   rect(i*4,75-i*7,5,2,gold);rect(139-i*4,75-i*7,5,2,gold)
  }
  city(t)
  noteAt(51+sin(beat*4)*3,20+cos(beat*4)*3,gold,true)
  rect(0,96,144,12,'#230f32');rect(0,96,144,2,gold)
  // Podium, tails, gold bow tie and the conductor's cue.
  const bob=round(1.5*sin(phase)+sin(beat*4))
  rect(10,89,42,7,'#8e2946');rect(10,88,42,2,gold)
  rect(20,65,21,23,night);rect(30,75,3,13,'#71304b')
  rect(14,48+bob,30,26,'#171632')
  rect(17,49+bob,24,17,'#414073')
  for(let j=0;j<9;j++)rect(22+j,49+bob+j*2,18-j*2,2,colors.w)
  rect(25,53+bob,6,4,gold);rect(32,53+bob,6,4,gold)
  rect(30,54+bob,3,2,'#d36f33')
  sprite(head,11+round(sin(beat*2)),16+bob)
  if(t>5.1&&t<5.55){rect(22,33+bob,19,4,colors.f);rect(24,34+bob,5,2,night);rect(35,34+bob,5,2,night)}
  const arm=sin(phase)+.35*sin(phase/2)
  const x=53+round(3*cos(phase)),y=46+round(arm*6-7*solo)
  line(40,54+bob,48,57,6,night);line(49,56,x,y,5,'#4d477e')
  line(x+2,y,62+4*cos(phase),y-17+6*arm,2,'#fffbe6')
  rect(x-1,y-2,6,6,colors.w)
  rect(12,59+bob,8,9,night);rect(10,56+bob-4*solo,7,7,colors.w)
  keyboard(68,86,t,0,solo)
  keyboard(99,84,t,1,solo)
  keyboard(128,86,t,2,solo)
  if(solo>.5){
   star(50,27,3,gold)
   rect(49,14,3,8,gold);rect(49,24,3,3,gold)
  }
  for(let i=0;i<108;i+=3)rect(0,i,144,1,'#10032718')
 }
 return paint
 }
 function deskScene(){
 const colors={k:'#211528',h:'#382239',b:'#70404c',l:'#a45d4d',s:'#f7a16d',f:'#ffcc95',w:'#fff4d8',p:'#385997',u:'#71b7fd',d:'#253369',r:'#f06641',o:'#ff9969',y:'#ffdf77',c:'#8ffeff'}
 const head=[
 '     bbbbbbbbb     ',
 '   bbhhbbbbhhhbb   ',
 '  bhhbbbhhhhhhhhb  ',
 ' bhhbhhhhhhhhkkhhb ',
 ' bhhhhhhkkkkksshhb ',
 ' hhkkkssffffffsskh ',
 ' hkksffffffffffskh ',
 ' hkksfhhhfffhhhfkh ',
 ' lsksfffffffffffksl',
 ' ssksffkkfffkkffkss',
 ' lsksffkkfffkkffksl',
 '  lhssfffssffffshl ',
 '   khsfffsffffshk  ',
 '   khhsshhhhsshhk  ',
 '    khhhhwwwhhhk   ',
 '     khhhllhhhk    ',
 '       kkkkk       ']
 const agent=[
 '  ooooooooo  ',
 ' owwwooooooo ',
 ' orrrrrrrrro ',
 'rorkkrrrkkroo',
 'rorkkrrrkkroo',
 ' rrrrrrrrrrr ',
 '  lllllllll  ',
 '  r r   r r  ']
 function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(round(x),round(y),w,h)}
 function sprite(rows,x,y,n=2){
  rows.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]!==' ')rect(x+i*n,y+j*n,n,n,colors[row[i]])})
 }
 function glow(x,y,r,color){
  const light=g.createRadialGradient(x,y,0,x,y,r)
  light.addColorStop(0,color);light.addColorStop(1,'transparent')
  rect(x-r,y-r,r*2,r*2,light)
 }
 function star(x,y,r,color){
  rect(x-r,y,2*r+1,1,color);rect(x,y-r,1,2*r+1,color)
 }
 const sky=g.createLinearGradient(0,0,0,108)
 sky.addColorStop(0,'#100d24');sky.addColorStop(.67,'#321a48');sky.addColorStop(1,'#76304c')
 const gold='#ffbd68',mint='#63ffda',violet='#84519b'
 // Each circuit is a two-way channel between the desk and one worker.
 const routes=[
  [[48,85],[35,85],[35,74],[16,74],[16,64]],
  [[49,79],[40,79],[40,43],[31,43],[31,33]],
  [[72,48],[72,24]],
  [[95,79],[104,79],[104,43],[113,43],[113,33]],
  [[96,85],[109,85],[109,74],[128,74],[128,64]]
 ]
 function circuit(path,q,color){
  let size=0
  for(let i=1;i<path.length;i++){
   const [x,y]=path[i-1],[a,b]=path[i]
   size+=Math.abs(x-a)+Math.abs(y-b)
   rect(Math.min(x,a),Math.min(y,b),Math.abs(x-a)+1,Math.abs(y-b)+1,violet)
  }
  let remaining=q*size
  for(let i=1;i<path.length;i++){
   const [x,y]=path[i-1],[a,b]=path[i],dist=Math.abs(x-a)+Math.abs(y-b)
   if(remaining<=dist){
    const u=x+(a-x)*remaining/dist,v=y+(b-y)*remaining/dist
    glow(u,v,8,color+'99');rect(u-1,v-1,3,3,color);return
   }
   remaining-=dist
  }
 }
 function worker(path,t,i){
  const phase=(t+([0,2,4,1,3][i]))%5
  const returning=phase>=3.55,color=returning?mint:gold
  circuit(path,returning?1-clamp((phase-3.55)/1.15):clamp(phase/1.1),color)
  const [x,base]=path.at(-1),y=base-11+round(1.35*sin(3*t+i))
  glow(x,y,18,returning?'#25f2db55':'#f76b414a')
  sprite(agent,x-13,y-8)
  if((t+i*1.7)%4<.18)rect(x-9,y-2,18,2,colors.r)
  if(returning){
   rect(x-5,base,2,2,mint);rect(x-3,base+2,2,2,mint)
   for(let j=0;j<4;j++)rect(x-1+2*j,base+2-2*j,2,2,mint)
  }else{
   rect(x-9,base,18,2,'#674175')
   rect(x-9,base,round(18*clamp((phase-1)/2.5)),2,gold)
  }
 }
 function paint(t){
  rect(0,0,144,108,sky)
  glow(72,73,53,'#7545b5ad')
  for(let i=0;i<60;i++){
   g.globalAlpha=.48+.35*sin(t*2+i)
   const x=(i*41)%144,y=(i*67)%95
   if(i%11===0)star(x,y,2,'#f9b9ff')
   else rect(x,y,1,1,'#dbafff')
  }
  g.globalAlpha=1
  routes.forEach((path,i)=>worker(path,t,i))
  const bob=round(sin(t*3)),tilt=round(2*sin(t*1.23))
  // Rim-lit jacket, face and hands at the keyboard.
  rect(50,65,44,28,'#211635')
  rect(54,63,36,23,colors.p);rect(61,62,22,23,colors.w)
  for(const s of [-1,1]){
   const x=s===-1?46:84
   rect(x,69,14,24,colors.p);rect(x+3,66,9,7,colors.u)
   rect(x+2,75,10,14,colors.d)
   rect(x-2,86+round(1.4*sin(t*17+s)),14,7,colors.s)
  }
  sprite(head,53+tilt,33+bob)
  if(t%3.8<.12)rect(65+tilt,51+bob,15,2,colors.f)
  glow(72,71,26,'#7cfbff38')
  rect(0,93,144,15,'#2d1735');rect(0,93,144,2,'#ffb068');rect(0,96,144,4,'#9b4865')
  rect(48,70,48,22,'#95c9f8');rect(50,72,44,20,'#253156')
  rect(44,91,56,3,'#c7eaff');rect(49,94,46,1,'#573057')
  glow(72,81,16,'#3fbcff40')
  // Prompt becomes a check as each result arrives.
  if(t%1>.68){
   for(let j=0;j<4;j++)rect(64+j*2,80+j*2,3,3,mint)
   for(let j=0;j<6;j++)rect(70+j*2,86-j*2,3,3,mint)
  }else{
   for(let j=0;j<5;j++)rect(62+(2-Math.abs(j-2))*2,76+j*2,3,3,mint)
   if(t%1<.52)rect(72,84,10,2,mint)
  }
  rect(13,83,11,10,colors.w);rect(24,85,4,6,colors.w);rect(24,86,2,3,'#42214d')
  rect(13,82,11,2,colors.l)
  for(let j=0;j<6;j++)rect(18+sin(j+t*4)*2,79-j,2,1,'#ffe9cc88')
  rect(116,88,16,5,colors.l);rect(114,85,20,4,colors.o)
  for(let j=0;j<6;j++){
   rect(122-j,84-j,3,2,'#319f96');rect(123+j,84-j,3,2,'#63d5b9');rect(123,82-j,2,2,mint)
  }
  for(let i=0;i<108;i+=3)rect(0,i,144,1,'#1003271c')
 }
 return paint
 }
 function chaseScene(){
 const colors={k:'#211531',h:'#382239',b:'#634052',l:'#a45d4d',s:'#f7aa72',f:'#ffcd93',w:'#fff4d8',p:'#3660ae',u:'#69bbfa',d:'#253369',r:'#ff684e',o:'#ff9c65',y:'#ffdf77',c:'#8ffeff'}
 const head=[
 '    kkkkkkkk    ',
 '  kkhhbbbhhhkk  ',
 ' khhbbhhhhhhbhk ',
 ' khhhhhhhkkkhhk ',
 'khhhhhhkkssskhk ',
 'khhhkkssfffffsk ',
 'khhhksffhhffhhk ',
 ' khhksffffffffk ',
 ' kssksfffkkffkk ',
 ' ksfssfffkkffkk ',
 '  kllssfffffffsk',
 '   khlsssffffsk ',
 '    khhsshhhwsk ',
 '     khhhlllhk  ',
 '      kkhhhkk   ']
 const coat=['   ksssk   ','  uppwwpk  ',' upppwwppk ',' upppwwwpk ',' ppppwwwpk ',' ddpppwwdk ','  ddpppwwk ','  kdddddk  ']
 const bot=['   ooooooooo  ','  owworrrrrro ',' orrrrrrrrrrro',' orrkkkkkkkkko',' orrkkcckkccko',' rrrkkcckkcckr',' rrrkkkkkkkkkr','  rrrrrrrrrrr ','   llrrrrrll  ']
 const heart=[' rr rr ','rworrrr','rrrrrrr',' rrrrr ','  rrr  ','   r   ']
 function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(round(x),round(y),w,h)}
 function sprite(rows,x,y,n=2){
  rows.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]!==' ')rect(x+i*n,y+j*n,n,n,colors[row[i]])})
 }
 function glow(x,y,r,color){
  const light=g.createRadialGradient(x,y,0,x,y,r)
  light.addColorStop(0,color);light.addColorStop(1,'transparent')
  rect(x-r,y-r,r*2,r*2,light)
 }
 function star(x,y,r,color){
  rect(x-r,y,2*r+1,1,color);rect(x,y-r,1,2*r+1,color)
 }
 const sky=g.createLinearGradient(0,0,0,108)
 sky.addColorStop(0,'#160d24');sky.addColorStop(.52,'#2c1241');sky.addColorStop(.88,'#92285b');sky.addColorStop(1,'#180b2d')
 function paint(t){
  rect(0,0,144,108,sky)
  glow(105,74,57,'#ff616c73')
  for(let j=0;j<37;j++){
   const x=(j*53+160-(t*5)%160)%160,y=6+j*19%62
   g.globalAlpha=.55+.4*sin(j+t*3)
   if(j%7===0)star(x,y,2,'#ffd7bc')
   else rect(x,y,1,1,'#f1bcff')
  }
  g.globalAlpha=1
  for(let layer=0;layer<2;layer++){
   const offset=t*(layer?27:13)
   for(let j=0;j<12;j++){
    const x=j*15-offset%15,y=87-round((layer?11:21)*(1+sin((j+Math.floor(offset/15))*17.2))/2)-8
    rect(x,y,16,92-y,layer?'#241339':'#52205b')
    rect(x+3,y-3,7,3,layer?'#241339':'#52205b')
    for(let k=0;k<3;k++)rect(x+3+k*4,y+3,2,2,layer?'#863871':'#ce6387')
   }
  }
  rect(0,90,144,18,'#170d27');rect(0,90,144,2,'#f781ab')
  for(let i=0;i<11;i++)rect(i*16-t*72%16,93,13,3,'#56214c')
  for(let j=0;j<3;j++)sprite(heart,12+j*10,10,1)
  // The runner jumps for a gold pickup. The bot trails with a delayed boost.
  const phase=t%3.2,arc=Math.max(0,1-((phase-1.6)/.46)**2)
  const x=86+6*sin(phase*PI/1.6),foot=90-19*arc,run=sin(t*16)
  const y=foot-60-(arc?0:Math.abs(run)*2)
  if(phase<1.6){
   const coin=87+(1.6-phase)*66
   glow(coin,26,13,'#ffb12299');star(coin,26,7,'#ffca3c');rect(coin-2,24,5,5,'#fffada')
  }else if(phase<2.1){
   const r=(phase-1.6)*55
   g.globalAlpha=1-r/28
   for(let a=0;a<6;a++)star(87+r*cos(a*PI/3),26+r*sin(a*PI/3),1,'#ffdf67')
   g.globalAlpha=1
  }
  rect(x-12,88,24,2,'#160d24')
  for(const sign of [-1,1]){
   const stride=sign*(arc?1:run),knee=x+stride*7,shoe=x+stride*12
   rect(knee-6,y+44,10,8,'#202143');rect(shoe-5,y+49,8,7,'#343c72')
   rect(shoe-5,y+55-Math.max(0,-stride)*5,12,5,'#fff3da')
   rect(shoe-5,y+55-Math.max(0,-stride)*5,6,2,'#57bbeb')
  }
  rect(x+9,y+33,8,6,colors.p);rect(x+15,y+30,5,7,colors.f)
  sprite(coat,x-12,y+30);sprite(head,x-15,y+2)
  const arm=arc?-1:run
  rect(x-10,y+34,8,8,colors.u);rect(x-9+arm*6,y+39,8,6,colors.p)
  rect(x-8+arm*11,y+42,7,5,colors.s)
  const bx=35+8*sin(t*2.7),by=55+6*sin(t*5)-12*Math.max(0,1-((phase-1.89)/.48)**2)
  glow(bx,by,27,'#fe4c3480')
  for(let i=0;i<4;i++)rect(bx-19-(t*55+i*9)%21,by-5+i*4,7,2,i%2?'#fb784b':'#fdb575')
  rect(bx-1,by-15,2,9,colors.o);rect(bx-3,by-17,6,5,colors.y)
  rect(bx-20,by-3,8,9,colors.r);rect(bx+13,by-3,6,9,colors.r)
  sprite(bot,bx-14,by-10)
  for(const dx of [-8,6]){
   rect(bx+dx,by+8,5,4,colors.o);rect(bx+dx+1,by+12,3,round(4+2*sin(t*24)),colors.c)
  }
  for(let i=0;i<108;i+=3)rect(0,i,144,1,'#1003271c')
 }
 return paint
 }
 function launchScene(){
  panel.width=432;panel.height=324;g.scale(3,3)
  const bridge=new Image()
  bridge.onload=()=>{paint(reduce.matches?4:elapsed)}
  bridge.src='bridge.png'
  const ink='#10072a',mint='#71fffd',gold='#ffd452'
  function block(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),w,h)}
  function flare(x,y,n,c){
   block(x-n,y,2*n+1,1,c);block(x,y-n,1,2*n+1,c)
  }
  function rocket(x,y,level){
   g.save();g.translate(round(x),round(y))
   g.beginPath();g.rect(-24,29-58*level,48,60);g.clip()
   for(let j=0;j<12;j++){
    const r=round(1+j*.74)
    block(-r,-27+j,2*r,1,'#ff5537')
    block(-r+1,-27+j,2,1,'#ffb543')
   }
   for(let j=-15;j<=18;j++){
    const r=round(10+2*cos(j*.12))
    block(-r,j,r*2,1,'#b6b6ed')
    block(-r,j,r+3,1,'#fff6df')
    block(r-3,j,3,1,'#6961b7')
   }
   for(const s of [-1,1]){
    for(let j=0;j<10;j++)block(s<0?-11-j:10+j,6+j,2,10,'#fb4329')
    block(s<0?-18:16,15,2,9,'#ff8b38')
   }
   block(-9,18,18,4,'#ff7943');block(-7,22,14,4,'#8e66c2')
   for(const [r,c] of [[8,'#393068'],[6,mint],[4,'#2665be']]){
    g.beginPath();g.fillStyle=c;g.arc(0,-4,r,0,PI*2);g.fill()
   }
   block(-3,-8,3,3,'white')
   g.restore()
  }
  function paint(t){
   if(!bridge.complete||!bridge.naturalWidth)return
   g.drawImage(bridge,0,0,144,108)
   const phase=2*PI*t/8,level=ease(clamp((t-.35)/3.3))
   const x=104,y=44-146*clamp((t-5.3)/2.3)**2+sin(phase*4)
   for(let j=0;j<8;j++){
    const a=phase*3+j*2.4
    if(sin(a)>.28)flare(66+j*9,8+(j*43)%59,round(sin(a)*1.5),mint)
   }
   // A travelling snap runs from the console to the active build layer.
   if(t<5.4){
    const target=71-level*55
    g.save();g.globalAlpha=Math.min(1,t*3,(5.4-t)*3)
    const snap=phase*6
    g.beginPath();g.moveTo(42,91)
    g.bezierCurveTo(102,80,40,15+24*sin(snap),77,31+15*cos(snap))
    g.bezierCurveTo(96,48,75,target+9,x,target)
    g.shadowColor='#ff48df';g.shadowBlur=10
    g.strokeStyle='#ff5aaf';g.lineWidth=2;g.stroke()
    g.strokeStyle='#fff5a8';g.lineWidth=.85;g.stroke();g.restore()
   }
   if(t>4.5){
    const burn=clamp((t-4.5)*2)
    for(let j=0;j<28;j++){
     const w=Math.max(0,round(burn*(7-j*.26+sin(phase*32+j*.7))))
     block(x-w,y+26+j,2*w,1,j<9?'#fff5b4':j<17?gold:'#ff6540')
    }
   }
   rocket(x,y,level)
   if(t<3.65&&t>.35){
    block(x-18,71-level*55,36,1,mint)
    flare(x+13*sin(phase*13),71-level*55,3,'#fff')
   }
   // Four construction drones join the two copilots.
   for(let j=0;j<4;j++){
    const dx=j%2?131:77,dy=j<2?28:64
    const a=phase*3+j*2.6,X=dx+3*cos(a),Y=dy+4*sin(a)
    if(t>.4&&t<3.65){
     g.save();g.globalAlpha=.54+.25*sin(phase*15+j)
     g.strokeStyle=mint;g.lineWidth=.65;g.beginPath();g.moveTo(X,Y);g.lineTo(x+(j%2?9:-9),71-level*55);g.stroke();g.restore()
    }
    block(X-5,Y-4,10,9,'#ff7839');block(X-7,Y-2,14,5,gold)
    block(X-5,Y-2,10,5,ink);block(X-3,Y,2,2,mint);block(X+1,Y,2,2,mint)
    block(X-2,Y+6,4,1,mint)
   }
  }
  return paint
 }

 const scenes=[launchScene,deskScene,orchestraScene,chaseScene]
 const descriptions=['directing a fleet of bots to build a rocket','directing coding agents at his laptop','conducting a city-building orchestra','outrunning a small flying robot']
 let previous=-1
 try{previous=Number(sessionStorage.getItem('lastScene')??-1)}catch{}
 const options=scenes.map((_,i)=>i).filter(i=>i!==previous)
 const selected=options[Math.floor(Math.random()*options.length)]
 try{sessionStorage.setItem('lastScene',selected)}catch{}
 frame.alt='Pixel Ilies '+descriptions[selected]+' on a plum computer'
 const paint=scenes[selected]()
 function tick(now){
  loop=0
  if(!visible||!active||reduce.matches||document.hidden)return
  if(now-last>=1000/30-1){
   elapsed+=Math.min(.06,(now-last)/1000);if(selected===0||selected===2)elapsed%=8;last=now;paint(elapsed)
  }
  loop=requestAnimationFrame(tick)
 }
 function play(){
  if(!loop&&active&&visible&&!reduce.matches)loop=requestAnimationFrame(tick)
 }
 new ResizeObserver(()=>{width=host.clientWidth;alignDisplay(displayed)}).observe(host)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;play()}).observe(host)
 document.addEventListener('visibilitychange',play)
 reduce.addEventListener('change',()=>alignDisplay(displayed))
 paint(reduce.matches?6.6:elapsed);alignDisplay(displayed)
})()

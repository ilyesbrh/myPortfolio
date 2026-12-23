const playStore='https://play.google.com/store/apps/details?id=com.camio.camioapp'
const storeImages=[
 'C6XbbD7iuVAxHQQt1M4E6STtECxknwShuhAVk0YRsxLb52vfXg6SGgAaC9MZLMDh_4m6qXfzj4vAlzx3WfDs0lo',
 'ExD6lQUVv3Z-eOaxRwqeeLxcfIMhXcdct0xXkpSCrk6qBHoQSBQ6CvwbTa-yVTgyj7mZTMojDoH5rZluvjk2',
 'BByK_PggnHwMRiUoq3glU1-DNEYUK8WL_UFTHiOYzlTF_bllOyMhvhnOgB5cgzT_SfhsqBeYwnecFDrFFeRn8g'
].map(id=>'https://play-lh.googleusercontent.com/'+id+'=w2560-h1440-rw')
const shots='shots/'
const screenshots=(id,names)=>names.split(' ').map(file=>shots+id+'/'+file+'.webp')
const cases=[
 {role:'Full-stack engineer',headline:'From a CV to a client-ready shortlist',key:'Ryze ATS',proof:'Live as Kafaa',images:screenshots('ryze','candidates detail generator bulk-parse templates'),labels:['Candidates','Profile extraction','CV generator','Bulk processing','Brand templates'],
 problem:'Recruiters were copying the same details into a different document for each client. Every edit meant another chance to miss a date or change a skill.',
 solution:'I built a pipeline that extracts a structured profile, saves each version and lets a recruiter correct it. Typst turns the approved profile into a branded PDF. Redis queues keep batch jobs out of the recruiter’s way.',
 result:'For me, Ryze is the best smart ATS on the market because recruiters can check what the AI read, correct it once and reuse the result across client templates.',
 ai:'The extraction model returns structured data. Each run is versioned and validated against a schema. For the next step, I’d use retrieval-augmented generation (RAG) to cite the source CV for each claim, and run evaluations against reviewed profiles.',aiTitle:'Making AI output reviewable'},
 {role:'Product owner & full-stack engineer',headline:'One view of the field team’s day',key:'20+',proof:'large companies trust Orbis',images:['reports.svg','planning.svg','help.svg'].map(n=>'orbis/'+n),labels:['Sales reports','Weekly planning','Help center'],caption:'Dark-mode interface recreations based on Orbis. No live customer data.',
 problem:'A delivery manager needs to know which route is at risk before a call comes in. A sales rep needs to know where to go next. Both depend on the same orders, visits and stock levels.',
 solution:'I brought pre-sales, dispatch and direct sales into one product. Weekly plans feed daily routes. A live map and delivery alerts let teams catch a missed stop while there’s still time to act.',
 result:'A manager can move from a weekly coverage gap to a route, then check the impact in sales reports. The same workflow works in French and Arabic.',
 aiTitle:'An assistant with clear limits',ai:'Orbis includes an AI assistant and report analysis. My approach to extending it is to expose read-only reporting tools through MCP, retrieve operating guides with RAG and require confirmation before an agent can change a route or order.'},
 {role:'Early lead engineer',headline:'Building the first version of a freight marketplace',key:'500K+',proof:'Google Play downloads',images:storeImages,labels:['Choose a truck','Compare bids','Track a shipment'],phones:true,caption:'Official Camio screenshots from Google Play.',source:playStore,
 problem:'Shippers know what they need to move. They don’t always know which vehicle to book, what a fair price looks like or where the shipment is after pickup.',
 solution:'I was one of the lead engineers at the start. I helped build the first shipper and carrier flows across Angular, NestJS and GraphQL. A shared model for loads, vehicles and offers let both sides follow the same job.',
 result:'The team grew Camio to more than half a million Android downloads. My contribution was laying the early engineering groundwork that helped the product reach that scale.',
 aiTitle:'How I’d build it today',ai:'I’d turn bidding and vehicle rules into executable specs with SDD. Coding agents could build each side in parallel while a separate test agent simulates competing bids, late updates and a dropped connection.'},
 {role:'Full-stack engineer',headline:'Ordering medicine from the pharmacy counter',key:'Atome Core',proof:'Hydrapharm Group',images:screenshots('atome','market account orders'),labels:['Catalogue','Account','Orders'],phones:true,
 problem:'A pharmacist needs to know whether a medicine is in stock, how much it costs and when it expires before placing an order.',
 solution:'I worked across the Flutter app, Angular administration tools and .NET services. The catalogue brings availability, pricing and expiry dates together. The account view shows balances and orders in progress.',
 result:'Pharmacists can follow an order, raise a claim or contact their sales representative from the same app.',
 aiTitle:'How I’d modernize it today',ai:'I’d build an MCP server for authorized order lookups and use RAG over approved ordering policies. Agents would test pricing and stock rules against synthetic orders. A pharmacist would still confirm every purchase.'},
 {role:'Creator',headline:'A card table that saves your seat',key:'Belote',proof:'Real-time multiplayer',images:screenshots('belote','table home'),labels:['At the table','Game lobby'],
 problem:'Losing a mobile connection in the middle of a hand can spoil a game for everyone at the table.',
 solution:'The server owns the hand, turn order and rules. WebSockets carry updates to each player, and reconnecting restores their exact seat and cards.',
 result:'Players can join a private table, find a match or play solo against three bots that bid and play under Tunisian Belote and Coinché rules.',aiTitle:'Testing the game with agents',ai:'I’d use a simulation agent to replay hands across disconnects, compare the state seen by each player and save any mismatch as a regression test.'},
 {role:'Full-stack engineer',headline:'A research archive in three languages',key:'3',proof:'French, Arabic and English',images:screenshots('skikda','home'),labels:['Research portal'],
 problem:'Research teams needed to keep staff profiles, citations and publications consistent across three languages.',
 solution:'I built a multilingual content model, role-based editing and S3 media storage. Editors work in one dashboard.',
 result:'Visitors can follow a research team from its profile to its publications and projects in their preferred language.'},
 {role:'Design & development',headline:'A showreel visitors can explore',key:'Protoro',proof:'VFX and animation studio',images:screenshots('protoro','home'),labels:['Studio homepage'],
 problem:'A single reel makes clients wait for the work they care about.',
 solution:'I organized the reel by discipline and timed the scroll reveals to the footage using HTML, CSS and JavaScript.',
 result:'Visitors can jump directly to visual effects, 3D modelling, CGI or virtual reality.'},
 {role:'Design & development',headline:'A guided tour of my work',key:'Portfolio',proof:'Original edition',images:[],labels:[],external:true,
 problem:'Some visitors want to scan projects. Others want to understand the choices behind the work.',
 solution:'I designed an index that opens into case studies, alongside a music-led tour, a theme switcher and reduced-motion support.',
 result:'Visitors choose their own pace and can move between projects without losing their place.'}
]
function initProjects(){
 const modal=$('#case'),viewer=$('#viewer'),baseTitle=document.title
 let origin=null,active=-1,selected=0
 const external=(href,text,style='')=>'<a class="'+style+'" href="'+href+'" target="_blank" rel="noopener noreferrer">'+text+'</a>'
 const urlFor=i=>'#/project/'+projects[i][5]
 $('#projects').innerHTML=projects.map(([name,type,date],i)=>`<a class="project" href="${urlFor(i)}"><h3>${name}</h3><span>${type}</span><time>${date}</time></a>`).join('')
 function close(){
  history.replaceState(null,'',location.pathname+location.search+'#work')
  route()
  if(origin)origin.focus({preventScroll:true})
  else $('#work').scrollIntoView({behavior:'instant'})
 }
 function preview(n){
  const c=cases[active]
  selected=(n+c.images.length)%c.images.length
  const src=c.images[selected],label=c.labels[selected]
  viewer.innerHTML=`<div class="viewbar"><strong>${label}</strong><button id="leaveZoom">Close</button></div><div class="zoomed"><img src="${src}" alt="${label}"></div><div class="viewbar">${c.images.length>1?'<button id="prevShot">Previous</button><span>'+(selected+1)+' / '+c.images.length+'</span><button id="nextShot">Next</button>':''}</div>`
  $('#leaveZoom').onclick=()=>viewer.close()
  if(c.images.length>1){
   $('#prevShot').onclick=()=>preview(selected-1)
   $('#nextShot').onclick=()=>preview(selected+1)
  }
  $('.zoomed img').onclick=e=>e.target.classList.toggle('magnify')
  if(!viewer.open)viewer.showModal()
  $('#leaveZoom').focus()
 }
 viewer.onkeydown=e=>{
  if(e.key==='ArrowRight')preview(selected+1)
  if(e.key==='ArrowLeft')preview(selected-1)
 }
 function route(){
  const hash=location.hash.replace(/^#\/project\/b2b$/,'#/project/orbis')
  if(hash!==location.hash)history.replaceState(null,'',hash)
  const i=projects.findIndex((p,j)=>hash===urlFor(j))
  if(viewer.open)viewer.close()
  if(i<0){if(modal.open)modal.close();document.title=baseTitle;active=-1;return}
  if(!modal.open)origin=document.activeElement.closest('.project')
  active=i
  const [name,type,date,body,stack,id,url]=projects[i],c=cases[i],next=(i+1)%cases.length,prev=(next+cases.length-2)%cases.length
  document.title=name+' · Ilies Bourouh'
  const images=c.images.map((src,j)=>`<button class="screen" data-shot="${j}" aria-label="Enlarge ${c.labels[j]}"><img src="${src}" alt="${name} — ${c.labels[j]}" ${j>2?'loading="lazy"':''}><span>${c.labels[j]}</span></button>`).join('')
  modal.innerHTML=`<div class="casebar"><button id="back">All projects</button><span>${type} · ${date}</span><button id="closeCase" aria-label="Close project">×</button></div>
  <article class="story" data-id="${id}">
   <div class="lead"><div><div class="label">${c.role}</div><h2 id="case-name">${name}<b>.</b></h2><p>${body}</p><div class="actions">${url?external(url,id==='orbis'?'Open Orbis':id==='portfolio'?'Explore original site':'Visit project','btn'):''}${c.source?external(c.source,'Google Play','btn alt'):''}</div></div>
   <aside><strong>${c.key}</strong><span>${c.proof}</span></aside></div>
   <div class="tools-used">${stack.split(' · ').map(s=>'<span>'+s+'</span>').join('')}</div>
   <h3>${c.headline}</h3>
   <p class="challenge">${c.problem}</p>
   ${c.external?'':`<div class="screens ${c.phones?'phones':''}">${images}</div><p class="credit">${c.caption||'Select a screen to enlarge it.'}</p>`}
   <div class="story-text"><div><h4>What I built</h4><p>${c.solution}</p></div><div><h4>What changed</h4><p>${c.result}</p></div></div>
   ${c.ai?`<div class="case-ai"><div class="label">AI & engineering</div><h4>${c.aiTitle}</h4><p>${c.ai}</p></div>`:''}
   <nav class="story-nav" aria-label="Other projects"><a href="${urlFor(prev)}"><small>Previous project</small>${projects[prev][0]}</a><a href="${urlFor(next)}"><small>Next project</small>${projects[next][0]}</a></nav>
  </article>`
  $('#back').onclick=close;$('#closeCase').onclick=close
  all('.screen').forEach((el,j)=>{
   el.onclick=()=>preview(j)
   const img=el.querySelector('img')
   img.onerror=()=>{el.replaceWith(Object.assign(document.createElement('a'),{href:c.source||src,textContent:c.labels[j]+' · View at source',className:'source-fallback'}))}
  })
  if(!modal.open)modal.showModal()
  modal.scrollTop=0;$('#back').focus({preventScroll:true})
 }
 modal.oncancel=e=>{e.preventDefault();close()}
 window.addEventListener('hashchange',route);route()
 for(const d of [viewer,$('#moods')])d.addEventListener('click',e=>{const r=d.getBoundingClientRect();if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close()})
}

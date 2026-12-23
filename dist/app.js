const projects=[
['Ryze ATS','Recruitment','2026','Ryze, now live as Kafaa, turns CVs into structured candidate profiles and produces documents in each client’s branding. Background jobs handle document processing.','React · FastAPI · PostgreSQL','ryze','https://kafaa.fr/'],
['Orbis','B2B distribution','2026','More than 20 large companies trust my solution to plan sales visits, coordinate deliveries and follow stock and payments across their teams.','React · .NET · PostgreSQL · SignalR','orbis','https://orbis.3btechsolutions.com/login'],
['Camio','Transport marketplace','2023–24','Shippers post a load and set their price. Carriers can accept jobs from the web, iOS or Android app. As one of Camio’s first lead engineers, I helped build the foundations of the marketplace that grew to 500K+ downloads on Google Play.','Angular · NestJS · GraphQL','camio','https://www.camio.app/'],
['Atome Core','Pharmacy ordering','2022','Pharmacists can browse Hydrapharm’s catalogue, place orders, follow deliveries and check account balances from their phones.','Flutter · Angular · .NET','atome','https://play.google.com/store/apps/details?id=com.groupehydrapharm.atome_core'],
['Belote','Multiplayer game','2026','Play Belote or Coinche against bots, invite friends with a four-letter room code or join a random table. The server enforces the rules and saves your seat if you disconnect.','React · Fastify · WebSockets','belote','https://belote.3btechsolutions.com/'],
['Skikda Laboratory','Research platform','2021','Researchers manage team pages, publications and projects in French, Arabic and English from one dashboard. Media files are stored in S3.','Node.js · Express · MongoDB','skikda'],
['Protoro Studio','Creative studio','2022','I designed and built a site for an Algerian animation studio where visitors can explore the studio’s reel by discipline, from visual effects to virtual reality.','HTML · CSS · JavaScript','protoro'],
['Original portfolio','Design and development','2026','My previous portfolio uses a developer’s workspace as its visual theme, with a guided tour and individual project pages.','JavaScript · CSS · HTML','portfolio']
]
const jobs=[
['Sep 2024 – Present','Sephora','Node.js developer','I build shared APIs for the iOS, Android and web storefronts using NestJS, GCP and Terraform.'],
['Apr 2023 – Jul 2024','Camio','Early lead engineer','I helped establish the marketplace’s frontend and GraphQL API, connecting shippers and carriers.'],
['Nov 2021 – Apr 2023','Hydrapharm Group','Fullstack developer','I built dashboards and administration tools for pharmaceutical operations in an Nx monorepo.'],
['Jan – Nov 2021','Anouar El Sabah','Fullstack developer','<a href="https://www.anouarelsabah.com/contact" target="_blank" rel="noopener noreferrer">Anouar El Sabah website</a>'],
['Jan 2018 – May 2022','Farmy.ai','Co-founder and fullstack developer','I built crop analytics dashboards and computer vision tools for agriculture using Angular, Python and GCP.'],
['Jan – Oct 2017','Comfex','Junior .NET developer','I developed enterprise applications using C#, .NET Core and SQL Server.']]
document.querySelector('#jobs').innerHTML=jobs.map(([date,name,role,body])=>`<article class="job"><time>${date}</time><div><h3>${name}</h3><strong>${role}</strong></div><p>${body}</p></article>`).join('')+'<article class="job"><time>2016 – 2018</time><h3>Education</h3><p>Master’s in Computer Science, University of Bordj Bou Arreridj</p></article>'
const menu=document.querySelector('#menu'),nav=document.querySelector('nav')
function show(open){nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',open);menu.textContent=open?'×':'☰'}
menu.onclick=()=>show(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))show(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){show(false);menu.focus()}})

const portraitBox=document.querySelector('#portraits')
const choices=[...document.querySelectorAll('.portrait-choices button')]
function selectPortrait(view){
 portraitBox.dataset.view=view
 choices.forEach((b,i)=>{
  const selected=b.dataset.view===view
  b.setAttribute('aria-pressed',String(selected))
  portraitBox.children[i].setAttribute('aria-hidden',String(!selected))
 })
}
choices.forEach(b=>b.onclick=()=>selectPortrait(b.dataset.view))
selectPortrait('avatar')

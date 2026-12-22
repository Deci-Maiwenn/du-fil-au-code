const $=s=>document.querySelector(s)
const skills=['','Gérer le patrimoine informatique','Répondre aux incidents et aux demandes d’assistance et d’évolution','Développer la présence en ligne de l’organisation','Travailler en mode projet','Mettre à disposition des utilisateurs un service informatique','Organiser son développement professionnel']
const projects=[
['2 sept. 2026','Prise en main des outils de développement','J’ai pris mes repères dans VS Code, manipulé des fichiers dans le terminal et exploré les outils de développement du navigateur.',[6]],
['15 sept. 2026','Création et mise en forme d’une page web en HTML et CSS','J’ai structuré le contenu de ma première page en HTML et séparé sa présentation dans une feuille de style CSS.',[3]],
['12 oct. 2026','Automatisation de petites tâches','J’ai utilisé PowerShell et le Planificateur de tâches de Windows pour lancer automatiquement un script.',[5]],
['13 oct. 2026','Création d’un portfolio avec Claude et Artifacts','J’ai décrit le portfolio que je souhaitais obtenir et ajusté mes consignes en fonction de la page produite par l’IA.',[6]],
['19 oct. 2026','L’IA voit-elle vraiment ?','J’ai comparé le comptage manuel de fleurs à un inventaire produit par une IA au format JSON pour repérer les écarts.',[6]],
['27 oct. 2026','Première machine Linux','J’ai mis en place un environnement Linux et découvert son utilisation en ligne de commande.',[5]],
['3 nov. 2026','Déploiement d’une PME fictive','J’ai testé un assistant IA local dans une entreprise fictive pour étudier les risques liés à la présence d’informations confidentielles dans ses consignes.',[5]],
['9 nov. 2026','Gestion d’un parc avec GLPI','J’ai travaillé sur l’organisation des entités, l’inventaire du matériel et la gestion des demandes d’assistance dans GLPI.',[1,2,5]],
['15 nov. 2026','Étude du rançongiciel WannaCry','J’ai comparé WannaCry et NotPetya pour comprendre comment une même faille peut servir à des attaques aux conséquences différentes.',[1]],
['30 nov. – 7 déc. 2026','P’titPilot · Une start-up en une semaine','J’ai rédigé le brief, défini les étapes de travail et réalisé une page de présentation avec une démonstration de transmissions en crèche.',[4]]
]
const repo='https://github.com/Deci-Maiwenn/ptitpilot/'
const covers=[
  ['outils','Mes outils de développement','4/5'],
  ['html-css','Ma première page HTML et CSS','6/5'],
  ['powershell','Automatiser avec PowerShell','1/1'],
  ['claude','Mon portfolio avec Claude','4/5'],
  ['fleurs','L’IA voit-elle vraiment ?','5/6'],
  ['linux','Ma première machine Linux','5/6'],
  ['pme','Une IA locale en entreprise','6/5'],
  ['glpi','Gérer un parc avec GLPI','6/5'],
  ['wannacry','Étude de WannaCry','1/1'],
  ['ptitpilot','P’titPilot, une start-up en une semaine','6/5']
]
const pins=new Map()
const summary=$('#synthese'),filter=$('#skill-filter'),rows=$('#skills-table tbody')
const skillLabels=['','Patrimoine informatique','Incidents et assistance','Présence en ligne','Mode projet','Mise à disposition','Développement professionnel']
// Les codes, les dates et les coches proviennent directement des fiches de TP.
skills.forEach((name,id)=>{
  if(!id)return
  const code='C1.'+id
  const head=document.createElement('th')
  head.scope='col'
  head.title=name
  head.setAttribute('aria-label',code+' · '+name)
  head.innerHTML='<b>'+code+'</b><span>'+skillLabels[id]+'</span>'
  $('#skills-table thead tr').append(head)
  filter.add(new Option(code+' · '+name,id))
  const key=document.createElement('div')
  key.innerHTML='<dt>'+code+'</dt><dd>'+name+'</dd>'
  $('.skills-key dl').append(key)
})
function addSkillRow(pin,date,ids){
  const row=rows.insertRow()
  const label=document.createElement('th')
  label.scope='row'
  const open=document.createElement('button')
  open.type='button'
  open.setAttribute('aria-haspopup','dialog')
  open.setAttribute('aria-controls','fiche')
  open.title='Ouvrir la fiche · '+pin.title
  const photo=new Image()
  photo.alt=''
  photo.src=pin.src
  const text=document.createElement('span')
  text.textContent=pin.title
  const period=document.createElement('small')
  period.textContent=date
  text.append(period)
  open.append(photo,text)
  open.onclick=()=>showPin(pin,open)
  label.append(open)
  row.append(label)
  skills.forEach((name,id)=>{
    if(!id)return
    const cell=row.insertCell()
    if(!ids.includes(id))return
    cell.title='C1.'+id+' · '+name
    cell.innerHTML='<span class="tick"><svg aria-hidden="true" viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8l3 3 7-7"/></svg><span class="sr-only">Mobilisée</span></span>'
  })
}
const viewer=$('#fiche'),page=viewer.querySelector('.pin-page'),dismiss=viewer.querySelector('.dismiss')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let origin=null,transition=null
function makePin(board,{id,art,caption,title,meta,body,ratio}){
  const button=document.createElement('button')
  button.type='button'
  button.id=id
  button.className='pin'
  button.setAttribute('aria-haspopup','dialog')
  button.setAttribute('aria-controls','fiche')
  const src='vignettes/'+art+'.jpg'
  button.innerHTML='<span class="pin-art"><img alt="" loading="lazy" decoding="async" src="'+src+'"></span>'+
    '<span class="pin-caption">'+caption+'</span><span class="pin-meta">'+meta+'</span>'
  if(ratio)button.style.setProperty('--ratio',ratio)
  const pin={button,title,meta,body,src,watch:board.classList.contains('journal')}
  pins.set(id,pin)
  button.addEventListener('click',()=>showPin(pin))
  board.append(button)
}
projects.forEach(([date,title,description,ids],i)=>{
  const [art,caption,ratio]=covers[i]
  const body=document.createElement('div')
  body.className='detail'
  body.innerHTML='<p>'+description+'</p><h3>Compétence'+(ids.length>1?'s mobilisées':' mobilisée')+'</h3><ul>'+
    ids.map(id=>'<li><strong>C1.'+id+'</strong> '+skills[id]+'</li>').join('')+'</ul>'
  if(art==='claude')body.innerHTML+='<div class="docs"><a href="https://maiwenn-jousset-carnet-slam.celestialmeadow66.chatgpt.site/">Découvrir ma première version</a></div>'
  if(art==='ptitpilot')body.innerHTML+='<div class="docs"><a href="'+repo+'blob/main/brief.md">Brief</a><a href="'+repo+'blob/main/plan.md">Plan de travail</a><a href="'+repo+'tree/main/preuves">Preuves</a></div>'
  if(art==='wannacry')body.innerHTML+='<div class="docs"><a href="#comparaison">Retrouver cette comparaison dans ma veille</a></div>'
  const id='tp-'+art
  makePin($('#list'),{id,art,caption,title,meta:date,body,ratio})
  addSkillRow(pins.get(id),date,ids)
})
function filterSummary(){
  const active=Number(filter.value)
  let count=0
  projects.forEach((project,i)=>{
    const visible=!active||project[3].includes(active)
    rows.rows[i].hidden=!visible
    if(visible)count++
  })
  for(const row of $('#skills-table').rows){
    for(const cell of row.cells)cell.classList.toggle('selected',!!active&&cell.cellIndex===active)
  }
  $('#skill-count').textContent=count+' réalisation'+(count===1?'':'s')
  $('.skills-scroll').scrollTop=0
}
filter.onchange=filterSummary
let summaryOrigin
function openSummary(button){
  summaryOrigin=button.closest('#menu')?$('#toggle'):button
  filter.value=''
  filterSummary()
  summary.showModal()
  document.documentElement.classList.add('reading')
  $('.skills-scroll').scrollTop=0
}
function closeSummary(){
  summary.close()
  document.documentElement.classList.remove('reading')
  summaryOrigin?.focus({preventScroll:true})
}
document.querySelectorAll('.open-skills').forEach(button=>button.onclick=()=>openSummary(button))
$('#synthese .dismiss').onclick=closeSummary
summary.oncancel=e=>{e.preventDefault();closeSummary()}
summary.onclick=e=>{
  if(e.target!==summary)return
  const r=summary.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeSummary()
}
// Pour l'impression, la synthèse tient sur une feuille et reprend toutes les lignes.
$('#skills-print').onclick=()=>{
  const sheet=document.createElement('section')
  sheet.id='skills-paper'
  sheet.hidden=true
  sheet.innerHTML='<p>Maïwenn Jousset · BTS SIO SLAM · Épreuve E5</p><h2>Tableau des compétences</h2>'
  sheet.append($('#skills-table').cloneNode(true),$('.skills-key').cloneNode(true))
  sheet.querySelector('table').removeAttribute('id')
  sheet.querySelectorAll('tr').forEach(row=>row.hidden=false)
  sheet.querySelectorAll('.selected').forEach(cell=>cell.classList.remove('selected'))
  document.body.append(sheet)
  window.addEventListener('afterprint',()=>sheet.remove(),{once:true})
  window.print()
}
document.querySelectorAll('.journal .entry').forEach(entry=>{
  const id=entry.id,board=entry.parentElement
  const title=entry.querySelector('header span').textContent
  const meta=entry.querySelector('header small').innerHTML
  const body=entry.querySelector('.note')
  entry.remove()
  makePin(board,{id,art:id,caption:title,title,meta,body})
})

// Chaque photo occupe la hauteur de son image et de sa légende.
// La grille conserve l'ordre chronologique dans le DOM et au clavier.
const pack=new ResizeObserver(entries=>{
  for(const entry of entries){
    const h=entry.borderBoxSize?.[0]?.blockSize ?? entry.target.offsetHeight
    entry.target.style.gridRowEnd='span '+Math.ceil(h)
  }
})
$('#list').querySelectorAll('button').forEach(button=>pack.observe(button))
$('#list').classList.add('packed')

function showPin(pin,trigger=pin.button){
  const opening=!viewer.open
  transition?.cancel()
  if(opening)origin=trigger
  viewer.classList.toggle('night',pin.watch)
  $('#fiche-image').src=pin.src
  $('#fiche-titre').textContent=pin.title
  $('#fiche-meta').innerHTML=pin.meta
  $('#fiche-texte').replaceChildren(pin.body)
  if(opening){
    viewer.showModal()
    document.documentElement.classList.add('reading')
  }
  page.scrollTop=0
  dismiss.focus({preventScroll:true})
  if(reduced.matches)return
  if(opening){
    const a=(origin.querySelector('.pin-art')||origin).getBoundingClientRect()
    const b=viewer.getBoundingClientRect()
    const x=a.left+a.width/2-b.left-b.width/2,y=a.top+a.height/2-b.top-b.height/2
    const scale=Math.min(.8,Math.max(.24,a.width/b.width))
    const visible=a.bottom>0&&a.top<innerHeight
    const from=visible?'translate('+x+'px,'+y+'px) scale('+scale+')':'scale(.94)'
    transition=viewer.animate([{transform:from,opacity:.35},{transform:'none',opacity:1}],{duration:330,easing:'cubic-bezier(.2,.82,.22,1)'})
  }else{
    page.animate([{opacity:.25},{opacity:1}],{duration:220})
  }
}
function closePin(restore=true){
  if(!viewer.open)return
  transition?.cancel()
  if(!summary.open)document.documentElement.classList.remove('reading')
  viewer.close()
  if(restore)origin?.focus({preventScroll:true})
  origin=null
}
dismiss.onclick=()=>closePin()
viewer.addEventListener('cancel',e=>{e.preventDefault();closePin()})
viewer.addEventListener('click',e=>{
  if(e.target===viewer){
    const r=viewer.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePin()
  }
})
// Conserver les liens directs et passer du TP à sa veille sans déplacer la page.
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]')
  if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
  const pin=pins.get(a.hash.slice(1))
  if(pin){e.preventDefault();showPin(pin)}
  else if(viewer.open){
    closePin(false)
    if(summary.open)closeSummary()
  }
})
function followNote(){
  const pin=pins.get(location.hash.slice(1))
  if(pin){
    if(!viewer.open)pin.button.scrollIntoView({block:'center',behavior:'instant'})
    showPin(pin)
  }else if(viewer.open)closePin(false)
}
addEventListener('hashchange',followNote)
if(pins.has(location.hash.slice(1)))requestAnimationFrame(()=>requestAnimationFrame(followNote))
const menu=$('#menu'),toggle=$('#toggle')
function show(open){
  menu.hidden=!open
  toggle.setAttribute('aria-expanded',String(open))
  toggle.firstChild.textContent=open?'Fermer':'Menu'
}
toggle.onclick=()=>show(menu.hidden)
document.addEventListener('click',e=>{if(!toggle.contains(e.target))show(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){show(false);toggle.focus()}})
document.addEventListener('focusin',e=>{if(!$('#bar').contains(e.target))show(false)})
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const fabric=$('.fabric'),bar=$('#bar'),progress=$('#progress')
// L’accueil et les six chapitres suivent l’ordre du fil. Les deux sujets de veille partagent le même repère.
const reel=$('#reel'), where=$('#where')
const chapterLinks=[...reel.querySelectorAll('a')].map(dot=>({
  dot, section:$(dot.hash), item:menu.querySelector(':scope > a[href="'+dot.hash+'"]')
}))
let currentChapter=-1
function updateChapter(){
  const last=chapterLinks.length-1
  let index=last
  if(scrollY+innerHeight<document.documentElement.scrollHeight-4){
    while(index>0 && chapterLinks[index].section.getBoundingClientRect().top>innerHeight*.36)index--
  }
  if(index===currentChapter)return
  currentChapter=index
  const {dot,section}=chapterLinks[index]
  where.textContent=dot.dataset.short
  if(index){
    const number=document.createElement('b')
    number.textContent=String(index).padStart(2,'0')
    where.prepend(number,' ')
  }
  reel.style.setProperty('--pos',index/last)
  reel.classList.toggle('pale',section.id==='atelier')
  chapterLinks.forEach(({dot,item},i)=>{
    for(const link of [dot,item]){
      if(i===index)link.setAttribute('aria-current','location')
      else link.removeAttribute('aria-current')
    }
  })
}
const titleObserver=new IntersectionObserver(entries=>{
  for(const entry of entries)entry.target.classList.toggle('threaded',entry.isIntersecting)
},{threshold:.12})
document.querySelectorAll('.chapter').forEach(title=>titleObserver.observe(title))

function scrollPage(){
  updateChapter()
  bar.classList.toggle('solid',scrollY>42)
  progress.style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/(document.documentElement.scrollHeight-innerHeight)))+')'
  fabric.style.setProperty('--shift',(motion.matches?0:Math.min(innerHeight,scrollY)*.18)+'px')
}
scrollPage()
addEventListener('scroll',scrollPage,{passive:true})
addEventListener('resize',scrollPage)
new ResizeObserver(scrollPage).observe(document.body)
const io=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){entry.target.classList.remove('pending');io.unobserve(entry.target)}
}),{rootMargin:'0px 0px -5% 0px'})
document.querySelectorAll('.reveal').forEach(el=>{el.classList.add('pending');io.observe(el)})
const weaveObserver=new IntersectionObserver(entries=>{
  if(entries.some(entry=>entry.isIntersecting)){
    $('.weaver').classList.add('active')
    weaveObserver.disconnect()
  }
},{threshold:.32})
weaveObserver.observe($('.weaver'))

// Le tracé se termine sur la première ligne de code, même après redimensionnement.
const story=$('#parcours'), silk=$('#silk'), tip=$('#tip'), watcher=$('.watcher')
const stitches=$('.stitches'), lines=[...stitches.querySelectorAll('code')]
for(const line of lines){
  const content=document.createElement('span')
  content.append(...line.childNodes)
  line.append(content)
}
const clamp=n=>Math.min(1,Math.max(0,n))
const markers=[...story.querySelectorAll('.timeline i')]
const guide=$('#guide')
let stops=[],frame=0,lastPosition=null
function sizeThread(){
  const box=story.getBoundingClientRect()
  const w=box.width, mobile=matchMedia('(max-width:760px)').matches
  // Les nœuds suivent chaque intitulé, même si on ouvre plusieurs étapes.
  const points=markers.map(marker=>{
    const rect=marker.getBoundingClientRect()
    return {x:rect.left+rect.width/2-box.left,y:rect.top+rect.height/2-box.top}
  })
  const {x,y}=points[0],last=points.at(-1)
  const tx=stitches.offsetLeft,ty=stitches.offsetTop+lines[0].offsetHeight/2
  const gap=mobile?Math.min(x*.36,12):20
  const prefix=mobile?
    `M ${w*.92} -2 C ${w*.83} 74 ${x} 16 ${x} 117 L ${x} ${y}` :
    `M ${w*.93} -2
     C ${w*.82} 139 ${w*.15} 0 ${w*.09} ${y*.53}
     C ${w*.014} ${y*.99} ${x*.64} ${y*1.05} ${x*.56} ${y*.67}
     C ${x*.5} ${y*.41} ${x} ${y*.44} ${x} ${y}`
  silk.setAttribute('d',prefix)
  let length=silk.getTotalLength(), tail=''
  stops=[{at:0,length:0},{at:y,length}]
  for(let i=1;i<points.length;i++){
    const prev=points[i-1],p=points[i],dy=p.y-prev.y
    const bend=(i%2===0?1:-1)*gap
    tail+=` C ${x+bend} ${prev.y+dy*.39} ${x-bend} ${p.y-dy*.39} ${p.x} ${p.y}`
    silk.setAttribute('d',prefix+tail)
    stops.push({at:p.y,length:silk.getTotalLength()})
  }
  guide.setAttribute('d',`M ${x} ${y}`+tail)
  const end=mobile?
    ` C ${x} ${ty-5} ${w*.48} ${ty-56} ${w*.25} ${ty-59}
      C ${w*.13} ${ty-62} 0 ${ty} ${tx} ${ty}` :
    ` C ${x} ${last.y+95} ${tx*.32} ${ty-120} ${tx*.53} ${ty-36}
      Q ${tx*.61} ${ty} ${tx} ${ty}`
  silk.setAttribute('d',prefix+tail+end)
  length=silk.getTotalLength()
  stops.push({at:Math.max(last.y+105,ty),length})
  silk.style.strokeDasharray=length+' '+(length+2)
  lastPosition=null
  drawThread()
}
function drawThread(){
  frame=0
  const finish=stops.at(-1)
  const top=story.getBoundingClientRect().top
  const position=motion.matches?finish.at+90:Math.max(0,Math.min(finish.at+90,innerHeight*.72-top))
  if(position===lastPosition)return
  lastPosition=position
  const next=stops.findIndex(s=>s.at>=position)
  const b=next<0?stops.length-1:Math.max(1,next)
  const s=stops[b-1],e=stops[b]
  const distance=s.length+(e.length-s.length)*clamp((position-s.at)/(e.at-s.at))
  const end=silk.getPointAtLength(distance)
  silk.style.strokeDashoffset=finish.length-distance
  tip.setAttribute('cx',end.x)
  tip.setAttribute('cy',end.y)
  tip.style.opacity=clamp((finish.length-distance)/40)*clamp(distance/65)
  markers.forEach((marker,i)=>marker.parentElement.classList.toggle('lit',position>=stops[i+1].at-2))
  watcher.style.setProperty('--drift',(motion.matches?0:(clamp(position/finish.at)-.45)*42)+'px')
  lines.forEach((line,i)=>{
    const show=position>=finish.at+i*36
    line.style.setProperty('--length',show?1:0)
    line.style.setProperty('--shine',show?0:1)
    line.style.setProperty('--ink-level',show?1:0)
  })
}
function scheduleThread(){if(!frame)frame=requestAnimationFrame(drawThread)}
new ResizeObserver(sizeThread).observe(story)
story.addEventListener('toggle',sizeThread,true)
motion.addEventListener('change',()=>{scrollPage();sizeThread()})
addEventListener('scroll',scheduleThread,{passive:true})
addEventListener('resize',scheduleThread)
sizeThread()
const cells=[],heart=['000000000000000','000111000111000','001111101111100','011111111111110','011111111111110','001111111111100','000111111111000','000011111110000','000001111100000','000000111000000','000000010000000','000000000000000'].join('')
function paint(btn,on){btn.setAttribute('aria-pressed',String(on))}
for(let i=0;i<heart.length;i++){
  const b=document.createElement('button')
  b.setAttribute('aria-label','Rang '+(Math.floor(i/15)+1)+', maille '+(i%15+1))
  b.tabIndex=i? -1:0
  b.onclick=()=>paint(b,b.getAttribute('aria-pressed')!=='true')
  b.onfocus=()=>{cells.forEach(cell=>cell.tabIndex=cell===b?0:-1)}
  b.onkeydown=e=>{
    const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-15,ArrowDown:15}[e.key]
    if(d){e.preventDefault();cells[i+d]?.focus()}
  }
  cells.push(b)
  $('#grid').append(b)
}
function motif(animate=false){
  cells.forEach((b,i)=>{
    paint(b,heart[i]==='1')
    if(animate&&heart[i]==='1'&&!motion.matches)b.animate([{opacity:0},{opacity:1}],{duration:300,delay:Math.floor(i/15)*85,fill:'backwards'})
  })
}
motif()
$('#reset').onclick=()=>motif(true)
$('#clear').onclick=()=>cells.forEach(b=>paint(b,false))
$('#secret').onclick=()=>{
  location.hash='atelier'
  $('#atelier').scrollIntoView()
  clearTimeout(window.stitch)
  window.stitch=setTimeout(()=>{if(!motion.matches)cells.forEach((b,i)=>{if(b.getAttribute('aria-pressed')==='true')b.animate([{filter:'brightness(1)'},{filter:'brightness(1.7)'},{filter:'brightness(1)'}],{duration:750,delay:Math.floor(i/15)*75})})},700)
}

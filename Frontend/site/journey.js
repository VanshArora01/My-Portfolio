// The scroll track holds native snap points. The fixed stage moves independently in 3D.
setupExhibits()
const stops=[
  ['home','Vansh Arora','Somewhere between a bug and a breakthrough.'],
  ['about','Build notes','A notebook full of loose ends.'],
  ['origin','The first commit','It started with a problem I kept running into.'],
  ['awards','Field notes','Two hackathons. Two wins.'],
  ['work','DevOS','01 / 04   Pick up where you left off.'],
  ['khudkojano','KhudKoJano','02 / 04   A reading in the cards.'],
  ['response','Response HQ','03 / 04   From one dispatcher to every screen.'],
  ['eco','EcoExchange AI','04 / 04   A different view of industry.'],
  ['archive','Project index','Nine builds, all in one place.'],
  ['tools','Toolbox','Every key has a story.'],
  ['contact','Contact','Got something in mind?']
]
const lastStop=stops.length-1
const route=$('#route'), scenes=$$('.scene'), stage=$('.stage'), desk=$('.desk'), book=$('.notebook')
const chapter=i=>i===2||i===3?'about':stops[i][0]
const sceneAt=i=>document.getElementById(chapter(i))
const nav=$$('nav a')
route.innerHTML='<div></div>'.repeat(stops.length)
$('.map-grid').innerHTML=stops.map(([,name],i)=>`<button data-stop="${i}"><small>${String(i+1).padStart(2,'0')}</small> ${name}<span>↗</span></button>`).join('')
const stepHeight=()=>route.firstChild.offsetHeight
const limit=n=>Math.max(0,Math.min(n,lastStop))
let active=-1, position=0, target=0, frame=0, priorTime=0, jump=null
function select(i){
  active=i
  const current=nav.find(a=>a.hash==='#'+(i>=4&&i<8?'work':chapter(i)))
  for(const link of nav){
    if(link===current) link.setAttribute('aria-current','location')
    else link.removeAttribute('aria-current')
  }
  $('#selection').style.transform=`translateX(${current.offsetLeft}px)`
  $('#selection').style.width=current.offsetWidth+'px'
  $('#comment').textContent=stops[i][2]
  $$('.map-grid button').forEach((b,n)=>b.classList.toggle('here',n===i))
  for(const el of scenes)el.inert=el!==sceneAt(i)
  $('.turn').textContent=i===1?'Open notes →':i===2?'Field notes →':'To projects →'
  $('.book-link').tabIndex=i===3?0:-1
}
function notebook(t){
  const flip=ease(t-1), page=ease(t-2), phone=small.matches && innerHeight>innerWidth
  const dx=phone ? -25+flip*50-page*50 : -24*(1-flip)+flip*(1-2*page)*9
  const size=phone?1:.98+.06*flip+.035*page
  set(book,'camera',`translate3d(${dx}%,${-2*flip}%,0) rotateX(${phone?0:22*(1-flip)+3}deg) rotateZ(${phone?0:8-11*flip+page*5}deg) scale(${size})`)
  set(book,'fold',-179*flip+'deg')
  set(book,'unfold',179-177*flip+'deg')
  set(book,'peek',flip)
  set(book,'award',page)
  set(desk,'stickers',flip)
  set(desk,'drift',((1-page)*32-16)+'px')
  $('.cover').style.opacity=flip>.52?'0':'1'
}
function place(el,x,y,scale,spin,opacity,travel,layer){
  el.style.visibility='visible'
  el.style.zIndex=layer
  el.style.opacity=opacity
  el.style.transform=`translate3d(${x}%,${y}%,0) scale(${scale}) rotate(${spin}deg)`
  set(el,'travel',travel)
  set(el,'rise',1-Math.abs(travel))
}
function paint(from,to,f){
  const a=sceneAt(from),b=sceneAt(to)
  const index=f<.5?from:to
  if(active!==index)select(index)
  for(const el of scenes){
    if(el===a || el===b || el.style.visibility==='hidden')continue
    el.style.visibility='hidden'
    el.style.transform='translate3d(130%,0,0)'
  }
  if(a===desk.parentElement || b===desk.parentElement)notebook(from+(to-from)*f)
  const dir=to>from?1:-1
  if(a===b){
    place(a,0,0,1,0,1,0,1)
  }else if(Math.abs(to-from)>1){
    place(a,-15*f*dir,0,1-.13*f,dir*f*-4,1-f,-f,1)
    place(b,(1-f)*100*dir,0,1,0,1,1-f,2)
  }else if(from===3 || from===8){
    // Push through the notebook, then pull back to reveal the physical keyboard.
    place(a,0,-4*f,1+1.2*f,7*f,1-ease(f*1.45),-f,1)
    place(b,0,(1-f)*43,.54+.46*f,-9*(1-f),ease(f*1.5),1-f,2)
  }else if(from===5){
    place(a,0,-100*f,1,0,1,-f,1)
    place(b,0,99.9*(1-f),1,0,1,1-f,2)
  }else{
    const side=(from===6 || from===7)?-1:1
    place(a,-100*f*side,0,1,0,1,-f*side,1)
    place(b,99.9*(1-f)*side,0,1,0,1,(1-f)*side,2)
  }
  const fraction=(from+(to-from)*f)/lastStop
  $('#progress').style.transform='scaleX('+fraction+')'
  $('#percent').textContent=Math.round(100*fraction)+'%'
}
function tick(now){
  frame=0
  const dt=Math.min(48,now-priorTime)
  priorTime=now
  if(reduceMotion.matches){
    jump=null;position=Math.round(target)
  }else if(jump){
    const t=clamp((now-jump.time)/600)
    if(t<1){
      paint(jump.from,jump.to,1-(1-t)**3.2)
      schedule()
      return
    }
    position=jump.to;jump=null
  }else{
    position+=(target-position)*(1-Math.exp(-dt/100))
    if(Math.abs(position-target)<.001)position=target
  }
  const i=Math.floor(position)
  paint(i,Math.ceil(position),position-i)
  if(!reduceMotion.matches && target!==position)schedule()
}
function schedule(){if(!frame)frame=requestAnimationFrame(tick)}
function go(n,record=true,instant=false){
  n=limit(n)
  $('dialog[open]')?.close()
  const from=active
  if(record && location.hash!=='#'+stops[n][0])history.pushState(null,'','#'+stops[n][0])
  jump=(!instant && Math.abs(from-n)>1 && sceneAt(n)!==sceneAt(from))?{from,to:n,time:performance.now()}:null
  target=n
  if(instant){position=n;paint(n,n,0)}
  window.scrollTo({top:n*stepHeight(),behavior:'instant'})
  schedule()
}
function readHash(){
  const routeName=location.hash.slice(1)
  const n=stops.findIndex(([id])=>id===routeName)
  return n<0?0:n
}
history.scrollRestoration='manual'
window.addEventListener('scroll',()=>{
  let value=limit(scrollY/stepHeight())
  if(Math.abs(value-Math.round(value))<.005)value=Math.round(value)
  if(jump && Math.abs(jump.to-value)>.01){jump=null;position=active}
  target=value
  schedule()
},{passive:true})
window.addEventListener('hashchange',()=>go(readHash(),false))
window.addEventListener('motionchange',schedule)
window.addEventListener('resize',()=>{go(active,false,true);select(active)})
document.fonts.ready.then(()=>select(active))
document.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.defaultPrevented)return
  const item=e.target.closest('a[href^="#"],[data-stop]')
  if(!item)return
  const i=item.dataset.stop!==undefined?+item.dataset.stop:stops.findIndex(([id])=>item.hash==='#'+id)
  if(i<0)return
  e.preventDefault()
  go(i)
})
$('.turn').onclick=()=>go(active+1)
document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||$('dialog[open]'))return
  const step=['ArrowRight','ArrowDown','PageDown'].includes(e.key)?1:['ArrowLeft','ArrowUp','PageUp'].includes(e.key)?-1:0
  if(step || ['Home','End'].includes(e.key)){
    e.preventDefault()
    if(!e.repeat)go(step?Math.round(target)+step:e.key==='Home'?0:lastStop)
  }
})
let swipe
document.addEventListener('touchstart',e=>{
  swipe=e.touches.length===1&&!e.target.closest('dialog,#portrait,#eco .model')?e.touches[0]:null
},{passive:true})
document.addEventListener('touchend',e=>{
  if(!swipe)return
  const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY
  if(Math.abs(dx)>54 && Math.abs(dx)>Math.abs(dy)*2)go(active-Math.sign(dx))
  swipe=null
},{passive:true})
go(readHash(),false,true)

const cursor=$('.cursor')
window.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||reduceMotion.matches)return
  const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5
  cursor.style.opacity=e.target.closest('dialog')?0:1
  cursor.style.scale=e.target.closest('button,a')?'1.25':'1'
  cursor.style.transformOrigin='center'
  cursor.style.translate=`${e.clientX}px ${e.clientY}px`
  if(active===0){
    set(stage,'mx',x*35+'px');set(stage,'my',y*26+'px')
    set(stage,'rx',y*-9+'deg');set(stage,'ry',x*10+'deg')
  }else if(active<=3){
    set(desk,'lx',(x+.5)*100+'%');set(desk,'ly',(y+.5)*100+'%')
  }else if(active<=7){
    const obj=sceneAt(active).querySelector('.object')
    set(obj,'tilt',x*12+'deg');set(obj,'pitch',y*-10+'deg')
  }else if(active===9)set($('.console'),'spin',x*10+'deg')
},{passive:true})
document.documentElement.addEventListener('pointerleave',()=>cursor.style.opacity=0)

// A draggable, two-sided identity card hangs from the top of the frame.
const badge=$('.credential'),holder=$('.pass-holder')
const source=$('#orbit svg').cloneNode(true)
source.querySelectorAll('[id]').forEach(node=>{
  const old=node.id
  node.id='pass-'+old
  for(const part of source.querySelectorAll('[fill],[stroke],[clip-path],[href]')){
    for(const attr of part.attributes)if(attr.value.includes('#'+old))attr.value=attr.value.replace('#'+old,'#pass-'+old)
  }
})
$('#badge-art').append(source)
let pull,dragged
badge.onpointerdown=e=>{
  badge.setPointerCapture(e.pointerId)
  pull=e.clientX;dragged=false
  holder.classList.add('held')
}
badge.onpointermove=e=>{
  if(pull==null)return
  const dist=e.clientX-pull
  if(Math.abs(dist)>6)dragged=true
  set(holder,'swing',Math.max(-25,Math.min(25,-dist*.15))+'deg')
}
badge.onpointercancel=badge.onpointerup=()=>{
  pull=null;holder.classList.remove('held');set(holder,'swing','0deg')
}
badge.onclick=e=>{
  if(e.detail && dragged)return
  badge.setAttribute('aria-pressed',badge.getAttribute('aria-pressed')!=='true')
}


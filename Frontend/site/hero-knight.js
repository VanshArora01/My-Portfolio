// The moving aperture and the still image share the rider's coordinate system.
// Only opaque pixels of the avatar can reveal the second layer.
const heroKnight=(()=>{
  const surface=$('.portrait-window'),rider=$('.rider'),ink=$('.secret i')
  const mask=document.createElement('canvas')
  mask.width=225;mask.height=210
  let pixels,enabled=true,open=false,frame=0,phase=0,last=0,radius=0
  let x=.28,y=.13,detail=-1,held=false
  function silhouette(){
    if(!rider.naturalWidth)return
    const ctx=mask.getContext('2d')
    ctx.drawImage(rider,0,0,225,210)
    pixels=ctx.getImageData(0,0,225,210).data
  }
  if(rider.complete)silhouette()
  else rider.addEventListener('load',silhouette,{once:true})
  function next(){if(!frame)frame=requestAnimationFrame(draw)}
  function draw(now){
    frame=0
    const dt=Math.min(55,now-last)
    last=now
    const rest=reduceMotion.matches
    radius+=(Number(open)-radius)*(rest?1:1-Math.exp(-dt/(open?82:53)))
    if(Math.abs(Number(open)-radius)<.004)radius=Number(open)
    if(!radius){
      surface.classList.remove('revealing')
      return
    }
    if(!rest)phase+=dt*.0016
    const pts=[]
    for(let i=0;i<76;i++){
      const a=i*Math.PI/38
      const r=radius*.16*(1+.095*Math.cos(2*a+phase)+.12*Math.sin(3*a-1.37*phase)
        +.057*Math.cos(5*a+1.81*phase)+.025*Math.sin(7*a-2.26*phase))
      pts.push(((x+Math.cos(a)*r)*100).toFixed(2)+'% '+((y+Math.sin(a)*r*900/840)*100).toFixed(2)+'%')
    }
    ink.style.clipPath='polygon('+pts.join(',')+')'
    surface.classList.add('revealing')
    if(!rest && !document.hidden)next()
  }
  function show(value){
    open=value
    surface.setAttribute('aria-pressed',String(open))
    next()
  }
  function clear(){
    held=false;detail=-1
    if(open||radius)show(false)
  }
  function spot(e){
    if(!enabled||!e.isPrimary||surface.closest('.scene').inert)return
    const rect=surface.getBoundingClientRect()
    const u=(e.clientX-rect.left)/rect.width,v=(e.clientY-rect.top)/rect.height
    if(u<0||u>=1||v<0||v>=1||(pixels&&pixels[4*(Math.floor(v*210)*225+Math.floor(u*225))+3]<30)){
      if(open)show(false)
      return
    }
    x=u;y=v;detail=-1
    if(!open)show(true)
    else if(reduceMotion.matches)next()
  }
  surface.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')spot(e)})
  surface.addEventListener('pointerdown',e=>{held=true;spot(e)})
  surface.addEventListener('pointermove',e=>{if(held||e.pointerType!=='touch')spot(e)})
  surface.addEventListener('pointerup',e=>{held=false;spot(e)})
  surface.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')clear()})
  surface.addEventListener('pointercancel',clear)
  surface.addEventListener('click',e=>{
    if(e.detail!==0||!enabled)return
    const spots=[[.28,.13],[.41,.36],[.27,.51]]
    if(++detail===spots.length){clear();return}
    ;[x,y]=spots[detail]
    show(true)
  })
  surface.addEventListener('keydown',e=>{if(e.key==='Escape')clear()})
  document.addEventListener('pointerdown',e=>{if(!surface.contains(e.target))clear()},{passive:true})
  surface.addEventListener('blur',clear)
  window.addEventListener('blur',clear)
  window.addEventListener('motionchange',next)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();else next()})
  return t=>{
    enabled=t<.17
    if(!enabled&&open)clear()
  }
})()

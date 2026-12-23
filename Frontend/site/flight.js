// The paper plane's origin is the fold at (29,30) in the original stamp.
// Sample the last loop once in CSS pixels, including the postmark's rotation.
const guideFlight=(()=>{
  const plane=$('#paper-plane'), trail=$('#vapor'), curve=$('#landing-curve'), overlay=$('#air-route')
  const length=curve.getTotalLength()
  const span=96
  const loop=Array.from({length:span+1},(_,i)=>curve.getPointAtLength(length*i/span))
  const mix=(a,b,t)=>a+(b-a)*t
  const lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
  const rad=Math.PI/180
  const narrow=matchMedia('(max-aspect-ratio: 1/1)')
  let legs=[],landing=[],landingScale=1,landingAngle=0,size=1,w,h
  let startLoop
  // At each stop the plane comes to rest in open space around the scene.
  // Tangents are shared by incoming and outgoing curves, even on reversal.
  function layout(){
    w=overlay.clientWidth;h=overlay.clientHeight
    const m=curve.getScreenCTM()
    if(!m||!w||!h)return
    landingScale=Math.hypot(m.a,m.b)*1.14
    landingAngle=Math.atan2(m.b,m.a)-10*rad
    landing=loop.map(p=>[m.a*p.x+m.c*p.y+m.e,m.b*p.x+m.d*p.y+m.f])
    const phone=narrow.matches
    const points=phone?[
      [.13,.72,-32],[.89,.28,-65],[.12,.27,55],[.88,.24,-48],
      [.10,.22,-64],[.89,.18,52],[.88,.46,102],[.12,.27,-65],
      [.90,.13,-40],[.08,.41,68],[.93,.31,-62]
    ]:[
      [.32,.84,-40],[.90,.25,45],[.08,.76,-79],[.91,.24,75],
      [.94,.74,140],[.057,.19,-60],[.93,.24,68],[.94,.78,144],
      [.047,.81,-90],[.923,.22,73],[.936,.76,145]
    ]
    const stops=points.map(([u,v,a])=>[u*w,v*h,a*rad])
    const a=landing[0],b=landing[1]
    stops.push([a[0],a[1],Math.atan2(b[1]-a[1],b[0]-a[0])])
    startLoop=stops.length-2+.59
    legs=stops.slice(1).map((end,i)=>{
      const start=stops[i]
      const reach=Math.min(w*.4,h*.43,Math.hypot(end[0]-start[0],end[1]-start[1])*.62)
      // Shorten the entire handle at the viewport edge, keeping its bearing.
      const handle=(p,sign)=>{
        const dx=Math.cos(p[2])*sign,dy=Math.sin(p[2])*sign
        const rx=((dx<0 ? .026 : .974)*w-p[0])/dx
        const ry=((dy<0 ? .076 : .90)*h-p[1])/dy
        const distance=Math.max(1,Math.min(reach,rx,ry))
        return [p[0]+dx*distance,p[1]+dy*distance]
      }
      return [start,handle(start,1),handle(end,-1),end]
    })
    size=Math.min(79,Math.max(38,Math.min(w,h)*.093))/111
  }
  function point(t){
    if(t>=startLoop){
      const u=clamp((t-startLoop)/(legs.length-startLoop))*span
      const i=Math.min(span-1,Math.floor(u))
      return lerp(landing[i],landing[i+1],u-i)
    }
    const i=Math.max(0,Math.floor(t))
    const [a,b,c,d]=legs[i]
    const u=clamp((t-i)/(i===legs.length-1 ? .59 : 1))
    const v=1-u
    return [0,1].map(j=>v*v*v*a[j]+3*v*v*u*b[j]+3*v*u*u*c[j]+u*u*u*d[j])
  }
  function paint(t){
    if(!legs.length)return
    const end=legs.length,rest=reduceMotion.matches
    const shown=rest?Number(t===end):ease(t/.10)
    overlay.style.opacity=shown
    if(!shown)return
    const i=Math.min(end-1,Math.floor(t)),u=t-i
    // The landing begins while Contact moves into view and ends as the camera settles.
    const p=i+(i===end-1?ease(u/.95):mix(u,ease(u),.52))
    const here=point(p),before=point(Math.max(0,p-.001)),after=point(Math.min(end,p+.001))
    const finish=ease((p-startLoop)/(end-startLoop))
    const heading=Math.atan2(after[1]-before[1],after[0]-before[0])
    const natural=heading+Math.atan2(30,82)
    const delta=landingAngle-natural
    const angle=natural+Math.atan2(Math.sin(delta),Math.cos(delta))*ease((finish-.79)/.21)
    const bank=Math.sin(u*Math.PI)**2
    const scale=mix(size*(.82+.36*bank),landingScale,finish)
    plane.setAttribute('transform','translate('+here.join(' ')+') rotate('+(angle/rad)+') scale('+scale+' '+scale*(1-.23*bank*(1-finish))+')')
    const from=p<startLoop?Math.max(0,p-.29):startLoop-.29*(1-ease((p-startLoop)/.14))
    const count=p>=startLoop?span:34
    let path=''
    for(let j=0;j<=count;j++){
      const [x,y]=point(mix(from,p,j/count))
      path+=(j?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)
    }
    trail.setAttribute('d',path)
    trail.style.opacity=mix(.39+.38*bank,.88,finish)
    trail.style.strokeWidth=mix(1.65,Math.max(1.5,3*landingScale),finish)+'px'
  }
  layout()
  window.addEventListener('resize',layout)
  return paint
})()

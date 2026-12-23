// The landing page has a clean CSS sky. The route fades in behind it on departure.
const cosmos=(()=>{
  const canvas=$('#sky'),pen=canvas.getContext('2d')
  const cloud=new Image()
  cloud.src='./site/cumulus.png'
  // Feather the sprite once, before the travelling canvas scales it.
  const softCloud=document.createElement('canvas')
  cloud.onload=()=>{
    softCloud.width=cloud.naturalWidth
    softCloud.height=cloud.naturalHeight
    const ctx=softCloud.getContext('2d')
    ctx.drawImage(cloud,0,0)
    ctx.globalCompositeOperation='destination-in'
    ctx.scale(softCloud.width,softCloud.height)
    const fade=ctx.createRadialGradient(.5,.5,.35,.5,.5,.5)
    fade.addColorStop(0,'black')
    fade.addColorStop(1,'transparent')
    ctx.fillStyle=fade
    ctx.fillRect(0,0,1,1)
    previous=-1
    if(typeof schedule==='function')schedule()
  }
  let w,h,previous=-1,lastOpacity=-1
  function size(){
    const scale=Math.min(1,1152/innerWidth,720/innerHeight)
    canvas.width=w=Math.round(innerWidth*scale)
    canvas.height=h=Math.round(innerHeight*scale)
    previous=-1
  }
  size()
  window.addEventListener('resize',size)
  // Polished four-point glints enter on alternating arcs during each crossing.
  function glint(x,y,r,angle){
    pen.save()
    pen.translate(x,y)
    pen.rotate(angle)
    pen.beginPath()
    pen.moveTo(0,-r)
    for(let i=0;i<4;i++){
      pen.quadraticCurveTo(r*.075,-r*.08,r,0)
      pen.rotate(Math.PI/2)
    }
    pen.closePath()
    const finish=pen.createLinearGradient(-r,-r,r,r)
    finish.addColorStop(0,'#c7f8ff')
    finish.addColorStop(.42,'#fff')
    finish.addColorStop(.62,'#d8ff74')
    finish.addColorStop(1,'#ffffff')
    pen.fillStyle=finish
    pen.fill()
    pen.restore()
  }
  return (t,camera)=>{
    if(previous===t && !camera.fly)return
    previous=t
    const blend=ease((t-.15)/.79)
    if(blend!==lastOpacity){lastOpacity=blend;canvas.style.opacity=blend}
    if(!blend)return
    const i=Math.floor(t)
    const u=w*(.5+.47*Math.sin(t*1.55)),v=h*(.43+.34*Math.sin(t*2.7))
    const wash=pen.createLinearGradient(0,0,w*.12,h)
    wash.addColorStop(0,'#115787')
    wash.addColorStop(.48,'#136a9d')
    wash.addColorStop(1,'#398cb5')
    pen.fillStyle=wash
    pen.fillRect(0,0,w,h)
    const grad=pen.createRadialGradient(u,v,0,u,v,Math.max(w,h)*.67)
    grad.addColorStop(0,'#5ebdfa99');grad.addColorStop(.5,'#469bd052');grad.addColorStop(1,'#57b6de00')
    pen.fillStyle=grad
    pen.fillRect(0,0,w,h)
    const pulse=camera.arc*(1-camera.fly)
    // Let the plane pass through the edges of the cloud bank on long crossings.
    if(cloud.naturalWidth){
      const span=Math.min(w*.64,h*1.06)
      const crossing=reduceMotion.matches?0:pulse
      const homeward=ease((t-(atlas.points.length-2))/.96)
      pen.globalAlpha=.17+.38*crossing+.25*homeward
      pen.drawImage(softCloud,-span*(.86-.19*crossing),h*(.14+.21*Math.sin(.88*t)),span,span*.48)
      pen.drawImage(softCloud,w-span*(.19+.21*crossing+.12*homeward),h*(.68+.13*Math.sin(1.35*t)),span,span*.48)
      pen.globalAlpha=1
    }
    if(pulse>.001&&!reduceMotion.matches){
      const phase=camera.distance-i
      const mirror=i%2?1:-1
      const r=Math.min(w,h)*.046
      pen.globalAlpha=pulse*.86
      glint(w*(.5+mirror*(.61-.26*pulse)),h*(.85-phase*.64),r,phase*1.6)
      glint(w*(.5-mirror*(.57-.22*pulse)),h*(.06+phase*.56),r*.63,-phase*2.2)
      glint(w*(.5-mirror*(.59-.18*pulse)),h*(.14+phase*.56),r*.21,phase*2)
    }
    pen.globalAlpha=1
    // Follow the same map coordinates and camera roll as the scene landmarks.
    const tone=opacity=>'rgba(195,242,255,'+opacity+')'
    const glow=Math.max(camera.arc,camera.fly)
    const start=Math.max(0,Math.floor(camera.distance-4)*32)
    const end=Math.min(atlas.track.length-1,Math.ceil(camera.distance+4)*32)
    pen.save()
    pen.translate(w/2,h/2)
    pen.beginPath()
    for(let n=start;n<=end;n++){
      const [x,y]=atlas.project(atlas.track[n],camera,w,h)
      if(n===start)pen.moveTo(x,y)
      else pen.lineTo(x,y)
    }
    pen.strokeStyle=tone(.06+.085*glow)
    pen.lineWidth=5+7*glow
    pen.stroke()
    pen.lineWidth=1.2
    pen.strokeStyle=tone(.18+.65*glow)
    pen.stroke()
    // Skip heavy dashed stroke rasterization during high-speed multi-stop jumps.
    if(camera.fly<.25){
      pen.setLineDash([1,10])
      pen.lineWidth=3
      pen.strokeStyle='rgba(237,255,175,'+(.17+.52*glow)+')'
      pen.stroke()
      pen.setLineDash([])
    }
    // Navigation buoys sit between landmarks, marking each bend.
    for(let n=start+16;n<end;n+=32){
      const [x,y]=atlas.project(atlas.track[n],camera,w,h)
      pen.beginPath()
      pen.arc(x,y,11,0,Math.PI*2)
      pen.lineWidth=1
      pen.strokeStyle=tone(.62)
      pen.stroke()
      pen.fillStyle='#e2ff59'
      pen.fillRect(x-2,y-2,4,4)
    }
    pen.restore()
  }
})()

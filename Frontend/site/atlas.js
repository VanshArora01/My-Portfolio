// Landmarks in viewport units. The route, small map and camera share this spline.
const atlas=(()=>{
  const points=[[0,0],[.025,1.01],[1.57,1.63],
    [2.28,3.69],[.13,4.45],[1.54,4.78],[3.55,5.58]]
  const end=points.length-1
  function at(t){
    const i=Math.min(end-1,Math.floor(t)), u=t-i
    const a=points[Math.max(i-1,0)],b=points[i],c=points[i+1],d=points[Math.min(i+2,end)]
    return b.map((x,k)=>{
      const delta=c[k]-x
      const start=i===1 && k===0?0:.5*(c[k]-a[k])
      const finish=i===0 && k===0?0:.5*(d[k]-x)
      return x+u*(start+u*(3*delta-2*start-finish+u*(start+finish-2*delta)))
    })
  }
  const track=Array.from({length:end*32+1},(_,j)=>at(j/32))
  const depths=[.06,.32,.22,.36,.29,.43]
  function view(t,fly=0,continuous=false){
    const i=Math.min(end-1,Math.floor(t))
    // During manual scrolling, linger briefly at each landmark before travelling.
    // During programmatic cinematic travel, sample the spline continuously without per-stop stutter.
    const start=i===0 ? .09 : .075
    const u=continuous ? (t-i) : ease((t-i-start)/(.925-start))
    const [x,y]=at(i+u)
    const arc=Math.sin(Math.PI*u)**2
    const scale=(1-arc*depths[i])*(1-.24*fly)
    const roll=(points[i+1][0]-points[i][0])*arc*.048
    return {x,y,arc,scale,roll,distance:i+u,fly}
  }
  function project([x,y],camera,w,h){
    const a=(x-camera.x)*w*camera.scale,b=(y-camera.y)*h*camera.scale
    const c=Math.cos(camera.roll),s=Math.sin(camera.roll)
    return [a*c-b*s,b*c+a*s]
  }
  function map(){
    const pair=([x,y])=>[32+x*82,32+y*68]
    return `<svg viewBox="0 0 380 480" fill="none"><path d="M${track.map(p=>pair(p).join(',')).join(' ')}" stroke="currentColor" stroke-width="2" stroke-dasharray="4 5"/>
      ${points.map((p,i)=>`<g data-stop="${i}" transform="translate(${pair(p)})"><circle r="19"/><text y="5" text-anchor="middle">${String(i+1).padStart(2,'0')}</text></g>`).join('')}
    </svg>`
  }
  return {view,points,project,track,map,at}
})()

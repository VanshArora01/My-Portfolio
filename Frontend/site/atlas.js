// Landmarks in viewport units. The route, small map and camera share this spline.
const atlas=(()=>{
  const points=[[0,0],[.08,1.27],[1.31,1.59],[2.57,1.08],[3.74,1.95],
    [3.61,3.25],[2.28,3.69],[1.07,3.25],[.13,4.45],[1.54,4.78],[2.08,6.04],[3.55,5.58]]
  const end=points.length-1
  function at(t){
    const i=Math.min(end-1,Math.floor(t)), u=t-i
    const a=points[Math.max(i-1,0)],b=points[i],c=points[i+1],d=points[Math.min(i+2,end)]
    return b.map((x,k)=>{
      const delta=c[k]-x,start=.5*(c[k]-a[k]),finish=.5*(d[k]-x)
      return x+u*(start+u*(3*delta-2*start-finish+u*(start+finish-2*delta)))
    })
  }
  const track=Array.from({length:end*32+1},(_,j)=>at(j/32))
  const depths=[.19,.32,.23,.39,.22,.33,.17,.36,.29,.43,.26]
  function view(t,fly=0){
    const i=Math.min(end-1,Math.floor(t))
    // The first few inches reveal objects before the camera begins to travel.
    const start=i===0 ? .175 : .075
    const u=ease((t-i-start)/(.925-start))
    const [x,y]=at(i+u)
    const arc=Math.sin(Math.PI*u)**2
    const scale=(1-arc*depths[i])*(1-.6*fly)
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

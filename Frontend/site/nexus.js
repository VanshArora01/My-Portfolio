// A closed sweep with three related profiles. The centreline and its tangent
// interpolate together, so the chrome reflections follow the changing geometry.
const nexusSculpture=(()=>{
  const canvas=$('#knot'),scene=$('#nexus'),choices=$$('.service-picker button')
  const notes=[
    'I turn a business process into a web app, from the first customer form to payment and delivery.',
    'An enquiry lands in your inbox. AI extracts the details, suggests a reply and leaves the final call to your team.',
    'Give each lead a clear owner and a next step. I build a shared view of enquiries, conversations and follow-ups.'
  ]
  const metals=[[.89,1,.33],[.58,1,.87],[.82,.95,1]]
  const steps=224, sides=28, TAU=2*Math.PI
  const mesh=[]
  for(let i=0;i<steps;i++){
    const t=TAU*i/steps,c=Math.cos(t),s=Math.sin(t),a=Math.cos(2*t),b=Math.sin(2*t)
    const r=1.89+.86*Math.cos(3*t),f=1.97+.65*Math.sin(4*t)
    mesh.push([[r*a,r*b,1.08*Math.sin(3*t)],[2.52*c,1.52*b,1.1*s],[f*c,f*s,.94*Math.cos(4*t)]])
  }
  function hardware(gl){
    const vertex=[
      'attribute vec3 x0,x1,x2,t0,t1,t2;',
      'attribute vec2 section;',
      'uniform vec3 weights;',
      'uniform mat3 rotation;',
      'varying vec3 normal,point;',
      'void main(){',
      'vec3 p=x0*weights.x+x1*weights.y+x2*weights.z;',
      'vec3 tangent=normalize(t0*weights.x+t1*weights.y+t2*weights.z+vec3(.0001));',
      'vec3 b=normalize(cross(tangent,vec3(.001,.001,1.)));',
      'vec3 n=cross(b,tangent);',
      'vec3 radius=b*section.x*.52+n*section.y*.39;',
      'normal=rotation*normalize(b*section.x*.39+n*section.y*.52);',
      'point=rotation*(p+radius);',
      'gl_Position=vec4(point.xy/3.5,-point.z/6.,1.-point.z*.027);',
      '}'
    ].join('\n')
    const fragment=[
      'precision mediump float;',
      'uniform vec3 tint;',
      'varying vec3 normal,point;',
      'void main(){',
      'vec3 N=normalize(normal);',
      'vec3 V=normalize(vec3(-point.xy*.02,1.));',
      'vec3 R=reflect(-V,N);',
      'float horizon=R.y+.18*sin(R.x*3.4+point.y*.78)+.095*point.x;',
      'vec3 ink=vec3(.026,.09,.16);',
      'vec3 steel=mix(ink,tint*.9,smoothstep(-.28,.66,horizon));',
      'steel+=vec3(.14,.29,.35)*smoothstep(.6,1.,-horizon);',
      'steel=mix(steel,vec3(.92,1.,1.),1.-smoothstep(.01,.13,abs(horizon+.54)));',
      'steel=mix(steel,ink,.85*(1.-smoothstep(.01,.08,abs(horizon-.46))));',
      'steel+=vec3(.88,.98,1.)*pow(max(0.,dot(R,normalize(vec3(-.62,.64,.47)))),18.);',
      'steel+=tint*.74*pow(max(0.,dot(R,normalize(vec3(.66,-.3,.67)))),30.);',
      'float rim=pow(1.-clamp(dot(N,V),0.,1.),3.);',
      'steel=steel*(.84+.09*point.z)+rim*tint*.89;',
      'gl_FragColor=vec4(steel,1.);',
      '}'
    ].join('\n')
    const program=gl.createProgram()
    for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(type)
      gl.shaderSource(shader,src);gl.compileShader(shader);gl.attachShader(program,shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    const vertices=[],indices=[]
    mesh.forEach((row,i)=>{
      const tangents=row.map((_,k)=>mesh[(i+1)%steps][k].map((v,j)=>v-mesh[(i+steps-1)%steps][k][j]))
      const column=[...row.flat(),...tangents.flat()]
      for(let j=0;j<sides;j++){
        const phi=j*TAU/sides
        vertices.push(...column,Math.cos(phi),Math.sin(phi))
        const x=i*sides,y=((i+1)%steps)*sides,z=(j+1)%sides
        indices.push(x+j,y+j,y+z,x+j,y+z,x+z)
      }
    })
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW)
    ;['x0','x1','x2','t0','t1','t2','section'].forEach((name,i)=>{
      const loc=gl.getAttribLocation(program,name)
      gl.enableVertexAttribArray(loc)
      gl.vertexAttribPointer(loc,i===6?2:3,gl.FLOAT,false,80,i*12)
    })
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW)
    const rot=gl.getUniformLocation(program,'rotation'),mix=gl.getUniformLocation(program,'weights'),tint=gl.getUniformLocation(program,'tint')
    gl.enable(gl.DEPTH_TEST)
    return (matrix,weights,color)=>{
      gl.viewport(0,0,canvas.width,canvas.height)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      gl.uniformMatrix3fv(rot,false,matrix)
      gl.uniform3fv(mix,weights)
      gl.uniform3fv(tint,color)
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
    }
  }

  // Draw the same curves as shaded strips on machines without WebGL.
  function software(ctx){
    return (matrix,weights,color)=>{
      const scale=ctx.canvas.width/7
      ctx.setTransform(scale,0,0,-scale,scale*3.5,scale*3.5)
      ctx.clearRect(-4,-4,8,8)
      const p=mesh.map(row=>{
        const v=[0,1,2].map(j=>row.reduce((sum,r,i)=>sum+r[j]*weights[i],0))
        return [0,1,2].map(j=>v[0]*matrix[j]+v[1]*matrix[j+3]+v[2]*matrix[j+6])
      })
      const edge=p.map(([x,y,z],i)=>{
        const a=p[(i+1)%steps],b=p[(i+steps-1)%steps]
        const dx=a[0]-b[0],dy=a[1]-b[1],r=.49/(Math.hypot(dx,dy)||1)
        return [x-dy*r,y+dx*r,x+dy*r,y-dx*r,z]
      })
      const tint='rgb('+color.map(k=>Math.round(k*255)).join(',')+')'
      const order=Array.from({length:steps},(_,i)=>i).sort((a,b)=>p[a][2]-p[b][2])
      for(const i of order){
        const a=edge[i],b=edge[(i+1)%steps]
        const g=ctx.createLinearGradient(a[0],a[1],a[2],a[3])
        g.addColorStop(0,tint);g.addColorStop(.08,'#175677');g.addColorStop(.35,'#121e2e')
        g.addColorStop(.71,tint);g.addColorStop(.8,'white');g.addColorStop(1,'#278db2')
        ctx.fillStyle=ctx.strokeStyle=g
        ctx.lineWidth=.012
        ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(b[2],b[3]);ctx.lineTo(a[2],a[3])
        ctx.closePath();ctx.fill();ctx.stroke()
      }
    }
  }

  let draw,gl=null,current=0,weights=[1,0,0],inside=false,drag=null,spin=.2,tilt=-.23,yaw=.22
  let ticket=0,last=0,velocity=0
  function setup(){
    if(draw)return
    gl=canvas.getContext('webgl',{antialias:true,alpha:true,powerPreference:'low-power'})
    if(gl){
      try{draw=hardware(gl)}catch{
        // A canvas that has claimed a WebGL context cannot switch to 2D.
        const alternative=document.createElement('canvas')
        alternative.width=alternative.height=640
        alternative.className='knot-fallback'
        alternative.setAttribute('aria-hidden','true')
        canvas.after(alternative)
        gl=null
        draw=software(alternative.getContext('2d'))
      }
    }else draw=software(canvas.getContext('2d'))
  }
  function schedule(){
    if(inside&&!document.hidden&&!ticket)ticket=requestAnimationFrame(paint)
  }
  function paint(now){
    ticket=0
    if(!inside||document.hidden)return
    const still=reduceMotion.matches
    if(!still&&!drag&&now-last<(gl?25:48)){schedule();return}
    const dt=Math.min(64,now-last)
    last=now
    if(!drag&&!still){
      spin+=dt*(.00022+velocity)
      velocity*=Math.exp(-dt/400)
    }
    const f=still?1:1-Math.exp(-dt/200)
    weights=weights.map((value,i)=>value+(Number(i===current)-value)*f)
    const color=[0,1,2].map(j=>weights.reduce((sum,k,i)=>sum+k*metals[i][j],0))
    const a=yaw+.24*Math.sin(spin),b=tilt+.15*Math.sin(spin*1.4)
    const c=Math.cos(a),s=Math.sin(a),ct=Math.cos(b),st=Math.sin(b),v=Math.sin(spin),u=Math.cos(spin)
    const matrix=[u*c,v*c,-s, u*s*st-v*ct,v*s*st+u*ct,c*st, u*s*ct+v*st,v*s*ct-u*st,c*ct]
    draw(matrix,weights,color)
    if(!still&&!drag)schedule()
  }
  function pick(i){
    current=i
    choices.forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)))
    const description=$('#studio-example')
    description.textContent=notes[i]
    scene.style.setProperty('--metal','rgb('+metals[i].map(v=>Math.round(v*255)).join(',')+')')
    if(!reduceMotion.matches){
      velocity=.0017
      description.animate?.([{opacity:.2,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:320})
    }
    schedule()
  }
  choices.forEach((button,i)=>button.onclick=()=>pick(i))
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    drag={x:e.clientX,y:e.clientY,origin:e.clientX,turned:false,time:e.timeStamp}
    canvas.setPointerCapture(e.pointerId)
    velocity=0
  }
  canvas.onpointermove=e=>{
    if(!drag)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(Math.abs(e.clientX-drag.origin)>5||Math.abs(dy)>4)drag.turned=true
    yaw+=dx*.009
    tilt=Math.max(-1.35,Math.min(1.35,tilt+dy*.008))
    velocity=Math.max(-.004,Math.min(.004,dx*.002/Math.max(10,e.timeStamp-drag.time)))
    drag.x=e.clientX;drag.y=e.clientY;drag.time=e.timeStamp
    schedule()
  }
  canvas.onpointerup=e=>{
    if(!drag)return
    if(!drag.turned)pick((current+1)%3)
    drag=null;schedule()
  }
  canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null;schedule()}
  canvas.onkeydown=e=>{
    if(['Enter',' '].includes(e.key))pick((current+1)%3)
    else if(['ArrowLeft','ArrowRight'].includes(e.key))yaw+=e.key==='ArrowRight' ? .35 : -.35
    else return
    e.preventDefault()
    schedule()
  }
  canvas.onwebglcontextlost=e=>e.preventDefault()
  canvas.onwebglcontextrestored=()=>{if(gl){draw=hardware(gl);schedule()}}
  window.addEventListener('motionchange',schedule)
  document.addEventListener('visibilitychange',schedule)
  return visible=>{
    if(visible===inside)return
    inside=visible
    if(visible){
      setup()
      schedule()
    }else{
      cancelAnimationFrame(ticket);ticket=0;drag=null
    }
  }
})()

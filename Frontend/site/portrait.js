(() => {
  const canvas = document.querySelector('#portrait')
  const surface=canvas.closest('.portrait-window')
  // Reuse the projected mesh rather than treating the transparent canvas as a face.
  // Each horizontal strip holds the left and right extremes of the silhouette.
  const rows=128,lo=new Float32Array(rows),hi=new Float32Array(rows)
  surface.hitPortrait=(x,y)=>{
    const row=Math.floor(y*rows)
    if(row<0||row>=rows)return false
    for(let i=Math.max(0,row-2);i<=Math.min(rows-1,row+2);i++)
      if(x>=lo[i]-.01 && x<=hi[i]+.01)return true
    return false
  }
  const decode = text => Uint8Array.from(atob(text), c => c.charCodeAt(0)).buffer
  const model = Float32Array.from(new Int16Array(decode(bust[0])),
    (value, i) => value / [30000,30000,30000,10000,10000,10000,1][i%7])
  const indices=new Uint16Array(decode(bust[1]))
  const frame = new Float32Array(model.length / 7 * 6)
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))

  // Apply the resting shape once, independently of head tracking.
  for(let j=0;j<model.length;j+=7){
    const part=model[j+6]
    let x=model[j],y=model[j+1],z=model[j+2]
    if(part===0){
      // Blend the chin into the neck with a gentle, continuous taper.
      const jaw=Math.exp(-(((y+.05)/.046)**2))
      x*=1+.043*jaw
      y-=.004*jaw
      z+=.003*jaw*clamp(z*15)
    }else if(part===3){
      // A swept-back crest with a shorter silhouette over the temples.
      const crest=clamp((y-.075)*9)
      y+=crest*(.004-.073*x)
      z-=crest*.007
    }else if(part===4)x*=1.14
    model[j]=x; model[j+1]=y; model[j+2]=z
  }

  function pose(yaw, pitch) {
    lo.fill(1);hi.fill(0)
    const turn = Math.cos(yaw), side = Math.sin(yaw), tilt = Math.cos(pitch), down = Math.sin(pitch)
    const torso = .32 + (yaw - 1.04) * .48
    const rootC = Math.cos(torso), rootS = Math.sin(torso)
    const aspect = canvas.height / canvas.width
    const zoom = Math.min(4.98,6.82/aspect)
    for (let j=0, k=0; j < model.length; j+=7, k+=6) {
      const part=model[j+6]
      const nx=model[j+3],ny=model[j+4],nz=model[j+5]
      const x=model[j],y=model[j+1],z=model[j+2]
      const neck = part === 4 ? 0 : clamp((y + .13) * 17)
      const c = rootC + neck * (turn-rootC), s = rootS + neck * (side-rootS)
      const p = 1 + (tilt-1) * neck, q = down * neck
      const py = (y + .036) * p - (z + .02) * q - .036
      const pz = (y + .036) * q + (z + .02) * p - .02
      const px = x*c + pz*s
      frame[k] = (px + .002) * aspect * zoom
      frame[k+1] = py * zoom - .057
      const row=Math.floor((1-frame[k+1])*.5*rows)
      if(row>=0&&row<rows){
        const sx=(1+frame[k])*.5
        if(sx<lo[row])lo[row]=sx
        if(sx>hi[row])hi[row]=sx
      }
      frame[k+2] = (x*s - pz*c) * 1.6
      const dz = ny*q + nz*p, dy = ny*p - nz*q
      const dx = nx*c + dz*s, front = dz*c - nx*s
      if(gl && part!==1 && part!==2){
        // Interpolate directions, then light the curved surface per pixel.
        frame[k+3]=dx; frame[k+4]=dy; frame[k+5]=front
        continue
      }
      const edge = Math.pow(1-clamp(front), 3)
      const light = clamp(dx * .72 + dy * .51 - front * .49)
      const back = clamp(-dx * .85 + dy * .25 - front * .56)
      const diffuse = clamp(dx * .78 + dy * .65 + front*.19)
      const rim = light**3 * .87 + back**4 * .64 + edge * .04
      const bounceLight=clamp(-dx*.88 + dy*.41 + front*.05)**3
      const fill=diffuse**2*(part===3?.3:part===4?.4:.48)
      let r=.048+rim*1.33+fill*1.05+bounceLight*.81
      let g=.045+rim*1.16+fill*.94+bounceLight*.84
      let b=.042+rim*.92+fill*.78+bounceLight*.88
      if(part===1||part===2){
        const stripe=clamp(1-Math.abs((x+y*.61+(yaw-1.1)*.082)*86))**2
        const spec=part===1?Math.abs(dx*.58+dy*.74+front*.34)**6*.62+.08:.016
        const glint=clamp(1-Math.abs((x+y*.61+(yaw-1.1)*.082-.016)*150))
        r+=spec+stripe*.92+glint
        g+=spec*.9+stripe*.75+glint*.87
        b+=spec*.73+stripe*.49+glint*.62
      }
      frame[k+3]=r; frame[k+4]=g; frame[k+5]=b
    }
  }

  // Sample a single, fixed print in portrait space. Because this runs inside
  // the mesh shader, the opening cannot spill past the hair, nose or chin.
  const fragment=`
    precision highp float;
    varying vec3 shade;
    varying float part;
    uniform sampler2D printArt;
    uniform vec2 resolution;
    uniform vec3 opening;
    uniform float phase;
    uniform vec4 artwork;

    vec3 studioLight(vec3 n) {
      float key=max(0.,dot(n,vec3(.77,.59,.24)));
      float edge=max(0.,dot(n,vec3(.78,.49,-.42)));
      float bounce=max(0.,dot(n,vec3(-.87,.30,-.35)));
      float bounceLight=max(0.,dot(n,vec3(-.87,.42,.12)));
      float fresnel=pow(1.-clamp(n.z,0.,1.),3.);
      float fill=part>3.5 ? .32 : (part>2.5 ? .24 : .48);
      return vec3(.048,.045,.042)
        + vec3(1.05,.94,.78)*key*key*fill
        + vec3(1.33,1.16,.92)*(edge*edge*edge+.58*pow(bounce,4.)+.085*fresnel)
        + vec3(.81,.84,.88)*bounceLight*bounceLight*bounceLight;
    }
    void main(){
      vec3 color=(part>.5 && part<2.5) ? shade : studioLight(normalize(shade));
      if(opening.z>0.){
        vec2 pixel=vec2(gl_FragCoord.x,resolution.y-gl_FragCoord.y);
        vec2 delta=(pixel-opening.xy)/opening.z;
        float r=length(delta);
        if(r<1.34){
          float theta=atan(delta.y,delta.x+.00001);
          float boundary=1.0 + .095*cos(2.0*theta+phase)
            + .118*sin(3.0*theta-1.37*phase+.42*sin(phase))
            + .057*cos(5.0*theta+1.81*phase)
            + .025*sin(7.0*theta-2.26*phase);
          float d=(r-boundary)*opening.z;
          vec2 uv=(pixel-artwork.xy)/artwork.zw;
          vec3 ink=texture2D(printArt,uv).rgb;
          color=mix(color,ink,1.-smoothstep(-3.,1.5,d));
          color=mix(color,vec3(1.,.9,.63),.64*(1.-smoothstep(.15,2.,abs(d))));
        }
      }
      gl_FragColor=vec4(color,1.);
    }`

  function hardware(gl) {
    const program = gl.createProgram()
    const vertex=`
      attribute vec3 point,value;
      attribute float material;
      varying highp vec3 shade;
      varying highp float part;
      void main(){
        shade=value;
        part=material;
        gl_Position=vec4(point,1.);
      }`
    for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(type)
      gl.shaderSource(shader,source);gl.compileShader(shader);gl.attachShader(program,shader)
    }
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    const materials=Float32Array.from({length:model.length/7},(_,i)=>model[i*7+6])
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER,materials,gl.STATIC_DRAW)
    const part=gl.getAttribLocation(program,'material')
    gl.enableVertexAttribArray(part)
    gl.vertexAttribPointer(part,1,gl.FLOAT,false,0,0)
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER,frame.byteLength,gl.DYNAMIC_DRAW)
    for(const [name,offset] of [['point',0],['value',12]]){
      const attr=gl.getAttribLocation(program,name)
      gl.enableVertexAttribArray(attr)
      gl.vertexAttribPointer(attr,3,gl.FLOAT,false,24,offset)
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
    gl.enable(gl.DEPTH_TEST)
    const uniform=name=>gl.getUniformLocation(program,name)
    const time=uniform('phase'),resolution=uniform('resolution'),opening=uniform('opening'),artwork=uniform('artwork')
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
    let ready=false
    return (changed,spot,bounds,phase)=>{
      if(!ready && print){
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,print)
        ready=true
      }
      gl.viewport(0,0,canvas.width,canvas.height)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.uniform2f(resolution,canvas.width,canvas.height)
      gl.uniform3fv(opening,spot)
      gl.uniform1f(time,phase)
      gl.uniform4fv(artwork,bounds)
      if(changed)gl.bufferSubData(gl.ARRAY_BUFFER,0,frame)
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
    }
  }

  // Depth-tested triangle rasterizer for machines without hardware acceleration.
  function software(ctx) {
    let depth, image
    return (changed,[cx,cy,r],bounds,phase) => {
      const w = canvas.width, h = canvas.height
      if (image?.width !== w || image.height !== h) {
        image = ctx.createImageData(w,h)
        depth = new Float32Array(w*h)
      }
      if(changed){
        const pixels = image.data, f = frame
        pixels.fill(0); depth.fill(10)
        for (let k=0;k<f.length;k+=6) {
          f[k]=(1+f[k])*w/2; f[k+1]=(1-f[k+1])*h/2
        }
        for (let t=0;t<indices.length;t+=3) {
          const a=indices[t]*6, b=indices[t+1]*6, c=indices[t+2]*6
          const x0=f[a], y0=f[a+1], x1=f[b], y1=f[b+1], x2=f[c], y2=f[c+1]
          const den=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2)
          if (Math.abs(den)<.0001) continue
          const l=Math.max(0, Math.ceil(Math.min(x0,x1,x2))), r=Math.min(w-1,Math.max(x0,x1,x2))
          const top=Math.max(0,Math.ceil(Math.min(y0,y1,y2))), end=Math.min(h-1,Math.max(y0,y1,y2))
          for (let y=top; y<=end;y++) {
            for (let x=l; x<=r; x++) {
              const u=((y1-y2)*(x-x2)+(x2-x1)*(y-y2))/den
              if (u<0 || u>1) continue
              const v=((y2-y0)*(x-x2)+(x0-x2)*(y-y2))/den, s=1-u-v
              if (v<0 || s<0) continue
              const z=f[a+2]*u+f[b+2]*v+f[c+2]*s, id=y*w+x
              if (z>=depth[id]) continue
              depth[id]=z
              const offset=id*4
              for (let n=3; n<6; n++) pixels[offset+n-3]=255*(f[a+n]*u+f[b+n]*v+f[c+n]*s)
              pixels[offset+3]=255
            }
          }
        }
      }
      ctx.putImageData(image,0,0)
      if(r>0){
        ctx.save()
        ctx.globalCompositeOperation='source-atop'
        ctx.beginPath()
        for(let i=0;i<120;i++){
          const theta=i*Math.PI/60
          const d=r*(1.0 + .095*Math.cos(2.0*theta+phase)
            + .118*Math.sin(3.0*theta-1.37*phase+.42*Math.sin(phase))
            + .057*Math.cos(5.0*theta+1.81*phase)
            + .025*Math.sin(7.0*theta-2.26*phase))
          ctx.lineTo(cx+d*Math.cos(theta),cy+d*Math.sin(theta))
        }
        ctx.closePath()
        ctx.clip()
        ctx.drawImage(print,...bounds)
        ctx.lineWidth=2
        ctx.strokeStyle='rgba(255,230,161,.65)'
        ctx.stroke()
        ctx.restore()
      }
    }
  }

  const gl = canvas.getContext('webgl',{antialias:true,alpha:true,powerPreference:'low-power'})
  const art=document.getElementById('knight-art')
  let print=null, focusX=.5, focusY=.32, aperture=0, target=0, dirty=true
  function preparePrint(){
    if(!art.naturalWidth || print)return
    const sheet=document.createElement('canvas')
    sheet.width=1200;sheet.height=1320
    const ctx=sheet.getContext('2d')
    const glow=ctx.createRadialGradient(630,490,60,630,490,920)
    glow.addColorStop(0,'#fff4dc');glow.addColorStop(.6,'#d6bb89');glow.addColorStop(1,'#796349')
    ctx.fillStyle=glow;ctx.fillRect(0,0,1200,1320)
    ctx.fillStyle='rgba(65,44,21,.23)'
    for(let i=0;i<10;i++)for(let j=i%2;j<11;j+=2)ctx.fillRect(i*120,j*120,120,120)
    ctx.drawImage(art,0,0,1200,1320)
    print=sheet
    request()
  }
  surface.peek=(x,y)=>{
    target=x===null?0:1
    if(target){focusX=x;focusY=y}
    request()
  }
  let render=gl?hardware(gl):software(canvas.getContext('2d'))
  const reduce=reduceMotion
  let yaw=reduce.matches?1.04:.55, pitch=.025, targetY=1.04, targetP=.025, drag=null
  let last=0, raf=0, visible=true, fixed=false, phase=0
  function request(){
    if(!raf && visible && !document.hidden)raf=requestAnimationFrame(draw)
  }
  function draw(now){
    raf=0
    const elapsed=now-last
    if(!gl && elapsed<33 && !reduce.matches)return request()
    const dt=Math.min(55,elapsed)
    last=now
    const speed=reduce.matches?1:1-Math.exp(-dt/(drag?56:190))
    const changed=dirty||Math.abs(targetY-yaw)+Math.abs(targetP-pitch)>.0005
    if(changed){
      yaw+=(targetY-yaw)*speed; pitch+=(targetP-pitch)*speed
      pose(yaw,pitch)
      dirty=false
    }
    // Let the edge ripple at rest. The centre and the print never drift.
    if(target && !reduce.matches)phase+=dt*.00153
    aperture+=(target-aperture)*(reduce.matches?1:1-Math.exp(-dt/(target?72:42)))
    if(Math.abs(target-aperture)<.005)aperture=target
    const w=canvas.width,h=canvas.height
    const unit=Math.min(h,w*6.82/4.98)
    const radius=Math.min(unit*.158,w*.214,132*h/Math.max(1,canvas.clientHeight))
    const spot=[focusX*w,focusY*h,print?radius*aperture:0]
    const bounds=[w*.5-unit*.378,h*.528-unit*.45,unit*.682,unit*.75]
    render(changed,spot,bounds,reduce.matches?0:phase)
    if((target&&print&&!reduce.matches)||aperture!==target||Math.abs(targetY-yaw)+Math.abs(targetP-pitch)>.0005)request()
  }
  function resize(){
    const scale=Math.min(Math.max(devicePixelRatio||1,gl?1.35:1),(gl?1880:780)/Math.max(canvas.clientHeight,canvas.clientWidth),2)
    canvas.width=Math.round(canvas.clientWidth*scale);canvas.height=Math.round(canvas.clientHeight*scale)
    dirty=true
    request()
  }
  if(art.complete)preparePrint()
  else art.addEventListener('load',preparePrint,{once:true})
  new ResizeObserver(resize).observe(canvas)
  new IntersectionObserver(([info]) => { visible=info.isIntersecting;if (visible) request() }).observe(canvas)
  canvas.addEventListener('webglcontextrestored',()=>{render=hardware(gl);resize()})
  window.addEventListener('motionchange',()=>{ if (!reduce.matches) yaw=.6;dirty=true;request() })
  document.addEventListener('visibilitychange',request)
  window.addEventListener('pointermove',e=>{
    if (!visible || canvas.closest(".scene").inert || drag || fixed || target || reduce.matches || e.pointerType!=='mouse') return
    targetY=1.04 + (e.clientX/innerWidth-.5)*.51
    targetP=.025 + (e.clientY/innerHeight-.5)*.29
    request()
  },{passive:true})
  surface.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='mouse'||!e.isPrimary)return
    drag={x:e.clientX,y:e.clientY,yaw,pitch}; surface.setPointerCapture(e.pointerId)
    surface.classList.add('held')
  })
  surface.addEventListener('pointermove',e=>{
    if (!drag) return
    targetY=clamp(drag.yaw+(e.clientX-drag.x)*.007,-1.54,1.59)
    targetP=clamp(drag.pitch+(e.clientY-drag.y)*.003,-.24,.32)
    request()
  })
  function release(e) {
    if (!drag) return
    fixed=false
    drag=null; surface.classList.remove('held')
    targetY=1.04; targetP=.025
    request()
  }
  surface.addEventListener('pointerup',release);surface.addEventListener('pointercancel',release)
  surface.addEventListener('keydown',e=>{
    if (!['ArrowLeft','ArrowRight'].includes(e.key)) return
    e.preventDefault(); fixed=true
    targetY=clamp(targetY+(e.key==='ArrowLeft'?-.24:.24),-1.5,1.6)
    request()
  })
  resize()
})()

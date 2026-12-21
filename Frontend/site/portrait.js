// Orthographic portrait renderer. Positions, rim lighting and glasses reflections
// are computed once per vertex so both WebGL and the software path use the same pose.
(() => {
  const canvas = document.querySelector('#portrait')
  const decode = text => Uint8Array.from(atob(text), c => c.charCodeAt(0)).buffer
  const model = Float32Array.from(new Int16Array(decode(bust[0])),
    (value, i) => value / [30000,30000,30000,10000,10000,10000,1][i%7])
  const indices = new Uint16Array(decode(bust[1]))
  const frame = new Float32Array(model.length / 7 * 6)
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))

  function pose(yaw, pitch) {
    const turn = Math.cos(yaw), side = Math.sin(yaw), tilt = Math.cos(pitch), down = Math.sin(pitch)
    const torso = .89 + (yaw - 1.3) * .5
    const rootC = Math.cos(torso), rootS = Math.sin(torso)
    const aspect = canvas.height / canvas.width
    const zoom = Math.min(5.61, 7.18 / aspect)
    for (let j=0, k=0; j < model.length; j+=7, k+=6) {
      const [x, y, z, nx, ny, nz, part] = model.subarray(j,j+7)
      const neck = part === 4 ? 0 : clamp((y + .13) * 17)
      const c = rootC + neck * (turn-rootC), s = rootS + neck * (side-rootS)
      const p = 1 + (tilt-1) * neck, q = down * neck
      const py = (y + .036) * p - (z + .02) * q - .036
      const pz = (y + .036) * q + (z + .02) * p - .02
      const px = x*c + pz*s
      frame[k] = (px + .006) * aspect * zoom
      frame[k+1] = py * zoom - .057
      frame[k+2] = (x*s - pz*c) * 1.6
      const dz = ny*q + nz*p, dy = ny*p - nz*q
      const dx = nx*c + dz*s, front = dz*c - nx*s
      const edge = Math.pow(1-clamp(front), 3)
      const light = clamp(dx * .72 + dy * .51 - front * .49)
      const back = clamp(-dx * .85 + dy * .25 - front * .56)
      const diffuse = clamp(dx * .78 + dy * .65 + front*.05)
      const rim = light**3 * .87 + back**4 * .64 + edge * .04
      let r = .009 + rim * .08, g = .012 + rim * .31, b = .045 + rim * 1.03
      if (part === 1 || part === 2) {
        // A cool softbox reflection moves across the metal and lenses as the viewer drags.
        const stripe = Math.pow(clamp(1-Math.abs((x + y * .43 + (yaw-1.2)*.065) * 45)), 3)
        const spec = part === 1 ? Math.pow(Math.abs(dx*.58+dy*.74+front*.34),6) * .56 + .07 : .025
        r += spec*.74 + stripe*.08
        g += spec*.97 + stripe*.2
        b += spec*1.15 + stripe*.4 + .08
      } else {
        b += diffuse**2 * (part === 3 ? .095 : .067)
        g += diffuse**2 * .018
      }
      frame[k+3]=r; frame[k+4]=g; frame[k+5]=b
    }
  }

  function hardware(gl) {
    const program = gl.createProgram()
    for (const [type,source] of [
      [gl.VERTEX_SHADER, 'attribute vec3 point,color; varying vec3 rgb; void main(){rgb=color;gl_Position=vec4(point,1.0);}'],
      [gl.FRAGMENT_SHADER, 'precision mediump float; varying vec3 rgb; void main(){gl_FragColor=vec4(rgb,1.0);}']
    ]) {
      const shader = gl.createShader(type)
      gl.shaderSource(shader,source); gl.compileShader(shader); gl.attachShader(program,shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, frame.byteLength, gl.DYNAMIC_DRAW)
    for (const [name, offset] of [['point',0],['color',12]]) {
      const attr = gl.getAttribLocation(program,name)
      gl.enableVertexAttribArray(attr)
      gl.vertexAttribPointer(attr,3,gl.FLOAT,false,24,offset)
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
    gl.enable(gl.DEPTH_TEST)
    return () => {
      gl.viewport(0,0,canvas.width,canvas.height)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.bufferSubData(gl.ARRAY_BUFFER,0,frame)
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
    }
  }

  // Depth-tested triangle rasterizer for machines without hardware acceleration.
  function software(ctx) {
    let depth, image
    return () => {
      const w = canvas.width, h = canvas.height
      if (image?.width !== w || image.height !== h) {
        image = ctx.createImageData(w,h)
        depth = new Float32Array(w*h)
      }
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
      ctx.putImageData(image,0,0)
    }
  }

  const gl = canvas.getContext('webgl',{ antialias:true,alpha:true,powerPreference:'low-power' })
  let render = gl ? hardware(gl) : software(canvas.getContext('2d'))
  const reduce = reduceMotion
  let yaw=reduce.matches?1.28:.55, pitch=.1, targetY=1.28, targetP=.12, drag=null
  let last=0, raf=0, visible=true, fixed=false
  function request() {
    if (!raf && visible && !document.hidden) raf=requestAnimationFrame(draw)
  }
  function draw(now) {
    raf=0
    const elapsed=now-last
    if (elapsed < (gl?23:45)) return request()
    const speed=reduce.matches?1:1-Math.exp(-Math.min(60,elapsed)/(drag?56:220))
    yaw+=(targetY-yaw)*speed; pitch+=(targetP-pitch)*speed; last=now
    pose(yaw,pitch); render()
    if (Math.abs(targetY-yaw)+Math.abs(targetP-pitch)>.001) request()
  }
  function resize() {
    const scale=Math.min(devicePixelRatio||1,(gl?1650:760)/canvas.clientHeight,2)
    canvas.width=Math.round(canvas.clientWidth*scale);canvas.height=Math.round(canvas.clientHeight*scale)
    request()
  }
  new ResizeObserver(resize).observe(canvas)
  new IntersectionObserver(([info]) => { visible=info.isIntersecting;if (visible) request() }).observe(canvas)
  canvas.addEventListener('webglcontextrestored',()=>{render=hardware(gl);resize()})
  window.addEventListener('motionchange',()=>{ if (!reduce.matches) yaw=.6;request() })
  document.addEventListener('visibilitychange',request)
  window.addEventListener('pointermove',e=>{
    if (!visible || drag || fixed || reduce.matches || e.pointerType!=='mouse') return
    targetY=1.28 + (e.clientX/innerWidth-.5)*.51
    targetP=.12 + (e.clientY/innerHeight-.5)*.29
    request()
  },{passive:true})
  canvas.addEventListener('pointerdown',e=>{
    drag={x:e.clientX,y:e.clientY,yaw,pitch}; canvas.setPointerCapture(e.pointerId)
    canvas.classList.add('held')
  })
  canvas.addEventListener('pointermove',e=>{
    if (!drag) return
    targetY=clamp(drag.yaw+(e.clientX-drag.x)*.007,-1.54,1.59)
    targetP=clamp(drag.pitch+(e.clientY-drag.y)*.003,-.24,.32)
    request()
  })
  function release(e) {
    if (!drag) return
    if (e.type==='pointerup' && Math.abs(drag.x-e.clientX)<5) {
      fixed=!fixed; targetY=fixed?-.65:1.28
    } else fixed=false
    drag=null; canvas.classList.remove('held')
    if (!fixed) { targetY=1.28; targetP=.12 }
    request()
  }
  canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release)
  canvas.addEventListener('keydown',e=>{
    if (!['ArrowLeft','ArrowRight','Enter',' '].includes(e.key)) return
    e.preventDefault(); fixed=true
    targetY=e.key.startsWith('Arrow') ? clamp(targetY+(e.key==='ArrowLeft'?-.24:.24),-1.5,1.6) : targetY>0?-.65:1.28
    request()
  })
  resize()
})()
